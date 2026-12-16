import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describeCalls, describeNotes, imageSize, prepareOut, readArguments, readConfig, slug } from '../scripts/check-render.mjs';
import { compare, diffImage, judge, overlayImage, TOLERANCE, toleranceAt } from '../scripts/render-diff.mjs';

type Paint = (x: number, y: number) => number[] | null;
// A made-up picture: `paint` gives a pixel's colour, or null for white.
function picture(width: number, height: number, paint: Paint = () => null) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([...(paint(x, y) ?? [255, 255, 255]), 255], (y * width + x) * 4);
  return { width, height, data };
}
const box = (left: number, top: number, size: number, colour = [20, 20, 20]): Paint => (x, y) => (x >= left && x < left + size && y >= top && y < top + size ? colour : null);
const both = (...paints: Paint[]): Paint => (x, y) => paints.reduce<number[] | null>((found, paint) => found ?? paint(x, y), null);
// The same numbers every run.
const random = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

describe('comparing the mirror with Paper’s screenshot', () => {
  it('finds nothing between a frame and itself, or a JPEG of it', () => {
    const frame = picture(200, 120, both(box(20, 20, 40), box(100, 30, 60, [59, 108, 246])));
    expect(compare(frame, frame)).toMatchObject({ changed: 0, spot: 0 });
    const next = random(7);
    const jpeg = { ...frame, data: frame.data.map((value, i) => (i % 4 === 3 ? value : value + Math.round((next() - 0.5) * 8))) };
    expect(compare(jpeg, frame)).toMatchObject({ changed: 0, spot: 0 });
  });

  it('lets an edge a pixel over pass, and not a layer 6 px over', () => {
    const paper = picture(200, 120, box(40, 40, 40));
    expect(compare(paper, picture(200, 120, box(41, 40, 40))).changed).toBe(0);
    const moved = compare(paper, picture(200, 120, box(46, 40, 40)));
    expect(moved.spot).toBeGreaterThan(TOLERANCE.spot);
    expect(judge(moved, null).pass).toBe(false);
  });

  // Strokes like small type at 2x, with smoothed edges, moved `dx` and `dy` px.
  const letters = Array.from({ length: 9 }, (_, i) => 8 + 16 * i);
  const STROKES = letters.flatMap((x) => [[x, 8, 3, 26], [x, 19, 10, 3], [x + 8, 8, 3, 12]]);
  const strokes = (dx: number, dy = 0, shapes = STROKES): Paint => (x, y) => {
    let ink = 0;
    for (const [left, top, width, height] of shapes) {
      ink += Math.max(0, Math.min(x + 1, left + dx + width) - Math.max(x, left + dx)) * Math.max(0, Math.min(y + 1, top + dy + height) - Math.max(y, top + dy));
    }
    const shade = Math.round(255 * (1 - Math.min(1, ink)));
    return ink ? [shade, shade, shade] : null;
  };

  it('lets text a fraction of a pixel over pass, but not letters of another shape or text a pixel over', () => {
    const ours = picture(320, 120, strokes(0));
    for (const [dx, dy] of [[0.5, 0], [0.25, 0.5], [-0.75, 0.25]]) {
      const result = compare(picture(320, 120, strokes(dx, dy)), ours, { scale: 2 });
      expect(result.spot).toBeLessThan(5);
      expect(judge(result, null).pass).toBe(true);
    }
    // As in another font: crossbars lower, or stems thinner.
    const lower = STROKES.map(([x, y, width, height], i) => (i % 3 === 1 ? [x, y + 5, width, height] : [x, y, width, height]));
    const thinner = STROKES.map(([x, y, width, height], i) => (i % 3 === 0 ? [x, y, width - 1, height] : [x, y, width, height]));
    for (const shapes of [lower, thinner]) {
      const result = compare(picture(320, 120, strokes(0.25, 0, shapes)), ours, { scale: 2 });
      expect(result.spot).toBeGreaterThan(TOLERANCE.spot);
    }
    // 1 px over, at 2x.
    expect(compare(picture(320, 120, strokes(2, 0)), ours, { scale: 2 }).spot).toBeGreaterThan(25);
  });

  it('fails a small thing gone from a big frame by its spot, though little of the frame differs', () => {
    const frame = [box(40, 40, 120), box(300, 300, 12)];
    const paper = picture(400, 400, both(...frame));
    const result = compare(paper, picture(400, 400, frame[0]));
    expect(result.changed).toBeLessThan(TOLERANCE.changed);
    expect(result.spot).toBeGreaterThan(TOLERANCE.spot);
    expect(result.at).toMatchObject({ width: 24, height: 24 });
    expect(judge(result, null).reasons).toEqual([expect.stringMatching(/of one spot differs \(10% allowed\)/)]);
  });

  it('finds a soft shadow that’s gone, but not a faint change in busy detail like text', () => {
    const card: Paint = (x, y) => (x >= 60 && x < 140 && y >= 40 && y < 80 ? [255, 255, 255] : [245, 245, 245]);
    const shadow: Paint = (x, y) => (x >= 50 && x < 150 && y >= 80 && y < 110 ? [238, 238, 238] : null);
    expect(judge(compare(picture(200, 140, both(shadow, card)), picture(200, 140, card)), null).pass).toBe(false);
    // Lines a pixel apart, like small type, a shade lighter in Paper.
    const lines = (dark: number): Paint => (x, y) => (y % 2 && x > 20 && x < 180 ? [dark, dark, dark] : null);
    expect(compare(picture(200, 140, lines(15)), picture(200, 140, lines(0)))).toMatchObject({ changed: 0, spot: 0 });
  });

  it('counts what only one of them has, and says when the size differs', () => {
    const result = compare(picture(100, 100), picture(100, 104));
    expect(result.changed).toBeCloseTo(100 * 400 / 10400);
    expect(judge(result, { paper: [100, 100], ours: [100, 104] }).reasons).toEqual([
      'Its size is 100 × 104, and 100 × 100 in Paper',
      expect.stringMatching(/^3\.85% of it differs \(1% allowed\)$/),
      expect.stringMatching(/^16\.67% of one spot differs \(10% allowed\)$/),
    ]);
  });

  it('allows a frame its own tolerance', () => {
    const scores = { changed: 3, spot: 30 };
    expect(judge(scores, null).pass).toBe(false);
    expect(judge(scores, null, { changed: 5, spot: 40 })).toEqual({ pass: true, reasons: [] });
    expect(judge(scores, { paper: [390, 844], ours: [390.4, 844] }, { changed: 5, spot: 40 }).pass).toBe(true);
  });

  it('draws what differs in red over Paper’s, and the two at half strength', () => {
    const paper = picture(2, 1, (x) => (x ? [0, 0, 0] : null));
    const ours = picture(2, 1);
    const diff = diffImage(paper, { width: 2, height: 1, mask: new Uint8Array([0, 1]) });
    expect([...diff.data.slice(0, 4)]).toEqual([255, 255, 255, 255]);
    expect([...diff.data.slice(4)]).toEqual([230, 40, 40, 255]);
    expect([...overlayImage(paper, ours).data.slice(4)]).toEqual([128, 128, 128, 255]);
  });
});

