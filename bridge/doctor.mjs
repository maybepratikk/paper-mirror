// `pmirror doctor`: checks everything Paper Mirror depends on and explains
// what's wrong in plain words. It only reads, and asks Paper two free questions
// (get_basic_info, and which requests it accepts), so it costs no Paper calls.
// It asks the helper only what it would show a mirror tab (and which Claude
// Code it runs), reads the agents' settings and runs `claude --version`, only
// ever for a Claude Code it finds on this computer itself. It never changes
// anything: no agent's settings, no Autopilot switch. Each
// question has a time limit, so a helper, Paper or Claude Code that doesn't
// answer can't keep it waiting, and the ones that don't need each other's
// answers are asked at the same time.
import { spawn } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { agentCommand, agentFiles, KNOWN, scanAgents, settingsProblem } from './agents.mjs';
import { CLAUDE_NEEDED, chosenAgent, claudeCandidates } from './autopilot.mjs';
import { RUNNERS } from './runners.mjs';
import { LABEL } from './install.mjs';
import { ChangedError, ClosedError, findPaperCli, PaperClient } from './paper.mjs';
import { describeProblem } from './paper-tools.mjs';
import { isNewer } from './update.mjs';

const TIMEOUT = 5000;
const PAPER_WAIT = 20_000; // all of Paper's questions together

// The work, or an error once ms have gone by.
function within(ms, work) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('No answer in time')), ms); });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

// A helper route that only reads, as JSON, or null.
async function ask(fetch, url, timeout) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

// The settings the helper saved, the way it reads them.
async function savedSettings(dataDir) {
  try { return JSON.parse(await readFile(join(dataDir, 'settings.json'), 'utf8')) ?? {}; } catch { return {}; }
}

// The version in what `claude --version` printed, like "2.1.0 (Claude Code)":
// the line that says Claude Code, or else a line that's only a version. Other
// lines, like a warning about Node.js, can have versions in them too.
function versionIn(output) {
  const lines = String(output).split(/\r?\n/)
    .map((line) => /^\s*v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(?:\+\S*)?\s*(\(Claude Code\))?\s*$/i.exec(line))
    .filter(Boolean);
  return (lines.find((line) => line[2]) ?? lines[0])?.[1] ?? null;
}

// Stopping the doctor (Ctrl-C, a closed terminal, kill) or its end.
const STOPS = ['SIGINT', 'SIGTERM', 'SIGHUP'];

// Stops the doctor the way it was asked to, once nothing else listens.
function raise(signal) {
  try { process.kill(process.pid, signal); } catch { process.exit(1); }
}

// What `claude --version` says, like "2.1.0", or null. It's done once Claude
// Code exits, even if something it started keeps its output open. One that
// doesn't answer in time is stopped, with everything it started, and so is one
// that's still running when the doctor is stopped or done: it runs in a group
// of its own, which Ctrl-C in the terminal doesn't reach.
export function claudeVersionOf(bin, timeout = TIMEOUT) {
  return new Promise((resolve) => {
    const group = process.platform !== 'win32';
    let output = '';
    let done = false;
    let timer;
    let drain;
    let child;
    const stop = () => {
      try { if (group) process.kill(-child.pid, 'SIGKILL'); else child.kill('SIGKILL'); } catch { /* already gone */ }
    };
    const stopped = (signal) => { stop(); finish(null); raise(signal); };
    const finish = (version) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      clearTimeout(drain);
      for (const signal of STOPS) process.off(signal, stopped);
      process.off('exit', stop);
      child?.stdout?.destroy();
      child?.unref();
      resolve(version);
    };
    // Listening first: a signal with no one listening would end the doctor
    // at once, and leave what it just started running in its own group.
    for (const signal of STOPS) process.on(signal, stopped);
    process.on('exit', stop);
    try {
      child = spawn(bin, ['--version'], { stdio: ['ignore', 'pipe', 'ignore'], detached: group, windowsHide: true });
    } catch {
      finish(null);
      return;
    }
    timer = setTimeout(() => { stop(); finish(null); }, timeout);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.on('error', () => finish(null));
    child.on('exit', (code) => {
      // What it printed can still be on its way.
      const read = () => finish(code === 0 ? versionIn(output) : null);
      if (child.stdout.readableEnded) { read(); return; }
      child.stdout.once('end', read);
      drain = setTimeout(read, 250);
    });
  });
}

