import { afterEach, describe, expect, it, vi } from 'vitest';
import * as Shaders from '@paper-design/shaders-react';
import { renderFrameDetailed, renderFrame, prepareJsx, SHADERS } from '../bridge/render.mjs';
import { PaperClient } from '../bridge/paper.mjs';
import { fakePaper } from './fake-paper';

const runtimeHash = "'sha256-abc='";
const header = "/** @paper-design/shaders-react@0.0.82 */\nimport { MeshGradient, GodRays as Rays } from '@paper-design/shaders-react';\n\n";
const shaderFrame = header + `<div id="1-0" style={{ width: 390, height: 844, position: 'relative' }}>
  <MeshGradient id="2-0" colors={['#ff0080', '#7928ca', '#0070f3']} speed={0.6} distortion={0.8} style={{ width: 390, height: 300, backgroundColor: '#000000' }} />
  <Rays id="3-0" colorBack="#111111" image="https://evil.example/x.png" onClick={alert} style={{ width: 100, height: 100 }} />
  <p id="4-0">Hello</p>
</div>`;

function shaderNodes(html: string) {
  return [...html.matchAll(/data-mirror-shader="(\w+)" data-mirror-props="([^"]*)"/g)]
    .map(([, name, props]) => ({ name, props: JSON.parse(props.replaceAll('&quot;', '"')) }));
}

