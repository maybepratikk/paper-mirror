import { createHash } from 'node:crypto';
import { Window } from 'happy-dom';
import { describe, expect, it, vi } from 'vitest';
import { frameUpdate } from '../bridge/frame-update.mjs';
import { renderFrame, renderScreenshot } from '../bridge/render.mjs';

// A preview on screen, as the browser has it: the page, and the script in it.
function preview(html: string, { fonts = {} } = {}) {
  const window = new Window({ settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true, handleDisabledFileLoadingAsSuccess: true } }) as any;
  const { document } = window;
  const parse = (page: string) => new window.DOMParser().parseFromString(page, 'text/html');
  const page = parse(html);
  document.head.innerHTML = page.head.innerHTML;
  document.body.innerHTML = page.body.innerHTML;
  Object.defineProperty(document, 'fonts', { value: Object.assign(new Set(), { load: async () => [], ...fonts }) });
  const said: any[] = [];
  const told = vi.fn();
  window.addEventListener('mirrorupdate', told);
  window.Image.prototype.decode = async () => {};
  const { patch, update } = new Function('window', 'document', 'DOMParser', 'Image', 'Event', 'parent', 'dispatchEvent', 'scrollTo', `return ${frameUpdate}()`)(
    window, document, window.DOMParser, window.Image, window.Event, { postMessage: (message: any) => said.push(message) },
    (event: any) => window.dispatchEvent(event), (...at: number[]) => said.push(['scroll', ...at]));
  const layer = (id: string) => document.getElementById(id);
  const frame = () => document.querySelector('.frame-layout')?.outerHTML;
  return { window, document, parse, patch, update, said, told, layer, frame };
}
const page = (inside: string, tokens: any[] = []) => renderFrame(`<div id="1-0" style={{ display: 'flex' }}>${inside}</div>`, { width: 390, height: 300 }, tokens);
const frameOf = (view: ReturnType<typeof preview>, html: string) => view.parse(html).querySelector('.frame-layout').outerHTML;

