import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FrameCode } from '../bridge/frame-code.mjs';
import { renderFrame } from '../bridge/render.mjs';

// A frame with text of several lines, spans, a card, a button, an icon, small
// print and a badge at a fixed place, and each of its layers on its own, as
// Paper Desktop 0.5.19 exports them.
const { id, frame, layers } = JSON.parse(readFileSync(new URL('./fixtures/frame-and-layers.json', import.meta.url), 'utf8')) as { id: string, frame: string, layers: Record<string, string> };
const code = new FrameCode(frame);
const layer = (content: string) => Object.keys(layers).filter((key) => layers[key].includes(content)).sort((a, b) => layers[a].length - layers[b].length)[0];
const card = Object.keys(layers).find((key) => /width: '300px'/.test(layers[key]))!;
const badge = layer('#22AA66');

describe('one layer of a frame', () => {
  it('is written as inside its frame, so nothing looks edited', () => {
    expect(Object.keys(layers)).toHaveLength(13);
    for (const [key, text] of Object.entries(layers)) expect(code.with(key, text), key).toBe(code);
  });

  it('is put in exactly as a new export of the whole frame would have it', () => {
    const edits: [string, string, string][] = [
      [layer('Save'), "color: '#FFFFFF'", "color: '#FFCC00'"],
      [layer('Small print'), 'Small print', 'Smaller print'],
      [layer('second, indented'), '<br />fourth', '<br />third<br />fourth'],
      [badge, "left: '560px'", "left: '12px'"],
      [card, "gap: '12px'", "gap: '20px'"],
      [card, 'A card', 'The card'],
      [layer('M4 12h16M12 4v16'), '#111111', '#FF0000'],
    ];
    for (const [key, from, to] of edits) {
      expect(layers[key]).toContain(from);
      const edited = code.with(key, layers[key].replace(from, to))!;
      const at = frame.indexOf(`id="${key}"`);
      expect(edited.text).toBe(frame.slice(0, at) + frame.slice(at).replace(from, to));
      // and put back
      expect(edited.with(key, layers[key])!.text).toBe(frame);
    }
  });

  it('keeps a 12px size you gave it', () => {
    for (const words of ['Save', '<span style={{ fontWeight: 700 }}>Save</span>', '<br />']) {
      const before = new FrameCode(frame.replace("fontSize: '14px', lineHeight: '20px' }}>\n          Save", `}}>\n          ${words}`));
      const text = layers[layer('Save')].replace("fontSize: '14px', lineHeight: '20px'", "fontSize: '12px', lineHeight: '16px'").replace('Save', words);
      expect(before.with(layer('Save'), text)!.text).toContain(`fontSize: '12px', lineHeight: '16px' }}>\n          ${words}`);
    }
  });

  it('that only holds an icon gets a size and line height from Paper, which go too', () => {
    const box = new FrameCode(`(\n    <div id="f">\n      <div id="b" style={{ gap: '4px' }}>\n        <svg id="i" />\n      </div>\n    </div>\n  )`);
    expect(box.with('b', `(\n    <div id="b" style={{ fontSize: '12px', gap: '4px', lineHeight: '16px' }}>\n      <svg id="i" />\n    </div>\n  )`)).toBe(box);
  });

  it('is left out when looking for edits elsewhere', () => {
    const edited = code.with(card, layers[card].replace('A card', 'The card'))!;
    expect(edited.without([card])).toBe(code.without([card]));
    expect(edited.without([badge, layer('A card'), card])).toBe(code.without([card, badge]));
    expect(edited.without([badge])).not.toBe(code.without([badge]));
    expect(code.without(['9Z-9'])).toBe(code.source);
  });

  it('can lose all its styles', () => {
    const edited = code.with(card, layers[card].replace(/style=\{\{[^}]*\}\}/, "style={{ fontSynthesis: 'none', MozOsxFontSmoothing: 'grayscale', overflowWrap: 'anywhere', WebkitFontSmoothing: 'antialiased' }}"))!;
    expect(edited.text).toContain(`<div id="${card}">\n`);
  });

  it('shows in the preview', () => {
    const size = { width: 720, height: 640 };
    const edited = code.with(layer('Save'), layers[layer('Save')].replace('Save', 'Saved'))!;
    expect(renderFrame(edited.text, size)).toBe(renderFrame(frame, size).replace('>Save<', '>Saved<').replace(/\bSave\b/, 'Saved'));
  });
});

describe('what can’t be put in', () => {
  it('is a layer the frame doesn’t have, another layer, or something that isn’t one', () => {
    expect(code.has('9Z-9')).toBe(false);
    expect(code.with('9Z-9', '<div id="9Z-9" />')).toBeNull();
    for (const text of ['', 'not code <', '<div id="9Z-9" />', '<><div id="a" /></>', '"text"']) expect(code.with(badge, text)).toBeNull();
    expect(code.has(id)).toBe(true);
  });

  it('is a shader the frame has none of, or under another name', () => {
    const importing = (names: string, jsx: string) => `import { ${names} } from '@paper-design/shaders-react';\n\n${jsx}`;
    const shader = (props: string) => `<Water id="s" speed={${props}} />`;
    const withShader = new FrameCode(importing('Water', `(\n    <div id="f">\n      ${shader('1')}\n      <div id="t" />\n    </div>\n  )`));
    const edited = withShader.with('s', importing('Water', shader('2')))!;
    expect(edited.text).toBe(withShader.text.replace('{1}', '{2}'));
    expect(withShader.with('s', importing('Water', shader('1')))).toBe(withShader);
    expect(withShader.with('t', importing('Warp', '<Warp id="t" />'))).toBeNull();
    expect(withShader.with('s', importing('Warp as Water', shader('1')))).toBeNull();
  });

  it('is anything in a frame the preview shows as a picture', () => {
    expect(() => new FrameCode('export default function () { return null }')).toThrow();
    expect(() => new FrameCode(null as any)).toThrow();
  });
});
