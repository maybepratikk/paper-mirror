import { mkdtempSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createBridge } from '../bridge/service.mjs';
import { createStore } from '../bridge/store.mjs';
import { hasBrowser, openBrowser } from './browser';
import { frames } from './detect-frames';

// Since 0.8.0, prototypes and the fields and buttons found in a frame are on
// for everyone: the mirror at its plain address, in a real Chrome, against a
// helper of its own and a made-up Paper with a sign-in frame selected.
const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const SIGN_IN = frames().find((frame) => frame.title === 'sign in, light, placeholders only')!;

function madeUpPaper() {
  const frame = { id: '1-0', name: 'Sign in', width: SIGN_IN.width, height: SIGN_IN.height };
  return {
    async connect() {},
    async basicInfo() { return { fileId: 'file', pageId: 'p', tokenHash: 't', nodeCount: 40, tokens: [], artboards: [{ ...frame, childCount: 1 }] }; },
    async selection() { return { fileId: 'file', selectedNodes: [{ id: frame.id, component: 'Frame', artboardId: null, width: frame.width, height: frame.height }] }; },
    async render() { return { html: SIGN_IN.html }; },
    async release() {},
    async close() {},
  };
}

describe.skipIf(!hasBrowser)('the mirror at its plain address', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  let bridge: ReturnType<typeof createBridge>;
  let base: string;

  beforeAll(async () => {
    // A port of its own, which the helper takes requests from as its own.
    const port = await new Promise<number>((done) => { const probe = createServer().listen(0, '127.0.0.1', () => { const { port: free } = probe.address() as any; probe.close(() => done(free)); }); });
    base = `http://127.0.0.1:${port}`;
    const assets = new Map<string, { mime: string, bytes: Buffer }>();
    bridge = createBridge({
      sites: [base], assets, store: createStore(), agentsHome: mkdtempSync(join(tmpdir(), 'pm-everyone-')),
      paperFactory: () => madeUpPaper(),
      autopilotOptions: { claude: () => null, bins: { codex: () => null, gemini: () => null }, spawn: () => { throw new Error('Nothing runs here'); } },
    });
    await bridge.listen(port);
    const page = await build({ entryPoints: [at('web/src/app.js')], bundle: true, write: false, format: 'esm', define: { PAPER_MIRROR_SHADERS: 'null' } });
    assets.set('/index.html', { mime: 'text/html; charset=utf-8', bytes: readFileSync(at('web/index.html')) });
    assets.set('/style.css', { mime: 'text/css; charset=utf-8', bytes: readFileSync(at('web/style.css')) });
    assets.set('/InterVariable.ttf', { mime: 'font/ttf', bytes: readFileSync(at('web/InterVariable.ttf')) });
    assets.set('/app.js', { mime: 'text/javascript; charset=utf-8', bytes: Buffer.from(page.outputFiles[0].text.replaceAll('47831', String(port))) });
    browser = await openBrowser();
    await browser.resize(1512, 982);
    await browser.open(`${base}/`);
  }, 60_000);
  afterAll(async () => {
    await browser?.close();
    await bridge?.close();
  });

  const until = async <T>(read: () => T | Promise<T>, ok: (value: T) => boolean, what: string) => {
    for (let tries = 0; tries < 100; tries += 1) {
      const value = await read();
      if (ok(value)) return value;
      await new Promise((done) => setTimeout(done, 100));
    }
    throw new Error(`Never: ${what}`);
  };

  it('makes the frame’s fields and buttons work, as they would on a web page', async () => {
    // Each layer the detector should find, by its id: what the preview made of it.
    const wanted = Object.entries(SIGN_IN.want).filter(([, kind]) => kind !== 'maybe');
    const made = () => browser.runInFrames((ids: string[]) => ids.map((id) => {
      const layer = document.getElementById(id);
      if (!layer) return null;
      if (layer.matches('[data-mirror-eye]')) return 'eye';
      if (layer.matches('[data-mirror-link]')) return 'button';
      if (layer.matches('[data-mirror-field]') || layer.querySelector('[data-mirror-field]')) return 'field';
      return 'as drawn';
    }), wanted.map(([id]) => id));
    const preview = await until(made, (all) => all.some((ids) => ids.every((what) => what && what !== 'as drawn')), 'the fields and buttons made live');
    const shown = preview.find((ids) => ids.every((what) => what && what !== 'as drawn'))!;
    expect(shown).toEqual(wanted.map(([, kind]) => (kind === 'button' || kind === 'eye' ? kind : 'field')));
  }, 30_000);

  it('offers Make a prototype in the frame menu', async () => {
    expect(await browser.run(() => {
      const make = document.querySelector<HTMLElement>('#make-prototype');
      return Boolean(make && make.closest('#frame-menu'));
    })).toBe(true);
  });
});
