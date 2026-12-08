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

  it('keeps the pin of a deleted layer where it was clicked on the frame', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const gone: string[][] = [];
      let spot: number[] = [], point: number[] = [];
      addEventListener('message', ({ data }) => {
        if (data.mirrorGone) gone.push(data.mirrorGone);
        if (data.mirrorPick) ({ spot, point } = data.mirrorPick);
      });
      postMessage({ mirrorComments: { on: true, pins: [] } }, '*');
      const pins = () => Object.fromEntries([...document.querySelectorAll<HTMLElement>('[data-mirror-pin]:not([data-leaving])')]
        .map((p) => [p.dataset.mirrorPin, [Math.round(parseFloat(p.style.left)), Math.round(parseFloat(p.style.top)), p.hasAttribute('data-gone')]]));
      setTimeout(() => {
        const stat = document.querySelector<HTMLElement>('[data-name="stat"]')!;
        const r = stat.getBoundingClientRect();
        stat.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: r.left + 30, clientY: r.top + 20 }));
        const root = document.querySelector('[data-preview-root]')!.getBoundingClientRect();
        setTimeout(() => postMessage({ mirrorComments: { on: false, pins: [
          { id: 'kept', node: stat.id, at: [0.5, 0.5], n: 1, state: 'draft' },
          { id: 'deleted', node: 'deleted-1', at: [0.5, 0.5], spot, n: 2, state: 'sent' },
          { id: 'older', node: 'deleted-2', at: [0.5, 0.5], n: 3, state: 'resolved' },
        ] } }, '*'), 20); // once the click's pick has come in
        setTimeout(() => {
          const shown = pins();
          postMessage({ mirrorComments: { on: false, pins: [{ id: 'kept', node: stat.id, at: [0.5, 0.5], n: 1, state: 'draft' }] } }, '*');
          const finish = () => done({ gone, spot, point: point.map(Math.round), shown, stat: [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)], root: [Math.round(root.left + 12), Math.round(root.top + 12)] });
          const started = Date.now(), wait = () => (gone.length >= 2 || Date.now() - started > 5000 ? finish() : setTimeout(wait, 20));
          setTimeout(wait, 300); // a slow machine takes longer to say the pins are back
        }, 80);
      }, 50);
    }));
    expect(seen.spot.every((share: number) => share > 0 && share < 1)).toBe(true);
    expect(seen.shown.kept).toEqual([...seen.stat, false]);
    expect(seen.shown.deleted).toEqual([...seen.point, true]); // where it was clicked
    expect(seen.shown.older).toEqual([...seen.root, true]); // no spot kept: the frame's top left
    expect(seen.gone).toEqual([['deleted', 'older'], []]);
    expect(browser.errors).toEqual([]);
  }, 60000);

  it('scrolls back at once when the page makes room for a comment box', async () => {
    await browser.show(landing(), 600);
    const seen = await browser.run(() => new Promise<number[]>((done) => {
      scrollTo({ top: 300, behavior: 'instant' });
      document.documentElement.style.scrollBehavior = 'smooth'; // a design's own smooth scrolling doesn't slow it
      const at = [scrollY, document.documentElement.scrollHeight - innerHeight];
      postMessage({ mirrorScrollBy: -120 }, '*');
      postMessage({ mirrorScrollBy: 'up' }, '*');
      setTimeout(() => { at.push(scrollY); done(at); }, 50);
    }));
    expect(seen[1]).toBeGreaterThan(300);
    expect([seen[0], seen[2]]).toEqual([300, 180]);
  }, 60000);

  it('says where an open comment’s point is as the frame scrolls and the window changes', async () => {
    await browser.show(landing(), 600);
    const points: any[] = [];
    const center = () => browser.run(() => {
      const r = document.querySelector('[data-name="title"]')!.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2].map(Math.round);
    });
    const heard = () => browser.run(() => new Promise<any[]>((done) => setTimeout(() => done((window as any).heard.splice(0)), 100)));
    await browser.run(() => {
      (window as any).heard = [];
      addEventListener('message', ({ data }) => { if (data.mirrorPoint) (window as any).heard.push({ ...data.mirrorPoint, point: data.mirrorPoint.point.map(Math.round) }); });
      const title = document.querySelector('[data-name="title"]')!;
      postMessage({ mirrorComments: { on: true, pins: [], follow: { id: 3, node: title.id, at: [0.5, 0.5] } } }, '*');
    });
    points.push(await heard());
    await browser.run(() => { scrollTo({ top: 40, behavior: 'instant' }); });
    points.push(await heard());
    await browser.resize(420);
    points.push(await heard());
    const now = await center();
    // The same point again says nothing; another comment starts over.
    await browser.run(() => { const title = document.querySelector('[data-name="title"]')!; postMessage({ mirrorComments: { on: true, pins: [], follow: { id: 3, node: title.id, at: [0.5, 0.5] } } }, '*'); });
    points.push(await heard());
    await browser.run(() => { const title = document.querySelector('[data-name="title"]')!; postMessage({ mirrorComments: { on: true, pins: [], follow: { id: 4, node: title.id, at: [0.5, 0.5] } } }, '*'); });
    points.push(await heard());
    await browser.run(() => { postMessage({ mirrorComments: { on: true, pins: [] } }, '*'); scrollTo({ top: 0, behavior: 'instant' }); });
    points.push(await heard());
    expect(points[0]).toHaveLength(1);
    const [first] = points[0];
    expect(points[1]).toEqual([{ id: 3, point: [first.point[0], first.point[1] - 40] }]);
    expect(points[2].at(-1)).toEqual({ id: 3, point: now });
    expect(now).not.toEqual(points[1][0].point);
    expect(points[3]).toEqual([]);
    expect(points[4]).toEqual([{ id: 4, point: now }]);
    expect(points[5]).toEqual([]); // nothing open
    expect(browser.errors).toEqual([]);
  }, 60000);

  it('gives the pin focus again once it’s back, and says when it was opened from the keyboard', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const opened: boolean[] = [];
      addEventListener('message', ({ data }) => { if (data.mirrorPin) opened.push(data.mirrorPin.key); });
      const stat = document.querySelector('[data-name="stat"]')!;
      const pins = (active: boolean) => [{ id: 'a', node: stat.id, at: [0.5, 0.5], n: 1, state: 'sent', active }];
      postMessage({ mirrorComments: { on: false, pins: pins(false) } }, '*');
      setTimeout(() => {
        const pin = document.querySelector<HTMLElement>('[data-mirror-pin="a"]')!;
        pin.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
        pin.focus();
        pin.click();
        pin.blur();
        postMessage({ mirrorComments: { on: false, pins: pins(true) } }, '*');
        postMessage({ mirrorFocus: 'a' }, '*');
        setTimeout(() => {
          const whileOpen = document.activeElement === pin;
          postMessage({ mirrorComments: { on: false, pins: pins(false) } }, '*');
          setTimeout(() => done({ opened, whileOpen, after: document.activeElement === pin }), 50);
        }, 50);
      }, 50);
    }));
    expect(seen).toEqual({ opened: [false, true], whileOpen: false, after: true });
    expect(browser.errors).toEqual([]);
  }, 60000);

  it('says how the frame looked where a comment was made', async () => {
    const seenAt = async (design: string, width: number, name: string) => {
      await browser.show(design, width);
      return browser.run((name: string) => new Promise<any>((done) => {
        addEventListener('message', ({ data }) => { if (data.mirrorPick) done(data.mirrorPick.seen); });
        postMessage({ mirrorComments: { on: true, pins: [] } }, '*');
        setTimeout(() => document.querySelector<HTMLElement>(`[data-name="${name}"]`)!.click(), 50);
      }), name);
    };
    // Narrower than the design: laid out at the window's width, its real size.
    const narrow = await seenAt(dashboard(), 390, 'path');
    expect(narrow).toMatchObject({ frame: 390, design: 1440, scale: 1 });
    expect(narrow.layer[0]).toBeLessThan(390);
    // Drawn smaller: the frame and the layer at their size before the scale.
    const smaller = await seenAt(fixed.hand(), 600, 'cut');
    expect(smaller).toMatchObject({ frame: 1440, design: 1440, scale: expect.closeTo(600 / 1440, 2), layer: [460, 300] });
  }, 60000);

  it('takes more layers for one comment with Shift, without taking focus, and outlines them', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const picks: boolean[] = [];
      addEventListener('message', ({ data }) => { if (data.mirrorPick) picks.push(data.mirrorPick.shift); });
      postMessage({ mirrorComments: { on: true, pins: [] } }, '*');
      const rect = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round); };
      const outlines = () => [...document.querySelectorAll<HTMLElement>('div')].filter((el) => el.style.boxShadow.includes('1.5px') && el.style.display !== 'none' && el.style.width)
        .map((el) => [el.style.left, el.style.top, el.style.width, el.style.height].map((value) => Math.round(parseFloat(value))));
      setTimeout(() => {
        const [a, b] = document.querySelectorAll<HTMLElement>('[data-name="stat"]');
        a.click();
        const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true, shiftKey: true });
        b.dispatchEvent(down);
        b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true }));
        postMessage({ mirrorComments: { on: true, pins: [], chosen: [a.id, b.id] } }, '*');
        setTimeout(() => {
          const chosen = outlines();
          postMessage({ mirrorComments: { on: true, pins: [], chosen: [] } }, '*');
          setTimeout(() => done({ picks, prevented: down.defaultPrevented, a: rect(a), b: rect(b), chosen, after: outlines().length }), 50);
        }, 50);
      }, 50);
    }));
    expect(seen.picks).toEqual([false, true]);
    expect(seen.prevented).toBe(true);
    expect(seen.chosen).toEqual(expect.arrayContaining([seen.a, seen.b]));
    expect(seen.after).toBe(1); // just the one under the pointer
  }, 60000);

  it('outlines every layer of an open comment about several out of comment mode too, but none that’s gone', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const rect = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round); };
      const outlines = () => [...document.querySelectorAll<HTMLElement>('div')].filter((el) => el.style.boxShadow.includes('1.5px') && el.style.display !== 'none' && el.style.width)
        .map((el) => [el.style.left, el.style.top, el.style.width, el.style.height].map((value) => Math.round(parseFloat(value))));
      const [a, b] = document.querySelectorAll<HTMLElement>('[data-name="stat"]');
      // A pin opened while not commenting: its comment is about a, b, and a layer deleted in Paper.
      postMessage({ mirrorComments: { on: false, pins: [], chosen: [a.id, 'gone-9', b.id] } }, '*');
      setTimeout(() => {
        const chosen = outlines();
        // Scrolled, they stay on their layers.
        scrollTo({ top: 40, behavior: 'instant' });
        setTimeout(() => {
          const scrolled = outlines();
          const at = [rect(a), rect(b)];
          // Its box closed: none.
          postMessage({ mirrorComments: { on: false, pins: [], chosen: [] } }, '*');
          setTimeout(() => { done({ chosen, scrolled, at, after: outlines().length }); scrollTo({ top: 0, behavior: 'instant' }); }, 50);
        }, 50);
      }, 50);
    }));
    expect(seen.chosen).toHaveLength(2);
    expect(seen.scrolled).toEqual(expect.arrayContaining(seen.at));
    expect(seen.scrolled).toHaveLength(2);
    expect(seen.after).toBe(0);
  }, 60000);

  it('outlines only what shows of a layer the frame or a scroll area cuts off, and never makes the page bigger', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const outlines = () => [...document.querySelectorAll<HTMLElement>('div')].filter((el) => el.style.boxShadow.includes('1.5px') && el.style.display !== 'none' && el.style.width)
        .map((el) => [el.style.left, el.style.top, el.style.width, el.style.height].map((value) => Math.round(parseFloat(value))));
      const size = () => [document.documentElement.scrollWidth, document.documentElement.scrollHeight];
      const frame = document.querySelector<HTMLElement>('[data-preview-root]')!;
      Object.assign(frame.style, { position: 'relative', overflow: 'hidden' });
      const add = (parent: HTMLElement, id: string, css: string) => { const el = document.createElement('div'); el.id = id; el.style.cssText = css; parent.append(el); return el; };
      // Past the frame's right edge: only its first 40px show.
      add(frame, 'past-1', 'position:absolute;left:1400px;top:300px;width:300px;height:40px');
      // Half out of a box that cuts it off: 50 of its 200px show.
      const cut = add(frame, 'cut-1', 'position:absolute;left:100px;top:400px;width:200px;height:100px;overflow:hidden');
      add(cut, 'half-1', 'position:absolute;left:150px;top:10px;width:200px;height:40px');
      // Below the fold of a scroll area: none of it shows.
      const area = add(frame, 'area-1', 'position:absolute;left:400px;top:400px;width:200px;height:100px;overflow-y:auto');
      add(area, 'top-1', 'height:100px');
      add(area, 'below-1', 'height:300px');
      const at = frame.getBoundingClientRect(), x = at.left + scrollX, y = at.top + scrollY;
      const want = [[x + 1400, y + 300, Math.round(at.width) - 1400, 40], [x + 250, y + 410, 50, 40]].map((rect) => rect.map(Math.round));
      requestAnimationFrame(() => {
        const before = size();
        // A pin opened about all three.
        postMessage({ mirrorComments: { on: false, pins: [], chosen: ['past-1', 'half-1', 'below-1'] } }, '*');
        setTimeout(() => {
          const chosen = outlines(), after = size();
          // Commenting, the outline under the pointer too.
          postMessage({ mirrorComments: { on: true, pins: [], chosen: [] } }, '*');
          setTimeout(() => {
            document.getElementById('half-1')!.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
            setTimeout(() => {
              const hover = outlines();
              postMessage({ mirrorComments: { on: false, pins: [], chosen: [] } }, '*');
              setTimeout(() => done({ before, chosen, after, hover, want }), 50);
            }, 50);
          }, 50);
        }, 50);
      });
    }));
    expect(seen.chosen).toEqual(seen.want);
    expect(seen.after).toEqual(seen.before);
    expect(seen.hover).toEqual([seen.want[1]]);
  }, 60000);

  it('draws no outline for a chosen layer that isn’t displayed', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const outlines = () => [...document.querySelectorAll<HTMLElement>('div')].filter((el) => el.style.boxShadow.includes('1.5px') && el.style.display !== 'none' && el.style.width)
        .map((el) => [el.style.left, el.style.top, el.style.width, el.style.height].map((value) => Math.round(parseFloat(value))));
      const [a] = document.querySelectorAll<HTMLElement>('[data-name="stat"]');
      const hidden = document.createElement('div');
      hidden.id = 'hidden-1';
      hidden.style.cssText = 'display:none;width:50px;height:50px';
      a.append(hidden);
      const r = a.getBoundingClientRect();
      postMessage({ mirrorComments: { on: false, pins: [], chosen: [a.id, 'hidden-1'] } }, '*');
      setTimeout(() => {
        done({ chosen: outlines(), want: [[r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round)] });
        postMessage({ mirrorComments: { on: false, pins: [], chosen: [] } }, '*');
      }, 50);
    }));
    expect(browser.errors).toEqual([]);
    expect(seen.chosen).toEqual(seen.want);
  }, 60000);

  // Puts this in the frame and opens a pin about these layers: their outlines,
  // and each layer's whole box.
  const outlinedIn = async (html: string, ids: string[]) => {
    await browser.show(dashboard(), 1440);
    return browser.run((html: string, ids: string[]) => new Promise<any>((done) => {
      document.querySelector('[data-preview-root]')!.insertAdjacentHTML('beforeend', html);
      requestAnimationFrame(() => {
        postMessage({ mirrorComments: { on: false, pins: [], chosen: ids } }, '*');
        setTimeout(() => {
          const outlines = [...document.querySelectorAll<HTMLElement>('div')].filter((el) => el.style.boxShadow.includes('1.5px') && el.style.display !== 'none' && el.style.width)
            .map((el) => [el.style.left, el.style.top, el.style.width, el.style.height].map((value) => Math.round(parseFloat(value))));
          const whole = ids.map((id) => { const r = document.getElementById(id)!.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round); });
          done({ outlines, whole });
          postMessage({ mirrorComments: { on: false, pins: [], chosen: [] } }, '*');
        }, 50);
      });
    }), html, ids);
  };

  it('outlines a layer in full when it sits outside the box that cuts off what’s in it', async () => {
    // Positioned outside a box that isn't positioned, and fixed to the window: that box doesn't cut them off.
    const seen = await outlinedIn(`<div style="position:absolute;left:300px;top:300px">
      <div style="overflow:hidden;width:150px;height:80px"><div id="ab-2" style="position:absolute;left:700px;top:340px;width:120px;height:60px"></div></div>
      <div style="overflow:hidden;width:150px;height:80px"><div id="fx-2" style="position:fixed;right:10px;bottom:10px;width:120px;height:50px"></div></div>
    </div>`, ['ab-2', 'fx-2']);
    expect(seen.outlines).toEqual(seen.whole);
  }, 60000);

  it('outlines a layer in full in an inline box with overflow, which doesn’t cut anything off', async () => {
    const seen = await outlinedIn(`<div style="position:absolute;left:300px;top:300px"><span style="overflow:hidden"><span id="in-3" style="display:inline-block;width:120px;height:70px"></span></span></div>`, ['in-3']);
    expect(seen.outlines).toEqual(seen.whole);
  }, 60000);

  it('outlines a layer in a turned box that cuts it off round its whole box, not across it', async () => {
    const seen = await outlinedIn(`<div style="position:absolute;left:300px;top:300px"><div style="overflow:hidden;width:200px;height:80px;transform:rotate(30deg)"><div id="r-2" style="width:300px;height:80px"></div></div></div>`, ['r-2']);
    expect(seen.outlines).toEqual(seen.whole);
  }, 60000);

  it('cuts an outline again as the scroll area it’s in scrolls', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      document.querySelector('[data-preview-root]')!.insertAdjacentHTML('beforeend', `<div id="area-1" style="position:absolute;left:300px;top:300px;width:200px;height:100px;overflow-y:auto">
        <div style="height:80px"></div><div id="st-4" style="height:60px"></div><div style="height:100px"></div></div>`);
      const outlines = () => [...document.querySelectorAll<HTMLElement>('div')].filter((el) => el.style.boxShadow.includes('1.5px') && el.style.display !== 'none' && el.style.width)
        .map((el) => [el.style.left, el.style.top, el.style.width, el.style.height].map((value) => Math.round(parseFloat(value))));
      const area = document.getElementById('area-1')!, layer = document.getElementById('st-4')!;
      const box = (r: DOMRect, height = r.height) => [r.left + scrollX, r.top + scrollY, r.width, height].map(Math.round);
      requestAnimationFrame(() => {
        postMessage({ mirrorComments: { on: false, pins: [], chosen: ['st-4'] } }, '*');
        setTimeout(() => {
          // Its first 20px show, at the area's foot.
          const cut = outlines(), first = box(layer.getBoundingClientRect(), 20);
          area.scrollTop = 60;
          setTimeout(() => {
            done({ cut, first, scrolled: outlines(), all: box(layer.getBoundingClientRect()) });
            postMessage({ mirrorComments: { on: false, pins: [], chosen: [] } }, '*');
          }, 100);
        }, 50);
      });
    }));
    expect(seen.cut).toEqual([seen.first]);
    // Scrolled up into view, all of it.
    expect(seen.scrolled).toEqual([seen.all]);
  }, 60000);

  it('hides a pin while a scroll area has its point cut off, and shows it again when it comes back', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      document.querySelector('[data-preview-root]')!.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:300px;top:300px">
        <div id="area-1" style="width:200px;height:100px;overflow-y:auto"><div style="height:80px"></div><div id="st-4" style="height:60px"></div><div style="height:200px"></div></div>
        <div style="overflow:hidden;width:150px;height:80px"><div id="ab-2" style="position:absolute;left:700px;top:340px;width:120px;height:60px"></div></div>
      </div>`);
      const area = document.getElementById('area-1')!;
      const shown = () => Object.fromEntries([...document.querySelectorAll<HTMLElement>('[data-mirror-pin]')].map((pin) => [pin.dataset.mirrorPin, getComputedStyle(pin).visibility === 'visible']));
      const later = (then: () => void) => setTimeout(then, 100);
      // Pins in the middle of a layer below the area's fold, and of one outside a box that doesn't cut it off.
      postMessage({ mirrorComments: { on: false, chosen: [], pins: [
        { id: 'c1', n: 1, node: 'st-4', at: [0.5, 0.5], state: 'draft' },
        { id: 'c2', n: 2, node: 'ab-2', at: [0.5, 0.5], state: 'draft' },
      ] } }, '*');
      later(() => {
        const below = shown();
        area.scrollTop = 60;
        later(() => {
          const inView = shown();
          area.scrollTop = 200;
          later(() => done({ below, inView, above: shown() }));
        });
      });
    }));
    expect(seen.below).toEqual({ c1: false, c2: true });
    expect(seen.inView).toEqual({ c1: true, c2: true });
    expect(seen.above).toEqual({ c1: false, c2: true });
  }, 60000);

  it('follows a prototype link out of comment mode only, with a pointer over it', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const goes: string[] = [];
      const picks: string[] = [];
      addEventListener('message', ({ data }) => { if (data.mirrorGo) goes.push(data.mirrorGo); if (data.mirrorPick) picks.push(data.mirrorPick.node); });
      const [a, b] = document.querySelectorAll<HTMLElement>('[data-name="stat"]');
      const inner = a.querySelector<HTMLElement>('*') ?? a;
      postMessage({ mirrorComments: { on: false, pins: [], links: [a.id, 'not an id!'] } }, '*');
      setTimeout(() => {
        const cursor = getComputedStyle(inner).cursor;
        const other = getComputedStyle(b).cursor;
        inner.click(); // inside the linked layer
        b.click(); // not linked
        postMessage({ mirrorComments: { on: true, pins: [], links: [a.id] } }, '*');
        setTimeout(() => {
          a.click(); // commenting: it comments instead
          postMessage({ mirrorComments: { on: false, pins: [], links: [] } }, '*');
          setTimeout(() => done({ goes, picks, cursor, other, id: a.id, after: getComputedStyle(inner).cursor }), 50);
        }, 50);
      }, 50);
    }));
    expect(seen.goes).toEqual([seen.id]);
    expect(seen.picks).toHaveLength(1);
    expect(seen.cursor).toBe('pointer');
    expect(seen.other).not.toBe('pointer');
    expect(seen.after).not.toBe('pointer');
  }, 60000);

  it('takes typing in a prototype\'s fields, with the text as placeholder, until comment mode', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const sent: any[] = [];
      const keys: string[] = [];
      addEventListener('message', ({ data }) => { if (data.mirrorField) sent.push(data.mirrorField); if (typeof data === 'string') keys.push(data); });
      const [a, b] = document.querySelectorAll<HTMLElement>('[data-name="stat"]');
      const label = a.parentElement!.firstElementChild as HTMLElement; // the stat's label, where text is
      const field = a.parentElement as HTMLElement;
      const size = () => { const r = field.getBoundingClientRect(); return [r.width, r.height].map(Math.round); };
      const before = { text: label.textContent, size: size(), color: getComputedStyle(label).color };
      const fields = (value: string, input = 'text') => [{ layer: field.id, input, value }, { layer: 'gone', input: 'text', value: '' }];
      postMessage({ mirrorComments: { on: false, pins: [], links: [], fields: fields('') } }, '*');
      setTimeout(() => {
        const T = field.querySelector<HTMLElement>('[data-mirror-field]')!;
        const empty = { text: T.textContent, ph: T.dataset.ph, size: size(), editable: T.isContentEditable, cursor: getComputedStyle(T).cursor };
        T.focus();
        document.execCommand('insertText', false, 'hello');
        T.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', code: 'KeyC', bubbles: true })); // typing, not a shortcut
        const typed = { text: T.textContent, color: getComputedStyle(T).color, ink: getComputedStyle(b).color };
        postMessage({ mirrorComments: { on: true, pins: [], links: [], fields: fields('hello') } }, '*');
        setTimeout(() => {
          const commenting = { text: label.textContent, color: getComputedStyle(label).color, fields: document.querySelectorAll('[data-mirror-field]').length };
          postMessage({ mirrorComments: { on: false, pins: [], links: [], fields: fields('hello', 'password') } }, '*');
          setTimeout(() => {
            const again = field.querySelector<HTMLElement>('[data-mirror-field]')!;
            done({ before, empty, typed, commenting, sent, keys, back: again.textContent, dots: (getComputedStyle(again) as any).webkitTextSecurity });
          }, 50);
        }, 50);
      }, 50);
    }));
    expect(seen.empty.text).toBe('');
    expect(seen.empty.ph).toBe(seen.before.text.trim());
    expect(seen.empty.size).toEqual(seen.before.size); // looks as designed until you type
    expect(seen.empty.editable).toBe(true);
    expect(seen.empty.cursor).toBe('text');
    expect(seen.typed.text).toBe('hello');
    expect(seen.typed.color).toBe(seen.typed.ink); // the frame's main text colour
    expect(seen.sent.at(-1)).toMatchObject({ value: 'hello' });
    expect(seen.keys).not.toContain('mirror-comment');
    expect(seen.commenting).toEqual({ text: seen.before.text, color: seen.before.color, fields: 0 });
    expect(seen.back).toBe('hello'); // kept, from the page
    expect(seen.dots).toBe('disc');
  }, 60000);

  it('opens over another screen as a sheet, modal or menu, and asks to close on a click outside', async () => {
    const panel = (width: number, height: number) => { ids = 0; return renderFrame(column({ ...root, width: `${width}px`, height: `${height}px`, padding: '16px', gap: '8px' }, text('Arriving Thursday', 18), text('Done')), { width, height }); };
    const over = (html: string, content: string) => html.replace('<meta charset="utf-8">', (head) => `${head}<meta name="mirror-overlay" content="${content}">`);
    const place = () => browser.run(() => new Promise<any>((done) => setTimeout(() => {
      const shell = document.querySelector('.frame-layout')!.getBoundingClientRect();
      done({ box: [shell.left, shell.top, shell.width, shell.height].map(Math.round), window: [innerWidth, innerHeight], page: getComputedStyle(document.documentElement).backgroundColor });
    }, 50)));
    await browser.show(over(panel(390, 280), 'sheet'), 1000);
    const sheet = await place();
    expect(sheet.page).toBe('rgba(0, 0, 0, 0)'); // see-through, to the screen under it
    expect(sheet.box[1] + sheet.box[3]).toBe(sheet.window[1]); // at the bottom
    await browser.show(over(panel(320, 240), 'modal'), 1000);
    const modal = await place();
    expect(modal.box[2]).toBe(320); // its design width
    expect(Math.abs(modal.box[0] + modal.box[2] / 2 - modal.window[0] / 2)).toBeLessThan(2); // in the middle
    expect(Math.abs(modal.box[1] + modal.box[3] / 2 - modal.window[1] / 2)).toBeLessThan(2);
    await browser.show(over(panel(200, 120), 'menu:500,100,80,20'), 1000);
    expect((await place()).box.slice(0, 2)).toEqual([500, 126]); // under the layer clicked
    await browser.show(over(panel(200, 120), 'menu:900,100,80,20'), 1000);
    expect((await place()).box[0]).toBe(780); // its right edge with the layer's, rather than off screen
    const asked = await browser.run(() => new Promise<any>((done) => {
      const said: unknown[] = [];
      addEventListener('message', ({ data }) => said.push(data));
      const [title, button] = document.querySelectorAll<HTMLElement>('[data-preview-root] [id]');
      postMessage({ mirrorComments: { on: false, pins: [], links: [button.id] } }, '*');
      setTimeout(() => {
        title.click(); // inside: not closed
        button.click(); // a link: says where it is, for a menu beside it
        document.body.click(); // outside
        setTimeout(() => done(said.filter((data: any) => data === 'mirror-outside' || data?.mirrorGo)), 50);
      }, 50);
    }));
    expect(asked).toHaveLength(2);
    expect(asked[0].rect).toHaveLength(4);
    expect(asked[1]).toBe('mirror-outside');
  }, 60000);

  it('works like a web page in a prototype: hover and press, the eye, the caret, a spinner, Enter and Tab', async () => {
    ids = 0;
    const svg = (size: number, inside: string) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" id="${++ids}-0" style={{ display: 'inline-block', flexShrink: 0 }}>${inside}</svg>`;
    const eye = svg(16, '<path d="M1.5 8C2.9 5.2 5.2 3.5 8 3.5C10.8 3.5 13.1 5.2 14.5 8C13.1 10.8 10.8 12.5 8 12.5C5.2 12.5 2.9 10.8 1.5 8Z" fill="none" stroke="#A5A9B1" strokeWidth="1.3" /><circle cx="8" cy="8" r="2" fill="none" stroke="#A5A9B1" strokeWidth="1.3" />');
    const spinner = svg(14, '<circle cx="7" cy="7" r="5.5" fill="none" stroke="rgb(255 255 255 / 25%)" strokeWidth="1.5" /><path d="M12.5 7A5.5 5.5 0 0 0 7 1.5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />');
    const html = renderFrame(column({ ...root, backgroundColor: '#07080B', width: '400px', height: '400px', padding: '40px', gap: '12px' },
      row({ justifyContent: 'space-between' }, text('Password', 13, { color: '#F2F3F5', fontWeight: 500 }), named('forgot', text('Forgot password?', 13, { color: '#A5A9B1' }))),
      named('field', row({ alignItems: 'center', height: '32px', paddingInline: '10px', gap: '2px', backgroundColor: '#121417', borderRadius: '6px' },
        named('caret', box({ width: '1px', height: '16px', backgroundColor: '#F2F3F5', flexShrink: 0 })),
        box({ flexGrow: 1 }),
        named('show', row({ width: '24px', height: '24px', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, eye)))),
      named('button', row({ alignItems: 'center', justifyContent: 'center', gap: '8px', height: '32px', backgroundColor: '#193CB8', borderRadius: '6px' }, spinner, text('Signing in…', 13, { color: '#FFFFFF' })))), { width: 400, height: 400 });
    await browser.show(html, 1000);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const el = (name: string) => document.querySelector<HTMLElement>(`[data-name="${name}"]`)!;
      const goes: string[] = [];
      addEventListener('message', ({ data }) => { if (data.mirrorGo) goes.push(data.mirrorGo); });
      const field = el('field'), button = el('button'), forgot = el('forgot'), show = el('show');
      const sync = (on: boolean) => postMessage({ mirrorComments: { on, pins: [], links: [button.id, forgot.id], fields: [{ layer: field.id, input: 'password', value: '' }] } }, '*');
      sync(false);
      setTimeout(() => {
        const T = field.querySelector<HTMLElement>('[data-mirror-field]')!;
        const spin = document.querySelector('svg[data-mirror-spin]');
        const playing = { spin: spin && getComputedStyle(spin).animationName, caret: getComputedStyle(el('caret')).animationName };
        const kinds = [button.dataset.mirrorLink, forgot.dataset.mirrorLink, button.tabIndex, button.getAttribute('role')];
        const made = { first: field.firstElementChild === T, editable: T.isContentEditable, font: getComputedStyle(T).fontSize };
        T.focus();
        document.execCommand('insertText', false, 'hunter2');
        const focused = getComputedStyle(el('caret')).visibility;
        const dots = () => (getComputedStyle(T) as any).webkitTextSecurity;
        const hidden = dots();
        show.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
        show.click();
        const peeked = { dots: dots(), pressed: show.getAttribute('aria-pressed'), focus: document.activeElement === T };
        T.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); // submits: the next link
        forgot.focus();
        forgot.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
        sync(true); // commenting: all as designed
        setTimeout(() => {
          const commenting = { marks: document.querySelectorAll('[data-mirror-link],[data-mirror-eye],[data-mirror-spin],[data-mirror-caret],[tabindex]').length, made: field.querySelectorAll('[data-mirror-field]').length };
          done({ playing, kinds, made, focused, hidden, peeked, goes, ids: [button.id, forgot.id], commenting, still: show.dataset.mirrorEye });
        }, 50);
      }, 50);
    }));
    expect(seen.playing).toEqual({ spin: 'mirror-spin', caret: 'mirror-blink' });
    expect(seen.kinds).toEqual(['dark', 'text', 0, 'button']);
    expect(seen.made).toEqual({ first: true, editable: true, font: '13px' }); // typed like the text near it
    expect(seen.focused).toBe('hidden'); // the real caret takes over
    expect(seen.hidden).toBe('disc');
    expect(seen.peeked).toEqual({ dots: 'none', pressed: 'true', focus: true });
    expect(seen.goes).toEqual(seen.ids); // Enter in the field goes to the button; Space on the link follows it
    expect(seen.commenting).toEqual({ marks: 0, made: 0 });
  }, 60000);

  it('flashes the prototype links when a click misses them, over each one', async () => {
    await browser.show(dashboard(), 1440);
    const seen = await browser.run(() => new Promise<any>((done) => {
      const [a, b, c] = document.querySelectorAll<HTMLElement>('[data-name="stat"]');
      const hints = () => [...document.querySelectorAll<HTMLElement>('[data-mirror-hint]')];
      const box = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); };
      postMessage({ mirrorComments: { on: false, pins: [], links: [a.id, b.id, 'gone'] } }, '*');
      setTimeout(() => {
        const before = hints().length;
        c.click(); // not linked: show what is
        const shown = hints().map(box);
        const again = (c.click(), hints().length); // once more: the same ones again, not twice as many
        a.click(); // a link: go there instead
        const going = hints().length;
        c.click();
        postMessage({ mirrorComments: { on: true, pins: [], links: [a.id, b.id] } }, '*');
        setTimeout(() => {
          const commenting = hints().length;
          c.click();
          done({ before, shown, again, going, commenting, after: hints().length, want: [box(a), box(b)] });
        }, 50);
      }, 50);
    }));
    expect(seen.before).toBe(0);
    expect(seen.shown).toEqual(seen.want);
    expect(seen.again).toBe(2);
    expect(seen.going).toBe(0);
    expect(seen.commenting).toBe(0);
    expect(seen.after).toBe(0);
  }, 60000);
});
