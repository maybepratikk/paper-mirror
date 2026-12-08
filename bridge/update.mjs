// Downloads a newer helper before the restart, reporting how far along it is,
// so the toolbar can show the download filling up.
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const SHEBANG = '#!/usr/bin/env node';
const NPM_REGISTRY = 'https://registry.npmjs.org';

// Whether one x.y.z version is newer than another. Only a newer one is ever an
// update: after a release, npm still gives out the old version for a few minutes.
// A helper run from source ('dev') is never older.
export function isNewer(version, current) {
  const [a, b] = [version, current].map((text) => text.split('.').map(Number));
  const i = a.findIndex((part, index) => part !== b[index]);
  return i >= 0 && a[i] > b[i];
}

// Reads a response body, calling onProgress with 0–1 as it arrives, or null
// when the size isn't known.
export async function download(url, { onProgress = () => {}, timeout = 60_000 } = {}) {
  // identity: the byte count then matches Content-Length (no transparent gzip).
  const response = await fetch(url, { cache: 'no-store', headers: { 'Accept-Encoding': 'identity' }, signal: AbortSignal.timeout(timeout) });
  if (!response.ok || !response.body) throw new Error(`Download failed (${response.status})`);
  const total = Number(response.headers.get('content-length')) || 0;
  const chunks = [];
  let received = 0;
  onProgress(total ? 0 : null);
  for await (const chunk of response.body) {
    chunks.push(chunk);
    received += chunk.length;
    onProgress(total ? Math.min(1, received / total) : null);
  }
  return Buffer.concat(chunks);
}

function helperCode(bytes) {
  const code = bytes.toString('utf8');
  if (!code.startsWith(SHEBANG)) throw new Error('Not a Paper Mirror helper');
  return code;
}

// Vercel installs: the helper is the site's bridge.mjs.
export async function downloadSiteHelper(site, options) {
  return helperCode(await download(site + '/bridge.mjs', options));
}

// One file out of an uncompressed tar archive.
export function extractFromTar(tar, wanted) {
  for (let offset = 0; offset + 512 <= tar.length;) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) break;
    const field = (start, length) => header.subarray(start, start + length).toString('utf8').replace(/\0.*$/s, '');
    const name = [field(345, 155), field(0, 100)].filter(Boolean).join('/');
    const size = Number.parseInt(field(124, 12).trim() || '0', 8);
    const type = field(156, 1);
    const start = offset + 512;
    if (name === wanted && (type === '0' || type === '')) return tar.subarray(start, start + size);
    offset = start + Math.ceil(size / 512) * 512;
  }
  throw new Error(`${wanted} not found in the package`);
}

// npm runs: the pmirror package that the registry's answer points to (`dist`),
// checked against the hash in that answer, then its bridge.mjs. The registry
// isn't asked again, because it could name another version the second time.
export async function downloadNpmHelper(dist, options) {
  if (!dist?.tarball?.startsWith(NPM_REGISTRY + '/') || !/^sha512-/.test(dist.integrity ?? '')) throw new Error('Unexpected package details');
  const tgz = await download(dist.tarball, options);
  if (createHash('sha512').update(tgz).digest('base64') !== dist.integrity.slice('sha512-'.length)) throw new Error('The package doesn’t match its published hash');
  return helperCode(extractFromTar(gunzipSync(tgz), 'package/bridge.mjs'));
}
