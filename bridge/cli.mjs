#!/usr/bin/env node
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createBridge, PORT } from './service.mjs';
import { loadAssets } from './assets.mjs';
import { createStore, defaultDataDir } from './store.mjs';
import { install, UPDATE_EXIT_CODE } from './install.mjs';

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
if (command && !['install', 'uninstall'].includes(command)) {
  console.log(`Unknown command "${command}". Run pmirror, pmirror install or pmirror uninstall.`);
  process.exit(1);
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
  execFile(cmd, args, { windowsHide: true }, () => {});
}

// Brings an older npm login item's launcher up to date: the package was
// renamed from paper-mirror to pmirror, and the update step now always asks
// npm for the newest release instead of trusting npm's short-lived cache.
// It takes effect at the next start or update.
async function renameNpmLauncher() {
  const launcher = join(defaultDataDir(), process.platform === 'win32' ? 'launcher.ps1' : 'Paper Mirror Helper');
  try {
    const script = await readFile(launcher, 'utf8');
    const updated = script
      .replaceAll('pack paper-mirror@latest', 'pack pmirror@latest')
      .replaceAll('pack pmirror@latest --silent', 'pack pmirror@latest --prefer-online --silent');
    if (updated === script) return;
    await writeFile(launcher, updated);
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
    if (!values['no-open']) setTimeout(() => openBrowser(LOCAL_URL), 1500);
    setTimeout(() => process.exit(0), 2000);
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

if (values.background && local) await renameNpmLauncher();

let bridge;
try {
  bridge = createBridge({ sites, store: createStore(defaultDataDir()), assets: await loadAssets(), version, log: say, onUpdate: () => installUpdate() });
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

// Installed helpers pick up new versions (a newer bridge.mjs on the site, or a
// newer release on npm) by exiting so the launcher downloads it.
// Checked a minute after start, then every 10 minutes. It restarts to update when no
// preview is on screen (no tab, or tabs in the background), so a pinned tab
// still gets updates without interrupting someone looking at a frame.
const UPDATE_CHECK_MS = Number(process.env.PAPER_MIRROR_UPDATE_CHECK_MS) || 10 * 60_000;
const FIRST_UPDATE_CHECK_MS = Number(process.env.PAPER_MIRROR_UPDATE_CHECK_MS) || 60_000;
// Finds a newer helper: a newer release on npm, or a different bridge.mjs on
// the site. Returns { version } (version is null for site installs) or null.
async function findUpdate() {
  if (local) {
    const response = await fetch('https://registry.npmjs.org/pmirror/latest', { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error('npm unavailable');
    const { version: latest } = await response.json();
    return latest && latest !== version && version !== 'dev' ? { version: latest } : null;
  }
  const response = await fetch(site + '/bridge.mjs', { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error('Site unavailable');
  const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const latest = hash(Buffer.from(await response.arrayBuffer()));
  return latest !== hash(await readFile(process.argv[1])) ? { version: null } : null;
}

// Exit so the launcher downloads the new helper and starts it again.
async function installUpdate() {
  say('Restarting to update.');
  await bridge.close();
  process.exit(UPDATE_EXIT_CODE);
}

function scheduleUpdateCheck(delay = UPDATE_CHECK_MS) {
  setTimeout(async () => {
    try {
      const found = await findUpdate();
      if (found) {
        // Installed helpers update by themselves when no preview is on screen.
        // Otherwise the toolbar offers it: a click updates installed helpers;
        // a helper run from a terminal says how to get the new version.
        if (values.background && !bridge.watching) { await installUpdate(); return; }
        bridge.setUpdate({ version: found.version, canInstall: values.background });
      }
    } catch { /* Offline or the site is down. Try again later. */ }
    scheduleUpdateCheck();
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
  say('  Closing this window stops it. Paper is only read while a preview tab is open.');
  if (local) say('  To keep it running and start it at login, run: npx pmirror install');
  say('  Press Ctrl+C to stop.');
  say('');
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    say(values.background ? 'Stopping.' : '\nStopping Paper Mirror…');
    await bridge.close();
    process.exit(0);
  });
}
}
