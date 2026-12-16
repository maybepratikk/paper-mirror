// A Chrome without a window, for npm run check:render: one tab, driven over
// the DevTools protocol. Needs Google Chrome (or CHROME_PATH).
//
// It talks to Chrome over a pipe, not a port: when this process ends, however
// it ends (killed, or aborted), the pipe closes and Chrome quits with it.
// Nothing waits on it for ever: a request Chrome doesn't answer in time fails,
// and when Chrome quits, crashes or its tab does, every request waiting fails
// at once. Its profile, in the temporary folder, goes with it, also when the
// process ends some other way that still runs its exit handlers, and so do its
// helper processes, which can outlive it.
//
// It's offline but for the hosts it's given: Chrome's own services (Google
// sign-in, Safe Browsing, component updates and the like) reach nothing, so
// every run starts alike and leaves nothing in the system's temporary folder.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function findChrome(env = process.env) {
  // On Windows, Chrome is in Program Files, or in the user's own folder when
  // it was installed without an administrator.
  const windows = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).map((dir) => join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe'));
  return [env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', ...windows]
    .find((path) => path && existsSync(path)) ?? null;
}

// Chrome itself failed: quit, crashed, or didn't answer. Not an error in a page.
export class ChromeError extends Error {}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const GROUPS = process.platform !== 'win32'; // Chrome gets a process group of its own
const WAIT = 60_000; // for one request, unless it says

// Where it can go: this computer (127.0.0.1), where its pages come from, and
// the hosts given, for what they load. Nothing else is found.
const offline = (hosts) => `--host-resolver-rules=MAP * ~NOTFOUND${['127.0.0.1', ...hosts].map((host) => `, EXCLUDE ${host}`).join('')}`;
// Its services that would try anyway: lookups that fail still cost time.
const QUIET = ['--disable-component-update', '--disable-domain-reliability', '--no-pings', '--disable-sync', '--disable-client-side-phishing-detection',
  '--disable-default-apps', '--metrics-recording-only', '--disable-breakpad',
  '--disable-features=OptimizationHints,MediaRouter,Translate,AutofillServerCommunication,CertificateTransparencyComponentUpdater,NetworkTimeServiceQuerying'];

export async function openChrome(chrome = findChrome(), { wait = WAIT, start = 30_000, hosts = [] } = {}) {
  if (!chrome) throw new Error('This needs Google Chrome. Install it, or set CHROME_PATH to another Chrome or Chromium.');
  const folder = mkdtempSync(join(tmpdir(), 'pmirror-check-'));
  // Chrome reads requests from its fd 3 and answers on its fd 4.
  const running = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${folder}`, '--no-first-run',
    '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--hide-scrollbars',
    '--force-color-profile=srgb', ...QUIET, offline(hosts), 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], detached: GROUPS });
  const [, , , toChrome, fromChrome] = running.stdio;
  let exited = false;
  const closed = new Promise((done) => running.once('exit', () => { exited = true; done(); }));
  // Chrome and its helpers, which are in its process group (where there are
  // groups) and can be left writing to its profile after it quits. Windows
  // has no groups: taskkill ends the helpers with Chrome, while it runs.
  const end = () => {
    try {
      if (GROUPS && running.pid) process.kill(-running.pid, 'SIGKILL');
      else if (!exited) {
        if (running.pid) spawnSync('taskkill', ['/pid', String(running.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
        running.kill('SIGKILL');
      }
    } catch { /* already gone */ }
  };
  const gone = () => {
    if (!GROUPS || !running.pid) return true;
    try { process.kill(-running.pid, 0); return false; } catch { return true; }
  };
  // Whatever ends this process, Chrome and its profile go too.
  const leftover = () => {
    end();
    try { rmSync(folder, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); } catch { /* nothing more can be done */ }
  };
  process.once('exit', leftover);
  // Ended while it does this (a second Ctrl-C), the exit handler still does it.
  const remove = async () => {
    toChrome.destroy();
    fromChrome.destroy();
    if (!exited) {
      end();
      await Promise.race([closed, sleep(5000)]);
    }
    end();
    for (let at = Date.now(); !gone() && Date.now() - at < 2000;) await sleep(50);
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    process.off('exit', leftover);
  };

  let last = 0;
  const waiting = new Map();
  let dead = null; // why nothing more can be asked
  let loaded = () => {};
  const stop = (error) => {
    dead ??= error;
    for (const { fail } of waiting.values()) fail(dead);
    waiting.clear();
    loaded(); // a page that was loading won't
  };
  const gave = () => stop(new ChromeError('Chrome stopped'));
  running.once('error', () => { exited = true; gave(); }); // it couldn't be run
  void closed.then(gave);
  fromChrome.on('close', gave).on('error', gave);
  toChrome.on('error', gave); // writing to a Chrome that's gone
  const receive = ({ id, result, error, method }) => {
    if (method === 'Page.loadEventFired') loaded();
    if (method === 'Inspector.targetCrashed') stop(new ChromeError('Chrome’s tab crashed'));
    if (!waiting.has(id)) return;
    const { done, fail } = waiting.get(id);
    waiting.delete(id);
    if (error) fail(new Error(error.message)); else done(result);
  };
  // Each message is JSON, ended by a NUL.
  let buffer = '';
  fromChrome.setEncoding('utf8');
  fromChrome.on('data', (chunk) => {
    buffer += chunk;
    for (let end; (end = buffer.indexOf('\0')) >= 0;) {
      const message = buffer.slice(0, end);
      buffer = buffer.slice(end + 1);
      try { receive(JSON.parse(message)); } catch { /* not a message */ }
    }
  });
  const ask = (method, params = {}, sessionId, time = wait) => new Promise((done, fail) => {
    if (dead) return fail(dead);
    const id = ++last;
    const timer = setTimeout(() => {
      waiting.delete(id);
      fail(new ChromeError(`Chrome didn’t answer in ${Math.round(time / 1000)} s`));
    }, time);
    waiting.set(id, { done: (value) => { clearTimeout(timer); done(value); }, fail: (error) => { clearTimeout(timer); fail(error); } });
    toChrome.write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
  });
  let sessionId;
  try {
    // Its first answer says it started.
    let targetId;
    try {
      ({ targetId } = await ask('Target.createTarget', { url: 'about:blank' }, undefined, start));
    } catch {
      throw new ChromeError('Chrome didn’t start');
    }
    ({ sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true }));
  } catch (error) {
    await remove();
    throw error;
  }
  const tab = (method, params, time) => ask(method, params, sessionId, time);
  await tab('Page.enable');
  await tab('Inspector.enable');
  // Shaders show their still frame, so a frame looks the same every time.
  await tab('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  // Runs a function in the page, with these arguments, and returns its result.
  // `time` is how long it may take.
  async function run(code, args = [], time = wait) {
    const { result, exceptionDetails } = await tab('Runtime.evaluate', { expression: `(${code})(${args.map((arg) => JSON.stringify(arg)).join()})`, awaitPromise: true, returnByValue: true }, time);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  // Loads a page in a window this size, at `scale` device px per px.
  async function open(url, { width = 1280, height = 800, scale = 1 } = {}) {
    await tab('Emulation.setDeviceMetricsOverride', { width: Math.round(width), height: Math.round(height), deviceScaleFactor: scale, mobile: false });
    const load = new Promise((done) => { loaded = done; });
    await tab('Page.navigate', { url });
    await Promise.race([load, sleep(30_000)]);
    if (dead) throw dead;
  }
  // A PNG of this part of the page, in px, also below the window.
  async function shot(clip, time = wait) {
    const { data } = await tab('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 }, captureBeyondViewport: true, fromSurface: true }, time);
    return Buffer.from(data, 'base64');
  }
  // Quits Chrome, or ends it when it doesn't quit, and takes its profile away.
  async function close() {
    if (!dead) await ask('Browser.close', {}, undefined, 5000).catch(() => {});
    stop(new ChromeError('Chrome was closed'));
    // Its pipe closed, Chrome quits, if Browser.close didn't do it.
    toChrome.destroy();
    fromChrome.destroy();
    await Promise.race([closed, sleep(5000)]);
    await remove();
  }
  return { run, open, shot, close, process: running };
}
