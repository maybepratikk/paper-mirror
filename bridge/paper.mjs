import { createHash } from 'node:crypto';
import { renderFrameDetailed, renderScreenshot } from './render.mjs';

const endpoint = 'http://127.0.0.1:29979/mcp';
// Layers the preview can't draw are shown as Paper screenshots. Each costs a
// counted call, so there's a cap per frame and they're reused until that
// layer's JSX changes.
const MAX_LAYER_SHOTS = 4;
const SHOT_CACHE = 64;

// Paper counts tool calls against a weekly allowance (100 a week on the free
// plan, 1M on Pro). get_basic_info and get_guide are not counted, so the mirror
// uses get_basic_info to notice edits and spends counted calls only to read
// the selection (get_selection) or the frame itself (get_jsx).
export const FREE_TOOLS = new Set(['get_basic_info', 'get_guide', 'finish_working_on_nodes']);

// Paper refused the call because the weekly allowance is used up. Refused calls
// are not counted.
export class LimitError extends Error {}
// Paper answered with an error it explains (no edit access, file closed, ...).
export class PaperError extends Error {}

export class PaperClient {
  constructor(canRead = () => true, { onCall = () => {}, scriptOrigins = [], runtimeHash = null } = {}) {
    this.canRead = canRead;
    this.onCall = onCall;
    this.scriptOrigins = scriptOrigins;
    this.runtimeHash = runtimeHash;
  }
  #shots = new Map(); // key -> data URL, or { frame html } for whole frames
  #session;
  #protocol;
  #id = 0;

  async #request(method, params, notification = false) {
    if (!this.canRead()) throw new Error('Preview paused');
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
    if (this.#session) headers['Mcp-Session-Id'] = this.#session;
    if (this.#protocol) headers['MCP-Protocol-Version'] = this.#protocol;
    const response = await fetch(endpoint, {
      method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        jsonrpc: '2.0', method, params, ...(notification ? {} : { id: ++this.#id }),
      }),
    });
    if (!response.ok) throw new Error('Paper API unavailable');
    this.#session = response.headers.get('Mcp-Session-Id') ?? this.#session;
    if (notification) return;
    const body = await response.text();
    const payload = response.headers.get('content-type')?.includes('text/event-stream')
      ? body.split(/\r?\n\r?\n/).map((event) => event.split(/\r?\n/)
        .filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trimStart()).join('\n'))
        .filter(Boolean).map((data) => JSON.parse(data)).find((message) => message.id === this.#id)
      : JSON.parse(body);
    if (!payload || payload.error) throw new Error('Paper request unavailable');
    if (payload.result?.isError) {
      const text = payload.result.content?.map((item) => item.text).filter(Boolean).at(-1) ?? '';
      if (/MCP limit reached/i.test(text)) throw new LimitError(text);
      throw new PaperError(text || 'Paper request unavailable');
    }
    return payload.result;
  }

  async connect() {
    this.#session = undefined;
    this.#protocol = undefined;
    const result = await this.#request('initialize', {
      protocolVersion: '2025-03-26', capabilities: {},
      clientInfo: { name: 'Paper Mirror', version: '0.3.0' },
    });
    this.#protocol = result.protocolVersion;
    await this.#request('notifications/initialized', {}, true);
  }

  async #tool(name, args) {
    const metered = !FREE_TOOLS.has(name);
    try {
      const result = await this.#request('tools/call', { name, arguments: args });
      if (metered) {
        this.onCall(name);
        // Paper marks nodes an agent reads as "being worked on" (an outline
        // and a name tag, also shown to collaborators). The mirror only looks,
        // so clear that straight away. finish_working_on_nodes is free.
        await this.#request('tools/call', { name: 'finish_working_on_nodes', arguments: {} }).catch(() => {});
      }
      return result.content;
    } catch (error) {
      // Paper counts a call once it starts running it, even if it then fails.
      if (metered && error instanceof PaperError) this.onCall(name);
      throw error;
    }
  }

  // Free. Lists the page's frames with their sizes and child counts, the page's
  // node count, and the design tokens: enough to notice most edits.
  async basicInfo(pageId) {
    const [header, info] = await this.#tool('get_basic_info', pageId ? { pageId } : {});
    const { file, contentHash } = JSON.parse(header.text);
    const data = JSON.parse(info.text);
    return {
      fileId: file?.id,
      fileName: data.fileName ?? file?.name ?? null,
      tokenHash: contentHash?.tokens,
      pageId: data.pageId,
      pageName: data.pageName,
      nodeCount: data.nodeCount,
      artboards: (data.artboards ?? []).map(({ id, name, width, height, childCount }) => ({ id, name, width, height, childCount })),
      tokens: data.tokens?.items ?? [],
    };
  }

  // Counted (1 call).
  async selection() {
    const [header, selection] = await this.#tool('get_selection', {});
    const { file } = JSON.parse(header.text);
    const { selectedNodes } = JSON.parse(selection.text);
    return { fileId: file?.id, selectedNodes };
  }

  // Counted (1 call). Returns a JPEG of one node, as Paper draws it.
  async screenshot(nodeId, scale = 1) {
    const content = await this.#tool('get_screenshot', { nodeId, scale });
    const image = content.find((item) => item.type === 'image');
    if (!image?.data) throw new PaperError('Paper returned no screenshot');
    return { data: image.data, mimeType: image.mimeType ?? 'image/jpeg' };
  }

  #remember(key, value) {
    this.#shots.delete(key);
    this.#shots.set(key, value);
    if (this.#shots.size > SHOT_CACHE) this.#shots.delete(this.#shots.keys().next().value);
  }

  // Counted: 1 call for the JSX, plus 1 per new layer the preview can't draw.
  async render({ fileId, nodeId, width, height, tokens = [] }) {
    const [, jsx] = await this.#tool('get_jsx', { fileId, nodeId, includeNodeIds: true, format: 'inline-styles' });
    const text = jsx?.text;
    const options = { scriptOrigins: this.scriptOrigins, runtimeHash: this.runtimeHash, shots: new Map() };
    let result;
    try {
      result = renderFrameDetailed(text, { width, height }, tokens, options);
    } catch (error) {
      // The preview can't rebuild this frame at all: show Paper's screenshot.
      const key = 'frame:' + nodeId + ':' + createHash('sha256').update(String(text)).digest('base64url');
      let html = this.#shots.get(key);
      if (!html) {
        html = renderScreenshot(await this.screenshot(nodeId, width && width <= 800 ? 2 : 1), { width });
        this.#remember(key, html);
      }
      return { html, fallback: 'frame' };
    }
    if (result.missing.length) {
      for (const { nodeId: layer, key } of result.missing) {
        const cached = this.#shots.get(key);
        if (cached) { options.shots.set(key, cached); continue; }
        if (options.shots.size >= MAX_LAYER_SHOTS) continue;
        try {
          const shot = await this.screenshot(layer, 2);
          const url = `data:${shot.mimeType};base64,${shot.data}`;
          this.#remember(key, url);
          options.shots.set(key, url);
        } catch (error) {
          if (error instanceof LimitError) throw error;
          // Not on the open page, or Paper couldn't capture it: leave a gap.
        }
      }
      result = renderFrameDetailed(text, { width, height }, tokens, options);
    }
    return { html: result.html, shaders: result.shaders };
  }
}
