// How each agent runs in the background when the user sends (see
// autopilot.mjs): its command line, locked down as far as that command allows
// to Paper's MCP server and Paper Mirror's, in an empty folder of its own.
// docs/security.md says what each can and can't do.
//
// Each runner:
//   name        what the mirror calls it
//   find()      where its command is on this computer, or null
//   args({ prompt, mcp, light, dir })  its arguments for one run. mcp has
//               paper { url } and pmirror { command, args, env }
//   prepare(dir, mcp)  the files it reads from its folder, if any
//   reader()    reads its JSON output, one line at a time: { tool, said,
//               failed }, the tool it's using, its last message, and why it
//               failed
//   signedOut, signedOutExit  its words, or exit code, when it can't sign in
//   signedIn(bin, run)  whether it's signed in: true, false, or null when it
//               can't say. run is runShort (agent-cli.mjs)
//   login(bin)  the command that signs in. It runs in the background and
//               opens the provider's own page in the browser, unless
//   loginNeedsTerminal  it can only sign in in a terminal: then it opens in one
//   modelRefused, models()  its words when the account can't use the model,
//               and the models to try next, in order (Codex)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { findClaude, findCodex, findGemini } from './agent-cli.mjs';

// None of Claude Code's own tools are on (--tools ''). These are refused by name
// too: some versions let tools past --tools on a first start.
export const CLAUDE_BLOCKED = ['Bash', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'NotebookEdit', 'WebFetch', 'WebSearch', 'Task', 'Agent'];

const json = (text) => { try { return JSON.parse(text); } catch { return null; } };

const claude = {
  name: 'Claude Code',
  find: () => findClaude(),
  args: ({ prompt, mcp, light }) => [
    '-p', prompt,
    // Linking screens from their outlines is light work: a prototype on its
    // own runs on Sonnet, to use less of the user's plan.
    ...(light ? ['--model', 'sonnet'] : []),
    '--output-format', 'stream-json', '--verbose',
    '--mcp-config', JSON.stringify({ mcpServers: { paper: { type: 'http', ...mcp.paper }, pmirror: { type: 'stdio', ...mcp.pmirror } } }), '--strict-mcp-config',
    '--tools', '',
    '--allowedTools', 'mcp__paper,mcp__pmirror',
    '--disallowedTools', CLAUDE_BLOCKED.join(','),
  ],
  reader: () => (event) => {
    if (event.type === 'assistant') return { tool: event.message?.content?.findLast?.((part) => part.type === 'tool_use')?.name };
    if (event.type === 'result') return event.is_error ? { failed: String(event.result ?? '') } : { said: String(event.result ?? '') };
    return {};
  },
  signedOut: /Failed to authenticate|Invalid API key|Please run \/login|not logged in|OAuth token (has )?expired|login reached its time limit|authentication_error/i,
  tooOld: /unknown option/,
  async signedIn(bin, run) {
    const answer = await run(bin, ['auth', 'status']);
    const said = answer && json(answer.stdout);
    return said && typeof said.loggedIn === 'boolean' ? said.loggedIn : null;
  },
  login: (bin) => [bin, 'auth', 'login'],
};

// Codex's own tools that can be turned off for one run: its shell, images,
// browsers, apps and plugins, memories, hooks, subagents. Each is one Codex
// 0.153 and 0.177 both know: one it doesn't know stops the run. Not its
// code-mode host: its models call every tool, Paper's too, from code run
// there (a bare V8, with no files or network of its own). Web search is off
// with web_search="disabled".
export const CODEX_OFF = [
  'shell_tool', 'view_image', 'apps', 'plugins', 'remote_plugin', 'browser_use', 'browser_use_external', 'in_app_browser', 'computer_use',
  'image_generation', 'multi_agent', 'goals', 'hooks', 'memories', 'tool_suggest', 'js_repl', 'search_tool', 'request_permissions_tool',
  'skill_search', 'skill_mcp_dependency_install',
];
// A value in a -c override is TOML: a JSON string or list of strings is one too.
const toml = (value) => JSON.stringify(value);
const table = (values) => `{${Object.entries(values).map(([key, value]) => `${key}=${toml(String(value))}`).join(',')}}`;

