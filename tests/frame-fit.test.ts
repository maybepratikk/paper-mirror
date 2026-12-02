import { describe, expect, it } from 'vitest';
import { renderFrame } from '../bridge/render.mjs';

const root = (html: string) => /<div class="(frame-layout[^"]*)"[^>]*>/.exec(html)!;
const fit = (html: string) => /data-mirror-fit="(\w+)"/.exec(root(html)[0])?.[1] ?? null;

// A desktop editor: title bar above a row of sidebar, canvas, inspector.
const shell = (canvas: string) => `<div style={{ display: 'flex', flexDirection: 'column', width: 1440, height: 900 }}>
  <div style={{ display: 'flex', flexShrink: 0, height: 48 }}><p>Title</p></div>
  <div style={{ display: 'flex', flexGrow: 1 }}>
    <div style={{ display: 'flex', flexDirection: 'column', width: 240, flexShrink: 0 }}><p>Layers</p></div>
    <div style={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>${canvas}</div>
    <div style={{ display: 'flex', flexDirection: 'column', width: 272, flexShrink: 0 }}><p>Inspector</p></div>
  </div>
</div>`;

describe('frames that adapt, and what keeps them from adapting', () => {
  it('finds the app shell under a title bar and stacks its panels on narrow screens', () => {
    const html = renderFrame(shell('<p>Canvas</p>'), { width: 1440, height: 900 });
    expect(root(html)[1]).toBe('frame-layout responsive-shell');
    expect(html).toMatch(/@container \(max-width:\d+px\)/);
    expect(fit(html)).toBeNull();
  });

  it('flags layers pinned at fixed positions', () => {
    const pinned = [40, 300, 600].map((left) => `<div style={{ position: 'absolute', left: ${left}, top: 80, width: 200, height: 120 }} />`).join('');
    // In a layer that hugs its content, there's no space for them to follow.
    const html = renderFrame(shell(`<div style={{ display: 'flex', alignItems: 'center' }}><div style={{ position: 'relative' }}>${pinned}</div></div>`), { width: 1440, height: 900 });
    expect(fit(html)).toBe('pinned');
    // In the canvas itself, which follows the window, they keep their place in proportion.
    expect(fit(renderFrame(shell(pinned), { width: 1440, height: 900 }))).toBeNull();
  });

  it('stretches what fills its space at a fixed size, and keeps sidebars', () => {
    const html = renderFrame(`<div style={{ display: 'flex', width: 1440, height: 900 }}>
      <div id="side" style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, width: 220, height: 900 }}><p>Side</p></div>
      <div id="main" style={{ display: 'flex', flexGrow: 1, height: 900, paddingBlock: '8px', paddingRight: '8px' }}>
        <div id="panel" style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, width: 1212, height: 884 }}>
          <div id="cards" style={{ display: 'flex', width: 1212 }}>
            ${[1, 2, 3, 4].map((n) => `<div id="card${n}" style={{ flexShrink: 0, width: 303 }}><p>Card</p></div>`).join('')}
          </div>
          <div id="chart" style={{ position: 'relative', width: 1212, height: 200 }}>
            <svg id="line" width="1104" height="200" viewBox="0 0 1104 200" style={{ position: 'absolute', left: 108, top: 0 }}><path d="M0 0L9 9" stroke="#fff" /></svg>
            <div id="label" style={{ position: 'absolute', left: 606, top: 180 }}>10 Nov</div>
          </div>
        </div>
      </div>
    </div>`, { width: 1440, height: 900 });
    const style = (id: string) => new RegExp(`id="${id}"[^>]*style="([^"]*)"`).exec(html)![1];
    expect(style('side')).toContain('width:220px');
    expect(style('panel')).toContain('flex-grow:1212');
    expect(style('panel')).not.toContain(';width:');
    expect(style('panel')).toContain('min-height:884px');
    expect(style('cards')).toContain('width:100%');
    expect(style('card4')).toContain('flex-basis:303px');
    expect(style('line')).toContain('width:91.0891%');
    expect(style('label')).toContain('left:50%');
  });

  it('keeps the Fit button for a frame that adapts with a few pinned layers', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('web/src/app.js', 'utf8')).toContain("if (!root || frameFit(html)?.kind === 'fixed') return null;");
  });

  it('flags a fixed layout', () => {
    const html = renderFrame(`<div style={{ width: 1440, height: 600 }}><p>Hi</p></div>`, { width: 1440, height: 600 });
    expect(fit(html)).toBe('fixed');
  });

  it('adapts an app with a narrow icon rail, and reads Paper’s flex: 1 as fill', () => {
    const html = renderFrame(`<div style={{ display: 'flex', width: 1512, height: 982 }}>
      <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, width: 48 }}><p>Rail</p></div>
      <div style={{ display: 'flex', flex: 1, minWidth: 0 }}><p>App</p></div>
    </div>`, { width: 1512, height: 982 });
    expect(fit(html)).toBeNull();
    expect(root(html)[1]).toBe('frame-layout flexible');
    expect(root(html)[0]).not.toContain('width:1512px');
    expect(root(html)[0]).toContain('data-mirror-width="1512"'); // so F can show the design width
    expect(html).toContain('height:max(982px, 100vh)'); // fills a taller window
  });

  it('still flags a row where nothing fills', () => {
    expect(fit(renderFrame(`<div style={{ display: 'flex', width: 1512, height: 982 }}>
      <div style={{ width: 48 }} /><div style={{ width: 900 }} /></div>`, { width: 1512, height: 982 }))).toBe('fixed');
  });

  it('leaves a flexible frame unflagged', () => {
    const html = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column', padding: 24 }}><p>Hi</p></div>`, { width: 390, height: 600 });
    expect(fit(html)).toBeNull();
  });
});

