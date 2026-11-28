import { describe, expect, it } from 'vitest';
import { renderFrame } from '../apps/mirror/render.mjs';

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
    expect(page).toContain('--color-text:#123456;width:390px;min-height:844px');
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

  it('centers at the authored width and enables shrink only for flexible layouts', () => {
    const dimensions = { width: 390, height: 844 };
    const flexible = renderFrame("<div style={{ display: 'flex', flexDirection: 'column' }}><div style={{ width: '100%' }} /></div>", dimensions);
    const fixed = renderFrame("<div style={{ display: 'flex', flexDirection: 'column' }}><div style={{ width: '380px' }} /></div>", dimensions);
    expect(flexible).toContain('class="frame-layout flexible"');
    expect(flexible).toContain('margin-inline:auto');
    expect(fixed).toContain('class="frame-layout" style="width:390px');
    expect(fixed).not.toContain('class="frame-layout flexible"');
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
    expect(html).toContain('@media (max-width:920px)');
    expect(html).toContain('data-mirror-layout="main">Main');
    expect(html.match(/data-mirror-layout="sidebar">/g)).toHaveLength(2);
  });
});
