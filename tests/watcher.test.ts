import { afterEach, describe, expect, it, vi } from 'vitest';
import { Watcher, frameFromSelection } from '../bridge/watcher.mjs';
import { ClosedError, LimitError } from '../bridge/paper.mjs';
import { createStore } from '../bridge/store.mjs';

afterEach(() => vi.useRealTimers());

// A fake Paper file. `edit()` changes what get_basic_info reports (free);
// `restyle()` changes only the frame's content, which only get_jsx can see.
function fakePaper() {
  const state: any = { childCount: 3, nodeCount: 40, version: 1, selected: 'home', limit: false };
  const calls: string[] = [];
  const paper = {
    calls,
    state,
    metered: () => calls.filter((name) => name !== 'basic' && name !== 'connect').length,
    async connect() { calls.push('connect'); if (state.closed) throw new Error('connect ECONNREFUSED'); },
    async basicInfo() {
      calls.push('basic');
      if (state.closed) throw new Error('fetch failed');
      if (state.noFile) throw new ClosedError('Open a Paper file to use this tool.');
      return {
        fileId: 'file', pageId: 'p1', tokenHash: 't', nodeCount: state.nodeCount, tokens: [],
        artboards: [
          { id: 'home', name: 'Home', width: 390, height: 844, childCount: state.childCount },
          { id: 'about', name: 'About', width: 390, height: 844, childCount: 2 },
        ],
      };
    },
    async selection() {
      calls.push('selection');
      if (state.noFile) throw new ClosedError('Open a Paper file to use this tool.');
      if (state.limit) throw new LimitError('Weekly MCP limit reached. It resets Monday.');
      const ids = Array.isArray(state.selected) ? state.selected : state.selected ? [state.selected] : [];
      return { fileId: 'file', selectedNodes: ids.map((id) => ({ id, component: 'Frame', artboardId: null, width: 390, height: 844 })) };
    },
    async render({ nodeId }) {
      calls.push('jsx');
      if (state.limit) throw new LimitError('Weekly MCP limit reached. It resets Monday.');
      return { html: `<p>${nodeId} v${state.version}</p>` };
    },
    edit() { state.childCount++; state.nodeCount++; },
    restyle() { state.version++; },
  };
  return paper;
}

function setup(mode = 'saver', store = undefined) {
  vi.useFakeTimers();
  const paper = fakePaper();
  const frames: string[] = [];
  const statuses: any[] = [];
  const watcher = new Watcher({ paper, mode, store, onFrame: ({ html }) => frames.push(html), onStatus: (s) => statuses.push(s) });
  return { paper, watcher, frames, statuses };
}

// A store that has already counted this many of the mirror's calls this week.
function storeWith(calls: number, settings = {}) {
  const store = createStore();
  for (let i = 0; i < calls; i++) store.recordCall();
  store.saveSettings(settings);
  return store;
}

const minutes = (n: number) => n * 60_000;

