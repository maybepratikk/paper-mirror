// pmirror mcp: an MCP server (over stdio) that lets the user's own agent
// (Claude Code, Cursor, Codex…) pick up the comments they leave on the
// mirror. It's a thin bridge: the helper keeps the comments, and this asks
// it on localhost. Connect it once, for example:
//   claude mcp add pmirror -- npx pmirror mcp
//
// Claude Code can be woken instead of waiting: pmirror mcp is also a channel,
// so pressing Send to agent pushes a short event into the session, and the
// agent fetches the comments then. Start Claude Code with:
//   claude --dangerously-load-development-channels server:pmirror
// Other agents (or Claude Code without the flag) use the loop below.
//
// The loop: the agent calls wait_for_comments, which returns as soon as the
// user presses Send to agent (or ⇧S) in the mirror. The agent makes the
// changes in Paper with Paper's own MCP, calls resolve_comments with a short
// note for each (the mirror shows it on the comment), and waits again.

import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline';
import { AGENT_GRACE } from './agents.mjs';
import { AUTOPILOT_AGENT } from './autopilot.mjs';

const PROTOCOL = '2025-06-18';
const WAIT_SECONDS = 240; // some agents time out long tool calls; it says to call again

const ABOUT = `Paper Mirror shows the user's Paper Desktop design live in a browser, where they leave comments for you on parts of the design.`;
// What a comment has, how to handle it, and prototype requests: the same for
// your agents and for Autopilot.
const COMMENT = `Each one has the user's words, the Paper file and frame, and the layer it's on: its Paper node id and name, its HTML and text, and where on the layer they clicked. A comment about several layers also has otherLayers, the same for each of the others: change them together. seenInMirror says how the mirror showed the frame when they commented: the window's width, whether it fit the window, the width the frame was laid out at against its design width, and the layer's size there. Paper only shows the design width, so when those widths differ, the comment may be about how the layer looks at that width, like a title wrapping onto two lines.`;
const WORK = `Make the changes in Paper with Paper's MCP tools (the node ids are Paper's). A comment with "undo" asks you to undo an earlier change on that layer: put back what was there before, as undo.note says (the values before each →), or undo what undo.comment asked for when there is no note. Then call resolve_comments with the ids you handled and, for each, a note: one short line on what you changed, with before → after where it helps (for example "Button 40 → 48px tall"). The user reads it on the comment in the mirror. A comment you couldn't do goes in couldNotDo instead, with one short line on why, in plain words for the user (for example "This frame has no layer named Header"): it goes back to them as a draft with your reason, to change and send again.`;
const PROTOTYPE = `A comment with kind "prototype" asks for a clickable prototype of its screens (frames), not a change to the design: don't edit anything for it. Each screen comes with layers, an outline of it: a layer a line, as name, node id and size, with text in quotes and icons as icon. Work from those alone, without screenshots or Paper's tools; only if a screen has no layers, read the screens with one get_tree_summary call. Decide what each button, link, tab, card or back arrow opens (opensAs only for a short frame that opens over the screen: sheet, modal or menu), and which layers are text fields to type in. Keep to one action per screen: link only its main action, the one that moves the flow on (the primary button, or the card or row that's the obvious next step), plus a back arrow or close where the design has one, and its text fields. Link a second action only when a selected screen, like a menu or sheet that opens from it, would otherwise be left out. And make the flow make sense: order the screens the way a person would go through them, so each link leads to the screen that would really come next, every screen can be reached from the first, and none is a dead end. Call link_screens once, with its id, the links and the fields. That resolves it. The mirror does the rest by itself: every screen comes in at once, with hover and press states, a caret, the eye that shows a password, spinners that spin, and Enter to go on.`;

const INSTRUCTIONS = `${ABOUT}
The loop: call wait_for_comments. When the user presses "Send to agent" (or Shift+S) in the mirror, it returns their comments. ${COMMENT}
${WORK} Then call wait_for_comments again to keep going.
${PROTOTYPE}
If wait_for_comments returns nothing yet, call it again: the user may still be reviewing.
If you receive a <channel source="pmirror"> event, the user just sent comments: call list_comments to get them, handle them, and resolve them. When events come this way you don't need to keep waiting between sends.`;