// Older than the Claude Code Autopilot needs. A pre-release, like 2.0.31-beta.1,
// comes before its release.
function tooOld(version) {
  const [, release, pre] = /^(\d+\.\d+\.\d+)(-.+)?/.exec(version) ?? [];
  return Boolean(release) && (isNewer(CLAUDE_NEEDED, release) || (release === CLAUDE_NEEDED && Boolean(pre)));
}

// Whether Paper Desktop is open, and still takes what the mirror asks for.
async function askPaper(paper) {
  try {
    await paper.connect();
    await paper.basicInfo();
    return [{ status: 'ok', text: 'Paper Desktop is open with a design file' }, ...await paperAccepts(paper)];
  } catch (error) {
    if (error instanceof ChangedError) return paperAccepts(paper, true);
    return [error instanceof ClosedError
      ? { status: 'fail', text: 'Paper Desktop isn’t running, or has no design file open', fix: 'Open Paper Desktop and a design file.' }
      : UNREACHABLE];
  }
}
const UNREACHABLE = { status: 'fail', text: 'Couldn’t reach Paper Desktop', fix: 'Open Paper Desktop. If it’s already open, quit and reopen it.' };

// Autopilot on or off, and the Claude Code it runs.
//   helperFinds: whether the running helper finds Claude Code (null: no helper says)
//   here: whether the doctor finds one itself
//   checked: whether a Claude Code was asked its version (version: its answer)
//   sure: whether that's the one Autopilot runs
//   update: how to start that one to update it (claude, or its path)
//   agents: whether an agent takes the comments meanwhile
// The mirror leaves Autopilot out while there's no Claude Code (no row in the
// Agents menu, comments go to the connected agents), so that's only a warning.
function autopilotCheck({ enabled, helperFinds, here, checked, version, sure, update = 'claude', agents = true }) {
  const found = helperFinds ?? here;
  const old = Boolean(version) && tooOld(version);
  const needs = `It needs ${CLAUDE_NEEDED} or newer.`;
  if (!enabled) {
    if (!found) return { status: 'ok', text: here ? 'Autopilot is off (the helper can’t find Claude Code)' : 'Autopilot is off (it needs Claude Code, which isn’t installed)' };
    if (old) return { status: 'warn', text: `Autopilot is off, and Claude Code ${version} is too old for it`, fix: `${needs} Run ${update} update before you turn it on.` };
    return { status: 'ok', text: version ? `Autopilot is off (Claude Code ${version} can run it)` : 'Autopilot is off (Claude Code is installed)' };
  }
  const meanwhile = agents ? ' Until then, comments go to your connected agents.' : '';
  if (!found) {
    return here
      ? { status: 'warn', text: 'Autopilot is on, but the helper can’t find Claude Code', fix: `Install it with the installer from claude.com/claude-code, so the helper can find it.${meanwhile}` }
      : { status: 'warn', text: 'Autopilot is on, but Claude Code isn’t installed', fix: `Install Claude Code from claude.com/claude-code and sign in to it once.${meanwhile}` };
  }
  if (!checked) return { status: 'ok', text: 'Autopilot is on, and the helper finds Claude Code' };
  if (old) {
    return sure
      ? { status: 'fail', text: `Autopilot is on, but Claude Code ${version} is too old for it`, fix: `${needs} Run ${update} update.` }
      : { status: 'warn', text: `Autopilot is on, and the Claude Code found here (${version}) is too old for it`, fix: `${needs} Run ${update} update.` };
  }
  if (!version) return { status: 'warn', text: 'Autopilot is on, but Claude Code didn’t say its version', fix: `${needs} Run claude --version to see yours.` };
  return { status: 'ok', text: sure ? `Autopilot is on, with Claude Code ${version}` : `Autopilot is on, and the Claude Code found here (${version}) can run it` };
}

// Autopilot on with another agent than Claude Code: whether the helper finds
// its command, and whether it's signed in, as far as the helper knows.
function backgroundCheck({ name, found, signedIn, agents = true }) {
  const meanwhile = agents ? ' Until then, comments go to your connected agents.' : '';
  if (!found) return { status: 'warn', text: `Autopilot is on with ${name}, but the helper can’t find ${name}`, fix: `Install ${name}, or connect another agent in the mirror’s Agents menu.${meanwhile}` };
  if (signedIn === false) return { status: 'warn', text: `Autopilot is on with ${name}, but ${name} isn’t signed in`, fix: `Click Sign in on ${name} in the mirror’s Agents menu.${meanwhile}` };
  return { status: 'ok', text: `Autopilot is on, with ${name}` };
}

