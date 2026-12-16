#!/usr/bin/env node
import { execFile, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createBridge, PORT } from './service.mjs';
import { loadAssets } from './assets.mjs';
import { createStore, defaultDataDir, replaceFile } from './store.mjs';
import { install, KEEP_EXIT_CODE, refreshNpmLauncher, UPDATE_EXIT_CODE } from './install.mjs';
import { downloadNpmHelper, downloadSiteHelper, isNewer } from './update.mjs';
import { checking, diagnose, report } from './doctor.mjs';
import { runMcp } from './mcp.mjs';

const version = typeof PAPER_MIRROR_VERSION === 'string' ? PAPER_MIRROR_VERSION : 'dev';
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    site: { type: 'string', multiple: true, default: [] },
    install: { type: 'boolean', default: false },
    background: { type: 'boolean', default: false },
    'no-open': { type: 'boolean', default: false },
  },
});
const command = positionals[0];
if (command && !['install', 'uninstall', 'doctor', 'mcp', 'keep'].includes(command)) {
  console.log(`Unknown command "${command}". Run pmirror, pmirror install, pmirror uninstall, pmirror doctor or pmirror mcp.`);
  process.exit(1);
}

// The MCP server for the user's agent: stdio only, nothing else on stdout.
// It runs until the agent closes it; the helper itself doesn't start here.
if (command === 'mcp') {
  runMcp({ port: PORT, version });
  await new Promise(() => {});
}

if (command === 'doctor') {
  // Paper can take a while to answer: in a terminal, say so meanwhile.
  const checked = checking();
  const results = await diagnose({ version, port: PORT, dataDir: defaultDataDir() });
  checked();
  const { text, problems } = report(results, version);
  console.log(text);
  process.exit(problems ? 1 : 0);
}

// The launcher asks the installed helper this before it puts a package from npm
// in its place: is that one newer? A helper too broken to answer is replaced.
if (command === 'keep') {
  const offered = positionals[1]?.match(/pmirror-(\d+\.\d+\.\d+)\.tgz$/)?.[1];
  process.exit(offered && !isNewer(offered, version) ? KEEP_EXIT_CODE : 0);
}

const say = (text = '') => console.log(values.background && text ? `${new Date().toISOString()} ${text}` : text);
const sites = values.site;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
// Without --site the helper runs on its own (from npm): the mirror is its own
// page at localhost, and no website may reach it.
const local = !sites.length;
const LOCAL_URL = `http://localhost:${PORT}`;
const site = local ? null : new URL(sites[0]).origin;
const pageUrl = site ?? LOCAL_URL;

function openBrowser(url) {
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', url]]
    : ['xdg-open', [url]];
  // cmd reads its line as it is: Node's quoting would turn "" into \"\".
  execFile(cmd, args, { windowsHide: true, windowsVerbatimArguments: true }, () => {});
}

// Brings the launcher of an older npm install up to date. The running launcher
// has its old text in memory, so this counts from the launcher's next start.
let launcherChanged = false;
async function updateNpmLauncher() {
  const launcher = join(defaultDataDir(), process.platform === 'win32' ? 'launcher.ps1' : 'Paper Mirror Helper');
  try {
    const script = await readFile(launcher, 'utf8');
    const updated = refreshNpmLauncher(script);
    if (updated === script) return;
    await writeFile(launcher, updated);
    launcherChanged = true;
    if (script.includes('paper-mirror@latest')) say('Updates now come from the pmirror package (Paper Mirror was renamed on npm).');
  } catch { /* Not installed from npm. */ }
}

// npm's own CLI next to this Node.js, so the login item can fetch updates
// without relying on PATH (launchd and scheduled tasks start with almost none).
function findNpmCli() {
  const bin = dirname(process.execPath);
  return [join(bin, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'), join(bin, 'node_modules', 'npm', 'bin', 'npm-cli.js')]
    .find((path) => existsSync(path)) ?? null;
}

if (command === 'uninstall') {
  const dir = defaultDataDir();
  const script = join(dir, process.platform === 'win32' ? 'uninstall.ps1' : 'uninstall.sh');
  if (!existsSync(script)) { say('Paper Mirror is not installed on this computer.'); process.exit(0); }
  const result = process.platform === 'win32'
    ? spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], { stdio: 'inherit' })
    : spawnSync('sh', [script], { stdio: 'inherit' });
  process.exit(result.status ?? 1);
}

