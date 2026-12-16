import { EventEmitter } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { chatgptCodex, codexCandidates, createSignIns, runInBackground } from '../bridge/agent-cli.mjs';
import { chosenAgent, createAutopilot, PROMPT } from '../bridge/autopilot.mjs';
import { createComments } from '../bridge/comments.mjs';
import { CLAUDE_BLOCKED, CODEX_OFF, GEMINI_BLOCKED, RUNNERS } from '../bridge/runners.mjs';
import { createBridge } from '../bridge/service.mjs';
import { createStore } from '../bridge/store.mjs';
import { DEV_MCP_SCRIPT, devBridgeOptions } from '../scripts/dev-bridge.mjs';

// Connect makes an agent the one Send runs in the background (Autopilot),
// each with its own command line, locked down as far as it allows.

const comment = (overrides = {}) => ({ id: 'c1', frame: '1A-0', frameName: 'Home', node: '1B-0', at: [0.2, 0.5], n: 1, text: 'Bigger title', state: 'draft', html: '<h1>Hi</h1>', label: 'Hi', layerName: 'Title', ...overrides });
const MCP = {
  paper: { url: 'http://127.0.0.1:29979/mcp' },
  pmirror: { command: '/Apps/My "Node"/node', args: ['C:\\pm\\cli.mjs', 'mcp'], env: { PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: '42', PMIRROR_HELPER_ID: 'id-1' } },
};

// A made-up agent run: script(child) says what it prints and how it ends.
function fakeSpawn(script) {
  const calls = [];
  const spawn = (bin, args, options) => {
    const child = Object.assign(new EventEmitter(), {
      stdout: Object.assign(new EventEmitter(), { setEncoding() {} }),
      stderr: Object.assign(new EventEmitter(), { setEncoding() {} }),
      kill: () => child.emit('close', 1),
    });
    calls.push({ bin, args, cwd: options.cwd, files: existsSync(join(options.cwd, '.gemini', 'settings.json')) ? JSON.parse(readFileSync(join(options.cwd, '.gemini', 'settings.json'), 'utf8')) : null });
    setTimeout(() => script(child), 5);
    return child;
  };
  return { spawn, calls };
}
const line = (event) => `${JSON.stringify(event)}\n`;
const later = (ms = 30) => new Promise((done) => setTimeout(done, ms));

function pilot({ agent = 'codex', script = (child) => child.emit('close', 0), waiting = false, signIns = null, bins = { codex: () => '/bin/codex', gemini: () => '/bin/gemini' } } = {}) {
  const store = createStore();
  store.saveSettings({ background: agent });
  const seen = [];
  const { spawn, calls } = fakeSpawn((child) => script(child, comments));
  const comments = createComments({ store, onSent: (batch) => autopilot.sent(batch.comments) });
  const autopilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude', bins, signIns, agentWaiting: () => waiting, notify: (status) => seen.push(status), helperId: 'id-1' });
  return { store, comments, autopilot, calls, seen };
}