describe('frames inside frames', () => {
  const button = `<div style={{ display: 'flex', width: 102, height: 32, backgroundColor: '#2563eb', borderRadius: 8 }}><p>Save</p></div>`;

  it('shows a nested frame at its real size, centered, with nothing responsive', () => {
    const html = renderFrame(button, { width: 102, height: 32 }, [], { nested: true });
    expect(root(html)[1]).toBe('frame-layout nested');
    expect(root(html)[0]).toContain('width:102px');
    expect(html).toContain('body{display:grid;place-items:safe center}');
  });

  it('keeps its background on the frame, not the whole page', () => {
    const html = renderFrame(button, { width: 102, height: 32 }, [], { nested: true });
    expect(html).not.toContain('html{background:#2563eb}');
    expect(renderFrame(button, { width: 102, height: 32 })).toContain('html{background:#2563eb}');
  });

  it('shows no fit hint for its intended fixed size, and never turns into a responsive shell', () => {
    const html = renderFrame(shell('<p>Canvas</p>'), { width: 1440, height: 900 }, [], { nested: true });
    expect(fit(html)).toBeNull();
    expect(root(html)[1]).toBe('frame-layout nested');
    expect(html).not.toMatch(/@container \(max-width/);
  });
});

describe('auto-layout frames give way when narrower than designed', () => {
  // An auto-layout page at 1440 with the patterns Paper exports at exact sizes.
  const page = `<div style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#F2F2F4' }}>
    <div style={{ position: 'relative', height: 100, alignSelf: 'stretch' }}>
      <div id="bar" style={{ position: 'absolute', left: 0, top: 0, width: 1440, display: 'flex', paddingInline: 200 }}><p>Logo</p></div>
    </div>
    <div id="content" style={{ display: 'flex', flexDirection: 'column', padding: '30px 120px' }}>
      <div id="block" style={{ width: 1184 }}><p>Fixed-width block</p></div>
      <div id="cards" style={{ display: 'flex', gap: 8 }}>
        <div style={{ flexGrow: 1 }}><p>A</p></div><div style={{ flexGrow: 1 }}><p>B</p></div><div style={{ flexGrow: 1 }}><p>C</p></div>
      </div>
      <div style={{ display: 'flex' }}>
        <div style={{ flexGrow: 1, flexBasis: '970px' }}><p>Issue</p></div>
        <div id="button" style={{ display: 'flex', paddingInline: 12 }}><p>Open mapping review</p></div>
      </div>
    </div>
  </div>`;
  const html = renderFrame(page, { width: 1440, height: 900 });
  const styleOf = (id: string) => new RegExp(`id="${id}" style="([^"]*)"`).exec(html)?.[1] ?? '';

  it('scales big side padding with the window, exact at the design width', () => {
    expect(styleOf('bar')).toContain('padding-inline:clamp(16px, 13.889cqw, 200px)');
    expect(styleOf('content')).toContain('padding:30px clamp(16px, 8.333cqw, 120px)');
  });

  it('lets a full-width pinned bar follow the window', () => {
    expect(styleOf('bar')).toContain('width:100%');
  });

  it('lets fixed-width blocks shrink when there is no room', () => {
    expect(styleOf('block')).toContain('width:1184px');
    expect(styleOf('block')).toContain('max-width:100%');
  });

  it('wraps a row of filling cards instead of squeezing them', () => {
    expect(html).toMatch(/id="cards" style="[^"]*" data-mirror-layout="wrap-fluid"/);
    expect(html).toContain('[data-mirror-layout="wrap-fluid"]{flex-wrap:wrap}');
  });

  it('keeps a button that hugs its label from shrinking and clipping it', () => {
    expect(styleOf('button')).toContain('flex-shrink:0');
  });

  it('leaves fixed layouts and nested frames exactly as designed', () => {
    const fixed = renderFrame(`<div style={{ width: 1440, height: 600 }}><div id="x" style={{ paddingInline: 200, width: 1184 }}><p>Hi</p></div></div>`, { width: 1440, height: 600 });
    expect(fixed).toContain('padding-inline:200px');
    expect(fixed).not.toContain('max-width:100%');
    const nested = renderFrame(page, { width: 1440, height: 900 }, [], { nested: true });
    expect(nested).not.toContain('clamp(');
  });
});

describe('fit to window', () => {
  it('marks the design width on top-level frames, for the preview to scale to', () => {
    const flexible = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column' }}><p>Hi</p></div>`, { width: 1440, height: 900 });
    expect(root(flexible)[0]).toContain('data-mirror-width="1440"');
    expect(fit(flexible)).toBeNull();
    const fixed = renderFrame(`<div style={{ width: 1440, height: 600 }}><p>Hi</p></div>`, { width: 1440, height: 600 });
    expect(root(fixed)[0]).toContain('data-mirror-width="1440"');
  });

  it('lets a frame that adapts fill a window wider than its design, and keeps fixed ones at their size', () => {
    const flexible = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column' }}><p>Hi</p></div>`, { width: 1440, height: 900 });
    expect(root(flexible)[0]).not.toMatch(/style="[^"]*(?<![-\w])width:/);
    expect(root(flexible)[0]).toContain('min-height:900px');
    const fixed = renderFrame(`<div style={{ width: 1440, height: 600 }}><p>Hi</p></div>`, { width: 1440, height: 600 });
    expect(root(fixed)[0]).toMatch(/style="[^"]*(?<![-\w])width:1440px/);
  });

  it('lets a frame of full-width bands (a header, a centered body) adapt, ignoring shapes inside icons', () => {
    const icon = `<div style={{ position: 'relative', width: 16, height: 16 }}><div style={{ position: 'absolute', left: 2, top: 2, width: 12, height: 12 }} /></div>`;
    const page = `<div style={{ position: 'relative', width: 1440, height: 980 }}>
      <div style={{ position: 'absolute', left: 'calc(50% + 0px)', translate: '-50%', top: 140, width: 1440, display: 'flex' }}>${icon}${icon}${icon}</div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1440, display: 'flex' }}><p>Header</p></div>
    </div>`;
    const html = renderFrame(page, { width: 1440, height: 980 });
    expect(root(html)[1]).toBe('frame-layout flexible');
    expect(fit(html)).toBeNull();
    expect(html).toMatch(/data-preview-root[^>]*|style="[^"]*width:100%/);
  });

  it('lets an auto layout frame with a backdrop and a centered dialog adapt, keeping the dialog centered', () => {
    const page = `<div style={{ display: 'flex', flexDirection: 'column', width: 1440 }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}><p>Page</p></div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 1313 }} />
      <div id="dialog" style={{ position: 'absolute', left: 456, top: '50%', translate: '0 -50%', width: 528, display: 'flex' }}><p>Dialog</p></div>
    </div>`;
    const html = renderFrame(page, { width: 1440, height: 1313 });
    expect(root(html)[1]).toBe('frame-layout flexible');
    expect(fit(html)).toBeNull();
    const dialog = /id="dialog" style="([^"]*)"/.exec(html)![1];
    expect(dialog).toContain('left:50%');
    expect(dialog).toContain('translate:-50% -50%');
  });

  it('accepts a stretched backdrop and a dialog left nearly centered after the frame was resized', () => {
    const page = `<div style={{ display: 'flex', flexDirection: 'column', width: 1480 }}>
      <div style={{ display: 'flex' }}><p>Page</p></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1313 }} />
      <div style={{ position: 'absolute', left: 456, top: '50%', translate: '0 -50%', width: 528 }}><p>Dialog</p></div>
    </div>`;
    expect(root(renderFrame(page, { width: 1480, height: 1313 }))[1]).toBe('frame-layout flexible');
  });

  it('still treats an off-center pinned layer as fixed', () => {
    const page = `<div style={{ display: 'flex', flexDirection: 'column', width: 1440 }}>
      <div style={{ display: 'flex' }}><p>Page</p></div>
      <div style={{ position: 'absolute', left: 1200, top: 40, width: 200 }}><p>Badge</p></div>
    </div>`;
    expect(root(renderFrame(page, { width: 1440, height: 900 }))[1]).toBe('frame-layout');
  });

  it('never scales a nested frame', () => {
    const nested = renderFrame(`<div style={{ width: 102, height: 32 }}><p>Save</p></div>`, { width: 102, height: 32 }, [], { nested: true });
    expect(root(nested)[0]).not.toContain('data-mirror-width');
  });

  it('lets the preview pick layers and show pins for comments', () => {
    const html = renderFrame(`<div id="1A-0"><p id="1B-0">Hi</p></div>`, { width: 390, height: 300 });
    expect(html).toContain("KeyC:'mirror-comment'");
    expect(html).toContain('mirrorPick');
    expect(html).toContain('mirrorPin');
    expect(html).toContain('id="1B-0"');
  });

  it('forwards F from inside the preview', () => {
    expect(renderFrame(`<div><p>Hi</p></div>`, { width: 390, height: 300 })).toContain("KeyF:'mirror-fit'");
  });
});
