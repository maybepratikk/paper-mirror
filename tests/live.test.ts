import { afterEach, describe, expect, it, vi } from 'vitest';
import { PaperError } from '../bridge/paper.mjs';
import { Watcher } from '../bridge/watcher.mjs';

afterEach(() => vi.useRealTimers());

const seconds = (n: number) => vi.advanceTimersByTimeAsync(n * 1000);
type Layer = { id: string, color: string, width: number, hidden?: boolean };

// A Paper file with one frame of layers. The preview is the frame's code as it
// is, so a test can read off it what the mirror shows.
function fakePaper() {
  const layers: Layer[] = ['title', 'text', 'icon', 'badge', 'price'].map((id) => ({ id, color: 'black', width: 100 }));
  const write = ({ id, color }: Layer) => `<div id="${id}" style={{ color: '${color}' }} />`;
  const paper = {
    layers: true as boolean, // Paper can export one layer as it is inside its frame
    list: layers,
    selected: ['title'],
    calls: [] as { name: string, at: number }[],
    took: 0, // how long each answer takes, in ms, or only the one named by `slow`
    slow: '',
    write: (layer: Layer) => write(layer),
    layer: async (_file: string, id: string) => {
      await paper.call(`layer ${id}`);
      const layer = paper.list.find((item) => item.id === id);
      if (!layer) throw new PaperError(`Node not found: ${id}`);
      return paper.write(layer);
    },
    async call(name: string) {
      paper.calls.push({ name, at: Date.now() });
      if (paper.took && (!paper.slow || paper.slow === name)) await new Promise((done) => setTimeout(done, paper.took));
    },
    async connect() {},
    async close() {},
    async release() {},
    async basicInfo() {
      return { fileId: 'file', pageId: 'p', tokenHash: 't', nodeCount: paper.list.length, tokens: [], artboards: [{ id: 'home', name: 'Home', width: 390, height: 844, childCount: paper.list.length }] };
    },
    async selection() {
      await paper.call('selection');
      return {
        fileId: 'file',
        selectedNodes: paper.selected.map((id) => {
          if (id === 'home') return { id, component: 'Frame', artboardId: null, parentId: 'root', width: 390, height: 844, x: 0, y: 0 };
          const index = paper.list.findIndex((layer) => layer.id === id);
          return { id, component: 'Text', artboardId: index < 0 ? 'other' : 'home', parentId: index < 0 ? 'other' : 'home', width: paper.list[index]?.width ?? 10, height: 20, x: 0, y: index * 20 };
        }),
      };
    },
    async render() {
      await paper.call('frame');
      return paper.draw(`(\n    <div id="home">\n${paper.list.filter((layer) => !layer.hidden).map((layer) => `      ${write(layer)}\n`).join('')}    </div>\n  )`);
    },
    async draw(code: string) { return { html: code, code }; },
    // The names of the calls since this moment.
    since(at: number) { return paper.calls.filter((call) => call.at >= at).map((call) => call.name); },
    style(id: string, change: Partial<Layer>) { Object.assign(paper.list.find((layer) => layer.id === id)!, change); },
  };
  return paper;
}

const pro = { settings: () => ({ pro: true }), usage: () => ({ week: 0 }) };

async function live({ idle = 0, selected = ['title'], mode = 'live', busy = () => false, store = undefined as any } = {}) {
  vi.useFakeTimers();
  const paper = fakePaper();
  paper.selected = ['home'];
  const watcher = new Watcher({ paper, mode, busy, store });
  watcher.addViewer('a');
  await seconds(0.1);
  paper.selected = selected;
  // Activity keeps it from pausing by itself while a test waits.
  for (let left = idle; left > 0; left -= 60) { watcher.activity(); await seconds(Math.min(60, left)); }
  watcher.activity();
  const shows = () => watcher.frame?.html ?? '';
  // How long until the mirror shows this, in seconds.
  const until = async (text: string, limit = 40) => {
    const start = Date.now();
    while (!shows().includes(text) && Date.now() - start < limit * 1000) await seconds(0.05);
    return (Date.now() - start) / 1000;
  };
  return { paper, watcher, shows, until };
}