describe('Saver mode', () => {
  it('opening a tab costs two counted calls, then an idle frame costs nothing', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames).toEqual(['<p>home v1</p>']);
    expect(paper.metered()).toBe(2); // get_selection + get_jsx
    await vi.advanceTimersByTimeAsync(minutes(4));
    expect(paper.metered()).toBe(2);
    expect(paper.calls.filter((c) => c === 'basic').length).toBeGreaterThan(80); // free checks until it pauses at 5 minutes
  });

  it('an edit costs one call once it settles, even when it keeps changing for a while', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    // Dragging: a change every half second for six seconds.
    await vi.advanceTimersByTimeAsync(3000);
    for (let i = 0; i < 12; i++) { paper.edit(); paper.restyle(); await vi.advanceTimersByTimeAsync(500); }
    expect(paper.metered()).toBe(2); // still editing: nothing spent yet
    await vi.advanceTimersByTimeAsync(5000);
    expect(paper.metered()).toBe(3);
    expect(frames.at(-1)).toBe('<p>home v13</p>');
  });

  it('a colour-only edit shows when you come back to the tab', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.restyle();
    watcher.view('a', { visible: false, returned: false });
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.metered()).toBe(2);
    watcher.view('a', { visible: true, returned: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(paper.metered()).toBe(4); // get_selection + get_jsx
    expect(frames.at(-1)).toBe('<p>home v2</p>');
  });

  it('shows the "Select a frame" page when you deselect in Paper and come back', async () => {
    const { paper, watcher, statuses } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = null;
    watcher.view('a', { visible: false, returned: false });
    await vi.advanceTimersByTimeAsync(5000);
    watcher.view('a', { visible: true, returned: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(statuses.at(-1)).toMatchObject({ state: 'select', target: null });
    expect(watcher.frame).toBeNull();
  });

  it('switches frames when you select another one in Paper and come back', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = 'about';
    watcher.view('a', { visible: false, returned: false });
    await vi.advanceTimersByTimeAsync(5000);
    watcher.view('a', { visible: true, returned: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });

  it('stops reading Paper when the last tab closes', async () => {
    const { paper, watcher } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.removeViewer('a');
    const before = paper.calls.length;
    await vi.advanceTimersByTimeAsync(minutes(5));
    expect(paper.calls.length).toBe(before);
  });

  it('stops spending calls after Paper reports the weekly limit, and says when it resets', async () => {
    const { paper, watcher, statuses } = setup();
    paper.state.limit = true;
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(statuses.at(-1)).toMatchObject({ state: 'limit', notice: expect.stringContaining('resets Monday') });
    const tried = paper.calls.filter((c) => c === 'selection').length;
    await vi.advanceTimersByTimeAsync(minutes(10));
    expect(paper.calls.filter((c) => c === 'selection').length).toBe(tried);
  });
});

describe('Paper closing', () => {
  it('goes back to "Select a frame" when Paper quits, and follows the selection when it is back', async () => {
    const { paper, watcher, frames, statuses } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames).toEqual(['<p>home v1</p>']);
    paper.state.closed = true;
    await vi.advanceTimersByTimeAsync(5000);
    expect(statuses.at(-1)).toMatchObject({ state: 'select', target: null });
    expect(watcher.frame).toBeNull();
    paper.state.closed = false;
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(3000);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });
});

describe('No file open in Paper', () => {
  it('shows "Select a frame", spends no counted calls while waiting, and follows once a file is open', async () => {
    const { paper, watcher, frames, statuses } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.noFile = true;
    await vi.advanceTimersByTimeAsync(4000);
    expect(statuses.at(-1)).toMatchObject({ state: 'select', target: null });
    const before = paper.metered();
    await vi.advanceTimersByTimeAsync(minutes(2));
    expect(paper.metered()).toBe(before);
    paper.state.noFile = false;
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(3000);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });
});

describe('Several frames selected', () => {
  it('lists them, shows the first, and switches from the toolbar', async () => {
    const { paper, watcher, frames, statuses } = setup();
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v1</p>');
    expect(statuses.at(-1).frames).toEqual([{ nodeId: 'home', name: 'Home' }, { nodeId: 'about', name: 'About' }]);
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
    expect(statuses.at(-1).target.nodeId).toBe('about');
  });

  it('switching back to a frame already shown costs nothing while the page is unchanged', async () => {
    const { paper, watcher, frames } = setup();
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(100);
    const before = paper.metered();
    watcher.pick('home');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v1</p>');
    expect(paper.metered()).toBe(before);
    paper.edit();
    await vi.advanceTimersByTimeAsync(4000);
    const afterEdit = paper.metered();
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(100);
    expect(paper.metered()).toBe(afterEdit + 1); // the page changed: read it again
  });

  it('keeps the frame on screen when it is still selected, and hides the list for one frame', async () => {
    const { paper, watcher, statuses } = setup('live');
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = ['home', 'about', 'home'];
    await vi.advanceTimersByTimeAsync(1300);
    expect(statuses.at(-1).target.nodeId).toBe('about');
    paper.state.selected = 'home';
    await vi.advanceTimersByTimeAsync(1300);
    expect(statuses.at(-1)).toMatchObject({ frames: [], target: { nodeId: 'home' } });
  });

  it('ignores frames that are not in the selection', async () => {
    const { paper, watcher, frames } = setup();
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.pick('nope');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v1</p>');
  });
});

