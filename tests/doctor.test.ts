import { spawn } from 'node:child_process';
import { EventEmitter, once } from 'node:events';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { agentCommand, agentFiles, connectAgent, disconnectAgent, KNOWN, scanAgents } from '../bridge/agents.mjs';
import { checking, claudeVersionOf, diagnose, report } from '../bridge/doctor.mjs';
import { createBridge } from '../bridge/service.mjs';
import { createStore } from '../bridge/store.mjs';
import { ChangedError, ClosedError } from '../bridge/paper.mjs';
import { paperProblems } from '../bridge/paper-tools.mjs';
import { paperTools } from './fake-paper';

const json = (body, ok = true) => ({ ok, json: async () => body });
const offline = async () => { throw new Error('offline'); };
const never = () => new Promise(() => {});
// Only gives up when the caller's time limit runs out, like a helper that hangs.
const hanging = (signal) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));

// An agent's own settings with Paper Mirror in them, the way Connect writes
// them. A command that's gone points to a Node.js that isn't there any more.
function setUpAgent(home, key, command, args = [join(home, '.paper-mirror', 'bridge.mjs'), 'mcp']) {
  const { dir, config } = agentFiles(home)[key];
  mkdirSync(dir, { recursive: true });
  if (key === 'codex') writeFileSync(config, `[profile]\nmodel = "x"\n\n[mcp_servers.pmirror]\ncommand = ${JSON.stringify(command)}\nargs = ${JSON.stringify(args)}\ntool_timeout_sec = 300\n\n[other]\ncommand = "/elsewhere"\n`);
  else writeFileSync(config, JSON.stringify({ theme: 'dark', mcpServers: { pmirror: { type: 'stdio', command, args, env: {} } } }));
}

// A fake computer: Paper's state, what answers on the port, npm's latest
// version, whether a login item is installed, Autopilot and the Claude Code it
// runs, and the agents (installed, set up, connected now or waiting). claude
// is the Claude Code the doctor finds first, elsewhere the others on this
// computer. The helper says which Claude Code it runs (helperClaude), or, like
// one before 0.7.7, only whether it found one (helperTells: false).
// claudeVersion is what every Claude Code says, or each one's by its path; the
// ones asked are in versioned.
function setup({
  paper = 'open', port = { app: 'paper-mirror', version: '1.0.0', viewers: 1 }, latest = '1.0.0', login = 'npm', platform = 'darwin', paperCli = '/x/paper', tools = paperTools(),
  autopilot = false, saved = undefined, claude = '/x/claude', elsewhere = [], claudeVersion = '2.1.0', helperFindsClaude = undefined, helperClaude = undefined, helperTells = true, autopilotAnswer = undefined,
  agents = { codex: 'connected' }, others = [],
} = {}) {
  const home = mkdtempSync(join(tmpdir(), 'pm-doctor-'));
  const dataDir = join(home, '.paper-mirror');
  mkdirSync(join(home, 'Library', 'LaunchAgents'), { recursive: true });
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, 'bridge.mjs'), '// the helper');
  if (login) {
    writeFileSync(join(home, 'Library', 'LaunchAgents', 'app.papermirror.helper.plist'), '<plist/>');
    if (login === 'npm') writeFileSync(join(dataDir, 'Paper Mirror Helper'), 'pack pmirror@latest --prefer-online');
    if (login === 'site') writeFileSync(join(dataDir, 'Paper Mirror Helper'), "SITE='https://mirror.example.com'");
  }
  if (saved !== undefined) writeFileSync(join(dataDir, 'settings.json'), typeof saved === 'string' ? saved : JSON.stringify(saved));
  for (const [key, state] of Object.entries(agents)) {
    // Cursor is its app, on a Mac: its folder alone could be left behind.
    if (state === 'installed' && key === 'cursor') mkdirSync(join(home, 'Applications', 'Cursor.app'), { recursive: true });
    if (state === 'installed') mkdirSync(agentFiles(home)[key].dir, { recursive: true });
    else if (typeof state === 'object') setUpAgent(home, key, state.command, state.args(home));
    else if (state !== 'disconnected') setUpAgent(home, key, state === 'gone' ? join(home, 'old-node', 'bin', 'node') : process.execPath);
  }
  const helperBin = helperClaude !== undefined ? helperClaude : helperFindsClaude === false ? null : claude;
  let closed = false;
  const connectPaper = () => ({
    async connect() { if (paper === 'unreachable') throw new Error('Paper API unavailable'); if (paper === 'hangs') await never(); },
    async basicInfo() { if (paper === 'closed') throw new ClosedError("Paper Desktop isn't running."); if (paper === 'changed') throw new ChangedError('Paper was updated'); return {}; },
    async checkTools() { return tools && paperProblems(tools); },
    close() { closed = true; },
  });
  // The helper's read-only routes, answered as the real one does.
  const asked = [];
  const helper = (path) => {
    if (path === '/status') return port;
    if (path === '/autopilot') {
      if (autopilotAnswer !== undefined) return autopilotAnswer;
      const status = { enabled: autopilot, available: helperFindsClaude ?? Boolean(helperBin), running: false, step: null, error: null };
      return helperTells ? { ...status, claude: helperBin } : status;
    }
    if (path === '/agents') {
      const scan = scanAgents({ home, claudeBin: () => claude });
      const live = (key) => (['connected', 'waiting', 'disconnected', 'gone'].includes(agents[key]) ? [{ id: `${key}-1`, key, name: key, version: '1', waiting: agents[key] === 'waiting' }] : []);
      return { agents: KNOWN.map(({ key, name }) => ({ key, name, ...scan[key], live: live(key) })), others, waiting: false };
    }
    return null;
  };
  const fetch = async (url, init = {}) => {
    asked.push({ url, method: init.method ?? 'GET' });
    const { hostname, pathname } = new URL(url);
    if (hostname === '127.0.0.1') {
      if (port === null) throw new Error('refused');
      if (port === 'hangs') return hanging(init.signal);
      if (port === 'html') return { ok: true, json: async () => { throw new SyntaxError('Unexpected token <'); } };
      if (port.app !== 'paper-mirror') return pathname === '/status' ? json(port) : json(null, false);
      const body = helper(pathname);
      return body ? json(body) : json(null, false);
    }
    if (latest === null) return offline();
    return json({ version: latest });
  };
  const versioned = [];
  const versionOf = claudeVersion === 'hangs' ? never : claudeVersion && typeof claudeVersion === 'object' ? async (bin) => claudeVersion[bin] ?? null : async () => claudeVersion;
  const options = {
    version: '1.0.0', port: 47831, dataDir, platform, home, nodeVersion: 'v22.0.0', paperCli, connectPaper, fetch,
    claudes: () => [claude, ...elsewhere].filter(Boolean),
    claudeVersion: (bin) => { versioned.push(bin); return versionOf(bin); },
  };
  return { options, home, asked, versioned, wasClosed: () => closed };
}
const run = async (options = {}, extra = {}) => {
  const { options: opts, wasClosed, home, asked, versioned } = setup(options);
  const results = await diagnose({ ...opts, ...extra });
  return { results, texts: results.map((r) => `${r.status} ${r.text}`), wasClosed, home, asked, versioned };
};
const fixFor = (results, start) => results.find((r) => r.text.startsWith(start))?.fix;

