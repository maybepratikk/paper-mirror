import { FrameCode } from './frame-code.mjs';
import { ClosedError, LimitError, PaperError } from './paper.mjs';

// Decides when to read Paper. Free calls (get_basic_info) watch for edits;
// counted calls (get_selection, get_jsx) run only when they're likely to show
// something new. Everything stops while you can't see the mirror (no tab is open,
// or it's hidden), or it's paused.
//
// saver (default, for the free plan's 100 calls a week)
//   - get_basic_info every 2.5 s (free)
//   - one get_jsx after an edit settles
//   - the selection (and then the frame) when a tab opens, when you come back
//     to it from Paper, or on R
//   - colours and text don't show in the free check, so also one get_jsx when you
//     rest the pointer on the mirror without clicking it (two screens), and when
//     an agent says it's done with a comment
// live (Pro)
//   - follows the Paper selection every second
//   - every other time, reads what's selected too, so an edit to it shows within
//     about two seconds, however long nothing had changed. For a layer that's
//     only the layer, which is then put into the frame
//   - reads the whole frame once such an edit is over, and now and then for
//     edits elsewhere
//
// Paper greys out what's read for a moment each time. So what's selected is read
// right after the selection itself, which greys it out anyway, and the whole
// frame as little as possible.
//
// On Paper Pro, saver also follows the selection and reads what's selected with
// it, like live: every 3 s while you work in Paper, every 5 s when nothing
// happens there. While you're on the mirror itself, hardly ever. Once you've
// stopped clicking around, it reads the whole frame, for what you edited and left
// in between. And every 30 s anyway, for what it can't notice, like an edit by
// someone else.
// Pro is assumed once the mirror's own count passes 100 calls in 7 days without
// Paper refusing one (the free plan stops at 100 a week), and dropped as soon as
// Paper reports the limit.
//
// Both modes pause by themselves after 5 minutes with no activity (no change
// in Paper, no frame switch, and you're not using the mirror). Paused means no
// Paper reads at all, until you use the mirror again or come back to it. That
// costs no more than coming back to one that isn't paused. A pause of your own
// stays until you end it.

const MODES = ['saver', 'live'];
const TICK = 250;
const PROBE = { idle: 2500, editing: 600 };
const EDITING = 10_000; // check faster for this long after an edit
const SETTLE = 1200; // wait for edits to stop before spending a call
const MIN_GAP = 2500; // never fetch the frame twice within this time
const VISIT = { new: 1000, same: 3000 }; // coming to the mirror reads what's older than this (same: the pointer was resting on it already)
const LIVE_SELECTION = 1000;
const LIVE_LAYER = 2000; // how often it reads the selected layers
const FEW_LAYERS = 3; // one by one, up to this many
// How long Live waits before it reads the whole frame again, the longer nothing
// changes. It depends on what's selected in Paper:
const LIVE_FRAME = {
  frame: [2000, 3000], // the frame on screen
  layers: [2000, 3000, 5000], // layers that can't be read one by one, or many
  elsewhere: [2000, 4000, 8000, 15_000, 30_000], // anything else: this is for edits by someone else
};
const LIVE_GAP = 2000; // at least this long between two readings of the whole frame, when an edit is known
const LIVE_CLICKED = 2; // selecting another layer brings the wait back to this step
const LIVE_BUSY = 1; // and an agent at work keeps it at this one
const CONFIRM = { live: 5000, saver: 8000, within: 30_000 }; // the whole frame is read this long after the last edit to a layer, or while they go on
const REST = 4; // Paper is left alone this many times as long as its last answer took
// Paper Pro: how often saver reads what's selected: while you work in Paper, when
// nothing has happened for a while, and while the mirror is the window you're in.
const SAVER_FOLLOW = { working: 3000, quiet: 5000, here: 30_000 };
const WORKING = 30_000;
const SAVER_FRAME = 30_000; // and the whole frame, at the latest
const PRO_CALLS = 100; // more than the free plan allows in a week
const LIMIT_RETRY = 30 * 60_000;
// How long the connection to Paper is kept once you can't see the mirror: a tab
// that closed may be a reload, and one that's hidden may be back in a moment.
const KEEP = { closed: 2000, hidden: 300 };
const MARKED = 40_000; // how long Paper marks what was read
const FADE = 450; // and how long it takes to take a mark away
const IDLE_PAUSE = Number(process.env.PAPER_MIRROR_IDLE_PAUSE_MS) || 5 * 60_000; // pause after this long with no activity