describe('the list of frames to check', () => {
  it('takes names or ids, with the defaults and each frame’s own tolerance and scale', () => {
    expect(readConfig(JSON.stringify({ tolerance: { spot: 30 }, frames: ['Home', { frame: '1AB-0', page: 'p2', scale: 1, tolerance: { changed: 4 } }] }))).toEqual({
      file: null,
      frames: [
        { frame: 'Home', page: null, scale: 2, tolerance: { ...TOLERANCE, spot: 30 } },
        { frame: '1AB-0', page: 'p2', scale: 1, tolerance: { ...TOLERANCE, spot: 30, changed: 4 } },
      ],
    });
  });

  it('allows more of a spot at 1x, where text drawn a little differently scores higher', () => {
    expect(TOLERANCE).toEqual({ changed: 1, spot: 10, size: 1 });
    expect(toleranceAt(1)).toEqual({ ...TOLERANCE, spot: 15 });
    expect(readConfig('{"scale":1,"frames":["A",{"frame":"B","scale":2}]}').frames.map(({ tolerance }) => tolerance.spot)).toEqual([15, 10]);
  });

  it('says what’s wrong with a list it can’t use', () => {
    expect(() => readConfig('{')).toThrow(/isn’t JSON/);
    expect(() => readConfig('{"frames":[]}')).toThrow(/needs "frames"/);
    expect(() => readConfig('{"frames":[{"page":"p"}]}')).toThrow('frames[0] needs "frame"');
    expect(() => readConfig('{"frames":["A"],"tolerance":{"colour":1}}')).toThrow('tolerance.colour isn’t a tolerance. They are changed, spot, size.');
    expect(() => readConfig('{"frames":[{"frame":"A","tolerance":{"spot":-1}}]}')).toThrow('frames[0].tolerance.spot is a number from 0 to 100.');
    expect(() => readConfig('{"frames":[{"frame":"A","tolerance":{"spot":1e9}}]}')).toThrow('frames[0].tolerance.spot is a number from 0 to 100.');
    expect(() => readConfig('{"frames":["A"],"scale":3}')).toThrow('scale is 1 or 2.');
  });

  it('reads the command line, and says what’s missing from it', () => {
    expect(readArguments(['--config', 'a.json', '--out', 'out', '--max-calls', '20'])).toEqual({ config: resolve('a.json'), out: resolve('out'), maxCalls: 20 });
    expect(readArguments([]).maxCalls).toBe(Infinity);
    expect(() => readArguments(['--out'])).toThrow('--out needs a folder after it.');
    expect(() => readArguments(['--config', '--out', 'x'])).toThrow('--config needs a file after it.');
    expect(() => readArguments(['--max-calls', 'lots'])).toThrow(/--max-calls is a whole number, 2 or more/);
    expect(() => readArguments(['--max-calls', '1'])).toThrow(/2 or more/);
    expect(() => readArguments(['--outt', 'x'])).toThrow('--outt isn’t an option.');
  });

  it('names a frame’s folder in plain letters', () => {
    expect(slug('Ünïcödé / Home')).toBe('unicode-home');
    expect(slug('🎉')).toBe('frame');
  });

  it('ships an example with made-up frames only', () => {
    const example = readConfig(readFileSync(new URL('../render-check.example.json', import.meta.url), 'utf8'));
    expect(example.frames.map(({ frame }) => frame).every((name) => name.startsWith('Example frame'))).toBe(true);
    expect(example.frames[0].tolerance).toEqual(TOLERANCE);
    // A frame added at 1x still gets the 1x allowance.
    const list = JSON.parse(readFileSync(new URL('../render-check.example.json', import.meta.url), 'utf8'));
    expect(readConfig(JSON.stringify({ ...list, frames: [...list.frames, { frame: 'Example frame at 1x', scale: 1 }] })).frames.at(-1).tolerance).toEqual(toleranceAt(1));
    expect(readFileSync(new URL('../.gitignore', import.meta.url), 'utf8').split('\n')).toEqual(expect.arrayContaining(['render-check.json', 'render-check/']));
  });
});

