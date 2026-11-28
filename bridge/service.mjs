import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { PaperClient } from './paper.mjs';
import { frameKeyHash, scriptHash } from './render.mjs';
import { createStore } from './store.mjs';
import { Watcher } from './watcher.mjs';

export const PORT = 47831;
const PING_MS = 15_000;

function normalizeSite(site) {
  const url = new URL(site);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('The site must be an http(s) URL.');
  return url.origin;
}

// The bridge is the only process that talks to Paper. Browsers reach it on
// 127.0.0.1 only, and only from the site(s) it was started for.
export function createBridge({ sites = [], paperFactory, store = createStore(), assets = new Map(), version = 'dev', log = () => {} } = {}) {
  const siteOrigins = sites.map(normalizeSite);
  const localOrigins = [`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`];
  const allowedOrigins = new Set([...siteOrigins, ...localOrigins]);
  const viewers = new Map(); // connection id -> response
  let watcher;
  const allowed = () => watcher?.allowed() ?? false;
  const onCall = () => store.recordCall();
  // Shader frames load /shader-runtime.js from whichever page shows them.
  const runtimeAsset = assets.get('/shader-runtime.js');
  const runtimeHash = runtimeAsset ? scriptHash(runtimeAsset.bytes.toString('utf8')) : null;
  const paperOptions = { onCall, scriptOrigins: [...allowedOrigins], runtimeHash };
  const paper = paperFactory ? paperFactory(allowed, paperOptions) : new PaperClient(allowed, paperOptions);
  let frame = null; // { etag, html }
  let server;
  let port = PORT;

  function send(res, event, data) {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  function broadcast(event, data) {
    for (const res of viewers.values()) send(res, event, data);
  }

  function setFrame(html) {
    const etag = createHash('sha256').update(html).digest('base64url').slice(0, 22);
    if (frame?.etag === etag) return false;
    frame = { etag, html };
    return true;
  }

  watcher = new Watcher({
    paper, store, log,
    mode: store.settings?.().mode,
    onStatus: (status) => broadcast('state', status),
    onFrame: ({ html }) => { if (setFrame(html)) broadcast('frame', frame); },
  });
  if (watcher.frame) setFrame(watcher.frame.html);

  function corsHeaders(origin) {
    return origin && allowedOrigins.has(origin)
      ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
      : { Vary: 'Origin' };
  }

  function csp() {
    const relays = siteOrigins.join(' ');
    return `default-src 'none'; script-src 'self' ${frameKeyHash}${runtimeHash ? ' ' + runtimeHash : ''}; style-src 'self' 'unsafe-inline' https://fonts.bunny.net; font-src 'self' https://fonts.bunny.net; `
      + `img-src 'self' data: blob: https://app.paper.design/file-assets/ https://shaders.paper.design/; connect-src 'self' ${relays}; frame-src 'self' about:; `
      + `frame-ancestors 'none'; base-uri 'none'; form-action 'none'`;
  }

  function openEvents(req, res, cors, url) {
    res.writeHead(200, {
      ...cors,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write('retry: 2000\n\n');
    const given = url.searchParams.get('c');
    const id = given && /^[\w-]{8,64}$/.test(given) && !viewers.has(given) ? given : randomUUID();
    const wasIdle = viewers.size === 0;
    viewers.set(id, res);
    send(res, 'state', watcher.status());
    if (frame) send(res, 'frame', frame);
    const ping = setInterval(() => send(res, 'ping', { at: Date.now() }), PING_MS);
    if (wasIdle) log('A preview tab is open. Watching Paper.');
    watcher.addViewer(id, url.searchParams.get('visible') !== '0');
    req.on('close', () => {
      clearInterval(ping);
      viewers.delete(id);
      watcher.removeViewer(id);
      if (viewers.size === 0) log('No preview tabs are open. Paper Mirror stopped reading from Paper.');
    });
  }

  function control(action, url) {
    switch (action) {
      case 'pause': watcher.pause(); return true;
      case 'resume': watcher.resume(); return true;
      case 'refresh': watcher.refresh(); return true;
      case 'mode': watcher.setMode(url.searchParams.get('m')); return true;
      case 'view':
        watcher.view(url.searchParams.get('c') ?? '', { visible: url.searchParams.get('visible') === '1', returned: url.searchParams.get('returned') === '1' });
        return true;
      default: return null;
    }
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
      openEvents(req, res, cors, url);
      return;
    }

    if (url.pathname.startsWith('/control/')) {
      if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      const result = control(url.pathname.slice('/control/'.length), url);
      if (result === null) { res.writeHead(404, cors).end(); return; }
      res.writeHead(result ? 200 : 409, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(watcher.status()));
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
    get paused() { return watcher.paused; },
    get watcher() { return watcher; },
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
      for (const id of [...viewers.keys()]) watcher.removeViewer(id);
      store.flush?.();
      for (const res of viewers.values()) res.end();
      viewers.clear();
      if (!server) return;
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
