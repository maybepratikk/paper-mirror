#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createBridge, PORT } from './service.mjs';
import { loadAssets } from './assets.mjs';
import { createStore, defaultDataDir } from './store.mjs';
import { install, UPDATE_EXIT_CODE } from './install.mjs';

const version = typeof PAPER_MIRROR_VERSION === 'string' ? PAPER_MIRROR_VERSION : 'dev';
const { values } = parseArgs({
  options: {
    site: { type: 'string', multiple: true, default: [] },
    install: { type: 'boolean', default: false },
    background: { type: 'boolean', default: false },
  },
});

const say = (text = '') => console.log(values.background && text ? `${new Date().toISOString()} ${text}` : text);
const sites = values.site;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
if (!sites.length) {
  say('Paper Mirror needs the address of your mirror site.');
  say('Run the start command shown on your site, or: node bridge.mjs --site https://your-mirror.vercel.app');
  process.exit(1);
}
const site = new URL(sites[0]).origin;

if (values.install) {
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

let bridge;
try {
  bridge = createBridge({ sites, store: createStore(defaultDataDir()), assets: await loadAssets(), version, log: say });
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
      const same = sites.every((s) => running.sites?.includes(new URL(s).origin));
      say(same
        ? 'Paper Mirror is already running (maybe installed to start at login). You can close this window.'
        : 'Paper Mirror is already running for a different site. Close that window or uninstall it, then run this again.');
      process.exit(same ? 0 : 1);
    }
    say(`Port ${PORT} is used by another app. Quit it, then run this again.`);
    process.exit(1);
  }
}

// Installed helpers pick up redeploys: every 6 hours, if the site has a newer
// bridge.mjs and no preview tab is open, exit so the launcher downloads it.
const UPDATE_CHECK_MS = Number(process.env.PAPER_MIRROR_UPDATE_CHECK_MS) || 6 * 60 * 60_000;
function scheduleUpdateCheck(delay = UPDATE_CHECK_MS) {
  setTimeout(async () => {
    try {
      const response = await fetch(site + '/bridge.mjs', { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error('Site unavailable');
      const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
      const latest = hash(Buffer.from(await response.arrayBuffer()));
      const current = hash(await readFile(process.argv[1]));
      if (latest !== current) {
        if (bridge.viewers > 0) { scheduleUpdateCheck(10 * 60_000); return; }
        say('A newer helper is available. Restarting to update.');
        await bridge.close();
        process.exit(UPDATE_EXIT_CODE);
      }
    } catch { /* Offline or the site is down. Try again later. */ }
    scheduleUpdateCheck();
  }, delay);
}

if (values.background) {
  say(`Paper Mirror ${version} is running in the background for ${site}.`);
  scheduleUpdateCheck();
} else {
  say('');
  say('  Paper Mirror is running.');
  say('');
  say(`  Open ${site} in your browser and select a frame in Paper.`);
  say(`  Using Safari? Open http://localhost:${PORT} instead.`);
  say('');
  say('  Keep this window open while you preview. Paper is only read while a preview tab is open.');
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
