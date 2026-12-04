import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderFrame } from '../bridge/render.mjs';
import { hasBrowser, openBrowser } from './browser';

// Made-up designs, the way Paper exports them: at exact sizes. A name is the
// layer's id, to find it in the page.
const box = (name: string, style: object, ...kids: string[]) => `<div${name && ` id="${name}"`} style={${JSON.stringify({ boxSizing: 'border-box', ...style })}}>${kids.join('')}</div>`;
const row = (name: string, style: object, ...kids: string[]) => box(name, { display: 'flex', ...style }, ...kids);
const column = (name: string, style: object, ...kids: string[]) => box(name, { display: 'flex', flexDirection: 'column', ...style }, ...kids);
const placed = (name: string, left: number, top: number, width: number, height: number, ...kids: string[]) => box(name, { position: 'absolute', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }, ...kids);
const text = (words: string) => box('', { fontFamily: 'Arial, sans-serif', fontSize: '14px', lineHeight: '20px' }, words);
const side = (name: string, height: number) => column(name, { width: '240px', height: `${height}px`, flexShrink: 0, justifyContent: 'space-between' }, text('Home'), box('account', { height: '40px' }));
const frame = (width: number, height: number, style: object, ...kids: string[]) => renderFrame(box('frame', { width: `${width}px`, height: `${height}px`, overflow: 'clip', ...style }, ...kids), { width, height });
const flex = { display: 'flex' };
const down = { display: 'flex', flexDirection: 'column' };
const relative = { position: 'relative' };