describe('each agent’s runner', () => {
  it('runs Claude Code as Autopilot always did: only Paper and pmirror, none of its own tools', () => {
    expect(RUNNERS.claude.args({ prompt: 'P', mcp: MCP, light: false, dir: '/run' })).toEqual([
      '-p', 'P', '--output-format', 'stream-json', '--verbose',
      '--mcp-config', JSON.stringify({ mcpServers: { paper: { type: 'http', url: MCP.paper.url }, pmirror: { type: 'stdio', ...MCP.pmirror } } }), '--strict-mcp-config',
      '--tools', '', '--allowedTools', 'mcp__paper,mcp__pmirror', '--disallowedTools', CLAUDE_BLOCKED.join(','),
    ]);
    expect(CLAUDE_BLOCKED).toEqual(expect.arrayContaining(['Bash', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'WebFetch', 'WebSearch', 'Task', 'Agent']));
    // A prototype on its own runs on Sonnet.
    expect(RUNNERS.claude.args({ prompt: 'P', mcp: MCP, light: true, dir: '/run' }).slice(0, 4)).toEqual(['-p', 'P', '--model', 'sonnet']);
  });

  it('runs Codex without the user’s settings, read-only, never asking, with its shell, web and other tools off', () => {
    const args = RUNNERS.codex.args({ prompt: 'P', mcp: MCP, light: false, dir: '/run' });
    expect(args).toEqual([
      'exec', '--json', '--ephemeral', '--skip-git-repo-check', '--ignore-user-config', '--ignore-rules',
      '-C', '/run', '-s', 'read-only',
      '-c', 'approval_policy="never"', '-c', 'web_search="disabled"', '-c', 'project_doc_max_bytes=0',
      ...CODEX_OFF.flatMap((feature) => ['--disable', feature]),
      '-c', 'mcp_servers.paper.url="http://127.0.0.1:29979/mcp"',
      '-c', 'mcp_servers.paper.default_tools_approval_mode="approve"',
      '-c', 'mcp_servers.paper.tool_timeout_sec=120',
      '-c', 'mcp_servers.pmirror.command="/Apps/My \\"Node\\"/node"',
      '-c', 'mcp_servers.pmirror.args=["C:\\\\pm\\\\cli.mjs","mcp"]',
      '-c', 'mcp_servers.pmirror.env={PMIRROR_AGENT="autopilot",PMIRROR_HELPER="42",PMIRROR_HELPER_ID="id-1"}',
      '-c', 'mcp_servers.pmirror.default_tools_approval_mode="approve"',
      '-c', 'mcp_servers.pmirror.startup_timeout_sec=20',
      'P',
    ]);
    expect(CODEX_OFF).toEqual(expect.arrayContaining(['shell_tool', 'view_image', 'apps', 'plugins', 'browser_use', 'computer_use', 'multi_agent', 'hooks', 'memories', 'skill_mcp_dependency_install']));
    // Its models call tools from its code-mode host: off, Paper's tools fail too.
    expect(CODEX_OFF).not.toContain('code_mode_host');
    expect(args).not.toContain('--full-auto');
    expect(args).not.toContain('--dangerously-bypass-approvals-and-sandbox');
  });

  it('runs Gemini CLI with no extensions, only the two servers, and its own tools off in its folder’s settings', () => {
    expect(RUNNERS.gemini.args({ prompt: 'P', mcp: MCP, light: false, dir: '/run' })).toEqual(['-p', 'P', '-o', 'stream-json', '--approval-mode', 'default', '-e', 'none', '--allowed-mcp-server-names', 'paper,pmirror']);
    const dir = mkdtempSync(join(tmpdir(), 'pm-gemini-'));
    RUNNERS.gemini.prepare(dir, MCP);
    expect(JSON.parse(readFileSync(join(dir, '.gemini', 'settings.json'), 'utf8'))).toEqual({
      mcpServers: { paper: { url: MCP.paper.url, type: 'http' }, pmirror: { command: MCP.pmirror.command, args: MCP.pmirror.args, env: MCP.pmirror.env } },
      tools: { core: [], exclude: GEMINI_BLOCKED },
      skills: { enabled: false },
      hooksConfig: { enabled: false },
      agents: { overrides: { codebase_investigator: { enabled: false }, cli_help: { enabled: false } } },
      context: { fileName: 'PMIRROR_NONE.md' },
    });
    expect(GEMINI_BLOCKED).toEqual(expect.arrayContaining(['run_shell_command', 'read_file', 'write_file', 'glob', 'grep_search', 'web_fetch', 'google_web_search', 'save_memory']));
  });

  it('runs each in an empty folder of its own, gone after the run, with Paper Mirror’s own pmirror mcp', async () => {
    const { comments, calls } = pilot({ agent: 'gemini', script: (child) => child.emit('close', 0) });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await later();
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ bin: '/bin/gemini' });
    expect(calls[0].cwd.startsWith(tmpdir())).toBe(true);
    expect(calls[0].files.mcpServers.pmirror.env).toEqual({ PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: String(process.pid), PMIRROR_HELPER_ID: 'id-1' });
    expect(existsSync(calls[0].cwd)).toBe(false);
    expect(calls[0].files.mcpServers.paper.url).toBe('http://127.0.0.1:29979/mcp');
  });

  it('gives every runner the same prompt, which names only Paper’s and pmirror’s tools', () => {
    for (const key of Object.keys(RUNNERS)) expect(RUNNERS[key].args({ prompt: PROMPT, mcp: MCP, light: false, dir: '/run' })).toContain(PROMPT);
  });
});

