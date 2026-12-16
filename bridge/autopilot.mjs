// Autopilot: when the user presses Send, the helper runs the agent they
// connected (Claude Code, Codex or Gemini CLI) in the background, with
// its own command line (`claude -p`, `codex exec`, …), to make the changes in
// Paper and resolve the comments. No chat window, no terminal: comment, send,
// and the design changes. It runs on the user's own plan with that agent, only
// when they send. Only one agent is on at a time.
//
// The agent gets two MCP servers: Paper's (to edit the design) and pmirror's
// (to read and resolve the comments), and as little else as its command line
// allows: each runner, in runners.mjs, says how it's locked down. If a run
// fails, the comments it didn't resolve go back to drafts, so nothing is lost.
//
// It works only on what it's handed: the comments of the Send (or undo, or
// prototype request) the user just made while it's on and no agent of theirs
// is waiting, and the comments it takes over from a taker that's gone (an
// agent that was quit, or its own run the helper lost when it restarted).
// They're its own at once, even while a run is going: that run's agent
// may do them, else the next run does. Nothing else: comments that were
// already waiting for an agent wait on (Waiting for agent, with Cancel), and
// turning it on hands it nothing. Its agent picks nothing up itself:
// list_comments gives it only its own. A run that fails, or is cancelled,
// gives back only its own.
//
// Its own are what this start of the helper handed it. After a crash, the run
// the helper lost may still be at work for a moment: what it had waits until
// the start-up grace frees it, and only then is handed over, once.
//
// Its run resolves, or gives back, only the send of a comment it read: one
// you edit and send again while it runs is the next run's, which reads it
// anew. Like Cancel, then Send.
//
// Cancel is per file, and that file's comments it has come back as drafts.
// It stops only when its agent is on them (it listed some), or has
// nothing else to do: comments only waiting for its next run just come back,
// and the run goes on. When it stops, what it had of other files stays its
// own, and a new run goes on with them at once.

import { spawn as nodeSpawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findClaude, pathFor } from './agent-cli.mjs';
import { RUNNERS } from './runners.mjs';

export { claudeCandidates, findClaude } from './agent-cli.mjs';
export const PAPER_MCP = 'http://127.0.0.1:29979/mcp';
// Claude Code before this doesn't know --tools, which every run uses.
export const CLAUDE_NEEDED = '2.0.31';
// Who Autopilot's pmirror mcp is to the helper: the comments it claims are its.
// The same whichever agent runs.
export const AUTOPILOT_AGENT = 'autopilot';
const RUN_LIMIT = 15 * 60 * 1000; // a stuck run is stopped after this

export const PROMPT = `You're Paper Mirror's Autopilot. The user left comments on their Paper design and pressed "Send to agent". Nobody is watching this chat: don't ask questions, just do the work.

1. Call pmirror's list_comments. Each comment has the user's words, the Paper file and frame, and the layer it's on (Paper node id and name, HTML, text, and where they clicked). A comment about several layers also has otherLayers: change them together. seenInMirror says how the mirror showed it: the window's width, whether it fit the window, the frame's width there against its design width, and the layer's size there. When those widths differ, the comment may be about how it looks at that width, which Paper's screenshots don't show.
2. Make each change in Paper with Paper's tools: first call Paper's get_guide with topic "paper-mcp-instructions" and follow it. If a comment is unclear, make the most reasonable change. A comment with "undo" asks you to undo an earlier change on that layer: put back what was there before, as undo.note says (the values before each →), or undo what undo.comment asked for when there is no note. Check your work with a screenshot, and call finish_working_on_nodes when done.
   A comment with kind "prototype" isn't a change and needs none of Paper's tools (or its guide): link its screens into a clickable prototype with one call to pmirror's link_screens (which resolves it), working only from each screen's layers outline, with no screenshots: what each button, card, tab or back arrow opens, and which layers are text fields. Keep to one action per screen: link only its main action, the one that moves the flow on (the primary button, or the card or row that's the obvious next step), plus a back arrow or close where the design has one, and its text fields. Link a second action only when a selected screen, like a menu or sheet that opens from it, would otherwise be left out. And make the flow make sense: order the screens the way a person would go through them, so each link leads to the screen that would really come next, every screen can be reached from the first, and none is a dead end.
3. Call pmirror's resolve_comments with the ids you handled, and for each a note: one short line on what you changed, with before → after where it helps (for example "Button 40 → 48px tall"). The user reads it on the comment. For any you couldn't do, give couldNotDo instead: for each, one short line on why, in plain words for the user (for example "This frame has no layer named Header"). It goes back to them as a draft with your reason.`;