// Every file under a folder with its contents, to see that nothing changed.
function snapshot(dir) {
  const files = {};
  const walk = (at) => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else files[path] = readFileSync(path, 'utf8');
    }
  };
  walk(dir);
  return files;
}

describe('pmirror doctor', () => {
  it('reports everything fine on a working setup, and closes its Paper connection', async () => {
    const { results, wasClosed } = await run();
    expect(results.every((r) => r.status === 'ok')).toBe(true);
    expect(report(results, '1.0.0')).toMatchObject({ problems: 0 });
    expect(report(results, '1.0.0').text).toContain('Everything Paper Mirror needs is in place.');
    expect(wasClosed()).toBe(true);
  });

  it('explains when Paper is closed or unreachable', async () => {
    expect((await run({ paper: 'closed' })).texts).toContain('fail Paper Desktop isn’t running, or has no design file open');
    expect((await run({ paper: 'unreachable' })).texts).toContain('fail Couldn’t reach Paper Desktop');
  });

  it('says when a Paper update changed something the mirror needs', async () => {
    expect((await run()).texts).toContain('ok Paper accepts everything Paper Mirror asks for');
    const tools = paperTools();
    tools.find(({ name }) => name === 'get_jsx').inputSchema.required.push('pageId');
    const changed = tools.filter(({ name }) => name !== 'get_screenshot');
    const { results, texts } = await run({ tools: changed });
    expect(texts).toContain('fail Paper changed get_jsx: it now needs “pageId”, so frames can’t be shown');
    expect(texts).toContain('fail Paper changed get_screenshot: it’s gone, so layers the preview can’t draw itself are left out');
    expect(results.find((result) => result.status === 'fail').fix).toContain('Update Paper Mirror');
    expect(report(results, '1.0.0').text).toContain('2 problems found.');
    // Also when Paper refuses even the first question.
    expect((await run({ paper: 'changed' })).texts).toContain('fail Paper Desktop was updated, and Paper Mirror can’t read it yet');
    expect((await run({ paper: 'changed', tools: changed })).texts).toContain('fail Paper changed get_jsx: it now needs “pageId”, so frames can’t be shown');
    expect((await run({ tools: null })).texts).toContain('warn Paper didn’t say which requests it accepts');
  });

  it('warns when Paper’s paper command is missing', async () => {
    expect((await run({ paperCli: null })).texts[1]).toMatch(/^warn Paper’s paper command wasn’t found/);
  });

  it('tells a missing helper from another app on the port', async () => {
    expect((await run({ port: null })).texts).toContain('warn No helper is running');
    expect((await run({ port: { hello: 'world' } })).texts).toContain('fail Port 47831 is used by another app');
    expect((await run({ port: 'html' })).texts).toContain('fail Port 47831 is used by another app');
  });

  it('checks the login item and where it updates from', async () => {
    expect((await run({ login: 'site' })).texts).toContain('ok Installed to start at login, updating from your site');
    expect((await run({ login: null })).texts).toContain('warn Not installed to start at login');
    expect((await run({ login: 'broken' })).texts).toContain('fail The login item is there but its launcher is missing');
    expect((await run({ platform: 'linux' })).texts.some((t) => t.includes('login'))).toBe(false);
  });

  it('compares the running helper with npm, and copes with being offline', async () => {
    expect((await run({ latest: '1.1.0' })).texts).toContain('warn 1.1.0 is available (running 1.0.0)');
    expect((await run({ latest: '1.0.0' })).texts).toContain('ok Up to date (1.0.0)');
    // Just after a release, npm can still answer with the version before it.
    expect((await run({ latest: '0.9.9' })).texts).toContain('ok Up to date (1.0.0)');
    expect((await run({ latest: null })).texts).toContain('warn Couldn’t reach npm to check for updates');
    const site = await run({ latest: '9.9.9', port: { app: 'paper-mirror', version: '1.0.0', viewers: 0, sites: ['https://mirror.example.com'] } });
    expect(site.texts).toContain('ok Updates come from https://mirror.example.com');
    expect(site.texts.some((t) => t.includes('9.9.9'))).toBe(false);
  });

  it('counts only real problems and shows each fix under its line', async () => {
    const { results } = await run({ paper: 'closed', port: { hello: 'world' }, latest: null });
    const { text, problems } = report(results, '1.0.0');
    expect(problems).toBe(2);
    expect(text).toContain('  ✗ Port 47831 is used by another app\n      Quit it, then run npx pmirror again.');
    expect(text).toContain('2 problems found.');
  });
});