// Autopilot's Claude Code works once, on what it was handed: no loop, nothing
// to wait for, no channel.
const AUTOPILOT_INSTRUCTIONS = `${ABOUT}
You're its Autopilot, run for the comments the user just sent: call list_comments to get them. ${COMMENT}
${WORK} When each one is resolved or given back, you're done.
${PROTOTYPE}`;

const TOOLS = [
  {
    name: 'wait_for_comments',
    title: 'Wait for comments',
    description: 'Waits for the user to send their comments from Paper Mirror (the "Send to agent" button or Shift+S) and returns them. Comments sent before you called come back at once. Returns nothing after a few minutes of waiting; call it again to keep waiting.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_comments',
    title: 'List open comments',
    description: 'Lists the comments the user has sent that aren\'t resolved yet, across Paper files, without waiting.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'link_screens',
    title: 'Link screens into a prototype',
    description: 'For a comment with kind "prototype": saves which layer on which of its screens opens which other screen, and how, and which layers are text fields, so the user can click through the screens and type in them in Paper Mirror. It replaces this prototype\'s earlier links and fields, and resolves the request. It doesn\'t change the design.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'The prototype request\'s id.' },
        links: {
          type: 'array',
          maxItems: 500,
          items: {
            type: 'object',
            properties: {
              screen: { type: 'string', description: 'Node id of the screen the layer is on (one of the request\'s screens).' },
              layer: { type: 'string', description: 'Node id of the layer to click: the whole button, card or row, not the text inside it.' },
              goesTo: { type: 'string', description: 'Node id of the screen it opens (one of the request\'s screens), or "back" for the screen before (it also closes a sheet, modal or menu).' },
              opensAs: {
                type: 'string',
                enum: ['sheet', 'modal', 'menu'],
                description: 'Only for a short frame that opens over this screen, which stays behind it: sheet (at the bottom), modal (in the middle) or menu (next to the layer clicked). Clicking outside it closes it. Leave it out for a screen that takes this one\'s place, and for "back".',
              },
            },
            required: ['screen', 'layer', 'goesTo'],
            additionalProperties: false,
          },
          description: 'Every link of the prototype: one main action per screen, plus back or close, so the flow makes sense.',
        },
        fields: {
          type: 'array',
          maxItems: 200,
          items: {
            type: 'object',
            properties: {
              screen: { type: 'string', description: 'Node id of the screen the field is on (one of the request\'s screens).' },
              layer: { type: 'string', description: 'Node id of the field: its box, with the placeholder or value text inside it.' },
              kind: { type: 'string', enum: ['text', 'password'], description: 'password shows dots.' },
            },
            required: ['screen', 'layer', 'kind'],
            additionalProperties: false,
          },
          description: 'Layers that look like text fields (email, password, search, message), for the user to type in.',
        },
      },
      required: ['id', 'links'],
      additionalProperties: false,
    },
  },
  {
    name: 'resolve_comments',
    title: 'Resolve comments',
    description: 'Marks comments as done once you\'ve made the changes in Paper. The user sees each one done in the mirror, with your note on what changed. Comments you couldn\'t do go in couldNotDo instead: they go back to the user as drafts, with your reason on them.',
    inputSchema: {
      type: 'object',
      properties: {
        ids: { type: 'array', items: { type: 'string' }, description: 'The ids of the comments you handled.' },
        notes: {
          type: 'object',
          additionalProperties: { type: 'string', maxLength: 300 },
          description: 'For each id, one short line on what you changed, with before → after where it helps, for example "Button 40 → 48px tall". Plain words, no markdown.',
        },
        couldNotDo: {
          type: 'object',
          additionalProperties: { type: 'string', maxLength: 300 },
          description: 'The ids of comments you couldn\'t do, each with one short line on why, for the user, for example "This frame has no layer named Header". Plain words, no markdown.',
        },
      },
      additionalProperties: false,
    },
  },
];

