import { ClosedError, LimitError, PaperError } from './paper.mjs';

// Decides when to read Paper. Free calls (get_basic_info) watch for edits;
// counted calls (get_selection, get_jsx) run only when they're likely to show
// something new. Everything stops while no preview tab is open or it's paused.
//
// saver (default, for the free plan's 100 calls a week)
//   - get_basic_info every 2.5 s while a tab is visible (free)
//   - one get_jsx after an edit settles
//   - the selection (and then the frame) when a tab opens, when you come back
//     to it from Paper, or on R
// live (Pro)
//   - follows the Paper selection every second while a tab is visible
//   - get_jsx soon after an edit, then less often while nothing changes
//   - rests after 5 minutes with no activity: only the free check runs, as in
//     saver, until an edit, a new frame or a return to the tab wakes it

const MODES = ['saver', 'live'];
const TICK = 250;
const PROBE = { visible: 2500, hidden: 15_000, editing: 600 };
const EDITING = 10_000; // check faster for this long after an edit
const SETTLE = 1200; // wait for edits to stop before spending a call
const MIN_GAP = 2500; // never fetch the frame twice within this time
const FOCUS_STALE = 3000; // returning to the tab re-checks Paper if older than this
const LIVE_SELECTION = { visible: 1000, hidden: 6000 };
const LIVE_BACKOFF = [2000, 4000, 8000, 15_000, 30_000];
const LIVE_HIDDEN = 30_000;
const LIMIT_RETRY = 30 * 60_000;
const LIVE_REST = 5 * 60_000; // Live stops counted calls after this long with no activity

const isFrame = (node) => ['artboard', 'frame'].includes(node.component?.toLowerCase()) || !node.artboardId;

// Which frame a Paper selection points at. Nothing selected means nothing to
// show. A click inside the frame being previewed (a text layer, a nested card)
// keeps it, and so does selecting several layers at once.
export function frameFromSelection(active, selection) {
  const { fileId, selectedNodes } = selection;
  if (active?.fileId !== fileId) active = null;
  if (!fileId || selectedNodes.length === 0) return null;
  if (selectedNodes.length > 1) return active;
  const [node] = selectedNodes;
  const inside = active && (node.id === active.nodeId || node.parentId === active.nodeId
    || (active.nodeId === active.artboardId && node.artboardId === active.nodeId));
  if (inside) return active;
  if (!isFrame(node)) {
    if (active && node.artboardId === active.artboardId) return active;
    return node.artboardId ? { fileId, nodeId: node.artboardId, artboardId: node.artboardId } : active;
  }
  const artboardId = node.artboardId ?? node.id;
  return { fileId, nodeId: node.id, artboardId, name: node.name, width: node.width, height: node.height };
}

// Every frame in a Paper selection, in order and without repeats. A layer
// counts as the frame it sits in. The toolbar lets you switch between them.
export function framesFromSelection(selection) {
  const { fileId, selectedNodes = [] } = selection;
  if (!fileId) return [];
  const frames = new Map();
  for (const node of selectedNodes) {
    const frame = isFrame(node)
      ? { fileId, nodeId: node.id, artboardId: node.artboardId ?? node.id, name: node.name, width: node.width, height: node.height }
      : node.artboardId && { fileId, nodeId: node.artboardId, artboardId: node.artboardId };
    if (frame && !frames.has(frame.nodeId)) frames.set(frame.nodeId, frame);
  }
  return [...frames.values()];
}

const RENDER_CACHE = 12; // frames kept to switch back to without a Paper call

