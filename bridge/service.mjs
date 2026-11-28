import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { followFrame } from './active-frame.mjs';
import { PaperClient } from './paper.mjs';
import { RefreshLoop } from './refresh-loop.mjs';
import { frameKeyHash } from './render.mjs';

export const PORT = 47831;
const PING_MS = 15_000;

function normalizeSite(site) {
  const url = new URL(site);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('The site must be an http(s) URL.');
  return url.origin;
}

// The bridge is the only process that talks to Paper. Browsers reach it on
// 127.0.0.1 only, and only from the site(s) it was started for.
export function createBridge({ sites = [], interval = 10, paperFactory, assets = new Map(), version = 'dev', log = () => {} } = {}) {
  if (!Number.isFinite(interval) || interval < 2 || interval > 300) throw new Error('Choose an interval from 2 to 300 seconds.');
  const siteOrigins = sites.map(normalizeSite);
  const localOrigins = [`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`];
  const allowedOrigins = new Set([...siteOrigins, ...localOrigins]);
  const viewers = new Set();
  const loop = new RefreshLoop(update, interval * 1000);
  const paper = paperFactory ? paperFactory(loop.allowed) : new PaperClient(loop.allowed);
  let connected = false;
  let preview = { state: 'waiting' };
  let activeFrame = null;
  let server;
  let port = PORT;

  const status = () => ({ state: preview.state, paused: loop.paused, interval });

  function send(res, event, data) {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  function broadcast(event, data) {
    for (const res of viewers) send(res, event, data);
  }

  function setState(state) {
    if (preview.state === state) return;
    preview = { state };
    broadcast('state', status());
  }

  function publish(html) {
    const etag = createHash('sha256').update(html).digest('base64url').slice(0, 22);
    const changed = preview.etag !== etag;
    const stateChanged = preview.state !== 'ready';
    preview = { state: 'ready', html, etag, fileId: activeFrame.fileId, nodeId: activeFrame.nodeId };
    if (stateChanged) broadcast('state', status());
    if (changed) broadcast('frame', { etag, html });
  }

  async function refresh() {
    if (!connected) {
      await paper.connect();
      connected = true;
    }
    const selection = await paper.selection();
    activeFrame = await followFrame(activeFrame, selection, (fileId, nodeId) => paper.node(fileId, nodeId).catch(() => null));
    if (!activeFrame) { setState('select'); return; }
    const { fileId, nodeId } = activeFrame;
    if (preview.fileId !== fileId || preview.nodeId !== nodeId) setState('rendering');
    const dimensions = selection.selectedNodes.find((node) => node.id === nodeId) ?? await paper.node(fileId, nodeId);
    if (!dimensions) { activeFrame = null; setState('select'); return; }
    const { html } = await paper.render({ fileId, nodeId, width: dimensions.width, height: dimensions.height, tokenHash: selection.tokenHash });
    const current = await paper.selection();
    if (current.fileId !== fileId) { activeFrame = null; setState('select'); return; }
    if (loop.allowed()) publish(html);
  }

  async function update() {
    try {
      await refresh();
    } catch {
      if (!loop.allowed()) return;
      if (connected) {
        // Paper may have restarted or dropped the MCP session. Reconnect once.
        connected = false;
        try { await refresh(); return; } catch { if (!loop.allowed()) return; }
      }
      connected = false;
      setState(preview.state === 'waiting' || preview.state === 'open-paper' ? 'open-paper' : 'unavailable');
    }
  }

  function corsHeaders(origin) {
    return origin && allowedOrigins.has(origin)
      ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
      : { Vary: 'Origin' };
  }

  function csp() {
    const relays = siteOrigins.join(' ');
    return `default-src 'none'; script-src 'self' ${frameKeyHash}; style-src 'self' 'unsafe-inline'; font-src 'self'; `
      + `img-src 'self' data: https://app.paper.design/file-assets/; connect-src 'self' ${relays}; frame-src 'self' about:; `
      + `frame-ancestors 'none'; base-uri 'none'; form-action 'none'`;
  }

  function openEvents(req, res, cors) {
    res.writeHead(200, {
      ...cors,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write('retry: 2000\n\n');
    const wasIdle = viewers.size === 0;
    viewers.add(res);
    send(res, 'state', status());
    if (preview.state === 'ready') send(res, 'frame', { etag: preview.etag, html: preview.html });
    const ping = setInterval(() => send(res, 'ping', { at: Date.now() }), PING_MS);
    if (wasIdle) {
      log('A preview tab is open. Reading your selection from Paper.');
      loop.setActive(true);
    }
    req.on('close', () => {
      clearInterval(ping);
      viewers.delete(res);
      if (viewers.size === 0) {
        loop.setActive(false);
        // Opening the link again starts a fresh live session.
        if (loop.paused) loop.resume();
        log('No preview tabs are open. Paper Mirror stopped reading from Paper.');
      }
    });
  }

  function handler(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    // Reject DNS rebinding: the Host must be this machine's loopback address.
    const host = req.headers.host;
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) { res.writeHead(400).end(); return; }

    const url = new URL(req.url ?? '/', `http://${host}`);
    const origin = req.headers.origin;
    const cors = corsHeaders(origin);

    if (req.method === 'OPTIONS') {
      const allowed = url.pathname === '/status' || (origin && allowedOrigins.has(origin));
      res.writeHead(allowed ? 204 : 403, {
        ...(url.pathname === '/status' ? { 'Access-Control-Allow-Origin': '*' } : cors),
        'Access-Control-Allow-Methods': 'GET, POST',
        'Access-Control-Allow-Private-Network': 'true',
        'Access-Control-Max-Age': '600',
      }).end();
      return;
    }

    // Any page can ask whether a bridge is running, so the setup page can tell
    // "not running" apart from "running for another site". It learns nothing else.
    if (url.pathname === '/status' && req.method === 'GET') {
      const body = { app: 'paper-mirror', version, allowed: !origin || allowedOrigins.has(origin) };
      if (!origin) Object.assign(body, { sites: siteOrigins, viewers: viewers.size });
      else if (allowedOrigins.has(origin)) body.site = siteOrigins[0] ?? null;
      res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }).end(JSON.stringify(body));
      return;
    }

    // Everything else is only for the allowed site(s). Requests without an Origin
    // header must not come from another site (for example an <img> or <script> tag).
    const fetchSite = req.headers['sec-fetch-site'];
    if (origin ? !allowedOrigins.has(origin) : fetchSite === 'cross-site' || fetchSite === 'same-site') {
      res.writeHead(403, cors).end();
      return;
    }

    if (url.pathname === '/events') {
      if (req.method !== 'GET') { res.writeHead(405, cors).end(); return; }
      openEvents(req, res, cors);
      return;
    }

    if (url.pathname === '/control/pause' || url.pathname === '/control/resume') {
      if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      if (url.pathname.endsWith('/pause')) loop.pause();
      else loop.resume();
      broadcast('state', status());
      res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(status()));
      return;
    }

    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    const asset = assets.get(url.pathname === '/' ? '/index.html' : url.pathname);
    if (!asset) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found'); return; }
    const headers = { 'Content-Type': asset.mime };
    if (asset.mime.startsWith('text/html')) headers['Content-Security-Policy'] = csp();
    res.writeHead(200, headers).end(asset.bytes);
  }

  return {
    get paused() { return loop.paused; },
    get viewers() { return viewers.size; },
    get port() { return port; },
    async listen(listenPort = PORT) {
      server = createServer(handler);
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(listenPort, '127.0.0.1', () => { server.removeListener('error', reject); resolve(); });
      });
      port = server.address().port;
      return port;
    },
    async close() {
      loop.setActive(false);
      for (const res of viewers) res.end();
      viewers.clear();
      if (!server) return;
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