// What the agent gets for each comment: what it needs to act, nothing more.
function forAgent(comment) {
  // A prototype request: its screens, to link with link_screens.
  if (comment.kind === 'prototype') {
    return {
      id: comment.id,
      kind: 'prototype',
      comment: comment.text,
      paperFileId: comment.file,
      // Each screen's layers, when the helper could read them from Paper.
      screens: (comment.screens ?? []).map((screen) => ({ nodeId: screen.node, name: screen.name || null, ...(comment.outlines?.[screen.node] ? { layers: comment.outlines[screen.node] } : {}) })),
      sentAt: comment.sentAt ? new Date(comment.sentAt).toISOString() : null,
    };
  }
  return {
    id: comment.id,
    // An undo says what to undo. The user's words stay theirs in the mirror.
    comment: comment.undo ? `Undo: ${comment.undo.note || comment.undo.text}`.slice(0, 4000) : comment.text,
    paperFileId: comment.file,
    frame: { nodeId: comment.frame, name: comment.frameName || null },
    layer: { nodeId: comment.node, name: comment.layerName || null, text: comment.label || null, html: comment.html || null },
    // The other layers it's about, when the user picked several.
    ...(comment.layers?.length ? { otherLayers: comment.layers.map((other) => ({ nodeId: other.node, name: other.layerName || null, text: other.label || null, html: other.html || null })) } : {}),
    // Where on the layer they clicked: 0 to 1 across, 0 to 1 down.
    pointOnLayer: { x: comment.at?.[0] ?? 0, y: comment.at?.[1] ?? 0 },
    // How the mirror showed it: Paper only has the design width.
    ...(comment.seen ? { seenInMirror: {
      windowWidth: comment.seen.window,
      fitToWindow: comment.seen.fit,
      frameWidth: comment.seen.frame,
      designWidth: comment.seen.design,
      ...(comment.seen.scale < 1 ? { drawnSmallerAt: comment.seen.scale } : {}),
      layerSize: comment.seen.layer ? { width: comment.seen.layer[0], height: comment.seen.layer[1] } : null,
    } } : {}),
    number: comment.n,
    // Undo the change made for an earlier comment on this layer: its words,
    // and the note on what was changed (put back the values before each →).
    ...(comment.undo ? { undo: { comment: comment.undo.text || null, note: comment.undo.note || null } } : {}),
    sentAt: comment.sentAt ? new Date(comment.sentAt).toISOString() : null,
  };
}

