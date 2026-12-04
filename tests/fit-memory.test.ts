import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());

// What the browser keeps, and a mirror tab that uses it.
const browser = (kept: Record<string, string> = {}) => ({
  kept,
  getItem: (key: string) => kept[key] ?? null,
  setItem: (key: string, value: string) => { kept[key] = value; },
});
async function tab(storage?: object) {
  vi.resetModules();
  vi.stubGlobal('localStorage', storage ?? { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } });
  return import('../web/src/fit-memory.js');
}

describe('the design width (F), remembered for each frame', () => {
  it('is on only for the frames you turned it on for', async () => {
    const { atDesignWidth, keepDesignWidth } = await tab(browser());
    expect(atDesignWidth('file 1-0')).toBe(false);
    keepDesignWidth('file 1-0', true);
    keepDesignWidth('file 2-0', true);
    keepDesignWidth('file 2-0', false);
    expect(['file 1-0', 'file 2-0', 'copy 1-0'].map(atDesignWidth)).toEqual([true, false, false]);
  });

  it('is still there after a reload, and keeps only ids', async () => {
    const storage = browser();
    (await tab(storage)).keepDesignWidth('file 1-0', true);
    expect((await tab(storage)).atDesignWidth('file 1-0')).toBe(true);
    expect(storage.kept).toEqual({ 'paper-mirror-fit': '["file 1-0"]' });
  });

  it('two tabs don’t undo each other', async () => {
    const storage = browser();
    const [one, two] = [await tab(storage), await tab(storage)];
    one.keepDesignWidth('file 1-0', true);
    two.keepDesignWidth('file 2-0', true);
    expect([one.atDesignWidth('file 1-0'), one.atDesignWidth('file 2-0')]).toEqual([true, true]);
  });

  it('starts anew where it was one setting for all frames, or where something else is kept', async () => {
    for (const old of ['1', '0', 'null', '{}', 'nonsense']) {
      const storage = browser({ 'paper-mirror-fit': old });
      const { atDesignWidth, keepDesignWidth } = await tab(storage);
      expect(atDesignWidth('file 1-0')).toBe(false);
      keepDesignWidth('file 1-0', true);
      expect(storage.kept['paper-mirror-fit']).toBe('["file 1-0"]');
    }
  });

  it('works until the tab closes in a browser that keeps nothing', async () => {
    const { atDesignWidth, keepDesignWidth } = await tab();
    keepDesignWidth('file 1-0', true);
    expect([atDesignWidth('file 1-0'), atDesignWidth('file 2-0')]).toEqual([true, false]);
    expect((await tab()).atDesignWidth('file 1-0')).toBe(false);
  });

  it('keeps the last 200', async () => {
    const storage = browser();
    const { atDesignWidth, keepDesignWidth } = await tab(storage);
    for (let n = 1; n <= 201; n++) keepDesignWidth(`file ${n}-0`, true);
    expect(JSON.parse(storage.kept['paper-mirror-fit'])).toHaveLength(200);
    expect(['file 1-0', 'file 2-0', 'file 201-0'].map(atDesignWidth)).toEqual([false, true, true]);
  });
});