describe('Paper shaders in the preview', () => {
  it('reads the import header, including renamed imports', () => {
    const { shaders, source } = prepareJsx(shaderFrame);
    expect([...shaders]).toEqual([['MeshGradient', 'MeshGradient'], ['Rays', 'GodRays']]);
    expect(source.startsWith('<div')).toBe(true);
  });

  it('mounts shaders with their settings and allows only the inlined runtime', () => {
    const { html, shaders } = renderFrameDetailed(shaderFrame, { width: 390, height: 844 }, [], { runtimeHash });
    expect(shaders).toBe(2);
    const [mesh, rays] = shaderNodes(html);
    expect(mesh).toEqual({ name: 'MeshGradient', props: { colors: ['#ff0080', '#7928ca', '#0070f3'], speed: 0.6, distortion: 0.8 } });
    // Unsafe image hosts and event handlers are dropped.
    expect(rays).toEqual({ name: 'GodRays', props: { colorBack: '#111111' } });
    expect(html).toContain('<script src="/shader-runtime.js" data-mirror-runtime defer></script>');
    expect(html).toMatch(/script-src 'sha256-[^']+' 'sha256-abc=';/);
    expect(html).toContain('Hello');
  });

  it('lets image shaders show the images they prepare in the browser', () => {
    // LiquidMetal, GemSmoke and Heatmap turn their image into a blob: URL first.
    const html = renderFrame(shaderFrame, { width: 390, height: 844 }, [], { runtimeHash });
    expect(html).toMatch(/img-src data: blob: https:\/\/app\.paper\.design\/file-assets\//);
  });

  it('shows the base colour without a runtime, and never loads scripts then', () => {
    const html = renderFrame(shaderFrame, { width: 390, height: 844 });
    expect(html).not.toContain('shader-runtime.js');
    expect(html).toContain('background-color:#000000');
    expect(html).toContain('background-color:#111111');
  });

  it('never lets a design use the mirror’s own attributes, ShaderMount, or URL settings', () => {
    const frame = "import { MeshGradient, ShaderMount } from '@paper-design/shaders-react';\n"
      + `<div id="1-0" data-mirror-shader="MeshGradient" data-mirror-props='{"dangerouslySetInnerHTML":{"__html":"<b>x</b>"}}' data-preview-root="">
        <MeshGradient id="2-0" distortion="https://tracker.example/p.png" swirl="//tracker.example/p.png" colors={['#ff0080']} />
        <ShaderMount id="3-0" fragmentShader="void main(){for(;;){}}" />
        <p id="4-0" data-preview-root="" data-mirror-layout="main">x</p>
      </div>`;
    const html = renderFrame(frame, { width: 390, height: 844 }, [], { runtimeHash });
    expect(shaderNodes(html)).toEqual([{ name: 'MeshGradient', props: { colors: ['#ff0080'] } }]);
    expect(html).not.toContain('dangerouslySetInnerHTML');
    expect(html).not.toContain('fragmentShader');
    expect(html.match(/data-preview-root=""/g)).toHaveLength(1);
    expect(html).not.toContain('data-mirror-layout');
  });

  it('keeps images on Paper’s hosts, even with ../ in the path', () => {
    const frame = "import { ImageDithering } from '@paper-design/shaders-react';\n"
      + `<div id="1-0">
        <img id="2-0" src="https://app.paper.design/file-assets/../../api/x" />
        <img id="3-0" src="https://app.paper.design/file-assets/abc/photo.png" />
        <ImageDithering id="4-0" image="https://shaders.paper.design/images/logos/diamond.svg" />
      </div>`;
    const html = renderFrame(frame, { width: 390, height: 844 }, [], { runtimeHash });
    expect(html).not.toContain('/api/x');
    expect(html).toContain('src="https://app.paper.design/file-assets/abc/photo.png"');
    expect(shaderNodes(html)[0].props.image).toBe('https://shaders.paper.design/images/logos/diamond.svg');
  });
});

describe('shaders the preview doesn’t have yet', () => {
  it('knows exactly the shaders in the package it ships', () => {
    const shipped = Object.keys(Shaders).filter((name) => Array.isArray((Shaders as any)[name[0].toLowerCase() + name.slice(1) + 'Presets']) && /^[A-Z]/.test(name));
    expect([...SHADERS].sort()).toEqual(shipped.sort());
  });

  it('shows Paper’s picture of a newer one, and its base colour until then', () => {
    const frame = "import { MeshGradient, NextYearsShader } from '@paper-design/shaders-react';\n"
      + '<div id="1-0"><MeshGradient id="2-0" /><NextYearsShader id="3-0" colorBack="#112233" style={{ width: 100, height: 50 }} /></div>';
    const first = renderFrameDetailed(frame, { width: 390, height: 844 }, [], { shots: new Map() });
    expect(first.missing.map(({ nodeId }) => nodeId)).toEqual(['3-0']);
    expect(first.html).toContain('background-color:#112233');
    const second = renderFrameDetailed(frame, { width: 390, height: 844 }, [], { shots: new Map([[first.missing[0].key, 'data:image/jpeg;base64,AAAA']]) });
    expect(second.html).toContain('data:image/jpeg;base64,AAAA');
    expect(shaderNodes(second.html).map(({ name }) => name)).toEqual(['MeshGradient']);
  });

  it('shows pictures of the shaders beyond the most a page can run', () => {
    const names = Array.from({ length: 14 }, (_, i) => `<MeshGradient id="${i + 2}-0" colors={['#ff0080']} style={{ width: 10, height: 10 }} />`).join('');
    const { missing, shaders } = renderFrameDetailed(`import { MeshGradient } from '@paper-design/shaders-react';\n<div id="1-0">${names}</div>`, { width: 390, height: 844 }, [], { shots: new Map() });
    expect([shaders, missing.map(({ nodeId }) => nodeId)]).toEqual([12, ['14-0', '15-0']]);
  });
});

describe('screenshot fallback', () => {
  const frame = `<div id="1-0" style={{ width: 200 }}><Video3D id="9-0" style={{ width: 120, height: 80 }}><p>inner</p></Video3D></div>`;

  it('asks for a screenshot of a layer it cannot draw, then shows it in place', () => {
    const first = renderFrameDetailed(frame, { width: 200, height: 100 }, [], { shots: new Map() });
    expect(first.missing).toHaveLength(1);
    expect(first.missing[0].nodeId).toBe('9-0');
    const shots = new Map([[first.missing[0].key, 'data:image/jpeg;base64,AAAA']]);
    const second = renderFrameDetailed(frame, { width: 200, height: 100 }, [], { shots });
    expect(second.missing).toEqual([]);
    expect(second.html).toContain('srcSet="data:image/jpeg;base64,AAAA 2x"');
    expect(second.html).toContain('width:120px');
    expect(second.html).not.toContain('<p>inner</p>');
  });

  // Draws one layer as Paper's picture and returns its markup.
  function shown(style: string) {
    const jsx = `<div id="1-0"><Video3D id="9-0" style={{ ${style} }} /></div>`;
    const { missing } = renderFrameDetailed(jsx, { width: 200, height: 100 }, [], { shots: new Map() });
    const { html } = renderFrameDetailed(jsx, { width: 200, height: 100 }, [], { shots: new Map([[missing[0].key, 'data:image/jpeg;base64,AAAA']]) });
    return html.match(/<(img|div) id="9-0".*?(?=<\/div><\/div><script)/)![0];
  }

  it('doesn’t add what’s already in the picture a second time', () => {
    const layer = shown("position: 'absolute', left: '20px', width: '120px', height: '80px', flexShrink: 0, padding: '16px', border: '6px solid red', borderRadius: '20px', opacity: '0.5', backgroundColor: '#fff', filter: 'blur(4px)', boxShadow: '0 4px 8px #000'");
    for (const kept of ['position:absolute', 'left:20px', 'width:120px', 'height:80px', 'flex-shrink:0', 'border-radius:20px', 'box-shadow:0 4px 8px #000']) expect(layer).toContain(kept);
    for (const inPicture of ['padding', 'border:', 'opacity', 'background', 'filter']) expect(layer).not.toContain(inPicture);
  });

  it('shows a turned layer around the same middle, without turning it twice', () => {
    const layer = shown("width: '200px', height: '80px', rotate: '12deg', borderRadius: '8px'");
    expect(layer).toMatch(/^<div id="9-0"[^>]*style="position:relative;width:200px;height:80px"><img srcSet/);
    expect(layer).toContain('top:50%;left:50%;translate:-50% -50%');
    expect(layer).not.toContain('rotate');
  });

  it('keeps a layer’s place and contents when Paper gives no picture, and asks once for all of it', () => {
    const jsx = '<div id="1-0"><Video3D id="9-0" style={{ width: 120 }}><p id="10-0">inner</p><Other id="11-0">deeper</Other></Video3D><p id="12-0">after</p></div>';
    const { html, missing } = renderFrameDetailed(jsx, { width: 200, height: 100 }, [], { shots: new Map() });
    expect(missing.map(({ nodeId }) => nodeId)).toEqual(['9-0']);
    expect(html).toMatch(/<div id="9-0" data-mirror-shot="" style="width:120px"><p id="10-0">inner<\/p><div id="11-0"[^>]*>deeper<\/div><\/div><p id="12-0">after/);
  });
});

describe('Paper client fallback', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows a screenshot of the whole frame when the export cannot be rebuilt', async () => {
    const fake = fakePaper({ jsx: 'export default function () { return null }' });
    const client = new PaperClient(undefined, { paperCli: null });
    await client.connect();
    const result = await client.render({ fileId: 'f', nodeId: '1-0', width: 390, height: 844 });
    expect(result.fallback).toBe('frame');
    expect(result.html).toContain('data-mirror-screenshot');
    expect(result.html).toContain('max-width:390px');
    expect(fake.calls).toEqual([
      { name: 'get_jsx', args: { fileId: 'f', nodeId: '1-0', styles: 'inline', expandInstances: true } },
      { name: 'get_screenshot', args: { fileId: 'f', nodeId: '1-0', scale: 2 } },
    ]);
  });
});