describe('an edit in the preview on screen', () => {
  it('changes only what’s different, in the layers that are there', async () => {
    const view = preview(page(`<p id="2-0" style={{ color: 'red' }}>One</p><p id="3-0">Two</p>`));
    const [one, two, words] = [view.layer('2-0'), view.layer('3-0'), view.layer('2-0').firstChild];
    const changed: string[] = [];
    new view.window.MutationObserver((list: any[]) => changed.push(...list.map(({ type, target }) => `${type} ${target.id}`))).observe(view.document.body, { subtree: true, attributes: true, childList: true, characterData: true });
    const next = page(`<p id="2-0" style={{ color: 'blue' }}>One</p><p id="3-0">Two</p>`);
    await view.update({ seq: 1, page: next });
    await view.window.happyDOM.waitUntilComplete();
    expect(view.frame()).toBe(frameOf(view, next));
    expect([view.layer('2-0') === one, view.layer('3-0') === two, one.firstChild === words]).toEqual([true, true, true]);
    expect(changed).toEqual(['attributes 2-0']);
    expect([view.said, view.told.mock.calls.length]).toEqual([[{ mirrorUpdated: 1 }], 1]);
  });

  it('keeps layers that moved, and adds and removes the others', async () => {
    const rows = (...ids: number[]) => page(ids.map((n) => `<p id="${n}-0">${n}</p>`).join(''));
    const view = preview(rows(2, 3, 4, 5));
    const [three, five] = [view.layer('3-0'), view.layer('5-0')];
    await view.update({ seq: 1, page: rows(5, 9, 3) });
    expect(view.frame()).toBe(frameOf(view, rows(5, 9, 3)));
    expect(view.layer('3-0') === three && view.layer('5-0') === five).toBe(true);
  });

  it('doesn’t touch the other layers when one goes', async () => {
    const rows = (...ids: number[]) => page(ids.map((n) => `<p id="${n}-0">${n}</p>`).join(''));
    const view = preview(rows(2, 3, 4, 5));
    let changes = 0;
    new view.window.MutationObserver((list: any[]) => { changes += list.length; }).observe(view.document.body, { subtree: true, attributes: true, childList: true });
    await view.update({ seq: 1, page: rows(3, 4, 5) });
    await view.window.happyDOM.waitUntilComplete();
    expect(changes).toBe(1);
  });

  it('ends up as the new version, whatever the edit', () => {
    let seed = 7;
    const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const tree = (ids: number[], deep = 0): string => Array.from({ length: pick(5) }, () => {
      if (pick(4) === 0) return ['text', 'more text'][pick(2)];
      const id = pick(3) && ids.length ? ` id="${ids.splice(pick(ids.length), 1)[0]}-0"` : '';
      const tag = ['div', 'p', 'span'][pick(3)];
      return `<${tag}${id} style="color:${['red', 'blue'][pick(2)]}"${pick(2) ? ' data-a="1"' : ''}>${deep < 3 ? tree(ids, deep + 1) : 'x'}</${tag}>`;
    }).join('');
    const view = preview(page('a'));
    for (let round = 0; round < 300; round++) {
      const [old, next] = [0, 1].map(() => {
        const root = view.document.createElement('div');
        root.innerHTML = tree(Array.from({ length: 12 }, (_, i) => i));
        return root;
      });
      const want = next.innerHTML;
      view.patch(old, next);
      expect(old.innerHTML).toBe(want);
    }
  });

  it('leaves what a shader draws alone, and hands it its new settings', async () => {
    const shader = (color: string) => renderFrame(`import { MeshGradient } from '@paper-design/shaders-react';\n<div id="1-0"><p id="3-0">a</p><MeshGradient id="2-0" colors={['${color}']} style={{ width: 10, height: 10 }} /></div>`,
      { width: 390, height: 300 }, [], { runtimeHash: "'sha256-abc='" });
    const view = preview(shader('#ff0000'));
    view.window.mirrorShaders = true;
    const host = view.document.querySelector('[data-mirror-shader]');
    host.innerHTML = '<canvas></canvas>';
    view.document.head.insertAdjacentHTML('afterbegin', '<style data-paper-shader>canvas{width:100%}</style>'); // it adds this too
    const canvas = host.firstChild;
    await view.update({ seq: 1, page: shader('#00ff00') });
    expect(host.isConnected && host.firstChild === canvas && canvas.isConnected).toBe(true);
    expect(view.document.querySelector('[data-paper-shader]')?.textContent).toBe('canvas{width:100%}');
    expect(JSON.parse(host.dataset.mirrorProps).colors).toEqual(['#00ff00']);
  });

  it('can’t show a shader without its script, and says so', async () => {
    const view = preview(page('a'));
    const before = view.frame();
    await view.update({ seq: 4, page: page('b').replace('</body>', '<script data-mirror-runtime></script></body>') });
    expect([view.said, view.frame()]).toEqual([[{ mirrorFailed: 4 }], before]);
  });

  it('replaces the whole frame when it’s another one, and goes to the top', async () => {
    const view = preview(page('<p id="2-0">a</p>'));
    const next = renderScreenshot({ data: 'AAAA', mimeType: 'image/png' }, { width: 200 });
    await view.update({ seq: 1, page: next, scroll: [0, 0] });
    expect(view.document.querySelector('.frame-layout')).toBeNull();
    expect(view.document.querySelector('[data-mirror-screenshot]').src).toContain('AAAA');
    expect(view.said).toEqual([['scroll', 0, 0], { mirrorUpdated: 1 }]);
    await view.update({ seq: 2, page: page('<p id="2-0">a</p>') });
    expect(view.layer('2-0').textContent).toBe('a');
  });

  it('follows the Fit setting', async () => {
    const view = preview(page('a'));
    const fitted = () => view.document.querySelectorAll('meta[name=mirror-fit]').length;
    await view.update({ seq: 1, page: page('a'), fit: true });
    await view.update({ seq: 2, page: page('b'), fit: true });
    expect(fitted()).toBe(1);
    await view.update({ seq: 3, page: page('b') });
    expect(fitted()).toBe(0);
  });

  it('waits for new fonts, but not long, and only once', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'Date'] });
    try {
      const asked: string[] = [];
      const view = preview(page('a'), { fonts: { load: (font: string) => { asked.push(font); return new Promise(() => {}); } } });
      const text = (words: string) => page(`<p id="2-0" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>${words}</p>`, [{ name: '--font-sans', type: 'fontFamily', value: 'Geist' }]);
      void view.update({ seq: 1, page: text('one') });
      await vi.advanceTimersByTimeAsync(700);
      void view.update({ seq: 2, page: text('two') }); // the wait doesn't start again
      await vi.advanceTimersByTimeAsync(250);
      expect(view.layer('2-0')).toBeNull();
      await vi.advanceTimersByTimeAsync(100);
      expect([view.layer('2-0').textContent, view.said]).toEqual(['two', [{ mirrorUpdated: 2 }]]);
      const times = asked.length;
      void view.update({ seq: 3, page: text('three') });
      await vi.advanceTimersByTimeAsync(10);
      expect([view.layer('2-0').textContent, asked.length]).toEqual(['three', times]);
      expect(asked[0]).toMatch(/^normal 600 16px "?Geist/);
    } finally { vi.useRealTimers(); }
  });
});

describe('the preview’s rules', () => {
  const rules = (html: string) => [/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)![1], /<script>(.*?)<\/script>/s.exec(html)![1]];
  const options = { runtimeHash: "'sha256-abc='", localFonts: { origin: 'http://127.0.0.1:47831', lookup: () => null, url: () => '' } };

  it('are the same for every frame, so that each can take the place of another', () => {
    const size = { width: 390, height: 300 };
    const frames = [
      renderFrame('<div id="1-0" />', size, [], options),
      renderFrame(`<div id="1-0" style={{ fontFamily: 'Geist' }}>a</div>`, size, [], options),
      renderFrame(`import { Waves } from '@paper-design/shaders-react';\n<div id="1-0"><Waves id="2-0" /></div>`, size, [], options),
      renderScreenshot({ data: 'AAAA', mimeType: 'image/png' }, { width: 200, ...options }),
    ];
    for (const frame of frames) expect(rules(frame)).toEqual(rules(frames[0]));
  });

  it('allow the script in it', () => {
    const [csp, script] = rules(page('a'));
    expect(csp).toContain(`'sha256-${createHash('sha256').update(script).digest('base64')}'`);
    expect(() => new Function(script)).not.toThrow();
  });
});