// A path as itself, following links, to tell two names for one file apart.
function real(path) {
  try { return realpathSync(path); } catch { return resolve(path); }
}

// The Claude Code the helper says it runs, as the doctor found it on this
// computer itself, or null. Whatever answers on the helper's port could name
// any program, so the doctor only ever runs one of its own, by its own path.
function foundHere(named, found) {
  if (typeof named !== 'string' || !isAbsolute(named)) return null;
  const target = real(named);
  return found.find((path) => real(path) === target) ?? null;
}

// How to start a Claude Code in a terminal to update it: claude when it's the
// one found first, else its path.
function updateCommand(bin, local) {
  if (!bin || !local || real(bin) === real(local)) return 'claude';
  return /\s/.test(bin) ? `"${bin}"` : bin;
}

const either = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names[0]);

// An agent's Paper Mirror command that points to a file that's gone, like a
// Node.js that was updated since. Only the program and, for Node.js, the
// script it runs: other arguments can be a file that's made later, or a switch
// that looks like a path (cmd /c).
function gone(command) {
  if (!command) return false;
  const node = /^node(js)?(\.exe)?$/i.test(String(command.command).split(/[\\/]/).pop());
  const script = node ? command.args.find((arg) => !arg.startsWith('-')) : null;
  return [command.command, script].some((part) => typeof part === 'string' && isAbsolute(part) && !existsSync(part));
}

// Why an agent's settings can't be read, in a line and what to do.
function unreadable(agent, problem, home) {
  const path = agentFiles(home)[agent.key].config;
  const shown = path.startsWith(home) ? join('~', path.slice(home.length)) : path;
  const then = `then connect ${agent.name} in the mirror’s Agents menu.`;
  return {
    status: 'warn', text: `Couldn’t read ${agent.name}’s settings in ${shown}`,
    fix: problem === 'invalid' ? `It isn’t valid ${agent.key === 'codex' ? 'TOML' : 'JSON'}. Fix it, ${then}` : `Check that it’s there and that you can open it, ${then}`,
  };
}

// The agents that pick up comments: set up in their own settings, and
// connected right now (known only while the helper runs). any: whether one
// takes the comments.
function agentChecks({ agents, others }, { home, helperRuns, autopilot }) {
  const results = [];
  let any = Boolean(others.length);
  const problems = new Map(agents.map((agent) => [agent.key, settingsProblem(agent.key, home)]));
  const waiting = (sessions) => (sessions.some((session) => session.waiting) ? ' and waiting for your comments' : '');
  for (const agent of agents) {
    const live = Array.isArray(agent.live) ? agent.live : [];
    if (problems.get(agent.key)) results.push(unreadable(agent, problems.get(agent.key), home));
    if (agent.configured && gone(agentCommand(agent.key, home))) {
      results.push({ status: 'fail', text: `${agent.name} is set up, but its Paper Mirror command points to a file that’s gone`, fix: `In the mirror’s Agents menu, disconnect ${agent.name} and connect it again.` });
    } else if (live.length) {
      results.push({ status: 'ok', text: agent.configured ? `${agent.name} is connected${waiting(live)}` : `${agent.name} is disconnected, and keeps Paper Mirror until you restart it` });
    } else if (agent.configured) {
      results.push({ status: 'ok', text: helperRuns ? `${agent.name} is set up for Paper Mirror, not connected right now` : `${agent.name} is set up for Paper Mirror` });
    } else {
      continue;
    }
    any = true;
  }
  for (const session of others) results.push({ status: 'ok', text: `${session.name} is connected${waiting([session])}` });
  if (any || autopilot) return { results, any };
  // Connect can't fix an agent whose settings can't be read, and one that's
  // there needs no installing: its own line says what to do.
  const ready = agents.filter((agent) => agent.installed && !problems.get(agent.key)).map((agent) => agent.name);
  const none = { status: 'warn', text: 'No agent is connected to Paper Mirror' };
  if (ready.length) none.fix = `Connect ${either(ready)} in the mirror’s Agents menu.`;
  else if (![...problems.values()].some(Boolean)) none.fix = 'Install Claude Code, Codex, Gemini CLI or Cursor, or add Paper Mirror’s MCP server to your agent.';
  return { results: [...results, none], any };
}