export class Watcher {
  constructor({ paper, store, onStatus = () => {}, onFrame = () => {}, log = () => {}, mode = 'saver' }) {
    Object.assign(this, { paper, store, onStatus, onFrame, log });
    this.mode = MODES.includes(mode) ? mode : 'saver';
    this.paused = false;
    this.viewers = new Map(); // id -> { visible }
    this.state = 'waiting';
    this.notice = null;
    this.limitUntil = 0;
    this.connected = false;
    this.info = null; // last get_basic_info result
    this.target = null; // { fileId, pageId, nodeId, artboardId, name, width, height }
    this.frame = null; // { html, at }
    this.fingerprint = null;
    this.changedAt = 0; // when the fingerprint last changed (edits in progress)
    this.dirty = false; // an edit happened since the last frame fetch
    this.lastProbe = 0;
    this.lastSelection = 0;
    this.lastFetch = 0;
    this.liveStep = 0;
    this.activeAt = Date.now(); // last edit, frame change or user action (Live rests without them)
    this.followPending = false; // read Paper's selection on the next tick
    this.frames = []; // the frames selected in Paper, when there are several
    this.picked = null; // a frame chosen in the toolbar, shown on the next tick
    this.renders = new Map(); // nodeId -> { html, fingerprint }
    this.timer = undefined;
    this.running = false;
    this.retryAt = 0;
    const cached = store?.loadFrame();
    if (cached?.target && cached.html) {
      this.target = cached.target;
      this.frame = { html: cached.html, at: cached.at };
    }
  }

  get active() { return this.viewers.size > 0 && !this.paused; }
  get visible() { return [...this.viewers.values()].some((viewer) => viewer.visible); }
  get resting() { return this.mode === 'live' && Date.now() - this.activeAt >= LIVE_REST; }
  #touch() { this.activeAt = Date.now(); }

  status() {
    return {
      state: this.state,
      paused: this.paused,
      mode: this.mode,
      notice: this.notice,
      target: this.target ? { nodeId: this.target.nodeId, name: this.target.name ?? null } : null,
      frames: this.frames.length > 1 ? this.frames.map(({ nodeId, name }) => ({ nodeId, name: name ?? null })) : [],
      updatedAt: this.frame?.at ?? null,
      usage: this.store?.usage() ?? null,
    };
  }

