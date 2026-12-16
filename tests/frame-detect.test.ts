import { appendFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { frameDetect } from '../bridge/frame-detect.mjs';
import { hasBrowser, openBrowser } from './browser';
import type { Frame } from './detect-kit';
import { frames } from './detect-frames';

// Sets written blind, by someone who hadn't seen the detector: each detect-blind-*.ts.
const blind = import.meta.glob<{ blind: () => Frame[] }>('./detect-blind-*.ts');
const wanted = (set: string) => !process.env.DETECT_SETS || process.env.DETECT_SETS.split(',').includes(set);
const sets: [string, () => Frame[]][] = [['own', frames], ...await Promise.all(Object.entries(blind)
  .map(([file, load]) => [file.replace(/^\.\/detect-|\.ts$/g, ''), load] as const).filter(([set]) => wanted(set))
  .map(async ([set, load]) => [set, (await load()).blind] as [string, () => Frame[]]))].filter(([set]) => wanted(set));

// Runs the detector in the page, with or without Paper's layer names.
const detectIn = new Function('names', 'wanted', `const started = performance.now(); const found = ${frameDetect}().detect(document.body, names); const took = performance.now() - started;
  const said = (id) => { const el = document.getElementById(id); return el ? (el.textContent.trim() || el.tagName.toLowerCase()).slice(0, 40) : '?'; };
  const words = {};
  // A layer and the one around it with the same bounds are the same thing: score it under the labelled one.
  const same = (a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.abs(p.left - q.left) <= 2 && Math.abs(p.top - q.top) <= 2 && Math.abs(p.right - q.right) <= 2 && Math.abs(p.bottom - q.bottom) <= 2; };
  const as = (el) => { if (wanted.includes(el.id)) return el.id; const twin = wanted.map((id) => document.getElementById(id)).find((w) => w && (w.contains(el) || el.contains(w)) && same(w, el)); return twin ? twin.id : el.id; };
  for (const id of [...wanted, ...found.found.map((v) => v.el.id)]) words[id] = said(id);
  return { took, layers: document.body.getElementsByTagName('*').length, words, found: found.found.map((v) => [as(v.el), v.kind, v.why]), skipped: found.skipped.map((v) => [as(v.el), v.kind, v.why]) };`) as (names: unknown, wanted: string[]) => { took: number, layers: number, words: Record<string, string>, found: [string, string, string][], skipped: [string, string, string][] };

export type Score = { right: number, wrong: string[], missed: string[], total: number, slowest: string };

// Wrong: a layer taken for something it isn't. Missed: one it didn't take.
export async function score(browser: Awaited<ReturnType<typeof openBrowser>>, list: Frame[], withNames: boolean): Promise<Score> {
  const result: Score = { right: 0, wrong: [], missed: [], total: 0, slowest: '' };
  let worst = 0;
  for (const f of list) {
    await browser.show(f.html, f.width);
    const { took, layers, words, found, skipped } = await browser.run(detectIn, withNames ? f.names : null, Object.keys(f.want));
    if (took > worst) { worst = took; result.slowest = `${took.toFixed(1)} ms for ${layers} layers (${f.title})`; }
    const got = new Map(found.map(([id, kind, why]) => [id, { kind, why }]));
    const said = (id: string) => words[id] ?? '';
    for (const [id, { kind, why }] of got) {
      const want = f.want[id];
      if (want === 'maybe') continue;
      if (want === kind) result.right++;
      else result.wrong.push(`${f.title}: ${id} "${said(id)}" taken for ${kind} (${why}), is ${want ?? 'nothing'}`);
    }
    for (const [id, want] of Object.entries(f.want)) {
      if (want === 'maybe') continue;
      result.total++;
      if (!got.has(id)) result.missed.push(`${f.title}: ${id} "${said(id)}" ${want} missed (${skipped.filter(([s]) => s === id).map(([, k, w]) => `${k}: ${w}`).join(', ') || 'not a shape'})`);
    }
  }
  return result;
}

describe.skipIf(!hasBrowser)('which layers are text fields and buttons', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  beforeAll(async () => { browser = await openBrowser(); }, 30_000);
  afterAll(async () => { await browser?.close(); });

  it('makes what it finds work in the preview when the page asks, and keeps it through an edit', async () => {
    const f = frames().find((x) => x.title.startsWith('sign in, dark'))!;
    const id = (kind: string) => Object.entries(f.want).find(([, want]) => want === kind)![0];
    await browser.show(f.html, f.width);
    const seen = await browser.run((names: unknown) => new Promise<any>((done) => {
      const said: any[] = [];
      addEventListener('message', ({ data }) => {
        if (!data?.mirrorDetected) return;
        said.push(data.mirrorDetected);
        if (said.length > 1) return;
        const { buttons, fields } = data.mirrorDetected;
        postMessage({ mirrorComments: { on: false, pins: [], links: buttons, fields: fields.map((field: any) => ({ ...field, value: '' })) } }, '*');
        setTimeout(() => {
          const live = [...document.querySelectorAll('[data-mirror-link],[data-mirror-box],[data-mirror-eye]')].map((el) => el.id);
          const T = document.querySelector<HTMLElement>('[data-mirror-field]')!;
          T.focus();
          document.execCommand('insertText', false, 'hunter2');
          const hidden = (getComputedStyle(T) as any).webkitTextSecurity;
          document.querySelector<HTMLElement>('[data-mirror-eye]')!.click();
          const shown = (getComputedStyle(T) as any).webkitTextSecurity;
          dispatchEvent(new Event('mirrorupdate')); // an edit: found again, the field kept though it's being typed in
          setTimeout(() => done({ said, live, kind: T.dataset.mirrorField, text: T.textContent, hidden, shown, role: document.querySelector('[data-mirror-link]')?.getAttribute('role') }), 100);
        }, 50);
      });
      postMessage({ mirrorDetect: { names } }, '*');
    }), f.names);
    expect(seen.said[0].fields).toEqual([{ layer: id('password'), input: 'password' }]);
    expect(seen.said[0].buttons).toEqual([id('button')]);
    expect(seen.live.sort()).toEqual([id('password'), id('eye'), id('button')].sort());
    expect(seen).toMatchObject({ kind: 'password', text: 'hunter2', hidden: 'disc', shown: 'none', role: 'button' });
    for (const later of seen.said.slice(1)) expect(later.fields).toContainEqual({ layer: id('password'), input: 'password' });
    expect(browser.errors).toEqual([]);
  }, 60000);

  it('keeps a control named switched off as drawn, though its name says button', async () => {
    const f = frames().find((x) => x.title === 'switched off, named or not')!;
    const off = Object.keys(f.names).filter((id) => /disabled/i.test(f.names[id]));
    await browser.show(f.html, f.width);
    const { found, skipped } = await browser.run(detectIn, f.names, off);
    expect(off).toHaveLength(2);
    expect(skipped).toContainEqual([off.find((id) => f.names[id] === 'Button/Disabled'), 'button', 'off']);
    for (const id of off) {
      expect(found.map(([at]) => at)).not.toContain(id);
      // The field is also faded; the button is drawn like any other.
      expect(skipped).toContainEqual([id, expect.any(String), expect.stringMatching(/^(off|faded)$/)]);
    }
  }, 60000);

  it('finds a button with just an icon by where it is', async () => {
    const f = frames().find((x) => x.title.startsWith('buttons with just an icon'))!;
    await browser.show(f.html, f.width);
    const { found, words } = await browser.run(detectIn, null, Object.keys(f.want));
    const why = Object.fromEntries(found.filter(([, kind]) => kind === 'button').map(([id, , reason]) => [id, reason]));
    const icons = Object.keys(f.want).filter((id) => f.want[id] === 'button' && words[id] === 'div'); // no words in it
    expect(icons.map((id) => why[id]).sort()).toEqual(['after a field', 'back', 'beside a button', 'floating', 'floating', 'one of a toolbar', 'one of a toolbar', 'one of a toolbar']);
  }, 60000);

  it('types after the words before what’s typed ("$", "https://"), and under a floating label', async () => {
    const f = frames().find((x) => x.title.startsWith('fields with words before'))!;
    await browser.show(f.html, f.width);
    const seen = await browser.run(() => new Promise<any>((done) => {
      addEventListener('message', ({ data }) => {
        if (!data?.mirrorDetected) return;
        const { fields } = data.mirrorDetected;
        postMessage({ mirrorComments: { on: false, pins: [], links: [], fields: fields.map((field: any) => ({ ...field, value: '' })) } }, '*');
        setTimeout(() => {
          const typing = fields.map(({ layer }: any) => {
            const F = document.getElementById(layer)!, T = F.querySelector<HTMLElement>('[data-mirror-field]')!;
            return { layer, typed: T.id, ph: T.dataset.ph, left: F.textContent };
          });
          const amount = document.querySelector<HTMLElement>('[data-ph="1,250.00"]')!;
          amount.focus();
          document.execCommand('insertText', false, '80');
          done({ typing, amount: amount.closest('[data-mirror-box]')!.textContent });
        }, 50);
      });
      postMessage({ mirrorDetect: { names: null } }, '*');
    }));
    const fields = Object.keys(f.want).filter((id) => f.want[id] === 'field');
    expect(seen.typing.map((x: any) => x.layer).sort()).toEqual(fields.sort());
    const said = Object.fromEntries(seen.typing.map((x: any) => [x.ph, x.left]));
    expect(said).toEqual({ '1,250.00': '$USD', username: '@', 'acme.com': 'https://', '7700 900123': '🇬🇧 +44', pratik: 'acme.com/', '4242 4242 4242 4242': 'Card number' });
    for (const x of seen.typing) expect(f.texts[x.typed]).toBe(x.ph); // the value's own text layer
    expect(seen.amount).toBe('$80USD');
    expect(browser.errors).toEqual([]);
  }, 60000);

  it('takes lines in a box to write a few lines in: Enter starts one, and long words wrap inside the box', async () => {
    const f = frames().find((x) => x.title.startsWith('boxes to write a few lines in'))!;
    await browser.show(f.html, f.width);
    const fields = await browser.run(() => new Promise<any>((done) => {
      addEventListener('message', ({ data }) => {
        if (data?.mirrorField) (window as any).said = data.mirrorField;
        if (!data?.mirrorDetected || (window as any).asked) return;
        (window as any).asked = true;
        const { fields } = data.mirrorDetected;
        postMessage({ mirrorComments: { on: false, pins: [], links: [], fields: fields.map((field: any) => ({ ...field, value: '' })) } }, '*');
        setTimeout(() => {
          document.querySelector<HTMLElement>('[data-ph="Tell us what you need…"]')!.focus();
          done(fields);
        }, 50);
      });
      postMessage({ mirrorDetect: { names: null } }, '*');
    }));
    expect(fields.map((x: any) => x.input)).toEqual(['textarea', 'textarea', 'textarea']);
    expect(fields.map((x: any) => x.layer).sort()).toEqual(Object.keys(f.want).filter((id) => f.want[id] === 'field').sort());
    await browser.type('Hi,');
    await browser.press('Enter');
    await browser.type('could you deliver the order to the side door on Thursday, after five in the evening?');
    const seen = await browser.run(() => new Promise<any>((done) => setTimeout(() => {
      const T = document.activeElement as HTMLElement, F = T.closest('[data-mirror-box]')!, a = F.getBoundingClientRect(), b = T.getBoundingClientRect();
      done({ value: (window as any).said?.value, text: T.textContent, lines: Math.round(b.height / parseFloat(getComputedStyle(T).lineHeight)), inside: b.left >= a.left && b.right <= a.right && b.bottom <= a.bottom, gone: location.hash });
    }, 50)));
    expect(seen.text).toBe('Hi,\ncould you deliver the order to the side door on Thursday, after five in the evening?');
    expect(seen.value).toBe(seen.text);
    expect(seen.lines).toBeGreaterThanOrEqual(3); // its first line, and the long one wrapped
    expect(seen.inside).toBe(true);
    expect(browser.errors).toEqual([]);
  }, 60000);

  for (const [set, list] of sets) for (const withNames of [false, true]) {
    it(`never takes a tag, chip or anything else for one (${set} frames, ${withNames ? 'with' : 'without'} Paper's names)`, async () => {
      const s = await score(browser, list(), withNames);
      if (process.env.DETECT_REPORT) appendFileSync(process.env.DETECT_REPORT, `\n${set.toUpperCase()}, ${withNames ? 'WITH' : 'WITHOUT'} NAMES: ${s.right} of ${s.total} found, ${s.wrong.length} wrong, slowest ${s.slowest}\n--- wrong\n${s.wrong.join('\n')}\n--- missed\n${s.missed.join('\n')}\n`);
      expect(s.wrong).toEqual([]);
      expect(browser.errors).toEqual([]);
    }, 120_000);
  }
});