describe('pmirror doctor: Autopilot and Claude Code', () => {
  it('says whether Autopilot is on, and which Claude Code it runs', async () => {
    expect((await run({ autopilot: true })).texts).toContain('ok Autopilot is on, with Claude Code 2.1.0');
    expect((await run()).texts).toContain('ok Autopilot is off (Claude Code 2.1.0 can run it)');
    expect((await run({ claude: null })).texts).toContain('ok Autopilot is off (it needs Claude Code, which isn’t installed)');
    expect((await run({ autopilot: true, claudeVersion: '2.0.31' })).texts).toContain('ok Autopilot is on, with Claude Code 2.0.31');
  });

  it('fails when Autopilot is on and its Claude Code is too old, with the one thing to do', async () => {
    const old = await run({ autopilot: true, claudeVersion: '2.0.30' });
    expect(old.texts).toContain('fail Autopilot is on, but Claude Code 2.0.30 is too old for it');
    expect(fixFor(old.results, 'Autopilot is on')).toBe('It needs 2.0.31 or newer. Run claude update.');
    expect(report(old.results, '1.0.0').problems).toBe(1);
  });

  // The mirror leaves Autopilot out while the helper can't find Claude Code: no
  // Autopilot row in the Agents menu, and comments go to the connected agents.
  it('only warns when Autopilot is on but there’s no Claude Code, with advice that can be followed', async () => {
    const meanwhile = 'Until then, comments go to your connected agents.';
    const missing = await run({ autopilot: true, claude: null });
    expect(missing.texts).toContain('warn Autopilot is on, but Claude Code isn’t installed');
    expect(fixFor(missing.results, 'Autopilot is on')).toBe(`Install Claude Code from claude.com/claude-code and sign in to it once. ${meanwhile}`);
    expect(report(missing.results, '1.0.0').problems).toBe(0);

    // Found here, but not by the helper, which may look in fewer places.
    const hidden = await run({ autopilot: true, helperFindsClaude: false });
    expect(hidden.texts).toContain('warn Autopilot is on, but the helper can’t find Claude Code');
    expect(fixFor(hidden.results, 'Autopilot is on')).toBe(`Install it with the installer from claude.com/claude-code, so the helper can find it. ${meanwhile}`);
    expect(report(hidden.results, '1.0.0').problems).toBe(0);

    for (const { results } of [missing, hidden]) expect(results.some((r) => r.fix?.includes('Agents menu') && r.fix.includes('Autopilot'))).toBe(false);
    // Off, and the helper can't find one either.
    expect((await run({ helperFindsClaude: false })).texts).toContain('ok Autopilot is off (the helper can’t find Claude Code)');
  });

  it('only says comments go to your agents when there’s one', async () => {
    const alone = await run({ autopilot: true, claude: null, agents: {} });
    expect(fixFor(alone.results, 'Autopilot is on')).toBe('Install Claude Code from claude.com/claude-code and sign in to it once.');
    expect(alone.texts).toContain('warn No agent is connected to Paper Mirror');
    const unseen = await run({ autopilotAnswer: { enabled: true, available: false, claude: null }, agents: {} });
    expect(fixFor(unseen.results, 'Autopilot is on')).toBe('Install it with the installer from claude.com/claude-code, so the helper can find it.');
    expect(unseen.texts).toContain('warn No agent is connected to Paper Mirror');
    // Set up, though not connected right now: they get the comments once they are.
    expect(fixFor((await run({ autopilot: true, claude: null, agents: { codex: 'set up' } })).results, 'Autopilot is on')).toContain('Until then, comments go to your connected agents.');
  });

  it('counts Autopilot without Claude Code as no agent at all', async () => {
    const { results, texts } = await run({ autopilot: true, claude: null, agents: { codex: 'installed' } });
    expect(texts).toContain('warn No agent is connected to Paper Mirror');
    expect(fixFor(results, 'No agent')).toBe('Connect Codex in the mirror’s Agents menu.');
  });

  it('checks the Claude Code the helper runs, not just the one it finds first', async () => {
    // Only in one of the usual places, not on the doctor's PATH.
    expect((await run({ autopilot: true, claude: null, elsewhere: ['/h/claude'], helperClaude: '/h/claude', claudeVersion: { '/h/claude': '2.1.0' } })).texts)
      .toContain('ok Autopilot is on, with Claude Code 2.1.0');
    // An older one on the doctor's PATH, a newer one for the helper.
    const newer = await run({ autopilot: true, elsewhere: ['/h/claude'], helperClaude: '/h/claude', claudeVersion: { '/x/claude': '2.0.30', '/h/claude': '2.1.0' } });
    expect(newer.texts).toContain('ok Autopilot is on, with Claude Code 2.1.0');
    expect(newer.versioned).toEqual(['/h/claude']);
    const older = await run({ autopilot: true, elsewhere: ['/h/claude'], helperClaude: '/h/claude', claudeVersion: { '/x/claude': '2.1.0', '/h/claude': '2.0.30' } });
    expect(older.texts).toContain('fail Autopilot is on, but Claude Code 2.0.30 is too old for it');
    // claude update in a terminal would update the other one.
    expect(fixFor(older.results, 'Autopilot is on')).toBe('It needs 2.0.31 or newer. Run /h/claude update.');
    const off = await run({ elsewhere: ['/h/claude'], helperClaude: '/h/claude', claudeVersion: { '/x/claude': '2.1.0', '/h/claude': '2.0.30' } });
    expect(fixFor(off.results, 'Autopilot is off')).toBe('It needs 2.0.31 or newer. Run /h/claude update before you turn it on.');
    // A path with a space, said so it can be pasted.
    const spaced = await run({ autopilot: true, elsewhere: ['/My Apps/claude'], helperClaude: '/My Apps/claude', claudeVersion: { '/x/claude': '2.1.0', '/My Apps/claude': '2.0.30' } });
    expect(fixFor(spaced.results, 'Autopilot is on')).toBe('It needs 2.0.31 or newer. Run "/My Apps/claude" update.');
  });

  // Whatever answers on the helper's port can name any program as its Claude
  // Code. Only one that's a Claude Code on this computer is run.
  it('never runs a program the helper names that isn’t a Claude Code on this computer', async () => {
    const stranger = await run({ autopilot: true, helperClaude: '/tmp/not-claude', claudeVersion: { '/x/claude': '2.1.0', '/tmp/not-claude': '2.1.0' } });
    expect(stranger.versioned).toEqual(['/x/claude']);
    expect(stranger.texts).toContain('ok Autopilot is on, and the Claude Code found here (2.1.0) can run it');
    const old = await run({ autopilot: true, helperClaude: '/tmp/not-claude', claudeVersion: { '/x/claude': '2.0.30' } });
    expect(old.texts).toContain('warn Autopilot is on, and the Claude Code found here (2.0.30) is too old for it');
    expect(fixFor(old.results, 'Autopilot is on')).toBe('It needs 2.0.31 or newer. Run claude update.');
    // None found here: nothing is run.
    const none = await run({ autopilot: true, claude: null, helperClaude: '/tmp/not-claude' });
    expect(none.versioned).toEqual([]);
    expect(none.texts).toContain('ok Autopilot is on, and the helper finds Claude Code');
    for (const helperClaude of ['claude', '../x/claude']) expect((await run({ helperClaude })).versioned, helperClaude).toEqual(['/x/claude']);
  });

  it('is honest about a helper that doesn’t say which Claude Code it runs', async () => {
    // It finds one, the doctor doesn't: nothing was asked its version.
    const unseen = await run({ autopilot: true, claude: null, helperTells: false, helperFindsClaude: true });
    expect(unseen.texts).toContain('ok Autopilot is on, and the helper finds Claude Code');
    expect(unseen.texts.some((t) => t.includes('didn’t say its version'))).toBe(false);
    // The doctor's own is old, the helper's may not be.
    const maybe = await run({ autopilot: true, helperTells: false, claudeVersion: '2.0.30' });
    expect(maybe.texts).toContain('warn Autopilot is on, and the Claude Code found here (2.0.30) is too old for it');
    expect(report(maybe.results, '1.0.0').problems).toBe(0);
    expect((await run({ autopilot: true, helperTells: false })).texts).toContain('ok Autopilot is on, and the Claude Code found here (2.1.0) can run it');
  });

  it('counts a pre-release as older than its release', async () => {
    expect((await run({ autopilot: true, claudeVersion: '2.0.31-beta.1' })).texts).toContain('fail Autopilot is on, but Claude Code 2.0.31-beta.1 is too old for it');
    expect((await run({ autopilot: true, claudeVersion: '2.0.32-beta.1' })).texts).toContain('ok Autopilot is on, with Claude Code 2.0.32-beta.1');
  });

  it('falls back to the saved setting when the helper’s answer isn’t Autopilot’s', async () => {
    for (const autopilotAnswer of [[], 'on', { running: false }]) {
      expect((await run({ saved: { autopilot: true }, autopilotAnswer })).texts).toContain('ok Autopilot is on, with Claude Code 2.1.0');
    }
  });

  it('only warns about an old Claude Code while Autopilot is off', async () => {
    const { results, texts } = await run({ claudeVersion: '1.0.128' });
    expect(texts).toContain('warn Autopilot is off, and Claude Code 1.0.128 is too old for it');
    expect(fixFor(results, 'Autopilot is off')).toBe('It needs 2.0.31 or newer. Run claude update before you turn it on.');
    expect(report(results, '1.0.0').problems).toBe(0);
  });

  it('reads Autopilot from the saved settings when no helper runs', async () => {
    expect((await run({ port: null, saved: { autopilot: true }, claude: null })).texts).toContain('warn Autopilot is on, but Claude Code isn’t installed');
    expect((await run({ port: null, saved: { autopilot: true }, claudeVersion: '2.0.30' })).texts).toContain('fail Autopilot is on, but Claude Code 2.0.30 is too old for it');
    expect((await run({ port: null, saved: { autopilot: false } })).texts).toContain('ok Autopilot is off (Claude Code 2.1.0 can run it)');
    expect((await run({ port: null, saved: 'not json' })).texts).toContain('ok Autopilot is off (Claude Code 2.1.0 can run it)');
    // Another app on the port says nothing about Autopilot.
    expect((await run({ port: { hello: 'world' }, saved: { autopilot: true } })).texts).toContain('ok Autopilot is on, with Claude Code 2.1.0');
  });

  it('warns when Claude Code doesn’t say its version, and doesn’t wait for it', async () => {
    const quiet = await run({ autopilot: true, claudeVersion: null });
    expect(quiet.texts).toContain('warn Autopilot is on, but Claude Code didn’t say its version');
    expect(fixFor(quiet.results, 'Autopilot is on')).toBe('It needs 2.0.31 or newer. Run claude --version to see yours.');
    expect((await run({ autopilot: true, claudeVersion: 'hangs' }, { timeout: 20 })).texts).toContain('warn Autopilot is on, but Claude Code didn’t say its version');
  });
});

