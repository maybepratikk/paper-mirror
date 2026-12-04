import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { frameNarrow } from '../bridge/frame-narrow.mjs';
import { renderFrame } from '../bridge/render.mjs';
import { hasBrowser, openBrowser } from './browser';

describe('which cards share a line', () => {
  const { divide, share } = new Function('document', `return ${frameNarrow}()`)({ createRange: () => ({}) });
  const cards = (...sizes: [number, number][]) => sizes.map(([width, need]) => ({ width, need }));
  const lines = (room: number, gap: number, ...sizes: [number, number][]) => divide(cards(...sizes), room, gap).map((line: unknown[]) => line.length).join('+');

  it('makes a grid of cards of the same size', () => {
    const four: [number, number][] = Array(4).fill([300, 200]);
    expect(lines(900, 16, ...four)).toBe('4');
    expect(lines(700, 16, ...four)).toBe('2+2'); // not 3+1
    expect(lines(300, 16, ...four)).toBe('1+1+1+1');
    expect(lines(700, 0, ...Array(7).fill([120, 150]))).toBe('4+3');
  });

  it('otherwise uses as few lines as it can, about equally full', () => {
    expect(lines(600, 0, [600, 400], [200, 150], [200, 150])).toBe('1+2');
    expect(lines(600, 0, [200, 150], [200, 150], [600, 400])).toBe('2+1');
    expect(lines(100, 0, [600, 400], [200, 150])).toBe('1+1');
  });

  it('shares the width in proportion to the design, with room for what each one needs', () => {
    const widths = (room: number, ...sizes: [number, number][]) => { const all = cards(...sizes); const found = share(all, room); return all.map((card) => Math.round(found.get(card))); };
    expect(widths(600, [300, 100], [300, 100])).toEqual([300, 300]);
    expect(widths(600, [900, 100], [300, 200])).toEqual([400, 200]);
  });
});

// Made-up designs, the way Paper exports them: exact sizes, and words that may
// break after any letter.
const css = (style: object) => `style={${JSON.stringify({ boxSizing: 'border-box', ...style })}}`;
let ids = 0;
const box = (style: object, ...kids: string[]) => `<div id="${++ids}-0" ${css(style)}>${kids.join('')}</div>`;
const row = (style: object, ...kids: string[]) => box({ display: 'flex', ...style }, ...kids);
const column = (style: object, ...kids: string[]) => box({ display: 'flex', flexDirection: 'column', ...style }, ...kids);
const text = (words: string, size = 14, style = {}) => box({ fontFamily: 'Arial, sans-serif', fontSize: `${size}px`, lineHeight: `${Math.round(size * 1.4)}px`, ...style }, words);
const button = (label: string) => row({ alignItems: 'center', height: '36px', paddingInline: '14px', backgroundColor: '#eeeeee' }, text(label));
const root = { overflowWrap: 'anywhere', backgroundColor: '#ffffff' };
const sentence = 'Everything your team needs to plan the next version, without another meeting about it.';

const card = (name: string, label: string) => column({ flexGrow: 1, flexBasis: '0px', gap: '8px', padding: '20px', backgroundColor: '#f4f4f5' }, text(label, 18, { fontWeight: 600 }).replace('id="', `data-name="${name}" id="`), text(sentence));
const landing = (title = 'Reimbursements without the spreadsheets') => {
  ids = 0;
  return renderFrame(column({ ...root, width: '1440px', height: '1200px' },
    column({ height: '48px', flexShrink: 0, justifyContent: 'center', paddingInline: '80px', backgroundColor: '#eeeeee' }, text(sentence, 16).replace('id="', 'data-name="banner" id="')),
    row({ alignItems: 'center', justifyContent: 'space-between', height: '72px', paddingInline: '80px' }, text('Northwind', 18), row({ gap: '32px' }, ...['Product', 'Solutions', 'Customers', 'Documentation'].map((item) => text(item))), button('Start for free')),
    column({ alignItems: 'center', gap: '24px', padding: '96px 80px' }, text(title, 72, { width: '960px', textAlign: 'center', fontWeight: 700 }).replace('id="', 'data-name="title" id="'), text(sentence, 20, { width: '560px', textAlign: 'center' })),
    row({ gap: '24px', paddingInline: '80px' }, card('a', 'Roadmaps'), card('b', 'Cross-functional planning'), card('c', 'Reports')),
    row({ justifyContent: 'space-between', padding: '80px' }, ...['Product', 'Company', 'Resources', 'Legal'].map((label) => column({ gap: '8px', width: '200px' }, text(label).replace('id="', 'data-name="footer" id="'), text('Getting started'), text('Security and compliance')))),
  ), { width: 1440, height: 1200 });
};
const line = (path: string, ...numbers: string[]) => row({ alignItems: 'center', justifyContent: 'space-between', height: '32px', paddingInline: '12px' },
  text(path, 14, { flexGrow: 1, flexBasis: '0px' }).replace('id="', 'data-name="path" id="'), ...numbers.map((number) => text(number, 14, { width: '72px', flexShrink: 0, textAlign: 'right' }).replace('id="', 'data-name="number" id="')));