if (command === 'install' && local) {
  const dir = resolve(defaultDataDir());
  try {
    // Keep a copy in the helper's own folder: the login item runs it from there
    // and refreshes it from npm at each start.
    await mkdir(dir, { recursive: true, mode: 0o700 });
    if (resolve(process.argv[1]) !== join(dir, 'bridge.mjs')) await copyFile(process.argv[1], join(dir, 'bridge.mjs'));
    const result = await install({ dir, npmCli: findNpmCli() });
    say('');
    say('  Paper Mirror is installed. It starts by itself when you log in.');
    say(`  Open ${LOCAL_URL} (pin or bookmark it) and select a frame in Paper.`);
    if (process.platform === 'darwin') say('  macOS may show a "Background Items Added" notice. That is the helper.');
    if (result.method === 'startup') say('  It was added to your Startup folder.');
    say('');
    say('  To remove it later, run: npx pmirror uninstall');
    say('');
    if (!values['no-open']) {
      // The login item gets the newest helper from npm before it starts, so
      // open the page once the helper answers (or after a minute regardless).
      const answers = () => fetch(`http://127.0.0.1:${PORT}/status`, { signal: AbortSignal.timeout(1000) }).then((r) => r.ok, () => false);
      for (let tries = 0; tries < 120 && !(await answers()); tries++) await sleep(500);
      openBrowser(LOCAL_URL);
    }
    setTimeout(() => process.exit(0), 500);
  } catch (error) {
    say(`Couldn't set Paper Mirror to start at login: ${error.message}`);
    say('You can still run it for this session: npx pmirror');
    process.exit(1);
  }
} else {

if (values.install || command === 'install') {
  const dir = dirname(resolve(process.argv[1]));
  // The login item downloads and runs bridge.mjs from the site at every start,
  // so it must come over https. Uninstalling deletes the folder, so it must be
  // the helper's own folder, where the install command puts bridge.mjs.
  if (new URL(site).protocol !== 'https:') {
    say('Paper Mirror can only be installed from an https site, such as your Vercel link.');
    process.exit(1);
  }
  if (dir !== resolve(defaultDataDir())) {
    say(`Install Paper Mirror with the install command on your site. It sets up ${defaultDataDir()}.`);
    process.exit(1);
  }
  try {
    const result = await install({ site, dir });
    say('');
    say('  Paper Mirror is installed. It starts by itself when you log in.');
    say(`  Open ${site} and select a frame in Paper. You can close this window.`);
    if (process.platform === 'darwin') say('  macOS may show a "Background Items Added" notice. That is the helper.');
    if (result.method === 'startup') say('  It was added to your Startup folder.');
    say('');
    say(`  To remove it later, run: ${result.uninstall}`);
    say('');
    process.exit(0);
  } catch (error) {
    say(`Couldn't set Paper Mirror to start at login: ${error.message}`);
    say(`You can still run it for this session: open ${site} and use "Just this time".`);
    process.exit(1);
  }
}

if (values.background && local) await updateNpmLauncher();

// The data folder is this helper's once it has the port (bridge.listen opens
// it): one waiting for another helper to close leaves it alone.
const store = createStore(defaultDataDir(), { log: say, open: false });
let bridge;
try {
  bridge = createBridge({ sites, store, assets: await loadAssets(), version, log: say, onUpdate: () => installUpdate(), onViewer: () => onViewer() });
} catch (error) {
  say(error.message);
  process.exit(1);
}

async function runningBridge() {
  return fetch(`http://127.0.0.1:${PORT}/status`).then((r) => r.json()).catch(() => null);
}

for (let waiting = false; ; waiting = true) {
  try {
    await bridge.listen(PORT);
    break;
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error;
    const running = await runningBridge();
    if (values.background) {
      // A helper started by hand is using the port. Take over once it's closed.
      if (!waiting) say(running?.app === 'paper-mirror' ? 'Another Paper Mirror window is running. Waiting for it to close.' : `Port ${PORT} is busy. Waiting for it to free up.`);
      await sleep(30_000);
      continue;
    }
    if (running?.app === 'paper-mirror') {
      const same = local ? !running.sites?.length : sites.every((s) => running.sites?.includes(new URL(s).origin));
      if (same && !values['no-open']) openBrowser(pageUrl);
      say(same
        ? 'Paper Mirror is already running (maybe installed to start at login). You can close this window.'
        : 'Paper Mirror is already running for a different setup. Close that window or uninstall it, then run this again.');
      process.exit(same ? 0 : 1);
    }
    say(`Port ${PORT} is used by another app. Quit it, then run this again.`);
    process.exit(1);
  }
}
// However it ends, what couldn't be saved yet gets a last try (once).
process.on('exit', () => store.flush());
// Ctrl+C, a quit, closing the terminal window (SIGHUP; on Windows SIGBREAK too).
const STOP_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP', ...(process.platform === 'win32' ? ['SIGBREAK'] : [])];

// Helpers pick up new versions (a newer release on npm, or a newer bridge.mjs
// on the site) by downloading them and restarting:
// - checked every 2 minutes (30 seconds after start)
// - installed at once when no preview is on screen, or when a preview tab is
//   opened or reloaded (the page shows "Connecting…" for a few seconds)
// - while someone keeps watching, nothing shows for an hour; then the toolbar
//   offers it (the download icon); clicking it shows the download as a
//   filling ring
// - if an install didn't take (still the old version afterwards), it isn't
//   retried by itself for an hour, and the toolbar offers it straight away
const UPDATE_CHECK_MS = Number(process.env.PAPER_MIRROR_UPDATE_CHECK_MS) || 2 * 60_000;
const FIRST_UPDATE_CHECK_MS = Number(process.env.PAPER_MIRROR_UPDATE_CHECK_MS) || 30_000;
const OFFER_AFTER_MS = Number(process.env.PAPER_MIRROR_UPDATE_OFFER_MS) || 60 * 60_000;
const RETRY_AFTER_MS = 60 * 60_000;
let pendingUpdate = null; // { id, version, note, dist, foundAt }

// Finds a newer helper. Returns { id, version, note, dist } (id is the version
// and dist says what to download) or null. For site installs, where id is the
// new file's hash, the rest is null.
async function findUpdate() {
  if (local) {
    const response = await fetch('https://registry.npmjs.org/pmirror/latest', { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error('npm unavailable');
    const { version: latest, whatsNew, dist } = await response.json();
    if (!latest || !isNewer(latest, version)) return null;
    // The release's changelog line, shown in the update tip.
    const note = typeof whatsNew === 'string' ? whatsNew.slice(0, 120) : null;
    return { id: latest, version: latest, note, dist };
  }
  const response = await fetch(site + '/bridge.mjs', { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error('Site unavailable');
  const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const latest = hash(Buffer.from(await response.arrayBuffer()));
  return latest !== hash(await readFile(process.argv[1])) ? { id: latest, version: null, note: null, dist: null } : null;
}

// An install of this update was tried recently and we're still on the old
// version: the download didn't work. Don't loop; offer it in the toolbar.
function failedRecently(update) {
  const attempt = store.settings().updateAttempt;
  return attempt?.id === update.id && Date.now() - attempt.at < RETRY_AFTER_MS;
}

// The helper downloads its replacement first, showing progress in the toolbar
// (from the site, or from npm checked against the registry's hash). Installed
// helpers then exit so the launcher restarts them on it. A helper run in a
// terminal has no launcher: it starts the new version itself, in the same
// terminal, and stays as its parent so Ctrl+C and closing the window still stop it.
let downloading = false;
let handedOver = false; // a new helper started from this terminal runs now
async function installUpdate() {
  const update = pendingUpdate;
  if (downloading || !update) return;
  downloading = true;
  store.saveSettings({ updateAttempt: { id: update.id, at: Date.now() } });
  // A tab that's just opening waits quietly (installing); a click shows the ring.
  const shown = { version: update.version, note: update.note, canInstall: true, ...(bridge.update?.installing && { installing: true }) };
  let sent = 0;
  bridge.setUpdate({ ...shown, progress: 0 });
  const onProgress = (progress) => {
    // About fifty updates for a whole download is plenty for the toolbar ring.
    const step = progress === null ? null : Math.round(progress * 50) / 50;
    if (step === sent) return;
    sent = step;
    bridge.setUpdate({ ...shown, progress: step });
  };
  let code;
  try {
    code = local ? await downloadNpmHelper(update.dist, { onProgress }) : await downloadSiteHelper(site, { onProgress });
  } catch (error) {
    say(`Couldn’t download the new helper (${error.message}). Keeping this one.`);
    downloading = false;
    // The toolbar goes back to offering the update.
    bridge.setUpdate({ version: shown.version, note: shown.note, canInstall: true, failed: true });
    return;
  }
  if (values.background) {
    // Put it in place for the launcher, which starts it when this one exits.
    // When it can't be, the helper in place stays whole, and keeps running.
    try {
      await writeFile(process.argv[1] + '.part', code);
      replaceFile(process.argv[1] + '.part', process.argv[1]);
      say('Restarting to update.');
    } catch (error) {
      say(`Couldn’t put the new helper in place (${error.code ?? error.message}). Keeping this one.`);
      await rm(process.argv[1] + '.part', { force: true }).catch(() => {});
      downloading = false;
      bridge.setUpdate({ version: shown.version, note: shown.note, canInstall: true, failed: true });
      return;
    }
    await bridge.close();
    // A changed launcher has to start again to use its new text. On a Mac,
    // launchd does that when it ends with an error.
    process.exit(launcherChanged && process.platform === 'darwin' ? 1 : UPDATE_EXIT_CODE);
  }
  const file = join(await mkdtemp(join(tmpdir(), 'paper-mirror-')), 'bridge.mjs');
  await writeFile(file, code);
  say('Restarting to update.');
  handedOver = true;
  const args = [file, ...process.argv.slice(2)];
  if (local && !args.includes('--no-open')) args.push('--no-open'); // the page is already open
  await bridge.close();
  for (const signal of STOP_SIGNALS) process.removeAllListeners(signal).on(signal, () => {}); // the new helper stops itself
  const child = spawn(process.execPath, args, { stdio: 'inherit' });
  child.on('exit', (code) => process.exit(code ?? 0));
  child.on('error', () => process.exit(1));
}

function offerUpdate(installing = false) {
  bridge.setUpdate({ version: pendingUpdate.version, note: pendingUpdate.note, canInstall: true, ...(installing && { installing: true }) });
}

// A preview tab opened or reloaded: apply a waiting update now.
function onViewer() {
  if (!pendingUpdate || failedRecently(pendingUpdate)) return;
  offerUpdate(true); // tells the page to wait for the restart
  setTimeout(() => { void installUpdate(); }, 300);
}

function scheduleUpdateCheck(delay = UPDATE_CHECK_MS) {
  setTimeout(async () => {
    try {
      const found = await findUpdate();
      if (!found) { pendingUpdate = null; bridge.setUpdate(null); }
      else {
        if (pendingUpdate?.id !== found.id) pendingUpdate = { ...found, foundAt: Date.now() };
        const failed = failedRecently(found);
        // An install that works ends this helper. One that doesn't is offered
        // in the toolbar, and checking goes on.
        if (!failed && !bridge.watching) await installUpdate();
        // Someone is watching (or it can't install itself): offer it after an
        // hour, or now if an install didn't work.
        else if (failed || Date.now() - pendingUpdate.foundAt >= OFFER_AFTER_MS) offerUpdate();
      }
    } catch { /* Offline or the site is down. Try again later. */ }
    if (!handedOver) scheduleUpdateCheck();
  }, delay);
}

if (values.background) {
  say(`Paper Mirror ${version} is running in the background for ${pageUrl}.`);
  scheduleUpdateCheck(FIRST_UPDATE_CHECK_MS);
} else {
  say('');
  say('  Paper Mirror is running.');
  say('');
  say(`  Open ${pageUrl} in your browser and select a frame in Paper.`);
  scheduleUpdateCheck(FIRST_UPDATE_CHECK_MS);
  if (!local) say(`  Using Safari? Open ${LOCAL_URL} instead.`);
  else if (!values['no-open']) openBrowser(LOCAL_URL);
  say('');
  say('  Closing this window stops it. Paper is only read while you can see a preview tab.');
  if (local) say('  To keep it running and start it at login, run: npx pmirror install');
  say('  Press Ctrl+C to stop.');
  say('');
}

for (const signal of STOP_SIGNALS) {
  process.once(signal, async () => {
    say(values.background ? 'Stopping.' : '\nStopping Paper Mirror…');
    await bridge.close();
    process.exit(0);
  });
}
}