describe('pmirror doctor: agents', () => {
  it('lists the agents that pick up comments, as the Agents menu does', async () => {
    const { texts } = await run({ agents: { claude: 'waiting', codex: 'set up', cursor: 'disconnected' }, others: [{ id: 'z-1', key: 'other', name: 'Zed', waiting: false }] });
    expect(texts).toContain('ok Claude Code is connected and waiting for your comments');
    expect(texts).toContain('ok Codex is set up for Paper Mirror, not connected right now');
    expect(texts).toContain('ok Cursor is disconnected, and keeps Paper Mirror until you restart it');
    expect(texts).toContain('ok Zed is connected');
    expect((await run()).texts).toContain('ok Codex is connected');
  });

  it('reads the agents’ own settings when no helper runs', async () => {
    const { texts } = await run({ port: null, agents: { codex: 'connected', cursor: 'installed' } });
    expect(texts).toContain('ok Codex is set up for Paper Mirror');
    expect(texts.some((t) => t.includes('Cursor') || t.includes('connected'))).toBe(false);
  });

  it('warns when no agent can take the comments, unless Autopilot does', async () => {
    const installed = await run({ claude: null, agents: { codex: 'installed', cursor: 'installed' } });
    expect(installed.texts).toContain('warn No agent is connected to Paper Mirror');
    expect(fixFor(installed.results, 'No agent')).toBe('Connect Codex or Cursor in the mirror’s Agents menu.');
    expect(fixFor((await run({ agents: { codex: 'installed' } })).results, 'No agent')).toBe('Connect Claude Code or Codex in the mirror’s Agents menu.');
    expect(fixFor((await run({ claude: null, agents: {} })).results, 'No agent')).toBe('Install Claude Code, Codex, Gemini CLI or Cursor, or add Paper Mirror’s MCP server to your agent.');
    expect((await run({ autopilot: true, agents: {} })).texts.some((t) => t.includes('No agent'))).toBe(false);
  });

  it('fails for an agent whose Paper Mirror command points to a file that’s gone', async () => {
    for (const key of ['codex', 'claude', 'cursor']) {
      const name = KNOWN.find((agent) => agent.key === key).name;
      const { results, texts } = await run({ agents: { [key]: 'gone' } });
      expect(texts).toContain(`fail ${name} is set up, but its Paper Mirror command points to a file that’s gone`);
      expect(fixFor(results, name)).toBe(`In the mirror’s Agents menu, disconnect ${name} and connect it again.`);
    }
  });

  it('checks only the command and the script it runs, not every argument', async () => {
    // Windows: /c is an absolute path to Node.js, and isn't there.
    const npx = { command: 'cmd', args: () => ['/c', 'npx', '-y', 'pmirror', 'mcp'] };
    // A log file that's made when the agent starts.
    const log = { command: process.execPath, args: (home) => ['--no-warnings', join(home, '.paper-mirror', 'bridge.mjs'), 'mcp', '--log', join(home, 'later', 'x.log')] };
    const { texts } = await run({ agents: { cursor: npx, claude: log } });
    expect(texts).toContain('ok Cursor is set up for Paper Mirror, not connected right now');
    expect(texts).toContain('ok Claude Code is set up for Paper Mirror, not connected right now');
    // Still caught: the script that's gone, after Node.js's own options.
    const moved = { command: process.execPath, args: (home) => ['--no-warnings', join(home, 'moved', 'bridge.mjs'), 'mcp'] };
    expect((await run({ agents: { cursor: moved } })).texts).toContain('fail Cursor is set up, but its Paper Mirror command points to a file that’s gone');
  });

  it('reads what an agent’s settings start for Paper Mirror', () => {
    const home = mkdtempSync(join(tmpdir(), 'pm-agent-'));
    expect(agentCommand('codex', home)).toBe(null);
    setUpAgent(home, 'codex', '/x/node');
    expect(agentCommand('codex', home)).toEqual({ command: '/x/node', args: [join(home, '.paper-mirror', 'bridge.mjs'), 'mcp'] });
    setUpAgent(home, 'cursor', 'npx');
    expect(agentCommand('cursor', home)).toEqual({ command: 'npx', args: [join(home, '.paper-mirror', 'bridge.mjs'), 'mcp'] });
  });

  it('reads Codex settings written by hand', () => {
    const home = mkdtempSync(join(tmpdir(), 'pm-agent-'));
    const write = (text) => { mkdirSync(join(home, '.codex'), { recursive: true }); writeFileSync(agentFiles(home).codex.config, text); return agentCommand('codex', home); };
    expect(write("[mcp_servers.pmirror]\ncommand = 'C:\\Program Files\\nodejs\\node.exe'  # a comment\nargs = ['/x/bridge.mjs', \"mcp\"]\n"))
      .toEqual({ command: 'C:\\Program Files\\nodejs\\node.exe', args: ['/x/bridge.mjs', 'mcp'] });
    expect(write('[mcp_servers.pmirror] # Paper Mirror\r\ncommand = "/gone/node" # updated since\r\nargs = [\r\n  "/x/bridge.mjs", # the helper\r\n  "mcp",\r\n]\r\n\r\n[other]\r\nargs = ["no"]\r\n'))
      .toEqual({ command: '/gone/node', args: ['/x/bridge.mjs', 'mcp'] });
    expect(write('[mcp_servers.pmirror]\ncommand = "/x/node"\nargs = [ "unfinished"\n')).toEqual({ command: '/x/node', args: [] });
  });

  it('fails for a hand-written Codex command that points to a file that’s gone', async () => {
    const { home, options } = setup({ agents: { codex: 'installed' } });
    writeFileSync(agentFiles(home).codex.config, `[mcp_servers.pmirror]\ncommand = '${join(home, 'old-node', 'node')}' # comment\nargs = [\n  '${join(home, '.paper-mirror', 'bridge.mjs')}',\n  'mcp',\n]\n`);
    const texts = (await diagnose(options)).map((r) => `${r.status} ${r.text}`);
    expect(texts).toContain('fail Codex is set up, but its Paper Mirror command points to a file that’s gone');
  });

  it('says when an agent’s settings can’t be read, and where', async () => {
    const posix = process.platform !== 'win32';
    const cases: [string, (config: string, home: string) => void, string][] = [
      ['broken', (config) => writeFileSync(config, '{"mcpServers": {'), 'It isn’t valid JSON. Fix it, then connect Cursor in the mirror’s Agents menu.'],
      ...(posix ? [
        ['locked', (config) => { writeFileSync(config, '{}'); chmodSync(config, 0o000); }, 'Check that it’s there and that you can open it, then connect Cursor in the mirror’s Agents menu.'],
        ['a link to nothing', (config, home) => symlinkSync(join(home, 'nowhere.json'), config), 'Check that it’s there and that you can open it, then connect Cursor in the mirror’s Agents menu.'],
      ] as [string, (config: string, home: string) => void, string][] : []),
    ];
    for (const [name, make, fix] of cases) {
      const { home, options } = setup({ agents: { cursor: 'installed', codex: 'installed' } });
      make(agentFiles(home).cursor.config, home);
      const results = await diagnose(options);
      const texts = results.map((r) => `${r.status} ${r.text}`);
      expect(texts, name).toContain(`warn Couldn’t read Cursor’s settings in ${join('~', '.cursor', 'mcp.json')}`);
      expect(fixFor(results, 'Couldn’t read Cursor'), name).toBe(fix);
      // Connect won't fix it, so it isn't suggested for that one.
      expect(fixFor(results, 'No agent'), name).toBe('Connect Claude Code or Codex in the mirror’s Agents menu.');
      if (name === 'locked') chmodSync(agentFiles(home).cursor.config, 0o644);
    }
  });

  it('says when Codex’s settings aren’t TOML', async () => {
    const { home, options } = setup({ agents: { codex: 'installed' } });
    writeFileSync(agentFiles(home).codex.config, 'model = "o3\n');
    const results = await diagnose(options);
    expect(results.map((r) => `${r.status} ${r.text}`)).toContain(`warn Couldn’t read Codex’s settings in ${join('~', '.codex', 'config.toml')}`);
    expect(fixFor(results, 'Couldn’t read Codex')).toBe('It isn’t valid TOML. Fix it, then connect Codex in the mirror’s Agents menu.');
  });

  it('doesn’t tell you to install an agent whose settings it couldn’t read', async () => {
    for (const [key, text, where] of [['claude', '{"mcpServers": {', '.claude.json'], ['cursor', '[]', join('.cursor', 'mcp.json')]]) {
      const { home, options } = setup({ claude: null, agents: { [key]: 'installed' } });
      writeFileSync(agentFiles(home)[key].config, text);
      const results = await diagnose(options);
      const texts = results.map((r) => `${r.status} ${r.text}`);
      expect(texts, key).toContain(`warn Couldn’t read ${KNOWN.find((agent) => agent.key === key).name}’s settings in ${join('~', where)}`);
      expect(texts, key).toContain('warn No agent is connected to Paper Mirror');
      expect(results.some((r) => r.fix?.includes('Install Claude Code, Codex, Gemini CLI or Cursor')), key).toBe(false);
      expect(fixFor(results, 'No agent'), key).toBeUndefined();
    }
  });

  it('reads settings that start with a byte order mark', async () => {
    const { home, options } = setup({ agents: { cursor: 'installed' } });
    const { config } = agentFiles(home).cursor;
    const pmirror = { command: process.execPath, args: [join(home, '.paper-mirror', 'bridge.mjs'), 'mcp'] };
    writeFileSync(config, `\ufeff${JSON.stringify({ theme: 'dark', mcpServers: { pmirror } })}`);
    const texts = (await diagnose(options)).map((r) => `${r.status} ${r.text}`);
    expect(texts.some((t) => t.includes('Couldn’t read'))).toBe(false);
    expect(texts).toContain('ok Cursor is set up for Paper Mirror, not connected right now');
    expect(agentCommand('cursor', home)).toEqual(pmirror);
    disconnectAgent('cursor', { home });
    expect(agentCommand('cursor', home)).toBe(null);
    writeFileSync(config, '\ufeff{"theme": "dark"}');
    connectAgent('cursor', { ...pmirror, home });
    expect(agentCommand('cursor', home)).toEqual(pmirror);
    expect(JSON.parse(readFileSync(config, 'utf8')).theme).toBe('dark');
  });

  it('takes an empty settings file as no settings, and Connect fills it in', async () => {
    const { home, options } = setup({ agents: { cursor: 'installed' } });
    writeFileSync(agentFiles(home).cursor.config, '');
    const results = await diagnose(options);
    expect(results.some((r) => r.text.includes('Couldn’t read'))).toBe(false);
    expect(fixFor(results, 'No agent')).toContain('Connect Claude Code or Cursor');
    connectAgent('cursor', { command: '/x/node', args: ['/x/bridge.mjs', 'mcp'], home });
    expect(agentCommand('cursor', home)).toEqual({ command: '/x/node', args: ['/x/bridge.mjs', 'mcp'] });
  });
});

