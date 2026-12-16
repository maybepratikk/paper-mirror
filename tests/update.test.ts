import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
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
  // Paths in its folder: some tars read one with a drive letter (C:\…) as
  // another computer's.
  execFileSync('tar', ['-czf', 'pmirror.tgz', 'package'], { cwd: dir });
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

describe('a helper that can’t put its update in place', () => {
  it('says so, keeps running as it is, and goes on checking', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-self-update-'));
    mkdirSync(join(dir, 'home'));
    // The helper, run from this file. Another program holds it, so it can't be
    // replaced, and it listens where it can (not on the port of a helper
    // that may be running on this computer).
    const entry = join(dir, 'bridge.mjs');
    writeFileSync(entry, [
      "import fs from 'node:fs';",
      "import net from 'node:net';",
      "import { resolve } from 'node:path';",
      "import { syncBuiltinESMExports } from 'node:module';",
      'const me = resolve(process.argv[1]);',
      'const rename = fs.renameSync;',
      "fs.renameSync = function (from, to) { if (resolve(String(to)) === me) throw Object.assign(new Error('EBUSY: resource busy or locked'), { code: 'EBUSY' }); return rename.apply(this, arguments); };",
      'syncBuiltinESMExports();',
      'const listen = net.Server.prototype.listen;',
      'net.Server.prototype.listen = function (port, ...rest) { return listen.call(this, port === 47831 ? 0 : port, ...rest); };',
      `await import(${JSON.stringify(pathToFileURL(join(import.meta.dirname, '../bridge/cli.mjs')).href)});`,
    ].join('\n'));
    const before = readFileSync(entry, 'utf8');
    // The site, with a newer helper.
    let asked = 0;
    const site = createServer((req, res) => {
      if (req.url !== '/bridge.mjs') { res.writeHead(404).end(); return; }
      asked++;
      res.end(helper);
    });
    await new Promise<void>((done) => site.listen(0, '127.0.0.1', done));
    const { port } = site.address() as { port: number };
    const paper = join(dir, 'paper.mjs');
    writeFileSync(paper, 'process.exit(1);\n');
    const home = join(dir, 'home');
    const child = spawn(process.execPath, [entry, '--background', '--no-open', '--site', `http://127.0.0.1:${port}`], {
      env: { ...process.env, HOME: home, USERPROFILE: home, PAPER_MIRROR_HOME: home, PAPER_MIRROR_UPDATE_CHECK_MS: '300', PAPER_MIRROR_PAPER_CLI: paper },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let said = '';
    child.stdout.on('data', (data) => { said += data; });
    child.stderr.on('data', (data) => { said += data; });
    try {
      // A check, the download, then checks after it.
      for (const end = Date.now() + 20_000; asked < 5 && child.exitCode === null && Date.now() < end;) await new Promise((done) => setTimeout(done, 100));
      expect(said).toContain('Couldn’t put the new helper in place (EBUSY). Keeping this one.');
      expect(said).not.toContain('Restarting to update.');
      expect(child.exitCode).toBe(null);
      expect(asked).toBeGreaterThanOrEqual(5);
      expect(readFileSync(entry, 'utf8')).toBe(before);
      expect(existsSync(entry + '.part')).toBe(false);
      // Not tried again by itself for an hour: the toolbar offers it.
      expect(said.match(/Couldn’t put the new helper in place/g)).toHaveLength(1);
      expect(JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')).updateAttempt).toBeTruthy();
    } finally {
      if (child.exitCode === null) { child.kill('SIGTERM'); await once(child, 'exit'); }
      site.close();
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});
