import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { download, downloadNpmHelper, downloadSiteHelper, extractFromTar, isNewer } from '../bridge/update.mjs';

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
    const tarball = 'https://registry.npmjs.org/pmirror/-/pmirror-9.9.9.tgz';
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      asked.push(url);
      return new Response(tgz, { headers: { 'Content-Length': String(tgz.length) } });
    });

    expect(await downloadNpmHelper({ tarball, integrity })).toBe(helper);
    // Only the file it was given: npm could name another version if asked again.
    expect(asked).toEqual([tarball]);

    await expect(downloadNpmHelper({ tarball, integrity: 'sha512-' + Buffer.alloc(64).toString('base64') })).rejects.toThrow(/published hash/);
    await expect(downloadNpmHelper({ tarball: 'https://example.com/pmirror-9.9.9.tgz', integrity })).rejects.toThrow(/Unexpected package details/);
    await expect(downloadNpmHelper(undefined)).rejects.toThrow(/Unexpected package details/);
  });

  it('counts only a higher version as newer', () => {
    for (const [version, current] of [['0.7.5', '0.7.4'], ['0.7.10', '0.7.9'], ['0.8.0', '0.7.12'], ['1.0.0', '0.99.99']]) {
      expect(isNewer(version, current), `${version} over ${current}`).toBe(true);
      expect(isNewer(current, version), `${current} over ${version}`).toBe(false);
    }
    expect(isNewer('0.7.4', '0.7.4')).toBe(false);
    expect(isNewer('0.7.4', 'dev')).toBe(false);
  });
});
