import { afterEach, describe, expect, it, vi } from 'vitest';
import { Window } from 'happy-dom';

afterEach(() => vi.unstubAllGlobals());

// What a tab keeps until it closes.
const kept = (values: Record<string, string> = {}) => ({
  values,
  getItem: (key: string) => values[key] ?? null,
  setItem: (key: string, value: string) => { values[key] = value; },
  removeItem: (key: string) => { delete values[key]; },
});
// A mirror tab in a window this wide.
async function tab(width = 1512, storage?: object) {
  vi.resetModules();
  const window = new Window({ width, height: 982 });
  const said: string[] = [];
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('dispatchEvent', (event: Event) => { said.push(event.type); return true; });
  vi.stubGlobal('sessionStorage', storage ?? { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } });
  const root = window.document.documentElement;
  const look = () => ({ on: root.hasAttribute('data-preview-width'), width: root.style.getPropertyValue('--preview-width') });
  return { ...(await import('../web/src/preview-width.js')), look, said };
}

describe('the preview at a width of its own (responsive mode)', () => {
  it('fills the window in a new tab', async () => {
    const { startPreviewWidth, previewWidth, shownWidth, look, said } = await tab(1512, kept());
    startPreviewWidth('');
    startPreviewWidth('?width=');
    expect([previewWidth(), shownWidth(), look(), said]).toEqual([null, 1512, { on: false, width: '' }, []]);
  });

  it('knows the device widths in the menu', async () => {
    const { DEVICES, deviceAt } = await tab(1512, kept());
    expect(DEVICES.map((device) => device.width)).toEqual([390, 768, 1280]);
    expect([deviceAt(390)?.name, deviceAt(400)]).toEqual(['Phone', undefined]);
  });

  it('takes the width asked for, and tells the page', async () => {
    const { startPreviewWidth, previewWidth, shownWidth, look, said } = await tab(1512, kept());
    startPreviewWidth('?width=375');
    expect([previewWidth(), shownWidth(), look(), said]).toEqual([375, 375, { on: true, width: '375px' }, ['previewwidth']]);
  });

  it('is never wider than the window, nor narrower than a small phone', async () => {
    const { setPreviewWidth, previewWidth, shownWidth } = await tab(1024, kept());
    setPreviewWidth(1440);
    expect([previewWidth(), shownWidth()]).toEqual([1440, 1024]);
    setPreviewWidth(200);
    expect([previewWidth(), shownWidth()]).toEqual([320, 320]);
    setPreviewWidth(390.6);
    expect(previewWidth()).toBe(391);
  });

  it('fills the window again with no width', async () => {
    const { setPreviewWidth, previewWidth, look, said } = await tab(1512, kept());
    setPreviewWidth(768);
    for (const none of [null, 0, NaN]) setPreviewWidth(none);
    expect([previewWidth(), look(), said]).toEqual([null, { on: false, width: '' }, ['previewwidth', 'previewwidth']]);
  });

  it('keeps the width for this tab across reloads, only where a drag ends', async () => {
    const storage = kept();
    const first = await tab(1512, storage);
    first.startPreviewWidth('?width=390');
    first.setPreviewWidth(500, { keep: false });
    first.setPreviewWidth(480, { keep: false });
    expect(storage.values).toEqual({ 'paper-mirror-width': '390' });
    first.setPreviewWidth(480);
    expect(storage.values).toEqual({ 'paper-mirror-width': '480' });
    const reloaded = await tab(1512, storage);
    reloaded.startPreviewWidth('');
    expect(reloaded.previewWidth()).toBe(480);
    reloaded.setPreviewWidth(null);
    expect(storage.values).toEqual({});
  });

  it('works until the tab closes in a browser that keeps nothing', async () => {
    const { startPreviewWidth, setPreviewWidth, previewWidth } = await tab();
    startPreviewWidth('?width=768');
    expect(previewWidth()).toBe(768);
    setPreviewWidth(390);
    expect(previewWidth()).toBe(390);
    const reloaded = await tab();
    reloaded.startPreviewWidth('');
    expect(reloaded.previewWidth()).toBeNull();
  });
});