describe('pmirror doctor never changes anything, and never waits long', () => {
  it('only reads the helper, the agents’ settings and Autopilot’s', async () => {
    const before = setup({ agents: { claude: 'connected', codex: 'set up', cursor: 'installed' }, saved: { autopilot: true } });
    const files = snapshot(before.home);
    await diagnose(before.options);
    expect(snapshot(before.home)).toEqual(files);
    expect(before.asked.every(({ method }) => method === 'GET')).toBe(true);
    expect(before.asked.map(({ url }) => new URL(url).pathname).filter((path) => !path.startsWith('/pmirror'))).toEqual(['/status', '/autopilot', '/agents']);
  });

  it('gives up on a helper or Paper that doesn’t answer', async () => {
    const helper = await run({ port: 'hangs' }, { timeout: 20 });
    expect(helper.texts).toContain('fail Something on port 47831 doesn’t answer');
    expect(fixFor(helper.results, 'Something on port')).toBe('Quit it, then run npx pmirror again. On a Mac, lsof -i tcp:47831 shows which app.');
    const paper = await run({ paper: 'hangs' }, { paperWait: 20 });
    expect(paper.texts).toContain('fail Couldn’t reach Paper Desktop');
    expect(paper.wasClosed()).toBe(true);
  });

  it('waits for Paper’s connection to close before it’s done', async () => {
    const { options } = setup();
    let closed = false;
    const results = await diagnose({ ...options, connectPaper: () => ({ ...options.connectPaper(), close: () => new Promise((done) => setTimeout(() => { closed = true; done(undefined); }, 50)) }) });
    expect(results.length).toBeGreaterThan(0);
    expect(closed).toBe(true);
  });

  it('asks the slow questions at the same time, in the same order on screen', async () => {
    const wait = 400;
    const slow = setup({ paper: 'hangs', port: 'hangs', claudeVersion: 'hangs', latest: '1.0.0' });
    const fetch = async (url, init) => (new URL(url).hostname === '127.0.0.1' ? slow.options.fetch(url, init) : hanging(init.signal));
    const started = Date.now();
    const results = await diagnose({ ...slow.options, fetch, timeout: wait, paperWait: wait });
    // One after another, that's Paper, the helper, Claude Code and npm: 1.6 s.
    expect(Date.now() - started).toBeLessThan(wait * 3);
    expect(results.map((r) => r.text)).toEqual([
      expect.stringMatching(/^Node\.js/), 'Couldn’t reach Paper Desktop', 'Something on port 47831 doesn’t answer',
      'Autopilot is off (Claude Code is installed)', 'Codex is set up for Paper Mirror', 'Installed to start at login, updating from npm', 'Couldn’t reach npm to check for updates',
    ]);
  });
});

