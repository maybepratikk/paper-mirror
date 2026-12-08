import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// A real Chrome without a window, for what happy-dom can't do: layout. Tests
// that need it are skipped when it isn't installed (CHROME_PATH says where).
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((path) => path && existsSync(path));
export const hasBrowser = Boolean(chrome && globalThis.WebSocket);

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

export async function openBrowser() {
  const folder = mkdtempSync(join(tmpdir(), 'pmirror-chrome-'));
  const running = spawn(chrome!, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${folder}`, '--no-first-run',
    '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  const closed = new Promise((done) => running.once('exit', done));
  const ready = join(folder, 'DevToolsActivePort');
  for (let tries = 0; tries < 300 && !(existsSync(ready) && readFileSync(ready, 'utf8').includes('\n')); tries++) await sleep(100);
  const [port, path] = readFileSync(ready, 'utf8').split('\n');

  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
  let last = 0;
  const waiting = new Map<number, { done: (result: any) => void, fail: (error: Error) => void }>();
  let loaded = () => {};
  const errors: string[] = [];
  socket.onmessage = ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(String(data));
    if (method === 'Page.loadEventFired') loaded();
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args.map((arg: any) => arg.description ?? arg.value).join(' '));
    if (error) waiting.get(id)?.fail(new Error(error.message)); else waiting.get(id)?.done(result);
  };
  const ask = (method: string, params: object = {}, sessionId?: string) => new Promise<any>((done, fail) => {
    waiting.set(++last, { done, fail });
    socket.send(JSON.stringify({ id: last, method, params, sessionId }));
  });
  const { targetId } = await ask('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true });
  const tab = (method: string, params?: object) => ask(method, params, sessionId);
  await tab('Page.enable');
  await tab('Runtime.enable');
  // The same motion setting on every machine: CI's macOS has Reduce motion turned on.
  await tab('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

  // Runs a function in the page, with these arguments.
  async function run<T>(code: (...args: any[]) => T, ...args: unknown[]): Promise<Awaited<T>> {
    const { result, exceptionDetails } = await tab('Runtime.evaluate', { expression: `(${code})(${args.map((arg) => JSON.stringify(arg)).join()})`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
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
    const load = new Promise<void>((done) => { loaded = done; });
    await tab('Page.navigate', { url: pathToFileURL(file).href });
    await load;
    await settled();
  }
  async function close() {
    await ask('Browser.close').catch(() => {});
    socket.close();
    await closed;
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  return { run, resize, show, errors, close };
}