const stat = (label: string, value: string) => column({ flexGrow: 1, flexBasis: '0px', height: '88px', padding: '16px' }, text(label), text(value, 28, { fontWeight: 600 }).replace('id="', 'data-name="stat" id="'));
const dashboard = () => {
  ids = 0;
  return renderFrame(row({ ...root, width: '1440px', height: '900px' },
    column({ width: '240px', height: '900px', flexShrink: 0, padding: '16px', gap: '8px' }, ...['Overview', 'Live visitors', 'Settings'].map((item) => text(item))),
    column({ flexGrow: 1, height: '900px', padding: '16px', gap: '16px' },
      row({ alignItems: 'center', justifyContent: 'space-between', height: '48px' }, text('Overview', 20), button('Last 30 days')),
      row({ height: '88px', border: '1px solid #dddddd' }, stat('Visitors', '2,131'), stat('Pageviews', '11,906'), stat('Time per visit', '2m 14s'), stat('Bounce rate', '41%')),
      column({ height: '160px', border: '1px solid #dddddd' }, line('Pages', 'People', 'Views', 'Time'), line('/', '2,847', '4,102', '0m 48s'), line('/writing/everything-about-concentric-corners', '1,392', '2,018', '1m 36s'), line('/work', '684', '942', '3m 22s'), line('/contact', '197', '231', '0m 39s')),
    )), { width: 1440, height: 900 });
};
// Apps with panels as high as the screen.
const side = (width: number, ...items: string[]) => column({ width: `${width}px`, height: '900px', flexShrink: 0, justifyContent: 'space-between', padding: '12px', backgroundColor: '#f7f7f8' }, column({ gap: '8px' }, ...items.map((item) => text(item))), text('Sign out'));
const named = (name: string, html: string) => html.replace('id="', `data-name="${name}" id="`);
const app = (...panels: string[]) => renderFrame(row({ ...root, width: '1440px', height: '900px', overflow: 'clip' }, ...panels), { width: 1440, height: 900 });
const main = (...inside: string[]) => named('main', column({ flexGrow: 1, height: '900px' }, ...inside));
const article = () => column({ padding: '24px', gap: '16px' }, text('Order 1204', 20), text(sentence), text(sentence));
const apps = {
  sidebar: () => { ids = 0; return app(named('other', side(240, 'Home', 'Inbox')), main(article())); },
  inset: () => { ids = 0; return app(named('other', side(240, 'Home', 'Inbox')), named('main', column({ flexGrow: 1, height: '900px', padding: '8px' }, column({ height: '884px', flexShrink: 0, border: '1px solid #dddddd' }, article())))); },
  'icon rail and sidebar': () => { ids = 0; return app(named('rail', column({ width: '56px', height: '900px', flexShrink: 0, backgroundColor: '#222222' }, box({ width: '24px', height: '24px' }))), named('other', side(240, 'Home', 'Inbox')), main(article())); },
  'list and detail': () => { ids = 0; return app(side(220, 'Home'), row({ flexGrow: 1, height: '900px' }, named('other', column({ width: '380px', height: '900px', flexShrink: 0 }, text('Orders', 20), text('Order 1204'), text('Order 1205'))), main(article()))); },
  'form and picture': () => { ids = 0; return app(named('other', box({ width: '720px', height: '900px', flexShrink: 0, backgroundColor: '#c7d2fe' })), named('main', column({ flexGrow: 1, height: '900px', alignItems: 'center', justifyContent: 'center' }, column({ width: '360px', gap: '16px' }, text('Welcome back', 28), button('Sign in'))))); },
  canvas: () => { ids = 0; return app(named('other', side(240, 'Layers')), named('main', box({ flexGrow: 1, height: '900px', position: 'relative' }, box({ position: 'absolute', left: '160px', top: '200px', width: '400px', height: '300px', backgroundColor: '#eeeeee' }, text('Card'))))); },
};
const table = () => {
  ids = 0;
  const cells = (...words: string[]) => row({ height: '40px', alignItems: 'center', gap: '16px' }, ...words.map((word) => text(word, 14, { width: '140px', flexShrink: 0 })));
  return renderFrame(column({ ...root, width: '1000px', height: '600px', padding: '20px' }, cells('Customer', 'Plan', 'Seats', 'Renews', 'Total', 'Owner'), cells('Acme', 'Team', '12', 'March', '$144', 'Kim'), cells('Globex', 'Free', '2', 'April', '$0', 'Ada')), { width: 1000, height: 600 });
};