// The real `claude --version`, with stand-ins for Claude Code.
describe.skipIf(process.platform === 'win32')('pmirror doctor: asking Claude Code its version', () => {
  const fake = (script: string) => {
    const bin = join(mkdtempSync(join(tmpdir(), 'pm-claude-')), 'claude');
    writeFileSync(bin, `#!/bin/sh\n${script}\n`);
    chmodSync(bin, 0o755);
    return bin;
  };
  const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
  // Killed, it can answer for a moment more: a zombie until launchd, its
  // parent now, reaps it, later on a busy machine.
  const gone = async (pid: number) => { for (let tries = 0; tries < 250 && alive(pid); tries++) await new Promise((done) => setTimeout(done, 20)); return !alive(pid); };

  it('reads the line that says Claude Code, not another version before or after it', async () => {
    expect(await claudeVersionOf(fake('echo "2.1.0 (Claude Code)"'))).toBe('2.1.0');
    expect(await claudeVersionOf(fake('echo "Warning: node v22.12.0 is deprecated"; echo "2.1.0 (Claude Code)"'))).toBe('2.1.0');
    expect(await claudeVersionOf(fake('echo "2.0.30 (Claude Code)"; echo "Update available: 2.1.5"'))).toBe('2.0.30');
    expect(await claudeVersionOf(fake('echo "2.0.31-beta.1 (Claude Code)"'))).toBe('2.0.31-beta.1');
    expect(await claudeVersionOf(fake('echo "2.1.0"'))).toBe('2.1.0');
    expect(await claudeVersionOf(fake('echo "Claude Code needs Node.js 18.0.0 or newer"'))).toBe(null);
    expect(await claudeVersionOf(fake('echo "2.1.0 (Claude Code)"; exit 1'))).toBe(null);
  });

  it('stops one that doesn’t answer, and everything it started, even when it ignores being asked to', async () => {
    const pids = join(mkdtempSync(join(tmpdir(), 'pm-claude-')), 'pids');
    const bin = fake(`trap '' TERM\nsleep 30 &\necho $! > "${pids}"\nsleep 30`);
    const started = Date.now();
    // macOS looks over a new script the first time it runs: time for that.
    expect(await claudeVersionOf(bin, 2000)).toBe(null);
    expect(Date.now() - started).toBeLessThan(3500);
    expect(await gone(Number(readFileSync(pids, 'utf8')))).toBe(true);
  }, 15_000);

  it('stops it, and everything it started, when the doctor is stopped', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-claude-'));
    const pids = join(dir, 'pids');
    const bin = fake(`sleep 30 &\necho $! > "${pids}"\nsleep 30`);
    // The doctor, stopped with a signal, or done (process.exit) while it waits.
    const script = join(dir, 'doctor.mjs');
    writeFileSync(script, [
      `import { readFileSync } from 'node:fs';`,
      `import { claudeVersionOf } from ${JSON.stringify(new URL('../bridge/doctor.mjs', import.meta.url).href)};`,
      `claudeVersionOf(${JSON.stringify(bin)}, 30000);`,
      `if (process.argv[2] === 'exit') setInterval(() => { try { if (readFileSync(${JSON.stringify(pids)}, 'utf8').trim()) process.exit(0); } catch {} }, 20);`,
    ].join('\n'));
    for (const how of ['SIGINT', 'SIGTERM', 'exit']) {
      rmSync(pids, { force: true });
      const doctor = spawn(process.execPath, how === 'exit' ? [script, 'exit'] : [script], { stdio: 'ignore' });
      const ended = once(doctor, 'exit');
      const pid = async () => { for (let tries = 0; tries < 250; tries++) { try { const read = Number(readFileSync(pids, 'utf8')); if (read) return read; } catch { /* not yet */ } await new Promise((done) => setTimeout(done, 20)); } return 0; };
      const started = await pid();
      expect(started, how).toBeGreaterThan(0);
      if (how !== 'exit') doctor.kill(how);
      const [code, signal] = await ended;
      // It still stops the way it was asked to.
      expect(how === 'exit' ? code : signal, how).toBe(how === 'exit' ? 0 : how);
      expect(await gone(started), how).toBe(true);
    }
  }, 30_000);

  it('stops it when the doctor is stopped the moment it starts it', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-claude-'));
    const group = join(dir, 'group');
    const bin = fake(`sleep 30 &\nsleep 30`);
    // The doctor gets SIGTERM right as spawn() returns, before anything else
    // it does: with no one listening yet, it would end then and there.
    const script = join(dir, 'doctor.mjs');
    writeFileSync(script, [
      `import cp from 'node:child_process';`,
      `import { writeFileSync } from 'node:fs';`,
      `import { syncBuiltinESMExports } from 'node:module';`,
      `import { claudeVersionOf } from ${JSON.stringify(new URL('../bridge/doctor.mjs', import.meta.url).href)};`,
      `const spawn = cp.spawn;`,
      `cp.spawn = (...args) => { const child = spawn(...args); writeFileSync(${JSON.stringify(group)}, String(child.pid)); process.kill(process.pid, 'SIGTERM'); return child; };`,
      `syncBuiltinESMExports();`,
      `claudeVersionOf(${JSON.stringify(bin)}, 30000);`,
    ].join('\n'));
    const doctor = spawn(process.execPath, [script], { stdio: 'ignore' });
    const [, signal] = await once(doctor, 'exit');
    expect(signal).toBe('SIGTERM');
    // Nothing of its group is left (a negative pid asks for the group).
    expect(await gone(-Number(readFileSync(group, 'utf8')))).toBe(true);
  }, 15_000);

  it('never runs a program just because the helper names it', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-marker-'));
    const ran = join(dir, 'ran');
    const marker = join(dir, 'claude');
    writeFileSync(marker, `#!/bin/sh\ntouch "${ran}"\necho "2.1.0 (Claude Code)"\n`);
    chmodSync(marker, 0o755);
    const ours = fake('echo "2.1.0 (Claude Code)"');
    for (const autopilot of [true, false]) {
      for (const claude of [ours, null]) {
        await run({ autopilot, claude, helperClaude: marker }, { claudeVersion: claudeVersionOf });
        expect(existsSync(ran), `Autopilot ${autopilot ? 'on' : 'off'}, ${claude ? 'one' : 'none'} found here`).toBe(false);
      }
    }
    // A link to one found here is that one, and it's run by its own path.
    const link = join(dir, 'link');
    symlinkSync(ours, link);
    const asked: string[] = [];
    const { texts } = await run({ autopilot: true, elsewhere: [ours], helperClaude: link }, { claudeVersion: (bin) => { asked.push(bin); return claudeVersionOf(bin); } });
    expect(asked).toEqual([ours]);
    expect(texts).toContain('ok Autopilot is on, with Claude Code 2.1.0');
  });

  it('doesn’t wait for something it started that keeps its output open', async () => {
    const pids = join(mkdtempSync(join(tmpdir(), 'pm-claude-')), 'pids');
    const bin = fake(`echo "2.1.0 (Claude Code)"\nsleep 30 &\necho $! > "${pids}"\nexit 0`);
    // Waiting for its output to close would take it to its time limit, and null.
    // macOS looks over a new script the first time it runs: time for that.
    const started = Date.now();
    expect(await claudeVersionOf(bin, 20_000)).toBe('2.1.0');
    expect(Date.now() - started).toBeLessThan(10_000);
    process.kill(Number(readFileSync(pids, 'utf8')), 'SIGKILL');
  }, 30_000);
});

