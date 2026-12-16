// The agents' own command lines: where each one is on this computer, whether
// it's signed in, and opening its own sign-in in a Terminal window. The helper
// never sees a password or a token: signing in is the agent's, in its window.

import { execFile as nodeExecFile, spawn as nodeSpawn } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, dirname, isAbsolute, join } from 'node:path';

// Every place a command may be, in the order the helper looks: on PATH, then
// the usual install places, since the helper may run as a LaunchAgent with a
// bare PATH. Only folders given in full: what a relative one holds depends on
// where it's run from.
export function commandCandidates(name, { env = process.env, exists = existsSync, home = homedir(), extra = [] } = {}) {
  const file = process.platform === 'win32' ? `${name}.cmd` : name;
  const dirs = [...(env.PATH ?? '').split(delimiter), join(home, '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin'];
  const found = [];
  for (const path of [...dirs.filter((dir) => dir && isAbsolute(dir)).map((dir) => join(dir, file)), ...extra]) {
    if (!found.includes(path) && exists(path)) found.push(path);
  }
  return found;
}

// Every Claude Code on this computer, in the order the helper looks: on PATH,
// then the usual install places, since the helper may run as a LaunchAgent
// with a bare PATH. Only folders given in full: what a relative one holds
// depends on where it's run from.
export function claudeCandidates(env = process.env, exists = existsSync, home = homedir()) {
  const name = process.platform === 'win32' ? 'claude.exe' : 'claude';
  const dirs = [...(env.PATH ?? '').split(delimiter), join(home, '.local/bin'), join(home, '.claude/local'), '/opt/homebrew/bin', '/usr/local/bin'];
  const found = [];
  for (const dir of dirs) {
    if (!dir || !isAbsolute(dir)) continue;
    const path = join(dir, name);
    if (!found.includes(path) && exists(path)) found.push(path);
  }
  return found;
}

// Where the user's Claude Code is: the first of them.
export function findClaude(env = process.env, exists = existsSync) {
  return claudeCandidates(env, exists)[0] ?? null;
}

// Codex has no command on PATH when it came with the ChatGPT app or the
// Codex plugin: then it's the one inside them. The ChatGPT app's is a folder
// whose codex-package.json names its command.
const CHATGPT_CODEX = '/Applications/ChatGPT.app/Contents/Resources/codex-cli';
export function chatgptCodex(folder = CHATGPT_CODEX, readFile = readFileSync) {
  try {
    const entry = JSON.parse(readFile(join(folder, 'codex-package.json'), 'utf8')).entrypoint;
    if (typeof entry === 'string' && entry && !isAbsolute(entry) && !entry.split(/[\\/]/).includes('..')) return join(folder, entry);
  } catch {}
  return join(folder, 'bin', 'codex');
}
export function codexCandidates({ env = process.env, exists = existsSync, home = homedir(), chatgpt = chatgptCodex } = {}) {
  return commandCandidates('codex', { env, exists, home, extra: process.platform === 'darwin' ? [join(home, '.codex/plugins/.plugin-appserver/codex'), chatgpt()] : [] });
}
export const findCodex = (options) => codexCandidates(options)[0] ?? null;
export const findGemini = (options) => commandCandidates('gemini', options)[0] ?? null;

// A command of a Node.js agent (#!/usr/bin/env node) needs node on PATH,
// which a LaunchAgent's bare PATH may not have: its own folder and the
// helper's Node.js go first.
export function pathFor(bin, env = process.env) {
  return [...new Set([dirname(bin), dirname(process.execPath), ...(env.PATH ?? '').split(delimiter).filter(Boolean)])].join(delimiter);
}

// Runs a short command of an agent's: its output and exit code, or null when
// it didn't run or took too long.
export function runShort(bin, args, { execFile = nodeExecFile, timeout = 10_000, env = process.env } = {}) {
  return new Promise((resolve) => {
    try {
      execFile(bin, args, { timeout, cwd: tmpdir(), env: { ...env, PATH: pathFor(bin, env) }, windowsHide: true }, (error, stdout = '', stderr = '') => {
        if (error && (error.killed || typeof error.code !== 'number')) { resolve(null); return; }
        resolve({ code: error ? error.code : 0, stdout: String(stdout), stderr: String(stderr) });
      });
    } catch { resolve(null); }
  });
}

// Runs an agent's own sign-in in the background, with no terminal: it opens
// the provider's page in the browser and waits for the user to approve there.
// Its input stays open and nothing is written to it (Claude Code also offers
// to take a pasted code), and what it prints isn't kept: it can hold the
// sign-in link. It's ended after `limit`. onExit gets its exit code, or the
// error it couldn't start with.
export function runInBackground(command, { onExit = () => {}, spawn = nodeSpawn, env = process.env, limit = 10 * 60_000 } = {}) {
  const [bin, ...args] = command;
  let child;
  try {
    child = spawn(bin, args, { stdio: ['pipe', 'ignore', 'ignore'], env: { ...env, PATH: pathFor(bin, env) }, windowsHide: true });
  } catch (error) {
    onExit(error);
    return null;
  }
  child.stdin?.on('error', () => {});
  let done = false;
  const timer = setTimeout(() => child.kill(), limit);
  timer.unref?.();
  const finish = (result) => { if (done) return; done = true; clearTimeout(timer); onExit(result); };
  child.on('error', finish);
  child.on('close', (code) => finish(code));
  return { stop: () => { clearTimeout(timer); child.kill(); } };
}

// Opens a command in a Terminal window of its own: the agent's sign-in, which
// asks for what it needs there. On a Mac, a .command file opens in the user's
// own terminal app.
export function openInTerminal(command, { platform = process.platform, spawn = nodeSpawn, dir = tmpdir() } = {}) {
  const folder = mkdtempSync(join(dir, 'pmirror-'));
  if (platform === 'win32') {
    const file = join(folder, 'sign-in.cmd');
    writeFileSync(file, `@echo off\r\n${command.map((part) => `"${part.replace(/"/g, '""')}"`).join(' ')}\r\n`);
    spawn('cmd.exe', ['/c', 'start', '""', 'cmd.exe', '/k', file], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
    return;
  }
  const quote = (part) => `'${part.replace(/'/g, `'\\''`)}'`;
  const file = join(folder, 'Sign in.command');
  writeFileSync(file, `#!/bin/sh\nexport PATH=${quote(pathFor(command[0]))}\n${command.map(quote).join(' ')}\n`);
  chmodSync(file, 0o700);
  if (platform === 'darwin') spawn('open', [file], { detached: true, stdio: 'ignore' }).unref();
  else spawn('x-terminal-emulator', ['-e', file], { detached: true, stdio: 'ignore' }).unref();
}

// Whether each agent is signed in: true, false, or null while it isn't known.
// It's asked when the Agents menu opens, on Connect, and while a sign-in the
// user opened is under way, and a run that fails to sign in says so too.
// check(key): the agent's answer (true, false, or null when it couldn't say).
export function createSignIns({ check, onChange = () => {} }) {
  const known = new Map();
  const asking = new Map();
  const set = (key, value) => {
    if (known.get(key) === value) return;
    known.set(key, value);
    onChange(key, value);
  };
  return {
    get: (key) => known.get(key) ?? null,
    set,
    // Asks again. A question already under way isn't asked twice.
    refresh(key) {
      if (asking.has(key)) return asking.get(key);
      const answer = Promise.resolve().then(() => check(key))
        .then((value) => { if (value === true || value === false) set(key, value); }, () => {})
        .then(() => { asking.delete(key); return known.get(key) ?? null; });
      asking.set(key, answer);
      return answer;
    },
  };
}