// helperId: for Autopilot's, the start of the helper that started its run.
export function createMcp({ port, version, fetch = globalThis.fetch, onInitialize = () => {}, session: given = null, helperId = '' }) {
  const helper = `http://127.0.0.1:${port}`;
  // Who this is, so the mirror can show which agents are connected, and which
  // comments are this one's. Autopilot's runs as Autopilot.
  const session = typeof given === 'string' && /^[\w-]{6,64}$/.test(given) ? given : randomUUID();
  // Autopilot's run has only what it was handed, all at once: it's done when
  // they are, and never waits for more.
  const own = session === AUTOPILOT_AGENT;
  const keepGoing = own ? '' : ' Call wait_for_comments to keep going.';
  // Autopilot's asks for its comments as the run of that start of the helper:
  // a run the helper lost gets nothing of a new start's.
  const as = `agent=${session}${own ? `&helper=${encodeURIComponent(helperId)}` : ''}`;
  // The same, for what it resolves: only what it has counts.
  const who = { agent: session, ...(own ? { helper: helperId } : {}) };
  // Which send of each comment it read (id -> sentAt): what it finishes is for
  // that one, so the helper turns it down for one you changed and sent again
  // since, also after the helper restarted.
  const read = new Map();
  const reading = (comments) => { for (const comment of comments) read.set(comment.id, comment.sentAt ?? null); };
  const sendsOf = (ids) => Object.fromEntries(ids.filter((id) => read.has(id)).map((id) => [id, read.get(id)]));
  let client = null;
  const hello = () => ask('/agent/hello', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: session, client }) }).catch(() => {});
  async function ask(path, options = {}) {
    let response;
    try {
      response = await fetch(helper + path, options);
    } catch {
      throw new Error('Paper Mirror isn\'t running. Start it with: npx pmirror (or npx pmirror install to keep it running).');
    }
    if (!response.ok) throw new Error(`Paper Mirror answered ${response.status}. Update it with: npx pmirror@latest`);
    return response.json();
  }
  const text = (value) => ({ content: [{ type: 'text', text: value }] });
  const listing = (comments, intro) => ({
    ...text(`${intro}\n\n${JSON.stringify(comments.map(forAgent))}`),
    structuredContent: { comments: comments.map(forAgent) },
  });

  async function callTool(name, args = {}, signal) {
    if (name === 'wait_for_comments') {
      // The helper knows who's waiting before the wait (it may have restarted).
      await hello();
      const { comments } = await ask(`/agent/wait?timeout=${WAIT_SECONDS}&${as}`, { signal });
      reading(comments);
      if (!comments.length) return text(keepGoing ? 'No comments yet. The user may still be reviewing: call wait_for_comments again to keep waiting.' : 'No open comments: you\'re done.');
      const prototype = comments.some((comment) => comment.kind === 'prototype') ? ' A prototype request is done with link_screens instead.' : '';
      return listing(comments, `The user sent ${comments.length} comment${comments.length === 1 ? '' : 's'}. Make the changes in Paper, then call resolve_comments with the ids${keepGoing ? ', then wait_for_comments again' : ''}.${prototype}`);
    }
    if (name === 'list_comments') {
      const { comments } = await ask(`/agent/comments?${as}`, { signal });
      reading(comments);
      return comments.length ? listing(comments, `${comments.length} open comment${comments.length === 1 ? '' : 's'}.`) : text('No open comments.');
    }
    if (name === 'link_screens') {
      if (typeof args.id !== 'string' || !args.id) throw new Error('Give the id of the prototype request.');
      if (!Array.isArray(args.links)) throw new Error('Give the links: screen, layer and goesTo for each.');
      const links = [
        ...args.links.filter((link) => link && typeof link === 'object').map((link) => ({ screen: link.screen, layer: link.layer, to: link.goesTo, as: link.opensAs })),
        ...(Array.isArray(args.fields) ? args.fields : []).filter((field) => field && typeof field === 'object').map((field) => ({ screen: field.screen, layer: field.layer, input: field.kind })),
      ];
      const { linked } = await ask('/agent/links', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: args.id, links, ...who, sends: sendsOf([args.id]) }), signal,
      });
      if (linked === null || linked === undefined) return text('That isn\'t an open prototype request: the user may have cancelled it.');
      const skipped = links.length - linked;
      return text(`Saved the prototype: ${linked} layer${linked === 1 ? '' : 's'} (links and fields); the user can click through the screens now.${skipped ? ` ${skipped} left out: each needs one of the request's screens as screen, a link's goesTo is another of them (or "back"), and a field's kind is text or password.` : ''}${keepGoing}`);
    }
    if (name === 'resolve_comments') {
      // The ones it couldn't do, with their reasons (only text); they're not done.
      const asked = args.couldNotDo && typeof args.couldNotDo === 'object' && !Array.isArray(args.couldNotDo) ? args.couldNotDo : {};
      const reasons = Object.fromEntries(Object.entries(asked).filter(([, reason]) => typeof reason === 'string').slice(0, 500));
      const ids = (Array.isArray(args.ids) ? args.ids.filter((id) => typeof id === 'string') : []).filter((id) => !Object.hasOwn(reasons, id));
      if (!ids.length && !Object.keys(reasons).length) throw new Error('Give the ids of the comments you handled, or the ones you couldn\'t do in couldNotDo.');
      // Only notes for these ids, and only text.
      const given = args.notes && typeof args.notes === 'object' && !Array.isArray(args.notes) ? args.notes : {};
      const notes = Object.fromEntries(ids.filter((id) => Object.hasOwn(given, id) && typeof given[id] === 'string').map((id) => [id, given[id]]));
      const { resolved = 0, returned = 0 } = await ask('/agent/resolve', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, notes, reasons, ...who, sends: sendsOf([...ids, ...Object.keys(reasons)]) }), signal,
      });
      if (!resolved && !returned) return text('Nothing to resolve: those ids aren\'t open comments as you read them. The user may have taken them back, or changed them and sent them again.');
      const said = [
        resolved ? `Resolved ${resolved} comment${resolved === 1 ? '' : 's'}.` : '',
        returned ? `Gave ${returned} back to the user with your reason${returned === 1 ? '' : 's'}.` : '',
      ].filter(Boolean).join(' ');
      return text(`${said}${keepGoing}`);
    }
    throw new Error(`Unknown tool: ${name}`);
  }

  // One JSON-RPC message in; the reply (or nothing, for a notification).
  const running = new Map(); // request id -> AbortController
  async function handle(message) {
    const { id, method, params } = message ?? {};
    const reply = (result) => ({ jsonrpc: '2.0', id, result });
    const fail = (code, error) => ({ jsonrpc: '2.0', id, error: { code, message: error } });
    if (method === 'notifications/cancelled') { running.get(params?.requestId)?.abort(); return null; }
    if (id === undefined) return null; // other notifications
    switch (method) {
      case 'initialize':
        client = { name: String(params?.clientInfo?.name ?? 'Agent'), version: String(params?.clientInfo?.version ?? '') };
        void hello();
        onInitialize();
        return reply({
          protocolVersion: typeof params?.protocolVersion === 'string' ? params.protocolVersion : PROTOCOL,
          // Autopilot's isn't a channel: it's handed what to do.
          capabilities: own ? { tools: {} } : { tools: {}, experimental: { 'claude/channel': {} } },
          serverInfo: { name: 'pmirror', title: 'Paper Mirror', version },
          instructions: own ? AUTOPILOT_INSTRUCTIONS : INSTRUCTIONS,
        });
      case 'ping': return reply({});
      case 'tools/list': return reply({ tools: own ? TOOLS.filter((tool) => tool.name !== 'wait_for_comments') : TOOLS });
      case 'tools/call': {
        const controller = new AbortController();
        running.set(id, controller);
        try {
          return reply(await callTool(params?.name, params?.arguments, controller.signal));
        } catch (error) {
          if (!TOOLS.some((tool) => tool.name === params?.name)) return fail(-32602, error.message);
          return reply({ ...text(error.message), isError: true });
        } finally {
          running.delete(id);
        }
      }
      default: return fail(-32601, `Method not found: ${method}`);
    }
  }
  // The channel: waits for the user to press Send, without picking anything
  // up, and calls notify. If the agent isn't listening as a channel the
  // event is dropped and the comments stay for wait_for_comments. Autopilot's
  // Claude Code hears of no Sends: it works on what it was handed.
  async function watchSends(notify, signal) {
    if (own) return;
    while (!signal?.aborted) {
      try {
        await hello(); // again each time, in case the helper restarted
        const { waiting } = await ask(`/agent/next-send?timeout=${WAIT_SECONDS}&agent=${session}`, { signal });
        if (waiting) await notify(waiting);
      } catch {
        if (signal?.aborted) return;
        await new Promise((resolve) => setTimeout(resolve, 5000)); // helper not running yet
      }
    }
  }
  return { handle, callTool, watchSends };
}

