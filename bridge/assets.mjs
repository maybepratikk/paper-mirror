// The local viewer at http://localhost:47831 (for Safari) is the same page the
// site serves. The build embeds it into bridge.mjs; from source it is read from web/dist.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

export const LOCAL_FILES = {
  '/index.html': 'text/html; charset=utf-8',
  '/app.js': 'text/javascript; charset=utf-8',
  '/style.css': 'text/css; charset=utf-8',
  '/InterVariable.ttf': 'font/ttf',
  '/shader-runtime.js': 'text/javascript; charset=utf-8',
  '/favicon.svg': 'image/svg+xml',
  '/favicon.ico': 'image/x-icon',
  '/apple-touch-icon.png': 'image/png',
  '/site.webmanifest': 'application/manifest+json',
  '/icons/icon-192.png': 'image/png',
  '/icons/icon-512.png': 'image/png',
  '/icons/icon-maskable-192.png': 'image/png',
  '/icons/icon-maskable-512.png': 'image/png',
};

// Previews load the shaders' script from an address named after what's in it, so
// the browser can keep it for good: another version is at another address. The
// build tells the page this address and the script's hash, and the helper serves it.
export function shaderRuntimeFile(bytes) {
  const digest = createHash('sha256').update(bytes).digest();
  return { path: `/shader-runtime/${digest.toString('base64url').slice(0, 16)}.js`, integrity: `sha256-${digest.toString('base64')}` };
}

export async function loadAssets() {
  const assets = new Map();
  if (typeof PAPER_MIRROR_ASSETS === 'object') {
    for (const [path, { mime, base64 }] of Object.entries(PAPER_MIRROR_ASSETS)) {
      assets.set(path, { mime, bytes: Buffer.from(base64, 'base64') });
    }
    return assets;
  }
  for (const [path, mime] of Object.entries(LOCAL_FILES)) {
    try {
      assets.set(path, { mime, bytes: await readFile(new URL('../web/dist' + path, import.meta.url)) });
    } catch { /* Run `npm run build` to serve the local viewer from source. */ }
  }
  return assets;
}