describe('finding Codex', () => {
  const home = '/Users/u';
  const app = '/Applications/ChatGPT.app/Contents/Resources/codex-cli';
  const only = (...paths) => (path) => paths.includes(path);
  const env = { PATH: '/opt/bin:/usr/bin' };

  it('looks on PATH, then in the Codex plugin, then in the ChatGPT app', () => {
    if (process.platform !== 'darwin') return;
    const chatgpt = () => `${app}/bin/codex`;
    const all = only('/usr/bin/codex', `${home}/.codex/plugins/.plugin-appserver/codex`, `${app}/bin/codex`);
    expect(codexCandidates({ env, home, exists: all, chatgpt })).toEqual(['/usr/bin/codex', `${home}/.codex/plugins/.plugin-appserver/codex`, `${app}/bin/codex`]);
    expect(codexCandidates({ env, home, exists: only(`${home}/.codex/plugins/.plugin-appserver/codex`, `${app}/bin/codex`), chatgpt })[0]).toBe(`${home}/.codex/plugins/.plugin-appserver/codex`);
    expect(codexCandidates({ env, home, exists: only(`${app}/bin/codex`), chatgpt })).toEqual([`${app}/bin/codex`]);
    expect(codexCandidates({ env, home, exists: only(), chatgpt })).toEqual([]);
  });

  it('runs the command the ChatGPT app’s codex-package.json names, not its folder', () => {
    const read = (entrypoint) => () => JSON.stringify({ entrypoint });
    expect(chatgptCodex(app, read('bin/codex'))).toBe(`${app}/bin/codex`);
    expect(chatgptCodex(app, read('CodexCLI.app/Contents/MacOS/codex'))).toBe(`${app}/CodexCLI.app/Contents/MacOS/codex`);
    // Never a path outside its folder.
    expect(chatgptCodex(app, read('/bin/sh'))).toBe(`${app}/bin/codex`);
    expect(chatgptCodex(app, read('../../../../../bin/sh'))).toBe(`${app}/bin/codex`);
    expect(chatgptCodex(app, () => { throw new Error('ENOENT'); })).toBe(`${app}/bin/codex`);
  });
});

describe('signed in or not', () => {
  const answer = (code, stdout = '', stderr = '') => async () => ({ code, stdout, stderr });

  it('asks each agent its own way, and says null when it can’t tell', async () => {
    expect(await RUNNERS.claude.signedIn('/c', answer(0, '{"loggedIn":true,"authMethod":"claude.ai"}'))).toBe(true);
    expect(await RUNNERS.claude.signedIn('/c', answer(1, '{"loggedIn":false,"authMethod":"none"}'))).toBe(false);
    expect(await RUNNERS.claude.signedIn('/c', answer(1, 'error: unknown command'))).toBe(null);
    expect(await RUNNERS.claude.signedIn('/c', async () => null)).toBe(null);
    expect(await RUNNERS.codex.signedIn('/x', answer(0, '', 'Logged in using ChatGPT'))).toBe(true);
    expect(await RUNNERS.codex.signedIn('/x', answer(1, '', 'Not logged in'))).toBe(false);
    expect(await RUNNERS.codex.signedIn('/x', answer(2, '', 'error: unrecognized subcommand'))).toBe(null);
    expect(await RUNNERS.codex.signedIn('/x', async () => null)).toBe(null);
  });

  it('reads Gemini CLI’s sign-in from its environment and settings, never changing them', async () => {
    const home = mkdtempSync(join(tmpdir(), 'pm-gemini-home-'));
    const ask = (env = {}) => RUNNERS.gemini.signedIn('/g', async () => null, { env, home });
    expect(await ask()).toBe(false);
    expect(await ask({ GEMINI_API_KEY: 'set' })).toBe(true);
    mkdirSync(join(home, '.gemini'));
    writeFileSync(join(home, '.gemini', 'settings.json'), JSON.stringify({ security: { auth: { selectedType: 'oauth-personal' } } }));
    expect(await ask()).toBe(false); // chose Google, never finished signing in
    writeFileSync(join(home, '.gemini', 'oauth_creds.json'), '{}');
    expect(await ask()).toBe(true);
    writeFileSync(join(home, '.gemini', 'settings.json'), JSON.stringify({ security: { auth: { selectedType: 'vertex-ai' } } }));
    expect(await ask()).toBe(true);
  });

  it('asks again only when nothing is asking already, and says when the answer changes', async () => {
    let asked = 0;
    const heard = [];
    const signIns = createSignIns({ check: async () => { asked += 1; return asked > 1; }, onChange: (key, value) => heard.push([key, value]) });
    expect(signIns.get('codex')).toBe(null);
    await Promise.all([signIns.refresh('codex'), signIns.refresh('codex')]);
    expect([asked, signIns.get('codex')]).toEqual([1, false]);
    await signIns.refresh('codex');
    expect(heard).toEqual([['codex', false], ['codex', true]]);
  });

  it('takes nothing while its agent is signed out, and says what to do: the comments wait for an agent', async () => {
    const signIns = createSignIns({ check: async () => null });
    signIns.set('codex', false);
    const { comments, calls, autopilot } = pilot({ signIns });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await later();
    expect(calls).toHaveLength(0);
    expect(comments.list('f1')).toMatchObject([{ id: 'a', state: 'sent', deliveredAt: null }]);
    expect(autopilot.status()).toMatchObject({ enabled: true, agent: 'codex', available: false, error: 'Sign in to Codex first' });
  });

  it('says so when a run fails to sign in: in its words, or by its exit code', async () => {
    for (const [agent, script, name] of [
      ['claude', (child) => { child.stdout.emit('data', line({ type: 'result', is_error: true, result: 'Failed to authenticate. API Error: 401 this login reached its time limit' })); child.emit('close', 1); }, 'Claude Code'],
      ['codex', (child) => { child.stdout.emit('data', line({ type: 'turn.failed', error: { message: 'unexpected status 401 Unauthorized: refresh token expired, please log in again' } })); child.emit('close', 1); }, 'Codex'],
      ['gemini', (child) => { child.stderr.emit('data', 'Something went wrong'); child.emit('close', 41); }, 'Gemini CLI'],
    ]) {
      const signIns = createSignIns({ check: async () => null });
      const { comments, autopilot } = pilot({ agent, script, signIns });
      comments.save('f1', [comment({ id: 'a' })]);
      comments.send('f1');
      await later();
      expect(signIns.get(agent), agent).toBe(false);
      expect(autopilot.status(), agent).toMatchObject({ running: false, available: false, error: `Sign in to ${name} first. Your comments are back as drafts` });
      expect(comments.list('f1'), agent).toMatchObject([{ id: 'a', state: 'draft' }]);
    }
  });
});

