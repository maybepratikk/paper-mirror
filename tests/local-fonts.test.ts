import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { closestFace, createFontIndex, readFontFace } from '../bridge/fonts.mjs';
import { renderFrame } from '../bridge/render.mjs';
import { createBridge } from '../bridge/service.mjs';

const face = (weight: number, extra = {}) => ({ family: 'Aspekta', weight, weights: [weight, weight], width: 5, italic: false, format: 'opentype', path: `/f/${weight}`, ...extra });
const frame = (family: string, weight: number) => `<div style={{ display: 'flex' }}><p style={{ fontFamily: '"${family}", serif', fontWeight: ${weight} }}>Hi</p></div>`;
const localFonts = (faces: Record<string, any[]>) => ({
  lookup: (name: string) => faces[name.toLowerCase()] ?? null,
  url: (f: any) => `http://127.0.0.1:47831/fonts/key/${f.weight}${f.italic ? 'i' : ''}`,
  origin: 'http://127.0.0.1:47831',
});

describe('installed fonts', () => {
  it('reads a font file’s family, weights and style', async () => {
    expect(await readFontFace('web/InterVariable.ttf')).toMatchObject({ family: 'Inter Variable', weights: [100, 900], width: 5, italic: false, format: 'truetype' });
    expect(await readFontFace('web/style.css')).toBeNull();
  });

  it('indexes a folder of fonts by family', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-fonts-'));
    copyFileSync('web/InterVariable.ttf', join(dir, 'Inter.ttf'));
    const index = createFontIndex({ dirs: [dir] });
    await index.prepare();
    expect(index.lookup('inter variable')).toHaveLength(1);
    expect(index.lookup('Nope')).toBeNull();
  });

  it('picks the closest weight, normal width and matching style', () => {
    const faces = [face(400), face(450), face(700), face(700, { width: 7, path: '/f/wide' }), face(400, { italic: true, path: '/f/400i' })];
    expect(closestFace(faces, 450, false).path).toBe('/f/450');
    expect(closestFace(faces, 600, false).path).toBe('/f/700');
    expect(closestFace(faces, 700, false).path).toBe('/f/700');
    expect(closestFace(faces, 400, true).path).toBe('/f/400i');
    expect(closestFace([face(100, { weights: [100, 900] })], 550, false).weights).toEqual([100, 900]);
  });

  it('serves installed fonts from the helper and the rest from Bunny', () => {
    const html = renderFrame(`<div style={{ display: 'flex' }}><p style={{ fontFamily: 'Aspekta', fontWeight: 450 }}>a</p><p style={{ fontFamily: 'Inter', fontWeight: 450 }}>b</p></div>`,
      { width: 390, height: 300 }, [], { localFonts: localFonts({ aspekta: [face(400), face(450)] }) });
    expect(html).toContain('@font-face{font-family:"Aspekta";src:url("http://127.0.0.1:47831/fonts/key/450") format("opentype");font-weight:450;font-style:normal;font-display:swap}');
    expect(html).toContain('https://fonts.bunny.net/css?family=inter:400,500&display=swap');
    expect(html).toContain('font-src https://fonts.bunny.net http://127.0.0.1:47831;');
  });

  it('asks Bunny for the weights around one it does not have', () => {
    const html = renderFrame(frame('Inter', 450), { width: 390, height: 300 });
    expect(html).toContain('family=inter:400,500&');
  });

  it('allows only the helper when every font is installed', () => {
    const html = renderFrame(frame('Aspekta', 400), { width: 390, height: 300 }, [], { localFonts: localFonts({ aspekta: [face(400)] }) });
    expect(html).not.toContain('fonts.bunny.net');
    expect(html).toContain('font-src http://127.0.0.1:47831;');
  });
});

describe('the font route', () => {
  let bridge;
  afterEach(async () => { await bridge?.close(); bridge = undefined; });

  it('serves a font only with the per-start key, to the preview or the own site', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-fonts-'));
    copyFileSync('web/InterVariable.ttf', join(dir, 'Inter.ttf'));
    let fonts;
    bridge = createBridge({
      sites: ['https://mirror.example.com'],
      fontIndex: createFontIndex({ dirs: [dir] }),
      paperFactory: (_canRead, options) => { fonts = options.fonts; return { async connect() {} }; },
    });
    const port = await bridge.listen(0);
    await fonts.prepare();
    const url = fonts.url(fonts.lookup('Inter Variable')[0]);
    expect(url).toMatch(new RegExp(`^http://127\\.0\\.0\\.1:${port}/fonts/[0-9a-f]{32}/[\\w-]{16}$`));
    const get = (target: string, origin?: string) => fetch(target, { headers: origin ? { Origin: origin } : {} });
    const ok = await get(url, 'null');
    expect(ok.status).toBe(200);
    expect(ok.headers.get('content-type')).toBe('font/ttf');
    expect(ok.headers.get('access-control-allow-origin')).toBe('*');
    expect((await get(url, 'https://mirror.example.com')).status).toBe(200);
    expect((await get(url, 'https://evil.example')).status).toBe(404);
    expect((await get(url.replace(/fonts\/\w{6}/, 'fonts/000000'), 'null')).status).toBe(404);
    expect((await get(url.replace(/\/[\w-]{16}$/, '/AAAAAAAAAAAAAAAA'), 'null')).status).toBe(404);
  });
});

describe('Inter as the fallback', () => {
  it('puts Inter right after a design font the preview may not find', () => {
    const html = renderFrame(`<div style={{ display: 'flex' }}><p style={{ fontFamily: '"Söhne Custom", Georgia, serif', fontWeight: 500 }}>Hi</p></div>`, { width: 390, height: 300 });
    expect(html).toContain('font-family:&quot;Söhne Custom&quot;, &quot;Inter&quot;, Georgia, serif');
  });

  it('loads Inter at the weights of design fonts that are not installed', () => {
    const html = renderFrame(frame('Brand Sans', 600), { width: 390, height: 300 });
    expect(html).toContain('family=brand-sans:600%7Cinter:600&');
  });

  it('leaves installed fonts, system fonts and Inter itself alone', () => {
    const installed = renderFrame(frame('Aspekta', 400), { width: 390, height: 300 }, [], { localFonts: localFonts({ aspekta: [face(400)] }) });
    expect(installed).not.toContain('fonts.bunny.net');
    const system = renderFrame(`<div style={{ fontFamily: 'system-ui, sans-serif' }}><p>Hi</p></div>`, { width: 390, height: 300 });
    expect(system).not.toContain('Inter');
    const inter = renderFrame(frame('Inter', 400), { width: 390, height: 300 });
    expect(inter).toContain('font-family:&quot;Inter&quot;, serif');
  });

  it('uses an installed Inter for the fallback', () => {
    const html = renderFrame(frame('Brand Sans', 400), { width: 390, height: 300 }, [], { localFonts: localFonts({ inter: [face(400, { family: 'Inter', path: '/f/inter' })] }) });
    expect(html).toContain('@font-face{font-family:"Inter"');
    expect(html).toContain('family=brand-sans:400&');
  });
});
