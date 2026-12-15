import { describe, expect, it } from 'vitest';
import { renderFrame } from '../bridge/render.mjs';

const root = (html: string) => /<div class="(frame-layout[^"]*)"[^>]*>/.exec(html)!;
const fit = (html: string) => /data-mirror-fit="(\w+)"/.exec(root(html)[0])?.[1] ?? null;

// Two layers at fixed places, off-center.
const byHand = renderFrame(`<div style={{ position: 'relative', width: 1440, height: 600 }}>
  <div style={{ position: 'absolute', left: 80, top: 80, paddingInline: 200, width: 1184 }}><p>Hi</p></div>
  <div style={{ position: 'absolute', left: 900, top: 300, width: 300 }}><p>There</p></div>
</div>`, { width: 1440, height: 600 });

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

  it('puts the main panel first once they’re stacked, with the same space on both sides', () => {
    const html = renderFrame(`<div style={{ display: 'flex', width: 1440, height: 900 }}>
      <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, width: 240, height: 900 }}><p>Side</p></div>
      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, height: 900, paddingRight: 8 }}><p>Main</p></div>
    </div>`, { width: 1440, height: 900 });
    expect(html.slice(html.indexOf('@container'))).toContain('[data-mirror-layout="main"]{order:-1;padding-inline:8px!important}');
  });

  it('flags layers pinned at fixed positions', () => {
    const pinned = [40, 300, 600].map((left) => `<div style={{ position: 'absolute', left: ${left}, top: 80, width: 200, height: 120 }} />`).join('');
    // In a layer that hugs its content, there's no space for them to follow.
    const html = renderFrame(shell(`<div style={{ display: 'flex', alignItems: 'center' }}><div style={{ position: 'relative' }}>${pinned}</div></div>`), { width: 1440, height: 900 });
    expect(fit(html)).toBe('pinned');
    // Also when the height it's in follows the window's.
    const sticks = [40, 300, 600].map((left, at) => `<div style={{ position: 'absolute', left: ${left}, top: ${at ? 760 : 80}, width: 200, height: 120 }} />`).join('');
    expect(fit(renderFrame(`<div style={{ display: 'flex', width: 1440, height: 900 }}><div style={{ display: 'flex', width: 48 }} /><div style={{ position: 'relative', height: 900, alignSelf: 'stretch', flexShrink: 0 }}>${sticks}</div></div>`, { width: 1440, height: 900 }))).toBe('pinned');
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
            <div id="axis" style={{ position: 'absolute', left: 60, top: 0 }}>300</div>
            <div id="label" style={{ position: 'absolute', left: 660, top: 180 }}>10 Nov</div>
            <div id="tooltip" style={{ position: 'absolute', left: 400, top: 20, width: 300, height: 80 }}><p>258</p></div>
            <div id="centered" style={{ position: 'absolute', left: 630, top: 180, width: 60, textAlign: 'center' }}>10 Nov</div>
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
    // The space for the labels of its axis keeps its size, and the rest follows.
    expect(style('axis')).toContain('left:60px');
    expect(style('line')).toContain('left:108px');
    expect(style('line')).toContain('width:calc(100% - 108px)');
    expect(style('label')).toContain('left:calc(50% + 54px)');
    expect(style('centered')).toContain('left:calc(50% + 24px)');
    // What has a size of its own doesn't stick out, at either end.
    expect(style('tooltip')).toMatch(/left:max\(108px, calc\([\d.]+% - [\d.]+px\)\)/);
  });

  it('flags a frame where everything is placed by hand', () => {
    expect(fit(byHand)).toBe('fixed');
    expect(root(byHand)[1]).toBe('frame-layout');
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

  // Auto layout, with something at a fixed width directly in the frame.
  const page = (style: string, kids: string, width = 1440) => renderFrame(`<div style={{ display: 'flex', width: ${width}, height: 900, ${style} }}>${kids}</div>`, { width, height: 900 });
  const column = `flexDirection: 'column'`;
  const heading = `<h1 style={{ width: 800 }}>A heading</h1>`;
  const bar = `<div style={{ display: 'flex' }}><p>Home</p></div>`;
  const stays = (html: string) => [root(html)[1], fit(html), /data-mirror-widest/.test(root(html)[0]), /max-width:(\d+)px/.exec(root(html)[0])?.[1]];

  it('adapts auto layout with fixed widths in it, and fills a wider window when something in it does', () => {
    const fills = ['frame-layout flexible', null, false, undefined];
    expect(stays(page(column, bar + heading))).toEqual(fills); // a heading of 800px
    expect(stays(page(`${column}, alignItems: 'center'`, `<div style={{ width: '100%', display: 'flex' }}><p>Home</p></div>${heading}`))).toEqual(fills);
    expect(stays(page(`${column}, paddingInline: 80`, `<div style={{ width: 1280, display: 'flex' }}><p>Home</p></div>${heading}`))).toEqual(fills);
    expect(stays(page(`justifyContent: 'space-between'`, `<div style={{ width: 200 }}><p>Logo</p></div><div style={{ width: 300 }}><p>Menu</p></div>`))).toEqual(fills);
    expect(stays(page(`flexWrap: 'nowrap'`, `<div style={{ width: 48 }}><p>Rail</p></div><div style={{ flexGrow: 1 }}><p>App</p></div>`))).toEqual(fills);
    expect(stays(page(`${column}, minWidth: 1024`, bar))).toEqual(fills);
  });

  it('keeps the width of a frame where nothing fills, in a wider window', () => {
    const card = `<div style={{ width: 400, display: 'flex' }}><p>Sign in</p></div>`;
    expect(stays(page(`${column}, alignItems: 'center'`, card))).toEqual(['frame-layout flexible', null, true, '1440']);
    expect(stays(page('', `<div style={{ width: 48 }} /><div style={{ width: 900 }} />`))).toEqual(['frame-layout flexible', null, true, '1440']);
    // A phone screen drawn at fixed sizes.
    expect(stays(page(`${column}, paddingInline: 16`, `<h1>Today</h1><div style={{ width: 358, display: 'flex' }}><p>Run</p></div>`, 390))).toEqual(['frame-layout flexible', null, true, '390']);
  });

  it('keeps a few layers placed by hand in their place, at the right and the bottom too', () => {
    const at = (id: string, left: number, top: number, size: string, inside = '') => `<div id="${id}" style={{ position: 'absolute', left: ${left}, top: ${top}, ${size} }}>${inside}</div>`;
    const html = page(`${column}, position: 'relative'`, bar + heading + at('chat', 1368, 828, 'width: 48, height: 48') + at('glow', 820, -200, 'width: 800, height: 800'));
    const style = (id: string, from = html) => new RegExp(`id="${id}"[^>]*style="([^"]*)"`).exec(from)![1];
    expect(root(html)[1]).toBe('frame-layout flexible');
    expect(style('chat')).toContain('left:max(0px, calc(100% - 72px));top:calc(100% - 72px);width:48px;height:48px');
    // The frame cuts this one off, so it stays as big as it is.
    expect(style('glow')).toContain('left:56.9444%;top:-200px;width:800px;height:800px;max-width:none');
    // A picture keeps its proportions, and a text doesn't say how wide it is.
    const other = page(`${column}, position: 'relative'`, bar + heading + at('picture', 800, 80, 'width: 560, height: 280') + at('new', 1200, 20, `fontSize: 12`, 'New'));
    expect(style('picture', other)).toMatch(/left:max\(0px, calc\(\(100% - 560px\) \* 0\.909091\)\);top:80px;width:560px;aspect-ratio:560 ?\/ ?280;max-width:100%/);
    expect(style('new', other)).toContain('left:83.3333%;top:20px');
    // Three or more, and the frame is as fixed as one with nothing else in it.
    expect(fit(page(`${column}, position: 'relative'`, bar + [1, 2, 3].map((n) => at(`a${n}`, n * 100, 400, 'width: 80, height: 80')).join('')))).toBe('fixed');
  });

  it('shares the width of a fixed section that gets less than it was drawn with', () => {
    const html = page(`${column}, alignItems: 'center'`, `<div style={{ width: 1280, display: 'flex', gap: 80 }}><div id="left" style={{ width: 400, flexShrink: 0 }}><p>Left</p></div><div style={{ width: 800, flexShrink: 0 }}><p>Right</p></div></div>`);
    expect(/id="left" style="([^"]*)"/.exec(html)![1]).toBe('flex-shrink:1;min-width:0;flex-grow:400;flex-basis:400px');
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

  it('leaves cards and buttons to the preview, which sees what’s in them', () => {
    expect(styleOf('cards')).toBe('display:flex;gap:8px');
    expect(styleOf('button')).toBe('display:flex;padding-inline:12px');
  });

  it('scales the frame’s own side padding too', () => {
    const padded = renderFrame(`<div id="1-0" style={{ display: 'flex', flexDirection: 'column', width: 1440, padding: 64 }}><p>Hi</p></div>`, { width: 1440, height: 900 });
    expect(/id="1-0" style="([^"]*)"/.exec(padded)![1]).toContain('padding:64px clamp(16px, 4.444cqw, 64px)');
  });

  it('leaves fixed layouts and nested frames exactly as designed', () => {
    expect(byHand).toContain('padding-inline:200px');
    expect(byHand).not.toContain('max-width:100%');
    const nested = renderFrame(page, { width: 1440, height: 900 }, [], { nested: true });
    expect(nested).not.toContain('clamp(');
  });
});