describe('a run of Codex or Gemini CLI', () => {
  it('shows the step from the tool it’s using, and its last message is the reason for one it left', async () => {
    const { comments, autopilot, seen } = pilot({
      script: (child, list) => {
        child.stdout.emit('data', line({ type: 'thread.started', thread_id: 't' }) + line({ type: 'item.started', item: { type: 'mcp_tool_call', server: 'paper', tool: 'update_styles' } }));
        list.resolve(['a']);
        child.stdout.emit('data', line({ type: 'item.completed', item: { type: 'agent_message', text: '**No** layer named Footer here.' } }));
        child.emit('close', 0);
      },
    });
    comments.save('f1', [comment({ id: 'a' }), comment({ id: 'b', n: 2 })]);
    comments.send('f1');
    await later();
    expect(seen.map((status) => status.step)).toContain('Editing in Paper');
    expect(seen.find((status) => status.running)).toMatchObject({ name: 'Codex', agent: 'codex' });
    expect(comments.list('f1')).toMatchObject([{ id: 'b', state: 'draft', reason: 'No layer named Footer here.' }]);
    expect(autopilot.status().error).toBe('Codex couldn\'t do a comment');
  });

  it('hands every comment back as a draft when it fails, saying which agent stopped', async () => {
    const { comments, autopilot } = pilot({ agent: 'gemini', script: (child) => { child.stdout.emit('data', line({ type: 'error', severity: 'error', message: 'Model overloaded' })); child.emit('close', 1); } });
    comments.save('f1', [comment({ id: 'a' }), comment({ id: 'b', n: 2 })]);
    comments.send('f1');
    await later();
    expect(comments.list('f1').map((c) => [c.id, c.state])).toEqual([['a', 'draft'], ['b', 'draft']]);
    expect(autopilot.status()).toMatchObject({ running: false, error: 'Gemini CLI stopped. Your comments are back as drafts' });
  });

  it('takes nothing when its command isn’t there: the comments wait for an agent', async () => {
    const { comments, autopilot, calls } = pilot({ bins: { codex: () => null } });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await later();
    expect(calls).toHaveLength(0);
    expect(comments.list('f1')).toMatchObject([{ state: 'sent', deliveredAt: null }]);
    expect(autopilot.status().error).toBe('Install Codex to run it in the background');
  });

  it('doesn’t run while an agent of the user’s is waiting: that one gets the comments', async () => {
    const { comments, calls } = pilot({ waiting: true });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await later();
    expect(calls).toHaveLength(0);
    expect(comments.list('f1')).toMatchObject([{ id: 'a', state: 'sent' }]);
  });
});

