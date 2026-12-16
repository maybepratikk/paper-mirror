import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { shaderRuntimeFile } from '../bridge/assets.mjs';
import { frameKeyHash, pageCsp, renderFrame, scriptHash } from '../bridge/render.mjs';
import { hasBrowser, openBrowser } from './browser';

// Chrome keeps what a page loads per site, and keeps nothing for a page without
// an origin, like a preview (a sandboxed srcdoc). So the page fetches the
// shaders' script, and the previews get it from the page. This checks that in
// a real Chrome, as it is by default, with a page like the mirror's: its rules
// (CSP), its sandboxed preview, and the page's side of web/src/frame-runtime.js.
const code = "window.mirrorShaders = true; parent.postMessage('shaders-ran', '*');";
const bytes = Buffer.from(code);
const runtime = shaderRuntimeFile(bytes);
const runtimeHash = scriptHash(code);
const frameOf = (jsx: string) => renderFrame(jsx, { width: 390, height: 300 }, [], { runtimeHash });
const shader = frameOf(`import { MeshGradient } from '@paper-design/shaders-react';\n<div id="1-0"><p id="3-0">a</p><MeshGradient id="2-0" colors={['#ff0000']} style={{ width: 10, height: 10 }} /></div>`);
const plain = frameOf('<div id="1-0"><p id="3-0">a</p></div>');

describe.skipIf(!hasBrowser)('the shaders’ script in a real Chrome', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  let server: ReturnType<typeof createServer>;
  let base: string;
  const hits: { origin?: string, dest?: string, site?: string }[] = []; // asks for the script

  beforeAll(async () => {
    const page = await build({
      stdin: {
        contents: `import { giveShaders, withRuntime } from ${JSON.stringify(fileURLToPath(new URL('../web/src/frame-runtime.js', import.meta.url)))};
          const frame = document.querySelector('#design');
          window.heard = [];
          addEventListener('message', (event) => {
            if (event.source !== frame.contentWindow) return;
            if (event.data === 'mirror-need-shaders') giveShaders(event.source); else window.heard.push(event.data);
          });
          window.show = async (html) => { window.heard = []; frame.srcdoc = await withRuntime(html); };
          window.edit = (html, seq) => frame.contentWindow.postMessage({ mirrorUpdate: { seq, page: html } }, '*');`,
        resolveDir: fileURLToPath(new URL('.', import.meta.url)),
      },
      bundle: true, write: false, format: 'esm',
      define: { PAPER_MIRROR_SHADERS: JSON.stringify({ ...runtime, frames: frameKeyHash }) },
    });
    const files: Record<string, [string, string | Buffer, Record<string, string>?]> = {
      '/': ['text/html; charset=utf-8', '<!doctype html><meta charset="utf-8"><iframe id="design" sandbox="allow-scripts"></iframe><script type="module" src="/page.js"></script>',
        { 'Content-Security-Policy': pageCsp({ runtimeHash, connectSrc: "'self'" }) }],
      '/page.js': ['text/javascript; charset=utf-8', page.outputFiles[0].text],
      [runtime.path]: ['text/javascript; charset=utf-8', bytes, { 'Cache-Control': 'public, max-age=31536000, immutable' }],
    };
    server = createServer((req, res) => {
      const file = files[req.url ?? ''];
      if (!file) { res.writeHead(404).end(); return; }
      if (req.url === runtime.path) hits.push({ origin: req.headers.origin, dest: req.headers['sec-fetch-dest'] as string, site: req.headers['sec-fetch-site'] as string });
      res.writeHead(200, { 'Content-Type': file[0], 'Cache-Control': 'no-store', ...file[2] }).end(file[1]);
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    base = `http://127.0.0.1:${(server.address() as any).port}`;
    browser = await openBrowser();
  }, 30_000);
  afterAll(async () => {
    await browser?.close();
    server?.close();
  });

  // What the preview said, once it has said all of these.
  async function heard(...wanted: unknown[]) {
    const key = JSON.stringify;
    for (let tries = 0; tries < 100; tries++) {
      const said: unknown[] = await browser.run(() => (window as any).heard);
      if (wanted.every((one) => said.some((message) => key(message) === key(one)))) return said;
      await new Promise((done) => setTimeout(done, 30));
    }
    throw new Error(`The preview didn't say ${key(wanted)}`);
  }

  it('is downloaded once, by the page, never by a preview, and kept when the page opens again', async () => {
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), shader);
    const said = await heard('shaders-ran', 'mirror-ready');
    // Its shaders run before it says it's ready, so it's shown with them.
    expect(said.indexOf('shaders-ran')).toBeLessThan(said.indexOf('mirror-ready'));
    expect(hits).toEqual([{ origin: undefined, dest: 'empty', site: 'same-origin' }]);
    // A new preview for each edit, as the phone page has: the page has it.
    for (let n = 0; n < 3; n++) {
      await browser.run((html: string) => (window as any).show(html), shader);
      await heard('shaders-ran', 'mirror-ready');
    }
    // The page opens again: the browser kept it.
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), shader);
    await heard('shaders-ran', 'mirror-ready');
    expect(hits).toHaveLength(1);
    expect(browser.errors).toEqual([]);
  }, 30_000);

  it('gives a preview on screen its first shader with an edit, without loading anything', async () => {
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), plain);
    await heard('mirror-ready');
    await browser.run((html: string) => (window as any).edit(html, 1), shader);
    await heard('shaders-ran', { mirrorUpdated: 1 });
    expect(hits).toHaveLength(1);
    expect(browser.errors).toEqual([]);
  }, 30_000);
});

