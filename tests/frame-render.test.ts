import { describe, expect, it } from 'vitest';
import { renderFrame, renderFrameDetailed } from '../bridge/render.mjs';

describe('Paper frame rendering', () => {
  it('renders live text and vectors at the authored CSS size with file tokens', () => {
    const page = renderFrame(
      `(<div style={{ color: 'var(--color-text)' }}>
        <span>{'Read on your phone'}</span>
        <svg viewBox="0 0 24 24"><path d="M0 0L24 24" /></svg>
      </div>)`,
      { width: 390, height: 844 },
      [{ name: '--color-text', value: '#123456' }],
    );
    expect(page).toContain('--color-text:#123456;min-height:844px');
    expect(page).toContain('<span>Read on your phone</span>');
    expect(page).toContain('<svg viewBox="0 0 24 24">');
  });

  it('accepts static markup without rendering executable elements or event bindings', () => {
    const page = renderFrame('<div onClick={handler}><script /><span>{variable}</span></div>', {});
    expect(page).toContain('<span></span>');
    expect(page).not.toMatch(/onClick|variable/);
    expect(page.match(/<script>/g)).toHaveLength(1);
    expect(page).toContain("script-src 'sha256-");
    expect(() => renderFrame('renderDesign()', {})).toThrow();
  });

  it('fills the window with a layout that adapts, and centers one placed by hand at its width', () => {
    const dimensions = { width: 390, height: 844 };
    const flexible = renderFrame("<div style={{ display: 'flex', flexDirection: 'column' }}><div style={{ width: '100%' }} /></div>", dimensions);
    const fixed = renderFrame("<div style={{ position: 'relative' }}><div style={{ position: 'absolute', left: '20px', top: '40px', width: '200px' }} /></div>", dimensions);
    expect(flexible).toContain('class="frame-layout flexible"');
    expect(flexible).toContain('margin-inline:auto');
    expect(fixed).toContain('class="frame-layout" style="width:390px');
    expect(fixed).not.toContain('class="frame-layout flexible"');
  });

  it('sizes a frame whose content is absolutely positioned, instead of collapsing to 0px', () => {
    const html = renderFrame(`
      <div style={{ backgroundColor: '#0C0C0C', overflow: 'clip', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '1512px', height: '982px' }}>Hello</div>
      </div>`, { width: 1512, height: 982 });
    expect(html).toContain('position:relative;width:100%;min-height:max(982px, 100vh)" data-preview-root');
    expect(html).toContain('html{background:#0C0C0C}');
  });

  it('fills the page with the frame’s background when that’s a design token too', () => {
    const tokens = [{ name: '--color-neutral-950', value: '#0A0A0A' }, { name: '--color-frame', value: 'var(--color-neutral-950)' }, { name: '--loop', value: 'var(--loop)' }, { name: '--bad', value: 'red}body{x:y' }];
    const frame = (color: string) => renderFrame(`<div style={{ display: 'flex', backgroundColor: 'var(${color})' }} />`, { width: 390, height: 300 }, tokens);
    expect(frame('--color-frame')).toContain('html{background:#0A0A0A}');
    for (const color of ['--loop', '--bad', '--unknown']) expect(frame(color)).not.toContain('html{background');
  });

  it('keeps an explicit root size and never copies unsafe background values into CSS', () => {
    const html = renderFrame("<div style={{ width: '390px', height: '844px', backgroundColor: 'red}body{x:y' }} />", { width: 390, height: 844 });
    expect(html).toContain('width:390px;height:844px');
    expect(html).not.toContain('min-height:844px" data-preview-root');
    expect(html).not.toContain('html{background');
  });

  it('names the hosts of the pictures it leaves out, but not Paper’s own or inline ones', () => {
    const { html, leftOut } = renderFrameDetailed(`(<div style={{ width: '320px', height: '200px', backgroundImage: 'url("https://images.example.org/bg.jpg")', maskImage: 'url(https://app.paper.design/file-assets/m/n.png)' }}>
      <img src="https://upload.wikimedia.org/a.png" />
      <img src="https://upload.wikimedia.org/b.png" />
      <img src="https://app.paper.design/file-assets/a/b.png" />
      <img src="https://app.paper.design/elsewhere.png" />
      <img src="data:image/png;base64,AAAA" />
      <img src="/relative.png" />
      <svg><image href="https://cdn.example.net/x.png" /><image href="https://app.paper.design/file-assets/c/d.png" /><use href="#part" /></svg>
    </div>)`, { width: 320, height: 200 });
    expect(leftOut.sort()).toEqual(['app.paper.design', 'cdn.example.net', 'images.example.org', 'upload.wikimedia.org']);
    expect(html).not.toContain('upload.wikimedia.org');
    expect(html).not.toContain('cdn.example.net');
    expect(renderFrameDetailed(`(<div><img src="https://app.paper.design/file-assets/a/b.png" /></div>)`, { width: 320, height: 200 }).leftOut).toEqual([]);
  });

  it('reflows a Paper desktop shell wrapped in an authored-width frame', () => {
    const html = renderFrame(`
      <div style={{display:'flex', flexDirection:'column', width:'1280px'}}>
        <div style={{display:'flex', width:'1280px', height:'900px'}}>
          <div style={{width:'240px', flexShrink:0}}>Navigation</div>
          <div style={{flexGrow:1}}>Main</div>
          <div style={{width:'320px', flexShrink:0}}>Inspector</div>
        </div>
        <div style={{display:'flex', flexDirection:'column'}}>Footer</div>
      </div>`, { width: 1280, height: 900 });
    expect(html).toContain('class="frame-layout responsive-shell"');
    expect(html).toContain('@container (max-width:920px)');
    expect(html).toContain('data-mirror-layout="main">Main');
    expect(html.match(/data-mirror-layout="sidebar">/g)).toHaveLength(2);
  });
});