describe('a model the account can’t use', () => {
  const refuse = (child) => { child.stdout.emit('data', line({ type: 'error', message: 'unexpected status 400 Bad Request: {"detail":"model_not_in_accessible_catalog"}' }) + line({ type: 'turn.failed', error: { message: 'model_not_in_accessible_catalog' } })); child.emit('close', 1); };
  const modelOf = (call) => (call.args.includes('-m') ? call.args[call.args.indexOf('-m') + 1] : null);

  it('reads the models Codex lists for the account, in its order, from its cache', () => {
    const read = () => JSON.stringify({ models: [
      { slug: 'b', visibility: 'list', priority: 2 }, { slug: 'hidden', visibility: 'hide', priority: 0 },
      { slug: 'a', visibility: 'list', priority: 1 }, { slug: 'bad slug"', visibility: 'list', priority: 3 },
    ] });
    expect(RUNNERS.codex.models({ read, env: {}, home: '/h' })).toEqual(['a', 'b']);
    expect(RUNNERS.codex.models({ read: () => { throw new Error('ENOENT'); }, env: {}, home: '/h' })).toEqual([]);
    expect(RUNNERS.codex.args({ prompt: 'P', mcp: MCP, dir: '/run', model: 'a' }).slice(8, 12)).toEqual(['-s', 'read-only', '-m', 'a']);
  });

  it('goes again with the next model before touching a comment, and keeps the one that works', async () => {
    const runners = { ...RUNNERS, codex: { ...RUNNERS.codex, models: () => ['gpt-a', 'gpt-b'] } };
    let runs = 0;
    const store = createStore();
    store.saveSettings({ background: 'codex' });
    const { spawn, calls } = fakeSpawn((child) => { runs += 1; if (runs <= 2) refuse(child); else { comments.resolve(['a']); child.emit('close', 0); } });
    const comments = createComments({ store, onSent: (batch) => autopilot.sent(batch.comments) });
    const autopilot = createAutopilot({ comments, store, spawn, runners, bins: { codex: () => '/bin/codex' } });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await later(80);
    expect(calls.map(modelOf)).toEqual([null, 'gpt-a', 'gpt-b']);
    expect(comments.list('f1')).toEqual([]); // done
    expect(autopilot.status().error).toBe(null);
    comments.save('f1', [comment({ id: 'b', n: 2 })]);
    comments.send('f1');
    await later(40);
    expect(calls.map(modelOf).at(-1)).toBe('gpt-b');
  });

  it('says so when none works, with the comments back as drafts', async () => {
    const runners = { ...RUNNERS, codex: { ...RUNNERS.codex, models: () => ['gpt-a'] } };
    const store = createStore();
    store.saveSettings({ background: 'codex' });
    const { spawn, calls } = fakeSpawn(refuse);
    const comments = createComments({ store, onSent: (batch) => autopilot.sent(batch.comments) });
    const autopilot = createAutopilot({ comments, store, spawn, runners, bins: { codex: () => '/bin/codex' } });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await later(60);
    expect(calls.map(modelOf)).toEqual([null, 'gpt-a']);
    expect(comments.list('f1')).toMatchObject([{ id: 'a', state: 'draft' }]);
    expect(autopilot.status().error).toBe('Codex can\'t use any of its models with your account. Your comments are back as drafts');
  });
});

