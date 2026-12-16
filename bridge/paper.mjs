import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { describeProblem, fit, paperProblems, readsLayers, REQUESTS } from './paper-tools.mjs';
import { renderFrameDetailed, renderScreenshot } from './render.mjs';

// Paper's documented way in: the `paper mcp` stdio relay that Paper Desktop
// installs. Older Paper versions only have the local HTTP endpoint, which Paper
// still serves while a file is open, so that's the fallback.
const endpoint = 'http://127.0.0.1:29979/mcp';
const TIMEOUT = 15_000;

export function findPaperCli({ env = process.env, home = homedir(), platform = process.platform } = {}) {
  if (env.PAPER_MIRROR_PAPER_CLI) return env.PAPER_MIRROR_PAPER_CLI;
  const candidates = platform === 'win32'
    ? [join(home, '.paper', 'bin', 'paper.exe'), env.LOCALAPPDATA && join(env.LOCALAPPDATA, 'Paper', 'bin', 'paper.exe')]
    : [join(home, '.paper', 'bin', 'paper'), '/usr/local/bin/paper', '/opt/homebrew/bin/paper'];
  return candidates.find((path) => path && existsSync(path)) ?? null;
}

// JSON-RPC over the relay's stdin and stdout, one message per line.
class StdioTransport {
  constructor(command) {
    this.command = command;
    this.pending = new Map();
    this.child = null;
  }

  start() {
    this.close();
    // PAPER_MIRROR_PAPER_CLI may name a Node.js script (a stand-in for the
    // relay): it's run with this Node.js, since Windows can't run it by itself.
    const [command, args] = /\.[cm]?js$/i.test(this.command) ? [process.execPath, [this.command, 'mcp']] : [this.command, ['mcp']];
    const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
    this.child = child;
    let buffer = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buffer += chunk;
      for (let end; (end = buffer.indexOf('\n')) >= 0;) {
        const line = buffer.slice(0, end).trim();
        buffer = buffer.slice(end + 1);
        if (!line) continue;
        let message;
        try { message = JSON.parse(line); } catch { continue; }
        const waiting = this.pending.get(message.id);
        if (waiting) { this.pending.delete(message.id); waiting.resolve(message); }
      }
    });
    const fail = () => {
      if (this.child !== child) return;
      this.child = null;
      for (const waiting of this.pending.values()) waiting.reject(new Error('Paper API unavailable'));
      this.pending.clear();
    };
    child.on('exit', fail);
    child.on('error', fail);
    child.stdin.on('error', fail);
  }

  // Hangs up, so Paper knows at once that nothing is reading any more. Killing
  // the relay can't tell it, so that's only for one that doesn't leave.
  async close() {
    const child = this.child;
    this.child = null;
    for (const waiting of this.pending.values()) waiting.reject(new Error('Paper API unavailable'));
    this.pending.clear();
    if (!child) return;
    await new Promise((resolve) => {
      const timer = setTimeout(() => child.kill(), 1000);
      const gone = () => { clearTimeout(timer); resolve(); };
      child.once('exit', gone);
      child.once('error', gone);
      child.stdin.end();
    });
  }

  send(message) {
    if (!this.child) return Promise.reject(new Error('Paper API unavailable'));
    this.child.stdin.write(JSON.stringify(message) + '\n');
    if (message.id === undefined) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(message.id);
        reject(new PaperTimeout());
      }, TIMEOUT);
      timer.unref?.();
      this.pending.set(message.id, {
        resolve: (value) => { clearTimeout(timer); resolve(value); },
        reject: (error) => { clearTimeout(timer); reject(error); },
      });
    });
  }
}
// Layers the preview can't draw are shown as Paper's pictures of them. Each costs
// a counted call, so there's a cap per frame, and they're reused until that
// layer's JSX changes. One Paper couldn't give isn't asked for again for a while.
export const MAX_LAYER_SHOTS = 4;
const SHOT_CACHE = 64;
const SHOT_RETRY = 5 * 60_000;