// What someone would see go wrong: words broken over two lines, text over other
// text or out of the window, and having to scroll sideways.
// Frames that used to be fixed: auto layout with fixed widths directly in it, and
// frames where things are placed by hand.
const at = (left: number, top: number, html: string) => html.replace('style={{', `style={{"position":"absolute","left":"${left}px","top":"${top}px",`);
const page = (style: object, ...kids: string[]) => renderFrame(box({ ...root, width: '1440px', height: '900px', overflow: 'clip', position: 'relative', ...style }, ...kids), { width: 1440, height: 900 });
const upright = { display: 'flex', flexDirection: 'column' };
const title = () => named('title', text('Plan the next version without another meeting', 56, { width: '800px' }));
const three = () => row({ gap: '24px' }, card('a', 'Plans'), card('b', 'Reports'), card('c', 'Teams'));
const bar = () => row({ justifyContent: 'space-between', alignItems: 'center', height: '64px', flexShrink: 0 }, text('Northwind', 18), button('Start free'));
const fixed = {
  heading: () => page({ ...upright, gap: '32px', paddingInline: '80px' }, bar(), title(), three()),
  login: () => page({ ...upright, alignItems: 'center', justifyContent: 'center' }, named('card', column({ width: '400px', gap: '16px', padding: '32px', backgroundColor: '#f4f4f5' }, text('Welcome back', 24), text(sentence), button('Sign in')))),
  sections: () => page({ ...upright, alignItems: 'center', gap: '48px' }, row({ width: '1280px', justifyContent: 'space-between' }, text('Northwind', 18), button('Start free')),
    row({ width: '1280px', gap: '40px', flexShrink: 0 }, named('left', column({ width: '520px', flexShrink: 0, gap: '16px' }, text('Reimbursements', 40), text(sentence))), named('right', box({ width: '720px', height: '320px', flexShrink: 0, backgroundColor: '#dbeafe' })))),
  chat: () => page({ ...upright, gap: '32px', paddingInline: '80px' }, at(820, -200, box({ width: '800px', height: '800px', backgroundColor: '#eef2ff' })), bar(), title(), three(), named('chat', at(1368, 828, box({ width: '48px', height: '48px', backgroundColor: '#4f46e5' })))),
  label: () => page({ ...upright, gap: '32px', paddingInline: '80px' }, bar(), title(), three(), named('new', at(1320, 70, text('Version 2.0', 12)))),
  picture: () => page({ ...upright, gap: '24px', padding: '80px' }, title().replace('800px', '640px'), text(sentence, 18, { width: '520px' }), at(800, 80, box({ width: '560px', height: '640px', backgroundColor: '#fde68a' }))),
  hand: () => page({ width: undefined, height: undefined }, at(80, 28, text('Northwind', 18)), at(80, 160, title()), at(80, 400, text(sentence, 18, { width: '560px' })), named('cut', at(900, 500, box({ width: '460px', height: '300px', backgroundColor: '#dbeafe' })))),
};

