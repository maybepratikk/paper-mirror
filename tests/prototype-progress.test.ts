import { mkdtempSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createBridge } from '../bridge/service.mjs';
import { createStore } from '../bridge/store.mjs';
import { hasBrowser, openBrowser } from './browser';

// Make a prototype, in the real page in a real Chrome, against a helper of its
// own (on a port of its own) with two frames selected in a made-up Paper and
// a made-up agent: the frame picker says how it's going in place of the
// frame's name, all of its words, flowing to their width and back; the send
// button stays away, and the name comes back at the width it had.
const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const AGENT = 'proto-agent-1';
// A short name, and one longer than the picker (cut short there, as names are).
const FRAMES = [{ id: '1-0', name: 'Sign up' }, { id: '2-0', name: 'Onboarding: choose your workspace plan' }];

function madeUpPaper() {
  return {
    async connect() {},
    async basicInfo() {
      return { fileId: 'file', pageId: 'p', tokenHash: 't', nodeCount: 4, tokens: [], artboards: FRAMES.map(({ id, name }) => ({ id, name, width: 390, height: 844, childCount: 1 })) };
    },
    async selection() {
      return { fileId: 'file', selectedNodes: FRAMES.map(({ id }) => ({ id, component: 'Frame', artboardId: null, width: 390, height: 844 })) };
    },
    async render() { return { html: '<!doctype html><div style="width:390px;height:844px;background:#fff"><p>Hi</p></div>' }; },
    async release() {},
    async close() {},
  };
}

// What the page shows, read in it. cut: words shown that don't all fit.
// hugs: while it says how it's going, it's exactly as wide as its mark and
// words, and its padding.
function looks() {
  const button = document.querySelector<HTMLElement>('#frame-button')!;
  const shown = (element: Element | null) => Boolean(element?.getClientRects().length);
  const label = button.querySelector<HTMLElement>('.progress-label:not(.send-ghost)')!;
  const cancel = button.querySelector<HTMLElement>('.send-cancel')!;
  const box = button.getBoundingClientRect();
  const inside = (element: HTMLElement) => { const part = element.getBoundingClientRect(); return part.left >= box.left && part.right <= box.right; };
  const cut = (element: HTMLElement) => shown(element) && (element.scrollWidth > element.clientWidth || !inside(element));
  return {
    working: button.hasAttribute('data-working'),
    cancels: button.hasAttribute('data-cancels'),
    words: shown(label) ? label.textContent : null,
    cancelShown: shown(cancel) && getComputedStyle(cancel).opacity === '1',
    cut: cut(label) || cut(cancel),
    hugs: (() => {
      if (!button.hasAttribute('data-working')) return null;
      const mark = button.querySelector('.working-icon:not(.send-ghost)')!.getBoundingClientRect();
      const words = button.querySelector('.send-words')!.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(button);
      return Math.abs(box.width - (words.right - mark.left + parseFloat(paddingLeft) + parseFloat(paddingRight))) < 0.01;
    })(),
    name: shown(button.querySelector('#frame-name')) ? button.querySelector('#frame-name')!.textContent : null,
    chevron: shown(button.querySelector('.frame-chevron:not(.send-ghost)')),
    button: box.width,
    toolbar: document.querySelector('.controls')!.getBoundingClientRect().width,
    menu: !document.querySelector<HTMLElement>('#frame-menu')!.hidden,
    pill: !document.querySelector<HTMLElement>('#send-comments')!.hidden,
  };
}
// From now on, every frame: the toolbar's width, whether the pointer is on the
// frame picker, and whether the send button showed.
function record() {
  const toolbar = document.querySelector('.controls')!;
  const button = document.querySelector('#frame-button')!;
  const send = document.querySelector<HTMLElement>('#send-comments')!;
  const seen = (window as any).seen = { widths: [] as number[], hovered: [] as number[], pill: false };
  const tick = () => {
    const width = toolbar.getBoundingClientRect().width;
    if (seen.widths.at(-1) !== width) seen.widths.push(width);
    if (button.matches(':hover') && !seen.hovered.includes(width)) seen.hovered.push(width);
    if (!send.hidden) seen.pill = true;
    requestAnimationFrame(tick);
  };
  tick();
}
const settle = () => new Promise((done) => setTimeout(done, 600)); // the 340 ms flow, and the words' swap