const codex = {
  name: 'Codex',
  find: () => findCodex(),
  // Not the user's config.toml or rules, nor the AGENTS.md of a project
  // (its folder is empty): only these settings. It can't change files
  // (read-only), never asks (approvals never), and runs Paper's and Paper
  // Mirror's tools without asking.
  args: ({ prompt, mcp, dir, model = null }) => [
    'exec', '--json', '--ephemeral', '--skip-git-repo-check', '--ignore-user-config', '--ignore-rules',
    '-C', dir, '-s', 'read-only', ...(model ? ['-m', model] : []),
    '-c', 'approval_policy="never"', '-c', 'web_search="disabled"', '-c', 'project_doc_max_bytes=0',
    ...CODEX_OFF.flatMap((feature) => ['--disable', feature]),
    '-c', `mcp_servers.paper.url=${toml(mcp.paper.url)}`,
    '-c', 'mcp_servers.paper.default_tools_approval_mode="approve"',
    '-c', 'mcp_servers.paper.tool_timeout_sec=120',
    '-c', `mcp_servers.pmirror.command=${toml(mcp.pmirror.command)}`,
    '-c', `mcp_servers.pmirror.args=${toml(mcp.pmirror.args)}`,
    '-c', `mcp_servers.pmirror.env=${table(mcp.pmirror.env)}`,
    '-c', 'mcp_servers.pmirror.default_tools_approval_mode="approve"',
    '-c', 'mcp_servers.pmirror.startup_timeout_sec=20',
    prompt,
  ],
  reader: () => (event) => {
    const item = event.item ?? {};
    if ((event.type === 'item.started' || event.type === 'item.completed') && item.type === 'mcp_tool_call') return { tool: String(item.tool ?? '') };
    if (event.type === 'item.completed' && item.type === 'agent_message') return { said: String(item.text ?? '') };
    if (event.type === 'turn.failed') return { failed: String(event.error?.message ?? 'failed') };
    if (event.type === 'error') return { failed: String(event.message ?? 'error') };
    return {};
  },
  signedOut: /Not logged in|log ?in again|401 Unauthorized|refresh token|token (has )?expired|re-?authenticate/i,
  // It says so on stderr: Logged in using ChatGPT (0), or Not logged in (1).
  async signedIn(bin, run) {
    const answer = await run(bin, ['login', 'status']);
    if (!answer) return null;
    if (answer.code === 0) return true;
    return /not logged in/i.test(`${answer.stderr}\n${answer.stdout}`) ? false : null;
  },
  login: (bin) => [bin, 'login'],
  // A model the account can't use stops a run before it starts on anything.
  // It runs Codex's own default, and then, if that's refused, the models
  // Codex lists for the account (its models_cache.json), in its order.
  modelRefused: /model_not_in_accessible_catalog|model_not_found|model is not supported|model .{0,80} does not exist|not in the accessible catalog/i,
  models({ env = process.env, home = homedir(), read = readFileSync } = {}) {
    try {
      const cache = JSON.parse(read(join(env.CODEX_HOME || join(home, '.codex'), 'models_cache.json'), 'utf8'));
      return (Array.isArray(cache?.models) ? cache.models : [])
        .filter((model) => model?.visibility === 'list' && typeof model.slug === 'string' && /^[\w.:-]{1,80}$/.test(model.slug))
        .sort((a, b) => (Number(a.priority) || 0) - (Number(b.priority) || 0))
        .map((model) => model.slug);
    } catch {
      return [];
    }
  },
};

