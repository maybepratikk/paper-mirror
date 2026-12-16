// The Chrome the layout tests drive (tests/browser.ts): when it dies, stops
// answering or doesn't start, the tests fail instead of waiting for ever, and
// it leaves nothing behind.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hasBrowser, openBrowser } from './browser';

const WINDOWS = process.platform === 'win32';
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
// A process, or a process group (-pid), that's still there.
const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
// Settles in time, or says it didn't.
const within = (promise: Promise<unknown>, ms: number) => Promise.race([
  promise.then(() => 'done', (error: Error) => `failed: ${error.message}`),
  new Promise((done) => setTimeout(() => done('still waiting'), ms)),
]);

describe('the Chrome the layout tests drive', () => {
  let temporary: string;
  let before: Record<string, string | undefined>;
  const names = ['TMPDIR', 'TEMP', 'TMP'];
  const profiles = () => readdirSync(temporary).filter((name) => name.startsWith('pmirror-chrome-'));
  beforeEach(() => {
    temporary = mkdtempSync(join(tmpdir(), 'pm-browser-'));
    before = Object.fromEntries(names.map((name) => [name, process.env[name]]));
    for (const name of names) process.env[name] = temporary;
  });
  afterEach(() => {
    for (const name of names) {
      if (before[name] === undefined) delete process.env[name]; else process.env[name] = before[name];
    }
    rmSync(temporary, { recursive: true, force: true });
  });

  it.skipIf(!hasBrowser)('fails what’s waiting at once when Chrome dies, and still closes', async () => {
    const browser = await openBrowser();
    browser.process.kill('SIGKILL');
    expect(await within(browser.run(() => new Promise(() => {})), 5000)).toBe('failed: Chrome stopped');
    expect(await within(browser.show('<p>Hi</p>', 400), 5000)).toBe('failed: Chrome stopped');
    expect(await within(browser.close(), 5000)).toBe('done');
    expect(profiles()).toEqual([]);
  }, 30_000);

  // Windows can't freeze a process.
  it.skipIf(!hasBrowser || WINDOWS)('gives up on a Chrome that stops answering, and closes it by force', async () => {
    const browser = await openBrowser({ wait: 1000 });
    process.kill(browser.process.pid!, 'SIGSTOP');
    expect(await within(browser.run(() => 1), 5000)).toBe('failed: Chrome didn’t answer Runtime.evaluate in 1 s');
    const started = Date.now();
    expect(await within(browser.close(), 9000)).toBe('done');
    expect(Date.now() - started).toBeLessThan(8000); // inside a hook's 10 s
    expect(browser.process.signalCode).toBe('SIGKILL');
    expect(profiles()).toEqual([]);
  }, 30_000);

  it.skipIf(!hasBrowser)('fails what’s waiting at once when its tab crashes, and still closes', async () => {
    const browser = await openBrowser();
    expect(await within(browser.open('chrome://crash'), 5000)).toBe('failed: Chrome’s tab crashed');
    expect(await within(browser.run(() => 1), 5000)).toBe('failed: Chrome’s tab crashed');
    expect(await within(browser.close(), 5000)).toBe('done');
    expect(profiles()).toEqual([]);
  }, 30_000);

  // A test file run by Vitest, in the temporary folder, with this project's
  // setup. `then` is what its test does after it opened Chrome.
  async function vitest(then: string) {
    mkdirSync(join(temporary, 'tests'), { recursive: true });
    writeFileSync(join(temporary, 'tests', 'chrome.test.ts'), `import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { openBrowser } from ${JSON.stringify(pathToFileURL(resolve('tests/browser.ts')).href)};
it('opens Chrome', async () => {
  const browser = await openBrowser();
  writeFileSync(${JSON.stringify(join(temporary, 'chrome'))}, String(browser.process.pid));
  await browser.show('<p>Hi</p>', 400);
  ${then}
}, 30_000);
`);
    const running = spawn(process.execPath, [resolve('node_modules/vitest/vitest.mjs'), 'run', '--root', process.cwd(), '--dir', temporary], { stdio: 'ignore' });
    const code = await new Promise((done) => running.once('exit', (number, signal) => done(number ?? signal)));
    return { code, chrome: Number(readFileSync(join(temporary, 'chrome'), 'utf8')) };
  }

  // Vitest ends its workers without an 'exit' event. Chrome is on a pipe:
  // when its worker goes, it does too, and with no port open in the meantime.
  it.skipIf(!hasBrowser || WINDOWS)('is closed with its profile after a file that didn’t close it, and goes with a worker killed outright', async () => {
    const left = await vitest('');
    expect(left.code).toBe(0);
    expect([alive(left.chrome), alive(-left.chrome), profiles()]).toEqual([false, false, []]);

    const killed = await vitest('process.kill(process.pid, \'SIGKILL\');');
    expect(killed.code).not.toBe(0);
    // Its group goes first; Chrome stays a zombie until launchd, its parent now, reaps it.
    for (let tries = 0; tries < 100 && (alive(killed.chrome) || alive(-killed.chrome)); tries++) await sleep(100);
    expect([alive(killed.chrome), alive(-killed.chrome)]).toEqual([false, false]);
    // Its profile stays, and the next one opened takes it away.
    expect(profiles()).toHaveLength(1);
    const browser = await openBrowser();
    await browser.close();
    expect(profiles()).toEqual([]);
  }, 60_000);

  it.skipIf(!hasBrowser || WINDOWS)('takes away the profiles of Chromes that are gone, and only those, as it opens one', async () => {
    const profile = (name: string, chrome?: number) => {
      mkdirSync(join(temporary, name));
      if (chrome) writeFileSync(join(temporary, name, 'pmirror-chrome-pid'), String(chrome));
    };
    const gone = spawnSync(process.execPath, ['-e', '']).pid;
    // A Chrome is the leader of its own process group.
    const running = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 30000)'], { stdio: 'ignore', detached: true });
    profile('pmirror-chrome-gone', gone);
    profile('pmirror-chrome-running', running.pid);
    profile('pmirror-chrome-starting');
    profile('pmirror-chrome-left-as-it-started');
    const long = new Date(Date.now() - 600_000);
    utimesSync(join(temporary, 'pmirror-chrome-left-as-it-started'), long, long);
    profile('pmirror-check-gone', gone); // check:render's, which takes its own away
    const browser = await openBrowser();
    await browser.close();
    running.kill();
    expect(readdirSync(temporary).sort()).toEqual(['pmirror-check-gone', 'pmirror-chrome-running', 'pmirror-chrome-starting']);
  }, 30_000);

  it('gives up on a Chrome that quits as it starts', async () => {
    // Node.js, given Chrome's options, quits at once.
    expect(await within(openBrowser({ path: process.execPath }), 5000)).toBe('failed: Chrome quit as it started');
    expect(profiles()).toEqual([]);
  }, 30_000);

  // A shell script stands in for Chrome, and Windows can't run one.
  it.skipIf(WINDOWS)('gives up on a Chrome that never gets ready, and ends it', async () => {
    const stuck = join(temporary, 'stuck-chrome');
    writeFileSync(stuck, `#!/bin/sh\necho $$ > "${stuck}.pid"\nexec sleep 600\n`, { mode: 0o755 });
    expect(await within(openBrowser({ path: stuck, start: 1000 }), 5000)).toBe('failed: Chrome didn’t start in 1 s');
    expect(profiles()).toEqual([]);
    const pid = Number(readFileSync(`${stuck}.pid`, 'utf8'));
    expect(() => process.kill(pid, 0)).toThrow(); // it's gone
  }, 30_000);
});