function problems() {
  const found: string[] = [];
  const range = document.createRange();
  const lines: { word: string, box: DOMRect }[][] = [];
  const walker = document.createTreeWalker(document.querySelector('[data-preview-root]')!, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const shown = node.parentElement!.getBoundingClientRect();
    lines.push([]);
    for (const word of node.nodeValue!.matchAll(/[^\s/-]+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const boxes = [...range.getClientRects()].filter((part) => part.width > 0.5);
      if (new Set(boxes.map((part) => Math.round(part.top))).size > 1) found.push('broken: ' + word[0]);
      for (const part of boxes) {
        const box = new DOMRect(part.left, part.top, Math.min(part.right, shown.right) - part.left, part.height); // without what "…" stands for
        if (box.width > 0.5) lines.at(-1)!.push({ word: word[0], box });
        if (box.right > innerWidth + 1 || box.left < -1) found.push('outside: ' + word[0]);
      }
    }
  }
  lines.forEach((some, index) => {
    for (const a of some) for (const b of lines.slice(index + 1).flat()) {
      if (Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left) > 1 && Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > 4) found.push(`overlap: ${a.word} and ${b.word}`);
    }
  });
  if (document.documentElement.scrollWidth > innerWidth) found.push(`sideways: ${document.documentElement.scrollWidth - innerWidth}`);
  return found;
}
const places = (name: string) => [...document.querySelectorAll(`[data-name="${name}"]`)].map((el) => { const { left, top, right } = el.getBoundingClientRect(); return [left, top, right].map(Math.round); });
const boxes = () => [...document.querySelectorAll('[data-preview-root], [data-preview-root] *')].map((el) => { const { left, top, width, height } = el.getBoundingClientRect(); return [left, top, width, height].join(); });
const frame = () => {
  const el = document.querySelector('.frame-layout')!;
  return [...el.attributes].filter((item) => item.name !== 'style' || item.value).map((item) => item.name + '=' + item.value).sort().join(' ') + el.innerHTML.replaceAll(' style=""', '') + document.body.style.height;
};

