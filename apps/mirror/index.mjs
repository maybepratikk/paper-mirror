import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { parseArgs } from 'node:util';
import QRCode from 'qrcode';
import { createMirrorService } from './service.mjs';

const { values } = parseArgs({ options: { host: { type: 'string' }, interval: { type: 'string', default: '10' } } });
const interval = Number(values.interval);
const addresses = Object.entries(networkInterfaces()).flatMap(([name, interfaces]) =>
  interfaces.filter(({ address, family, internal }) => family === 'IPv4' && !internal
    && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))
    .map(({ address }) => ({ name, address })));
const host = values.host ?? (addresses.length === 1 ? addresses[0].address : '127.0.0.1');
if (host !== '127.0.0.1' && !addresses.some(({ address }) => address === host)) {
  throw new Error('Choose an available private network.');
}
const token = randomBytes(32).toString('base64url');
const mirror = await createMirrorService({ assetsUrl: new URL('./', import.meta.url), token, interval });
const port = await mirror.listen(host);
const url = `http://${host}:${port}/#${token}`;
console.log(`\nPaper Mirror\nOpen this link in your browser:\n${url}\n`);
if (host !== '127.0.0.1') console.log(await QRCode.toString(url, { type: 'terminal', small: true }));
else for (const { name, address } of addresses) console.log(`For a phone on ${name}: npm start -- --host ${address}`);
console.log(`Select a frame in Paper. Press Space in the viewer to start or pause. Updates run every ${interval}s. Ctrl+C stops the server.`);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => { await mirror.close(); process.exit(0); });
}
