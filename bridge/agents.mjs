// Which agents can pick up the user's comments: the ones connected right now
// (each `pmirror mcp` checks in and keeps a request open while it runs), and
// the ones installed on this computer, with or without Paper Mirror set up.
// Connecting one adds Paper Mirror's MCP server to that agent's own config.

import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { AUTOPILOT_AGENT } from './autopilot.mjs';
import { readToml } from './toml.mjs';

export const KNOWN = [
  { key: 'claude', name: 'Claude Code' },
  { key: 'codex', name: 'Codex' },
  { key: 'gemini', name: 'Gemini CLI' },
  { key: 'cursor', name: 'Cursor' },
];

// The MCP client's own name (from initialize) to one of ours.
export function agentKey(clientName = '') {
  const name = clientName.toLowerCase();
  if (name.includes('claude')) return 'claude';
  if (name.includes('codex')) return 'codex';
  if (name.includes('gemini')) return 'gemini';
  if (name.includes('cursor')) return 'cursor';
  return 'other';
}

// A settings file's text. One saved with a byte order mark (some Windows
// editors add one) is read without it, like the agents read it.
const text = (path) => readFileSync(path, 'utf8').replace(/^\ufeff/, '');
const read = (path) => { try { return text(path); } catch { return null; } };
const json = (path) => { try { return JSON.parse(read(path) ?? 'null'); } catch { return undefined; } };

export function agentFiles(home = homedir()) {
  return {
    claude: { dir: join(home, '.claude'), config: join(home, '.claude.json') },
    codex: { dir: join(home, '.codex'), config: join(home, '.codex', 'config.toml') },
    gemini: { dir: join(home, '.gemini'), config: join(home, '.gemini', 'settings.json') },
    cursor: { dir: join(home, '.cursor'), config: join(home, '.cursor', 'mcp.json') },
  };
}

// Whether each agent is installed, whether Paper Mirror is in its config, and
// whether it runs in the background when the user sends (its command line is
// here: bins, key -> where it is or null). Claude Code and Codex are installed
// when their folder or config is there too, Gemini CLI only with its command,
// and Cursor with its command or, on a Mac, its app: a ~/.cursor left behind
// by an old install isn't Cursor.
export function scanAgents({ home = homedir(), claudeBin = () => null, bins = {}, apps = process.platform === 'darwin' ? [join(home, 'Applications'), '/Applications'] : null } = {}) {
  const files = agentFiles(home);
  const result = {};
  for (const { key } of KNOWN) {
    const { dir, config } = files[key];
    let configured = false;
    if (key === 'codex') configured = Boolean(codexServer(read(config) ?? ''));
    else configured = Boolean(json(config)?.mcpServers?.pmirror);
    const runs = Boolean((key === 'claude' ? bins.claude ?? claudeBin : bins[key])?.());
    const installed = runs || (key === 'cursor' && apps ? apps.some((folder) => existsSync(join(folder, 'Cursor.app')))
      : key !== 'gemini' && (existsSync(dir) || existsSync(config)));
    result[key] = { installed, configured, runs };
  }
  return result;
}

// What one agent's config starts for Paper Mirror ({ command, args }), or null
// when it isn't set up. Only reads.
export function agentCommand(key, home = homedir()) {
  const { config } = agentFiles(home)[key] ?? {};
  if (!config) return null;
  const entry = key === 'codex' ? codexServer(read(config) ?? '') : json(config)?.mcpServers?.pmirror;
  if (!entry) return null;
  return {
    command: typeof entry.command === 'string' ? entry.command : null,
    args: Array.isArray(entry.args) ? entry.args.filter((arg) => typeof arg === 'string') : [],
  };
}

// Codex's settings for Paper Mirror's server, however they're written: a
// [mcp_servers.pmirror] table, keys with dots ("pmirror.command = …"), or an
// inline table ("pmirror = { … }", "mcp_servers = { pmirror = { … } }").
const PMIRROR = ['mcp_servers', 'pmirror'];
const under = (path, top) => top.every((key, index) => path[index] === key);
function codexServer(text) {
  const server = readToml(text).doc.mcp_servers?.pmirror;
  return server && typeof server === 'object' && !Array.isArray(server) ? server : null;
}