describe('shader settings in the browser', () => {
  it('loads remote images with CORS, which WebGL needs', async () => {
    const { prepareShaderProps } = await import('../web/src/shader-props.js');
    const image = 'https://shaders.paper.design/images/logos/diamond.svg';
    const props = { image, speed: 1 };
    const prepared = prepareShaderProps(props, { createImage: () => ({}) as HTMLImageElement });
    expect(prepared.image).toEqual({ crossOrigin: 'anonymous', src: image });
    expect(prepared.speed).toBe(1);
    expect(props.image).toBe(image);
  });

  it('passes settings only, never markup, handlers or styling', async () => {
    const { prepareShaderProps } = await import('../web/src/shader-props.js');
    const prepared = prepareShaderProps({ speed: 1, dangerouslySetInnerHTML: { __html: '<b>x</b>' }, children: 'x', onClick: 1, style: {}, className: 'x', ref: 1, key: 1 });
    expect(prepared).toEqual({ speed: 1 });
  });

  it('keeps inline images as they are and stills the shader for reduced motion', async () => {
    const { prepareShaderProps } = await import('../web/src/shader-props.js');
    const prepared = prepareShaderProps({ image: 'data:image/png;base64,AAAA', speed: 1 }, { reduceMotion: true, createImage: () => { throw new Error('not needed'); } });
    expect(prepared).toEqual({ image: 'data:image/png;base64,AAAA', speed: 0 });
  });
});

