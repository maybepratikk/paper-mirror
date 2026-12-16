// The helper as it runs: a second one started while one runs (at login, after
// pmirror install, or another terminal), and a terminal one whose window closes.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const later = (ms: number) => new Promise((done) => setTimeout(done, ms));
const freePort = () => new Promise<number>((done) => {
  const server = createServer();
  server.listen(0, '127.0.0.1', () => { const { port } = server.address() as { port: number }; server.close(() => done(port)); });
});

describe('the helper as it runs', () => {
  let dir: string;
  let home: string;
  let entry: string;
  let paper: string;
  let started: ChildProcess[];
  beforeEach(async () => {
    dir = mkdtempSync(join(tmpdir(), 'pm-helper-start-'));
    home = join(dir, 'home');
    mkdirSync(home);
    // The helper, run from a file that moves it, and what it asks of a helper
    // already running, off its port: it never meets one on this computer.
    const port = await freePort();
    entry = join(dir, 'bridge.mjs');
    writeFileSync(entry, [
      "import net from 'node:net';",
      'const listen = net.Server.prototype.listen;',
      `net.Server.prototype.listen = function (to, ...rest) { return listen.call(this, to === 47831 ? ${port} : to, ...rest); };`,
      'const ask = globalThis.fetch;',
      `globalThis.fetch = (url, ...rest) => ask(String(url).replace(':47831/', ':${port}/'), ...rest);`,
      `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, '../bridge/cli.mjs')).href)});`,
    ].join('\n'));
    paper = join(dir, 'paper.mjs');
    writeFileSync(paper, 'process.exit(1);\n');
    started = [];
  });
  afterEach(async () => {
    for (const child of started) if (child.exitCode === null && child.signalCode === null) { child.kill('SIGKILL'); await once(child, 'exit'); }
    rmSync(dir, { recursive: true, force: true });
  });
  const start = (args: string[]) => {
    const child = spawn(process.execPath, [entry, ...args, '--no-open', '--site', 'http://127.0.0.1:9'], {
      env: { ...process.env, HOME: home, USERPROFILE: home, PAPER_MIRROR_HOME: home, PAPER_MIRROR_UPDATE_CHECK_MS: '600000', PAPER_MIRROR_PAPER_CLI: paper },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    started.push(child);
    let said = '';
    child.stdout.on('data', (data) => { said += data; });
    child.stderr.on('data', (data) => { said += data; });
    return { child, said: () => said };
  };
  const until = async (check: () => boolean) => {
    for (const end = Date.now() + 15_000; !check() && Date.now() < end;) await later(50);
    expect(check()).toBe(true);
  };

  it('one started while another runs leaves the data folder alone', async () => {
    const running = start(['--background']);
    await until(() => running.said().includes('is running in the background'));
    // The running one is writing a new file, and has one waiting beside its file.
    writeFileSync(join(home, 'comments-f.json.part'), JSON.stringify([{ id: 'being written' }]));
    writeFileSync(join(home, 'comments-g.json.waiting'), JSON.stringify([{ id: 'waiting' }]));
    // One at login waits for it to close; one in a terminal says it's running and ends.
    const waiting = start(['--background']);
    await until(() => waiting.said().includes('Another Paper Mirror window is running. Waiting for it to close.'));
    const terminal = start([]);
    await once(terminal.child, 'exit');
    expect(terminal.said()).toContain('Paper Mirror is already running');
    await later(300);
    expect(JSON.parse(readFileSync(join(home, 'comments-f.json.part'), 'utf8'))).toEqual([{ id: 'being written' }]);
    expect(JSON.parse(readFileSync(join(home, 'comments-g.json.waiting'), 'utf8'))).toEqual([{ id: 'waiting' }]);
    expect(existsSync(join(home, 'comments-f.json'))).toBe(false);
    expect(existsSync(join(home, 'comments-g.json'))).toBe(false);
    expect(existsSync(join(home, 'usage.json'))).toBe(false);
  }, 40_000);

  it.skipIf(process.platform === 'win32')('closing the terminal window stops it as Ctrl+C does, with the last save', async () => {
    const helper = start([]);
    await until(() => helper.said().includes('Press Ctrl+C to stop.'));
    helper.child.kill('SIGHUP');
    const [code, signal] = await once(helper.child, 'exit');
    expect({ code, signal }).toEqual({ code: 0, signal: null });
    expect(helper.said()).toContain('Stopping Paper Mirror…');
    expect(existsSync(join(home, 'usage.json'))).toBe(true); // its last save ran
  }, 40_000);
});