// The text without Paper Mirror's server in any of those forms, and nothing
// else changed.
function withoutCodexServer(text, statements) {
  const cuts = [];
  // A whole statement, with the blank lines after it when one is before it.
  const line = (start, end) => {
    if (start === 0 || /\n[ \t]*\r?\n$/.test(text.slice(0, start))) end += /^(?:[ \t]*\r?\n)*/.exec(text.slice(end))[0].length;
    cuts.push([start, end]);
  };
  // Entries of an inline table, with the commas that go with them.
  const inline = (found, path) => {
    const { entries } = found;
    const gone = entries.map((entry) => under([...path, ...entry.path], PMIRROR));
    entries.forEach((entry, index) => {
      if (!gone[index] && under(PMIRROR, [...path, ...entry.path]) && entry.value.entries) inline(entry.value, [...path, ...entry.path]);
    });
    if (gone.every(Boolean)) { if (entries.length) cuts.push([entries[0].start, found.end - 1]); return; }
    for (let index = 0; index < entries.length; index++) {
      if (!gone[index]) continue;
      let last = index;
      while (gone[last + 1]) last++;
      cuts.push(last + 1 < entries.length ? [entries[index].start, entries[last + 1].start] : [entries[index - 1].end, entries[last].end]);
      index = last;
    }
  };
  // A table of its own ([mcp_servers.pmirror], [mcp_servers.pmirror.env]) goes
  // up to its last line, without the comments before the next one.
  let table = null;
  const close = () => { if (table) line(...table); table = null; };
  for (const statement of statements) {
    if (statement.kind !== 'value') {
      close();
      if (under(statement.path, PMIRROR)) table = [statement.start, statement.end];
    } else if (table) table[1] = statement.end;
    else if (under(statement.path, PMIRROR)) line(statement.start, statement.end);
    else if (under(PMIRROR, statement.path) && statement.value.entries) inline(statement.value, statement.path);
  }
  close();
  let out = text;
  for (const [start, end] of cuts.sort((a, b) => b[0] - a[0])) out = out.slice(0, start) + out.slice(end);
  return out;
}

// Paper Mirror's server added. Where mcp_servers is an inline table, it goes
// in there (a [table] can't add to one); anywhere else, as a table at the end.
const newline = (text) => (text.includes('\r\n') ? '\r\n' : '\n');
function withCodexServer(text, { command, args }) {
  const servers = readToml(text).statements.find((s) => s.kind === 'value' && s.path.length === 1 && s.path[0] === 'mcp_servers' && s.value.entries);
  if (servers) {
    const entry = `pmirror = { command = ${JSON.stringify(command)}, args = ${JSON.stringify(args)}, tool_timeout_sec = 300 }`;
    const { entries, start, end } = servers.value;
    const last = entries[entries.length - 1];
    return last ? text.slice(0, last.end) + `, ${entry}` + text.slice(last.end) : text.slice(0, start) + `{ ${entry} }` + text.slice(end);
  }
  const eol = newline(text);
  const block = ['', '[mcp_servers.pmirror]', `command = ${JSON.stringify(command)}`, `args = ${JSON.stringify(args)}`, '# Waiting for comments takes a few minutes per call.', 'tool_timeout_sec = 300', ''].join(eol);
  return text.trim() ? text.replace(/\s*$/, eol) + block : block.slice(eol.length);
}

function readCodex(text) {
  const read = readToml(text);
  if (read.broken) throw new Error('Codex’s config.toml isn’t valid TOML');
  return read;
}

// Why an agent's settings file can't be used: 'invalid' (not JSON settings, or
// for Codex not TOML) or 'unreadable' (no permission, a link to nothing). null
// when it's fine or not there. An empty file is no settings yet.
export function settingsProblem(key, home = homedir()) {
  const { config } = agentFiles(home)[key] ?? {};
  if (!config) return null;
  let settings;
  try {
    settings = text(config);
  } catch (error) {
    if (error.code !== 'ENOENT') return 'unreadable';
    try { lstatSync(config); return 'unreadable'; } catch { return null; }
  }
  if (!settings.trim()) return null;
  if (key === 'codex') return readToml(settings).broken ? 'invalid' : null;
  try {
    const data = JSON.parse(settings);
    return data && typeof data === 'object' && !Array.isArray(data) ? null : 'invalid';
  } catch {
    return 'invalid';
  }
}

