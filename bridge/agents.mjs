// Which agents can pick up the user's comments: the ones connected right now
// (each `pmirror mcp` checks in and keeps a request open while it runs), and
// the ones installed on this computer, with or without Paper Mirror set up.
// Connecting one adds Paper Mirror's MCP server to that agent's own config.

import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { AUTOPILOT_AGENT } from './autopilot.mjs';

export const KNOWN = [
  { key: 'claude', name: 'Claude Code' },
  { key: 'codex', name: 'Codex' },
  { key: 'cursor', name: 'Cursor' },
];

// The MCP client's own name (from initialize) to one of ours.
export function agentKey(clientName = '') {
  const name = clientName.toLowerCase();
  if (name.includes('claude')) return 'claude';
  if (name.includes('codex')) return 'codex';
  if (name.includes('cursor')) return 'cursor';
  return 'other';
}

const read = (path) => { try { return readFileSync(path, 'utf8'); } catch { return null; } };
const json = (path) => { try { return JSON.parse(read(path) ?? 'null'); } catch { return undefined; } };

export function agentFiles(home = homedir()) {
  return {
    claude: { dir: join(home, '.claude'), config: join(home, '.claude.json') },
    codex: { dir: join(home, '.codex'), config: join(home, '.codex', 'config.toml') },
    cursor: { dir: join(home, '.cursor'), config: join(home, '.cursor', 'mcp.json') },
  };
}

// Installed (its folder exists, or its command for Claude Code) and whether
// Paper Mirror is in its config.
export function scanAgents({ home = homedir(), claudeBin = () => null } = {}) {
  const files = agentFiles(home);
  const result = {};
  for (const { key } of KNOWN) {
    const { dir, config } = files[key];
    let configured = false;
    if (key === 'codex') configured = /^\s*\[mcp_servers\.pmirror\]/m.test(read(config) ?? '');
    else configured = Boolean(json(config)?.mcpServers?.pmirror);
    const installed = existsSync(dir) || existsSync(config) || (key === 'claude' && Boolean(claudeBin()));
    result[key] = { installed, configured };
  }
  return result;
}

// Adds Paper Mirror to one agent's config, keeping a backup of the old file.
export function connectAgent(key, { command, args, home = homedir() }) {
  const { config } = agentFiles(home)[key] ?? {};
  if (!config) throw new Error('Unknown agent');
  mkdirSync(dirname(config), { recursive: true });
  const before = read(config);
  if (before !== null) copyFileSync(config, `${config}.bak-pmirror`);
  if (key === 'codex') {
    const block = `\n[mcp_servers.pmirror]\ncommand = ${JSON.stringify(command)}\nargs = ${JSON.stringify(args)}\n# Waiting for comments takes a few minutes per call.\ntool_timeout_sec = 300\n`;
    const text = (before ?? '').replace(/\n?\[mcp_servers\.pmirror\][\s\S]*?(?=\n\[|$)/, '');
    writeFileSync(config, text.replace(/\s*$/, '\n') + block);
    return;
  }
  const data = before === null ? {} : JSON.parse(before);
  data.mcpServers = { ...(data.mcpServers ?? {}), pmirror: { type: 'stdio', command, args, env: {} } };
  writeFileSync(config, JSON.stringify(data, null, 2));
}

// Takes Paper Mirror out of one agent's config (a backup is kept). An agent
// that's running keeps it until it restarts.
export function disconnectAgent(key, { home = homedir() } = {}) {
  const { config } = agentFiles(home)[key] ?? {};
  if (!config) throw new Error('Unknown agent');
  const before = read(config);
  if (before === null) return;
  copyFileSync(config, `${config}.bak-pmirror`);
  if (key === 'codex') {
    writeFileSync(config, before.replace(/\n?\[mcp_servers\.pmirror\][\s\S]*?(?=\n\[|$)/, '').replace(/\s*$/, '\n'));
    return;
  }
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
    // Autopilot's own pmirror mcp isn't one of the user's agents.
    list: () => [...sessions.values()].filter(({ id }) => id !== AUTOPILOT_AGENT).map(({ id, key, name, version, waiting }) => ({ id, key, name, version, waiting: waiting > 0 })),
    waiting: () => [...sessions.values()].some((session) => session.waiting > 0),
  };
}
