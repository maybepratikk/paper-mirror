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
    expect(html).toMatch(/@media \(max-width:\d+px\)/);
    expect(fit(html)).toBeNull();
  });

  it('flags layers pinned at fixed positions', () => {
    const pinned = [40, 300, 600].map((left) => `<div style={{ position: 'absolute', left: ${left}, top: 80, width: 200, height: 120 }} />`).join('');
    const html = renderFrame(shell(pinned), { width: 1440, height: 900 });
    expect(fit(html)).toBe('pinned');
  });

  it('flags a fixed layout', () => {
    const html = renderFrame(`<div style={{ width: 1440, height: 600 }}><p>Hi</p></div>`, { width: 1440, height: 600 });
    expect(fit(html)).toBe('fixed');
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
    expect(html).not.toMatch(/@media \(max-width/);
  });
});