// Paper Desktop updates itself, and its tools change with it.
const NEEDS_UPDATE = 'Update Paper Mirror. If it’s already the newest version, please report this: github.com/maybepratikk/paper-mirror/issues';
async function paperAccepts(paper, refused = false) {
  const problems = await paper.checkTools().catch(() => null);
  if (refused && !problems?.length) return [{ status: 'fail', text: 'Paper Desktop was updated, and Paper Mirror can’t read it yet', fix: NEEDS_UPDATE }];
  if (!problems) return [{ status: 'warn', text: 'Paper didn’t say which requests it accepts', fix: 'If the mirror shows your frames, nothing is wrong.' }];
  if (!problems.length) return [{ status: 'ok', text: 'Paper accepts everything Paper Mirror asks for' }];
  return problems.map((problem) => ({ status: 'fail', text: describeProblem(problem), fix: NEEDS_UPDATE }));
}

// Paper, through its documented `paper mcp` command when there is one. Its
// connection is closed before the doctor is done.
async function paperChecks({ paperCli, connectPaper, paperWait, timeout }) {
  const results = [];
  if (!paperCli) results.push({ status: 'warn', text: 'Paper’s paper command wasn’t found, so the older connection is used', fix: 'Update Paper Desktop to get it.' });
  const paper = connectPaper(paperCli);
  try {
    results.push(...await within(paperWait, askPaper(paper)));
  } catch {
    results.push(UNREACHABLE);
  } finally {
    await within(timeout, Promise.resolve().then(() => paper.close())).catch(() => {});
  }
  return results;
}

// Each check gives { status: 'ok' | 'warn' | 'fail', text, fix? }.
export async function diagnose({
  version, port, dataDir,
  platform = process.platform, home = homedir(), nodeVersion = process.version,
  paperCli = findPaperCli(), connectPaper = (cli) => new PaperClient(() => true, { paperCli: cli }),
  fetch = globalThis.fetch, claudes = claudeCandidates, claudeVersion = claudeVersionOf,
  timeout = TIMEOUT, paperWait = PAPER_WAIT,
}) {
  const [paperResults, rest] = await Promise.all([
    paperChecks({ paperCli, connectPaper, paperWait, timeout }),
    helperChecks({ version, port, dataDir, platform, home, fetch, claudes, claudeVersion, timeout }),
  ]);
  return [{ status: 'ok', text: `Node.js ${nodeVersion}` }, ...paperResults, ...rest];
}

