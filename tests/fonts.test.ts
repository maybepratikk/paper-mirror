import { describe, expect, it } from 'vitest';
import { renderFrame } from '../bridge/render.mjs';

const frame = `<div style={{ fontFamily: '"Geist", system-ui, sans-serif' }}>
  <p style={{ fontFamily: '"JetBrains Mono", monospace', fontWeight: 500 }}>code</p>
  <p style={{ fontFamily: 'Geist', fontWeight: 'bold', fontStyle: 'italic' }}>bold</p>
  <p style={{ fontFamily: 'system-ui, sans-serif' }}>system</p>
  <p style={{ fontFamily: '-apple-system, Helvetica' }}>apple</p>
  <p style={{ fontFamily: 'var(--font-display)' }}>token</p>
</div>`;
const tokens = [{ name: '--font-display', value: '"Instrument Serif", serif' }];

describe('fonts in the preview', () => {
  it('loads the fonts the frame uses, with their weights and italics, in one stylesheet', () => {
    const html = renderFrame(frame, { width: 390, height: 300 }, tokens);
    const link = /<link rel="stylesheet" href="([^"]+)">/.exec(html)?.[1];
    expect(link).toBe('https://fonts.bunny.net/css?family=geist:400,700i%7Cinstrument-serif:400%7Cjetbrains-mono:500&display=swap');
  });

  it('allows only the font host in the frame policy', () => {
    const html = renderFrame(frame, { width: 390, height: 300 }, tokens);
    expect(html).toContain("style-src 'unsafe-inline' https://fonts.bunny.net; font-src https://fonts.bunny.net;");
  });

  it('adds nothing for system fonts, and can be turned off', () => {
    const system = '<div style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}><p>Hi</p></div>';
    for (const html of [renderFrame(system, { width: 100, height: 100 }), renderFrame(frame, { width: 100, height: 100 }, [], { loadFonts: false })]) {
      expect(html).not.toContain('fonts.bunny.net');
      expect(html).not.toContain('font-src');
    }
  });

  it('ignores font names that could break out of the URL', () => {
    const odd = `<div style={{ fontFamily: '"Evil&quot;><script>", serif' }}><p style={{ fontFamily: 'a|b' }}>x</p></div>`;
    expect(renderFrame(odd, { width: 100, height: 100 })).not.toContain('fonts.bunny.net');
  });
});