describe('Paper’s pictures and calls', () => {
  it('reads the size of a JPEG or PNG from its header', () => {
    const png = Buffer.alloc(33);
    png.writeUInt32BE(0x89504e47, 0);
    png.writeUInt32BE(780, 16);
    png.writeUInt32BE(1688, 20);
    expect(imageSize(png)).toEqual({ width: 780, height: 1688 });
    // Start, an APP0 block of 16 bytes, then the frame's header: 8 bits, 1688 high, 780 wide.
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...Array(14).fill(0), 0xff, 0xc0, 0x00, 0x11, 0x08, 0x06, 0x98, 0x03, 0x0c, 0x03]);
    expect(imageSize(jpeg)).toEqual({ width: 780, height: 1688 });
    expect(imageSize(Buffer.from('not a picture'))).toBeNull();
  });

  it('counts the calls Paper counts', () => {
    expect(describeCalls({ get_jsx: 2, get_screenshot: 2 })).toBe('4 counted Paper calls (get_jsx 2, get_screenshot 2)');
    expect(describeCalls({})).toBe('0 counted Paper calls');
    expect(describeCalls({ get_jsx: 1 }, { get_screenshot: 1 })).toBe('1 counted Paper call (get_jsx 1), and 1 more Paper didn’t answer, which it may have counted');
  });

  it('says which layers are Paper’s own pictures, and when it compared at 1x', () => {
    expect(describeNotes({ pictures: { count: 4, share: 23.6, without: 1 }, scale: 2, changed: 0 })).toEqual([
      '4 layers are shown as Paper’s own pictures (24% of the frame): there, Paper is compared with itself.',
      '1 more layer the mirror can’t draw had no picture (Paper gives 4 a frame), and is drawn as the mirror can.',
    ]);
    expect(describeNotes({ pictures: { count: 0, share: 0, without: 0 }, scale: 1, changed: 0 })).toEqual(['Compared at 1x, where a swapped font (like Arial for Helvetica), one wrong letter, something moved by 1 px, text a shade darker or lighter, or a layer at 90% opacity can pass.']);
  });

  it('names the hosts of the images the mirror leaves out, once the frame was compared', () => {
    expect(describeNotes({ leftOut: ['upload.wikimedia.org'], scale: 2, changed: 0.76 })).toEqual(['An image from upload.wikimedia.org is left out, as the mirror leaves it out: it shows only images from Paper.']);
    expect(describeNotes({ leftOut: ['a.example', 'b.example', 'c.example'], scale: 2, changed: 1 })).toEqual(['Images from a.example, b.example and c.example are left out, as the mirror leaves them out: it shows only images from Paper.']);
    expect(describeNotes({ leftOut: ['a.example', 'b.example', 'c.example', 'd.example', 'e.example'], scale: 2, changed: 1 })).toEqual(['Images from a.example, b.example and 3 more hosts are left out, as the mirror leaves them out: it shows only images from Paper.']);
    // Not compared: there's no score for it to explain.
    expect(describeNotes({ leftOut: ['upload.wikimedia.org'], scale: 2 })).toEqual([]);
  });
});

