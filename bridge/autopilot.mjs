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
import { delimiter, isAbsolute, join } from 'node:path';

const PAPER_MCP = 'http://127.0.0.1:29979/mcp';
// Claude Code before this doesn't know --tools, which every run uses.
export const CLAUDE_NEEDED = '2.0.31';
// Who Autopilot's pmirror mcp is to the helper: the comments it claims are its.
export const AUTOPILOT_AGENT = 'autopilot';
const RUN_LIMIT = 15 * 60 * 1000; // a stuck run is stopped after this
// None of Claude Code's own tools are on (--tools ''). These are refused by name
// too: some versions let tools past --tools on a first start.
const BLOCKED = ['Bash', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'NotebookEdit', 'WebFetch', 'WebSearch', 'Task', 'Agent'];

const PROMPT = `You're Paper Mirror's Autopilot. The user left comments on their Paper design and pressed "Send to agent". Nobody is watching this chat: don't ask questions, just do the work.

1. Call pmirror's list_comments. Each comment has the user's words, the Paper file and frame, and the layer it's on (Paper node id and name, HTML, text, and where they clicked). A comment about several layers also has otherLayers: change them together. seenInMirror says how the mirror showed it: the window's width, whether it fit the window, the frame's width there against its design width, and the layer's size there. When those widths differ, the comment may be about how it looks at that width, which Paper's screenshots don't show.
2. Make each change in Paper with Paper's tools: first call Paper's get_guide with topic "paper-mcp-instructions" and follow it. If a comment is unclear, make the most reasonable change. A comment with "undo" asks you to undo an earlier change on that layer: put back what was there before, as undo.note says (the values before each →), or undo what undo.comment asked for when there is no note. Check your work with a screenshot, and call finish_working_on_nodes when done.
   A comment with kind "prototype" isn't a change and needs none of Paper's tools (or its guide): link its screens into a clickable prototype with one call to pmirror's link_screens (which resolves it), working only from each screen's layers outline, with no screenshots: what each button, card, tab or back arrow opens, and which layers are text fields. Keep to one action per screen: link only its main action, the one that moves the flow on (the primary button, or the card or row that's the obvious next step), plus a back arrow or close where the design has one, and its text fields. Link a second action only when a selected screen, like a menu or sheet that opens from it, would otherwise be left out. And make the flow make sense: order the screens the way a person would go through them, so each link leads to the screen that would really come next, every screen can be reached from the first, and none is a dead end.
3. Call pmirror's resolve_comments with the ids you handled, and for each a note: one short line on what you changed, with before → after where it helps (for example "Button 40 → 48px tall"). The user reads it on the comment. For any you couldn't do, give couldNotDo instead: for each, one short line on why, in plain words for the user (for example "This frame has no layer named Header"). It goes back to them as a draft with your reason.`;