// What the mirror shows for a selected layer:
// - a top-level frame (artboard), or a screen inside one (a frame of at least
//   SCREEN_MIN by SCREEN_MIN, like a phone or desktop screen in a section):
//   itself, responsive
// - a smaller frame inside a frame (a card, a button): itself, at its real
//   size, centered (nested: true)
// - anything else (text, an icon, a shape): not shown on its own
const SCREEN_MIN = 320;
const isFrame = (node) => ['artboard', 'frame'].includes(node.component?.toLowerCase()) || !node.artboardId;
const isScreen = (node) => node.width >= SCREEN_MIN && node.height >= SCREEN_MIN;
function frameOf(fileId, node) {
  if (!isFrame(node)) return null;
  const frame = { fileId, nodeId: node.id, artboardId: node.artboardId ?? node.id, name: node.name, width: node.width, height: node.height };
  return node.artboardId && !isScreen(node) ? { ...frame, nested: true } : frame;
}
const artboardOf = (fileId, node) => ({ fileId, nodeId: node.artboardId, artboardId: node.artboardId, name: node.artboardName ?? undefined });

// Which frame a Paper selection points at. Nothing selected means nothing to
// show. Text, icons and other layers keep the frame on screen (or show their
// top-level frame when nothing is shown yet). Several layers at once keep it too.
export function frameFromSelection(active, selection) {
  const { fileId, selectedNodes } = selection;
  if (active?.fileId !== fileId) active = null;
  if (!fileId || selectedNodes.length === 0) return null;
  if (selectedNodes.length > 1) return active;
  const [node] = selectedNodes;
  const next = frameOf(fileId, node);
  if (!next) return active ?? artboardOf(fileId, node);
  return active && active.nodeId === next.nodeId ? active : next;
}

// Every frame in a Paper selection, in order and without repeats; text and
// icons count as their top-level frame. The toolbar lets you switch between them.
export function framesFromSelection(selection) {
  const { fileId, selectedNodes = [] } = selection;
  if (!fileId) return [];
  const frames = new Map();
  for (const node of selectedNodes) {
    const frame = frameOf(fileId, node) ?? artboardOf(fileId, node);
    if (!frames.has(frame.nodeId)) frames.set(frame.nodeId, frame);
  }
  return [...frames.values()];
}

const RENDER_CACHE = 12; // frames kept to switch back to without a Paper call
const NAMES_AGAIN = 30_000; // how soon a frame's layer names are asked for again

export class Watcher {
  constructor({ paper, store, onStatus = () => {}, onFrame = () => {}, log = () => {}, busy = () => false, mode = 'saver' }) {
    Object.assign(this, { paper, store, onStatus, onFrame, log, busy });
    this.mode = MODES.includes(mode) ? mode : 'saver';
    this.paused = false;
    this.autoPaused = false; // paused by itself after no activity
    this.viewers = new Map(); // id -> { visible, here }
    this.state = 'waiting';
    this.notice = null;
    this.limitUntil = 0;
    this.connected = false;
    this.info = null; // last get_basic_info result
    this.target = null; // { fileId, pageId, nodeId, artboardId, name, width, height }
    this.frame = null; // { html, at }
    this.text = null; // the frame's code, as Paper exported it
    this.code = undefined; // the same, to put edited layers in (made when it's needed)
    this.selected = null; // layer id -> what Live knows of it, for the layers selected in Paper
    this.pace = 'elsewhere'; // which LIVE_FRAME applies
    this.editedAt = 0; // when a layer was last put into the frame (saver: or selected), until the whole frame is read
    this.editedFrom = 0; // and when the first one was
    this.took = { follow: 0, layer: 0, fetch: 0 }; // how long Paper's last answers took
    this.fingerprint = null;
    this.changedAt = 0; // when the fingerprint last changed (edits in progress)
    this.dirty = false; // an edit happened since the last frame fetch
    this.lastProbe = 0;
    this.lastSelection = 0;
    this.selectionFrom = 0; // when it was last asked for
    this.lastFetch = 0;
    this.want = { selection: 0, frame: 0 }; // read them on the next tick if the last reading began before this
    this.liveStep = 0;
    this.activeAt = Date.now(); // last edit, frame change or action on the mirror
    this.backAt = 0; // when you last came back to the mirror
    this.frames = []; // the frames selected in Paper, when there are several
    this.nameHeard = {}; // the frame on screen's name, as each of Paper's answers last gave it
    this.picked = null; // a frame chosen in the toolbar, shown on the next tick
    this.renders = new Map(); // nodeId -> { html, text, fingerprint, at }
    this.layerNames = new Map(); // nodeId -> { names, at }: the frame's layer names, while you comment
    this.naming = new Map(); // nodeId -> the names on their way
    this.marked = new Map(); // artboardId -> fileId: frames Paper shows its dots on because of the mirror
    this.timer = undefined;
    this.running = false;
    this.unmarking = false; // taking the marks away, to leave Paper after
    this.retryAt = 0;
  }

