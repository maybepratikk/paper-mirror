import { createServer } from 'node:http';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import QRCode from 'qrcode';
import { PaperClient } from './paper.mjs';
import { followFrame } from './active-frame.mjs';
import { startClipboardMode } from './clipboard.mjs';

const { values } = parseArgs({ options: { host: { type: 'string' }, mode: { type: 'string', default: 'live' } } });
const { mode } = values;
if (!['live', 'clipboard'].includes(mode)) throw new Error('Choose --mode live or --mode clipboard.');
if (mode === 'clipboard' && process.platform !== 'darwin') throw new Error('Clipboard mode currently requires macOS.');
const privateAddress = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;
const addresses = Object.entries(networkInterfaces()).flatMap(([name, interfaces]) =>
  interfaces.filter(({ address, family, internal }) =>
    family === 'IPv4' && !internal && privateAddress.test(address))
    .map(({ address }) => ({ name, address })));
const host = values.host ?? (addresses.length === 1 ? addresses[0].address : '127.0.0.1');
if (host !== '127.0.0.1' && !addresses.some(({ address }) => address === host)) {
  throw new Error('Choose a private IPv4 address currently assigned to this Mac.');
}

const assets = new Map(await Promise.all([
  ['/', 'viewer.html', 'text/html; charset=utf-8'],
  ['/viewer.js', 'viewer.js', 'text/javascript; charset=utf-8'],
  ['/viewer.css', 'viewer.css', 'text/css; charset=utf-8'],
].map(async ([route, file, mime]) => [route, { mime, bytes: await readFile(new URL(file, import.meta.url)) }])));
const token = randomBytes(32).toString('base64url');
const expectedAuth = Buffer.from(`Bearer ${token}`);
const paper = mode === 'live' ? new PaperClient() : null;
let connected = false;
let preview = { state: mode === 'clipboard' ? 'clipboard' : 'waiting' };
let activeFrame = null;
let activeUntil = 0;
let timer;
let clipboardInput;

function publish(frame, identity = {}) {
  const etag = '"' + createHash('sha256').update(frame.bytes).digest('base64url') + '"';
  preview = { state: 'ready', ...identity, ...frame, etag };
}

async function update() {
  try {
    if (Date.now() >= activeUntil) {
      preview = { state: 'waiting' };
      return;
    }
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
    publish(frame, activeFrame);
  } catch {
    preview = { state: connected ? 'unavailable' : 'open-paper' };
    connected = false;
  } finally {
    timer = setTimeout(update, connected ? 900 : 1400);
  }
}

const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src data: https://app.paper.design/file-assets/; connect-src 'self'; frame-src 'self' about:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  if (req.method !== 'GET' || req.headers.host !== `${host}:${server.address().port}`) {
    res.writeHead(400).end();
    return;
  }
  if (req.url === '/frame') {
    const provided = Buffer.from(req.headers.authorization ?? '');
    if (provided.length !== expectedAuth.length || !timingSafeEqual(provided, expectedAuth)) {
      res.writeHead(401).end();
      return;
    }
    if (mode === 'live') activeUntil = Date.now() + 10_000;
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
  const asset = assets.get(req.url);
  if (!asset) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': asset.mime }).end(asset.bytes);
});

server.listen(0, host, async () => {
  const url = `http://${host}:${server.address().port}/#${token}`;
  console.log(`\nPaper Mirror\nOpen this link in your browser:\n${url}\n`);
  if (host !== '127.0.0.1') {
    console.log(await QRCode.toString(url, { type: 'terminal', small: true }));
    console.log('Use the same trusted Wi-Fi or hotspot. Anyone with this link on the network can view the preview.');
  } else if (addresses.length) {
    console.log('This session is Mac-only. For a phone, stop and rerun with a Wi-Fi or hotspot address:');
    for (const { name, address } of addresses) console.log(`  npm start -- --mode ${mode} --host ${address}  (${name})`);
  }
  if (mode === 'clipboard') {
    console.log('Clipboard mode. Select a frame in Paper, press Option+R, then press Enter here to publish it.');
    console.log('Press Ctrl+C to stop.');
    clipboardInput = startClipboardMode((html) => publish({ bytes: Buffer.from(html), mime: 'text/html; charset=utf-8' }));
  } else {
    console.log('Live mode. Select a frame in Paper. Press Ctrl+C here to stop.');
    void update();
  }
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    clearTimeout(timer);
    clipboardInput?.close();
    server.closeAllConnections();
    server.close(() => process.exit(0));
  });
}