describe('which agent is on', () => {
  it('reads it from the settings, and Autopilot from before 0.8 as Claude Code', () => {
    expect(chosenAgent({})).toBe(null);
    expect(chosenAgent({ autopilot: true })).toBe('claude');
    expect(chosenAgent({ autopilot: false })).toBe(null);
    expect(chosenAgent({ background: 'codex', autopilot: false })).toBe('codex');
    expect(chosenAgent({ background: null, autopilot: true })).toBe(null);
    // Cursor has no runner: it can't be locked down for a run.
    expect(chosenAgent({ background: 'cursor' })).toBe(null);
    expect(chosenAgent({ background: '__proto__' })).toBe(null);
  });

  it('turns one on at a time, and keeps autopilot for a helper before 0.8', () => {
    const { autopilot, store } = pilot({ agent: null });
    autopilot.setAgent('codex');
    expect([autopilot.agent(), store.settings()]).toMatchObject(['codex', { background: 'codex', autopilot: false }]);
    autopilot.setAgent('claude');
    expect([autopilot.agent(), store.settings()]).toMatchObject(['claude', { background: 'claude', autopilot: true }]);
    autopilot.setAgent('cursor');
    expect(autopilot.agent()).toBe(null);
    autopilot.setEnabled(true);
    expect(autopilot.agent()).toBe('claude');
  });
  it('keeps the agent it runs when the helper starts again', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-settings-'));
    const first = createAutopilot({ comments: createComments({ store: createStore(dir, { log: () => {} }) }), store: createStore(dir, { log: () => {} }) });
    first.setAgent('codex');
    const store = createStore(dir, { log: () => {} });
    const again = createAutopilot({ comments: createComments({ store }), store });
    expect(again.status()).toMatchObject({ agent: 'codex', enabled: true });
  });
});