export function channelEvent(count) {
  return {
    jsonrpc: '2.0',
    method: 'notifications/claude/channel',
    params: {
      content: `The user sent ${count} comment${count === 1 ? '' : 's'} from Paper Mirror. Call list_comments to get ${count === 1 ? 'it' : 'them'}, make the changes in Paper, then resolve_comments.`,
      meta: { comments: String(count) },
    },
  };
}

// An Autopilot run works for the helper that started it: that process
// (PMIRROR_HELPER) and, as a process id can be used again, that start of it
// (PMIRROR_HELPER_ID, new each time it starts). A helper that crashed or was
// killed can't stop the run any more, or take what it did, and started again
// it gives the run's comments to another taker. So the run ends when that
// process is gone, when the helper that answers is another start, or when
// none has answered for as long as a helper waits for an agent to come back.
// ask() says which start answers (it throws when none does). Calls onGone once.
export function watchHelper({ pid, id, ask, onGone, alive = running, every = 1000, patience = AGENT_GRACE }) {
  let stopped = false;
  let silentSince = null;
  const nap = () => new Promise((done) => { setTimeout(done, every).unref?.(); });
  void (async () => {
    while (!stopped) {
      await nap();
      if (stopped) return;
      let gone = !alive(pid);
      if (!gone) {
        try {
          gone = (await ask()) !== id;
          silentSince = null;
        } catch {
          silentSince ??= performance.now();
          gone = performance.now() - silentSince >= patience;
        }
      }
      if (gone && !stopped) { stopped = true; onGone(); }
    }
  })();
  return () => { stopped = true; };
}
function running(pid) {
  try { process.kill(pid, 0); return true; } catch (error) { return error.code === 'EPERM'; }
}