  get active() { return this.viewers.size > 0 && !this.paused; }
  get visible() { return [...this.viewers.values()].some((viewer) => viewer.visible); }
  // Paper is only read while you can see the mirror.
  get reading() { return this.active && this.visible; }
  // You're in a mirror window, so not in Paper.
  get here() { return [...this.viewers.values()].some((viewer) => viewer.visible && viewer.here); }
  #touch() { this.activeAt = Date.now(); }
  // Paper Pro (assumed from the call count): saver follows the selection too.
  get pro() { return this.store?.settings().pro === true; }
  get followsSelection() { return this.mode === 'live' || this.pro; }
  // You're using the mirror (the page reports it).
  activity() { this.#touch(); }

  status() {
    return {
      state: this.state,
      paused: this.paused,
      autoPaused: this.autoPaused,
      follows: this.followsSelection,
      mode: this.mode,
      notice: this.notice,
      target: this.target ? { nodeId: this.target.nodeId, name: this.target.name ?? null, fileId: this.target.fileId ?? null } : null,
      // The frame on screen has one name: the frame menu says what the tab says.
      frames: this.frames.length > 1 ? this.frames.map(({ fileId, nodeId, name }) => ({ nodeId, name: (this.#isShown(fileId, nodeId) ? this.target.name : name) ?? null })) : [],
      updatedAt: this.frame?.at ?? null,
      usage: this.store?.usage() ?? null,
    };
  }

  #emit() { this.onStatus(this.status()); }
  #isShown(fileId, nodeId) { return Boolean(this.target) && this.target.fileId === fileId && this.target.nodeId === nodeId; }

  // The name of the frame on screen, as one of Paper's answers gives it: the
  // free file check (a frame that isn't inside another) or the selection. Each
  // renames it only when its own answer changes, so two answers that differ
  // can't switch the tab between them. Its place in the list of selected frames
  // takes the name too, so it keeps it once another frame shows, and when it
  // shows again. True if the name changed.
  #heardName(from, name) {
    const target = this.target;
    if (!target || typeof name !== 'string' || this.nameHeard[from] === name) return false;
    this.nameHeard[from] = name;
    if (name === target.name) return false;
    target.name = name;
    for (const frame of this.frames) if (this.#isShown(frame.fileId, frame.nodeId)) frame.name = name;
    return true;
  }
  #set(state, notice = null) {
    if (this.state === state && this.notice === notice) return;
    this.state = state;
    this.notice = notice;
    this.#emit();
  }


  addViewer(id, visible = true, here = false) {
    const first = this.viewers.size === 0;
    const hidden = !this.visible;
    this.viewers.set(id, { visible, here });
    this.#touch();
    const back = visible && this.#back();
    // A new tab shows what's selected in Paper now.
    if (first || back || (hidden && visible)) this.#read();
    if (back || hidden) this.#seen(KEEP.hidden);
  }

  // Paused by itself while you were away, and you're back.
  #back() {
    if (!this.autoPaused) return false;
    this.paused = this.autoPaused = false;
    this.#emit();
    return true;
  }

  // Starts reading when you can see the mirror, and leaves Paper when you can't.
  #seen(keep) {
    clearTimeout(this.leaving);
    this.leaving = undefined;
    if (this.reading) { this.#kick(); return; }
    clearTimeout(this.timer);
    this.timer = undefined;
    this.leaving = setTimeout(() => this.#disconnect(), keep);
  }

  removeViewer(id) {
    if (!this.viewers.delete(id)) return;
    if (this.viewers.size === 0) {
      this.#stop();
      this.paused = this.autoPaused = false; // opening the link again starts a fresh live session
      // Forget the frame: the next tab shows what Paper shows then, never a
      // leftover from before (Paper may have closed meanwhile).
      this.target = null;
      this.#forget();
      this.frames = [];
      this.renders.clear();
      this.layerNames.clear();
      this.fingerprint = null;
      this.#set('waiting');
      this.#seen(KEEP.closed);
    } else if (!this.visible) this.#seen(KEEP.hidden);
  }

  // Paper shows a robot next to your avatar while an agent reads your design,
  // and for 40 seconds after. The mirror's stays while the mirror follows you:
  // clearing it after every read made it blink. It goes when the mirror stops
  // reading, but not in the middle of a read, so that finishes first.
  async #disconnect() {
    clearTimeout(this.leaving);
    this.leaving = undefined;
    if (this.reading || this.running || this.unmarking) return; // #tick comes back here when it's done
    this.unmarking = true;
    await this.#unmark().catch(() => {});
    this.unmarking = false;
    if (this.reading || this.running) return; // you're back already
    this.connected = false;
    this.marked.clear();
    await this.paper.close?.();
  }

  // Paper fades its dots out on the canvas, but it doesn't draw while you can't
  // see its window: they'd still be there, standing still, when you come back to
  // it. It does draw while it's answering, so it's kept busy (for free) until
  // they're gone.
  async #unmark() {
    if (!this.connected || Date.now() - Math.max(this.lastSelection, this.lastFetch) > MARKED) return;
    const { fileId } = await this.paper.basicInfo();
    if (![...this.marked.values()].includes(fileId)) return; // naming a file that was closed opens it again
    for (const until = Date.now() + FADE; Date.now() < until && !this.reading;) {
      await Promise.all([this.paper.release(fileId), new Promise((resolve) => { setTimeout(resolve, 20); })]);
    }
  }

  // The helper is stopping.
  async close() {
    this.#stop();
    await Promise.race([this.ticking, new Promise((resolve) => { setTimeout(resolve, 1000).unref?.(); })]);
    clearTimeout(this.leaving);
    await this.paper.close?.();
  }

  // Asks for the selection and the frame on screen, unless they were read since.
  #read(since = Date.now(), what = ['selection', 'frame']) {
    for (const name of what) this.want[name] = Math.max(this.want[name], since);
  }

  // `looking`: the pointer has been resting on the mirror since the last glance.
  view(id, { visible, returned, here = false, looking = false }) {
    const viewer = this.viewers.get(id);
    if (!viewer) return;
    const hidden = !this.visible;
    const came = visible && (!viewer.visible || (here && !viewer.here));
    Object.assign(viewer, { visible, here });
    const back = came && this.#back();
    if (back || (hidden && visible)) {
      this.#touch();
      // As it would have, had you seen it.
      if (this.followsSelection || (back && here)) this.#read();
    }
    if (returned && visible) {
      this.#touch();
      this.backAt = Date.now();
      // Back from Paper: show what's selected there now, and its latest look.
      this.#read(this.backAt - VISIT[looking ? 'same' : 'new']);
    }
    if (this.visible) this.#seen();
    else if (!hidden) this.#seen(KEEP.hidden);
  }

  // The pointer rests on a mirror that isn't the window you're in: you're
  // looking at it, so show the frame's latest look.
  glance() {
    if (this.visible && this.#back()) {
      this.#touch();
      if (this.followsSelection) this.#read();
    }
    if (!this.reading) return;
    this.#read(Date.now() - VISIT.new, [this.target ? 'frame' : 'selection']);
    this.#kick();
  }

  // An agent changed something in this file. The free check sees that only if it
  // changes a size, a layer or a token.
  edited(fileId) {
    if (!this.target || this.target.fileId !== fileId) return;
    this.dirty = true;
    this.changedAt = Date.now();
    this.#touch();
  }

  pause(auto = false) { this.paused = true; this.autoPaused = auto; this.#stop(); this.#emit(); this.#disconnect(); }
  resume() {
    this.#touch();
    if (!this.paused) return; // coming back to it did that already
    this.paused = this.autoPaused = false;
    this.backAt = Date.now();
    this.#read();
    this.#kick();
    this.#emit();
  }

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

  refresh() {
    this.limitUntil = 0;
    this.paper.retryPictures?.();
    this.#touch();
    // Right after coming back, it's what coming back has just read.
    this.#read(Date.now() - this.backAt < VISIT.new ? this.backAt : undefined);
    this.#kick();
  }


  #stop() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.want = { selection: 0, frame: 0 };
  }

  #kick() {
    if (!this.reading || this.running) return;
    clearTimeout(this.timer);
    this.#next(0);
  }