// Gemini CLI's built-in tools, each turned off by name too. tools.core: []
// already keeps them all from starting.
export const GEMINI_BLOCKED = [
  'run_shell_command', 'read_file', 'read_many_files', 'write_file', 'replace', 'glob', 'grep_search', 'list_directory', 'web_fetch',
  'google_web_search', 'save_memory', 'activate_skill', 'write_todos', 'ask_user', 'get_internal_docs', 'codebase_investigator', 'cli_help', 'generalist',
];
// Its settings for a run, in its folder: they come after the user's own, so
// they win. Only Paper's and Paper Mirror's servers, none of its own tools,
// skills, hooks or subagents, and no GEMINI.md of the user's.
export function geminiSettings(mcp) {
  return {
    mcpServers: { paper: { url: mcp.paper.url, type: 'http' }, pmirror: { command: mcp.pmirror.command, args: mcp.pmirror.args, env: mcp.pmirror.env } },
    tools: { core: [], exclude: GEMINI_BLOCKED },
    skills: { enabled: false },
    hooksConfig: { enabled: false },
    agents: { overrides: { codebase_investigator: { enabled: false }, cli_help: { enabled: false } } },
    context: { fileName: 'PMIRROR_NONE.md' },
  };
}
const GEMINI_AUTH = ['oauth-personal', 'gemini-api-key', 'vertex-ai', 'compute-default-credentials'];

const gemini = {
  name: 'Gemini CLI',
  find: () => findGemini(),
  prepare(dir, mcp) {
    mkdirSync(join(dir, '.gemini'));
    writeFileSync(join(dir, '.gemini', 'settings.json'), JSON.stringify(geminiSettings(mcp), null, 2));
  },
  // No extensions. Run without asking, it refuses whatever would ask: the
  // servers it's allowed run without asking.
  args: ({ prompt }) => ['-p', prompt, '-o', 'stream-json', '--approval-mode', 'default', '-e', 'none', '--allowed-mcp-server-names', 'paper,pmirror'],
  // Its last message comes in pieces, after its last tool.
  reader() {
    let said = '';
    return (event) => {
      if (event.type === 'tool_use') { said = ''; return { tool: String(event.tool_name ?? '') }; }
      if (event.type === 'message' && event.role === 'assistant') { said = event.delta ? said + String(event.content ?? '') : String(event.content ?? ''); return { said }; }
      if (event.type === 'error' && event.severity !== 'warning') return { failed: String(event.message ?? 'error') };
      if (event.type === 'result' && event.status && event.status !== 'success') return { failed: String(event.error?.message ?? event.status) };
      return {};
    };
  },
  signedOut: /Please set an Auth method|Login with Google|not authenticated|authentication (failed|required)/i,
  signedOutExit: 41,
  // It has no command that says: it's signed in with an API key or Vertex AI
  // set in its environment, or a way to sign in chosen in its settings (with
  // Google: and its sign-in saved).
  async signedIn(bin, run, { env = process.env, home = homedir() } = {}) {
    if (['GEMINI_API_KEY', 'GOOGLE_GENAI_USE_VERTEXAI', 'GOOGLE_GENAI_USE_GCA'].some((name) => env[name])) return true;
    let settings = null;
    try { settings = JSON.parse(readFileSync(join(home, '.gemini', 'settings.json'), 'utf8').replace(/^\ufeff/, '')); } catch {}
    const type = settings?.security?.auth?.selectedType ?? settings?.selectedAuthType;
    if (!GEMINI_AUTH.includes(type)) return false;
    return type === 'oauth-personal' ? existsSync(join(home, '.gemini', 'oauth_creds.json')) : true;
  },
  // Gemini CLI signs in only in its own interactive window (Login with
  // Google). Without a terminal it's headless, and its Google sign-in stops
  // with "Interactive consent could not be obtained".
  login: (bin) => [bin],
  loginNeedsTerminal: true,
};

export const RUNNERS = { claude, codex, gemini };
