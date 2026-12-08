// `pmirror doctor`: checks everything Paper Mirror depends on and explains
// what's wrong in plain words. It only reads, and asks Paper two free questions
// (get_basic_info, and which requests it accepts), so it costs no Paper calls.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { LABEL } from './install.mjs';
import { ChangedError, ClosedError, findPaperCli, PaperClient } from './paper.mjs';
import { describeProblem } from './paper-tools.mjs';
import { isNewer } from './update.mjs';

const TIMEOUT = 5000;

// Paper Desktop updates itself, and its tools change with it.
const NEEDS_UPDATE = 'Update Paper Mirror. If it’s already the newest version, please report this: github.com/maybepratikk/paper-mirror/issues';
async function paperAccepts(paper, refused = false) {
  const problems = await paper.checkTools().catch(() => null);
  if (refused && !problems?.length) return [{ status: 'fail', text: 'Paper Desktop was updated, and Paper Mirror can’t read it yet', fix: NEEDS_UPDATE }];
  if (!problems) return [{ status: 'warn', text: 'Paper didn’t say which requests it accepts', fix: 'If the mirror shows your frames, nothing is wrong.' }];
  if (!problems.length) return [{ status: 'ok', text: 'Paper accepts everything Paper Mirror asks for' }];
  return problems.map((problem) => ({ status: 'fail', text: describeProblem(problem), fix: NEEDS_UPDATE }));
}

// Each check gives { status: 'ok' | 'warn' | 'fail', text, fix? }.
export async function diagnose({
  version, port, dataDir,
  platform = process.platform, home = homedir(), nodeVersion = process.version,
  paperCli = findPaperCli(), connectPaper = (cli) => new PaperClient(() => true, { paperCli: cli }),
  fetch = globalThis.fetch,
}) {
  const results = [{ status: 'ok', text: `Node.js ${nodeVersion}` }];

  // Paper, through its documented `paper mcp` command when there is one.
  if (!paperCli) results.push({ status: 'warn', text: 'Paper’s paper command wasn’t found, so the older connection is used', fix: 'Update Paper Desktop to get it.' });
  const paper = connectPaper(paperCli);
  try {
    await paper.connect();
    await paper.basicInfo();
    results.push({ status: 'ok', text: 'Paper Desktop is open with a design file' });
    results.push(...await paperAccepts(paper));
  } catch (error) {
    if (error instanceof ChangedError) results.push(...await paperAccepts(paper, true));
    else results.push(error instanceof ClosedError
      ? { status: 'fail', text: 'Paper Desktop isn’t running, or has no design file open', fix: 'Open Paper Desktop and a design file.' }
      : { status: 'fail', text: 'Couldn’t reach Paper Desktop', fix: 'Open Paper Desktop. If it’s already open, quit and reopen it.' });
  } finally {
    paper.close();
  }

  // The helper on its port.
  let helper = null;
  try {
    const response = await fetch(`http://127.0.0.1:${port}/status`, { signal: AbortSignal.timeout(TIMEOUT) });
    helper = await response.json().catch(() => ({})); // something else answers on the port
  } catch { /* Nothing answers on the port. */ }
  if (helper?.app === 'paper-mirror') {
    const tabs = helper.viewers === 1 ? '1 tab open' : `${helper.viewers ?? 0} tabs open`;
    results.push({ status: 'ok', text: `The helper (${helper.version}) is running at localhost:${port}, ${tabs}` });
  } else if (helper) {
    results.push({ status: 'fail', text: `Port ${port} is used by another app`, fix: `Quit it, then run npx pmirror again. On a Mac, lsof -i tcp:${port} shows which app.` });
  } else {
    results.push({ status: 'warn', text: 'No helper is running', fix: 'Run npx pmirror (this time only) or npx pmirror install (starts at login).' });
  }

  // Starting at login (macOS and Windows).
  const loginItem = platform === 'darwin' ? join(home, 'Library', 'LaunchAgents', `${LABEL}.plist`)
    : platform === 'win32' ? join(dataDir, 'launcher.ps1') : null;
  if (loginItem && existsSync(loginItem)) {
    const launcher = await readFile(join(dataDir, platform === 'win32' ? 'launcher.ps1' : 'Paper Mirror Helper'), 'utf8').catch(() => '');
    const source = launcher.includes('pmirror@latest') ? 'npm' : /SITE=|\$Site/.test(launcher) ? 'your site' : null;
    results.push(source
      ? { status: 'ok', text: `Installed to start at login, updating from ${source}` }
      : { status: 'fail', text: 'The login item is there but its launcher is missing', fix: 'Run npx pmirror install again.' });
  } else if (loginItem) {
    results.push({ status: 'warn', text: 'Not installed to start at login', fix: 'Run npx pmirror install to keep it running.' });
  }

  // The newest version on npm, against the running helper (or this one). A
  // helper for a Vercel site updates from that site instead.
  if (helper?.sites?.length) {
    results.push({ status: 'ok', text: `Updates come from ${helper.sites[0]}` });
    return results;
  }
  try {
    const response = await fetch('https://registry.npmjs.org/pmirror/latest', { signal: AbortSignal.timeout(TIMEOUT) });
    if (!response.ok) throw new Error('npm unavailable');
    const { version: latest } = await response.json();
    const current = helper?.app === 'paper-mirror' ? helper.version : version;
    results.push(isNewer(latest, current)
      ? { status: 'warn', text: `${latest} is available (running ${current})`, fix: 'It installs itself within a few minutes, or when you reload the mirror.' }
      : { status: 'ok', text: `Up to date (${current})` });
  } catch {
    results.push({ status: 'warn', text: 'Couldn’t reach npm to check for updates', fix: 'Check your internet connection.' });
  }
  return results;
}

const MARKS = { ok: '✓', warn: '!', fail: '✗' };

export function report(results, version) {
  const lines = ['', `  Paper Mirror doctor (${version})`, ''];
  for (const { status, text, fix } of results) {
    lines.push(`  ${MARKS[status]} ${text}`);
    if (fix) lines.push(`      ${fix}`);
  }
  const problems = results.filter((result) => result.status === 'fail').length;
  lines.push('', problems ? `  ${problems} problem${problems > 1 ? 's' : ''} found.` : '  Everything Paper Mirror needs is in place.', '');
  return { text: lines.join('\n'), problems };
}