describe('fit to window', () => {
  it('marks the design width on top-level frames, for the preview to scale to', () => {
    const flexible = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column' }}><p>Hi</p></div>`, { width: 1440, height: 900 });
    expect(root(flexible)[0]).toContain('data-mirror-width="1440"');
    expect(fit(flexible)).toBeNull();
    expect(root(byHand)[0]).toContain('data-mirror-width="1440"');
  });

  it('lets a frame that adapts fill a window wider than its design, and keeps fixed ones at their size', () => {
    const flexible = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column' }}><p>Hi</p></div>`, { width: 1440, height: 900 });
    expect(root(flexible)[0]).not.toMatch(/style="[^"]*(?<![-\w])width:/);
    expect(root(flexible)[0]).toContain('min-height:900px');
    expect(root(byHand)[0]).toMatch(/style="[^"]*(?<![-\w])width:1440px/);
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

  it('still treats layers placed by hand as fixed when there’s no auto layout next to them', () => {
    const page = `<div style={{ position: 'relative', width: 1440 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 56 }}><p>Bar</p></div>
      <div style={{ position: 'absolute', left: 240, top: 56, width: 1200 }}><p>Main</p></div>
    </div>`;
    expect(root(renderFrame(page, { width: 1440, height: 900 }))[1]).toBe('frame-layout');
  });

  it('offers the design width only when it isn’t the same: not in a window that has room for a frame that stays as wide as it is', async () => {
    const source = (await import('node:fs')).readFileSync('web/src/app.js', 'utf8');
    const code = /function designWidth\(\) \{[\s\S]*?\n\}/.exec(source)![0];
    const width = (html: string, innerWidth: number) => new Function('html', 'shownWidth', `${code} return designWidth();`)(html, () => innerWidth);
    const flexible = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column' }}><p>Hi</p></div>`, { width: 1440, height: 900 });
    expect([width(flexible, 1920), width(flexible, 1440), width(flexible, 390)]).toEqual([1440, 1440, 1440]);
    expect([width(byHand, 1920), width(byHand, 1440), width(byHand, 1439)]).toEqual([null, null, 1440]);
    const nested = renderFrame(`<div style={{ width: 600, height: 400 }}><p>Hi</p></div>`, { width: 600, height: 400 }, [], { nested: true });
    expect(width(nested, 390)).toBeNull();
    expect(width(null as unknown as string, 390)).toBeNull();
  });

  it('says in the tip what the button will do, and how wide the window is', async () => {
    const source = (await import('node:fs')).readFileSync('web/src/app.js', 'utf8');
    const code = /function designWidth\(\) \{[\s\S]*?\n\}\nfunction renderFitToggle\(\) \{[\s\S]*?\n\}/.exec(source)![0];
    const tip = (html: string, innerWidth: number, fitted: boolean) => {
      const parts: Record<string, any> = {};
      const $ = (name: string) => (parts[name] ??= { classList: { toggle() {} }, textContent: '', setAttribute(key: string, value: string) { this[key] = value; } });
      new Function('html', 'shownWidth', 'fitted', '$', `${code} renderFitToggle();`)(html, () => innerWidth, fitted, $);
      if (parts['#fit-hint'].hidden) return null;
      // The button's name for screen readers is what it does, the words its tip shows.
      expect(parts['#fit-toggle']['aria-label']).toBe(parts['#fit-label'].textContent);
      return [parts['#fit-label'].textContent, parts['#fit-now'].textContent];
    };
    const flexible = renderFrame(`<div style={{ display: 'flex', flexDirection: 'column' }}><p>Hi</p></div>`, { width: 1520, height: 900 });
    expect(tip(flexible, 820, false)).toEqual(['Show at 1520 px', 'now 820']);
    expect(tip(flexible, 1920, false)).toEqual(['Show at 1520 px', 'now 1920']);
    expect(tip(flexible, 820, true)).toEqual(['Fit to window', '820 px']);
    expect(tip(byHand, 1920, false)).toBeNull();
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

  it('tells the page when the pointer comes and goes', () => {
    expect(renderFrame(`<div><p>Hi</p></div>`, { width: 390, height: 300 })).toContain("for(const t of['enter','leave'])");
  });

  it('forwards F from inside the preview', () => {
    expect(renderFrame(`<div><p>Hi</p></div>`, { width: 390, height: 300 })).toContain("KeyF:'mirror-fit'");
  });
});