describe.skipIf(!hasBrowser)('a window narrower than the design', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  beforeAll(async () => { browser = await openBrowser(); }, 60000);
  afterAll(async () => { await browser?.close(); }, 60000);
  const designs = { landing, dashboard, table, ...apps, ...fixed };

  it.each(Object.entries(designs))('keeps words whole, text apart and everything in the window: %s', async (_, design) => {
    const html = design();
    const wrong: Record<number, string[]> = {};
    await browser.show(html, 1440);
    for (const width of [1440, 1200, 1024, 900, 768, 600, 480, 390, 320]) {
      await browser.resize(width);
      const found = await browser.run(problems);
      if (found.length) wrong[width] = found;
    }
    expect(wrong).toEqual({});
    expect(browser.errors).toEqual([]);
  }, 60000);

  it.each(Object.entries(designs))('changes nothing at the design width, and takes everything back there: %s', async (name, design) => {
    const html = design();
    const size = name === 'table' ? 1000 : 1440;
    await browser.show(html, size);
    const [before, written] = [await browser.run(boxes), await browser.run(frame)];
    expect(written).not.toContain('!important');
    await browser.resize(390);
    expect(await browser.run(frame)).toContain('!important');
    await browser.resize(size);
    expect(await browser.run(boxes)).toEqual(before);
    expect(await browser.run(frame)).toBe(written);
  }, 60000);

  it('puts cards under each other in even lines, and makes a heading smaller for its longest word', async () => {
    await browser.show(landing(), 600);
    const [[a], [b], [c], footer] = [await browser.run(places, 'a'), await browser.run(places, 'b'), await browser.run(places, 'c'), await browser.run(places, 'footer')];
    expect([a[1] === b[1], c[1] > b[1], c[0] === a[0]]).toEqual([true, true, true]);
    expect([footer[0][1] === footer[1][1], footer[2][1] > footer[0][1], footer[2][0] === footer[0][0], footer[3][0] === footer[1][0]]).toEqual([true, true, true, true]);
    const heading = () => parseFloat(getComputedStyle(document.querySelector('[data-name="title"]')!).fontSize);
    await browser.resize(768);
    expect(await browser.run(heading)).toBe(72);
    await browser.resize(390);
    expect(await browser.run(heading)).toBeLessThan(60);
  }, 60000);

  it.each(Object.entries(apps))('opens an app with its main panel, and the others right after it: %s', async (name, design) => {
    const look = () => {
      const at = (wanted: string) => { const el = document.querySelector(`[data-name="${wanted}"]`); if (!el) return null; const { left, top, width, height } = el.getBoundingClientRect(); return [left, top, width, height].map(Math.round); };
      const inside = [...document.querySelectorAll('[data-name="main"] *')].map((el) => el.getBoundingClientRect());
      return { main: at('main')!, other: at('other')!, rail: at('rail'), end: Math.round(Math.max(...inside.filter((part) => part.height < 340).map((part) => part.bottom))), page: document.documentElement.scrollHeight };
    };
    await browser.show(design(), 1440);
    for (const [width, height] of [[600, 900], [390, 844], [320, 568]]) {
      await browser.resize(width, height);
      const { main, other, rail, end, page } = await browser.run(look);
      expect(main[1]).toBe(0);
      expect(other[1]).toBe(main[1] + main[3]);
      expect(end).toBeLessThanOrEqual(main[3]); // nothing in it is cut off
      expect(main[3]).toBeLessThanOrEqual(Math.max(height, end)); // and it's not higher than the screen for nothing
      expect(other[3]).toBeGreaterThan(40);
      expect(page).toBeLessThan(height + 600);
      if (name !== 'list and detail') expect(other[1] + other[3]).toBe(page); // the last one ends where the screen does
      if (rail) expect([rail, main[0], main[2]]).toEqual([[0, 0, 56, page], 56, width - 56]);
      if (name === 'form and picture') expect(other[2] / other[3]).toBeCloseTo(720 / 900, 1);
    }
  }, 60000);

  it('keeps a table’s columns, and ends a long name in “…”', async () => {
    await browser.show(dashboard(), 390);
    const numbers = await browser.run(places, 'number');
    for (const index of [0, 1, 2]) expect(new Set(numbers.filter((_, at) => at % 3 === index).map(([, , right]) => right)).size).toBe(1);
    const names = await browser.run(() => [...document.querySelectorAll<HTMLElement>('[data-name="path"]')].map((el) => [el.getBoundingClientRect().height, el.scrollWidth > el.clientWidth, getComputedStyle(el).textOverflow]));
    expect(names.map(([height]) => height)).toEqual([20, 20, 20, 20, 20]);
    expect(names[2]).toEqual([20, true, 'ellipsis']);
    expect((await browser.run(places, 'stat')).map(([, top]) => top).filter((top, at, all) => all.indexOf(top) === at)).toHaveLength(2);
  }, 60000);

  it('lets a fixed height grow with the text in it', async () => {
    const banner = () => { const el = document.querySelector('[data-name="banner"]')!; return [el.parentElement!, el].map((box) => Math.round(box.getBoundingClientRect().height)); };
    await browser.show(landing(), 1440);
    expect(await browser.run(banner)).toEqual([48, 22]);
    await browser.resize(320);
    const [around, inside] = await browser.run(banner);
    expect(inside).toBeGreaterThan(48);
    expect(around).toBeGreaterThanOrEqual(inside);
  }, 60000);

  it('draws what can’t get narrower smaller', async () => {
    await browser.show(table(), 500);
    const { scale, height, tall } = await browser.run(() => ({ scale: Number(/scale\((.+?)\)/.exec(document.querySelector<HTMLElement>('.frame-layout')!.style.transform)?.[1]), height: document.documentElement.scrollHeight, tall: innerHeight }));
    expect(scale).toBeGreaterThan(0.4);
    expect(scale).toBeLessThan(0.6);
    expect(height).toBe(tall);
  }, 60000);

  const drawn = () => ({ scale: Number(/scale\((.+?)\)/.exec(document.querySelector<HTMLElement>('.frame-layout')!.style.transform)?.[1] ?? 1), width: Math.round(document.querySelector('.frame-layout')!.getBoundingClientRect().width), sideways: document.documentElement.scrollWidth - innerWidth });
  const middle = (name: string) => { const { left, right, top, bottom, width, height } = document.querySelector(`[data-name="${name}"]`)!.getBoundingClientRect(); return { left: Math.round(left), right: Math.round(innerWidth - right), top: Math.round(top), below: Math.round(document.documentElement.scrollHeight - bottom), width: Math.round(width), height: Math.round(height) }; };

  it('adapts auto layout with fixed widths in it at its real size, with space around what’s in the middle', async () => {
    for (const design of [fixed.heading, fixed.login, fixed.sections, fixed.chat]) {
      await browser.show(design(), 390);
      expect(await browser.run(drawn)).toEqual({ scale: 1, width: 390, sideways: 0 });
    }
    expect(await browser.run(middle, 'chat')).toMatchObject({ right: 24, below: 24, width: 48, height: 48 }); // at the right, and at the bottom of the longer page
    // A text placed by hand, which doesn't say how wide it is.
    await browser.show(fixed.label(), 390);
    expect(await browser.run(drawn)).toEqual({ scale: 1, width: 390, sideways: 0 });
    expect((await browser.run(middle, 'new')).right).toBeGreaterThan(0);
    await browser.show(fixed.login(), 390);
    expect(await browser.run(middle, 'card')).toMatchObject({ left: 16, right: 16 });
    // Two parts that filled their section stay next to each other a while longer.
    await browser.show(fixed.sections(), 1000);
    const [left, right] = [await browser.run(middle, 'left'), await browser.run(middle, 'right')];
    expect([left.left, right.right, right.top === left.top]).toEqual([16, 16, true]);
  }, 60000);

  it('draws what’s placed by hand as wide as the window, never bigger than it is', async () => {
    await browser.show(fixed.hand(), 720);
    expect(await browser.run(drawn)).toEqual({ scale: 0.5, width: 720, sideways: 0 });
    expect(await browser.run(middle, 'cut')).toMatchObject({ left: 450, top: 250, width: 230, height: 150 });
    expect(await browser.run(() => document.querySelector('[data-preview-root]')!.getBoundingClientRect().height)).toBe(450);
    await browser.resize(1920);
    expect(await browser.run(drawn)).toEqual({ scale: 1, width: 1440, sideways: 0 });
    expect(await browser.run(middle, 'cut')).toMatchObject({ left: 240 + 900, top: 500 });
  }, 60000);

  it('draws the frame smaller when a picture placed by hand would end up on a text', async () => {
    await browser.show(fixed.picture(), 1400);
    expect((await browser.run(drawn)).scale).toBe(1);
    await browser.resize(800);
    const { scale, width } = await browser.run(drawn);
    expect(scale).toBeLessThan(0.7);
    expect(width).toBe(800);
  }, 60000);

  it('keeps a frame’s least width, and draws that smaller', async () => {
    await browser.show(page({ ...upright, minWidth: '1000px', padding: '40px' }, three()), 1100);
    expect(await browser.run(drawn)).toEqual({ scale: 1, width: 1100, sideways: 0 });
    await browser.resize(500);
    expect(await browser.run(drawn)).toEqual({ scale: 0.5, width: 500, sideways: 0 });
  }, 60000);

  it('looks the same after an edit as when it’s opened like that', async () => {
    const update = (page: string, seq: number, fit = false) => browser.run((message) => new Promise((done) => {
      addEventListener('message', ({ data }) => { if (data.mirrorUpdated || data.mirrorFailed) done(data); });
      postMessage({ mirrorUpdate: message }, '*');
    }), { seq, page, fit });
    for (const [width, from, to] of [[600, landing(), landing('Internationalization')], [390, dashboard(), dashboard().replace('/contact', '/contact-us-about-anything-at-all')], [400, table(), landing()], [600, fixed.hand(), fixed.hand().replace('Northwind', 'Northwind and friends')], [600, landing(), fixed.hand()], [600, fixed.hand(), landing()]] as const) {
      await browser.show(to, width);
      const opened = await browser.run(frame);
      await browser.show(from, width);
      expect(await update(to, 1)).toEqual({ mirrorUpdated: 1 });
      expect(await browser.run(frame)).toBe(opened);
    }
    // F shows the exact design, at any width.
    await update(landing(), 2, true);
    const exact = await browser.run(() => [document.querySelector('[data-preview-root]')!.getBoundingClientRect().width, document.querySelectorAll('[style*="!important"]').length]);
    expect(exact).toEqual([1440, 0]);
    await update(fixed.hand(), 3, true);
    expect(await browser.run(drawn)).toEqual({ scale: 1, width: 1440, sideways: 840 });
    await update(fixed.hand(), 4);
    expect(await browser.run(drawn)).toEqual({ scale: expect.closeTo(600 / 1440, 5), width: 600, sideways: 0 });
  }, 60000);

  it('tells the agent about a layer without any of this', async () => {
    await browser.show(dashboard(), 390);
    const html = await browser.run(() => new Promise<string>((done) => {
      addEventListener('message', ({ data }) => { if (data.mirrorPick) done(data.mirrorPick.html); });
      postMessage({ mirrorComments: { on: true, pins: [] } }, '*');
      setTimeout(() => document.querySelector<HTMLElement>('[data-name="path"]')!.click(), 50);
    }));
    expect(html).toContain('Pages</div>');
    expect(html).not.toContain('!important');
  }, 60000);
});