describe.skipIf(!hasBrowser)('the shaders’ script when its download fails, in a real Chrome', () => {
  const code = "window.mirrorShaders = true; parent.postMessage('shaders-ran', '*'); /* another copy */";
  const runtime = shaderRuntimeFile(Buffer.from(code));
  const frameOf = (color: string) => renderFrame(`import { MeshGradient } from '@paper-design/shaders-react';\n<div id="1-0"><p id="3-0">a</p><MeshGradient id="2-0" colors={['${color}']} style={{ width: 10, height: 10 }} /></div>`,
    { width: 390, height: 300 }, [], { runtimeHash: scriptHash(code) });
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  let server: ReturnType<typeof createServer>;
  let base: string;
  let mode: 'works' | 'stalls' | 'missing' | 'slow' = 'works';
  let hits = 0;

  beforeAll(async () => {
    // Like the phone page, it shows each new version in the same preview.
    const page = await build({
      stdin: {
        contents: `import * as runtime from ${JSON.stringify(fileURLToPath(new URL('../web/src/frame-runtime.js', import.meta.url)))};
          const frame = document.querySelector('#design');
          window.heard = [];
          window.asks = [];
          addEventListener('message', (event) => {
            if (event.source !== frame.contentWindow) return;
            if (event.data === 'mirror-need-shaders') { window.asks.push(event.data); runtime.giveShaders(event.source); }
            else if (event.data === 'mirror-no-shaders') { window.asks.push(event.data); runtime.dropAsk?.(event.source); }
            else window.heard.push({ said: event.data, at: performance.now() });
          });
          window.show = async (html) => {
            window.heard = [];
            const page = await runtime.withRuntime(html);
            runtime.dropAsk?.(frame.contentWindow);
            frame.srcdoc = page;
          };
          window.edit = (html, seq) => { window.sent = performance.now(); frame.contentWindow.postMessage({ mirrorUpdate: { seq, page: html } }, '*'); };`,
        resolveDir: fileURLToPath(new URL('.', import.meta.url)),
      },
      bundle: true, write: false, format: 'esm',
      define: { PAPER_MIRROR_SHADERS: JSON.stringify({ ...runtime, frames: frameKeyHash }) },
    });
    const csp = pageCsp({ runtimeHash: scriptHash(code), connectSrc: "'self'" });
    server = createServer((req, res) => {
      if (req.url === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': csp }).end('<!doctype html><meta charset="utf-8"><iframe id="design" sandbox="allow-scripts"></iframe><script type="module" src="/page.js"></script>'); return; }
      if (req.url === '/page.js') { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' }).end(page.outputFiles[0].text); return; }
      if (req.url !== runtime.path) { res.writeHead(404).end(); return; }
      hits++;
      if (mode === 'missing') { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Content-Length': String(Buffer.byteLength(code)), 'Cache-Control': 'no-store' });
      // A download that starts, and stops partway; or one that takes half a second.
      if (mode === 'stalls') res.write(code.slice(0, 10));
      else if (mode === 'slow') setTimeout(() => res.end(code), 500);
      else res.end(code);
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    base = `http://127.0.0.1:${(server.address() as any).port}`;
    browser = await openBrowser();
  }, 30_000);
  afterAll(async () => {
    await browser?.close();
    server?.closeAllConnections();
    server?.close();
  });

  // What the preview said, once it has said all of these, within `time`.
  async function heard(time: number, ...wanted: unknown[]) {
    const key = JSON.stringify;
    for (const until = Date.now() + time; Date.now() < until;) {
      const said: unknown[] = (await browser.run(() => (window as any).heard)).map(({ said }: { said: unknown }) => said);
      if (wanted.every((one) => said.some((message) => key(message) === key(one)))) return said;
      await new Promise((done) => setTimeout(done, 50));
    }
    throw new Error(`The preview didn't say ${key(wanted)} in ${time} ms`);
  }
  // How long the preview took to show an edit, from when the page sent it.
  async function edit(html: string, seq: number) {
    await browser.run((page: string, n: number) => (window as any).edit(page, n), html, seq);
    await heard(2500, { mirrorUpdated: seq });
    return browser.run((n: number) => (window as any).heard.find(({ said }: any) => said?.mirrorUpdated === n).at - (window as any).sent, seq);
  }
  const plainFrame = renderFrame('<div id="1-0"><p id="3-0">a</p></div>', { width: 390, height: 300 }, [], { runtimeHash: scriptHash(code) });
  const asks = () => browser.run(() => (window as any).asks);

  it('shows the frame and its edits at once while the download is stuck, with its shaders’ base colours', async () => {
    mode = 'stalls';
    hits = 0;
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    await heard(2500, 'mirror-ready');
    await browser.run((html: string) => (window as any).edit(html, 1), frameOf('#00ff00'));
    const said = await heard(2500, { mirrorUpdated: 1 });
    expect(said).not.toContain('shaders-ran');
    expect(said).not.toContainEqual({ mirrorFailed: 1 });
    expect(hits).toBe(1);
  }, 30_000);

  it('while the download is stuck, a preview that asks again shows its frame at once', async () => {
    mode = 'stalls';
    hits = 0;
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    await heard(2500, 'mirror-ready');
    await edit(plainFrame, 1);
    // Back on a frame with shaders: it asks again, and doesn't wait for the stuck download.
    expect(await edit(frameOf('#00ff00'), 2)).toBeLessThan(300);
    expect(await edit(plainFrame, 3)).toBeLessThan(300);
    expect(await edit(frameOf('#0000ff'), 4)).toBeLessThan(300);
    expect([hits, await asks()]).toEqual([1, ['mirror-need-shaders', 'mirror-no-shaders', 'mirror-need-shaders', 'mirror-no-shaders', 'mirror-need-shaders']]);
  }, 30_000);

  it('the first to ask waits for a download that’s slow but works, and shows its frame with its shaders', async () => {
    mode = 'slow';
    hits = 0;
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    const said = await heard(2500, 'mirror-ready', 'shaders-ran');
    expect(said.indexOf('shaders-ran')).toBeLessThan(said.indexOf('mirror-ready'));
    expect(hits).toBe(1);
  }, 30_000);

  it('runs the shaders by itself once a download that failed works, without loading the preview again', async () => {
    mode = 'missing';
    hits = 0;
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    await heard(2500, 'mirror-ready');
    expect(hits).toBe(1);
    mode = 'works';
    const said = await heard(8000, 'shaders-ran');
    expect(hits).toBe(2);
    expect(said.filter((message) => message === 'mirror-ready')).toHaveLength(1);
  }, 30_000);

  it('shows every edit at once while the download fails: only the ask waits, until the page says it hasn’t got it', async () => {
    mode = 'missing';
    hits = 0;
    await browser.open(`${base}/`);
    const opened = Date.now();
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    await heard(2500, 'mirror-ready');
    expect(Date.now() - opened).toBeLessThan(800);
    for (const [seq, color] of [[1, '#00ff00'], [2, '#0000ff'], [3, '#ff00ff']] as const) expect(await edit(frameOf(color), seq)).toBeLessThan(300);
    expect([hits, await asks()]).toEqual([1, ['mirror-need-shaders']]);
  }, 30_000);

  it('stops trying for a preview that shows a frame without shaders, and asks again with the next shader', async () => {
    mode = 'missing';
    hits = 0;
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    await heard(2500, 'mirror-ready');
    await edit(plainFrame, 1);
    expect(await asks()).toEqual(['mirror-need-shaders', 'mirror-no-shaders']);
    // It would be tried again 5 s after it failed, if the preview still needed it.
    await new Promise((done) => setTimeout(done, 6000));
    expect(hits).toBe(1);
    mode = 'works';
    await edit(frameOf('#00ff00'), 2);
    await heard(2500, 'shaders-ran');
    expect([hits, await asks()]).toEqual([2, ['mirror-need-shaders', 'mirror-no-shaders', 'mirror-need-shaders']]);
  }, 30_000);

  it('stops trying for a preview another page took the place of', async () => {
    mode = 'missing';
    hits = 0;
    await browser.open(`${base}/`);
    await browser.run((html: string) => (window as any).show(html), frameOf('#ff0000'));
    await heard(2500, 'mirror-ready');
    await browser.run((html: string) => (window as any).show(html), plainFrame);
    await heard(2500, 'mirror-ready');
    await new Promise((done) => setTimeout(done, 6000));
    expect(hits).toBe(1);
  }, 30_000);
});