// Adds Paper Mirror to one agent's config, keeping a backup of the old file.
export function connectAgent(key, { command, args, home = homedir() }) {
  const { config } = agentFiles(home)[key] ?? {};
  if (!config) throw new Error('Unknown agent');
  mkdirSync(dirname(config), { recursive: true });
  const before = read(config);
  if (key === 'codex') {
    // Settings it can't read are left as they are.
    const text = before === null ? '' : withoutCodexServer(before, readCodex(before).statements);
    if (before !== null) copyFileSync(config, `${config}.bak-pmirror`);
    writeFileSync(config, withCodexServer(text, { command, args }));
    return;
  }
  if (before !== null) copyFileSync(config, `${config}.bak-pmirror`);
  const data = before === null || !before.trim() ? {} : JSON.parse(before);
  // Gemini CLI's servers have no type: it tells them by command or url.
  data.mcpServers = { ...(data.mcpServers ?? {}), pmirror: key === 'gemini' ? { command, args } : { type: 'stdio', command, args, env: {} } };
  writeFileSync(config, JSON.stringify(data, null, 2));
}

// Takes Paper Mirror out of one agent's config (a backup is kept). An agent
// that's running keeps it until it restarts.
export function disconnectAgent(key, { home = homedir() } = {}) {
  const { config } = agentFiles(home)[key] ?? {};
  if (!config) throw new Error('Unknown agent');
  const before = read(config);
  if (before === null) return;
  if (key === 'codex') {
    const text = withoutCodexServer(before, readCodex(before).statements);
    if (text === before) return;
    copyFileSync(config, `${config}.bak-pmirror`);
    writeFileSync(config, text.trim() ? text.replace(/\s*$/, newline(before)) : '');
    return;
  }
  copyFileSync(config, `${config}.bak-pmirror`);
  const data = JSON.parse(before);
  if (!data.mcpServers?.pmirror) return;
  delete data.mcpServers.pmirror;
  writeFileSync(config, JSON.stringify(data, null, 2));
}

// Live agents: a running `pmirror mcp` says hello once, then keeps a request
// open the whole time (waiting for the next send). It's gone a little after
// its last request closes.
export const AGENT_GRACE = 15_000;
// onGone: a session went (the comments it had wait for an agent again).
export function createAgentRegistry({ onChange = () => {}, onGone = () => {}, now = Date.now, grace = AGENT_GRACE } = {}) {
  const sessions = new Map(); // id -> { id, key, name, open, waiting, lastSeen }
  const timers = new Map();
  const changed = () => onChange();
  const get = (id) => sessions.get(id);
  function touch(id) {
    const session = get(id);
    if (!session) return null;
    session.lastSeen = now();
    clearTimeout(timers.get(id));
    return session;
  }
  function settle(id) {
    const session = get(id);
    if (!session || session.open > 0) return;
    clearTimeout(timers.get(id));
    const timer = setTimeout(() => {
      if (get(id)?.open === 0) { sessions.delete(id); timers.delete(id); changed(); onGone(id); }
    }, grace);
    timer.unref?.();
    timers.set(id, timer);
  }
  return {
    // pmirror mcp says hello again on every loop, while its requests are
    // open: the same session is updated, so those requests still count down
    // on it when they close.
    hello(id, clientName, clientVersion) {
      if (typeof id !== 'string' || !/^[\w-]{6,64}$/.test(id)) return;
      const about = { key: agentKey(clientName), name: String(clientName ?? '').slice(0, 80) || 'Agent', version: String(clientVersion ?? '').slice(0, 40), lastSeen: now() };
      const known = get(id);
      if (known) Object.assign(known, about);
      else sessions.set(id, { id, ...about, open: 0, waiting: 0 });
      settle(id);
      changed();
    },
    // A request from that agent is open (kind 'wait' when it's waiting for comments).
    // One whose hello hasn't arrived yet (it's sent without waiting, and a
    // helper that restarted hasn't had one) still counts, named once it does.
    opened(id, kind) {
      if (typeof id !== 'string' || !/^[\w-]{6,64}$/.test(id)) return () => {};
      if (!get(id)) sessions.set(id, { id, key: 'other', name: 'Agent', version: '', lastSeen: now(), open: 0, waiting: 0 });
      const session = touch(id);
      session.open += 1;
      if (kind === 'wait') { session.waiting += 1; changed(); }
      let closed = false;
      return () => {
        if (closed) return;
        closed = true;
        session.open -= 1;
        if (kind === 'wait') { session.waiting -= 1; changed(); }
        session.lastSeen = now();
        settle(id);
      };
    },
    has: (id) => sessions.has(id),
    // Autopilot's own pmirror mcp isn't one of the user's agents, waiting or not.
    list: () => [...sessions.values()].filter(({ id }) => id !== AUTOPILOT_AGENT).map(({ id, key, name, version, waiting }) => ({ id, key, name, version, waiting: waiting > 0 })),
    waiting: () => [...sessions.values()].some((session) => session.id !== AUTOPILOT_AGENT && session.waiting > 0),
  };
}