  #next(wait) { this.timer = setTimeout(() => { this.ticking = this.#tick(); }, wait); }

  async #tick() {
    this.timer = undefined;
    if (!this.reading) return;
    this.running = true;
    try {
      await this.#step();
    } catch (error) {
      this.#failed(error);
    } finally {
      this.running = false;
      if (!this.reading) { if (!this.leaving) this.#disconnect(); }
      else if (!this.timer) this.#next(Math.max(TICK, this.retryAt - Date.now()));
    }
  }

  #limited() { return Date.now() < this.limitUntil; }

  // Counted (1 call), only while you comment on the frame on screen: the Paper
  // names of its layers ({ id: name }), so the outline can say which one you
  // point at. Kept while a mirror is open; asked again (again) at most every
  // 30 seconds, for layers added since. Not while paused or out of calls.
  // Counted (1 call for every 10 screens): the layers of a prototype's screens,
  // made short, for the agent, so it needn't read or screenshot each one
  // itself. Null when Paper can't say now; the agent then reads them.
  async outlines(fileId, nodeIds) {
    if (!this.connected || this.#limited()) return null;
    try { return await this.paper.outlines(fileId, nodeIds); } catch (error) { this.log(`Outlines: ${error.message}`); return null; }
  }

  async names(nodeId, again = false) {
    const known = this.layerNames.get(nodeId);
    const target = this.target;
    if (!target || target.nodeId !== nodeId || !this.reading || !this.connected || this.#limited()) return known?.names ?? null;
    if (known && (!again || Date.now() - known.at < NAMES_AGAIN)) return known.names;
    if (!this.naming.has(nodeId)) {
      this.naming.set(nodeId, this.paper.names(target.fileId, nodeId).then(
        (names) => names,
        (error) => { this.log(`Layer names: ${error.message}`); return known?.names ?? null; },
      ).then((names) => {
        this.layerNames.set(nodeId, { names, at: Date.now() });
        this.naming.delete(nodeId);
        return names;
      }));
    }
    return this.naming.get(nodeId);
  }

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
    if (now - this.activeAt >= IDLE_PAUSE) { this.log('No activity for 5 minutes. Paused.'); this.pause(true); return; }

    if (this.picked) { const frame = this.picked; this.picked = null; await this.#show(frame, { picked: true }); return; }
    if (!this.#limited()) {
      if (this.want.selection > this.selectionFrom) { await this.#follow(); return; }
      if (this.#wantsFrame() && this.target && this.state !== 'other-file') { await this.#fetch(); return; }
    }

    if (now - this.lastProbe >= PROBE[now - this.changedAt < EDITING ? 'editing' : 'idle']) { await this.#probe(); return; }

    // More than the free plan allows, and Paper hasn't refused: Paper Pro.
    if (!this.pro && !this.#limited() && (this.store?.usage().week ?? 0) > PRO_CALLS) {
      this.store.saveSettings({ pro: true });
      this.log('Paper Pro detected: Saver now follows your selection while the mirror is on screen.');
      this.#emit();
    }

    // Follow the selection: Live always, Saver on Paper Pro. Also while no frame is shown, so selecting one in Paper shows it.
    const live = this.mode === 'live';
    const followEvery = live ? LIVE_SELECTION : SAVER_FOLLOW[this.here ? 'here' : now - this.activeAt < WORKING ? 'working' : 'quiet'];
    if (this.followsSelection && !this.#limited() && this.state !== 'other-file' && now - this.lastSelection >= Math.max(followEvery, REST * this.took.follow)) {
      await this.#follow();
      return;
    }
    if (!this.target || this.#limited() || this.state === 'other-file') return;

    if (live) {
      // What's selected is read right after the selection, in #follow.
      if ((this.dirty || this.editedAt || this.pace === 'elsewhere') && this.#frameDue()) await this.#fetch();
      return;
    }

    // An edit was seen and has settled: one counted call shows it.
    // "Settled" means a later free check saw no further change.
    if (this.dirty) {
      if (now - this.changedAt >= SETTLE && this.lastProbe > this.changedAt && now - this.lastFetch >= MIN_GAP) await this.#fetch();
      return;
    }
    // Paper Pro: the edits you made in the frame are over, or it's been a while.
    if (this.pro && (this.editedAt ? this.#frameDue() : now - this.lastFetch >= Math.max(SAVER_FRAME, REST * this.took.fetch))) await this.#fetch();
  }

  #wantsFrame() { return this.want.frame > this.lastFetch; }

  // Whether it's time to read the whole frame again.
  #frameDue() {
    const now = Date.now();
    const steps = LIVE_FRAME[this.pace];
    if (this.editedAt && !this.dirty && now - this.editedAt < CONFIRM[this.mode] && now - this.editedFrom < CONFIRM.within) return false;
    const wait = this.dirty || this.editedAt ? LIVE_GAP : steps[Math.min(this.liveStep, steps.length - 1, this.busy() ? LIVE_BUSY : Infinity)];
    return now - this.lastFetch >= Math.max(wait, REST * this.took.fetch);
  }

  // Paper isn't running. Don't keep showing a frame from a file that's closed:
  // go back to "Select a frame", and follow the selection once Paper is back.
  #paperClosed() {
    this.frames = [];
    this.renders.clear();
    if (this.target || this.frame) this.#setTarget(null);
    this.closed = true;
    this.#read();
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
      if (this.pro) this.store?.saveSettings({ pro: false }); // the free plan after all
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
    if (this.state === 'other-file') { this.#set(this.frame ? 'ready' : 'rendering'); this.#read(); }
    const artboard = info.artboards.find((item) => item.id === target.artboardId);
    if (!artboard) {
      // The frame was deleted, or the page has more frames than Paper lists.
      this.#setTarget(null);
      this.#set('select');
      return;
    }
    // Renamed in Paper: the page's tab title follows, for no counted call.
    if (target.nodeId === target.artboardId) {
      Object.assign(target, { width: artboard.width, height: artboard.height });
      if (this.#heardName('file', artboard.name)) this.#emit();
    }
    const fingerprint = JSON.stringify([artboard.width, artboard.height, artboard.childCount, info.nodeCount, info.tokenHash]);
    if (this.fingerprint !== null && fingerprint !== this.fingerprint) {
      this.dirty = true;
      this.changedAt = Date.now();
      this.#touch(); // an edit counts as activity
    }
    this.fingerprint = fingerprint;
  }

  async #follow() {
    this.selectionFrom = Date.now();
    const selection = await this.paper.selection();
    // The last tab may have closed while Paper answered: keep nothing.
    if (!this.active) return;
    this.lastSelection = Date.now();
    this.took.follow = this.lastSelection - this.selectionFrom;
    const frames = framesFromSelection(selection);
    for (const frame of frames) {
      const artboard = this.info?.artboards.find((item) => item.id === frame.nodeId);
      if (artboard) Object.assign(frame, { name: frame.name ?? artboard.name, width: frame.width ?? artboard.width, height: frame.height ?? artboard.height });
    }
    const listChanged = JSON.stringify(frames.map((frame) => [frame.nodeId, frame.name])) !== JSON.stringify(this.frames.map((frame) => [frame.nodeId, frame.name]));
    this.frames = frames;
    // The frame on screen, renamed in Paper (also one inside another frame,
    // which get_basic_info doesn't list): the selection has its name now.
    const renamed = this.#heardName('selection', frames.find((frame) => this.#isShown(frame.fileId, frame.nodeId))?.name);
    if (listChanged || renamed) this.#emit();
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
    this.#release([next, ...frames]);
    if (this.target && next.nodeId === this.target.nodeId && next.fileId === this.target.fileId) {
      if (this.#wantsFrame()) await this.#fetch();
      else if (this.followsSelection) await this.#followLayers(selection.selectedNodes);
      return;
    }
    if (!next.width) {
      const artboard = this.info?.artboards.find((item) => item.id === next.nodeId);
      Object.assign(next, { name: artboard?.name, width: artboard?.width, height: artboard?.height });
    }
    this.#touch();
    await this.#show(next);
  }

  // An edit to what's selected in the frame on screen shows by reading it again.
  // If that's a layer, only the layer, which is then put into the frame.
  async #followLayers(nodes) {
    const target = this.target;
    const before = this.selected;
    this.selected = new Map(nodes.map(({ id }) => [id, before?.get(id) ?? { readAt: 0 }]));
    if (before && (before.size !== this.selected.size || nodes.some(({ id }) => !before.has(id)))) {
      this.#touch(); // clicking around in the frame counts as activity
      this.liveStep = Math.min(this.liveStep, LIVE_CLICKED);
      // It may have missed some: a layer you selected, edited and left in between.
      if (this.mode === 'saver') this.#unsure();
    }
    if (!this.reading) return;

    const code = this.#code();
    if (nodes.some(({ id }) => id === target.nodeId)) this.pace = 'frame';
    else if (code ? !nodes.some(({ id, parentId }) => code.has(id) || code.has(parentId)) : !nodes.some(({ artboardId }) => artboardId === target.artboardId)) this.pace = 'elsewhere';
    else this.pace = code && this.paper.layers && nodes.length <= FEW_LAYERS ? 'elsewhere' : 'layers';

    if (this.pace === 'elsewhere') {
      for (const node of nodes) if (!await this.#readLayer(node.id, this.selected.get(node.id), node)) return;
    }
    // The ones you just left, for what you did to them last.
    for (const [id, layer] of before ?? []) {
      if (layer.text !== undefined && !this.selected.has(id) && !await this.#readLayer(id, layer)) return;
    }
    if (this.pace !== 'elsewhere' && this.#frameDue()) await this.#fetch();
  }

  // False when the mirror has moved on meanwhile.
  async #readLayer(id, layer, node) {
    const target = this.target;
    if (!this.#code()?.has(id)) {
      // In another frame, or else new, or one Paper leaves out (hidden).
      if (!this.code?.has(node?.parentId)) return true;
      if (!layer.missing) this.dirty = true;
      layer.missing = true;
    }
    if (layer.missing && !this.code.has(id) || layer.refused) { if (node) this.pace = 'layers'; return true; }

    // Moved among its neighbours, or into another layer: that's in the frame's
    // code, not in the layer's own.
    const place = node && [node.parentId, node.x, node.y, node.width, node.height].join();
    const moved = node && layer.place !== undefined && layer.place !== place;
    const adopted = moved && layer.parent !== node.parentId;
    Object.assign(layer, node && { place, parent: node.parentId });
    if (node && !moved && Date.now() - layer.readAt < Math.max(LIVE_LAYER, REST * this.took.layer)) return true;
    layer.readAt = Date.now();
    let text;
    try {
      text = await this.paper.layer(target.fileId, id);
    } catch (error) {
      if (!(error instanceof PaperError)) throw error;
      layer.refused = true; // deleted, or Paper has another reason
      this.dirty = true;
      return true;
    }
    if (!this.active || this.target !== target) return false;
    this.took.layer = Date.now() - layer.readAt;
    // Compared with the last reading too, in case Paper writes this layer
    // differently on its own: then it would look edited every time.
    const code = text === layer.text ? this.code : this.code.with(id, text);
    layer.text = text;
    if (!code || adopted || (moved && code === this.code)) this.dirty = true;
    if (!code || code === this.code) return true;
    layer.place = undefined; // the edit itself can change its size
    const { html } = await this.paper.draw(code.text, { ...target, tokens: this.info?.tokens ?? [] });
    if (!this.active || this.target !== target) return false;
    this.text = code.text;
    this.code = code;
    this.#unsure();
    this.#touch();
    if (this.frame?.html !== html) this.#present(html, true);
    return true;
  }

  // The whole frame may have more to show than these layers.
  #unsure() {
    const now = Date.now();
    if (!this.editedAt) this.editedFrom = now;
    this.editedAt = now;
  }

  // The frame's code, ready to put layers in, or null if it's shown as a picture.
  #code() {
    if (this.code === undefined) {
      try { this.code = new FrameCode(this.text); } catch { this.code = null; }
    }
    return this.code;
  }

  // Paper also shows moving dots by the name of every frame an agent has read in
  // the last 40 seconds. They go from the ones you've left, but only now that
  // the new one has them: with none at all, the robot would blink. Ones in another
  // file keep them: if you've closed it, naming it would open it again.
  #release(frames) {
    const now = new Map(frames.map(({ artboardId, fileId }) => [artboardId, fileId]));
    for (const [id, fileId] of this.marked) if (!now.has(id) && fileId === frames[0].fileId) this.paper.release?.(fileId, id).catch(() => {});
    this.marked = now;
  }

  // Shows a frame: at once if it's one already rendered and no edit was seen on
  // the page since. It's read again all the same (one get_jsx), for its colours
  // and text, unless you picked it on the mirror and weren't in Paper since.
  async #show(next, { picked = false } = {}) {
    next = { ...next, pageId: this.info?.fileId === next.fileId ? this.info.pageId : undefined };
    this.#setTarget(next);
    await this.#probe();
    if (!this.active || this.target !== next) return;
    const cached = this.renders.get(next.nodeId);
    if (cached && cached.fingerprint === this.fingerprint && this.target === next) {
      this.#keep(cached.text);
      this.#present(cached.html, true, cached.at);
      // Live gets to it by itself.
      if (this.mode === 'live' || (picked && cached.at >= this.backAt)) return;
    }
    await this.#fetch();
  }

  #setTarget(target) {
    this.target = target;
    // Its name came from the selection.
    this.nameHeard = { selection: target?.name };
    this.fingerprint = null;
    this.dirty = false;
    this.liveStep = 0;
    this.selected = null;
    this.pace = 'elsewhere';
    this.editedAt = 0;
    if (!target) this.#forget();
    else if (this.frame) this.#set('rendering');
    this.#emit();
  }

  #keep(text = null) {
    if (text === this.text) return;
    this.text = text;
    this.code = undefined;
  }
  #forget() {
    this.frame = null;
    this.#keep(null);
    this.selected = null;
    this.editedAt = 0;
  }

  #present(html, changed, at = Date.now()) {
    this.frame = { html, at: Date.now() };
    this.renders.delete(this.target.nodeId);
    this.renders.set(this.target.nodeId, { html, text: this.text, fingerprint: this.fingerprint, at });
    if (this.renders.size > RENDER_CACHE) this.renders.delete(this.renders.keys().next().value);
    this.state = 'ready';
    this.notice = null;
    this.onFrame(this.frame, changed);
    this.#emit();
  }

  async #fetch() {
    const target = this.target;
    if (!target || this.#limited()) return;
    if (!this.frame) this.#set('rendering');
    this.dirty = false;
    this.editedAt = 0;
    this.lastFetch = Date.now();
    const { html, code } = await this.paper.render({ ...target, tokens: this.info?.tokens ?? [] });
    if (!this.active || this.target !== target) return;
    this.took.fetch = Date.now() - this.lastFetch;
    const changed = this.frame?.html !== html;
    const before = this.code;
    this.#keep(code);
    // An edit to the layers it reads anyway is no reason to read the frame more.
    const own = changed && this.pace === 'elsewhere' && before && this.selected && this.#code()?.without(this.selected.keys()) === before.without(this.selected.keys());
    this.liveStep = changed && !own ? 0 : this.liveStep + 1;
    if (changed) this.#touch();
    this.#present(html, changed);
  }
}
