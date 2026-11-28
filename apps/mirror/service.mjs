import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { followFrame } from './active-frame.mjs';
import { PaperClient } from './paper.mjs';
import { RefreshLoop } from './refresh-loop.mjs';
import { frameKeyHash } from './render.mjs';

export async function createMirrorService({ assetsUrl, token, interval = 10, paperFactory, localBootstrap = false } = {}) {
  if (typeof token !== 'string' || token.length < 32) throw new Error('A strong pairing token is required.');
  if (!Number.isFinite(interval) || interval < 5 || interval > 300) throw new Error('Choose an interval from 5 to 300 seconds.');
  const assets = new Map(await Promise.all([
    ['/', 'viewer.html', 'text/html; charset=utf-8'],
    ['/viewer.js', 'viewer.js', 'text/javascript; charset=utf-8'],
    ['/toolbar.js', 'toolbar.js', 'text/javascript; charset=utf-8'],
    ['/InterVariable.ttf', 'InterVariable.ttf', 'font/ttf'],
    ['/viewer.css', 'viewer.css', 'text/css; charset=utf-8'],
  ].map(async ([route, file, mime]) => [route, { mime, bytes: await readFile(new URL(file, assetsUrl)) }])));
  const expectedAuth = Buffer.from(`Bearer ${token}`);
  const loop = new RefreshLoop(update, interval * 1000);
  const paper = paperFactory ? paperFactory(loop.allowed) : new PaperClient(loop.allowed);
  let connected = false;
  let preview = { state: 'waiting' };
  let activeFrame = null;
  
  function publish(frame, identity = {}) {
    const etag = '"' + createHash('sha256').update(frame.bytes).digest('base64url') + '"';
    preview = { state: 'ready', ...identity, ...frame, etag };
  }
  
  async function update() {
    try {
      if (!loop.allowed()) return;
      if (!connected) {
        await paper.connect();
        connected = true;
      }
      const selection = await paper.selection();
      activeFrame = await followFrame(activeFrame, selection, (fileId, nodeId) => paper.node(fileId, nodeId).catch(() => null));
      if (!activeFrame) {
        preview = { state: 'select' };
        return;
      }
      const { fileId, nodeId } = activeFrame;
      if (preview.fileId !== fileId || preview.nodeId !== nodeId) {
        preview = { state: 'rendering' };
      }
      const dimensions = selection.selectedNodes.find((node) => node.id === nodeId) ?? await paper.node(fileId, nodeId);
      if (!dimensions) {
        activeFrame = null;
        preview = { state: 'select' };
        return;
      }
      const frame = await paper.render({ ...activeFrame, width: dimensions.width, height: dimensions.height, tokenHash: selection.tokenHash });
      const current = await paper.selection();
      if (current.fileId !== fileId) {
        activeFrame = null;
        preview = { state: 'select' };
        return;
      }
      if (loop.allowed()) publish(frame, activeFrame);
    } catch {
      if (!loop.allowed()) return;
      preview = { state: connected ? 'unavailable' : 'open-paper' };
      connected = false;
    }
  }
  
  const handler = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', `default-src 'none'; script-src 'self' ${frameKeyHash}; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data: https://app.paper.design/file-assets/; connect-src 'self'; frame-src 'self' about:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`);
    const address = req.socket.localAddress?.replace('::ffff:', '');
    const authority = req.headers.host;
    const expected = `${address}:${req.socket.localPort}`;
    const localAlias = address === '127.0.0.1' && authority === `localhost:${req.socket.localPort}`;
    if (authority !== expected && !localAlias) {
      res.writeHead(400).end();
      return;
    }
  if (req.url === '/local-session') {
    const remote = req.socket.remoteAddress?.replace('::ffff:', '');
    if (!localBootstrap || remote !== '127.0.0.1' || req.method !== 'GET'
      || req.headers['sec-fetch-site'] === 'cross-site'
      || (req.headers.origin && req.headers.origin !== `http://${authority}`)) {
      res.writeHead(403).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ token }));
    return;
  }
    if (req.url === '/frame' || req.url === '/control/pause' || req.url === '/control/resume') {
      const provided = Buffer.from(req.headers.authorization ?? '');
      if (provided.length !== expectedAuth.length || !timingSafeEqual(provided, expectedAuth)) {
        res.writeHead(401).end();
        return;
      }
      if (req.url !== '/frame') {
        if (req.method !== 'POST') { res.writeHead(405).end(); return; }
        if (req.url.endsWith('/pause')) loop.pause();
        else loop.resume();
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ paused: loop.paused, interval }));
        return;
      }
      if (req.method !== 'GET') { res.writeHead(405).end(); return; }
      loop.heartbeat();
      res.setHeader('X-Mirror-Paused', String(loop.paused));
      res.setHeader('X-Mirror-Interval', String(interval));
      if (preview.state !== 'ready') {
        res.writeHead(202, { 'Content-Type': 'application/json' }).end(JSON.stringify({ state: preview.state }));
        return;
      }
      if (req.headers['if-none-match'] === preview.etag) {
        res.writeHead(304, { ETag: preview.etag }).end();
        return;
      }
      res.writeHead(200, { 'Content-Type': preview.mime, ETag: preview.etag }).end(preview.bytes);
      return;
    }
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    const asset = assets.get(req.url);
    if (!asset) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': asset.mime }).end(asset.bytes);
  };

  const listeners = new Map();
  let closed = false;
  return {
    get paused() { return loop.paused; },
    pause() { loop.pause(); },
    setInterval(seconds) {
      if (!Number.isFinite(seconds) || seconds < 5 || seconds > 300) throw new Error('Invalid refresh interval.');
      loop.pause();
      interval = seconds;
      loop.interval = seconds * 1000;
    },
    async listen(host, port = 0) {
      if (closed) throw new Error('Mirror service is closed.');
      if (listeners.has(host)) return listeners.get(host).address().port;
      const listener = createServer(handler);
      await new Promise((resolve, reject) => {
        listener.once('error', reject);
        listener.listen(port, host, () => { listener.removeListener('error', reject); resolve(); });
      });
      listeners.set(host, listener);
      return listener.address().port;
    },
    async removeListener(host) {
      const listener = listeners.get(host);
      if (!listener) return;
      listeners.delete(host);
      listener.closeAllConnections();
      await new Promise((resolve) => listener.close(resolve));
    },
    async close() {
      closed = true;
      loop.pause();
      await Promise.all([...listeners.keys()].map((host) => this.removeListener(host)));
    },
  };
}
