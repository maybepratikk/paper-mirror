import { createServer, type Server } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import mime from 'mime-types';
import { viewerMessageSchema, PROTOCOL_VERSION, type HostMessage, type ServerMessage } from '@paper-mirror/protocol';
import { createSessionCredential, credentialMatches, type SessionCredential } from './session-token.js';

type Pending = { id: string; label: string; socket: WebSocket; approved: boolean };
const MAX_MESSAGE_BYTES = 1_050_000;

export class MirrorServer {
  private server: Server | null = null;
  private wss: WebSocketServer | null = null;
  private peer: Pending | null = null;
  private token: SessionCredential | null = null;
  private reconnectToken: SessionCredential | null = null;
  private attempts = new Map<string, number[]>();
  constructor(private viewerRoot: string, private onHostMessage: (message: ServerMessage) => void) {}

  async start(address: string): Promise<{ url: string; port: number }> {
    if (this.server) throw new Error('Session is already running.');
    this.token = createSessionCredential();
    this.reconnectToken = createSessionCredential();
    this.server = createServer((req, res) => this.serve(req.url ?? '/', res, address));
    this.wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES, perMessageDeflate: false });
    this.server.on('upgrade', (req, socket, head) => {
      const origin = `http://${address}:${(this.server!.address() as { port: number }).port}`;
      if (req.url !== '/signal' || req.headers.origin !== origin || this.rateLimited(req.socket.remoteAddress ?? 'unknown')) { socket.destroy(); return; }
      this.wss!.handleUpgrade(req, socket, head, (ws) => this.accept(ws));
    });
    await new Promise<void>((ok, fail) => { this.server!.once('error', fail); this.server!.listen(0, address, ok); });
    const port = (this.server.address() as { port: number }).port;
    return { port, url: `http://${address}:${port}/#${this.token.value}` };
  }

  private rateLimited(key: string): boolean {
    const now = Date.now(); const recent = (this.attempts.get(key) ?? []).filter((n) => now - n < 60_000); recent.push(now); this.attempts.set(key, recent); return recent.length > 12;
  }

  private serve(rawUrl: string, res: import('node:http').ServerResponse, address: string) {
    const path = new URL(rawUrl, `http://${address}`).pathname === '/' ? '/index.html' : new URL(rawUrl, `http://${address}`).pathname;
    const file = resolve(this.viewerRoot, `.${decodeURIComponent(path)}`);
    const safe = file.startsWith(resolve(this.viewerRoot) + sep) && existsSync(file) && statSync(file).isFile();
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' ws:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('Cache-Control', 'no-store');
    if (!safe) { res.writeHead(404).end('Not found'); return; }
    res.setHeader('Content-Type', mime.contentType(extname(file)) || 'application/octet-stream'); createReadStream(file).pipe(res);
  }

  private accept(ws: WebSocket) {
    let joined = false;
    const deadline = setTimeout(() => ws.close(1008, 'Join required'), 5_000);
    ws.on('message', (raw) => {
      let data: unknown; try { data = JSON.parse(raw.toString()); } catch { this.send(ws, { v: 1, type: 'error', code: 'invalid-message' }); return; }
      const parsed = viewerMessageSchema.safeParse(data); if (!parsed.success) { this.send(ws, { v: 1, type: 'error', code: 'invalid-message' }); return; }
      const message = parsed.data;
      if (message.type === 'join') {
        const validCredential = (this.token && credentialMatches(this.token, message.token)) || (this.reconnectToken && credentialMatches(this.reconnectToken, message.token));
        if (joined || !validCredential) { this.send(ws, { v: 1, type: 'rejected', code: 'invalid-session' }); ws.close(); return; }
        if (this.peer && this.peer.socket.readyState <= WebSocket.OPEN) { this.send(ws, { v: 1, type: 'rejected', code: 'viewer-limit' }); ws.close(); return; }
        joined = true; clearTimeout(deadline); const id = randomUUID(); this.peer = { id, label: message.label, socket: ws, approved: false };
        this.send(ws, { v: 1, type: 'pending', peerId: id }); this.onHostMessage({ v: 1, type: 'viewer-request', peerId: id, label: message.label }); return;
      }
      if (!joined || !this.peer || this.peer.socket !== ws || message.peerId !== this.peer.id) { this.send(ws, { v: 1, type: 'error', code: 'peer-mismatch' }); return; }
      if (!this.peer.approved) { this.send(ws, { v: 1, type: 'error', code: 'not-approved' }); return; }
      if (message.type === 'answer' || message.type === 'ice' || message.type === 'pong') this.onHostMessage(message as ServerMessage);
    });
    ws.on('close', () => { clearTimeout(deadline); if (this.peer?.socket === ws) { const id = this.peer.id; this.peer = null; this.onHostMessage({ v: 1, type: 'viewer-left', peerId: id }); } });
  }

  fromHost(message: HostMessage) {
    if (!this.peer || ('peerId' in message && message.peerId !== this.peer.id)) return;
    if (message.type === 'approve' && this.reconnectToken) { this.peer.approved = true; this.send(this.peer.socket, { v: 1, type: 'approved', peerId: this.peer.id, reconnectToken: this.reconnectToken.value }); return; }
    if (message.type === 'reject') { this.send(this.peer.socket, { v: 1, type: 'rejected', code: 'host-rejected' }); this.peer.socket.close(); return; }
    if (!this.peer.approved) return;
    this.send(this.peer.socket, message as ServerMessage);
  }

  private send(ws: WebSocket, message: ServerMessage) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message)); }
  async stop() {
    if (this.peer) { this.send(this.peer.socket, { v: PROTOCOL_VERSION, type: 'ended', code: 'host-stopped' }); this.peer.socket.close(); this.peer = null; }
    this.wss?.close(); await new Promise<void>((ok) => this.server?.close(() => ok()) ?? ok()); this.server = null; this.wss = null; this.token = null; this.reconnectToken = null; this.attempts.clear();
  }
}
