import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Readable, Writable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { findChrome } from '../scripts/chrome.mjs';

// A real Chrome without a window, for what happy-dom can't do: layout. Tests
// that need it are skipped when it isn't installed (CHROME_PATH says where).
const chrome = findChrome();
export const hasBrowser = Boolean(chrome);

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const GROUPS = process.platform !== 'win32'; // Chrome gets a process group of its own
// In each profile: the process of the Chrome that has it, the leader of its group.
const LEADER = 'pmirror-chrome-pid';
// A profile without it this old is one left by a helper of a Chrome ended as
// it started (one with it is made in a moment).
const STALE = 120_000;
// Within a time limit, and failing at once when Chrome stops.
function limit<T>(promise: Promise<T>, ms: number, gone: Promise<never>, what: string) {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, fail) => { timer = setTimeout(() => fail(new Error(`Chrome didn’t ${what} in ${ms / 1000} s`)), ms); });
  return Promise.race([promise, gone, late]).finally(() => clearTimeout(timer));
}
const alive = (pid: number) => {
  try { process.kill(pid, 0); return true; } catch (error) { return (error as NodeJS.ErrnoException).code === 'EPERM'; }
};

// The Chromes open in this test file. tests/close-browsers.ts closes the ones
// it didn't, after it: Vitest ends its workers without an 'exit' event.
const opened = new Set<() => Promise<void>>();
export const closeBrowsers = () => Promise.all([...opened].map((close) => close()));

// Profiles whose Chrome is gone, with all its helpers: its worker or the run
// was ended (Chrome quits as its pipe closes, and leaves its profile). Windows
// has no process groups, so they stay there.
export function sweepProfiles(folder = tmpdir()) {
  if (!GROUPS) return;
  for (const name of readdirSync(folder)) {
    if (!name.startsWith('pmirror-chrome-')) continue;
    const profile = join(folder, name);
    try {
      let pid = 0;
      try { pid = Number(readFileSync(join(profile, LEADER), 'utf8')); } catch { /* not yet, or never */ }
      if (pid ? alive(-pid) : Date.now() - statSync(profile).mtimeMs < STALE) continue;
      rmSync(profile, { recursive: true, force: true });
    } catch { /* already gone, or not this user's */ }
  }
}