describe('Pausing after 5 minutes without activity', () => {
  for (const mode of ['saver', 'live']) {
    it(`pauses by itself in ${mode} and then reads nothing from Paper`, async () => {
      const { paper, watcher, statuses } = setup(mode);
      watcher.addViewer('a');
      await vi.advanceTimersByTimeAsync(minutes(5) + 3000);
      expect(statuses.at(-1)).toMatchObject({ paused: true, autoPaused: true });
      const calls = paper.calls.length;
      await vi.advanceTimersByTimeAsync(minutes(30));
      expect(paper.calls.length).toBe(calls);
    });
  }

  it('stays on while Paper changes or the mirror is used', async () => {
    const { paper, watcher, statuses } = setup();
    watcher.addViewer('a');
    for (let i = 0; i < 4; i++) {
      await vi.advanceTimersByTimeAsync(minutes(3));
      if (i % 2) paper.edit(); else watcher.activity();
    }
    expect(statuses.at(-1).paused).toBe(false);
  });

  it('resumes on request and starts counting again', async () => {
    const { paper, watcher, frames, statuses } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(6));
    paper.state.selected = 'about';
    watcher.resume();
    await vi.advanceTimersByTimeAsync(500);
    expect(statuses.at(-1)).toMatchObject({ paused: false, autoPaused: false });
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });

  it('a pause from the button is not an automatic one', async () => {
    const { watcher, statuses } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.pause();
    expect(statuses.at(-1)).toMatchObject({ paused: true, autoPaused: false });
  });
});

describe('Saver on Paper Pro follows the selection', () => {
  it('on the free plan, Saver waits for you to come back to the tab', async () => {
    const { paper, watcher, frames } = setup('saver', storeWith(10));
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(frames.at(-1)).toBe('<p>home v1</p>');
  });

  it('on Pro, a frame selected in Paper shows within a few seconds, and the frame menu too', async () => {
    const { paper, watcher, frames, statuses } = setup('saver', storeWith(0, { pro: true }));
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(3500);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
    paper.state.selected = ['home', 'about'];
    await vi.advanceTimersByTimeAsync(3500);
    expect(statuses.at(-1).frames).toHaveLength(2);
  });

  it('slows down to every 30 seconds while the selection stays the same', async () => {
    const { paper, watcher } = setup('saver', storeWith(0, { pro: true }));
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    const before = paper.calls.filter((c) => c === 'selection').length;
    await vi.advanceTimersByTimeAsync(minutes(2));
    expect(paper.calls.filter((c) => c === 'selection').length - before).toBeLessThanOrEqual(5);
  });

  it('only while the mirror is on screen', async () => {
    const { paper, watcher } = setup('saver', storeWith(0, { pro: true }));
    watcher.addViewer('a', false);
    await vi.advanceTimersByTimeAsync(1000);
    const before = paper.metered();
    await vi.advanceTimersByTimeAsync(minutes(2));
    expect(paper.metered()).toBe(before);
  });

  it('detects Pro past 100 calls without a limit, and drops it when Paper reports the limit', async () => {
    const store = storeWith(101);
    const { paper, watcher, statuses } = setup('saver', store);
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    expect(store.settings().pro).toBe(true);
    expect(statuses.at(-1).follows).toBe(true);
    paper.state.limit = true;
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(store.settings().pro).toBe(false);
  });

  it('Live picks up a frame selected while the "Select a frame" page shows', async () => {
    const { paper, watcher, frames, statuses } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = null;
    await vi.advanceTimersByTimeAsync(1300);
    expect(statuses.at(-1).state).toBe('select');
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(1300);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });
});

describe('Live mode', () => {
  it('follows the Paper selection within about a second', async () => {
    const { paper, watcher, frames } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(1300);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });

  it('goes back to the "Select a frame" page within a second of deselecting in Paper', async () => {
    const { paper, watcher, statuses } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.selected = null;
    await vi.advanceTimersByTimeAsync(1300);
    expect(statuses.at(-1)).toMatchObject({ state: 'select', target: null });
  });

  it('shows colour-only edits within a few seconds, and backs off while nothing changes', async () => {
    const { paper, watcher, frames } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.restyle();
    await vi.advanceTimersByTimeAsync(2300);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    const jsxBefore = paper.calls.filter((c) => c === 'jsx').length;
    await vi.advanceTimersByTimeAsync(minutes(5));
    const idleFetches = paper.calls.filter((c) => c === 'jsx').length - jsxBefore;
    expect(idleFetches).toBeLessThan(15); // about every 30 s once idle
  });

  it('slows down while the tab is hidden', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.view('a', { visible: false, returned: false });
    const before = paper.metered();
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.metered() - before).toBeLessThanOrEqual(13); // selection every 6 s, frame every 30 s
  });
});