// Claude's last message, as a short plain line: the reason a comment it left
// without one shows.
export function brief(said = '') {
  const plain = String(said).replace(/\*\*|`/g, '').replace(/^\s*(#+|[-*]|\d+\.)\s+/gm, '').replace(/\s+/g, ' ').trim();
  return plain.length > 280 ? `${plain.slice(0, 279).replace(/\s+\S*$/, '')}…` : plain;
}

// Every Claude Code on this computer, in the order the helper looks: on PATH,
// then the usual install places, since the helper may run as a LaunchAgent
// with a bare PATH. Only folders given in full: what a relative one holds
// depends on where it's run from.
export function claudeCandidates(env = process.env, exists = existsSync) {
  const home = homedir();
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

// What the mirror shows while it works, from the tool the agent is using.
export function stepFor(tool = '') {
  const name = tool.split('__').pop();
  if (name === 'list_comments' || name === 'get_guide') return 'Reading your comments';
  if (name === 'resolve_comments') return 'Wrapping up';
  if (name === 'link_screens') return 'Linking the screens';
  if (name === 'get_screenshot') return 'Checking the result';
  if (/^(write_html|update_styles|set_text_content|duplicate_nodes|delete_nodes|move_nodes|rename_nodes|create_artboard)$/.test(name)) return 'Editing in Paper';
  if (/^(get_|find_|list_)/.test(name)) return 'Looking at the design';
  return 'Working';
}

// helperId: this start of the helper (see watchHelper in mcp.mjs).
export function createAutopilot({ comments, store, agentWaiting = () => false, notify = () => {}, onRevert = () => {}, onClaim = () => {}, log = () => {}, spawn = nodeSpawn, claude = findClaude, script = process.argv[1], helperId = '' }) {
  let child = null;
  let step = null;
  let error = null;
  let again = false; // another send came in while running
  let cancelled = false; // the user stopped it

  const enabled = () => store.settings().autopilot === true;
  const status = () => ({ enabled: enabled(), available: Boolean(claude()), running: Boolean(child), step, error });
  const changed = () => notify(status());

  // What it has (and what was sent for it and no agent picked up) goes back to
  // drafts, ready to send again (a prototype request has no draft to go back
  // to: it goes). What another agent has stays with it. Returns what came back.
  function takeBack(reason = '') {
    const left = comments.open().filter((comment) => !comment.deliveredAt || comment.deliveredTo === AUTOPILOT_AGENT);
    const files = new Set();
    for (const comment of left) {
      if (comment.kind === 'prototype') comments.remove(comment.file, comment.id);
      else comments.put(comment.file, { ...comment, state: 'draft', sentAt: null, deliveredAt: null, undo: null, ...(reason ? { reason } : {}) });
      files.add(comment.file);
    }
    for (const fileId of files) onRevert(fileId);
    return left;
  }

  function run() {
    const bin = claude();
    if (!bin) { error = 'Install Claude Code to use Autopilot'; changed(); return; }
    const mcp = {
      mcpServers: {
        paper: { type: 'http', url: PAPER_MCP },
        // It works for this helper: if the helper is gone, it ends the run.
        pmirror: { type: 'stdio', command: process.execPath, args: [script, 'mcp'], env: { PMIRROR_AGENT: AUTOPILOT_AGENT, PMIRROR_HELPER: String(process.pid), PMIRROR_HELPER_ID: helperId } },
      },
    };
    // It claims what no agent has, so an agent that starts waiting now doesn't
    // get the same comments. Nothing left: nothing to run.
    const claimed = comments.claim(AUTOPILOT_AGENT);
    for (const fileId of new Set(claimed.map((comment) => comment.file))) onClaim(fileId);
    const sent = comments.open().filter((comment) => comment.deliveredTo === AUTOPILOT_AGENT);
    if (!sent.length) return;
    // Linking screens from their outlines is light work: a prototype on its own
    // runs on Sonnet, to use less of the user's plan.
    const ran = new Set(sent.map((comment) => comment.id)); // what this run was sent
    const light = sent.length > 0 && sent.every((comment) => comment.kind === 'prototype');
    const args = [
      '-p', PROMPT,
      ...(light ? ['--model', 'sonnet'] : []),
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
    let summary = ''; // Claude's last message
    try {
      child = spawn(bin, args, { cwd: tmpdir(), stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    } catch (cause) {
      child = null; step = null; error = 'Couldn\'t start Claude Code';
      takeBack(); // what it claimed is the user's again
      changed();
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
        else if (event.type === 'result') summary = String(event.result ?? '');
      }
    });
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk) => { failure = (failure || chunk.trim().split('\n').pop() || '').slice(0, 200); });
    const finish = (code) => {
      if (!child) return;
      clearTimeout(timer);
      child = null;
      step = null;
      const stopped = cancelled;
      cancelled = false;
      // More was sent while it ran: go again, the open ones included.
      if (again && enabled() && code === 0) { again = false; changed(); run(); return; }
      again = false;
      // What it didn't resolve goes back to drafts, ready to send again. After
      // a run that finished, one it left without a reason gets Claude's last
      // message as one.
      const reason = code === 0 && !stopped ? brief(summary) : '';
      // The ones it gave back itself, with their reasons, count too.
      const givenBack = store.allComments().filter((comment) => ran.has(comment.id) && comment.state === 'draft' && comment.reason).length;
      const left = takeBack(reason);
      if (!left.length && givenBack && !stopped) error = `Autopilot couldn't do ${givenBack === 1 ? 'a comment' : `${givenBack} comments`}`;
      if (left.length) {
        const notes = left.filter((comment) => comment.kind !== 'prototype').length + givenBack;
        error = stopped ? null
          : code === 0 ? (notes ? `Autopilot couldn't do ${notes === 1 ? 'a comment' : `${notes} comments`}` : 'Autopilot couldn\'t make the prototype')
          // Claude Code before 2.0.31 doesn't know --tools.
          : /unknown option/.test(failure) ? `Update Claude Code to use Autopilot.${notes ? ' Your comments are back as drafts' : ''}`
          : notes ? 'Autopilot stopped. Your comments are back as drafts' : 'Autopilot stopped before it made the prototype';
        if (code !== 0 && !stopped) log(`autopilot: exited ${code}${failure ? `: ${failure}` : ''}`);
      }
      changed();
    };
    child.on('error', (cause) => { log(`autopilot: ${cause.message}`); finish(1); });
    child.on('close', finish);
  }

  return {
    status,
    // Which Claude Code it runs (a path on this computer), or null.
    claudePath: () => claude(),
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
    // The user cancelled: it stops, and what it hadn't resolved comes back as
    // drafts, as after any stop, but without an error. They come back now, not
    // when Claude Code has quit, so the Cancel's own answer has them as drafts.
    cancel() {
      if (!child) return;
      cancelled = true;
      again = false;
      takeBack();
      child.kill();
    },
  };
}
