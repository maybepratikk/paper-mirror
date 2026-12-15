import { afterEach, describe, expect, it, vi } from 'vitest';
import { Watcher, frameFromSelection } from '../bridge/watcher.mjs';
import { ClosedError, LimitError } from '../bridge/paper.mjs';
import { createStore } from '../bridge/store.mjs';

afterEach(() => vi.useRealTimers());

// A fake Paper file. `edit()` changes what get_basic_info reports (free);
// `restyle()` changes only the frame's content, which only get_jsx can see.
function fakePaper() {
  const state: any = { childCount: 3, nodeCount: 40, version: 1, selected: 'home', limit: false, file: 'file' };
  const calls: string[] = [];
  const paper = {
    calls,
    state,
    metered: () => calls.filter((name) => name === 'selection' || name === 'jsx').length,
    async connect() { calls.push('connect'); if (state.closed) throw new Error('connect ECONNREFUSED'); },
    async basicInfo() {
      calls.push('basic');
      if (state.closed) throw new Error('fetch failed');
      if (state.noFile) throw new ClosedError('Open a Paper file to use this tool.');
      return {
        fileId: state.file, pageId: 'p1', tokenHash: 't', nodeCount: state.nodeCount, tokens: [],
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
      return { fileId: state.file, selectedNodes: ids.map((id) => ({ id, component: 'Frame', artboardId: null, width: 390, height: 844 })) };
    },
    async render({ nodeId }) {
      calls.push('jsx');
      if (state.limit) throw new LimitError('Weekly MCP limit reached. It resets Monday.');
      return { html: `<p>${nodeId} v${state.version}</p>` };
    },
    async release(fileId: string, nodeId?: string) { calls.push(`release ${nodeId ?? `all in ${fileId}`}`); },
    async names(fileId: string, nodeId: string) {
      calls.push('names');
      if (state.limit) throw new LimitError('Weekly MCP limit reached. It resets Monday.');
      return { [nodeId]: 'Home', [`${nodeId}-title`]: `Title v${state.version}` };
    },
    async close() { calls.push('close'); },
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

  it('a colour-only edit shows when you rest the pointer on the mirror, for one call', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    paper.restyle();
    watcher.glance();
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    expect(paper.metered()).toBe(3);
    watcher.glance(); // again right after
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.metered()).toBe(3);
  });

  it('a click right after that costs one more call, and still switches frames', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    watcher.glance();
    await vi.advanceTimersByTimeAsync(2000);
    watcher.view('a', { visible: true, returned: true, here: true, looking: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(paper.metered()).toBe(4); // get_jsx, then get_selection
    await vi.advanceTimersByTimeAsync(minutes(1));
    watcher.glance();
    await vi.advanceTimersByTimeAsync(2000);
    paper.state.selected = 'about';
    watcher.view('a', { visible: true, returned: true, here: true, looking: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>about v1</p>');
  });

  it('looking, changing a colour in Paper and looking again shows it, however quick', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    watcher.glance();
    await vi.advanceTimersByTimeAsync(1500);
    paper.restyle();
    watcher.glance();
    await vi.advanceTimersByTimeAsync(1500);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    paper.restyle();
    watcher.view('a', { visible: true, returned: true, here: true }); // this time with a click
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v3</p>');
  });

  it('R reads the frame once, also while coming back is still being read', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    paper.restyle();
    const answer = paper.selection;
    paper.selection = async () => { const selection = await answer.call(paper); await new Promise((resolve) => { setTimeout(resolve, 300); }); return selection; };
    watcher.view('a', { visible: true, returned: true, here: true });
    await vi.advanceTimersByTimeAsync(100);
    watcher.refresh();
    await vi.advanceTimersByTimeAsync(5000);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    expect(paper.metered()).toBe(4);
    paper.restyle();
    watcher.refresh(); // on its own
    await vi.advanceTimersByTimeAsync(5000);
    expect(frames.at(-1)).toBe('<p>home v3</p>');
    expect(paper.metered()).toBe(6);
  });

  it('resting the pointer on the "Select a frame" page shows the frame you selected', async () => {
    const { paper, watcher, frames } = setup();
    paper.state.selected = null;
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(5000);
    paper.state.selected = 'about';
    watcher.glance();
    await vi.advanceTimersByTimeAsync(100);
    expect(frames).toEqual(['<p>about v1</p>']);
  });

  it('the pointer reads nothing while the mirror is paused, hidden, or at the weekly limit', async () => {
    const { paper, watcher } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(5000);
    watcher.pause();
    watcher.glance();
    await vi.advanceTimersByTimeAsync(5000);
    expect(paper.metered()).toBe(2);
    watcher.resume();
    await vi.advanceTimersByTimeAsync(5000);
    expect(paper.metered()).toBe(4); // the resume alone
    watcher.view('a', { visible: false, returned: false });
    watcher.glance();
    await vi.advanceTimersByTimeAsync(5000);
    watcher.view('a', { visible: true, returned: false });
    await vi.advanceTimersByTimeAsync(5000);
    expect(paper.metered()).toBe(4);
    paper.state.limit = true;
    watcher.glance();
    await vi.advanceTimersByTimeAsync(5000);
    watcher.glance();
    await vi.advanceTimersByTimeAsync(5000);
    expect(paper.metered()).toBe(5); // refused once, then not asked again
  });

  it('a colour an agent changed shows when it says it’s done, for one call', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    paper.restyle();
    watcher.edited('another file');
    await vi.advanceTimersByTimeAsync(10_000);
    expect(paper.metered()).toBe(2);
    watcher.edited('file');
    await vi.advanceTimersByTimeAsync(500);
    watcher.edited('file'); // two comments, one after the other
    await vi.advanceTimersByTimeAsync(5000);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    expect(paper.metered()).toBe(3);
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

  it('shows the new colours of a frame it has shown before', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    const come = async (selected: string) => {
      watcher.view('a', { visible: true, returned: false });
      await vi.advanceTimersByTimeAsync(10_000);
      paper.state.selected = selected;
      watcher.view('a', { visible: true, returned: true, here: true });
      await vi.advanceTimersByTimeAsync(100);
      return frames.at(-1);
    };
    await come('about');
    paper.restyle();
    expect(await come('home')).toBe('<p>home v2</p>');
  });

  it('stops reading Paper when the last tab closes', async () => {
    const { paper, watcher } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.removeViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    expect(paper.calls.at(-1)).toBe('close');
    const before = paper.calls.length;
    await vi.advanceTimersByTimeAsync(minutes(5));
    expect(paper.calls.length).toBe(before);
    expect(paper.metered()).toBe(2);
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

describe('layer names, for comments', () => {
  it('cost one call for the frame on screen, kept while a mirror is open, asked again at most every 30 seconds', async () => {
    const { paper, watcher } = setup();
    expect(await watcher.names('home')).toBeNull(); // no mirror open: Paper isn't read
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(await watcher.names('about')).toBeNull(); // not the frame on screen
    expect(await watcher.names('home')).toEqual({ home: 'Home', 'home-title': 'Title v1' });
    expect(await watcher.names('home')).toEqual({ home: 'Home', 'home-title': 'Title v1' });
    paper.restyle();
    expect((await watcher.names('home', true))['home-title']).toBe('Title v1'); // too soon to ask again
    expect(paper.calls.filter((c) => c === 'names')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(30_000);
    expect((await watcher.names('home', true))['home-title']).toBe('Title v2');
    expect(paper.calls.filter((c) => c === 'names')).toHaveLength(2);
    // Paused, they're what it had; closed, they're gone.
    watcher.pause();
    await vi.advanceTimersByTimeAsync(30_000);
    expect((await watcher.names('home', true))['home-title']).toBe('Title v2');
    expect(paper.calls.filter((c) => c === 'names')).toHaveLength(2);
    watcher.removeViewer('a');
    expect(await watcher.names('home')).toBeNull();
  });

  it('aren’t asked for again and again when Paper refuses', async () => {
    const { paper, watcher } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.state.limit = true;
    expect(await watcher.names('home')).toBeNull();
    expect(await watcher.names('home', true)).toBeNull();
    expect(paper.calls.filter((c) => c === 'names')).toHaveLength(1);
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

  it('switching back reads the frame again once you’ve been in Paper, for its colours', async () => {
    const { paper, watcher, frames } = setup();
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(10_000);
    paper.restyle();
    watcher.view('a', { visible: true, returned: true, here: true });
    await vi.advanceTimersByTimeAsync(100);
    const before = paper.metered();
    watcher.pick('home');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(100);
    watcher.pick('home');
    await vi.advanceTimersByTimeAsync(100);
    expect(paper.metered()).toBe(before + 1);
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

  // ---------- Coming back to a mirror that paused by itself ----------

  const at = { tab: { visible: true, returned: false }, window: { visible: true, returned: true, here: true }, away: { visible: true, returned: false }, hidden: { visible: false, returned: false } };
  const ways: Record<string, (watcher: Watcher) => void> = {
    'the tab shows again': (watcher) => { watcher.view('a', at.hidden); watcher.view('a', at.tab); },
    'its window is in front again': (watcher) => watcher.view('a', at.window),
    'the pointer rests on it': (watcher) => watcher.glance(),
    'you click it, which also brings its window to the front': (watcher) => { watcher.view('a', at.window); watcher.resume(); },
    'you press R': (watcher) => { watcher.resume(); watcher.refresh(); },
    'you open another one': (watcher) => watcher.addViewer('b'),
    'you go to another one, with this one still in sight': (watcher) => watcher.view('b', at.tab),
  };
  // Paused by itself, and then you selected another frame and changed its colour.
  async function pausedWhileAway(mode: string, pro: boolean) {
    const made = setup(mode, storeWith(0, { pro }));
    made.watcher.addViewer('a');
    made.watcher.addViewer('b', false);
    await vi.advanceTimersByTimeAsync(minutes(6));
    expect(made.statuses.at(-1)).toMatchObject({ paused: true, autoPaused: true });
    made.paper.state.selected = 'about';
    made.paper.restyle();
    await vi.advanceTimersByTimeAsync(minutes(60));
    return { ...made, before: made.paper.calls.length, counted: made.paper.metered() };
  }

  for (const [way, come] of Object.entries(ways)) {
    it(`goes on when ${way}`, async () => {
      for (const [mode, pro] of [['live', true], ['saver', true]] as const) {
        const { paper, watcher, frames, statuses, before } = await pausedWhileAway(mode, pro);
        come(watcher);
        expect(statuses.at(-1)).toMatchObject({ paused: false, autoPaused: false });
        await vi.advanceTimersByTimeAsync(100);
        expect(frames.at(-1)).toBe('<p>about v2</p>');
        expect(paper.calls.slice(before)).toEqual(['connect', 'basic', 'selection', 'basic', 'jsx']);
        // And not just for a moment.
        paper.restyle();
        await vi.advanceTimersByTimeAsync(minutes(1));
        expect(frames.at(-1)).toBe('<p>about v3</p>');
      }
    });
  }

  it('costs no more on the free plan than coming back to one that isn’t paused', async () => {
    const cost = { 'the tab shows again': 0, 'its window is in front again': 2, 'the pointer rests on it': 1, 'you click it, which also brings its window to the front': 2, 'you press R': 2, 'you open another one': 2, 'you go to another one, with this one still in sight': 0 };
    for (const [way, come] of Object.entries(ways)) {
      const { paper, watcher, frames, statuses, counted } = await pausedWhileAway('saver', false);
      come(watcher);
      expect(statuses.at(-1)).toMatchObject({ paused: false, autoPaused: false });
      await vi.advanceTimersByTimeAsync(minutes(1));
      expect([way, paper.metered() - counted]).toEqual([way, cost[way as keyof typeof cost]]);
      // The free check is back too.
      paper.edit();
      await vi.advanceTimersByTimeAsync(6000);
      expect(paper.metered() - counted).toBe(cost[way as keyof typeof cost] + 1);
      expect(frames.at(-1)).toContain('v2');
    }
  });

  it('stays paused when you leave it, or a tab opens out of sight', async () => {
    const { paper, watcher, statuses, before } = await pausedWhileAway('live', true);
    watcher.view('a', at.away);
    watcher.view('a', at.hidden);
    watcher.glance();
    watcher.addViewer('c', false);
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(statuses.at(-1)).toMatchObject({ paused: true, autoPaused: true });
    expect(paper.calls.slice(before).filter((name) => name !== 'close')).toEqual([]);
  });

  it('a pause of your own stays until you end it', async () => {
    for (const [way, come] of Object.entries(ways)) {
      if (way.includes('click') || way.includes('press')) continue;
      const { paper, watcher, statuses } = setup('live');
      watcher.addViewer('a');
      watcher.addViewer('b', false);
      await vi.advanceTimersByTimeAsync(minutes(1));
      watcher.pause();
      await vi.advanceTimersByTimeAsync(minutes(10));
      const before = paper.calls.length;
      come(watcher);
      await vi.advanceTimersByTimeAsync(minutes(1));
      expect(statuses.at(-1)).toMatchObject({ paused: true, autoPaused: false });
      expect(paper.calls.slice(before).filter((name) => name !== 'close')).toEqual([]);
    }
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

  it('checks less often when nothing happens in Paper, and hardly while you’re on the mirror', async () => {
    const { paper, watcher } = setup('saver', storeWith(0, { pro: true }));
    const checks = async () => {
      const before = paper.calls.filter((c) => c === 'selection').length;
      await vi.advanceTimersByTimeAsync(minutes(1));
      return paper.calls.filter((c) => c === 'selection').length - before;
    };
    watcher.addViewer('a');
    await checks();
    expect(await checks()).toBe(12);
    watcher.view('a', { visible: true, returned: true, here: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(await checks()).toBeLessThanOrEqual(2);
    watcher.view('a', { visible: true, returned: false, here: false });
    await vi.advanceTimersByTimeAsync(100);
    expect(await checks()).toBeGreaterThan(10);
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

describe('a frame renamed in Paper while it shows', () => {
  it('sends its new name, for the tab title, without a counted call', async () => {
    const { paper, watcher, statuses } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'home', name: 'Home' });
    const spent = paper.metered();
    const basic = paper.basicInfo;
    paper.basicInfo = async () => { const info = await basic(); info.artboards[0].name = 'Home, final'; return info; };
    await vi.advanceTimersByTimeAsync(5000);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'home', name: 'Home, final' });
    expect(paper.metered()).toBe(spent);
  });

  it('sends the new name of a frame inside another frame, from the selection', async () => {
    const { paper, watcher, statuses } = setup('live');
    let name = 'Pricing card';
    paper.selection = async () => ({ fileId: 'file', selectedNodes: [{ id: 'card', name, component: 'Frame', artboardId: 'home', artboardName: 'Home', width: 280, height: 200 }] });
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'card', name: 'Pricing card' });
    name = 'Pro plan card';
    await vi.advanceTimersByTimeAsync(1300);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'card', name: 'Pro plan card' });
  });

  it('gives the frame menu the new name too, the same as the tab', async () => {
    const { paper, watcher, statuses } = setup();
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    const basic = paper.basicInfo;
    paper.basicInfo = async () => { const info = await basic(); info.artboards[0].name = 'Home renamed'; return info; };
    await vi.advanceTimersByTimeAsync(5000);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'home', name: 'Home renamed' });
    expect(statuses.at(-1).frames).toEqual([{ nodeId: 'home', name: 'Home renamed' }, { nodeId: 'about', name: 'About' }]);
  });

  it('keeps the new name once another frame shows, and when it shows again', async () => {
    const { paper, watcher, statuses } = setup();
    paper.state.selected = ['home', 'about'];
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    const basic = paper.basicInfo;
    paper.basicInfo = async () => { const info = await basic(); info.artboards[0].name = 'Home renamed'; return info; };
    await vi.advanceTimersByTimeAsync(5000);
    watcher.pick('about');
    await vi.advanceTimersByTimeAsync(1000);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'about', name: 'About' });
    expect(statuses.at(-1).frames).toEqual([{ nodeId: 'home', name: 'Home renamed' }, { nodeId: 'about', name: 'About' }]);
    watcher.pick('home');
    await vi.advanceTimersByTimeAsync(1000);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'home', name: 'Home renamed' });
  });

  it('doesn’t switch between two names when Paper’s answers differ, only when one of them changes', async () => {
    const { paper, watcher, statuses } = setup('live');
    let name = 'Home ';
    paper.selection = async () => ({ fileId: 'file', selectedNodes: [{ id: 'home', name, component: 'Frame', artboardId: null, width: 390, height: 844 }] });
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(10_000);
    const names = statuses.map((status) => status.target?.name).filter(Boolean);
    expect(names.filter((one, i) => i > 0 && one !== names[i - 1]).length).toBeLessThanOrEqual(1);
    name = 'Home, final';
    await vi.advanceTimersByTimeAsync(1300);
    expect(statuses.at(-1).target).toMatchObject({ nodeId: 'home', name: 'Home, final' });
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

  it('shows colour-only edits to the selected frame within a few seconds, however long nothing had changed', async () => {
    const { paper, watcher, frames } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(100);
    paper.restyle();
    await vi.advanceTimersByTimeAsync(2300);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    await vi.advanceTimersByTimeAsync(minutes(4));
    paper.restyle();
    await vi.advanceTimersByTimeAsync(3300);
    expect(frames.at(-1)).toBe('<p>home v3</p>');
  });

});

describe('a mirror you can’t see', () => {
  const hide = (watcher: Watcher, id = 'a') => watcher.view(id, { visible: false, returned: false });
  const uncover = (watcher: Watcher, id = 'a') => watcher.view(id, { visible: true, returned: false });
  const pro = () => storeWith(0, { pro: true });

  it('reads nothing and leaves Paper, and shows what’s there now when you see it again', async () => {
    for (const mode of ['live', 'saver']) {
      const { paper, watcher, frames } = setup(mode, pro());
      watcher.addViewer('a');
      await vi.advanceTimersByTimeAsync(3000);
      hide(watcher);
      await vi.advanceTimersByTimeAsync(1000);
      expect(paper.calls.at(-1)).toBe('close');
      const before = paper.calls.length;
      paper.restyle();
      paper.state.selected = 'about';
      await vi.advanceTimersByTimeAsync(minutes(20));
      expect(paper.calls.length).toBe(before);
      expect(watcher.paused).toBe(false); // so it needs no click either
      uncover(watcher);
      await vi.advanceTimersByTimeAsync(100);
      expect(paper.calls.slice(before)).toEqual(['connect', 'basic', 'selection', 'basic', 'jsx']);
      expect(frames.at(-1)).toBe('<p>about v2</p>');
      await vi.advanceTimersByTimeAsync(minutes(1));
      expect(watcher.paused).toBe(false);
      hide(watcher);
      await vi.advanceTimersByTimeAsync(5000);
      paper.restyle(); // a colour, in the same frame
      uncover(watcher);
      await vi.advanceTimersByTimeAsync(100);
      expect(frames.at(-1)).toBe('<p>about v3</p>');
    }
  });

  it('costs nothing on the free plan until you click it, but shows a size that changed', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    hide(watcher);
    await vi.advanceTimersByTimeAsync(minutes(1));
    uncover(watcher);
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.metered()).toBe(2);
    hide(watcher);
    paper.edit();
    paper.restyle();
    await vi.advanceTimersByTimeAsync(minutes(1));
    uncover(watcher);
    await vi.advanceTimersByTimeAsync(5000);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    expect(paper.metered()).toBe(3);
  });

  it('stays connected when it’s back in a moment', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    for (let i = 0; i < 5; i++) {
      hide(watcher);
      await vi.advanceTimersByTimeAsync(200);
      uncover(watcher);
      await vi.advanceTimersByTimeAsync(500);
    }
    expect(paper.calls.filter((name) => name.startsWith('release') || name === 'close')).toEqual([]);
  });

  it('is read while one of its tabs is on screen', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    watcher.addViewer('b');
    await vi.advanceTimersByTimeAsync(3000);
    hide(watcher, 'a');
    await vi.advanceTimersByTimeAsync(3000);
    expect(paper.calls).not.toContain('close');
    watcher.removeViewer('b');
    await vi.advanceTimersByTimeAsync(1000);
    expect(paper.calls.at(-1)).toBe('close');
    const before = paper.calls.length;
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.calls.length).toBe(before);
  });

  it('isn’t read when its tab opens in the background, until you look at it', async () => {
    const { paper, watcher, frames } = setup();
    watcher.addViewer('a', false);
    await vi.advanceTimersByTimeAsync(minutes(10));
    expect(paper.calls.filter((name) => name !== 'close')).toEqual([]);
    uncover(watcher);
    await vi.advanceTimersByTimeAsync(100);
    expect(frames).toEqual(['<p>home v1</p>']);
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

// Paper shows a robot next to your avatar and dots on the frame while an agent
// reads it, and for 40 seconds after, unless it says it's done or hangs up.
describe('the robot in Paper', () => {
  // Makes Paper's next answer to the selection wait until it's let go.
  function hold(paper: ReturnType<typeof fakePaper>) {
    const selection = paper.selection.bind(paper);
    let letGo: () => void = () => {};
    paper.selection = async () => { paper.selection = selection; await new Promise<void>((done) => { letGo = done; }); return selection(); };
    return () => letGo();
  }
  const ends = (paper: ReturnType<typeof fakePaper>) => paper.calls.filter((name) => name === 'close').length;
  const all = 'release all in file';

  it('stays while the mirror follows you', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    for (const selected of ['about', null, 'home']) {
      await vi.advanceTimersByTimeAsync(minutes(1));
      paper.state.selected = selected;
    }
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.metered()).toBeGreaterThan(200);
    expect(ends(paper)).toBe(0);
    expect(paper.calls.filter((name) => name === 'connect')).toHaveLength(1);
  });

  it('goes as soon as you pause, and the mirror connects again when you resume', async () => {
    const { paper, watcher, frames } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    const before = paper.calls.length;
    watcher.pause();
    await vi.advanceTimersByTimeAsync(0);
    expect(paper.calls.slice(before)).toEqual(['basic', all]);
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(paper.calls.at(-1)).toBe('close');
    paper.restyle();
    watcher.resume();
    await vi.advanceTimersByTimeAsync(100);
    expect(paper.calls.slice(paper.calls.lastIndexOf('close') + 1)).toEqual(['connect', 'basic', 'selection', 'jsx']);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
  });

  it('goes when the mirror pauses by itself', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(6));
    expect(watcher.paused).toBe(true);
    expect(paper.calls.at(-1)).toBe('close');
    expect(ends(paper)).toBe(1);
  });

  it('goes when the last tab closes, not when one of two does', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    watcher.addViewer('b');
    await vi.advanceTimersByTimeAsync(3000);
    watcher.removeViewer('a');
    await vi.advanceTimersByTimeAsync(5000);
    expect(ends(paper)).toBe(0);
    watcher.removeViewer('b');
    await vi.advanceTimersByTimeAsync(2500);
    expect(ends(paper)).toBe(1);
  });

  // Paper only draws a window you can't see while it's answering something.
  it('its dots fade out while Paper is kept drawing, and then the connection ends', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    const before = paper.calls.length;
    watcher.pause();
    for (let ms = 0; ms < 400; ms += 50) {
      const asked = paper.calls.length;
      await vi.advanceTimersByTimeAsync(50);
      expect(paper.calls.slice(asked).filter((name) => name === all).length).toBeGreaterThan(0);
      expect(ends(paper)).toBe(0);
    }
    await vi.advanceTimersByTimeAsync(100);
    expect(paper.calls.at(-1)).toBe('close');
    expect(paper.calls.slice(before).filter((name) => ['selection', 'jsx'].includes(name))).toEqual([]);
  });

  it('is back at once when you resume while they fade', async () => {
    const { paper, watcher, frames } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    paper.restyle();
    watcher.pause();
    await vi.advanceTimersByTimeAsync(200);
    watcher.resume();
    await vi.advanceTimersByTimeAsync(50);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    const before = paper.calls.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(ends(paper)).toBe(0);
    expect(paper.calls.slice(before)).not.toContain(all);
    watcher.pause();
    await vi.advanceTimersByTimeAsync(1000);
    expect(ends(paper)).toBe(1);
  });

  it('there’s nothing to fade when the last read was a while ago', async () => {
    const { paper, watcher } = setup();
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(minutes(1));
    const before = paper.calls.length;
    watcher.pause();
    await vi.advanceTimersByTimeAsync(1000);
    expect(paper.calls.slice(before)).toEqual(['close']);
  });

  // Naming a file makes Paper open it, also one you've just closed.
  it('never names a file you’ve left', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    paper.state.file = 'other';
    watcher.pause();
    await vi.advanceTimersByTimeAsync(1000);
    expect(paper.calls.at(-1)).toBe('close');
    paper.state.file = 'file';
    watcher.resume();
    await vi.advanceTimersByTimeAsync(3000);
    Object.assign(paper.state, { file: 'other', selected: 'about' });
    watcher.refresh();
    await vi.advanceTimersByTimeAsync(5000);
    expect(watcher.target).toMatchObject({ fileId: 'other', nodeId: 'about' });
    expect(paper.calls.filter((name) => name.startsWith('release'))).toEqual([]);
  });

  it('doesn’t blink when a tab reloads', async () => {
    const { paper, watcher, frames } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    watcher.removeViewer('a');
    paper.restyle();
    await vi.advanceTimersByTimeAsync(700);
    expect(watcher.status()).toMatchObject({ state: 'waiting', target: null });
    watcher.addViewer('b');
    await vi.advanceTimersByTimeAsync(100);
    expect(frames.at(-1)).toBe('<p>home v2</p>');
    await vi.advanceTimersByTimeAsync(minutes(1));
    expect(ends(paper)).toBe(0);
  });

  it('never ends the connection in the middle of a read: Paper would keep it for 40 seconds', async () => {
    for (const stop of ['pause', 'close the tab', 'hide it']) {
      const { paper, watcher } = setup('live');
      watcher.addViewer('a');
      await vi.advanceTimersByTimeAsync(3000);
      const answer = hold(paper);
      await vi.advanceTimersByTimeAsync(1500); // asks for the selection, and Paper takes its time
      if (stop === 'pause') watcher.pause();
      else if (stop === 'hide it') watcher.view('a', { visible: false, returned: false });
      else watcher.removeViewer('a');
      await vi.advanceTimersByTimeAsync(5000);
      expect(ends(paper)).toBe(0);
      answer();
      await vi.advanceTimersByTimeAsync(600);
      expect(paper.calls.at(-1)).toBe('close');
      expect(paper.calls.slice(paper.calls.lastIndexOf('selection') + 1).filter((name) => !['basic', all].includes(name))).toEqual(['close']);
    }
  });

  it('stays when you resume before the last read is done', async () => {
    const { paper, watcher, statuses } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    const answer = hold(paper);
    await vi.advanceTimersByTimeAsync(1500);
    watcher.pause();
    watcher.resume();
    answer();
    await vi.advanceTimersByTimeAsync(5000);
    expect(ends(paper)).toBe(0);
    expect(statuses.at(-1)).toMatchObject({ state: 'ready', paused: false });
  });

  it('goes when the helper stops, after the read it’s on', async () => {
    const { paper, watcher } = setup('live');
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    const answer = hold(paper);
    await vi.advanceTimersByTimeAsync(1500);
    watcher.removeViewer('a');
    const closed = watcher.close();
    await vi.advanceTimersByTimeAsync(100);
    expect(ends(paper)).toBe(0);
    answer();
    await closed;
    expect(paper.calls.at(-1)).toBe('close');
  });

  it('leaves its dots only on the frame you’re on, once that one has them', async () => {
    const { paper, watcher } = setup('live');
    const released = () => paper.calls.filter((name) => name.startsWith('release'));
    watcher.addViewer('a');
    await vi.advanceTimersByTimeAsync(3000);
    paper.state.selected = 'about';
    await vi.advanceTimersByTimeAsync(1500);
    expect(released()).toEqual(['release home']);
    expect(paper.calls[paper.calls.indexOf('release home') - 1]).toBe('selection');

    // Both selected, then nothing: nothing to take off.
    paper.state.selected = ['home', 'about'];
    await vi.advanceTimersByTimeAsync(1500);
    watcher.pick('home');
    await vi.advanceTimersByTimeAsync(1500);
    paper.state.selected = null;
    await vi.advanceTimersByTimeAsync(3000);
    expect(released()).toEqual(['release home']);
    paper.state.selected = 'home';
    await vi.advanceTimersByTimeAsync(1500);
    expect(released()).toEqual(['release home', 'release about']);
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
