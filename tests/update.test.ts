import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { download, downloadNpmHelper, downloadSiteHelper, extractFromTar } from '../bridge/update.mjs';

const helper = '#!/usr/bin/env node\nconsole.log("new helper");\n' + 'x'.repeat(200_000);

// Serves `body` in small pieces, with or without a Content-Length.
async function serve(body: string, { length = true } = {}) {
  const server = createServer((req, res) => {
    res.writeHead(200, length ? { 'Content-Length': Buffer.byteLength(body) } : {});
    const bytes = Buffer.from(body);
    let offset = 0;
    const next = () => {
      if (offset >= bytes.length) { res.end(); return; }
      res.write(bytes.subarray(offset, offset + 16_384));
      offset += 16_384;
      setImmediate(next);
    };
    next();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as { port: number };
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

function npmPackage(code: string) {
  const dir = mkdtempSync(join(tmpdir(), 'pm-pack-'));
  mkdirSync(join(dir, 'package'));
  writeFileSync(join(dir, 'package', 'package.json'), '{"name":"pmirror"}');
  writeFileSync(join(dir, 'package', 'bridge.mjs'), code);
  execFileSync('tar', ['-czf', join(dir, 'pmirror.tgz'), '-C', dir, 'package']);
  return readFileSync(join(dir, 'pmirror.tgz'));
}

describe('downloading a new helper', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reports progress from 0 to 1 as the file arrives', async () => {
    const site = await serve(helper);
    const seen: (number | null)[] = [];
    try {
      const code = await downloadSiteHelper(site.url, { onProgress: (p: number | null) => seen.push(p) });
      expect(code).toBe(helper);
    } finally { site.close(); }
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1);
    expect(seen.length).toBeGreaterThan(3);
    expect(seen).toEqual([...seen].sort((a, b) => (a as number) - (b as number)));
  });

  it('reports an unknown size as null', async () => {
    const site = await serve(helper, { length: false });
    const seen: (number | null)[] = [];
    try { await download(site.url, { onProgress: (p: number | null) => seen.push(p) }); } finally { site.close(); }
    expect(new Set(seen)).toEqual(new Set([null]));
  });

  it('refuses anything that isn’t a helper', async () => {
    const site = await serve('<!doctype html><p>Not found</p>');
    try { await expect(downloadSiteHelper(site.url)).rejects.toThrow(/Not a Paper Mirror helper/); } finally { site.close(); }
  });

  it('takes bridge.mjs out of the npm package', () => {
    const tar = gunzipSync(npmPackage(helper));
    expect(extractFromTar(tar, 'package/bridge.mjs').toString()).toBe(helper);
    expect(() => extractFromTar(tar, 'package/missing.mjs')).toThrow(/not found/);
  });

  it('installs from npm only when the package matches the registry’s hash', async () => {
    const tgz = npmPackage(helper);
    const integrity = 'sha512-' + createHash('sha512').update(tgz).digest('base64');
    const registry = (published: string) => vi.stubGlobal('fetch', async (url: string) => (url.endsWith('/pmirror/latest')
      ? Response.json({ dist: { tarball: 'https://registry.npmjs.org/pmirror/-/pmirror-9.9.9.tgz', integrity: published } })
      : new Response(tgz, { headers: { 'Content-Length': String(tgz.length) } })));

    registry(integrity);
    expect(await downloadNpmHelper()).toBe(helper);

    registry('sha512-' + Buffer.alloc(64).toString('base64'));
    await expect(downloadNpmHelper()).rejects.toThrow(/published hash/);
  });
});
