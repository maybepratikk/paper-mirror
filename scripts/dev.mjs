// Local stand-in for Vercel: serves web/dist and the /api functions on
// http://localhost:3000 with an in-memory store, and runs the bridge for that site.
//   npm run dev              site + bridge
//   npm run dev -- --site-only   site only (then try the real start command)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAssets } from '../bridge/assets.mjs';
import { createBridge, PORT } from '../bridge/service.mjs';
import { buildAll } from './build.mjs';
import { devBridgeOptions } from './dev-bridge.mjs';

process.env.PAPER_MIRROR_MEMORY_STORE = '1';
const SITE_PORT = 3000;
const site = `http://localhost:${SITE_PORT}`;
const routes = {
  '/api/relay': () => import('../api/relay.js'),
  '/api/start': () => import('../api/start.js'),
};
const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const rewrites = { '/': '/index.html', ...Object.fromEntries(vercel.rewrites.map(({ source, destination }) => [source, destination])) };
// The headers vercel.json gives a path (its sources here are a path, or a folder with (.*)).
const headersFor = (path) => Object.fromEntries(vercel.headers
  .filter(({ source }) => (source.endsWith('(.*)') ? path.startsWith(source.slice(0, -4)) : path === source))
  .flatMap(({ headers }) => headers.map(({ key, value }) => [key, value])));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

await buildAll({ quiet: true });

const server = createServer(async (req, res) => {
  const incoming = new URL(req.url, site);
  const url = new URL(rewrites[incoming.pathname] ?? incoming.pathname + incoming.search, site);
  if (routes[url.pathname]) {
    try {
      const handlers = await routes[url.pathname]();
      const handler = handlers[req.method];
      if (!handler) { res.writeHead(405).end(); return; }
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const request = new Request(url, {
        method: req.method,
        headers: Object.entries(req.headers).filter(([, v]) => typeof v === 'string'),
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
      });
      const response = await handler(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      console.error(error);
      res.writeHead(500, { 'Content-Type': 'text/plain' }).end('Server error');
    }
    return;
  }
  try {
    const file = fileURLToPath(new URL('../web/dist' + url.pathname, import.meta.url));
    if (!file.startsWith(fileURLToPath(new URL('../web/dist/', import.meta.url)))) throw new Error('Outside dist');
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store', ...headersFor(url.pathname) }).end(bytes);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
});
await new Promise((resolve) => server.listen(SITE_PORT, '127.0.0.1', resolve));
console.log(`Site: ${site}`);

if (!process.argv.includes('--site-only')) {
  const bridge = createBridge(devBridgeOptions({ sites: [site], assets: await loadAssets(), log: console.log }));
  await bridge.listen(PORT);
  console.log(`Bridge: http://localhost:${PORT} (for ${site})`);
} else {
  console.log(`Start the bridge the way users do:\n  curl -fsSL ${site}/start | sh`);
}