describe.skipIf(!hasBrowser)('Make a prototype: the frame picker shows how it’s going', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  let bridge: ReturnType<typeof createBridge>;
  let base: string;
  let listening: AbortController;

  beforeAll(async () => {
    // A free port, so the helper can take this page's requests as its own
    // (it does for its own port, which is 47831 otherwise).
    const port = await new Promise<number>((done) => { const probe = createServer().listen(0, '127.0.0.1', () => { const { port: free } = probe.address() as any; probe.close(() => done(free)); }); });
    base = `http://127.0.0.1:${port}`;
    const assets = new Map<string, { mime: string, bytes: Buffer }>();
    bridge = createBridge({
      sites: [base], assets, store: createStore(), agentsHome: mkdtempSync(join(tmpdir(), 'pm-proto-')), agentGrace: 60_000,
      paperFactory: () => madeUpPaper(),
      autopilotOptions: { claude: () => null, bins: { codex: () => null, gemini: () => null }, spawn: () => { throw new Error('Nothing runs here'); } },
    });
    await bridge.listen(port);
    // The page, talking to this helper, not the one on 47831.
    const page = await build({ entryPoints: [at('web/src/app.js')], bundle: true, write: false, format: 'esm', define: { PAPER_MIRROR_SHADERS: 'null' } });
    assets.set('/index.html', { mime: 'text/html; charset=utf-8', bytes: readFileSync(at('web/index.html')) });
    assets.set('/style.css', { mime: 'text/css; charset=utf-8', bytes: readFileSync(at('web/style.css')) });
    assets.set('/InterVariable.ttf', { mime: 'font/ttf', bytes: readFileSync(at('web/InterVariable.ttf')) });
    assets.set('/app.js', { mime: 'text/javascript; charset=utf-8', bytes: Buffer.from(page.outputFiles[0].text.replaceAll('47831', String(port))) });
    // An agent that's there (listening for sends), so Make a prototype asks it.
    listening = new AbortController();
    fetch(`${base}/agent/next-send?agent=${AGENT}&timeout=600`, { signal: listening.signal }).catch(() => {});
    browser = await openBrowser();
    await browser.resize(1512, 982);
  }, 60_000);
  afterAll(async () => {
    listening?.abort();
    await browser?.close();
    await bridge?.close();
  });

  const until = async <T>(read: () => T | Promise<T>, ok: (value: T) => boolean, what: string) => {
    for (let tries = 0; tries < 100; tries += 1) {
      const value = await read();
      if (ok(value)) return value;
      await new Promise((done) => setTimeout(done, 100));
    }
    throw new Error(`Never: ${what}`);
  };
  const look = () => browser.run(looks);
  const open = async () => {
    await browser.open(`${base}/`);
    await until(look, (now) => Boolean(now.name) && !now.working, 'the frame picker');
    await until(() => browser.run(() => document.querySelector<HTMLElement>('#make-prototype') !== null), Boolean, 'Make a prototype');
  };
  const makePrototype = () => browser.run(() => {
    document.querySelector<HTMLElement>('#frame-button')!.click();
    document.querySelector<HTMLElement>('#make-prototype')!.click();
  });
  const request = async () => {
    const { comments } = await (await fetch(`${base}/comments?file=file`)).json();
    return comments.find((comment) => comment.kind === 'prototype');
  };
  beforeEach(open, 30_000);

  // Points at the frame picker, then at the toolbar's first button.
  const hover = async () => {
    const { x, y } = await browser.run(() => { const box = document.querySelector('#frame-button')!.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; });
    await browser.point(x, y);
    await settle();
  };
  const leave = async () => {
    const { x, y } = await browser.run(() => { const box = document.querySelector('.controls button')!.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; });
    await browser.point(x, y);
    await settle();
  };

  // Picks a frame in the frame menu, as you would.
  const pick = async (id: string) => {
    await browser.run((frame: string) => {
      document.querySelector<HTMLElement>('#frame-button')!.click();
      document.querySelector<HTMLElement>(`.frame-option[data-id="${frame}"]`)!.click();
    }, id);
    await until(look, (now) => now.name === FRAMES.find((frame) => frame.id === id)!.name, 'the frame picked');
    await settle();
  };

  it.each(FRAMES)('says how it’s going where the frame’s name was, all of it and no more, then shows the name again at its width ($name)', async ({ id: frame }) => {
    await pick(frame);
    await leave();
    const before = await look();
    await browser.run(record);
    await makePrototype();

    // Nobody has it yet: it can be taken back. Its words are all there.
    await until(look, (now) => now.words === 'Waiting for agent', 'waiting');
    await settle();
    const waiting = await look();
    expect(waiting).toMatchObject({ working: true, cancels: true, cut: false, hugs: true, name: null, chevron: false, menu: false, pill: false });
    // Pointing at it reads Cancel, all of it, at the same width.
    await hover();
    expect(await look()).toMatchObject({ cancelShown: true, cut: false, hugs: true, button: waiting.button, toolbar: waiting.toolbar });
    await leave();
    // The agent picks it up.
    await (await fetch(`${base}/agent/comments?agent=${AGENT}`)).json();
    await until(look, (now) => now.words === 'Iterating', 'iterating');
    await settle();
    const iterating = await look();
    expect(iterating).toMatchObject({ working: true, cancels: false, cut: false, hugs: true, name: null, pill: false });
    expect(iterating.button).toBeLessThan(waiting.button);
    // Pointed at and pressed meanwhile, it neither changes, opens nor cancels.
    await hover();
    expect(await look()).toMatchObject({ cancelShown: false, hugs: true, button: iterating.button, toolbar: iterating.toolbar, words: 'Iterating' });
    await browser.run(() => document.querySelector<HTMLElement>('#frame-button')!.click());
    expect(await look()).toMatchObject({ menu: false, words: 'Iterating' });
    await leave();
    // It links the screens: done, and the name is back at exactly its width.
    const { id } = await request();
    const linked = await (await fetch(`${base}/agent/links`, { method: 'POST', body: JSON.stringify({ id, agent: AGENT, links: [{ screen: '1-0', layer: '1-0', to: '2-0' }] }) })).json();
    expect(linked.linked).toBe(1);
    await until(look, (now) => !now.working, 'the name again');
    await settle();
    expect(await look()).toMatchObject({ name: before.name, chevron: true, words: null, button: before.button, toolbar: before.toolbar, pill: false });
    // The width flowed between them (widths in between), never changed while
    // pointed at, and the send button never showed.
    const seen = await browser.run(() => (window as any).seen);
    expect(seen.pill).toBe(false);
    // Wider than a short name, narrower than a long one.
    const between = (width: number, one: number, other: number) => width > Math.min(one, other) && width < Math.max(one, other);
    expect(seen.widths.some((width: number) => between(width, before.toolbar, waiting.toolbar))).toBe(true);
    expect(seen.widths.some((width: number) => between(width, waiting.toolbar, iterating.toolbar))).toBe(true);
    expect(seen.widths.some((width: number) => between(width, iterating.toolbar, before.toolbar))).toBe(true);
    expect(seen.widths.at(-1)).toBe(before.toolbar);
    expect([...seen.hovered].sort()).toEqual([waiting.toolbar, iterating.toolbar].sort());
  }, 30_000);

  it('cancels while no agent has it, from where the name was, and shows the name again at its width', async () => {
    await leave();
    const before = await look();
    await browser.run(record);
    await makePrototype();
    await until(look, (now) => now.words === 'Waiting for agent', 'waiting');
    await browser.run(() => document.querySelector<HTMLElement>('#frame-button')!.click());
    await until(look, (now) => !now.working, 'the name again');
    await settle();
    expect(await look()).toMatchObject({ name: before.name, chevron: true, menu: false, pill: false, button: before.button, toolbar: before.toolbar });
    expect(await request()).toBeUndefined();
    const seen = await browser.run(() => (window as any).seen);
    expect([seen.pill, seen.widths.at(-1)]).toEqual([false, before.toolbar]);
  }, 30_000);

  it('leaves the send button to draft comments, as it was', async () => {
    const draft = { id: 'draft-1', frame: '1-0', node: '1-0', text: 'Make it bigger', state: 'draft' };
    const comments = (method: string, query = '', body?: object) => fetch(`${base}/comments?file=file${query}`, { method, headers: { Origin: base }, body: body && JSON.stringify(body) });
    await comments('PUT', '', { comment: draft });
    const label = () => browser.run(() => document.querySelector<HTMLElement>('#send-comments')!.hidden ? null : document.querySelector('#send-label')!.textContent);
    await until(label, (text) => text === 'Send 1 to agent', 'the send button for the draft');
    await settle(); // it has grown in
    const before = await look();
    await makePrototype();
    expect(await until(look, (now) => now.words === 'Waiting for agent', 'waiting')).toMatchObject({ working: true, pill: true });
    expect(await label()).toBe('Send 1 to agent');
    await browser.run(() => document.querySelector<HTMLElement>('#frame-button')!.click());
    await until(look, (now) => !now.working, 'the name again');
    expect(await label()).toBe('Send 1 to agent');
    await settle();
    expect((await look()).toolbar).toBe(before.toolbar);
    await comments('DELETE', '&id=draft-1');
  }, 30_000);
});