describe('the helper’s Connect, Disconnect and Sign in', () => {
  const site = 'https://mirror.example.com';
  const headers = { Origin: site, 'Content-Type': 'application/json' };
  let bridge = null;
  afterEach(async () => { await bridge?.close(); bridge = null; });
  async function helper({ signedIn = async () => true, bins = { codex: () => '/bin/codex', gemini: () => null } } = {}) {
    const home = mkdtempSync(join(tmpdir(), 'pm-connect-'));
    mkdirSync(join(home, '.codex'));
    const opened = [];
    const logins = [];
    const { spawn, calls } = fakeSpawn((child) => child.emit('close', 0));
    bridge = createBridge({
      sites: [site], store: createStore(), agentsHome: home, agentGrace: 1,
      paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }),
      autopilotOptions: { spawn, claude: () => '/bin/claude', bins, signedIn },
      openInTerminal: (command) => opened.push(command),
      runLogin: (command, { onExit }) => { const login = { command, onExit, stopped: false, stop: () => { login.stopped = true; } }; logins.push(login); return login; },
    });
    const base = `http://127.0.0.1:${await bridge.listen(0)}`;
    const post = async (path, key) => (await fetch(`${base}${path}`, { method: 'POST', headers, body: JSON.stringify({ key }) })).json();
    const get = async (path) => (await fetch(`${base}${path}`, { headers: { Origin: site } })).json();
    return { home, base, post, get, opened, logins, calls };
  }
  const row = (info, key) => info.agents.find((agent) => agent.key === key);

  it('connects one agent at a time: its config is written, and it runs in the background', async () => {
    const { home, post, get } = await helper();
    const first = await post('/agents/connect', 'codex');
    expect(first.autopilot).toMatchObject({ enabled: true, agent: 'codex', name: 'Codex', available: true });
    expect(row(first, 'codex')).toMatchObject({ runs: true, signedIn: true, background: true, configured: true });
    expect(readFileSync(join(home, '.codex', 'config.toml'), 'utf8')).toContain('[mcp_servers.pmirror]');
    const second = await post('/agents/connect', 'claude');
    expect(second.autopilot).toMatchObject({ agent: 'claude', name: 'Claude Code' });
    expect(second.agents.filter((agent) => agent.background).map((agent) => agent.key)).toEqual(['claude']);
    // Codex keeps its config: opening it still works.
    expect(row(second, 'codex')).toMatchObject({ configured: true, background: false });
    const off = await post('/agents/disconnect', 'claude');
    expect(off.autopilot).toMatchObject({ enabled: false, agent: null });
    expect(off.agents.some((agent) => agent.background)).toBe(false);
    // Disconnecting one that isn't on leaves the one that is.
    await post('/agents/connect', 'codex');
    expect((await post('/agents/disconnect', 'claude')).autopilot.agent).toBe('codex');
    expect((await get('/autopilot')).agent).toBe('codex');
  });

  it('connects an agent without a command line as before: only its config', async () => {
    const { post } = await helper({ bins: { codex: () => null, gemini: () => null } });
    const info = await post('/agents/connect', 'codex');
    expect(row(info, 'codex')).toMatchObject({ runs: false, configured: true, background: false, signedIn: null });
    expect(info.autopilot.enabled).toBe(false);
  });

  it('says an agent is signed out when the menu opens, and Connect signs it in in the background at once, with no Terminal', async () => {
    let signedIn = false;
    const { post, get, opened, logins } = await helper({ signedIn: async (key) => (key === 'codex' ? signedIn : true) });
    expect(row(await get('/agents'), 'codex').signedIn).toBe(null); // not asked yet
    await get('/agents?check=1');
    await later();
    expect(row(await get('/agents'), 'codex')).toMatchObject({ runs: true, signedIn: false, signingIn: false, signsInInTerminal: false });
    // Connected while signed out: it's the one, and its own login starts in the
    // background at once. It can't run until that's done; its row says so.
    const info = await post('/agents/connect', 'codex');
    expect(info.autopilot).toMatchObject({ agent: 'codex', available: false });
    expect(row(info, 'codex')).toMatchObject({ signingIn: true, signedIn: false, background: true });
    expect(logins.map((login) => login.command)).toEqual([['/bin/codex', 'login']]);
    // Only one at a time, from Connect or Sign in.
    await post('/agents/connect', 'codex');
    await post('/agents/sign-in', 'codex');
    expect(logins).toHaveLength(1);
    signedIn = true;
    logins[0].onExit(0);
    await later();
    expect(row(await get('/agents'), 'codex')).toMatchObject({ signingIn: false, signedIn: true, background: true });
    expect((await get('/autopilot')).available).toBe(true);
    // Signed in, Connect starts no sign-in.
    await post('/agents/connect', 'claude');
    expect(logins).toHaveLength(1);
    // Sign in, for one whose sign-in ran out.
    await post('/agents/sign-in', 'claude');
    expect(logins.at(-1).command).toEqual(['/bin/claude', 'auth', 'login']);
    expect(opened).toEqual([]);
  });

  it('starts Claude Code’s own sign-in on Connect too, when it’s signed out', async () => {
    const { post, opened, logins } = await helper({ signedIn: async () => false });
    expect(row(await post('/agents/connect', 'claude'), 'claude')).toMatchObject({ signingIn: true, signedIn: false, background: true });
    expect([logins.map((login) => login.command), opened]).toEqual([[['/bin/claude', 'auth', 'login']], []]);
  });

  it('asks again when a sign-in ends without signing in, and stops one still going when the helper stops', async () => {
    const { post, get, logins } = await helper({ signedIn: async () => false });
    await post('/agents/sign-in', 'codex');
    logins[0].onExit(1);
    await later();
    expect(row(await get('/agents'), 'codex')).toMatchObject({ signingIn: false, signedIn: false });
    await post('/agents/sign-in', 'claude');
    await bridge.close();
    bridge = null;
    expect(logins[1].stopped).toBe(true);
  });

  it('opens Gemini CLI’s sign-in in Terminal: it can only sign in in one', async () => {
    let signedIn = false;
    const { post, get, opened, logins } = await helper({ bins: { codex: () => null, gemini: () => '/bin/gemini' }, signedIn: async () => signedIn });
    // Connect opens no Terminal by itself: its row says to Sign in.
    expect(row(await post('/agents/connect', 'gemini'), 'gemini')).toMatchObject({ signedIn: false, signingIn: false, signsInInTerminal: true });
    expect([opened, logins]).toEqual([[], []]);
    await post('/agents/sign-in', 'gemini');
    expect([opened, logins]).toEqual([[['/bin/gemini']], []]);
    signedIn = true;
    await later(3500); // asked again every few seconds
    expect(row(await get('/agents'), 'gemini').signedIn).toBe(true);
  }, 10_000);

  it('opens no sign-in for an agent it can’t run, or one it doesn’t know', async () => {
    const { base, opened, logins } = await helper();
    for (const key of ['cursor', 'nope']) {
      expect((await fetch(`${base}/agents/sign-in`, { method: 'POST', headers, body: JSON.stringify({ key }) })).status, key).toBe(400);
    }
    expect([opened, logins]).toEqual([[], []]);
  });

  it('takes Connect and Sign in only from the mirror’s own page', async () => {
    const { base, opened, logins } = await helper();
    for (const path of ['/agents/connect', '/agents/sign-in']) {
      const response = await fetch(`${base}${path}`, { method: 'POST', headers: { ...headers, Origin: 'https://evil.example' }, body: JSON.stringify({ key: 'codex' }) });
      expect(response.status, path).toBe(403);
    }
    expect([opened, logins]).toEqual([[], []]);
  });

  it('runs the connected agent on Send', async () => {
    const { base, post, calls } = await helper();
    await post('/agents/connect', 'codex');
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id: 'a' }) }) });
    await later(20);
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    await later();
    expect(calls.map((call) => [call.bin, call.args[0]])).toEqual([['/bin/codex', 'exec']]);
  });
});