describe.skipIf(!hasBrowser)('frames in a window taller than the design', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  beforeAll(async () => { browser = await openBrowser(); }, 60000);
  afterAll(() => browser?.close());

  const look = (names: string[]) => Object.fromEntries(names.map((name) => {
    const { top, bottom } = document.getElementById(name)!.getBoundingClientRect();
    return [name, [Math.round(top), Math.round(bottom)]];
  }));
  // Where each layer starts and ends: at the design's size, and 500px taller.
  async function both(html: string, names: string[], [width, height]: [number, number] = [1440, 900]) {
    await browser.show(html, width);
    await browser.resize(width, height);
    const design = await browser.run(look, names);
    await browser.resize(width, height + 500);
    expect(await browser.run(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
    return [design, await browser.run(look, names)];
  }

  it('takes an app’s panel down to the bottom, under its tabs too, and leaves what’s in it in place', async () => {
    const html = frame(1440, 900, flex, side('side', 900), column('main', { flex: 1, height: '900px', gap: '8px', paddingBlock: '8px' },
      row('tabs', { width: 'fit-content' }, row('', { height: '28px' }, text('Portfolio'))),
      // Cut off by the frame: the tabs came later.
      column('panel', { height: '884px', flexShrink: 0 }, row('title', { height: '48px', flexShrink: 0 }, text('Overview')),
        column('cards', { gap: '12px', padding: '16px' }, box('chart', { height: '422px' }), box('table', { height: '370px' })))));
    const [design, tall] = await both(html, ['side', 'account', 'panel', 'chart', 'table']);
    expect(design).toEqual({ side: [0, 900], account: [860, 900], panel: [44, 928], chart: [108, 530], table: [542, 912] });
    expect(tall).toEqual({ side: [0, 1400], account: [1360, 1400], panel: [44, 1392], chart: [108, 530], table: [542, 912] });
  }, 60000);

  it('cuts nothing off that the design doesn’t: a panel that goes on below its column, the line around it', async () => {
    const html = frame(1440, 1087, flex, side('side', 900), column('main', { flex: 1, height: '900px', gap: '8px', paddingBlock: '8px' },
      row('tabs', { height: '28px', flexShrink: 0 }, text('Portfolio')), column('panel', { height: '884px', flexShrink: 0, boxShadow: '#FFFFFF14 0px 0px 0px 1px' }, text('Overview'))));
    const [design, tall] = await both(html, ['side', 'panel'], [1440, 1087]);
    expect([design, tall]).toEqual([{ side: [0, 900], panel: [44, 928] }, { side: [0, 900], panel: [44, 928] }]);
    expect(await browser.run(() => [document.elementFromPoint(700, 915)?.id, getComputedStyle(document.getElementById('main')!).overflow])).toEqual(['panel', 'visible']);
  }, 60000);

  it('does it for an app that’s as high as what’s in it, and for columns that end just above the bottom', async () => {
    const app = (style: object, sideHigh: number) => frame(1440, 936, { ...flex, height: undefined, ...style }, side('side', sideHigh), column('main', { flex: 1, height: 'fit-content', gap: '8px', paddingBlock: '8px' },
      row('tabs', { height: '28px', flexShrink: 0 }, text('Portfolio')), column('panel', { height: '884px', flexShrink: 0 }, text('Overview'))));
    const [design, tall] = await both(app({}, 900), ['frame', 'side', 'account', 'main', 'panel'], [1440, 936]);
    expect(design).toEqual({ frame: [0, 936], side: [0, 900], account: [860, 900], main: [0, 936], panel: [44, 928] });
    expect(tall).toEqual({ frame: [0, 1436], side: [0, 1400], account: [1360, 1400], main: [0, 1436], panel: [44, 1428] });
    // Much shorter isn't a column down to the bottom.
    expect((await both(app({ height: '936px' }, 600), ['side', 'panel'], [1440, 936]))[1]).toEqual({ side: [0, 600], panel: [44, 1428] });
    const [, bar] = await both(frame(1440, 936, down, row('bar', { height: '48px', flexShrink: 0 }, text('Untitled')),
      row('columns', { height: '852px' }, side('side', 852), column('main', { flex: 1, height: '852px' }, text('Page')))), ['bar', 'columns', 'side', 'main'], [1440, 936]);
    expect(bar).toEqual({ bar: [0, 48], columns: [48, 1400], side: [48, 1400], main: [48, 1400] });
    // On a phone they're under each other, without that space between them.
    await browser.show(app({}, 900), 390);
    const { main, side: below, frame: all } = await browser.run(look, ['main', 'side', 'frame']);
    expect([below[0], below[1]]).toEqual([main[1], all[1]]);
  }, 60000);

  it('does the same under a title bar, and in columns that start at the top', async () => {
    const [, editor] = await both(frame(1440, 900, down, row('bar', { height: '48px', flexShrink: 0 }, text('Untitled')),
      row('columns', { flexGrow: 1, height: '852px' }, side('side', 852), box('canvas', { ...relative, flexGrow: 1, height: '852px' }, placed('card', 160, 200, 400, 300), placed('tools', 500, 788, 200, 48)))), ['bar', 'side', 'canvas', 'card', 'tools']);
    expect(editor).toEqual({ bar: [0, 48], side: [48, 1400], canvas: [48, 1400], card: [248, 548], tools: [1336, 1384] });
    const [, start] = await both(frame(1440, 900, { ...flex, alignItems: 'flex-start' }, side('side', 900), column('main', { flexGrow: 1, height: '900px' }, text('Projects'))), ['side', 'main']);
    expect(start).toEqual({ side: [0, 1400], main: [0, 1400] });
  }, 60000);

  it('keeps the middle in the middle, and a footer at the bottom', async () => {
    const [design, login] = await both(frame(1440, 900, { ...down, alignItems: 'center', justifyContent: 'center' }, box('card', { width: '400px', height: '300px' })), ['card']);
    expect([design, login]).toEqual([{ card: [300, 600] }, { card: [550, 850] }]);
    const [, page] = await both(frame(1440, 900, down, row('bar', { height: '72px' }), column('text', { flexGrow: 1 }, text('Privacy')), box('footer', { height: '160px' })), ['bar', 'footer']);
    expect(page).toEqual({ bar: [0, 72], footer: [1240, 1400] });
  }, 60000);

  it('does that for what’s placed by hand in the frame itself', async () => {
    const [, dialog] = await both(frame(1440, 900, { ...flex, ...relative }, side('side', 900), column('', { flexGrow: 1 }, text('Projects')),
      placed('backdrop', 0, 0, 1440, 900), placed('dialog', 480, 250, 480, 400)), ['backdrop', 'dialog']);
    expect(dialog).toEqual({ backdrop: [0, 1400], dialog: [500, 900] });
    const [, drawer] = await both(frame(1440, 900, { ...down, ...relative }, text('Projects'), placed('drawer', 1032, 8, 400, 884), placed('help', 24, 828, 48, 48)), ['drawer', 'help']);
    expect(drawer).toEqual({ drawer: [8, 1392], help: [1328, 1376] });
    const [, high] = await both(frame(1440, 900, { ...flex, ...relative }, side('side', 900), column('', { flexGrow: 1 }), placed('dialog', 480, 40, 480, 820)), ['dialog']);
    expect(high).toEqual({ dialog: [290, 1110] });
    const [design, bands] = await both(frame(1440, 900, relative, placed('bar', 0, 0, 1440, 72), placed('body', 0, 72, 1440, 748), placed('footer', 0, 820, 1440, 80)), ['bar', 'body', 'footer']);
    expect(design).toEqual({ bar: [0, 72], body: [72, 820], footer: [820, 900] });
    expect(bands).toEqual({ bar: [0, 72], body: [72, 1320], footer: [1320, 1400] });
  }, 60000);

  it('doesn’t pull a drawing apart, or stretch one card among others', async () => {
    const bars = [300, 700, 500, 200];
    const chart = box('plot', { ...relative, width: '1200px', height: '844px' }, ...bars.map((high, at) => placed(`bar${at}`, at * 180, 824 - high, 120, high)));
    const [design, tall] = await both(frame(1440, 900, flex, side('side', 900), column('main', { flexGrow: 1, height: '900px' }, box('', { height: '56px' }), chart)), bars.map((_, at) => `bar${at}`));
    expect(tall).toEqual(design);
    const cards = await both(frame(1440, 900, { ...down, gap: '20px', padding: '20px' }, box('a', { height: '300px' }), box('b', { height: '400px' }), box('c', { height: '120px' })), ['a', 'b', 'c']);
    expect(cards[1]).toEqual(cards[0]);
  }, 60000);

  it('leaves a part of a page as high as it is', async () => {
    await browser.show(frame(1440, 64, { ...flex, alignItems: 'center' }, box('logo', { width: '80px', height: '24px' }), box('', { flexGrow: 1 }), text('Sign in')), 1440);
    expect(await browser.run(look, ['frame', 'logo'])).toEqual({ frame: [0, 64], logo: [20, 44] });
  }, 60000);

  it('fills a phone with a phone’s screen, but not a wide window when it stays narrow there', async () => {
    const html = frame(390, 844, { ...down, alignItems: 'center', justifyContent: 'space-between' }, box('list', { width: '342px', height: '400px' }), box('tabs', { width: '342px', height: '64px' }));
    const [design, tall] = await both(html, ['tabs'], [390, 844]);
    expect([design, tall]).toEqual([{ tabs: [780, 844] }, { tabs: [1280, 1344] }]);
    await browser.resize(1440, 1344);
    expect(await browser.run(look, ['tabs'])).toEqual({ tabs: [780, 844] });
  }, 60000);

  it('follows the window’s height in a narrower one too, where it piles up', async () => {
    const html = frame(1440, 900, relative, placed('bar', 0, 0, 1440, 72), box('body', { ...flex, position: 'absolute', left: '0px', top: '72px', width: '1440px', height: '828px' }, side('side', 828), column('main', { flexGrow: 1, height: '828px' }, text('Projects'))));
    await browser.show(html, 390);
    for (const height of [1200, 700]) {
      await browser.resize(390, height);
      const { main, side: below } = await browser.run(look, ['main', 'side']);
      expect(main[0]).toBe(72);
      expect(main[1] - main[0]).toBeGreaterThanOrEqual(360);
      expect(below).toEqual([main[1], height]);
    }
    expect(browser.errors).toEqual([]);
  }, 60000);

  it('keeps a dialog placed by hand in the middle of a narrower window, with space around it', async () => {
    const html = frame(1440, 900, { ...flex, ...relative }, side('side', 900), column('', { flexGrow: 1 }, text('Projects')), placed('dialog', 400, 300, 640, 300, text('Delete this project?')));
    const sides = () => { const { left, right } = document.getElementById('dialog')!.getBoundingClientRect(); return [left, innerWidth - right]; };
    await browser.show(html, 820);
    expect(await browser.run(sides)).toEqual([90, 90]);
    await browser.resize(390);
    expect(await browser.run(sides)).toEqual([16, 16]);
  }, 60000);
});