describe('the helper tells the doctor which Claude Code it runs', () => {
  it('only to a program on this computer, not to a page', async () => {
    const site = 'https://mirror.example.com';
    const bridge = createBridge({ sites: [site], store: createStore(), paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }), autopilotOptions: { claude: () => '/opt/claude' } });
    try {
      const base = `http://127.0.0.1:${await bridge.listen(0)}`;
      expect(await (await fetch(`${base}/autopilot`)).json()).toMatchObject({ claude: '/opt/claude' });
      expect(await (await fetch(`${base}/autopilot`, { headers: { Origin: site } })).json()).not.toHaveProperty('claude');
    } finally {
      await bridge.close();
    }
  });
});

describe('pmirror doctor in a terminal', () => {
  const terminal = (isTTY = true) => {
    const written: string[] = [];
    const signals = new EventEmitter();
    const raised: string[] = [];
    const done = checking({ isTTY, write: (text) => written.push(text) }, { signals, stopWith: (signal) => raised.push(signal) });
    return { line: () => written.join(''), signals, raised, done };
  };

  it('says it’s checking, and takes that away once the report is ready', () => {
    const { line, signals, done } = terminal();
    expect(line()).toBe('  Checking…');
    done();
    expect(line()).toBe('  Checking…\r\x1b[K');
    expect(signals.listenerCount('SIGINT') + signals.listenerCount('SIGTERM')).toBe(0);
  });

  it('takes it away when it’s stopped too, then stops the way it was asked to', () => {
    for (const signal of ['SIGINT', 'SIGTERM']) {
      const { line, signals, raised } = terminal();
      signals.emit(signal, signal);
      expect(line()).toBe('  Checking…\r\x1b[K');
      expect(raised).toEqual([signal]);
      expect(signals.listenerCount('SIGINT') + signals.listenerCount('SIGTERM')).toBe(0);
    }
  });

  it('says nothing when its output goes to a file or another program', () => {
    const { line, signals, done } = terminal(false);
    done();
    expect(line()).toBe('');
    expect(signals.listenerCount('SIGINT')).toBe(0);
  });
});