// Only Autopilot's own pmirror mcp ends with its helper, and it ends its
// Claude Code, the process that started it, never another: if its parent has
// changed (that Claude Code ended first), it only stops itself. Returns how to
// stop watching, or null when it doesn't watch.
export function guardAutopilot({ env = process.env, port, fetch = globalThis.fetch, parent = process.ppid, parentNow = () => process.ppid, kill = (pid, signal) => process.kill(pid, signal), exit = (code) => process.exit(code), ...options }) {
  const pid = Number(env.PMIRROR_HELPER);
  const id = env.PMIRROR_HELPER_ID;
  if (env.PMIRROR_AGENT !== AUTOPILOT_AGENT || !Number.isInteger(pid) || pid <= 0 || typeof id !== 'string' || !id) return null;
  const ask = async () => {
    const response = await fetch(`http://127.0.0.1:${port}/agent/helper`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`Answered ${response.status}`);
    return (await response.json()).helper;
  };
  return watchHelper({ ...options, pid, id, ask, onGone: () => {
    if (parent > 1 && parentNow() === parent) { try { kill(parent, 'SIGTERM'); } catch { /* It ended already. */ } }
    exit(0);
  } });
}

// Reads newline-delimited JSON-RPC on stdin, answers on stdout. Logs (none,
// normally) go to stderr, never stdout.
export function runMcp({ port, version }) {
  const stop = new AbortController();
  guardAutopilot({ port });
  let watching = false;
  const server = createMcp({ port, version, session: process.env.PMIRROR_AGENT, helperId: process.env.PMIRROR_HELPER_ID, onInitialize: () => {
    // Watching starts once the agent has said who it is.
    if (watching) return;
    watching = true;
    void server.watchSends((count) => write(channelEvent(count)), stop.signal);
  } });
  const write = (message) => process.stdout.write(JSON.stringify(message) + '\n');
  const lines = createInterface({ input: process.stdin });
  lines.on('line', (line) => {
    if (!line.trim()) return;
    let message;
    try { message = JSON.parse(line); } catch { write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); return; }
    // Requests run side by side: waiting for comments doesn't block a ping.
    const work = server.handle(message).then((answer) => { if (answer) write(answer); });
    pending.add(work);
    work.finally(() => pending.delete(work));
  });
  // The agent closed the connection: answer what's in flight, then stop.
  const pending = new Set();
  lines.on('close', () => { stop.abort(); void Promise.allSettled([...pending]).then(() => process.exit(0)); });
}
