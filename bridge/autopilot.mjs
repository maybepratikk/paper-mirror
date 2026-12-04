// Autopilot: when the user presses Send to agent, the helper runs their own
// Claude Code in the background (`claude -p`) to make the changes in Paper and
// resolve the comments. No chat window, no terminal: comment, send, and the
// design changes. It runs on the user's own Claude plan, only when they send.
//
// The agent gets two MCP servers and nothing else: Paper's (to edit the
// design) and pmirror's (to read and resolve the comments). No shell, no
// files, no web. If a run fails, the comments it didn't resolve go back to
// drafts, so nothing is lost.

import { spawn as nodeSpawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const PAPER_MCP = 'http://127.0.0.1:29979/mcp';
const RUN_LIMIT = 15 * 60 * 1000; // a stuck run is stopped after this
// None of Claude Code's own tools are on (--tools ''). These are refused by name
// too: some versions let tools past --tools on a first start.
const BLOCKED = ['Bash', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'NotebookEdit', 'WebFetch', 'WebSearch', 'Task', 'Agent'];

const PROMPT = `You're Paper Mirror's Autopilot. The user left comments on their Paper design and pressed "Send to agent". Nobody is watching this chat: don't ask questions, just do the work.

1. Call Paper's get_guide with topic "paper-mcp-instructions" and follow it.
2. Call pmirror's list_comments. Each comment has the user's words, the Paper file and frame, and the layer it's on (Paper node id, HTML, text, and where they clicked).
3. Make each change in Paper with Paper's tools. If a comment is unclear, make the most reasonable change. Check your work with a screenshot, and call finish_working_on_nodes when done.
4. Call pmirror's resolve_comments with the ids you handled. Leave out any you couldn't do.`;

// Where the user's Claude Code is. The helper may run as a LaunchAgent with a
// bare PATH, so the usual install places are checked too.
export function findClaude(env = process.env, exists = existsSync) {
  const home = homedir();
  const dirs = [...(env.PATH ?? '').split(delimiter), join(home, '.local/bin'), join(home, '.claude/local'), '/opt/homebrew/bin', '/usr/local/bin'];
  for (const dir of dirs) {
    if (!dir) continue;
    const path = join(dir, process.platform === 'win32' ? 'claude.exe' : 'claude');
    if (exists(path)) return path;
  }
  return null;
}

// What the mirror shows while it works, from the tool the agent is using.
export function stepFor(tool = '') {
  const name = tool.split('__').pop();
  if (name === 'list_comments' || name === 'get_guide') return 'Reading your comments';
  if (name === 'resolve_comments') return 'Wrapping up';
  if (name === 'get_screenshot') return 'Checking the result';
  if (/^(write_html|update_styles|set_text_content|duplicate_nodes|delete_nodes|move_nodes|rename_nodes|create_artboard)$/.test(name)) return 'Editing in Paper';
  if (/^(get_|find_|list_)/.test(name)) return 'Looking at the design';
  return 'Working';
}

export function createAutopilot({ comments, store, agentWaiting = () => false, notify = () => {}, onRevert = () => {}, log = () => {}, spawn = nodeSpawn, claude = findClaude, script = process.argv[1] }) {
  let child = null;
  let step = null;
  let error = null;
  let again = false; // another send came in while running

  const enabled = () => store.settings().autopilot === true;
  const status = () => ({ enabled: enabled(), available: Boolean(claude()), running: Boolean(child), step, error });
  const changed = () => notify(status());

  function run() {
    const bin = claude();
    if (!bin) { error = 'Install Claude Code to use Autopilot'; changed(); return; }
    const mcp = {
      mcpServers: {
        paper: { type: 'http', url: PAPER_MCP },
        pmirror: { type: 'stdio', command: process.execPath, args: [script, 'mcp'] },
      },
    };
    const args = [
      '-p', PROMPT,
      '--output-format', 'stream-json', '--verbose',
      '--mcp-config', JSON.stringify(mcp), '--strict-mcp-config',
      '--tools', '',
      '--allowedTools', 'mcp__paper,mcp__pmirror',
      '--disallowedTools', BLOCKED.join(','),
    ];
    error = null;
    step = 'Starting';
    let output = '';
    let failure = '';
    try {
      child = spawn(bin, args, { cwd: tmpdir(), stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    } catch (cause) {
      child = null; step = null; error = 'Couldn\'t start Claude Code'; changed();
      log(`autopilot: ${cause.message}`);
      return;
    }
    changed();
    const timer = setTimeout(() => child?.kill(), RUN_LIMIT);
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const lines = output.split('\n');
      output = lines.pop();
      for (const line of lines) {
        let event;
        try { event = JSON.parse(line); } catch { continue; }
        if (event.type === 'assistant') {
          const use = event.message?.content?.findLast?.((part) => part.type === 'tool_use');
          if (use) { const next = stepFor(use.name); if (next !== step) { step = next; changed(); } }
        }
        if (event.type === 'result' && event.is_error) failure = String(event.result ?? '').slice(0, 200);
      }
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk) => { failure = (failure || chunk.trim().split('\n').pop() || '').slice(0, 200); });
    const finish = (code) => {
      if (!child) return;
      clearTimeout(timer);
      child = null;
      step = null;
      // More was sent while it ran: go again, the open ones included.
      if (again && enabled() && code === 0) { again = false; changed(); run(); return; }
      again = false;
      // What it didn't resolve goes back to drafts, ready to send again.
      const left = comments.open();
      if (left.length) {
        const files = new Set();
        for (const comment of left) {
          comments.put(comment.file, { ...comment, state: 'draft', sentAt: null, deliveredAt: null });
          files.add(comment.file);
        }
        for (const fileId of files) onRevert(fileId);
        error = code === 0 ? `Autopilot couldn't do ${left.length === 1 ? 'a comment' : `${left.length} comments`}`
          // Claude Code before 2.0.31 doesn't know --tools.
          : /unknown option/.test(failure) ? 'Update Claude Code to use Autopilot. Your comments are back as drafts'
          : 'Autopilot stopped. Your comments are back as drafts';
        if (code !== 0) log(`autopilot: exited ${code}${failure ? `: ${failure}` : ''}`);
      }
      changed();
    };
    child.on('error', (cause) => { log(`autopilot: ${cause.message}`); finish(1); });
    child.on('close', finish);
  }

  return {
    status,
    get running() { return Boolean(child); },
    setEnabled(value) {
      store.saveSettings({ autopilot: Boolean(value) });
      error = null;
      changed();
    },
    // The user pressed Send.
    sent() {
      // An agent the user has waiting gets the comments; Autopilot doesn't race it.
      if (!enabled() || agentWaiting()) return;
      if (child) { again = true; return; }
      run();
    },
    stop() { child?.kill(); },
  };
}