// The agent's last message, as a short plain line: the reason a comment it left
// without one shows.
export function brief(said = '') {
  const plain = String(said).replace(/\*\*|`/g, '').replace(/^\s*(#+|[-*]|\d+\.)\s+/gm, '').replace(/\s+/g, ' ').trim();
  return plain.length > 280 ? `${plain.slice(0, 279).replace(/\s+\S*$/, '')}…` : plain;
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

// Which agent is on, from the settings: background is its key, or null when
// none is. Settings from before 0.8 only say whether Autopilot (Claude Code)
// is on.
export function chosenAgent(settings = {}, runners = RUNNERS) {
  if (typeof settings.background === 'string') return Object.hasOwn(runners, settings.background) ? settings.background : null;
  if (settings.background === null) return null;
  return settings.autopilot === true ? 'claude' : null;
}

// helperId: this start of the helper (see watchHelper in mcp.mjs).
// claude, bins: where each agent's command is (key -> a function), for tests.
// signIns: whether each agent is signed in (see agent-cli.mjs). paperMcp:
// where Paper's MCP server is (a stand-in, in a test).
export function createAutopilot({ comments, store, agentWaiting = () => false, notify = () => {}, onRevert = () => {}, onClaim = () => {}, log = () => {}, spawn = nodeSpawn, claude = findClaude, bins = {}, runners = RUNNERS, signIns = null, script = process.argv[1], helperId = '', paperMcp = PAPER_MCP }) {
  let child = null;
  let step = null;
  let error = null;
  let again = false; // another send came in while running
  let carried = 0; // what the run before this one couldn't do, said until the user acts
  let cancelled = false; // the user stopped it
  const models = new Map(); // agent -> the model it runs, when not its own default
  const refusedModels = new Map(); // agent -> the models its account refused, while it looks for one
  let ended = false; // the helper is stopping
  const handed = new Set(); // what this start of the helper handed it, file/id
  let started = new Set(); // what the run going now started with, file/id
  let listed = new Map(); // what its agent has listed: file/id -> which send of it
  const key = (comment) => `${comment.file}/${comment.id}`;
  // Which send of a comment: sending it again, after an edit, makes another.
  const sendOf = (comment) => `${comment.sentAt}/${comment.deliveredAt}`;
  const own = () => comments.heldBy(AUTOPILOT_AGENT).filter((comment) => handed.has(key(comment)));

  const agent = () => chosenAgent(store.settings(), runners);
  const enabled = () => agent() !== null;
  const find = (who) => (who === 'claude' ? claude : bins[who] ?? runners[who]?.find)?.() ?? null;
  // On, with its command here and not known to be signed out.
  const available = () => { const who = agent(); return Boolean(who && find(who)) && signIns?.get(who) !== false; };
  // name: the agent that's on (the one running, while one runs).
  let running = null;
  const status = () => {
    const who = running ?? agent();
    return { enabled: enabled(), agent: agent(), name: who ? runners[who].name : null, available: available(), running: Boolean(child), step, error };
  };
  const changed = () => notify(status());

  // What it has (of one file, or all) goes back to drafts, ready to send again
  // (a prototype request has no draft to go back to: it goes). What's waiting
  // for an agent, or another agent has, stays. The reason goes only on those
  // this run tried (ran): one handed to it since, or sent again, hasn't been.
  // Returns what came back.
  function takeBack(reason = '', ran = () => false, fileId = null) {
    const left = own().filter((comment) => !fileId || comment.file === fileId);
    const files = new Set();
    for (const comment of left) {
      if (comment.kind === 'prototype') comments.remove(comment.file, comment.id);
      else comments.put(comment.file, { ...comment, state: 'draft', sentAt: null, deliveredAt: null, undo: null, ...(reason && ran(comment) ? { reason } : {}) });
      files.add(comment.file);
    }
    for (const fileId of files) onRevert(fileId);
    return left;
  }

  // These are its own now, of those no agent has yet. Returns those.
  function take(given) {
    const claimed = comments.claim(AUTOPILOT_AGENT, given);
    for (const comment of claimed) handed.add(key(comment));
    for (const fileId of new Set(claimed.map((comment) => comment.file))) onClaim(fileId);
    return claimed;
  }

  // couldNot: how many the run before this one couldn't do, when this one
  // goes on with what was handed to it meanwhile: it's said until the user
  // acts, and counts with this run's.
  const couldNotDo = (name, count) => `${name} couldn't do ${count === 1 ? 'a comment' : `${count} comments`}`;
  function run(given, couldNot = 0) {
    if (ended) return;
    const who = agent();
    if (!who) return;
    const runner = runners[who];
    const { name } = runner;
    const bin = find(who);
    // Without the agent's command it takes nothing, and gives back what a run
    // before it left. Signed out, the same: the user signs in first.
    if (!bin || signIns?.get(who) === false) { error = !bin ? `Install ${name} to run it in the background` : `Sign in to ${name} first`; takeBack(); changed(); return; }
    // It works for this helper: if the helper is gone, its pmirror mcp ends the run.
    const mcp = {
      paper: { url: paperMcp },
      pmirror: { command: process.execPath, args: [script, 'mcp'], env: { PMIRROR_AGENT: AUTOPILOT_AGENT, PMIRROR_HELPER: String(process.pid), PMIRROR_HELPER_ID: helperId } },
    };
    // What it's handed is its own before it starts, so an agent that starts
    // waiting now doesn't get the same comments. It works on all it has: what
    // it's handed now, and what a run before it left when more was handed to
    // it meanwhile. Nothing: nothing to run.
    take(given);
    const sent = own();
    if (!sent.length) return;
    started = new Set(sent.map(key));
    const tried = new Map(); // what this run's agent listed
    listed = tried;
    // Linking screens from their outlines is light work: a prototype on its own
    // runs on Sonnet, to use less of the user's plan.
    const ran = new Set(sent.map((comment) => comment.id)); // what this run was sent
    const sends = new Map(sent.map((comment) => [key(comment), sendOf(comment)]));
    // Whether this run had this send of a comment: it started with it, or listed it.
    const had = (comment) => sends.get(key(comment)) === sendOf(comment) || tried.get(key(comment)) === sendOf(comment);
    const light = sent.length > 0 && sent.every((comment) => comment.kind === 'prototype');
    carried = couldNot;
    error = couldNot ? couldNotDo(name, couldNot) : null;
    step = 'Starting';
    let output = '';
    let failure = '';
    let summary = ''; // the agent's last message
    const read = runner.reader();
    // It works in an empty folder of its own, made for this run and gone after.
    let dir = null;
    const tidy = () => { if (dir) try { rmSync(dir, { recursive: true, force: true }); } catch {} dir = null; };
    try {
      dir = mkdtempSync(join(tmpdir(), 'pmirror-run-'));
      runner.prepare?.(dir, mcp);
      const env = { ...process.env, PATH: pathFor(bin) };
      child = spawn(bin, runner.args({ prompt: PROMPT, mcp, light, dir, model: models.get(who) ?? null }), { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'], env: runner.env?.(env, dir) ?? env });
    } catch (cause) {
      child = null; step = null; error = `Couldn't start ${name}`;
      tidy();
      takeBack(); // what it has is the user's again
      changed();
      log(`autopilot: ${cause.message}`);
      return;
    }
    running = who;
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
        if (!event || typeof event !== 'object') continue;
        const { tool, said, failed } = read(event);
        if (tool) { const next = stepFor(tool); if (next !== step) { step = next; changed(); } }
        if (failed) failure = String(failed).slice(0, 300);
        if (typeof said === 'string') summary = said;
      }
    });
    child.stderr.setEncoding('utf8');
    // Its own words when it fails: a signed-out agent says so here, or in its output.
    let errors = '';
    child.stderr.on('data', (chunk) => {
      errors = (errors + chunk).slice(-4000);
      failure = (failure || chunk.trim().split('\n').pop() || '').slice(0, 300);
    });
    const finish = (code) => {
      if (!child) return;
      clearTimeout(timer);
      child = null;
      running = null;
      step = null;
      tidy();
      const signedOut = code !== 0 && (code === runner.signedOutExit || runner.signedOut.test(`${failure}\n${errors}`));
      if (signedOut) signIns?.set(who, false);
      // The account can't use its model: before it listed anything, it goes
      // again at once with the next model it lists, until one works.
      const refused = code !== 0 && !cancelled && !signedOut && !tried.size && Boolean(runner.modelRefused?.test(`${failure}\n${errors}`));
      if (refused) {
        const passed = refusedModels.get(who) ?? new Set();
        passed.add(models.get(who) ?? '');
        refusedModels.set(who, passed);
        const next = (runner.models?.() ?? []).find((model) => !passed.has(model));
        if (next && enabled() && agent() === who) {
          log(`autopilot: ${name} can't use ${models.get(who) ?? 'its default model'}; trying ${next}`);
          models.set(who, next);
          again = false;
          run([], carried);
          return;
        }
        models.delete(who);
        refusedModels.delete(who);
      } else if (code === 0) refusedModels.delete(who);
      const stopped = cancelled;
      cancelled = false;
      // The ones it gave back itself, with their reasons, count too: of those
      // it started with, and those handed to it since that its agent
      // listed, and those the run before it couldn't do. A Cancel is the
      // user's word: those before it aren't said any more.
      const givenBack = (stopped ? 0 : carried) + store.allComments().filter((comment) => (ran.has(comment.id) || tried.has(key(comment))) && comment.state === 'draft' && comment.reason).length;
      // More was handed to it while it ran, or you cancelled one file of
      // several: go again, with what this run left. If it gave all of it back,
      // there's nothing to go again with.
      if (again && enabled() && (code === 0 || stopped) && own().length) { again = false; changed(); run([], stopped ? 0 : givenBack); return; }
      again = false;
      error = null;
      // What it didn't resolve goes back to drafts, ready to send again. After
      // a run that finished, one it left without a reason gets the agent's last
      // message as one.
      const reason = code === 0 && !stopped ? brief(summary) : '';
      const left = takeBack(reason, had);
      // After a run that finished, only what it tried counts: what it was
      // handed since (it was turned off meanwhile) goes back quietly.
      const counted = code === 0 ? left.filter(had) : left;
      if (!counted.length && givenBack && !stopped) error = couldNotDo(name, givenBack);
      if (counted.length) {
        const notes = counted.filter((comment) => comment.kind !== 'prototype').length + givenBack;
        const back = notes ? ' Your comments are back as drafts' : '';
        error = stopped ? null
          : code === 0 ? (notes ? couldNotDo(name, notes) : `${name} couldn't make the prototype`)
          : signedOut ? `Sign in to ${name} first.${back}`
          : refused ? `${name} can't use any of its models with your account.${back}`
          // Claude Code before 2.0.31 doesn't know --tools.
          : runner.tooOld?.test(failure) ? `Update ${name} to run it in the background.${back}`
          : notes ? `${name} stopped. Your comments are back as drafts` : `${name} stopped before it made the prototype`;
        if (code !== 0 && !stopped) log(`autopilot: ${who} exited ${code}${failure ? `: ${failure}` : ''}`);
      }
      changed();
    };
    child.on('error', (cause) => { log(`autopilot: ${cause.message}`); finish(1); });
    child.on('close', finish);
  }

  // Turns the agent with this key on (only one is), or none (null). A helper
  // from before 0.8 reads autopilot: on only with Claude Code.
  function setAgent(key) {
    const next = typeof key === 'string' && Object.hasOwn(runners, key) ? key : null;
    store.saveSettings({ background: next, autopilot: next === 'claude' });
    error = null;
    changed();
  }

  return {
    status,
    // The agent that's on (its key), or null.
    agent,
    // Where an agent's command is on this computer, or null.
    find,
    // Which Claude Code it runs (a path on this computer), or null.
    claudePath: () => claude(),
    get running() { return Boolean(child); },
    // Its own comments (see above), for its agent's list_comments.
    own,
    // Its agent listed these: it may be on them.
    listed(list) {
      if (child) for (const comment of list) listed.set(key(comment), sendOf(comment));
    },
    // Whether this start of the helper handed it this comment.
    has: (comment) => handed.has(key(comment)),
    // Whether its run may resolve this comment, or give it back: this start
    // handed it, and the run read it as it is now, not before you edited it and
    // sent it again.
    mayResolve: (comment) => handed.has(key(comment)) && listed.get(key(comment)) === sendOf(comment),
    setAgent,
    // On or off, from before agents could be chosen: on is Claude Code, or
    // the agent that's on.
    setEnabled: (value) => setAgent(value ? agent() ?? 'claude' : null),
    // Comments for it: the user pressed Send (or ⌘Z, or Make a prototype), or
    // their taker is gone. Off, or with an agent of the user's waiting, it
    // isn't handed them: they wait for an agent (one waiting gets them at once).
    sent(given = []) {
      if (ended || !enabled() || agentWaiting()) return;
      // A run is going: they're its own now, for that run or the next. Sending
      // is the user acting: what the run before couldn't do isn't said any
      // more, as when no run is going.
      if (child) {
        if (!take(given).length) return;
        again = true;
        if (carried) { carried = 0; error = null; changed(); }
        return;
      }
      run(given);
    },
    // The helper is stopping: what its run has is the user's again now, before
    // the helper's last save, not when the agent has quit. Nothing starts
    // after this.
    stop() {
      ended = true;
      if (!child) return;
      takeBack();
      child.kill();
    },
    // The user cancelled in a file (see above). That file's come back now, not
    // when the agent has quit, so the Cancel's own answer has them as drafts,
    // and without an error.
    cancel(fileId) {
      const mine = own();
      const here = mine.filter((comment) => comment.file === fileId);
      if (!child || !here.length) return;
      const others = mine.filter((comment) => comment.file !== fileId);
      takeBack('', () => false, fileId);
      if (here.some((comment) => listed.has(key(comment))) || !others.length) {
        cancelled = true;
        again = others.length > 0;
        child.kill();
        return;
      }
      // They were only waiting for its next run: the next run is for what's
      // still waiting, if anything.
      again = own().some((comment) => !started.has(key(comment)));
    },
  };
}