describe('the report’s folder', () => {
  let folder: string;
  beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'pm-render-out-')); });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  it('makes a new folder, and takes an empty one', async () => {
    expect(await prepareOut(join(folder, 'new', 'report'))).toEqual([]);
    expect(readdirSync(join(folder, 'new', 'report'))).toEqual(['.render-check']);
    mkdirSync(join(folder, 'empty'));
    expect(await prepareOut(join(folder, 'empty'))).toEqual([]);
    // Finder leaves .DS_Store in a folder you only opened.
    mkdirSync(join(folder, 'opened'));
    writeFileSync(join(folder, 'opened', '.DS_Store'), 'finder');
    expect(await prepareOut(join(folder, 'opened'))).toEqual([]);
    expect(readFileSync(join(folder, 'opened', '.DS_Store'), 'utf8')).toBe('finder');
  });

  it('writes its list of what it made in place of a link, not through it', async (context) => {
    const outside = join(folder, 'outside.txt');
    writeFileSync(outside, 'not the check’s');
    mkdirSync(join(folder, 'out'));
    // Windows links a file only for an administrator or in Developer Mode.
    try { symlinkSync(outside, join(folder, 'out', '.render-check'), 'file'); } catch (error) {
      if (process.platform === 'win32' && (error as NodeJS.ErrnoException).code === 'EPERM') return context.skip();
      throw error;
    }
    expect(await prepareOut(join(folder, 'out'))).toEqual([]);
    expect(readFileSync(outside, 'utf8')).toBe('not the check’s');
    expect(lstatSync(join(folder, 'out', '.render-check')).isSymbolicLink()).toBe(false);
  });

  it('won’t use a folder with other things in it, or a file', async () => {
    mkdirSync(join(folder, '01-my-invoices'));
    writeFileSync(join(folder, '01-my-invoices', 'tax.pdf'), 'mine');
    writeFileSync(join(folder, 'index.html'), 'mine');
    await expect(prepareOut(folder)).rejects.toThrow(/has other things in it, so the report won’t go there/);
    expect(readdirSync(folder).sort()).toEqual(['01-my-invoices', 'index.html']);
    await expect(prepareOut(join(folder, 'index.html'))).rejects.toThrow(/is a file/);
  });

  it('refuses a folder called index.html before asking Paper anything, also one its list claims', async () => {
    writeFileSync(join(folder, '.render-check'), JSON.stringify({ entries: ['index.html'] }));
    mkdirSync(join(folder, 'index.html'));
    writeFileSync(join(folder, 'index.html', 'notes.md'), 'mine');
    await expect(prepareOut(folder)).rejects.toThrow(`${folder} has a folder called index.html, where the report goes. Take it away, or name another folder with --out.`);
    expect(readFileSync(join(folder, 'index.html', 'notes.md'), 'utf8')).toBe('mine');
  });

  it('gives back only what an earlier run listed as its own', async () => {
    writeFileSync(join(folder, '.render-check'), JSON.stringify({ entries: ['01-home', '100-frame-100', 'index.html', '../outside', 'notes.md', 7] }));
    expect(await prepareOut(folder)).toEqual(['01-home', '100-frame-100', 'index.html']);
  });
});