  #emit() { this.onStatus(this.status()); }
  #set(state, notice = null) {
    if (this.state === state && this.notice === notice) return;
    this.state = state;
    this.notice = notice;
    this.#emit();
  }


  addViewer(id, visible = true) {
    const wasIdle = this.viewers.size === 0;
    this.viewers.set(id, { visible });
    this.#touch();
    if (wasIdle) {
      // A new tab shows what's selected in Paper now.
      this.followPending = true;
      this.#kick();
    }
  }

  removeViewer(id) {
    this.viewers.delete(id);
    if (this.viewers.size === 0) {
      this.#stop();
      this.paused = false; // opening the link again starts a fresh live session
      this.connected = false;
      this.paper.close?.();
    }
  }

  view(id, { visible, returned }) {
    const viewer = this.viewers.get(id);
    if (!viewer) return;
    viewer.visible = visible;
    if (returned && visible) {
      this.#touch();
      // Back from Paper: show what's selected there now, and its latest look.
      if (Date.now() - Math.max(this.lastFetch, this.lastSelection) > FOCUS_STALE) this.followPending = true;
    }
    this.#kick();
  }

  pause() { this.paused = true; this.#stop(); this.#emit(); }
  resume() { this.paused = false; this.#touch(); this.followPending = true; this.#kick(); this.#emit(); }

  setMode(mode) {
    if (!MODES.includes(mode) || mode === this.mode) return;
    this.mode = mode;
    this.liveStep = 0;
    this.#touch();
    this.store?.saveSettings({ mode });
    this.#emit();
    this.#kick();
  }

  // Show another of the frames selected in Paper.
  pick(nodeId) {
    const frame = this.frames.find((item) => item.nodeId === nodeId);
    if (!frame || frame.nodeId === this.target?.nodeId) return;
    this.#touch();
    this.picked = frame;
    this.#kick();
  }

  refresh() { this.limitUntil = 0; this.#touch(); this.followPending = true; this.#kick(); }


  #stop() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.followPending = false;
  }

  #kick() {
    if (!this.active || this.running) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.#tick(), 0);
  }

  async #tick() {
    this.timer = undefined;
    if (!this.active) return;
    this.running = true;
    try {
      await this.#step();
    } catch (error) {
      this.#failed(error);
    } finally {
      this.running = false;
      if (this.active && !this.timer) this.timer = setTimeout(() => this.#tick(), Math.max(TICK, this.retryAt - Date.now()));
    }
  }

  #limited() { return Date.now() < this.limitUntil; }

  async #step() {
    if (!this.connected) {
      this.retryAt = 0;
      try {
        await this.paper.connect();
      } catch (error) {
        this.#paperClosed();
        throw error;
      }
      this.connected = true;
      if (!this.frame) this.#set('waiting');
      await this.#probe();
    }
    // Paper had no file open: only the free check runs until one is open again.
    if (this.closed) { await this.#probe(); this.closed = false; }
    const now = Date.now();
    const visible = this.visible;

    if (this.picked) { const frame = this.picked; this.picked = null; await this.#show(frame); return; }
    if (this.followPending) { this.followPending = false; await this.#follow(); return; }

    const probeEvery = !visible ? PROBE.hidden : now - this.changedAt < EDITING ? PROBE.editing : PROBE.visible;
    if (now - this.lastProbe >= probeEvery) { await this.#probe(); return; }
    if (!this.target || this.#limited() || this.state === 'other-file') return;

    const live = this.mode === 'live' && !this.resting;
    if (live && now - this.lastSelection >= (visible ? LIVE_SELECTION.visible : LIVE_SELECTION.hidden)) {
      await this.#follow({ quiet: true });
      return;
    }

    // An edit was seen and has settled: one counted call shows it.
    // "Settled" means a later free check saw no further change.
    if (this.dirty && visible && now - this.changedAt >= SETTLE && this.lastProbe > this.changedAt && now - this.lastFetch >= MIN_GAP) { await this.#fetch(); return; }

    // Live mode also catches edits the free check can't see (colours, text).
    if (live) {
      const wait = visible ? LIVE_BACKOFF[Math.min(this.liveStep, LIVE_BACKOFF.length - 1)] : LIVE_HIDDEN;
      if (now - this.lastFetch >= wait) await this.#fetch();
    }
  }

  // Paper isn't running. Don't keep showing a frame from a file that's closed:
  // go back to "Select a frame", and follow the selection once Paper is back.
  #paperClosed() {
    this.frames = [];
    this.renders.clear();
    if (this.target || this.frame) this.#setTarget(null);
    this.closed = true;
    this.followPending = true;
  }

  #failed(error) {
    if (!this.active) return;
    if (error instanceof ClosedError) {
      // No file open in Paper: same as Paper being closed. Check again shortly.
      this.#paperClosed();
      this.retryAt = Date.now() + 2000;
      this.#set('select');
      return;
    }
    if (error instanceof LimitError) {
      this.limitUntil = Date.now() + LIMIT_RETRY;
      this.mode = 'saver';
      this.#set(this.frame ? 'ready' : 'limit', error.message);
      this.log(error.message);
      return;
    }
    if (error instanceof PaperError) {
      this.#set(this.frame ? 'ready' : 'unavailable', error.message);
      this.lastFetch = Date.now(); // don't retry a refused frame on every tick
      this.dirty = false;
      return;
    }
    // Paper quit or dropped the session: reconnect in a moment.
    this.connected = false;
    this.retryAt = Date.now() + 2000;
    this.#set(this.target ? 'unavailable' : 'select');
  }


  async #probe() {
    const info = await this.paper.basicInfo(this.target?.pageId);
    this.lastProbe = Date.now();
    this.info = info;
    const target = this.target;
    if (!target) return; // the selection decides what to show
    if (info.fileId !== target.fileId) {
      // Another file is open in Paper. Keep the frame and wait for it to come back.
      this.#set('other-file', 'Paper is showing another file. Switch back to keep updating, or select a frame in this one.');
      this.fingerprint = null;
      return;
    }
    if (this.state === 'other-file') { this.#set(this.frame ? 'ready' : 'rendering'); this.followPending = true; }
    const artboard = info.artboards.find((item) => item.id === target.artboardId);
    if (!artboard) {
      // The frame was deleted, or the page has more frames than Paper lists.
      this.#setTarget(null);
      this.#set('select');
      return;
    }
    if (target.nodeId === target.artboardId) Object.assign(target, { width: artboard.width, height: artboard.height, name: artboard.name });
    const fingerprint = JSON.stringify([artboard.width, artboard.height, artboard.childCount, info.nodeCount, info.tokenHash]);
    if (this.fingerprint !== null && fingerprint !== this.fingerprint) {
      this.dirty = true;
      this.changedAt = Date.now();
      this.#touch(); // an edit wakes a resting Live
    }
    this.fingerprint = fingerprint;
  }

  async #follow({ quiet = false } = {}) {
    if (this.#limited()) return;
    const selection = await this.paper.selection();
    this.lastSelection = Date.now();
    const frames = framesFromSelection(selection);
    for (const frame of frames) {
      const artboard = this.info?.artboards.find((item) => item.id === frame.nodeId);
      if (artboard) Object.assign(frame, { name: frame.name ?? artboard.name, width: frame.width ?? artboard.width, height: frame.height ?? artboard.height });
    }
    const listChanged = JSON.stringify(frames.map((frame) => [frame.nodeId, frame.name])) !== JSON.stringify(this.frames.map((frame) => [frame.nodeId, frame.name]));
    this.frames = frames;
    if (listChanged) this.#emit();
    let next = frameFromSelection(this.target, selection);
    // Several frames selected: keep the one on screen if it's among them,
    // otherwise show the first.
    if (frames.length > 1 && !frames.some((frame) => frame.nodeId === next?.nodeId)) next = frames[0];
    if (!next) {
      // Nothing selected in Paper: back to the "Select a frame" page.
      this.frames = [];
      if (this.target) this.#setTarget(null);
      this.#set('select');
      return;
    }
    if (this.target && next.nodeId === this.target.nodeId && next.fileId === this.target.fileId) {
      if (!quiet) await this.#fetch();
      return;
    }
    if (!next.width) {
      const artboard = this.info?.artboards.find((item) => item.id === next.nodeId);
      Object.assign(next, { name: artboard?.name, width: artboard?.width, height: artboard?.height });
    }
    this.#touch();
    await this.#show(next);
  }

  // Shows a frame: from the frames already rendered if nothing changed on the
  // page since (no Paper call), otherwise with one get_jsx.
  async #show(next) {
    next = { ...next, pageId: this.info?.fileId === next.fileId ? this.info.pageId : undefined };
    this.#setTarget(next);
    await this.#probe();
    const cached = this.renders.get(next.nodeId);
    if (cached && cached.fingerprint === this.fingerprint && this.target === next) {
      this.frame = { html: cached.html, at: Date.now() };
      this.state = 'ready';
      this.notice = null;
      this.onFrame(this.frame, true);
      this.store?.saveFrame({ target: next, html: cached.html, at: this.frame.at });
      this.#emit();
      return;
    }
    await this.#fetch();
  }

  #setTarget(target) {
    this.target = target;
    this.fingerprint = null;
    this.dirty = false;
    this.liveStep = 0;
    if (!target) { this.frame = null; this.store?.saveFrame(null); }
    else if (this.frame) this.#set('rendering');
    this.#emit();
  }

  async #fetch() {
    const target = this.target;
    if (!target || this.#limited()) return;
    if (!this.frame) this.#set('rendering');
    this.dirty = false;
    this.lastFetch = Date.now();
    const { html } = await this.paper.render({ ...target, tokens: this.info?.tokens ?? [] });
    if (!this.active || this.target !== target) return;
    const changed = this.frame?.html !== html;
    this.liveStep = changed ? 0 : this.liveStep + 1;
    if (changed) this.#touch();
    this.frame = { html, at: Date.now() };
    this.renders.delete(target.nodeId);
    this.renders.set(target.nodeId, { html, fingerprint: this.fingerprint });
    if (this.renders.size > RENDER_CACHE) this.renders.delete(this.renders.keys().next().value);
    this.state = 'ready';
    this.notice = null;
    this.onFrame(this.frame, changed);
    this.store?.saveFrame({ target, html, at: this.frame.at });
    this.#emit();
  }
}
