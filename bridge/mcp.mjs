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
// changes in Paper with Paper's own MCP, calls resolve_comments (their pins
// leave the mirror), and waits again.

import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline';

const PROTOCOL = '2025-06-18';
const WAIT_SECONDS = 240; // some agents time out long tool calls; it says to call again

const INSTRUCTIONS = `Paper Mirror shows the user's Paper Desktop design live in a browser, where they leave comments for you on parts of the design.
The loop: call wait_for_comments. When the user presses "Send to agent" (or Shift+S) in the mirror, it returns their comments. Each one has the user's words, the Paper file and frame, and the layer it's on: its Paper node id, its HTML and text, and where on the layer they clicked.
Make the changes in Paper with Paper's MCP tools (the node ids are Paper's). Then call resolve_comments with the ids you handled; their pins leave the mirror. Then call wait_for_comments again to keep going.
If wait_for_comments returns nothing yet, call it again: the user may still be reviewing.
If you receive a <channel source="pmirror"> event, the user just sent comments: call list_comments to get them, handle them, and resolve them. When events come this way you don't need to keep waiting between sends.`;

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
    name: 'resolve_comments',
    title: 'Resolve comments',
    description: 'Marks comments as done once you\'ve made the changes in Paper. They\'re removed, and their pins leave the mirror.',
    inputSchema: {
      type: 'object',
      properties: {
        ids: { type: 'array', items: { type: 'string' }, minItems: 1, description: 'The ids of the comments you handled.' },
      },
      required: ['ids'],
      additionalProperties: false,
    },
  },
];

// What the agent gets for each comment: what it needs to act, nothing more.
function forAgent(comment) {
  return {
    id: comment.id,
    comment: comment.text,
    paperFileId: comment.file,
    frame: { nodeId: comment.frame, name: comment.frameName || null },
    layer: { nodeId: comment.node, text: comment.label || null, html: comment.html || null },
    // Where on the layer they clicked: 0 to 1 across, 0 to 1 down.
    pointOnLayer: { x: comment.at?.[0] ?? 0, y: comment.at?.[1] ?? 0 },
    number: comment.n,
    sentAt: comment.sentAt ? new Date(comment.sentAt).toISOString() : null,
  };
}

export function createMcp({ port, version, fetch = globalThis.fetch, onInitialize = () => {} }) {
  const helper = `http://127.0.0.1:${port}`;
  // Who this is, so the mirror can show which agents are connected.
  const session = randomUUID();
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
    ...text(`${intro}\n\n${JSON.stringify(comments.map(forAgent), null, 2)}`),
    structuredContent: { comments: comments.map(forAgent) },
  });

  async function callTool(name, args = {}, signal) {
    if (name === 'wait_for_comments') {
      const { comments } = await ask(`/agent/wait?timeout=${WAIT_SECONDS}&agent=${session}`, { signal });
      if (!comments.length) return text('No comments yet. The user may still be reviewing: call wait_for_comments again to keep waiting.');
      return listing(comments, `The user sent ${comments.length} comment${comments.length === 1 ? '' : 's'}. Make the changes in Paper, then call resolve_comments with the ids, then wait_for_comments again.`);
    }
    if (name === 'list_comments') {
      const { comments } = await ask('/agent/comments', { signal });
      return comments.length ? listing(comments, `${comments.length} open comment${comments.length === 1 ? '' : 's'}.`) : text('No open comments.');
    }
    if (name === 'resolve_comments') {
      const ids = Array.isArray(args.ids) ? args.ids.filter((id) => typeof id === 'string') : [];
      if (!ids.length) throw new Error('Give the ids of the comments you handled.');
      const { resolved } = await ask('/agent/resolve', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }), signal,
      });
      return text(resolved ? `Resolved ${resolved} comment${resolved === 1 ? '' : 's'}; their pins are gone from the mirror. Call wait_for_comments to keep going.` : 'Nothing to resolve: those ids aren\'t open comments.');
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
          capabilities: { tools: {}, experimental: { 'claude/channel': {} } },
          serverInfo: { name: 'pmirror', title: 'Paper Mirror', version },
          instructions: INSTRUCTIONS,
        });
      case 'ping': return reply({});
      case 'tools/list': return reply({ tools: TOOLS });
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
  // event is dropped and the comments stay for wait_for_comments.
  async function watchSends(notify, signal) {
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

// Reads newline-delimited JSON-RPC on stdin, answers on stdout. Logs (none,
// normally) go to stderr, never stdout.
export function runMcp({ port, version }) {
  const stop = new AbortController();
  let watching = false;
  const server = createMcp({ port, version, onInitialize: () => {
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