// Paper counts tool calls against a weekly allowance (100 a week on the free
// plan, 1M on Pro). These are not counted, so the mirror uses get_basic_info to
// notice edits and spends counted calls only to read the selection
// (get_selection) or the frame itself (get_jsx).
const FREE_TOOLS = new Set(['get_basic_info', 'finish_working_on_nodes']);

// Paper refused the call because the weekly allowance is used up. Refused calls
// are not counted.
export class LimitError extends Error {}
// Paper is running but has no design file open.
export class ClosedError extends Error {}
// Paper didn't answer a request in time. To the mirror, Paper is unavailable,
// as when the relay quits; `seconds` says how long it waited.
export class PaperTimeout extends Error {
  constructor() {
    super('Paper API unavailable');
    this.seconds = TIMEOUT / 1000;
  }
}
// Paper answered with an error it explains (no edit access, file closed, ...).
export class PaperError extends Error {}
// Paper doesn't take the request in this form any more: an update changed the tool.
export class ChangedError extends PaperError {}

// Paper's outline of a screen, made short for an agent making a prototype: a
// layer a line, one space deeper for each level, as "Name id W×H", text as
// "its words" id, an icon as icon id. Shapes (rectangles, the parts of an
// icon) are left out, and a layer with nothing in it but one text or icon
// shows it on its line: Primary 5AY-0 320×32: "Sign in".
const OUTLINE_MAX = 6000; // characters for one screen
export function shortOutline(summary) {
  const top = { kids: [] };
  const stack = [{ depth: -1, node: top }];
  for (const line of String(summary).split('\n')) {
    const found = /^(\s*)(\S+)(?: <[^>]*>)? "(.*?)" \(([\w:-]{1,80})\)(.*)$/.exec(line);
    if (!found) continue;
    const [, indent, type, name, id, rest] = found;
    const size = /^ ([\d.?]+×[\d.?]+)/.exec(rest)?.[1] ?? '';
    const words = /"[\s\S]*$/.exec(rest)?.[0] ?? `"${name}"`;
    while (stack.at(-1).depth >= indent.length) stack.pop();
    const node = { type, name, id, size, words, kids: [] };
    stack.at(-1).node.kids.push(node);
    stack.push({ depth: indent.length, node });
  }
  const shown = (node) => node.type !== 'SVGVisualElement' && node.type !== 'Rectangle';
  const inline = (node) => (node.type === 'Text' ? `${node.words} ${node.id}` : node.type === 'SVG' ? `icon ${node.id}` : null);
  const lines = [];
  const write = (node, level) => {
    const pad = ' '.repeat(level);
    const alone = inline(node);
    if (alone) { lines.push(pad + alone); return; }
    const kids = node.kids.filter(shown);
    const line = `${pad}${node.name} ${node.id} ${node.size}`.trimEnd();
    if (kids.length === 1 && inline(kids[0])) { lines.push(`${line}: ${inline(kids[0])}`); return; }
    lines.push(line);
    for (const kid of kids) write(kid, level + 1);
  };
  for (const node of top.kids.filter(shown)) write(node, 0);
  const text = lines.join('\n');
  return text.length > OUTLINE_MAX ? `${text.slice(0, OUTLINE_MAX)}\n…` : text;
}

// Every 'Type "Name" (id)' in Paper's outline of a frame, wherever in its
// answer the outline is.
export function layerNames(content) {
  const names = {};
  const read = (value) => {
    if (typeof value === 'string') {
      let parsed;
      try { parsed = JSON.parse(value); } catch { /* the outline itself */ }
      if (parsed !== undefined && typeof parsed === 'object') { read(parsed); return; }
      for (const line of value.split('\n')) {
        const found = /^\s*\S+(?: <[^>]*>)? "(.*?)" \(([\w:-]{1,80})\)/.exec(line);
        if (found && !Object.hasOwn(names, found[2])) names[found[2]] = found[1].slice(0, 200);
      }
    } else if (Array.isArray(value)) value.forEach(read);
    else if (value && typeof value === 'object') Object.values(value).forEach(read);
  };
  read(content);
  return names;
}

