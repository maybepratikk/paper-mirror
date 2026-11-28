import { renderFrame } from './render.mjs';

const endpoint = 'http://127.0.0.1:29979/mcp';

export class PaperClient {
  constructor(canRead = () => true) { this.canRead = canRead; }
  #session;
  #protocol;
  #id = 0;
  #tokens;

  async #request(method, params, notification = false) {
    if (!this.canRead()) throw new Error('Preview paused');
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
    if (this.#session) headers['Mcp-Session-Id'] = this.#session;
    if (this.#protocol) headers['MCP-Protocol-Version'] = this.#protocol;
    const response = await fetch(endpoint, {
      method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(5000),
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
    if (!payload || payload.error || payload.result?.isError) throw new Error('Paper request unavailable');
    return payload.result;
  }

  async connect() {
    this.#session = undefined;
    this.#protocol = undefined;
    this.#tokens = undefined;
    const result = await this.#request('initialize', {
      protocolVersion: '2025-03-26', capabilities: {},
      clientInfo: { name: 'Paper Mirror', version: '0.2.0' },
    });
    this.#protocol = result.protocolVersion;
    await this.#request('notifications/initialized', {}, true);
    await this.#tool('get_guide', { topic: 'paper-mcp-instructions' });
  }

  async #tool(name, args) {
    const result = await this.#request('tools/call', { name, arguments: args });
    return result.content;
  }

  async selection() {
    const [header, selection] = await this.#tool('get_selection', {});
    const { file, contentHash } = JSON.parse(header.text);
    const fileId = file?.id;
    const { selectedNodes } = JSON.parse(selection.text);
    return { fileId, selectedNodes, tokenHash: contentHash?.tokens };
  }

  async node(fileId, nodeId) {
    const [, details] = await this.#tool('get_node_info', { fileId, nodeId });
    const node = JSON.parse(details.text);
    return node.id === nodeId ? node : null;
  }

  async render(selection) {
    const { fileId, nodeId, tokenHash } = selection;
    if (!this.#tokens || this.#tokens.fileId !== fileId || this.#tokens.hash !== tokenHash) {
      const [, metadata] = await this.#tool('get_basic_info', { fileId });
      this.#tokens = { fileId, hash: tokenHash, items: JSON.parse(metadata.text).tokens?.items ?? [] };
    }
    const [, jsx] = await this.#tool('get_jsx', { fileId, nodeId, includeNodeIds: false, format: 'inline-styles' });
    const html = renderFrame(jsx?.text, selection, this.#tokens.items);
    return { bytes: Buffer.from(html), mime: 'text/html; charset=utf-8' };
  }
}