// Nothing waits on it for ever, as with check:render's Chrome: it has `start`
// ms to start, a request or a page `wait` ms (more than any test takes), and
// when it quits, crashes or its tab does, everything waiting fails at once.
// close() ends it in a few seconds, by force if it doesn't answer, and takes
// its profile away; so does the end of a test file that didn't close it. It's
// driven over a pipe, not a port: when its worker ends, however it ends, the
// pipe closes and Chrome quits, and the next one opened takes its profile
// away. `path` is another Chrome.
export async function openBrowser({ path: from = chrome!, start = 30_000, wait = 120_000 } = {}) {
  sweepProfiles();
  const folder = mkdtempSync(join(tmpdir(), 'pmirror-chrome-'));
  // It reads requests from its fd 3 and answers on its fd 4.
  const running = spawn(from, ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${folder}`, '--no-first-run',
    '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--hide-scrollbars', 'about:blank'],
  { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], detached: GROUPS });
  if (running.pid) writeFileSync(join(folder, LEADER), String(running.pid));
  const toChrome = running.stdio[3] as Writable;
  const fromChrome = running.stdio[4] as Readable;
  let exited = false;
  // It quit, or couldn't be run at all.
  const closed = new Promise<void>((done) => {
    const end = () => { exited = true; done(); };
    running.once('exit', end);
    running.once('error', end);
  });
  let stopped: (error: Error) => void = () => {};
  const gone = new Promise<never>((_, fail) => { stopped = fail; });
  gone.catch(() => {});
  const quit = () => stopped(new Error('Chrome stopped'));
  void closed.then(quit);
  fromChrome.on('close', quit).on('error', quit);
  toChrome.on('error', quit); // writing to a Chrome that's gone
  // Chrome and its helpers, which are in its process group (where there are
  // groups) and can be left writing to its profile after it quits. Windows has
  // no groups: taskkill ends the helpers with Chrome, while it runs.
  const end = () => {
    try {
      if (GROUPS && running.pid) process.kill(-running.pid, 'SIGKILL');
      else if (!exited) {
        if (running.pid) spawnSync('taskkill', ['/pid', String(running.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
        running.kill('SIGKILL');
      }
    } catch { /* already gone */ }
  };
  const ended = () => !GROUPS || !running.pid || !alive(-running.pid);
  const remove = async () => {
    opened.delete(close);
    toChrome.destroy();
    fromChrome.destroy();
    end();
    await Promise.race([closed, sleep(2000)]);
    for (let at = Date.now(); !ended() && Date.now() - at < 2000;) await sleep(50);
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  opened.add(close);

  let last = 0;
  const waiting = new Map<number, { done: (result: any) => void, fail: (error: Error) => void }>();
  let loaded = () => {};
  const errors: string[] = [];
  const receive = ({ id, result, error, method, params }: any) => {
    if (method === 'Page.loadEventFired') loaded();
    if (method === 'Inspector.targetCrashed') stopped(new Error('Chrome’s tab crashed'));
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map((arg: any) => arg.description ?? arg.value).join(' '));
    if (error) waiting.get(id)?.fail(new Error(error.message)); else waiting.get(id)?.done(result);
  };
  // Each message is JSON, ended by a NUL.
  let buffer = '';
  fromChrome.setEncoding('utf8');
  fromChrome.on('data', (chunk: string) => {
    buffer += chunk;
    for (let at; (at = buffer.indexOf('\0')) >= 0;) {
      let message;
      try { message = JSON.parse(buffer.slice(0, at)); } catch { /* not a message */ }
      buffer = buffer.slice(at + 1);
      if (message) receive(message);
    }
  });
  const send = (method: string, params: object = {}, sessionId?: string) => {
    const id = ++last;
    const answer = new Promise<any>((done, fail) => { waiting.set(id, { done, fail }); });
    toChrome.write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
    return answer.finally(() => waiting.delete(id));
  };
  const ask = (method: string, params: object = {}, sessionId?: string, ms = wait) => limit(send(method, params, sessionId), ms, gone, `answer ${method}`);
  let sessionId: string;
  try {
    // Its first answer says it started.
    const { targetId } = await limit(send('Target.createTarget', { url: 'about:blank' }), start, gone.catch(() => { throw new Error('Chrome quit as it started'); }), 'start');
    ({ sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true }));
    await ask('Page.enable', {}, sessionId);
    await ask('Runtime.enable', {}, sessionId);
    await ask('Inspector.enable', {}, sessionId);
    // The same motion setting on every machine: CI's macOS has Reduce motion turned on.
    await ask('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] }, sessionId);
  } catch (error) {
    await remove();
    throw error;
  }
  const tab = (method: string, params?: object) => ask(method, params, sessionId);

  // Runs a function in the page, with these arguments.
  async function run<T>(code: (...args: any[]) => T, ...args: unknown[]): Promise<Awaited<T>> {
    const { result, exceptionDetails } = await tab('Runtime.evaluate', { expression: `(${code})(${args.map((arg) => JSON.stringify(arg)).join()})`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  // Runs it in each frame inside the page (a preview, sandboxed or not). A
  // sandboxed one runs on its own in Chrome, so it's reached as its own target.
  async function runInFrames<T>(code: (...args: any[]) => T, ...args: unknown[]): Promise<Awaited<T>[]> {
    const expression = `(${code})(${args.map((arg) => JSON.stringify(arg)).join()})`;
    const answer = ({ result, exceptionDetails }: any) => {
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value as Awaited<T>;
    };
    const results: Awaited<T>[] = [];
    const { frameTree } = await tab('Page.getFrameTree');
    for (const { frame } of frameTree.childFrames ?? []) {
      const { executionContextId } = await tab('Page.createIsolatedWorld', { frameId: frame.id, worldName: 'test' }).catch(() => ({ executionContextId: null }));
      if (executionContextId) results.push(answer(await tab('Runtime.evaluate', { expression, contextId: executionContextId, awaitPromise: true, returnByValue: true })));
    }
    const { targetInfos } = await ask('Target.getTargets');
    for (const { targetId } of targetInfos.filter((target: any) => target.type === 'iframe')) {
      const { sessionId: inFrame } = await ask('Target.attachToTarget', { targetId, flatten: true });
      try {
        results.push(answer(await ask('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, inFrame)));
      } finally {
        await ask('Target.detachFromTarget', { sessionId: inFrame }).catch(() => {});
      }
    }
    return results;
  }
  const settled = () => run(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  async function resize(width: number, height = 900) {
    await tab('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await settled();
  }
  async function show(html: string, width: number) {
    await resize(width);
    const file = join(folder, 'page.html');
    writeFileSync(file, html);
    const load = limit(new Promise<void>((done) => { loaded = done; }), wait, gone, 'load the page');
    load.catch(() => {}); // when navigating fails, that's the error
    await tab('Page.navigate', { url: pathToFileURL(file).href });
    await load;
    await settled();
  }
  // Opens a page from a server, as a tab would.
  async function open(url: string) {
    const load = limit(new Promise<void>((done) => { loaded = done; }), wait, gone, 'load the page');
    load.catch(() => {}); // when navigating fails, that's the error
    await tab('Page.navigate', { url });
    await load;
    await settled();
  }
  // Types as a person would, into what has focus: words, or a key ("Enter").
  async function type(words: string) {
    await tab('Input.insertText', { text: words });
  }
  async function press(key: 'Enter') {
    const code = { Enter: 13 }[key];
    await tab('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, text: '\r' });
    await tab('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code });
  }
  // Moves the pointer there, as a mouse would (for :hover).
  async function point(x: number, y: number) {
    await tab('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
  }
  // Asks it to quit, then ends it if it hasn't in a few seconds.
  async function close() {
    if (!exited) await ask('Browser.close', {}, undefined, 3000).then(() => Promise.race([closed, sleep(3000)])).catch(() => {});
    await remove();
  }
  return { run, runInFrames, resize, show, open, type, press, point, errors, close, process: running };
}