describe('an edit to the selected layer', () => {
  it('shows within about two seconds, however long nothing had changed', async () => {
    for (const idle of [5, 40, 75, 280]) {
      const { paper, until } = await live({ idle });
      const at = Date.now();
      paper.style('title', { color: 'red' });
      expect(await until("id=\"title\" style={{ color: 'red'")).toBeLessThan(2.5);
      expect(paper.since(at)).not.toContain('frame');
    }
  });

  it('is followed by one reading of the whole frame, once the edits are over', async () => {
    for (const idle of [8, 120]) { // at 8 seconds the next one is due soon
      const { paper, until } = await live({ idle });
      paper.style('title', { color: 'red' });
      await until("'red'");
      const at = Date.now();
      for (const color of ['green', 'blue', 'pink', 'grey', 'white']) { paper.style('title', { color }); await seconds(2); }
      expect(paper.since(at)).not.toContain('frame');
      expect(await until("'white'")).toBeLessThan(2.5);
      await seconds(7);
      expect(paper.since(at).filter((name) => name === 'frame')).toHaveLength(1);
    }
  });

  it('doesn’t bring on more readings of the whole frame when one shows it first', async () => {
    const { paper, shows } = await live({ idle: 120, selected: ['title', 'text'] });
    const layer = paper.layer;
    paper.layer = async (file, id) => { const text = await layer(file, id); return text.replace('red', 'black'); }; // as if it were read just before the edit
    paper.style('title', { color: 'red' });
    await seconds(31);
    expect(shows()).toContain("'red'");
    const at = Date.now();
    await seconds(20);
    expect(paper.since(at)).not.toContain('frame');
  });

  it('shows at once when you see the mirror again, also what you did to other layers', async () => {
    for (const mode of ['live', 'saver']) {
      const { paper, watcher, until } = await live({ idle: 120, mode, store: pro });
      await until('never', 3);
      watcher.view('a', { visible: false, returned: false });
      await seconds(5);
      paper.style('text', { color: 'red' });
      await seconds(5);
      watcher.view('a', { visible: true, returned: false });
      expect(await until("'red'")).toBeLessThan(0.2);
    }
  });

  it('is read right after the selection, at most every two seconds', async () => {
    const { paper } = await live({ idle: 60 });
    const at = Date.now();
    await seconds(20);
    const calls = paper.calls.filter((call) => call.at >= at && call.name !== 'frame');
    const reads = calls.filter((call) => call.name === 'layer title');
    expect(reads.length).toBeGreaterThan(7);
    expect(reads.length).toBeLessThanOrEqual(10);
    for (const read of reads) expect(calls[calls.indexOf(read) - 1]).toEqual({ name: 'selection', at: read.at });
  });

  it('still shows when you select something else right after it', async () => {
    const { paper, until } = await live({ idle: 60 });
    await seconds(1);
    const at = Date.now();
    paper.style('title', { color: 'red' });
    paper.selected = ['text'];
    expect(await until("'red'")).toBeLessThan(1.5);
    expect(paper.since(at)).not.toContain('frame');
    await seconds(10);
    expect(paper.since(at).filter((name) => name === 'layer title')).toHaveLength(1);
  });

  it('can change the layer’s size without a reading of the whole frame', async () => {
    const { paper, until } = await live({ idle: 60 });
    const at = Date.now();
    paper.style('title', { color: 'red' });
    await until("'red'");
    paper.style('title', { width: 140 });
    await seconds(3);
    expect(paper.since(at)).not.toContain('frame');
  });

  it('shows in up to three layers at once', async () => {
    const { paper, until } = await live({ idle: 60, selected: ['title', 'icon', 'price'] });
    const at = Date.now();
    paper.style('price', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(2.5);
    expect(paper.since(at)).not.toContain('frame');
  });
});

describe('what a layer’s own code can’t show', () => {
  it('a layer that moves among its neighbours', async () => {
    const { paper, shows } = await live({ idle: 60 });
    paper.list.push(paper.list.shift()!);
    await seconds(1.5);
    expect(shows().indexOf('"title"')).toBeGreaterThan(shows().indexOf('"price"'));
  });

  it('a new layer', async () => {
    const { paper, until } = await live({ idle: 60 });
    paper.list.push({ id: 'new', color: 'red', width: 10 });
    paper.selected = ['new'];
    expect(await until('"new"')).toBeLessThan(1.5);
  });

  it('a layer that’s hidden and shown again, without reading the frame all the time', async () => {
    const { paper, until } = await live({ idle: 60 });
    paper.style('title', { hidden: true });
    await seconds(40);
    const at = Date.now();
    await seconds(30);
    expect(paper.since(at).filter((name) => name === 'frame').length).toBeLessThanOrEqual(6);
    paper.style('title', { hidden: false });
    expect(await until('"title"')).toBeLessThan(6);
  });

  it('a layer that’s deleted', async () => {
    const { paper, watcher, shows } = await live({ idle: 60 });
    paper.list.shift();
    paper.selected = ['text'];
    await seconds(3);
    expect(shows()).not.toContain('"title"');
    expect(watcher.status()).toMatchObject({ state: 'ready', notice: null });
  });

  it('a layer Paper won’t export on its own', async () => {
    const { paper, watcher, until } = await live({ idle: 60, selected: ['text'] });
    paper.layer = async (_file, id) => { await paper.call(`layer ${id}`); throw new PaperError('Not on this page'); };
    paper.selected = ['title'];
    const at = Date.now();
    paper.style('title', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(2);
    await seconds(20);
    paper.style('title', { color: 'green' });
    expect(await until("'green'")).toBeLessThan(6);
    expect(paper.since(at).filter((name) => name === 'layer title')).toHaveLength(1);
    expect(watcher.status()).toMatchObject({ state: 'ready', notice: null });
  });

  it('code that can’t be put into the frame', async () => {
    const { paper, until } = await live({ idle: 60 });
    const write = paper.write;
    paper.write = (layer) => `import { Water } from '@paper-design/shaders-react';\n${write(layer)}`;
    paper.style('title', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(2.5);
  });
});

describe('when Live reads the whole frame', () => {
  it('every few seconds while the frame itself is selected, right after the selection', async () => {
    const { paper, until } = await live({ idle: 120, selected: ['home'] });
    paper.took = 90;
    paper.style('badge', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(3.5);
    await seconds(60);
    const at = Date.now();
    await seconds(30);
    const calls = paper.calls.filter((call) => call.at >= at);
    const reads = calls.filter((call) => call.name === 'frame');
    expect(reads.length).toBeLessThanOrEqual(11);
    for (const read of reads) expect(calls[calls.indexOf(read) - 1]).toEqual({ name: 'selection', at: read.at - 90 });
  });

  it('every few seconds while many layers are selected, or Paper can’t export one as it is', async () => {
    for (const layers of [true, false]) {
      const { paper, until } = await live({ idle: 120, selected: layers ? ['title', 'text', 'icon', 'badge'] : ['title'] });
      paper.layers = layers;
      await seconds(5);
      const at = Date.now();
      paper.style('title', { color: 'red' });
      expect(await until("'red'")).toBeLessThan(6);
      expect(paper.since(at).filter((name) => name.startsWith('layer'))).toEqual([]);
    }
  });

  it('rarely while nothing happens, for edits by someone else', async () => {
    const { paper, until } = await live({ idle: 120 });
    const at = Date.now();
    await seconds(120);
    expect(paper.since(at).filter((name) => name === 'frame').length).toBeLessThanOrEqual(5);
    paper.style('price', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(31);
  });

  it('sooner after you select another layer, and while an agent is at work', async () => {
    const { paper, watcher, until } = await live({ idle: 120 });
    paper.selected = ['text'];
    await seconds(3);
    paper.style('price', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(9);

    let busy = false;
    watcher.busy = () => busy;
    for (let i = 0; i < 2; i++) { watcher.activity(); await seconds(60); }
    busy = true;
    paper.style('price', { color: 'green' });
    expect(await until("'green'")).toBeLessThan(5);
  });

  it('not for a layer Paper writes differently on its own', async () => {
    const { paper, shows } = await live();
    paper.write = ({ id, color }) => `<div id="${id}" style={{ color: '${color}', order: 0 }} />`;
    await seconds(60);
    const at = Date.now();
    await seconds(60);
    expect(paper.since(at).filter((name) => name === 'frame').length).toBeLessThanOrEqual(3);
    expect(shows()).not.toContain('order');
  });

  it('leaves Paper alone for longer when it answers slowly', async () => {
    for (const [selected, slow, took] of [['title', 'selection', 800], ['home', 'frame', 2000], ['title', 'layer title', 1500]] as const) {
      const { paper } = await live({ idle: 5, selected: [selected] });
      Object.assign(paper, { slow, took });
      await seconds(30);
      const at = Date.now();
      await seconds(120);
      const busy = paper.since(at).filter((name) => name === slow).length * took / 120_000;
      expect(busy, slow).toBeGreaterThan(0.1);
      expect(busy, slow).toBeLessThan(0.27);
    }
  });
});

// Saver on Paper Pro reads what's selected too, less often than Live.
describe('Saver on Paper Pro', () => {
  const saver = (options = {}) => live({ mode: 'saver', store: pro, ...options });
  const quiet = 31; // seconds without activity until it checks less often

  it('shows an edit to the selected layer within about five seconds, however long nothing had changed', async () => {
    for (const idle of [1, 4, 40, 200]) {
      const { paper, until } = await saver({ idle });
      await seconds(quiet);
      paper.style('title', { color: 'red' });
      expect(await until("'red'")).toBeLessThan(5.5);
    }
  });

  it('is quicker while you work in Paper', async () => {
    const { paper, until } = await saver({ idle: 10 });
    for (const color of ['red', 'green', 'blue']) {
      paper.style('title', { color });
      expect(await until(`'${color}'`)).toBeLessThan(3.5);
      await seconds(8);
    }
  });

  it('shows an edit to the selected frame', async () => {
    const { paper, until } = await saver({ idle: 120, selected: ['home'] });
    await seconds(quiet);
    paper.style('badge', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(5.5);
  });

  it('shows what you edited and left between two checks', async () => {
    const { paper, until } = await saver({ idle: 60 });
    paper.selected = ['icon'];
    await seconds(0.5);
    paper.style('icon', { color: 'red' });
    paper.selected = ['price'];
    expect(await until("'red'")).toBeLessThan(14);
  });

  it('misses nothing for longer than half a minute, like an edit by someone else', async () => {
    const { paper, until } = await saver({ idle: 120 });
    paper.style('price', { color: 'red' });
    expect(await until("'red'")).toBeLessThan(31);
    // Or yours, when you were back on the same layer before the next check.
    await seconds(12);
    paper.selected = ['icon'];
    await seconds(0.2);
    paper.style('icon', { color: 'green' });
    paper.selected = ['title'];
    expect(await until("'green'")).toBeLessThan(31);
  });

  it('reads the whole frame twice a minute, and once or twice more after you’ve clicked around', async () => {
    const { paper } = await saver({ idle: 120 });
    await seconds(quiet);
    const at = Date.now();
    await seconds(60);
    expect(paper.since(at).filter((name) => name === 'frame')).toHaveLength(2);
    expect(paper.since(at).length).toBeLessThanOrEqual(28);
    const clicked = Date.now();
    for (const id of ['text', 'icon', 'badge', 'price', 'title', 'text']) { paper.selected = [id]; await seconds(4); }
    await seconds(60);
    expect(paper.since(clicked).filter((name) => name === 'frame').length).toBeLessThanOrEqual(4);
  });

  it('reads a layer right after the selection, which lights it up anyway', async () => {
    const { paper } = await saver({ idle: 60 });
    const at = Date.now();
    await seconds(60);
    const calls = paper.calls.filter((call) => call.at >= at);
    for (const read of calls.filter((call) => call.name.startsWith('layer'))) expect(calls[calls.indexOf(read) - 1]).toEqual({ name: 'selection', at: read.at });
  });

  it('leaves Paper alone while you’re on the mirror', async () => {
    const { paper, watcher } = await saver({ idle: 60 });
    watcher.view('a', { visible: true, returned: true, here: true });
    await seconds(1);
    const at = Date.now();
    await seconds(60);
    expect(paper.since(at).length).toBeLessThanOrEqual(6);
  });
});

describe('when layers aren’t read', () => {
  const reads = (paper: ReturnType<typeof fakePaper>, at = 0) => paper.since(at).filter((name) => name.startsWith('layer'));

  it('one in another frame', async () => {
    const { paper, shows } = await live({ idle: 120, selected: ['elsewhere'] });
    expect(reads(paper)).toEqual([]);
    expect(shows()).toContain('"home"');
    const at = Date.now();
    await seconds(60);
    expect(paper.since(at).filter((name) => name === 'frame').length).toBeLessThanOrEqual(3);
  });

  it('with no mirror tab on screen', async () => {
    for (const mode of ['live', 'saver']) {
      const { paper, watcher } = await live({ idle: 10, mode, store: pro });
      watcher.view('a', { visible: false, returned: false });
      const at = Date.now();
      await seconds(60);
      expect(reads(paper, at)).toEqual([]);
    }
  });

  it('in Saver on the free plan', async () => {
    const { paper } = await live({ idle: 120, mode: 'saver' });
    expect(paper.since(0)).toEqual(['selection', 'frame']);
  });

  it('after the last tab closes, and nothing of the frame is kept', async () => {
    const { paper, watcher } = await live({ idle: 10 });
    const read = paper.layer;
    let answer: () => void = () => {};
    paper.layer = async (file, id) => { const text = await read(file, id); await new Promise<void>((done) => { answer = done; }); return text; };
    paper.style('title', { color: 'red' });
    await seconds(3); // waiting for the layer
    watcher.removeViewer('a');
    answer();
    await seconds(1);
    expect([watcher.frame, watcher.text, watcher.code ?? null, watcher.selected, watcher.target]).toEqual([null, null, null, null, null]);
    const at = Date.now();
    await seconds(30);
    expect(paper.since(at)).toEqual([]);
  });

  it('for a tab that reloaded in the middle of one: it starts again from the selection', async () => {
    const { paper, watcher, until } = await live({ idle: 10 });
    const connects = vi.spyOn(paper, 'connect');
    const read = paper.layer;
    let answer: () => void = () => {};
    paper.layer = async (file, id) => { paper.layer = read; const text = await read(file, id); await new Promise<void>((done) => { answer = done; }); return text; };
    paper.style('title', { color: 'red' });
    await seconds(3);
    watcher.removeViewer('a');
    watcher.addViewer('b');
    answer();
    expect(await until("'red'")).toBeLessThan(0.5);
    expect(connects).not.toHaveBeenCalled();
  });
});

describe('pausing by itself', () => {
  it('doesn’t happen while you click around in the frame, and does once you stop', async () => {
    const { paper, watcher } = await live();
    for (let i = 0; i < 12; i++) { paper.selected = [['title', 'text', 'icon'][i % 3]]; await seconds(60); }
    expect(watcher.paused).toBe(false);
    await seconds(6 * 60);
    expect(watcher.paused).toBe(true);
  });
});