describe('the shader runtime in a preview', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });
  // What the build tells the page: where its copy of the runtime is, its hash,
  // and the hash of the previews' own script, which this page allows.
  const runtime = { path: '/shader-runtime/AbC-12_xyzAbC-12.js', integrity: 'sha256-new=', frames: "'sha256-keys='" };
  const tag = '<script src="/shader-runtime.js" data-mirror-runtime defer></script>';
  const page = (hash: string, keys = "'sha256-keys='") => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${keys} ${hash}; img-src data:"><body>${tag}</body>`;
  const asks = '<template data-mirror-runtime></template>';
  const code = 'window.mirrorShaders = "$&"';
  async function load({ built = true, answer = async () => new Response(code) } = {}) {
    if (built) vi.stubGlobal('PAPER_MIRROR_SHADERS', runtime);
    vi.stubGlobal('fetch', vi.fn(answer));
    return import('../web/src/frame-runtime.js');
  }
  const previewOf = () => { const said: any[] = []; return { said, postMessage: (message: any) => said.push(message) }; };

  it('keeps the preview small: the preview asks the page, which fetches it once, by its hash', async () => {
    const { withRuntime, giveShaders } = await load();
    expect(await withRuntime(page("'sha256-older='"))).toBe(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-new=' 'sha256-keys=' 'sha256-older='; img-src data:"><body>${asks}</body>`);
    expect(await withRuntime(page("'sha256-new='"))).toBe(page("'sha256-new='").replace(tag, asks));
    expect(await withRuntime('<body><p>No shaders</p></body>')).toBe('<body><p>No shaders</p></body>');
    // Two previews ask, one while it's still on its way.
    const [one, two] = [previewOf(), previewOf()];
    giveShaders(one);
    giveShaders(two);
    await vi.waitFor(() => expect([...one.said, ...two.said]).toEqual([{ mirrorShaders: code }, { mirrorShaders: code }]));
    giveShaders(one);
    await vi.waitFor(() => expect(one.said).toHaveLength(2));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('/shader-runtime/AbC-12_xyzAbC-12.js', { integrity: 'sha256-new=', signal: expect.any(AbortSignal) });
  });

  it('puts it in the page of a preview from a helper of another version, whose script can’t ask', async () => {
    const { withRuntime } = await load();
    expect(await withRuntime(page("'sha256-older='", "'sha256-other-keys='")))
      .toBe(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-new=' 'sha256-other-keys=' 'sha256-older='; img-src data:"><body><script>${code}</script></body>`);
  });

  // Answers as fetch gives them: the script, or a 404.
  const works = async () => ({ ok: true, text: async () => code });
  const missing = async () => ({ ok: false });

  const notYet = { mirrorShaders: null };
  const given = { mirrorShaders: code };

  it('tells a preview when a try fails, so it doesn’t wait, and gives it the script when a later try, by itself, works', async () => {
    vi.useFakeTimers();
    const { giveShaders, shaderCode } = await load({ answer: missing as any });
    const preview = previewOf();
    giveShaders(preview);
    await vi.advanceTimersByTimeAsync(0);
    // It's told, once: it shows its edits at once, with its shaders' base colours.
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(preview.said).toEqual([notYet]);
    // An edit right after doesn't try again.
    expect(await shaderCode()).toBe(null);
    expect(fetch).toHaveBeenCalledTimes(1);
    // By itself: 5 s on, then 10 s after that, and the preview isn't told again.
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(9000);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(preview.said).toEqual([notYet]);
    // Another asks, within 5 s of that try: it's told at once, and both get it
    // when the next try works, 20 s on.
    vi.mocked(fetch).mockImplementation(works as any);
    const another = previewOf();
    giveShaders(another);
    await vi.advanceTimersByTimeAsync(0);
    expect([preview.said, another.said, vi.mocked(fetch).mock.calls.length]).toEqual([[notYet], [notYet], 3]);
    await vi.advanceTimersByTimeAsync(20_000);
    expect([preview.said, another.said]).toEqual([[notYet, given], [notYet, given]]);
    expect(fetch).toHaveBeenCalledTimes(4);
    await vi.advanceTimersByTimeAsync(300_000);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it('tries again when the network comes back, at once, but no sooner than 5 s after the last try, however often it comes and goes', async () => {
    vi.useFakeTimers();
    const heard: Record<string, () => void> = {};
    vi.stubGlobal('addEventListener', (type: string, listener: () => void) => { heard[type] = listener; });
    const { giveShaders } = await load({ answer: missing as any });
    const preview = previewOf();
    giveShaders(preview);
    await vi.advanceTimersByTimeAsync(0);
    // It comes and goes 20 times in the next 2 s: one try, 5 s after the last.
    for (let n = 0; n < 20; n++) { heard.online(); await vi.advanceTimersByTimeAsync(100); }
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(3000);
    expect(fetch).toHaveBeenCalledTimes(2);
    // Back 6 s after that try (its next is 10 s after it): at once.
    vi.mocked(fetch).mockImplementation(works as any);
    await vi.advanceTimersByTimeAsync(6000);
    expect(fetch).toHaveBeenCalledTimes(2);
    heard.online();
    await vi.advanceTimersByTimeAsync(0);
    expect([preview.said, vi.mocked(fetch).mock.calls.length]).toEqual([[notYet, given], 3]);
  });

  it('keeps one ask per preview, and stops trying for one that no longer needs it', async () => {
    vi.useFakeTimers();
    const { giveShaders, dropAsk } = await load({ answer: missing as any });
    const preview = previewOf();
    giveShaders(preview);
    await vi.advanceTimersByTimeAsync(0);
    // It asks again (the script didn't run there): its latest ask stands for both.
    giveShaders(preview);
    vi.mocked(fetch).mockImplementation(works as any);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(preview.said).toEqual([notYet, notYet, given]);
    // A preview that shows a frame without shaders ('mirror-no-shaders'), or is
    // replaced, needs nothing more: it isn't tried for.
    vi.resetModules();
    const page = await load({ answer: missing as any });
    const [left, stays] = [previewOf(), previewOf()];
    page.giveShaders(left);
    page.giveShaders(stays);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(2);
    page.dropAsk(left);
    vi.mocked(fetch).mockImplementation(works as any);
    await vi.advanceTimersByTimeAsync(10_000);
    expect([left.said, stays.said]).toEqual([[notYet], [notYet, given]]);
    // Nobody waits: nothing more is tried.
    vi.resetModules();
    const quiet = await load({ answer: missing as any });
    const gone = previewOf();
    quiet.giveShaders(gone);
    await vi.advanceTimersByTimeAsync(0);
    quiet.dropAsk(gone);
    await vi.advanceTimersByTimeAsync(300_000);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('tries again at most once per edit, a few seconds apart, and not by itself when no preview waits', async () => {
    vi.useFakeTimers();
    const { giveShaders, shaderCode } = await load({ answer: missing as any });
    expect(await shaderCode()).toBe(null);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(await shaderCode()).toBe(null);
    expect(await shaderCode()).toBe(null);
    expect(fetch).toHaveBeenCalledTimes(2);
    // A preview that's gone doesn't keep it trying.
    giveShaders({ ...previewOf(), closed: true } as any);
    await vi.advanceTimersByTimeAsync(300_000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('loads a preview from a helper of another version again only while it’s still the one on screen', async () => {
    vi.useFakeTimers();
    const { withRuntime } = await load({ answer: missing as any });
    const older = page("'sha256-older='", "'sha256-other-keys='");
    let onScreen = true;
    const later = vi.fn();
    expect(await withRuntime(older, later, () => onScreen)).toBe(older);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(2);
    // Another frame, or an edit: it's no longer tried for, and never loaded again.
    onScreen = false;
    vi.mocked(fetch).mockImplementation(works as any);
    await vi.advanceTimersByTimeAsync(300_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(later).not.toHaveBeenCalled();
  });

  it('gives up a download that stalls, so the next try can work', async () => {
    vi.useFakeTimers();
    const signals: AbortSignal[] = [];
    const stalls = (_: string, { signal }: { signal: AbortSignal }) => new Promise((_done, fail) => {
      signals.push(signal);
      signal?.addEventListener('abort', () => fail(new DOMException('The operation was aborted.', 'AbortError')));
    });
    const { giveShaders, shaderCode } = await load({ answer: stalls as any });
    const preview = previewOf();
    giveShaders(preview);
    await vi.advanceTimersByTimeAsync(29_000);
    expect(signals[0].aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1000);
    expect([signals[0].aborted, preview.said]).toEqual([true, [notYet]]);
    // Tried again 5 s on, with longer to finish, and this time it works.
    vi.mocked(fetch).mockImplementation(works as any);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(preview.said).toEqual([notYet, given]);
    expect(await shaderCode()).toBe(code);
  });

  it('once a try has failed, tells the first to ask in the next try at once, and still gives it the script when it comes', async () => {
    vi.useFakeTimers();
    const stalls = (_: string, { signal }: { signal: AbortSignal }) => new Promise((_done, fail) => {
      signal?.addEventListener('abort', () => fail(new DOMException('The operation was aborted.', 'AbortError')));
    });
    const { giveShaders, dropAsk, shaderCode } = await load({ answer: stalls as any });
    const preview = previewOf();
    giveShaders(preview);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(preview.said).toEqual([notYet]);
    // It shows a frame without shaders: nothing is tried while no preview waits.
    dropAsk(preview);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    // Back on a shader frame: the edit starts a new try, slow but working, and
    // the preview asks. It shows the frame at once, not a second later.
    vi.mocked(fetch).mockImplementation((() => new Promise((done) => setTimeout(() => done({ ok: true, text: async () => code }), 2000))) as any);
    void shaderCode();
    giveShaders(preview);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(50);
    expect(preview.said).toEqual([notYet, notYet]);
    await vi.advanceTimersByTimeAsync(2000);
    expect(preview.said).toEqual([notYet, notYet, given]);
  });

  it('shows a preview from a helper of another version at once without it, and gives its page with it once it’s here', async () => {
    vi.useFakeTimers();
    let finish = (_answer: unknown) => {};
    const { withRuntime } = await load({ answer: (() => new Promise((done) => { finish = done; })) as any });
    const older = page("'sha256-older='", "'sha256-other-keys='");
    const later = vi.fn();
    const shown = withRuntime(older, later);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await shown).toBe(older);
    expect(later).not.toHaveBeenCalled();
    finish({ ok: true, text: async () => code });
    await vi.advanceTimersByTimeAsync(0);
    expect(later.mock.calls).toEqual([[`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-new=' 'sha256-other-keys=' 'sha256-older='; img-src data:"><body><script>${code}</script></body>`]]);
  });

  it('keeps the script tag when the page wasn’t built with one, and has nothing to give', async () => {
    const { withRuntime, giveShaders } = await load({ built: false });
    expect(await withRuntime(page("'sha256-older='"))).toBe(page("'sha256-older='"));
    const preview = previewOf();
    giveShaders(preview);
    await vi.waitFor(() => expect(preview.said).toEqual([{ mirrorShaders: null }]));
    expect(fetch).not.toHaveBeenCalled();
  });
});