export class PaperClient {
  constructor(canRead = () => true, { onCall = () => {}, onProblem = () => {}, runtimeHash = null, paperCli = findPaperCli(), fonts = null } = {}) {
    this.canRead = canRead;
    this.fonts = fonts; // installed fonts the helper serves: { prepare, lookup, url, origin }
    this.onCall = onCall;
    this.onProblem = onProblem; // told once about each thing that stopped working with Paper
    this.runtimeHash = runtimeHash;
    this.#stdio = paperCli ? new StdioTransport(paperCli) : null;
  }
  layers = false; // whether Paper can export one layer as it is inside its frame
  #stdio;
  #shots = new Map(); // key -> a layer's data URL, or a whole-frame screenshot page
  #noShot = new Map(); // key -> when to ask again for a picture Paper couldn't give
  #reported = new Set();
  #schemas = null; // tool name -> what it accepts, from Paper's list of tools
  #listed = null; // that list, on its way
  #wasClosed = false;
  #session;
  #protocol;
  #id = 0;

  async #request(method, params, notification = false) {
    if (!this.canRead()) throw new Error('Preview paused');
    const message = { jsonrpc: '2.0', method, params, ...(notification ? {} : { id: ++this.#id }) };
    if (this.#stdio) {
      const payload = await this.#stdio.send(message);
      return notification ? undefined : this.#result(payload);
    }
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
    if (this.#session) headers['Mcp-Session-Id'] = this.#session;
    if (this.#protocol) headers['MCP-Protocol-Version'] = this.#protocol;
    const response = await fetch(endpoint, {
      method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(8000),
      body: JSON.stringify(message),
    });
    if (!response.ok) throw new Error('Paper API unavailable');
    this.#session = response.headers.get('Mcp-Session-Id') ?? this.#session;
    if (notification) return;
    const body = await response.text();
    const payload = response.headers.get('content-type')?.includes('text/event-stream')
      ? body.split(/\r?\n\r?\n/).map((event) => event.split(/\r?\n/)
        .filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trimStart()).join('\n'))
        .filter(Boolean).map((data) => JSON.parse(data)).find((reply) => reply.id === message.id)
      : JSON.parse(body);
    return this.#result(payload);
  }

  #result(payload) {
    if (!payload || payload.error) throw new Error('Paper request unavailable');
    if (payload.result?.isError) {
      const text = payload.result.content?.map((item) => item.text).filter(Boolean).at(-1) ?? '';
      // First, because Paper adds the tool's whole schema to it. The page shows
      // the message, the log the detail.
      if (/^(Invalid arguments for tool|Unknown tool)/i.test(text)) {
        throw Object.assign(new ChangedError('Paper was updated and Paper Mirror can’t read this frame yet. It needs an update too.'), { detail: text.split('\n\nInput schema')[0].replace(/\s+/g, ' ').slice(0, 300) });
      }
      if (/MCP limit reached/i.test(text)) throw new LimitError(text);
      // No file open, or Paper Desktop quit (the paper mcp relay still answers).
      if (/Open a Paper file|Paper Desktop isn.t running|not running/i.test(text)) throw new ClosedError(text);
      throw new PaperError(text || 'Paper request unavailable');
    }
    return payload.result;
  }

  // Ends the connection, which also takes the mirror's robot out of Paper.
  // Not in the middle of a read: Paper would then show it for 40 more seconds.
  // connect() starts a new one.
  async close() { await this.#stdio?.close(); }

  async connect() {
    this.#stdio?.start();
    this.#session = undefined;
    this.#protocol = undefined;
    const result = await this.#request('initialize', {
      protocolVersion: '2025-03-26', capabilities: {},
      clientInfo: { name: 'Paper Mirror', version: typeof PAPER_MIRROR_VERSION === 'string' ? PAPER_MIRROR_VERSION : 'dev' },
    });
    this.#protocol = result.protocolVersion;
    await this.#request('notifications/initialized', {}, true);
    this.#noShot.clear();
    this.#watchTools();
  }

  // Free. Paper's tools and what each accepts, or null if it doesn't say.
  async tools() {
    const tools = [];
    for (let cursor, page = 0; page < 10 && (page === 0 || cursor); page++) {
      const result = await this.#request('tools/list', cursor ? { cursor } : {});
      if (!Array.isArray(result?.tools)) return null;
      tools.push(...result.tools);
      cursor = result.nextCursor;
    }
    return tools;
  }

  // What changed in Paper that the mirror's requests don't fit, or null if Paper
  // didn't say. Nothing waits for it: each request still goes out as it is.
  async checkTools() {
    const tools = await this.tools();
    if (tools) {
      this.layers = readsLayers(tools);
      this.#schemas = new Map(tools.map((tool) => [tool.name, tool.inputSchema]));
    }
    return tools && paperProblems(tools);
  }

  #watchTools() {
    this.#listed = this.checkTools();
    this.#listed.then((problems) => {
      for (const problem of problems ?? []) this.#report(describeProblem(problem));
    }).catch(() => {});
  }

  // Once per kind of problem, whichever layer or file it's about.
  #report(text) {
    const kind = text.replace(/"[^"]*"/g, '');
    if (this.#reported.has(kind)) return;
    this.#reported.add(kind);
    this.onProblem(text);
  }

  async #tool(request, values = {}, again = false) {
    const { tool: name = request, args } = REQUESTS[request];
    const metered = !FREE_TOOLS.has(name);
    // Only the settings this Paper takes: it refuses the rest. Its list is free
    // and comes once per connection, so the first request waits for it.
    if (!this.#schemas) await this.#listed?.catch(() => {});
    const sent = fit(args(values), this.#schemas?.get(name));
    try {
      const { content } = await this.#request('tools/call', { name, arguments: sent });
      // Back after being closed: Paper may have updated itself meanwhile.
      if (this.#wasClosed) { this.#wasClosed = false; this.#watchTools(); }
      if (metered) this.onCall(name);
      return content;
    } catch (error) {
      if (error instanceof ClosedError) this.#wasClosed = true;
      // Paper may have updated itself since it listed its tools: list them again,
      // and if that changes what the request sends, send it once more.
      if (error instanceof ChangedError && !again) {
        await this.checkTools().catch(() => {});
        if (JSON.stringify(fit(args(values), this.#schemas?.get(name))) !== JSON.stringify(sent)) return this.#tool(request, values, true);
      }
      if (error instanceof ChangedError) this.#report(`Paper refused ${name}: ${error.detail}`);
      // Paper counts a call once it starts running it, even if it then fails.
      else if (metered && error instanceof PaperError) this.onCall(name);
      throw error;
    }
  }

  // Free. Takes the mirror's "agent is working" dots off a frame it has left, or
  // off all of them. Other agents' stay.
  async release(fileId, nodeId) { await this.#tool('finish_working_on_nodes', { fileId, nodeId }); }

  // Free. Lists the page's frames with their sizes and child counts, the page's
  // node count, and the design tokens: enough to notice most edits.
  async basicInfo(pageId) {
    const [header, info] = await this.#tool('get_basic_info', { pageId });
    const { file, contentHash } = JSON.parse(header.text);
    const data = JSON.parse(info.text);
    return {
      fileId: file?.id,
      tokenHash: contentHash?.tokens,
      pageId: data.pageId,
      nodeCount: data.nodeCount,
      artboards: (data.artboards ?? []).map(({ id, name, width, height, childCount }) => ({ id, name, width, height, childCount })),
      tokens: data.tokens?.items ?? [],
    };
  }

  // Counted (1 call).
  async selection() {
    const [header, selection] = await this.#tool('get_selection');
    const { file } = JSON.parse(header.text);
    const { selectedNodes } = JSON.parse(selection.text);
    return { fileId: file?.id, selectedNodes };
  }

  // Counted (1 call). The Paper names of a frame's layers, ten levels deep:
  // { id: name }. Paper writes them as an indented outline, a layer a line:
  // Frame "Card" (1AB-0) 320×200
  async names(fileId, nodeId) {
    const content = await this.#tool('get_tree_summary', { fileId, nodeId });
    return layerNames(content);
  }

  // Counted (1 call for every 10 screens). Each screen's layers, made short, for
  // an agent making a prototype: { id: outline }. Ten at a time, as Paper
  // stops at 1,000 layers a call.
  async outlines(fileId, nodeIds) {
    const found = {};
    for (let at = 0; at < nodeIds.length; at += 10) {
      const content = await this.#tool('outline', { fileId, nodeIds: nodeIds.slice(at, at + 10) });
      for (const item of content) {
        let body;
        try { body = JSON.parse(item.text); } catch { continue; }
        for (const { nodeId, summary } of Array.isArray(body?.summaries) ? body.summaries : []) {
          if (typeof nodeId === 'string' && typeof summary === 'string') found[nodeId] = shortOutline(summary);
        }
      }
    }
    return found;
  }

  // Counted (1 call). Returns a JPEG of one node, as Paper draws it.
  async screenshot(fileId, nodeId, scale = 1) {
    const content = await this.#tool('get_screenshot', { fileId, nodeId, scale });
    const image = content.find((item) => item.type === 'image');
    if (!image?.data) throw new PaperError('Paper returned no screenshot');
    return { data: image.data, mimeType: image.mimeType ?? 'image/jpeg' };
  }

  #remember(key, value) {
    this.#shots.delete(key);
    this.#shots.set(key, value);
    if (this.#shots.size > SHOT_CACHE) this.#shots.delete(this.#shots.keys().next().value);
  }

  // Asks again for pictures Paper couldn't give (the viewer pressed R).
  retryPictures() { this.#noShot.clear(); }

  // Counted (1 call). The code of one layer, written as inside its frame.
  async layer(fileId, nodeId) {
    try {
      const [, jsx] = await this.#tool('layer', { fileId, nodeId });
      return jsx?.text ?? '';
    } catch (error) {
      if (error instanceof ChangedError) this.layers = false;
      throw error;
    }
  }

  // Counted: 1 call for the JSX, plus what draw() needs. Also returns the
  // frame's code, to draw it again with an edited layer.
  async render({ fileId, nodeId, ...frame }) {
    const [, jsx] = await this.#tool('get_jsx', { fileId, nodeId });
    return this.draw(jsx?.text, { fileId, nodeId, ...frame });
  }

  // The preview of a frame's code. Counted: 1 call per new layer it can't draw.
  async draw(text, { fileId, nodeId, width, height, tokens = [], nested = false }) {
    await this.fonts?.prepare().catch(() => {});
    const options = { runtimeHash: this.runtimeHash, shots: new Map(), localFonts: this.fonts, nested };
    let result;
    try {
      result = renderFrameDetailed(text, { width, height }, tokens, options);
    } catch {
      // The preview can't rebuild this frame at all: show Paper's screenshot.
      const key = 'frame:' + nodeId + ':' + createHash('sha256').update(String(text)).digest('base64url');
      let html = this.#shots.get(key);
      if (!html) {
        html = renderScreenshot(await this.screenshot(fileId, nodeId, width && width <= 800 ? 2 : 1), { ...options, width });
        this.#remember(key, html);
      }
      return { html, code: null, fallback: 'frame' };
    }
    if (result.missing.length) {
      for (const { nodeId: layer, key } of result.missing.slice(0, MAX_LAYER_SHOTS)) {
        let url = this.#shots.get(key);
        if (!url && !(this.#noShot.get(key) > Date.now())) {
          try {
            const shot = await this.screenshot(fileId, layer, 2);
            url = `data:${shot.mimeType};base64,${shot.data}`;
            this.#remember(key, url);
            this.#noShot.delete(key);
          } catch (error) {
            if (error instanceof LimitError || error instanceof ClosedError || !this.canRead()) throw error;
            // Not on the open page, or Paper couldn't capture it: the layer
            // keeps its place and shows what the preview can draw of it.
            this.#noShot.set(key, Date.now() + SHOT_RETRY);
            if (!(error instanceof ChangedError)) this.#report(`Paper gave no picture of a layer the preview can’t draw: ${error.message.slice(0, 300)}`);
          }
        }
        if (url) options.shots.set(key, url);
      }
      result = renderFrameDetailed(text, { width, height }, tokens, options);
    }
    return { html: result.html, code: text };
  }
}