// The helper on its port, and what it knows: Autopilot, the agents, updates.
async function helperChecks({ version, port, dataDir, platform, home, fetch, claudes, claudeVersion, timeout }) {
  const results = [];
  const helperUrl = `http://127.0.0.1:${port}`;
  let helper = null;
  let silent = false;
  try {
    const response = await fetch(`${helperUrl}/status`, { signal: AbortSignal.timeout(timeout) });
    helper = await response.json().catch(() => ({})); // something else answers on the port
  } catch (error) {
    silent = error?.name === 'TimeoutError'; // it took the connection, and said nothing
  }
  if (helper?.app === 'paper-mirror') {
    const tabs = helper.viewers === 1 ? '1 tab open' : `${helper.viewers ?? 0} tabs open`;
    results.push({ status: 'ok', text: `The helper (${helper.version}) is running at localhost:${port}, ${tabs}` });
  } else if (helper || silent) {
    const fix = `Quit it, then run npx pmirror again. On a Mac, lsof -i tcp:${port} shows which app.`;
    results.push({ status: 'fail', text: helper ? `Port ${port} is used by another app` : `Something on port ${port} doesn’t answer`, fix });
  } else {
    results.push({ status: 'warn', text: 'No helper is running', fix: 'Run npx pmirror (this time only) or npx pmirror install (starts at login).' });
  }
  const helperRuns = helper?.app === 'paper-mirror';

  // Autopilot, as the helper has it (or as it was left, when none runs), and
  // the Claude Code it runs: the one the helper names when it's one found
  // here, else the one found here, which may not be it.
  const autopilot = async () => {
    const answer = helperRuns ? await ask(fetch, `${helperUrl}/autopilot`, timeout) : null;
    const said = answer && typeof answer === 'object' && typeof answer.enabled === 'boolean' ? answer : null;
    // Which agent is on: a helper from 0.8 says (agent); before, on was Claude Code.
    const agent = !said ? chosenAgent(await savedSettings(dataDir))
      : 'agent' in said ? (typeof said.agent === 'string' && Object.hasOwn(RUNNERS, said.agent) ? said.agent : null)
      : said.enabled ? 'claude' : null;
    const signedIn = said && typeof said.signedIn === 'boolean' ? said.signedIn : null;
    if (agent && agent !== 'claude') {
      const found = said && 'bin' in said ? typeof said.bin === 'string' && Boolean(said.bin) : Boolean(RUNNERS[agent].find());
      return { agent, name: RUNNERS[agent].name, found, signedIn, enabled: false, helperFinds: null, here: Boolean(claudes()[0]), local: claudes()[0] ?? null };
    }
    const enabled = agent === 'claude';
    const found = claudes();
    const local = found[0] ?? null;
    const tells = Boolean(said) && 'claude' in said; // helpers before 0.7.7 only say whether they found one
    const helperFinds = !said ? null : tells ? typeof said.claude === 'string' && Boolean(said.claude) : said.available === true;
    const theirs = tells ? foundHere(said.claude, found) : null;
    const bin = theirs ?? (helperFinds === false ? null : local);
    const version = bin ? await within(timeout, claudeVersion(bin, timeout)).catch(() => null) : null;
    return { agent, signedIn, enabled, helperFinds, here: Boolean(local), checked: Boolean(bin), version, sure: !said || Boolean(theirs), update: updateCommand(bin, local), local };
  };
  // Agents: their own settings are only read here, never changed.
  const agentsAnswer = async () => (helperRuns ? ask(fetch, `${helperUrl}/agents`, timeout) : null);
  const [pilot, asked, latest] = await Promise.all([autopilot(), agentsAnswer(), npmChecks({ helper, version, fetch, timeout })]);

  const claudeFound = pilot.helperFinds ?? pilot.here;
  const scan = Array.isArray(asked?.agents) ? null : scanAgents({ home, claudeBin: () => pilot.local });
  const agents = scan ? { agents: KNOWN.map(({ key, name }) => ({ key, name, ...scan[key], live: [] })), others: [] }
    : { agents: asked.agents, others: Array.isArray(asked.others) ? asked.others : [] };
  const background = pilot.agent === 'claude' ? claudeFound : Boolean(pilot.agent) && pilot.found;
  const agentLines = agentChecks(agents, { home, helperRuns: helperRuns && !scan, autopilot: background });
  results.push(pilot.agent && pilot.agent !== 'claude' ? backgroundCheck({ ...pilot, agents: agentLines.any }) : autopilotCheck({ ...pilot, agents: agentLines.any }));
  if (pilot.agent === 'claude' && claudeFound && pilot.signedIn === false) {
    results.push({ status: 'warn', text: 'Claude Code isn’t signed in', fix: 'Click Sign in on Claude Code in the mirror’s Agents menu.' });
  }
  results.push(...agentLines.results);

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

  results.push(latest);
  return results;
}

// The newest version on npm, against the running helper (or this one). A
// helper for a Vercel site updates from that site instead.
async function npmChecks({ helper, version, fetch, timeout }) {
  if (helper?.sites?.length) return { status: 'ok', text: `Updates come from ${helper.sites[0]}` };
  try {
    const response = await fetch('https://registry.npmjs.org/pmirror/latest', { signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw new Error('npm unavailable');
    const { version: latest } = await response.json();
    const current = helper?.app === 'paper-mirror' ? helper.version : version;
    return isNewer(latest, current)
      ? { status: 'warn', text: `${latest} is available (running ${current})`, fix: 'It installs itself within a few minutes, or when you reload the mirror.' }
      : { status: 'ok', text: `Up to date (${current})` };
  } catch {
    return { status: 'warn', text: 'Couldn’t reach npm to check for updates', fix: 'Check your internet connection.' };
  }
}

// While the doctor works in a terminal: "Checking…", which goes once the
// report is ready, or when it's stopped (never into piped output). The
// returned function takes it away.
export function checking(stream = process.stderr, { signals = process, stopWith = raise } = {}) {
  if (!stream.isTTY) return () => {};
  stream.write('  Checking…');
  const done = () => {
    stream.write('\r\x1b[K');
    for (const signal of ['SIGINT', 'SIGTERM']) signals.off(signal, stopped);
  };
  const stopped = (signal) => { done(); stopWith(signal); };
  for (const signal of ['SIGINT', 'SIGTERM']) signals.on(signal, stopped);
  return done;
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