describe('the dev build (npm run dev)', () => {
  let bridge = null;
  afterEach(async () => { await bridge?.close(); bridge = null; });

  it('hands agents bridge/cli.mjs for pmirror mcp, never dev.mjs: in Connect’s settings and in Autopilot’s runs', async () => {
    expect(DEV_MCP_SCRIPT.endsWith(join('bridge', 'cli.mjs'))).toBe(true);
    expect(readFileSync(new URL('../scripts/dev.mjs', import.meta.url), 'utf8')).toMatch(/createBridge\(devBridgeOptions\(/);
    const home = mkdtempSync(join(tmpdir(), 'pm-dev-'));
    mkdirSync(join(home, '.codex'));
    const site = 'http://localhost:3000';
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const { spawn, calls } = fakeSpawn((child) => child.emit('close', 0));
    bridge = createBridge(devBridgeOptions({
      sites: [site], store: createStore(), agentsHome: home, agentGrace: 1,
      paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }),
      autopilotOptions: { spawn, claude: () => '/bin/claude', bins: { codex: () => '/bin/codex', gemini: () => null }, signedIn: async () => true },
    }));
    const base = `http://127.0.0.1:${await bridge.listen(0)}`;
    for (const key of ['codex', 'claude']) await fetch(`${base}/agents/connect`, { method: 'POST', headers, body: JSON.stringify({ key }) });
    const codexConfig = readFileSync(join(home, '.codex', 'config.toml'), 'utf8');
    const claudeConfig = JSON.parse(readFileSync(join(home, '.claude.json'), 'utf8')).mcpServers.pmirror;
    expect(codexConfig).toContain(JSON.stringify(DEV_MCP_SCRIPT));
    expect(claudeConfig.args).toEqual([DEV_MCP_SCRIPT, 'mcp']);
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id: 'a' }) }) });
    await later(20);
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    await later();
    const mcp = JSON.parse(calls[0].args[calls[0].args.indexOf('--mcp-config') + 1]).mcpServers.pmirror;
    expect(mcp.args).toEqual([DEV_MCP_SCRIPT, 'mcp']);
    expect(JSON.stringify([codexConfig, claudeConfig, calls])).not.toContain('dev.mjs');
  });
});

describe('signing in in the background', () => {
  it('runs the login with its input open and nothing kept of what it prints, and says how it ended', async () => {
    const seen = [];
    const spawn = (bin, args, options) => {
      seen.push({ bin, args, stdio: options.stdio, path: options.env.PATH.split(':')[0] });
      const child = Object.assign(new EventEmitter(), { stdin: new EventEmitter(), kill: () => child.emit('close', null) });
      setTimeout(() => child.emit('close', 0), 5);
      return child;
    };
    const ended = await new Promise((done) => runInBackground(['/opt/x/codex', 'login'], { spawn, onExit: done, env: { PATH: '/usr/bin' } }));
    expect(ended).toBe(0);
    expect(seen).toEqual([{ bin: '/opt/x/codex', args: ['login'], stdio: ['pipe', 'ignore', 'ignore'], path: '/opt/x' }]);
  });

  it('ends a login that’s still going after its time, and says when it couldn’t start', async () => {
    const spawn = () => {
      const child = Object.assign(new EventEmitter(), { stdin: new EventEmitter(), kill: () => child.emit('close', null) });
      return child;
    };
    expect(await new Promise((done) => runInBackground(['/x'], { spawn, onExit: done, limit: 10 }))).toBe(null);
    const broken = await new Promise((done) => runInBackground(['/x'], { spawn: () => { throw new Error('ENOENT'); }, onExit: done }));
    expect(broken).toBeInstanceOf(Error);
  });
});