describe('frame from selection', () => {
  const active = { fileId: 'f', nodeId: 'main', artboardId: 'main' };
  const pick = (node, from = active) => frameFromSelection(from, { fileId: 'f', selectedNodes: [node] });

  it('shows nothing when nothing is selected, and clears across files', () => {
    expect(frameFromSelection(active, { fileId: 'f', selectedNodes: [] })).toBeNull();
    expect(frameFromSelection(active, { fileId: 'g', selectedNodes: [] })).toBeNull();
  });

  it('shows a top-level frame', () => {
    expect(pick({ id: 'next', component: 'Frame', artboardId: null, name: 'Next', width: 1440, height: 900 }))
      .toEqual({ fileId: 'f', nodeId: 'next', artboardId: 'next', name: 'Next', width: 1440, height: 900 });
  });

  it('treats a screen-sized frame inside a section as a screen, and a smaller one (a card, a button) as nested', () => {
    const phone = { id: 'screen-2', name: 'Checkout', component: 'Frame', width: 390, height: 844, artboardId: 'section', parentId: 'section' };
    expect(pick(phone)).toEqual({ fileId: 'f', nodeId: 'screen-2', artboardId: 'section', name: 'Checkout', width: 390, height: 844 });
    const desktop = { id: 'd', name: 'Desktop', component: 'Frame', width: 1440, height: 1047, artboardId: 'section' };
    expect(pick(desktop)).not.toHaveProperty('nested');
    const card = { id: 'card', name: 'Card', component: 'Frame', width: 360, height: 200, artboardId: 'section' };
    expect(pick(card)).toMatchObject({ nodeId: 'card', nested: true });
    const button = { id: '1WCH-0', name: 'Frame', component: 'Frame', width: 102, height: 32, artboardId: '1W94-0', parentId: '1WCG-0' };
    expect(pick(button)).toMatchObject({ nodeId: '1WCH-0', width: 102, height: 32, nested: true });
  });

  it('keeps the frame on screen when text or an icon is selected', () => {
    for (const node of [{ id: 'title', component: 'Text', artboardId: 'main' }, { id: 'icon', component: 'SVG', artboardId: 'other' }]) {
      expect(pick(node)).toBe(active);
    }
  });

  it('shows the top-level frame of text when nothing is shown yet', () => {
    expect(pick({ id: 't', component: 'Text', artboardId: 'other', artboardName: 'Other' }, null)).toEqual({ fileId: 'f', nodeId: 'other', artboardId: 'other', name: 'Other' });
  });

  it('keeps the frame when it is selected again', () => {
    expect(pick({ id: 'main', component: 'Frame', artboardId: null })).toBe(active);
  });
});

describe('closing the last tab mid-read', () => {
  it('keeps nothing when Paper answers after the tab closed, so the next tab starts fresh', async () => {
    const { paper, watcher, frames } = setup();
    let answer: () => void = () => {};
    const selection = paper.selection.bind(paper);
    paper.selection = () => new Promise((done) => { answer = () => done(selection()); });

    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(10); // asks Paper for the selection
    watcher.removeViewer('a'); // the tab closes before Paper answers
    answer();
    await vi.advanceTimersByTimeAsync(10);
    expect(watcher.target).toBeNull();
    expect(frames).toEqual([]);

    // Later, nothing is selected in Paper and a new tab opens: it must not show the old frame.
    paper.state.selected = null;
    paper.selection = selection;
    watcher.addViewer('b');
    await vi.advanceTimersByTimeAsync(1000);
    expect(frames).toEqual([]);
    expect(watcher.status().state).toBe('select');
    watcher.removeViewer('b');
  });
});
