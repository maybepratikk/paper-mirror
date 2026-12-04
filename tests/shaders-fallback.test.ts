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
      { name: 'get_jsx', args: { fileId: 'f', nodeId: '1-0', includeNodeIds: true, format: 'inline-styles' } },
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

describe('inlining the shader runtime', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  const runtimeCode = 'console.log("shaders")';
  const page = (hash: string) => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-keys=' ${hash}; img-src data:"><body><script src="/shader-runtime.js" data-mirror-runtime defer></script></body>`;
  async function runtimeHash() {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(runtimeCode));
    return `'sha256-${Buffer.from(digest).toString('base64')}'`;
  }

  it('allows the runtime it inlines even when the helper is from an older deploy', async () => {
    vi.stubGlobal('fetch', async () => new Response(runtimeCode));
    const { withRuntime } = await import('../web/src/frame-runtime.js');
    const html = await withRuntime(page("'sha256-older='"));
    expect(html).toContain(`<script>${runtimeCode}</script>`);
    expect(html).toContain(`script-src ${await runtimeHash()} 'sha256-keys=' 'sha256-older='`);
  });

  it('adds nothing when the helper already allows this runtime, or the frame has no shaders', async () => {
    vi.stubGlobal('fetch', async () => new Response(runtimeCode));
    const { withRuntime } = await import('../web/src/frame-runtime.js');
    const hash = await runtimeHash();
    const html = await withRuntime(page(hash));
    expect(html.split(hash)).toHaveLength(2);
    expect(await withRuntime('<body><p>No shaders</p></body>')).toBe('<body><p>No shaders</p></body>');
  });

  it('keeps the script tag if the runtime cannot be fetched', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    const { withRuntime } = await import('../web/src/frame-runtime.js');
    const html = page("'sha256-older='");
    expect(await withRuntime(html)).toBe(html);
  });
});
