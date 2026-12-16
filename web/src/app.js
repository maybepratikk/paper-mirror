import QRCode from 'qrcode';
import './toolbar.js';
import { animateIn, animateOut, bindLayer } from '@ui-sdk/core';
import { createPopover, place } from './popover.js';
import { atDesignWidth, keepDesignWidth } from './fit-memory.js';
import { previewWidth, setPreviewWidth, shownWidth, startPreviewWidth } from './preview-width.js';
import { bindWidthHandles } from './width-handles.js';
import { corners, fleshMorph } from './morph.js';
import { gzipBase64, randomId } from './relay-codec.js';
import { sendStage, withAutopilot } from './send-stage.js';
import { frameName, tabTitle } from './tab-title.js';
import { helperSeen, pickLead, rememberHelper, setupLead } from './helper-seen.js';
import { changeToUndo } from './undo-pick.js';
import { wordsRoom } from './box-room.js';
import { dropAsk, giveShaders, hasShaders, shaderCode, withRuntime } from './frame-runtime.js';
import { MAC_UNINSTALL, NPM_UNINSTALL, WINDOWS_UNINSTALL, startCommand } from '../../bridge/commands.mjs';

const PORT = 47831;
const servedByBridge = location.port === String(PORT) && ['localhost', '127.0.0.1'].includes(location.hostname);
const bridge = servedByBridge ? location.origin : `http://127.0.0.1:${PORT}`;

const $ = (selector) => document.querySelector(selector);
let frame = $('#design'); // the preview on screen
const status = $('#status');
const setup = $('#setup');
const empty = $('#empty');
const toolbar = $('.controls');
const toggle = $('#toggle');
const activity = $('#activity');

const messages = {
  waiting: 'Connecting to Paper…',
  rendering: 'Loading your frame…',
  unavailable: 'Paper couldn’t render this frame.',
  limit: 'Paper’s weekly MCP limit is used up.',
  'other-file': 'Paper is showing another file.',
};

let events;
let paused = false;
let mode = 'saver';
let usage = null;
let notice = null;
let frames = []; // frames selected in Paper, when there are several
let update = null; // a newer helper: { version, canInstall }
let updatingUntil = 0; // while the helper restarts to update, keep the preview up
let quietUpdate = false; // the helper is applying an update by itself: show nothing
let autoPaused = false; // the helper paused itself after 5 minutes without activity
let resumedAt = 0; // when that ended because you came back
let follows = false; // the helper follows the Paper selection by itself (Live, or Saver on Paper Pro)
let target = null;
let shown = null; // the frame whose preview is on screen, which names the tab
let frameId; // the frame html is of. Files can have frames with the same id.
let scrolled = [0, 0]; // where it's scrolled to, kept across updates
let fitted = false; // F: show it at its exact design width instead of adapting it
let shownFitted = false; // so is the preview on screen
// Prototypes (see Prototype below): how the next frame comes in, a screen
// open over another, and the screen to go back under when it closes.
const OVER = new Set(['sheet', 'modal', 'menu']);
let move = null; // { to, as, back, anchor, from, scrolled, at }
let overlay = null; // { under: the screen's preview, dim, as, anchor, base: its frame, scrolled }
let returnTo = null; // { id, scrolled }

// Tells the next preview, for its own script: where to scroll, whether to
// fit the frame to the window, and whether it opens over another screen.
function framePage(page, next = null) {
  const [x, y] = scrolled;
  const over = next ? (OVER.has(next.as) ? next : null) : overlay;
  const meta = (fitted && !over ? '<meta name="mirror-fit" content="1">' : '')
    + (x || y ? `<meta name="mirror-scroll" content="${Math.round(x)},${Math.round(y)}">` : '')
    + (over ? `<meta name="mirror-overlay" content="${over.as}${over.anchor ? ':' + over.anchor.map(Math.round).join(',') : ''}">` : '');
  return meta ? page.replace('<meta charset="utf-8">', (head) => head + meta) : page;
}

// An edit is put into the preview that's on screen: only the layers that are
// different change (bridge/frame-update.mjs). A new preview is loaded only for
// the first frame, and when the helper has another version, as a preview's rules
// and scripts can't change once it's loaded. It loads out of sight and takes over
// once it's ready. Either way, nothing blank shows in between.
const LOADING = 1500; // a slow picture or font can come in after this…
const FIRST = 1000; // …or this, with nothing on screen yet
const STUCK = 6000; // as long as it gets to draw anything at all
const ANSWER = 3000; // an edit shows within a second, or something's wrong
let rules; // of the preview on screen
let loading = null; // the one that will take over: { view, page, node, heard, drawn, late, overflowing }
let updateSeq = 0;
let updateTimer;
let toTop = false; // another frame, or another size, that isn't on screen yet
let shownAt = 0;
const rulesOf = (page) => /<meta http-equiv="Content-Security-Policy"[^>]*>/.exec(page)?.[0] + /<script>.*?<\/script>/s.exec(page)?.[0];

function showFrame({ top = false, next = null } = {}) {
  if (top) { toTop = true; scrolled = [0, 0]; }
  // One that's loading takes in what came since when it takes over.
  if (loading && loading.id === frameId && !top) return;
  stopLoading();
  // A prototype's next screen comes in a preview of its own, to move between them.
  if (next || rules !== rulesOf(html)) { loadFrame(next); return; }
  // The shaders' script, on its way before a preview without it asks.
  if (hasShaders(html)) void shaderCode();
  frame.contentWindow?.postMessage({ mirrorUpdate: { seq: ++updateSeq, page: html, fit: fitted, scroll: toTop ? [0, 0] : null } }, '*');
  updateTimer ??= setTimeout(loadFrame, ANSWER);
}
function answered(seq, worked) {
  clearTimeout(updateTimer);
  updateTimer = seq === updateSeq ? undefined : setTimeout(loadFrame, ANSWER);
  if (seq !== updateSeq) return;
  if (!worked) { loadFrame(); return; }
  if (toTop) syncComments(); // another frame's pins
  toTop = false;
  if (shownFitted !== fitted) { shownFitted = fitted; renderFit(); }
}

function loadFrame(next = null) {
  stopLoading();
  const view = frame.cloneNode();
  view.id = 'next-design';
  view.hidden = false;
  view.inert = false;
  for (const name of ['srcdoc', 'class', 'style']) view.removeAttribute(name);
  const page = html;
  loading = { view, page, id: frameId, heard: false, drawn: false, late: false, overflowing: false, next };
  // A helper of another version's preview has the shaders' script in its page.
  // It's shown without it if it isn't here soon, and loaded again once it is,
  // unless there's another frame or an edit by then.
  const id = frameId;
  const current = () => frameId === id && html === page;
  void withRuntime(framePage(page, next), () => loadFrame(next), current).then((ready) => {
    if (loading?.view !== view) return;
    view.srcdoc = ready;
    viewFrames.set(view, frameId);
    view.addEventListener('load', () => {
      syncComments(view);
      view.contentWindow?.postMessage({ mirrorDetect: { names: layerNames?.frame === frameId ? layerNames.names : null } }, '*');
      // Its messages can come in after this (Safari). None: it won't say when it's ready.
      setTimeout(() => { if (!loading?.heard) takeOver(view); }, 150);
    });
    frame.after(view);
    setTimeout(() => {
      if (loading?.view !== view) return;
      if (loading.drawn) takeOver(view); else loading.late = true;
    }, frame.hidden ? FIRST : LOADING);
    setTimeout(takeOver, STUCK, view);
  });
}
function stopLoading() {
  clearTimeout(updateTimer);
  updateTimer = undefined;
  loading?.view.remove();
  loading = null;
}
function takeOver(view) {
  if (loading?.view !== view) return;
  const { page, heard, next } = loading;
  ({ overflowing } = loading);
  loading = null;
  // This page runs only the scripts it knows: with a helper of another version,
  // the preview is just the frame, says nothing, and can't take edits in.
  rules = heard ? rulesOf(page) : undefined;
  toTop = false;
  shownFitted = fitted;
  const focused = document.activeElement === frame;
  const old = frame;
  view.id = 'design';
  frame = view;
  if (next && OVER.has(next.as)) cover(old, view, next);
  else if (next) moveTo(old);
  else { old.remove(); if (overlay) view.classList.add('over'); }
  if (focused) view.focus();
  shownAt = Date.now();
  status.hidden = true;
  hideEmpty();
  renderFit();
  syncComments();
  if (html !== page) showFrame();
}
const viewerId = randomId().slice(0, 24);
let etag;
let html;
let controlling = false;
// The site whose commands the setup page shows. On the helper's own page
// (localhost) it's the site the helper was installed for, remembered from the
// last time it answered (Safari users of a Vercel install), or none for npm.
const SITE_KEY = 'paper-mirror-site';
let site = location.origin;
if (servedByBridge) try { site = localStorage.getItem(SITE_KEY); } catch { site = null; }

// ---------- Setup page (shown whenever the helper isn't reachable) ----------

let setupOs = /Windows/i.test(navigator.userAgent) ? 'windows' : 'mac';
let setupChoice = null; // the line picked from the info card's toggle, if any
let portTaken = false; // something answers on the helper's port, but won't show this page

function renderSetup() {
  const { mode, again } = setupLead(helperSeen(), setupChoice, portTaken);
  const install = mode === 'install';
  // Both are in the page, one over the other: this picks which shows.
  for (const words of ['#setup-title', '#setup-text']) $(words).dataset.lead = again ? 'again' : 'first';
  for (const os of ['mac', 'windows']) {
    const tab = $(`#tab-${os}`);
    tab.setAttribute('aria-selected', String(os === setupOs));
    tab.tabIndex = os === setupOs ? 0 : -1;
  }
  $('#command').textContent = startCommand(setupOs, site, install);
  const ghosts = $('#command-ghosts');
  ghosts.replaceChildren(...['mac', 'windows'].flatMap((os) => [true, false].map((isInstall) => {
    const ghost = document.createElement('code');
    ghost.textContent = startCommand(os, site, isInstall);
    return ghost;
  })));
  $('#command-manual').textContent = setupOs === 'windows' ? 'Ctrl+C' : '⌘C';
  $('.os-switch').dataset.os = setupOs;
  $('#mode-toggle-label').textContent = install ? 'Run it just this time instead' : 'Install it once instead';
  $('#note-node').textContent = !site ? 'Needs Node.js 20 or newer, from nodejs.org.'
    : install
      ? 'It downloads its own copy of Node.js from nodejs.org (about 30–50 MB) into a folder in your home, so system updates can’t break it. Nothing else is installed.'
      : 'The first time, it downloads a private copy of Node.js from nodejs.org (about 30–50 MB). If Node.js 20 or newer is already installed, it uses that.';
  $('#uninstall-command').textContent = !site ? NPM_UNINSTALL : setupOs === 'windows' ? WINDOWS_UNINSTALL : MAC_UNINSTALL;
}

for (const os of ['mac', 'windows']) {
  $(`#tab-${os}`).addEventListener('click', () => { setupOs = os; renderSetup(); });
  $(`#tab-${os}`).addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    // Keyboard changes move instantly; animation is for pointer clicks.
    const osSwitch = $('.os-switch');
    osSwitch.dataset.instant = 'true';
    setupOs = os === 'mac' ? 'windows' : 'mac';
    renderSetup();
    $(`#tab-${setupOs}`).focus();
    requestAnimationFrame(() => requestAnimationFrame(() => { delete osSwitch.dataset.instant; }));
  });
}
$('#mode-toggle').addEventListener('click', () => {
  setupChoice = pickLead(helperSeen(), setupChoice, portTaken);
  renderSetup();
});
const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS/.test(navigator.userAgent);
$('#safari-note').classList.toggle('highlight', isSafari);

// The info card opens on hover or keyboard focus (CSS). A click or tap pins it
// open, which is what touch screens need; Escape or a click elsewhere closes it.
const info = $('#info');
function setInfo(open) {
  info.dataset.open = String(open);
  $('#info-button').setAttribute('aria-expanded', String(open));
}
$('#info-button').addEventListener('click', () => setInfo(info.dataset.open !== 'true'));
document.addEventListener('click', (event) => { if (!info.contains(event.target)) setInfo(false); });
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && info.dataset.open === 'true') { setInfo(false); $('#info-button').focus(); }
});

function showSetup() {
  closeEvents();
  stopLoading();
  rules = undefined; // load it again when the helper is back
  // The frame is off screen now, so it's no longer held: back with the helper,
  // the page shows what it says (Paper's weekly limit, say) until it sends one.
  html = undefined;
  etag = undefined;
  frame.hidden = true;
  frame.removeAttribute('srcdoc');
  toolbar.hidden = true;
  status.hidden = true;
  setup.hidden = false;
  empty.hidden = true;
  document.body.dataset.view = 'setup';
  renderSetup();
  shown = null;
  renderTitle();
}

// Copy buttons name what they copy (data-copy) and, optionally, which part of
// the button shows the feedback (data-copy-label), so the command stays visible.
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const source = $('#' + button.dataset.copy);
  const label = button.dataset.copyLabel ? $('#' + button.dataset.copyLabel) : button;
  const stacked = 'state' in label.dataset;
  if (!stacked) label.dataset.original ??= label.textContent;
  const show = (state, text) => { if (stacked) label.dataset.state = state; else label.textContent = text; };
  try {
    await navigator.clipboard.writeText(source.textContent);
    show('done', 'Copied');
    if (stacked) $('#copy-status').textContent = 'Copied to clipboard';
  } catch {
    source.hidden = false;
    getSelection().selectAllChildren(source);
    show('manual', setupOs === 'windows' ? 'Press Ctrl+C' : 'Press ⌘C');
  }
  clearTimeout(label.resetTimer);
  label.resetTimer = setTimeout(() => {
    show('idle', label.dataset.original);
    if (stacked) $('#copy-status').textContent = '';
  }, 1600);
});

// ---------- Finding and connecting to the helper ----------

let checking = false;

const previewSetup = new URLSearchParams(location.search).has('setup');
const previewSelect = new URLSearchParams(location.search).has('select');

async function check() {
  if (previewSetup) { showSetup(); return; }
  if (previewSelect) { toolbar.hidden = false; renderToolbar(); showEmpty(); return; }
  if (checking || events) return;
  checking = true;
  let reached = false;
  try {
    const response = await fetch(bridge + '/status', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    reached = true;
    const helper = await response.json();
    if (helper.app !== 'paper-mirror') throw new Error('Not Paper Mirror');
    if (!helper.allowed) { portTaken = true; showSetup(); return; }
    rememberHelper();
    if (servedByBridge) {
      site = helper.site ?? null;
      try { if (site) localStorage.setItem(SITE_KEY, site); else localStorage.removeItem(SITE_KEY); } catch {}
    }
    connect();
  } catch {
    // Restarting to update: keep the preview on screen and try again shortly.
    if (Date.now() < updatingUntil) return;
    portTaken = reached;
    showSetup();
  } finally {
    checking = false;
    if (!events) setTimeout(check, Date.now() < updatingUntil ? 500 : 2000);
  }
}

function closeEvents() {
  events?.close();
  events = undefined;
}

function takeFrame(data) {
  etag = data.etag;
  html = data.html;
  // An update to the same frame keeps where you'd scrolled; another frame starts
  // at the top, and at its design width if that's how you left it.
  const id = target ? `${target.fileId} ${target.nodeId}` : undefined;
  const other = id !== frameId;
  if (other) { frameId = id; fitted = atDesignWidth(id); }
  if (target) shown = { ...target };
  renderTitle();
  renderFrames();
  // A prototype's next screen moves in; the one under a closed sheet stays
  // where you'd scrolled it. Any other frame takes the place of both.
  const next = move && Date.now() - move.at < 15_000 && move.to === target?.nodeId ? move : null;
  const back = Boolean(returnTo && returnTo.id === target?.nodeId);
  if (other) { move = null; returnTo = null; }
  if (other && !next) dropOverlay();
  renderFit();
  showFrame({ top: other && !back, next });
  pushToPhone();
}
// While a comment box is open, the frame it's on stays, also in Live, which
// follows Paper at once: the frame Paper has then (or none) shows when the
// box closes. held: what the helper has meanwhile { target, frames, none, frame }.
let held = null;
let releasing;
let clickedAway = false; // the box is closing because you clicked away from it
const sameFrame = (a, b) => a?.fileId === b?.fileId && a?.nodeId === b?.nodeId;
function holdFrame(data) {
  // Until it's let in (just after the box closes), what comes is held too.
  if (!(composing || held) || !target || sameFrame(data.target, target)) { held = null; return data; }
  held = { target: data.target ?? null, frames: data.frames ?? [], none: data.state === 'select', frame: held && sameFrame(held.target, data.target) ? held.frame : null };
  return { ...data, target, frames, state: data.state === 'select' ? 'ready' : data.state };
}
function releaseFrame() {
  if (composing || !held) return;
  const { target: next, frames: list, none, frame } = held;
  held = null;
  target = next;
  frames = list;
  trail = trail.filter((step) => frames.some((other) => other.nodeId === step.id));
  if (none) showEmpty();
  renderToolbar();
  if ((target?.fileId ?? null) !== commentFile) void loadComments(target?.fileId ?? null);
  if (commenting) void loadNames();
  if (frame) takeFrame(frame); else syncComments();
}

function connect() {
  setup.hidden = true;
  document.body.dataset.view = 'preview';
  toolbar.hidden = false;
  if (!html) showMessage(messages.waiting);
  events = new EventSource(`${bridge}/events?c=${viewerId}&visible=${isVisible() ? 1 : 0}&here=${isHere() ? 1 : 0}`);
  // Connecting while an update restarts the helper: this is the new one.
  let updated = Date.now() < updatingUntil;
  events.addEventListener('state', (event) => {
    if (updated) { updated = false; updatingUntil = 0; quietUpdate = false; }
    let state;
    const wasPaused = paused && autoPaused;
    const data = holdFrame(JSON.parse(event.data));
    ({ state, paused, mode, usage, notice, frames = [], target = null, update = null, autoPaused = false, follows = false } = data);
    if (wasPaused && !paused) resumedAt = Date.now();
    // The frame on screen, renamed in Paper: the tab follows.
    if (shown && target && target.fileId === shown.fileId && target.nodeId === shown.nodeId) shown = { ...target };
    // The helper is about to restart into a new version (this tab was just
    // opened or reloaded): wait for it quietly instead of showing the setup page.
    if (update?.installing) { updatingUntil = Date.now() + 60_000; quietUpdate = true; }
    // The download didn't work: offer the update again.
    if (update?.failed) updatingUntil = 0;
    // Keep the last good frame on screen whenever there is one.
    if (state === 'select') showEmpty();
    else if (state !== 'ready' && !html) showMessage(notice ?? messages[state] ?? messages.waiting);
    renderToolbar();
    renderTitle();
    receiveAutopilot(data.autopilot);
    receiveAgents(data.agents);
    receiveSettings(data.settings);
    // Back only goes to frames that are still selected.
    trail = trail.filter((step) => frames.some((other) => other.nodeId === step.id));
    if ((target?.fileId ?? null) !== commentFile) void loadComments(target?.fileId ?? null);
    if (commenting) void loadNames();
  });
  events.addEventListener('comments', (event) => receiveComments(JSON.parse(event.data)));
  events.addEventListener('links', (event) => receiveLinks(JSON.parse(event.data)));
  events.addEventListener('autopilot', (event) => receiveAutopilot(JSON.parse(event.data)));
  events.addEventListener('agents', (event) => receiveAgents(JSON.parse(event.data)));
  events.addEventListener('settings', (event) => receiveSettings(JSON.parse(event.data)));
  events.addEventListener('frame', (event) => {
    const data = JSON.parse(event.data);
    if (held) held.frame = data; else takeFrame(data);
  });
  events.addEventListener('ping', () => touchPhone());
  events.addEventListener('error', () => {
    // The helper stopped (terminal closed). Show the setup page until it's back.
    closeEvents();
    check();
  });
}

function showEmpty() {
  fitHint.hidden = true;
  stopLoading();
  frame.hidden = true;
  frame.removeAttribute('srcdoc');
  rules = undefined;
  html = undefined;
  etag = undefined;
  status.hidden = true;
  empty.hidden = false;
  document.body.dataset.view = 'empty';
  shown = null;
  renderTitle();
}

function hideEmpty() {
  if (empty.hidden) return;
  empty.hidden = true;
  document.body.dataset.view = 'preview';
}

function showMessage(message) {
  hideEmpty();
  status.textContent = message;
  status.hidden = false;
}

function renderTitle() {
  const title = tabTitle(shown);
  if (document.title !== title) document.title = title;
}

function activityText() {
  if (paused && autoPaused) return 'Paused after 5 minutes without activity · Click anywhere to resume';
  if (paused) return 'Paused · Preview held';
  if (notice) return notice;
  return mode === 'live' ? 'Live · Follows Paper' : 'Saver · Updates after edits';
}

function renderToolbar() {
  toggle.setAttribute('aria-label', paused ? 'Resume updates' : 'Pause updates');
  toolbar.dataset.paused = String(paused);
  toolbar.dataset.mode = mode;
  toggle.disabled = controlling;
  activity.textContent = activityText();
  for (const option of document.querySelectorAll('.menu-option')) option.setAttribute('aria-checked', String(option.dataset.mode === mode));
  // No running count: it's only this mirror's share and reads like a warning.
  // A gentle heads-up near the free plan's weekly limit (about 100 calls) is
  // enough. Hitting the limit shows Paper's own message instead.
  renderFrames();
  renderUpdate();
  $('#menu-usage').textContent = mode === 'saver' && usage?.week >= 80 ? 'You may be close to Paper’s free weekly limit.' : '';
}

async function toggleUpdates() {
  if (controlling || !events) return;
  // Coming back resumes it, so it may have while you went for the play button.
  if (!paused && Date.now() - resumedAt < 1500) { resumedAt = 0; return; }
  await control(paused ? 'resume' : 'pause');
}

async function control(action) {
  controlling = true;
  renderToolbar();
  try {
    const response = await fetch(bridge + '/control/' + action, { method: 'POST', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Control unavailable');
    ({ paused } = await response.json());
  } catch {
    activity.textContent = 'Couldn’t change updates. Try again.';
  } finally {
    controlling = false;
    renderToolbar();
  }
}

// Best effort: the helper's state events show the outcome.
function post(action, params = {}) {
  if (!events) return;
  const query = new URLSearchParams(params).toString();
  fetch(`${bridge}/control/${action}${query ? '?' + query : ''}`, { method: 'POST', signal: AbortSignal.timeout(5000) }).catch(() => {});
}

// ---------- Tips: each shows by its own button ----------

// A tip is placed (see popover.js) while it shows, and a little longer, so
// it shrinks back into its button where it is.
function bindTip(hint, tip, button) {
  let stop;
  let timer;
  const start = () => { clearTimeout(timer); stop ??= place(tip, button); };
  const end = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (hint.matches(':hover, :focus-within') || hint.classList.contains('open')) return;
      stop?.();
      stop = undefined;
    }, 200);
  };
  for (const type of ['pointerenter', 'focusin']) hint.addEventListener(type, start);
  for (const type of ['pointerleave', 'focusout']) hint.addEventListener(type, end);
  return { start, end };
}

// ---------- Options menu (opened from the mode button) ----------

const menu = $('#mirror-menu');
const menuButton = $('#menu-button');
const menuPopover = createPopover(menu, menuButton, { align: 'end' });
const widthMenu = $('#width-menu');
const widthButton = $('#width-button');
const widthPopover = createPopover(widthMenu, widthButton);
function setMenu(open, focus = false) {
  if (open) { setFrameMenu(false); agentsPopover.hide(); settingsPopover.hide(); widthPopover.hide(); menuPopover.show(); } else menuPopover.hide();
  if (open && focus) menu.querySelector('[aria-checked="true"]')?.focus();
}
menuButton.addEventListener('click', (event) => setMenu(!menuPopover.open, event.detail === 0));
menu.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const items = [...menu.querySelectorAll('button')];
  const index = items.indexOf(document.activeElement);
  items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
});
for (const option of document.querySelectorAll('.menu-option')) {
  option.addEventListener('click', () => {
    mode = option.dataset.mode;
    renderToolbar();
    post('mode', { m: mode });
  });
}

// ---------- Fit hint (the frame won't adapt to screen sizes) ----------

// The renderer marks what keeps a frame from adapting on its root:
// data-mirror-fit="fixed" (a fixed layout) or "pinned" (layers at fixed positions).
const fitHint = $('.fit-hint');
const fitTip = $('#fit-tip');
function frameFit(source) {
  const root = /<div class="frame-layout[^"]*"[^>]*>/.exec(source ?? '')?.[0];
  const kind = root && /data-mirror-fit="(fixed|pinned)"/.exec(root)?.[1];
  if (!kind) return null;
  const width = Number(/data-mirror-width="(\d+)"/.exec(root)?.[1]);
  return { kind, width: Number.isFinite(width) ? width : null };
}
// The ⓘ at the left end explains one thing at a time, most important first
// (the ⬇ update hint takes the slot before either):
// 1. the frame doesn't adapt (the renderer marks a fixed layout or pinned
//    layers) or is wider than the window (the preview reports it)
// 2. two screens: Saver on the free plan, with the mirror on screen but not
//    focused for a while (likely a second monitor), where Saver waits until
//    you come back, or rest the pointer on it. Live follows Paper by itself. Shown until read once.
let overflowing = false;
let twoScreens = false;
const TWO_SCREENS_KEY = 'paper-mirror-two-screens-tip';
const twoScreensRead = () => { try { return Boolean(localStorage.getItem(TWO_SCREENS_KEY)); } catch { return true; } };
function infoMessage() {
  const fit = html ? frameFit(html) : null;
  // At its design width (F), a frame wider than the window scrolls on purpose.
  const overflows = overflowing && !fitted && !shownFitted;
  if (html && (overflows || fit)) {
    return (overflows
      ? 'This frame is wider than the window, so part of it is cut off or scrolls.'
      : fit.kind === 'pinned'
        ? 'Some layers sit at fixed positions, so they won’t move with the screen.'
        : 'Fixed layout, so it only shrinks to fit smaller screens.')
      + ' To adapt, use auto layout with fill width in Paper.';
  }
  if (twoScreens && mode === 'saver' && !follows && !twoScreensRead()) return 'Working on two screens? Live follows Paper instantly (best on Paper Pro).';
  return null;
}
function renderFit() {
  renderFitToggle();
  const message = updateHint.hidden ? infoMessage() : null;
  fitHint.hidden = !message;
  fitHint.dataset.topic = message?.startsWith('Working on two screens') ? 'two-screens' : 'fit';
  if (!message) { fitHint.classList.remove('open'); return; }
  fitTip.textContent = message;
  $('#fit-button').setAttribute('aria-label', message);
}
// On screen but not focused for 90 seconds: probably a second monitor.
let unfocusedSince = 0;
setInterval(() => {
  const away = Boolean(events) && document.visibilityState === 'visible' && !document.hasFocus();
  unfocusedSince = away ? unfocusedSince || Date.now() : 0;
  const next = away && Date.now() - unfocusedSince >= 90_000;
  if (next !== twoScreens) { twoScreens = next; renderFit(); }
}, 5000);
// Once the two-screens tip has been read (hover, focus or tap), don't show it again.
const markRead = () => {
  if (fitHint.dataset.topic !== 'two-screens' || fitHint.hidden) return;
  try { localStorage.setItem(TWO_SCREENS_KEY, '1'); } catch {}
};
fitHint.addEventListener('pointerleave', () => { markRead(); renderFit(); });
fitHint.addEventListener('focusout', () => { markRead(); renderFit(); });
addEventListener('resize', () => { if (!fitHint.hidden) renderFit(); });
const fitButton = $('#fit-button');
const fitTipPlace = bindTip(fitHint, fitTip, fitButton);
// Touch screens have no hover: a tap toggles the hint.
fitButton.addEventListener('click', () => { fitTipPlace.start(); fitHint.classList.toggle('open'); });
document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.fit-hint')) { fitHint.classList.remove('open'); fitTipPlace.end(); } });

// ---------- Update hint (a newer helper is available) ----------

const updateHint = $('.update-hint');
const updateButton = $('#update-button');
const updateTip = $('#update-tip');
function renderUpdate() {
  // The helper reports progress (0–1, or null when the size is unknown) while
  // it downloads; after that it restarts, and the ring stays full meanwhile.
  const progress = update?.progress;
  const updating = progress !== undefined || Date.now() < updatingUntil;
  updateHint.hidden = quietUpdate || (!update && !updating);
  updateButton.disabled = updating;
  updateHint.dataset.state = updating ? 'updating' : 'available';
  updateHint.dataset.progress = updating && progress === null ? 'unknown' : 'known';
  updateButton.style.setProperty('--progress', String(progress ?? 0));
  if (!updateHint.hidden) {
    const name = update?.version ? `Version ${update.version}` : 'A new version';
    // "Version 0.6.4: Keeps your scroll position. Click to update."
    const news = update?.note ? `${name}: ${update.note}` : `${name} is available.`;
    updateTip.textContent = update?.canInstall === false
      ? `${news} Run npx pmirror@latest to get it.`
      : `${news} Click to update.`;
    updateButton.setAttribute('aria-label', !updating ? updateTip.textContent
      : typeof progress === 'number' ? `Updating, ${Math.round(progress * 100)}% downloaded` : 'Updating');
  } else {
    updateHint.classList.remove('open');
  }
  renderFit();
}
const updateTipPlace = bindTip(updateHint, updateTip, updateButton);
updateButton.addEventListener('click', () => {
  updateTipPlace.start();
  if (!update?.canInstall) { updateHint.classList.toggle('open'); return; }
  updatingUntil = Date.now() + 60_000;
  renderUpdate();
  post('update');
});
document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.update-hint')) { updateHint.classList.remove('open'); updateTipPlace.end(); } });

// ---------- Frame picker (several frames selected in Paper) ----------

const picker = $('.frame-picker');
const frameButton = $('#frame-button');
const frameMenu = $('#frame-menu');
const frameOptions = $('#frame-options');
const CHECK = '<svg class="check-icon" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const frameLabel = (frame) => frameName(frame.name);
let frameState = null; // 'waiting' or 'working' while a prototype is on its way

function renderFrames(picked) {
  // While a prototype is on its way it stays, saying how it's going, even if
  // fewer frames are selected in Paper meanwhile (see renderFrameProgress).
  const show = frames.length > 1 || Boolean(frameState);
  picker.hidden = !show;
  if (!show) { setFrameMenu(false); return; }
  // The frame on screen (or one just picked, there in a moment), as the tab
  // names it. A screen that isn't among them, like a prototype's next one, is
  // named as it is, with none of them checked.
  const on = picked ?? target?.nodeId;
  const current = frames.find((frame) => frame.nodeId === on) ?? shown ?? target ?? frames[0];
  $('#frame-name').textContent = current ? frameLabel(current) : '';
  if (!frameState && current) frameButton.setAttribute('aria-label', `Frame: ${frameLabel(current)}. Choose another selected frame`);
  const key = JSON.stringify(frames);
  if (frameOptions.dataset.key !== key) {
    frameOptions.dataset.key = key;
    frameOptions.replaceChildren(...frames.map((frame) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'card-row frame-option';
      option.setAttribute('role', 'radio');
      option.dataset.id = frame.nodeId;
      const title = document.createElement('span');
      title.className = 'option-title';
      title.textContent = frameLabel(frame);
      option.append(title);
      option.insertAdjacentHTML('beforeend', CHECK);
      return option;
    }));
  }
  for (const option of frameOptions.children) option.setAttribute('aria-checked', String(option.dataset.id === current?.nodeId));
}

let framePopover;
function setFrameMenu(open, focus = false) {
  framePopover ??= createPopover(frameMenu, frameButton);
  if (open) { setMenu(false); settingsPopover.hide(); widthPopover.hide(); framePopover.show(); } else framePopover.hide();
  if (open && focus) frameMenu.querySelector('[aria-checked="true"]')?.focus();
}
// While it says how a prototype is going, it doesn't open: it cancels, as
// the send button would, where that's possible.
frameButton.addEventListener('click', (event) => {
  if (frameState) { if (frameButton.hasAttribute('data-cancels')) void cancelComments(); return; }
  setFrameMenu(!framePopover?.open, event.detail === 0);
});
frameMenu.addEventListener('click', (event) => {
  const option = event.target.closest('.frame-option');
  if (!option) return;
  renderFrames(option.dataset.id); // the helper says so in a moment
  setFrameMenu(false);
  trail = []; // a frame picked here starts the prototype over
  typed.clear();
  move = null;
  if (event.detail === 0) frameButton.focus(); // keyboard: keep focus on the button
  post('frame', { id: option.dataset.id });
});
frameMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const items = [...frameMenu.querySelectorAll('button')];
  const index = items.indexOf(document.activeElement);
  items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
});

// ---------- Activity (the helper pauses after 5 minutes without any) ----------

// Using the mirror counts as activity, also inside the preview: clicks, key
// presses, scrolling, and moving the pointer. After the helper paused itself, any
// of them resumes it. Coming back to this tab does too: see reportView.
let activitySent = 0;
async function noteActivity() {
  if (!events) return;
  if (autoPaused && paused) {
    if (controlling) return;
    await control('resume');
    if (!paused) resumedAt = Date.now();
    return;
  }
  if (Date.now() - activitySent < 15_000) return;
  activitySent = Date.now();
  post('activity');
}
// With another app in front, the pointer may only be crossing: see pointerCame.
function noteMove() { if (document.hasFocus()) void noteActivity(); }
for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, noteActivity, { capture: true, passive: true });
addEventListener('pointermove', noteMove, { capture: true, passive: true });

// A toolbar button clicked with the mouse lets go of focus, so Space keeps
// meaning pause and resume instead of pressing that button again. Keyboard
// users (detail 0) keep focus where they put it.
toolbar.addEventListener('click', (event) => {
  if (event.detail > 0) event.target.closest('button')?.blur();
});

toggle.addEventListener('click', toggleUpdates);
$('#refresh').addEventListener('click', () => { setMenu(false); post('refresh'); });

// ---------- Fit to window ----------

// The button's tip says what it will do, for the frame on screen: show it at its
// design width, or fit it back to the window. Next to it, in grey, the width the
// window has. No button when both look the same: for frames inside frames, which
// are always at their real size, and for a frame that gets no wider than its
// design (data-mirror-widest), in a window that has room for it.
function designWidth() {
  const root = /<div class="frame-layout[^"]*"[^>]*>/.exec(html ?? '')?.[0] ?? '';
  const width = Number(/data-mirror-width="(\d+)"/.exec(root)?.[1]) || null;
  return root.includes(' data-mirror-widest') && shownWidth() >= width ? null : width;
}
function renderFitToggle() {
  const fitToggle = $('#fit-toggle');
  const width = designWidth();
  $('#fit-hint').hidden = !width;
  fitToggle.classList.toggle('at-design', fitted);
  if (!width) return;
  const label = fitted ? 'Fit to window' : `Show at ${width} px`;
  $('#fit-label').textContent = label;
  fitToggle.setAttribute('aria-label', label); // its name: what it does, as its tip says
  $('#fit-now').textContent = fitted ? `${shownWidth()} px` : `now ${shownWidth()}`;
}
function toggleFit() {
  if (!designWidth()) return;
  fitted = !fitted;
  keepDesignWidth(frameId, fitted);
  renderFit();
  // Scroll positions differ at another scale: start the refit frame at the top.
  if (html) showFrame({ top: true });
}
$('#fit-toggle').addEventListener('click', toggleFit);
addEventListener('resize', renderFitToggle);
addEventListener('previewwidth', renderFit);

// ---------- Screen width ----------

// The preview at a phone's, a tablet's or a desktop's width, or the window's
// (web/src/preview-width.js), from the menu or by dragging its edges. A frame
// shown at its design width (F) fits again, so you see it reflow, and a
// comment being written is kept first: its box would be left behind.
function beforeWidth() {
  if (composing) saveComment();
  if (!fitted) return;
  fitted = false;
  keepDesignWidth(frameId, false);
  renderFit();
  if (html) showFrame({ top: true });
}
// Once the frame has its new layout, the outline goes back on its layer.
const afterWidth = () => requestAnimationFrame(() => requestAnimationFrame(() => syncComments()));
const widthHandles = bindWidthHandles({ onStart: beforeWidth, onEnd: afterWidth });
function setWidthMenu(open) {
  if (open) { setMenu(false); setFrameMenu(false); agentsPopover.hide(); settingsPopover.hide(); widthPopover.show(); } else widthPopover.hide();
}
widthButton.addEventListener('click', () => setWidthMenu(!widthPopover.open));
widthMenu.addEventListener('click', (event) => {
  const row = event.target.closest('[data-width]');
  if (!row) return;
  const width = Number(row.dataset.width) || null;
  if (width) beforeWidth();
  else if (composing) saveComment();
  setPreviewWidth(width);
  setWidthMenu(false);
  afterWidth();
  if (width) widthHandles.showLabel(shownWidth());
});
// On while the preview has a width of its own; a width you dragged to is none of the four.
function renderWidth() {
  const width = previewWidth();
  widthButton.setAttribute('aria-pressed', String(Boolean(width)));
  for (const row of widthMenu.querySelectorAll('[data-width]')) row.setAttribute('aria-checked', String((Number(row.dataset.width) || null) === width));
}
addEventListener('previewwidth', renderWidth);
startPreviewWidth();
renderFitToggle();
addEventListener('keydown', (event) => {
  // ⌘Z (Ctrl+Z) undoes the agent's last change, unless you're typing.
  if (undoKey(event)) {
    if (!event.target.closest('input:not([readonly]),textarea:not([readonly]),select,[contenteditable=true]')) { event.preventDefault(); void undoChange(); }
    return;
  }
  // ⇧S sends the drafts to the agent.
  if (event.shiftKey && event.code === 'KeyS' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey
    && !event.target.closest('input,textarea,select,[contenteditable=true]')) { event.preventDefault(); void sendComments(); return; }
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
    || event.target.closest('input,textarea,select,dialog,[contenteditable=true]')) return;
  // A button you just clicked keeps focus: Space is its own, letters aren't.
  if (event.code === 'Space' && event.target.closest('button')) return;
  if (event.code === 'Space') { event.preventDefault(); void toggleUpdates(); }
  else if (event.code === 'KeyR') { event.preventDefault(); post('refresh'); }
  else if (event.code === 'KeyF') { event.preventDefault(); toggleFit(); }
  else if (event.code === 'KeyC') { event.preventDefault(); setCommenting(!commenting); }
  // ↑ outlines the layer the one you point at is in, ↓ goes back.
  else if ((event.code === 'ArrowUp' || event.code === 'ArrowDown') && commenting && !event.target.closest('.mirror-menu,[role=menu],[role=listbox]')) {
    event.preventDefault();
    frame.contentWindow?.postMessage({ mirrorClimb: event.code === 'ArrowUp' ? 1 : -1 }, '*');
  }
  // Esc or V (Paper's and Figma's move tool) leaves comment mode.
  else if ((event.code === 'Escape' || event.code === 'KeyV') && commenting) { event.preventDefault(); setCommenting(false); }
});

// ---------- Comments ----------

// Press C (or use the options menu) to comment: click a layer in the preview
// and write. Each comment keeps the Paper layer it's on (and where on it you
// clicked), the frame, and that layer's HTML, for the agent that picks it up.
// Drafts until sent.
//
// A pin and its comment are one thing: clicking a pin morphs it open into
// the box, and closing morphs the box back into the pin (UI SDK has no morph,
// so that's a Web Animation). A new comment grows out of the point you clicked
// and shrinks back into it (UI SDK's animateIn and animateOut). UI SDK's bindLayer
// dismisses the box: Escape cancels, a click elsewhere or into the preview
// keeps what was written.
let commenting = false;
let comments = []; // { id, frame, frameName, node, at: [x, y] share of the layer, spot: [x, y] share of the frame, n, text, state, html, label, createdAt, sentAt }
// Comments whose layer was deleted in Paper, per preview: their pins stay on
// the frame, where they were clicked.
const goneIn = new WeakMap();
const goneIds = (data) => new Set(data.filter((id) => typeof id === 'string').slice(0, 500));
let commentFile = null; // the Paper file they belong to; the helper keeps them per file

// The helper keeps the comments (per Paper file, until resolved), so they
// survive reloads and the agent can pick them up.
async function loadComments(fileId) {
  commentFile = fileId;
  comments = [];
  void loadLinks(fileId);
  if (composing) closeComposer();
  syncComments();
  if (!fileId) return;
  try {
    const response = await fetch(`${bridge}/comments?file=${encodeURIComponent(fileId)}`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok || commentFile !== fileId) return;
    comments = (await response.json()).comments ?? [];
    syncComments();
  } catch { /* The helper is restarting; the next state event loads them. */ }
}
// One comment at a time, so two tabs never overwrite each other; the helper
// sends every tab the file's new list.
const commentsUrl = (fileId, query = '') => `${bridge}/comments?file=${encodeURIComponent(fileId)}${query}`;
function persist(comment) {
  if (!commentFile) return Promise.resolve();
  return fetch(commentsUrl(commentFile), {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ comment }), signal: AbortSignal.timeout(5000),
  }).catch(() => {});
}
// read: you read a done comment and closed it, so the helper marks the changes
// before it as read (see undo-pick.js).
function forget(comment, read = false) {
  if (!commentFile) return;
  fetch(commentsUrl(commentFile, `&id=${encodeURIComponent(comment.id)}${read ? '&read=1' : ''}`), { method: 'DELETE', signal: AbortSignal.timeout(5000) }).catch(() => {});
}
// Another tab (or this one) changed them: take the helper's list, keeping the
// comment being written here as it is.
function receiveComments({ fileId, comments: list }) {
  if (fileId !== commentFile || !Array.isArray(list)) return;
  const open = composing?.comment;
  comments = list.map((comment) => (open && comment.id === open.id ? Object.assign(open, comment, { text: open.text }) : comment));
  syncComments();
}
let composing = null; // { comment | pick, pin: the pin's box in the page }
let closing = null; // the comment whose pin the box is morphing back into
const composer = $('#comment-composer');
const commentText = $('#comment-text');
const PIN = 28;
// A pin is wider from 10 up (9px either side of its number, as in render.mjs).
const ruler = document.createElement('canvas').getContext('2d');
const pinWidthOf = (n) => { ruler.font = '600 12px system-ui, sans-serif'; return Math.max(PIN, ruler.measureText('0'.repeat(String(n).length)).width + 18); };
const frameComments = () => comments.filter((comment) => comment.frame === target?.nodeId && comment.kind !== 'prototype');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let glow = null; // a pin that just took its comment in
let fading = null; // a done comment you've read, its pin still there until the box is back in it
const readUpTo = new Map(); // frame -> when the newest done comment you read was done
// Runs done as the preview paints its pins: when a pin takes over from a morph,
// the two must not overlap (glass on glass is darker) or leave a gap.
let pinsSeq = 0;
let pinsDrawn = null; // { seq, done }
function handOver(done) {
  const waiting = pinsDrawn = { seq: pinsSeq + 1, done: () => { if (pinsDrawn === waiting) pinsDrawn = null; clearTimeout(timer); done(); } };
  const timer = setTimeout(() => waiting.done(), 100);
  syncComments();
}
function followed() {
  if (!composing) return null;
  const { node, at, spot } = composing.comment ?? pointOn(composing.pick);
  return { id: composing.follows, node, at, spot };
}
function syncComments(view = frame) {
  const found = detected.get(viewFrames.get(view) ?? here()) ?? null;
  const fieldList = (detectOnly ? [] : fieldsHere()).map((field) => ({ layer: field.layer, input: field.input, value: typed.get(field.layer) ?? '' }));
  for (const field of found?.fields ?? []) if (!fieldList.some((other) => other.layer === field.layer)) fieldList.push({ ...field, value: typed.get(field.layer) ?? '' });
  // The box stands in for its pin while open, except a card beside its pin.
  const hidden = composing?.card ? composing.splitting ?? closing : composing?.comment?.id ?? closing;
  const shown = fading && fading.frame === target?.nodeId ? [...frameComments(), fading] : frameComments();
  view.contentWindow?.postMessage({ mirrorComments: {
    on: commenting,
    seq: ++pinsSeq,
    pins: shown.map(({ id, node, at, spot, n, state }) => ({ id, node, at, spot, n, state, active: id === hidden, glow: id === glow })),
    // The point an open box is on: the preview says where it is as the frame
    // scrolls or the window changes (followPoint).
    follow: followed(),
    names: commenting && layerNames?.frame === target?.nodeId ? layerNames.names : null,
    // An open comment about several layers outlines them all, while you
    // write it and when you open its pin, in comment mode or not.
    chosen: composing?.layers?.length ? [composing.pick?.node ?? composing.comment?.node, ...composing.layers.map((other) => other.node)] : [],
    // The prototype's layers you can click on this frame, while not commenting.
    links: commenting ? [] : [...new Set([...(detectOnly ? [] : linksHere()).map((link) => link.layer), ...(found?.buttons ?? [])])],
    // Its fields to type in, with what you've typed (as designed while commenting).
    fields: fieldList,
  } }, '*');
  glow = null;
  $('#comment-label').textContent = commenting ? 'Stop commenting' : 'Add comments';
  $('#comment-toggle').setAttribute('aria-pressed', String(commenting));
  makePrototypeButton.setAttribute('aria-disabled', String(prototypeOut()));
  renderSend();
}

// ---------- Prototype (several frames selected in Paper) ----------

// The frame menu asks the agent to link the selected frames: which layer opens
// which frame. The request goes out at once, like sent comments, and the Send
// button follows it. Once linked, clicking those layers (out of comment mode)
// shows the frame they lead to, always as Paper has it now; back links go to
// the frame you came from. The helper keeps the links, never the frames.
let links = []; // the file's: { screen, layer, to: a frame's id, or 'back', as } or { screen, layer, input }
// The fields and buttons found in a frame work without a prototype (typing,
// the eye, hover and press). ?detect=only in the address leaves out the
// prototype's own, to see just what was found.
const detectOnly = new URLSearchParams(location.search).get('detect') === 'only';
const detected = new Map(); // frame id → { buttons: [layer], fields: [{ layer, input: 'text', 'password' or 'textarea', text: the layer typed into, when not the first words }] }
const viewFrames = new WeakMap(); // preview → the frame it shows
function onDetected(view, found) {
  const id = viewFrames.get(view);
  if (!id || !found || typeof found !== 'object') return;
  const ok = (layer) => typeof layer === 'string' && /^[\w:-]{1,80}$/.test(layer);
  detected.set(id, {
    buttons: (Array.isArray(found.buttons) ? found.buttons : []).filter(ok),
    fields: (Array.isArray(found.fields) ? found.fields : []).filter((field) => ok(field?.layer)).map((field) => ({ layer: field.layer, input: ['password', 'textarea'].includes(field.input) ? field.input : 'text', ...(ok(field.text) ? { text: field.text } : {}) })),
  });
  syncComments(view);
}
let trail = []; // the frames you came from by clicking through: { id }
const typed = new Map(); // what you've typed in the fields, by layer
async function loadLinks(fileId) {
  links = [];
  if (!fileId) return;
  try {
    const response = await fetch(`${bridge}/links?file=${encodeURIComponent(fileId)}`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok || commentFile !== fileId) return;
    links = (await response.json()).links ?? [];
    syncComments();
  } catch { /* The helper is restarting; the links come with the next change. */ }
}
function receiveLinks({ fileId, links: list }) {
  if (fileId !== commentFile || !Array.isArray(list)) return;
  links = list;
  syncComments();
}
// The links on the frame on screen that lead somewhere now: to another of
// the selected frames, or back to the one you came from.
// The screen on show: right after a sheet closes, the one that was under it.
const here = () => returnTo?.id ?? target?.nodeId;
const linksHere = () => links.filter((link) => link.to && link.screen === here()
  && (link.to === 'back' ? trail.length > 0 || Boolean(overlay) : link.to !== here() && frames.some((other) => other.nodeId === link.to)));
const fieldsHere = () => links.filter((link) => link.input && link.screen === here());
// rect: the layer clicked, in the preview, for a menu to open beside it.
function followLink(layer, rect) {
  const link = !commenting && linksHere().find((other) => other.layer === layer);
  if (!link) return;
  if (link.to === 'back') {
    if (overlay) { closeOverlay(); return; }
    const last = trail.pop();
    if (last) go(last.id, {});
    return;
  }
  const { as } = link;
  const base = overlay ? overlay.base : here();
  if (OVER.has(as)) {
    const anchor = Array.isArray(rect) && rect.length === 4 && rect.every(Number.isFinite) ? rect : null;
    go(link.to, { as, anchor, from: base, scrolled: overlay ? overlay.scrolled : scrolled });
    return;
  }
  trail.push({ id: base });
  go(link.to, {});
}
function go(to, how) {
  move = { to, at: Date.now(), shownUnder: shown, ...how };
  renderFrames(to); // the helper says so in a moment
  post('frame', { id: to });
}
// Every screen comes in at once, as on a real site: no slides or fades. The
// screen it leaves goes, with anything open over it.
function moveTo(old) {
  old.remove();
  if (!overlay) return;
  overlay.under.remove();
  overlay.dim.remove();
  overlay = null;
}
// A sheet, modal or menu shows over the screen, which stays under it, dimmed
// (not for a menu), as it was. One over another takes its place.
function cover(old, view, next) {
  view.classList.add('over');
  if (overlay) {
    old.remove();
    Object.assign(overlay, { as: next.as, anchor: next.anchor });
    overlay.dim.classList.toggle('clear', next.as === 'menu');
  } else {
    old.id = 'design-under';
    old.inert = true;
    const dim = document.createElement('div');
    dim.className = 'screen-dim';
    dim.classList.toggle('clear', next.as === 'menu');
    old.after(dim);
    overlay = { under: old, dim, as: next.as, anchor: next.anchor, base: next.from, scrolled: next.scrolled, shownUnder: next.shownUnder };
  }
}
// Clicking outside it, or a back link, closes it, back to the screen under it.
function closeOverlay() {
  if (!overlay) return;
  const { under, dim, base, scrolled: was, shownUnder } = overlay;
  overlay = null;
  // The tab names the screen that shows now, as the frame menu does, also if
  // the helper never sends it.
  const listed = frames.find((other) => other.nodeId === base);
  shown = listed ? { ...shownUnder, ...listed } : shownUnder ?? null;
  renderTitle();
  stopLoading();
  frame.remove();
  dim.remove();
  under.id = 'design';
  under.inert = false;
  frame = under;
  returnTo = { id: base, scrolled: was };
  scrolled = was;
  renderFrames(base);
  post('frame', { id: base });
  syncComments();
}
// Another frame came instead: the screen under it goes too, and the next
// preview is a screen again.
function dropOverlay() {
  if (!overlay) return;
  overlay.under.remove();
  overlay.dim.remove();
  overlay = null;
  rules = undefined;
}
const makePrototypeButton = $('#make-prototype');
const prototypeOut = () => comments.some((comment) => comment.kind === 'prototype' && comment.state === 'sent');
async function makePrototype() {
  const fileId = commentFile;
  if (!fileId || sending || prototypeOut()) return;
  setFrameMenu(false);
  // Nobody to make it yet: show who could, and how to connect them.
  if (sendTarget() === 'none') { setAgentsMenu(true); return; }
  sending = askingPrototype = true;
  renderSend();
  try {
    const response = await fetch(`${bridge}/prototype?file=${encodeURIComponent(fileId)}`, { method: 'POST', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Prototype failed');
    const result = await response.json();
    // An agent may have picked it up already: the helper said so meanwhile.
    const pickedUp = new Map(comments.map((comment) => [comment.id, comment.deliveredAt]));
    if (commentFile === fileId) comments = (result.comments ?? comments).map((comment) => ({ ...comment, deliveredAt: comment.deliveredAt ?? pickedUp.get(comment.id) ?? null }));
  } catch {
    activity.textContent = 'Couldn’t ask for the prototype. Try again.';
  } finally {
    sending = askingPrototype = false;
    syncComments();
  }
}
makePrototypeButton.addEventListener('click', () => void makePrototype());

// ---------- Send to agent (the button, or ⇧S) ----------

// Hands every draft in the file to the agent at once; their pins turn grey.
// Then the button says whether an agent has them yet, until it has resolved them.
const FLUID = 'cubic-bezier(0.32, 0.72, 0, 1)';
const sendButton = $('#send-comments');
// How it's going once sent: the send button says so for comments, and the
// frame picker for a prototype (see renderFrameProgress).
const progressWords = (stage) => (stage === 'waiting' ? 'Waiting for agent' : 'Iterating');
const progressLabel = (stage, cancels) => (stage === 'waiting' ? 'Waiting for your agent. Cancel to take the comments back'
  : cancels ? `${autopilot.name ?? 'Your agent'} is iterating. Cancel to stop it and get the comments back as drafts`
  : 'Your agent is iterating on the comments');
// The frame picker's copy of the send button's working mark and words.
const frameWorking = sendButton.querySelector('.working-icon').cloneNode(true);
const frameWords = sendButton.querySelector('.send-words').cloneNode(true);
const frameProgress = frameWords.querySelector('#send-label');
frameProgress.removeAttribute('id');
frameProgress.className = 'progress-label';
frameButton.prepend(frameWorking, frameWords);
// Asking the helper for a prototype, or to cancel: neither is sending comments.
let askingPrototype = false;
let cancelling = false;
let agentsInfo = null; // who can take the comments (see Agents below)
// Where Send goes: a waiting agent first, then the agent that runs in the
// background, then any connected agent (it picks them up when it next waits),
// else nobody yet.
function sendTarget() {
  const live = agentsInfo ? [...agentsInfo.agents.flatMap((agent) => agent.live), ...agentsInfo.others] : [];
  if (agentsInfo?.waiting) return 'agent';
  if (autopilot?.enabled && autopilot.available) return 'autopilot';
  if (live.length || !agentsInfo) return 'agent';
  return 'none';
}
let autopilot = null; // the helper's Autopilot status (see below)
// Send with nobody to take the comments opens the Agents menu: turn Autopilot
// on there and they go, with no second Send. It's remembered (the file's)
// while that menu is open, or while turning Autopilot on from it is under way.
// Going to another tab or window closes the menu, so it's forgotten then.
let sendOnceOn = null;
let turningOn = false;
let sending = false;
let sendState = null; // 'send' or 'working', to morph between them
function renderSend() {
  renderFrameProgress();
  // A prototype on its way is the frame picker's to show, not this button's.
  const own = comments.filter((comment) => comment.kind !== 'prototype');
  const drafts = own.filter((comment) => comment.state === 'draft').length;
  const stage = sendStage({ comments: own, sending: sending && !askingPrototype && !cancelling, agentWaiting: Boolean(agentsInfo?.waiting) });
  const working = stage === 'working' || stage === 'waiting';
  // It can be taken back while no agent has it, or stopped while Autopilot
  // works on this file's.
  const cancels = stage === 'waiting' || (stage === 'working' && Boolean(autopilot?.running) && withAutopilot(own));
  const next = drafts ? 'send' : working ? 'working' : null;
  const target = sendTarget();
  // While it's out, the words change once: when an agent picks the comments up.
  const label = working ? progressWords(stage)
    : target === 'none' ? 'Connect an agent'
    : target === 'autopilot' ? `Send ${drafts} to ${autopilot.name}`
    : drafts === 1 ? 'Send 1 to agent' : `Send ${drafts} to agent`;
  const shown = !sendButton.hidden;
  if (!next) {
    // Gone: it folds away as it is, and the toolbar closes up with it.
    if (shown && sendState) resizeSend(SEND_GONE, 180, () => { sendButton.hidden = true; });
    sendState = null;
    return;
  }
  const animates = !reduced.matches;
  const before = !animates ? null : shown ? sendSize() : SEND_GONE;
  const changes = animates && shown && sendState && sendState !== next;
  // Only the words change when an agent picks the comments up.
  const relabels = animates && shown && sendState === next && next === 'working' && $('#send-label').textContent !== label;
  const ghosts = changes ? [sendButton.querySelector(sendState === 'working' ? '.working-icon' : '.send-icon'), $('#send-label')].map((part) => ghost(part))
    : relabels ? [ghost($('#send-label'))] : [];
  const resizes = !shown || !sendState || sendState !== next || $('#send-label').textContent !== label;
  sendState = next;
  sendButton.hidden = false;
  sendButton.toggleAttribute('data-working', working);
  sendButton.toggleAttribute('data-cancels', cancels);
  sendButton.setAttribute('aria-disabled', String(working && !cancels));
  $('#send-label').textContent = label;
  sendButton.title = !working && autopilot?.error ? autopilot.error : '';
  sendButton.setAttribute('aria-label', working ? progressLabel(stage, cancels) : target === 'none' ? 'Connect an agent to send your comments to' : `Send ${drafts} comment${drafts === 1 ? '' : 's'} to your agent (Shift+S)`);
  // The pill flows to its new width, whatever changed it.
  if (before && resizes) resizeSend(before, shown ? 340 : 240);
  if (!changes && !relabels) return;
  // Its glass changes colour (CSS) as its icon and words change.
  const icon = sendButton.querySelector(working ? '.working-icon' : '.send-icon');
  swap(ghosts, relabels ? [$('#send-label')] : [icon, $('#send-label')], working ? -1 : 1);
}
// The old icon and words (their ghosts) lift away, blurring, as the new ones
// rise in: up (-1) on the way to working, down (1) on the way back.
function swap(ghosts, parts, up) {
  for (const ghostPart of ghosts) {
    ghostPart.animate([{ opacity: 1, filter: 'blur(0)', translate: '0 0' }, { opacity: 0, filter: 'blur(4px)', translate: `0 ${up * 8}px` }], { duration: 200, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => ghostPart.remove(), () => ghostPart.remove());
  }
  for (const part of parts) {
    part.animate([{ opacity: 0, filter: 'blur(4px)', translate: `0 ${-up * 8}px` }, { opacity: 1, filter: 'blur(0)', translate: '0 0' }], { duration: 300, delay: 80, easing: FLUID, fill: 'backwards' });
  }
}
// A prototype on its way: the frame picker says how it's going in place of
// the frame's name, with the send button's working mark and words, all of
// them: it flows to their width and back as the send button does. It doesn't
// open meanwhile; it cancels where the send button would. Then the name
// comes back.
function renderFrameProgress() {
  const requests = comments.filter((comment) => comment.kind === 'prototype');
  const stage = sendStage({ comments: requests, sending: askingPrototype, agentWaiting: Boolean(agentsInfo?.waiting) });
  const next = stage === 'waiting' || stage === 'working' ? stage : null;
  if (!next && !frameState) return;
  const animates = !reduced.matches && !picker.hidden;
  const before = animates ? frameSize() : null;
  const name = $('#frame-name');
  const chevron = frameButton.querySelector('.frame-chevron');
  if (!next) {
    const ghosts = animates ? [ghost(frameWorking, frameButton), ghost(frameProgress, frameButton)] : [];
    frameState = null;
    for (const attribute of ['data-working', 'data-cancels', 'aria-disabled']) frameButton.removeAttribute(attribute);
    frameButton.setAttribute('aria-haspopup', 'true');
    renderFrames(); // its name and label again (and it goes if fewer than two frames are selected now)
    if (picker.hidden) { frameMotion?.cancel(); for (const ghostPart of ghosts) ghostPart.remove(); return; }
    if (before) resizeFrame(before);
    if (ghosts.length) swap(ghosts, [name, chevron], 1);
    return;
  }
  const cancels = stage === 'waiting' || (stage === 'working' && Boolean(autopilot?.running) && withAutopilot(requests));
  const entering = !frameState;
  const relabels = !entering && frameProgress.textContent !== progressWords(next);
  const ghosts = !animates ? [] : entering ? [ghost(name, frameButton), ghost(chevron, frameButton)] : relabels ? [ghost(frameProgress, frameButton)] : [];
  frameState = next;
  frameButton.setAttribute('data-working', '');
  frameButton.toggleAttribute('data-cancels', cancels);
  frameButton.setAttribute('aria-disabled', String(!cancels));
  frameButton.setAttribute('aria-haspopup', 'false');
  frameProgress.textContent = progressWords(next);
  frameButton.setAttribute('aria-label', progressLabel(next, cancels));
  if (entering) { setFrameMenu(false); renderFrames(); }
  if (before && (entering || relabels)) resizeFrame(before);
  if (ghosts.length) swap(ghosts, entering ? [frameWorking, frameProgress] : [frameProgress], -1);
}
// The frame picker's size, and changing it from a size to its own, as the
// send button's does (resizeSend), from wherever a change under way has got to.
let frameMotion = null;
function frameSize() {
  const { width, paddingLeft, paddingRight } = getComputedStyle(frameButton);
  return { width, paddingLeft, paddingRight };
}
function resizeFrame(size) {
  frameMotion?.cancel();
  const motion = frameMotion = frameButton.animate([size, frameSize()], { duration: 340, easing: FLUID });
  motion.onfinish = () => { if (frameMotion === motion) frameMotion = null; };
}
// The send button's size, and changing it: from a size to its own, or to
// nothing (then done). Picks up from wherever a change under way has got to.
// The margin takes back the toolbar's 2px gap while there's no button.
const SEND_GONE = { width: '0px', paddingLeft: '0px', paddingRight: '0px', marginLeft: '-2px', opacity: 0 };
let sendMotion = null;
function sendSize() {
  const { width, paddingLeft, paddingRight, marginLeft, opacity } = getComputedStyle(sendButton);
  return { width, paddingLeft, paddingRight, marginLeft, opacity };
}
function resizeSend(size, duration, done) {
  if (reduced.matches) { done?.(); return; }
  const now = sendSize();
  sendMotion?.cancel();
  const frames = done ? [now, size] : [size, sendSize()];
  const motion = sendMotion = sendButton.animate(frames, { duration, easing: FLUID });
  motion.onfinish = () => { if (sendMotion === motion) { sendMotion = null; done?.(); } };
}
// Autopilot: the helper runs the agent you connected itself when you send,
// so no chat or terminal has to wait. Connect in the Agents popover turns it
// on, for one agent at a time.
function receiveAutopilot(status) {
  if (!status) return;
  autopilot = status;
  renderAgents();
  renderSend();
  if (!sendOnceOn || !autopilot.enabled || !autopilot.available) return;
  const fileId = sendOnceOn;
  sendOnceOn = null;
  if (fileId === commentFile) void sendComments();
}
// A copy of a part where it is now, to fade away while the real one changes.
function ghost(part, holder = sendButton) {
  const copy = part.cloneNode(true);
  copy.removeAttribute('id');
  copy.classList.add('send-ghost');
  const box = part.getBoundingClientRect();
  const button = holder.getBoundingClientRect();
  const pressed = button.height / holder.offsetHeight || 1; // it's scaled down while pressed
  Object.assign(copy.style, { left: (box.left - button.left) / pressed + 'px', top: (box.top - button.top) / pressed + 'px', width: box.width / pressed + 'px', display: 'block' });
  holder.append(copy);
  return copy;
}
async function sendComments() {
  // Nobody to take them yet: show who could, and how to connect them.
  if (sendTarget() === 'none') { sendOnceOn = commentFile; setAgentsMenu(true); return; }
  const fileId = commentFile;
  if (!fileId || sending || !comments.some((comment) => comment.state === 'draft')) return;
  if (composing) saveComment();
  sending = true;
  renderSend();
  try {
    // Any draft still on its way to the helper gets there first.
    await Promise.all(comments.filter((comment) => comment.state === 'draft').map(persist));
    const response = await fetch(`${bridge}/comments/send?file=${encodeURIComponent(fileId)}`, { method: 'POST', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Send failed');
    const result = await response.json();
    // An agent may have picked them up already: the helper said so meanwhile.
    const pickedUp = new Map(comments.map((comment) => [comment.id, comment.deliveredAt]));
    if (commentFile === fileId) comments = (result.comments ?? comments).map((comment) => ({ ...comment, deliveredAt: comment.deliveredAt ?? pickedUp.get(comment.id) ?? null }));
  } catch {
    activity.textContent = 'Couldn’t send the comments. Try again.';
  } finally {
    sending = false;
    syncComments();
  }
}
// Cancel: the sent comments come back as drafts, and Autopilot stops.
async function cancelComments() {
  const fileId = commentFile;
  if (!fileId || sending) return;
  sending = cancelling = true;
  try {
    const response = await fetch(`${bridge}/comments/cancel?file=${encodeURIComponent(fileId)}`, { method: 'POST', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Cancel failed');
    const result = await response.json();
    if (commentFile === fileId) comments = result.comments ?? comments;
  } catch {
    activity.textContent = 'Couldn’t cancel. Try again.';
  } finally {
    sending = cancelling = false;
    syncComments();
  }
}
sendButton.addEventListener('click', () => void (sendButton.hasAttribute('data-cancels') ? cancelComments() : sendComments()));
// ⌘Z (Ctrl+Z): undoes the agent's last change on this frame: the done comment
// that's open, else the newest done pin (see undo-pick.js). The mirror never changes the design
// itself: the comment goes back to the agent at once, by itself, with the
// agent's note on what it changed, and the agent puts that back.
const undoKey = (event) => !event.repeat && !event.shiftKey && !event.altKey && event.key?.toLowerCase() === 'z' && (/Mac|iP/.test(navigator.platform) ? event.metaKey : event.ctrlKey);
async function undoChange() {
  // An undone change that's open isn't undone again: ⌘Z goes on to the one before.
  const open = composing?.done && !composing.comment.undo ? composing.comment : null;
  const comment = open ?? changeToUndo(frameComments(), readUpTo.get(target?.nodeId));
  const fileId = commentFile;
  if (!fileId || !comment || sending) return;
  if (sendTarget() === 'none') { setAgentsMenu(true); return; }
  const before = { ...comment };
  // It's a sent comment again: an open box goes back into its pin, which stays.
  Object.assign(comment, { state: 'sent', sentAt: Date.now(), deliveredAt: null, resolvedAt: null });
  if (open) { composing.done = false; closeComposer(true); } else glow = comment.id;
  sending = true;
  syncComments();
  try {
    const response = await fetch(`${bridge}/comments/undo?file=${encodeURIComponent(fileId)}&id=${encodeURIComponent(comment.id)}`, { method: 'POST', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Undo failed');
    const result = await response.json();
    const pickedUp = new Map(comments.map((other) => [other.id, other.deliveredAt]));
    if (commentFile === fileId) comments = (result.comments ?? comments).map((other) => ({ ...other, deliveredAt: other.deliveredAt ?? pickedUp.get(other.id) ?? null }));
  } catch {
    Object.assign(comment, before);
    activity.textContent = 'Couldn’t undo. Try again.';
  } finally {
    sending = false;
    syncComments();
  }
}

function setCommenting(on) {
  commenting = on;
  if (!on) closeComposer();
  else void loadNames();
  syncComments();
}

// The outline says which Paper layer you point at, by its name. The names
// cost a Paper call, so they're asked for once you comment on a frame, and
// again (at most every 30 seconds) when you point at a layer added since.
let layerNames = null; // { frame, names: { id: name } }
let namesAsked = { frame: null, at: 0 };
async function loadNames(again = false) {
  const frameId = target?.nodeId;
  if (!commenting || !frameId || (!again && layerNames?.frame === frameId)) return;
  if (namesAsked.frame === frameId && Date.now() - namesAsked.at < (again ? 30_000 : 2000)) return;
  namesAsked = { frame: frameId, at: Date.now() };
  try {
    const response = await fetch(`${bridge}/layer-names?frame=${encodeURIComponent(frameId)}${again ? '&again=1' : ''}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) return;
    const { names } = await response.json();
    if (names && target?.nodeId === frameId) { layerNames = { frame: frameId, names }; syncComments(); }
  } catch { /* the outline goes without names */ }
}

// The box's pointed corner sits exactly on the point you clicked (the same
// corner the pin marks it with), and stays there as it grows with your text.
// Usually that's the bottom left; near the right edge the box is on the point's
// left, and near the top below it (flip, from the preview). Where the window
// has less room on its side than it wants, its words scroll (box-room.js).
function placeComposer() {
  if (!composing || composing.card) return;
  const { pin, flip: [fx, fy] } = composing;
  const x = fx ? pin.left + pin.width : pin.left;
  const y = fy ? pin.top : pin.top + pin.height;
  const most = wordsRoom({ point: y, below: fy, back: scrolled[1], windowHeight: innerHeight, boxHeight: boxOf(composer).height, wordsHeight: boxOf(commentText).height });
  if (commentText.style.maxHeight !== most + 'px') commentText.style.maxHeight = most + 'px';
  const { width, height } = boxOf(composer);
  const left = fx ? Math.max(12, x - width) : Math.max(0, Math.min(innerWidth - 12 - width, x));
  const top = fy ? Math.min(innerHeight - 12 - height, y) : Math.max(12, y - height);
  Object.assign(composer.style, fy ? { left: left + 'px', top: top + 'px', bottom: 'auto' } : { left: left + 'px', top: 'auto', bottom: innerHeight - top - height + 'px' });
  // Where it grows from: that point.
  composer.style.setProperty('--origin', `${x - left}px ${y - top}px`);
}
// Scrolled down, a box that opens upward near the window's top has no room
// there: the frame scrolls back just enough (never past its own top), and the
// pin with it, so the box still opens on its spot, touching its pin. Also as
// the box grows while you type.
function makeRoom() {
  if (!composing || composing.card || composing.flip[1]) return;
  const { pin } = composing;
  const by = Math.min(Math.ceil(12 + boxOf(composer).height - (pin.top + pin.height)), Math.floor(scrolled[1]));
  if (!(by > 0)) return;
  frame.contentWindow?.postMessage({ mirrorScrollBy: -by }, '*');
  scrolled = [scrolled[0], scrolled[1] - by];
  pin.top += by;
}
// Its layout box, exact, whatever scale or slide is running.
function boxOf(el) {
  const { left, top, width, height } = getComputedStyle(el);
  return { left: parseFloat(left), top: parseFloat(top), width: parseFloat(width), height: parseFloat(height) };
}
new ResizeObserver(() => { makeRoom(); placeComposer(); }).observe(composer);
// A box above its point hangs from the window's bottom, so a taller or shorter
// window would move it off its point: placed again at once.
addEventListener('resize', () => placeComposer());
// As the frame scrolls, or moves in a window that changed, the box goes along
// with its point, by as much, so it stays as it was placed (also out of the
// window, with its point). x, y: the point in the preview.
function followPoint([x, y]) {
  const { pin, flip: [fx, fy] } = composing;
  const to = inPage([fx ? x - pin.width : x, fy ? y : y - pin.height, pin.width, pin.height]);
  const [dx, dy] = [to.left - pin.left, to.top - pin.top];
  if (Math.abs(dx) + Math.abs(dy) < 0.1) return;
  Object.assign(pin, to);
  const box = composer.style;
  box.left = parseFloat(box.left) + dx + 'px';
  if (box.top === 'auto') box.bottom = parseFloat(box.bottom) - dy + 'px';
  else box.top = parseFloat(box.top) + dy + 'px';
}

// The morph resizes only the glass surface behind the content, from the pin's
// box (relative to the comment box) to the whole box; the content fades in on
// top once there's room. Nothing is laid out again while it runs.
const surface = composer.querySelector('.composer-surface');
const content = () => [...composer.children].filter((part) => part !== surface);
const label = surface.querySelector('.composer-pin-label');
// A pin's box relative to the comment box, which the surface is placed in.
const within = (pin, box) => ({ left: pin.left - box.left, top: pin.top - box.top, width: pin.width, height: pin.height });
const whole = (box) => ({ left: 0, top: 0, width: box.width, height: box.height });
// What the pin shows while the box stands in for it: its number, or a done
// pin's check.
const doneCheck = $('#comment-note svg');
function pinLabel(comment) {
  if (comment?.state === 'resolved') label.replaceChildren(Object.assign(doneCheck.cloneNode(true), { style: 'display:block' }));
  else label.textContent = comment?.n ?? '';
}
// How green a done pin's glass still is (1: the pin, 0: the box).
const tint = (pinness) => composer.style.setProperty('--done-pin', pinness.toFixed(3));
let morph = null; // the morph's Web Animation, or a stop function from UI SDK
let layer = null;
const stopMotion = () => {
  if (typeof morph === 'function') morph();
  composer.removeAttribute('data-fades');
  morph = null;
};
let openedAt = 0;
let opened = 0; // boxes opened, so the preview's word on where a point is goes to the right one
// A done comment (an agent resolved it) opens the same way, read-only: your
// words, and the agent's line on what it changed. Its green pin turns into the
// usual dark glass as it grows. Closing it means you've read it: it goes back
// into its pin, and the pin goes.
function openComposer(pin, state) {
  openedAt = Date.now();
  stopMotion();
  for (const animation of composer.getAnimations()) animation.cancel(); // a card still sliding
  closing = null;
  if (fading) { fading = null; syncComments(); } // a read one still going: gone
  // layers: the others it's about, besides its own (Shift-click adds them).
  composing = { flip: [false, false], ...state, pin, layers: (state.comment?.layers ?? []).map((other) => ({ ...other })), follows: ++opened };
  const { done } = composing;
  composer.toggleAttribute('data-preview', Boolean(done));
  composer.toggleAttribute('data-done', Boolean(done));
  $('#comment-note').hidden = !done;
  if (done) $('#comment-note-text').textContent = state.comment.note || 'Done';
  // A done one says what happened in the agent's note instead.
  const gone = Boolean(state.comment && !done && goneIn.get(frame)?.has(state.comment.id));
  composer.toggleAttribute('data-gone', gone);
  $('#comment-gone').hidden = !gone;
  // One the agent couldn't do says why, until you edit or send it.
  const reason = !done && state.comment?.state === 'draft' ? state.comment.reason ?? '' : '';
  composer.toggleAttribute('data-reason', Boolean(reason));
  $('#comment-reason').hidden = !reason;
  $('#comment-reason').textContent = reason;
  commentText.readOnly = Boolean(done);
  commentText.value = state.comment?.text ?? '';
  $('#comment-delete').hidden = !state.comment || Boolean(done);
  composer.hidden = false;
  composer.style.cssText = '';
  commentText.style.maxHeight = '';
  composer.style.setProperty('--corners', corners(16, composing.flip).map((r) => r + 'px').join(' '));
  bindComposer();
  makeRoom();
  placeComposer();
  if (state.comment && !reduced.matches) {
    pinLabel(state.comment);
    const box = boxOf(composer);
    morph = fleshMorph(surface, {
      pin: within(pin, box), card: whole(box), direction: 'out', kind: 'grow', flip: composing.flip, label, parts: content(), duration: 200,
      onPinness: done ? tint : undefined,
      onDone: () => stopMotion(),
    });
  } else {
    composer.toggleAttribute('data-fades', true);
    morph = animateIn(composer);
  }
  commentText.focus();
  syncComments();
}
// Escape closes the box; a click outside saves and closes it.
function bindComposer() {
  layer ??= bindLayer(composer, {
    topLayer: true,
    closeOnBlur: true,
    onDismiss: (reason) => {
      if (reason === 'escape-key') {
        // Opened from its pin with the keyboard: the pin has focus again,
        // once it's back (the preview waits for it).
        const back = composing?.back ? composing.comment.id : null;
        closeComposer();
        if (back) { frame.focus(); frame.contentWindow?.postMessage({ mirrorFocus: back }, '*'); }
      } else {
        if (holdsComment()) deadClick = Date.now();
        clickedAway = true;
        saveComment();
        clickedAway = false;
      }
    },
  });
}
// Back into its pin (or, for a comment that was dropped, away at that spot).
// A done comment you've now read goes back into its pin too, which then goes.
function closeComposer(kept = Boolean(composing?.comment)) {
  if (!composing) return;
  const { pin, comment, saved, card, flip, done: read } = composing;
  if (read) {
    comments = comments.filter((other) => other !== comment);
    forget(comment, true);
    // An undone one marks nothing: ⌘Z still goes on to the change before it.
    if (!comment.undo) readUpTo.set(comment.frame, Math.max(readUpTo.get(comment.frame) ?? 0, comment.resolvedAt ?? 0));
  }
  // A kept comment morphs into its pin (a new one into the pin it just got),
  // which shows again once the morph lands; a dropped one shrinks back into
  // the point it came from.
  const id = comment?.id ?? saved;
  const morphs = (kept || read) && Boolean(id) && !reduced.matches;
  // Its pin stays on screen until the box is back in it.
  fading = read && morphs ? comment : null;
  // While a box morphs into its pin, the pin stays hidden; the box shows its
  // number instead.
  closing = morphs ? id : null;
  composing = null;
  // The frame Paper has now, unless another box opens first: a click on
  // another pin closes this one before it opens, so that waits for the click.
  clearTimeout(releasing);
  releasing = setTimeout(releaseFrame, clickedAway ? DEAD_CLICK : 0);
  // Keys go back to the mirror (V, C, Esc) while the box is still leaving.
  if (composer.contains(document.activeElement)) document.activeElement.blur();
  const from = morph?.pinness ?? 0; // closed while still opening: back from there
  const now = morph?.now ?? null; // or while its pin was still coming out
  if (morphs) stopMotion();
  else if (typeof morph === 'function') morph();
  const box = boxOf(composer);
  const done = () => {
    stopMotion();
    layer?.();
    layer = null;
    composer.hidden = true;
    closing = null;
    syncComments();
  };
  if (morphs) {
    // Into its pin (a card beside its pin merges into it), with the pin's
    // number arriving on the way. Once it has settled it looks exactly like
    // the pin, so the real pin takes over, then the box goes.
    pinLabel(comment ?? comments.find((other) => other.id === id));
    morph = fleshMorph(surface, {
      pin: within(pin, box), card: whole(box), direction: 'in', kind: card ? 'merge' : 'grow', flip, label, parts: content(), duration: card ? 380 : 180, from, now,
      onPinness: read ? tint : undefined,
      onDone: () => {
        // The real pin takes over, with a soft white glow inside as it
        // receives the comment. A read one's pin, green again, then goes.
        closing = null;
        if (!read) glow = id;
        const merged = morph;
        handOver(() => {
          if (morph === merged && !composing) done();
          if (fading === comment) { fading = null; syncComments(); }
        });
      },
    });
  } else {
    composer.toggleAttribute('data-fades', true);
    morph = animateOut(composer, () => { morph = null; done(); });
  }
  syncComments();
}

// ↵ on a new comment shows it (a preview, read-only, in place of its pin)
// until the next click. That click is a dead click: it only closes the
// preview, back into the pin, and doesn't start another comment. The same goes
// for clicking away from an open pin or a comment you've written.
let deadClick = 0;
const DEAD_CLICK = 1000; // how long the click that closed a box may take
const holdsComment = () => Boolean(composing && (composing.comment || commentText.value.trim()));
// The pin comes out of the box: the box's corner end stays on the point and
// becomes the pin, and the rest draws back from it, 8px clear. Its other end
// and its bottom stay where they were, so nothing seems to move over. (With no
// room there, the card goes to the pin's left.)
function showPreview() {
  const box = boxOf(composer);
  composing.preview = true;
  composing.card = true;
  composer.toggleAttribute('data-preview', true);
  commentText.readOnly = true;
  $('#comment-delete').hidden = true;
  commentText.blur();
  stopMotion();
  const { pin, comment, flip: [fx, fy] } = composing;
  const { width, height } = boxOf(composer);
  const right = pin.left + pin.width + 8;
  const left = !fx && right + width <= innerWidth - 12 ? right : Math.max(12, pin.left - 8 - width);
  const top = Math.max(0, Math.min(innerHeight - height, fy ? pin.top : pin.top + pin.height - height));
  Object.assign(composer.style, { left: left + 'px', top: top + 'px', bottom: 'auto' });
  if (!reduced.matches) {
    const card = { left, top, width, height };
    composing.splitting = comment.id; // the morph draws its pin until it's out
    label.textContent = comment.n;
    const splitting = morph = fleshMorph(surface, {
      kind: 'split', direction: 'in', flip: composing.flip, start: within(box, card), pin: within(pin, card), card: whole(card), label, parts: content(), duration: 400,
      onDone: () => {
        if (composing) composing.splitting = null;
        handOver(() => { if (morph === splitting) stopMotion(); });
      },
    });
  }
  syncComments();
}
function editPreview() {
  if (!composing?.preview || composing.done) return;
  const before = boxOf(composer);
  composing.preview = false;
  composing.splitting = null;
  composer.removeAttribute('data-preview');
  stopMotion();
  commentText.readOnly = false;
  $('#comment-delete').hidden = false;
  // The glass makes room for the trash icon, away from the pin: to the right
  // (the words stay put), or to the left when the pin is on its right.
  const grows = boxOf(composer).width - before.width;
  const leftward = before.left < composing.pin.left ? grows : 0;
  if (leftward) composer.style.left = before.left - leftward + 'px';
  if (!reduced.matches) {
    const timing = { duration: 180, easing: FLUID };
    surface.animate([{ left: leftward + 'px', width: before.width + 'px' }, { left: 0, width: before.width + grows + 'px' }], timing);
    if (leftward) commentText.animate([{ translate: leftward + 'px' }, { translate: 0 }], timing);
    $('#comment-delete').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 60, fill: 'backwards' });
  }
  syncComments();
  commentText.focus();
}
composer.addEventListener('click', editPreview);

// Where a click was on its layer (at: its share of the layer's width and
// height), and on the frame for when the layer is deleted (spot).
function pointOn({ node, rect: [x, y, width, height], point: [px, py], spot }) {
  const kept = Array.isArray(spot) && spot.length === 2 && spot.every(Number.isFinite) ? spot : undefined;
  return { node, at: [width ? (px - x) / width : 0, height ? (py - y) / height : 0], spot: kept };
}
function saveComment(viaEnter = false) {
  if (!composing) return;
  if (composing.preview) { closeComposer(); return; }
  const text = commentText.value.trim();
  const { comment, pick } = composing;
  if (comment) {
    // An edited comment the agent already has goes back to being a draft.
    const layers = composing.layers.map((other) => ({ ...other }));
    if (text && (text !== comment.text || !sameLayers(layers, comment.layers ?? []))) { Object.assign(comment, { text, layers, state: 'draft', sentAt: null, undo: null, reason: '' }); void persist(comment); }
    if (!text) { comments = comments.filter((other) => other !== comment); forget(comment); }
    closeComposer(Boolean(text));
    return;
  }
  if (pick && text) {
    const n = Math.max(0, ...frameComments().map((other) => other.n)) + 1;
    const { at, spot } = pointOn(pick);
    const id = randomId().slice(0, 12);
    // How you saw it, for the agent: Paper only has the design width.
    const seen = pick.seen && typeof pick.seen === 'object' ? { ...pick.seen, window: shownWidth(), fit: !fitted } : undefined;
    const comment = { id, frame: target?.nodeId, frameName: target?.name ?? '', node: pick.node, at, spot, seen, n, text, state: 'draft', html: pick.html, label: pick.text, layerName: typeof pick.name === 'string' ? pick.name : '', layers: composing.layers.map((other) => ({ ...other })), createdAt: Date.now() };
    comments.push(comment);
    void persist(comment);
    composing.saved = id;
    // Its pin, now that its number (and so its width) is known.
    const pinWidth = pinWidthOf(n);
    if (composing.flip[0]) composing.pin.left += composing.pin.width - pinWidth;
    composing.pin.width = pinWidth;
    if (viaEnter) {
      composing.comment = comment;
      delete composing.pick;
      showPreview();
      return;
    }
  }
  closeComposer(Boolean(pick && text));
}

commentText.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || commentText.readOnly) return;
  event.preventDefault();
  // Nothing to post: a short shake says so (deleting is the trash icon's job).
  if (!commentText.value.trim()) {
    if (!reduced.matches) composer.animate({ translate: ['0', '-6px', '5px', '-4px', '3px', '-1px', '0'] }, { duration: 360, easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)', composite: 'add' });
    return;
  }
  saveComment(true);
});
// Opened leftward, the trash lands under the pointer that clicked the pin: the
// second click of a double-click must not delete the comment.
$('#comment-delete').addEventListener('click', () => {
  if (Date.now() - openedAt < 500) return;
  commentText.value = '';
  saveComment();
});
$('#comment-toggle').addEventListener('click', () => setCommenting(!commenting));
// Each tool's tip, placed by its button like the other hints. The first one
// waits a second; once one is showing, moving to a neighbour swaps the tips
// at once, with no fade.
// ---------- Agents: who's connected, and connecting one ----------

const agentsMenu = $('#agents-menu');
const agentsButton = $('#agents-button');
const agentsPopover = createPopover(agentsMenu, agentsButton, { onToggle: agentsMenuToggled });
// Closed, it forgets the Send that opened it, unless an agent is being
// connected. Open, the helper asks each agent whether it's signed in.
function agentsMenuToggled(open) {
  if (open) void fetch(`${bridge}/agents?check=1`, { signal: AbortSignal.timeout(5000) }).then((response) => (response.ok ? response.json() : null)).then(receiveAgents, () => {});
  if (!open && !turningOn) sendOnceOn = null;
}
function setAgentsMenu(open) {
  if (open) { setMenu(false); settingsPopover.hide(); widthPopover.hide(); agentsPopover.show(); } else agentsPopover.hide();
}
agentsButton.addEventListener('click', () => setAgentsMenu(agentsButton.getAttribute('aria-expanded') !== 'true'));
function agentRow({ state, name, status, action, onAction }) {
  const row = document.createElement('div');
  row.className = 'agent-row';
  row.dataset.state = state;
  const dot = document.createElement('span');
  dot.className = 'status-dot';
  const text = document.createElement('span');
  const title = document.createElement('span');
  title.className = 'agent-name';
  title.textContent = name;
  const detail = document.createElement('span');
  detail.className = 'agent-status';
  detail.textContent = status;
  text.append(title, detail);
  row.append(dot, text);
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'agent-action';
    button.textContent = action;
    button.addEventListener('click', async () => { button.disabled = true; try { await onAction(); } finally { button.disabled = false; } });
    row.append(button);
  } else row.append(document.createElement('span'));
  return row;
}
// Connect, Disconnect or Sign in. Connected from the menu a Send opened, an
// agent that runs in the background sends (see receiveAutopilot), though the
// menu closed before the helper answered. The helper asks the agent whether
// it's signed in first.
async function connectAgent(key, connect = true, path = connect ? 'connect' : 'disconnect') {
  turningOn = path === 'connect';
  try {
    const response = await fetch(`${bridge}/agents/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }), signal: AbortSignal.timeout(20000) });
    if (response.ok) {
      const info = await response.json();
      receiveAgents(info);
      receiveAutopilot(info.autopilot);
    }
  } catch {} finally { turningOn = false; if (!agentsPopover.open) sendOnceOn = null; }
}

// ---------- Settings ----------

// Show what changed: a comment an agent resolved stays as a done pin with
// its line on what it changed, until you've read it. Off, it just goes.
let settings = { showChanges: true };
const settingsMenu = $('#settings-menu');
const settingsButton = $('#settings-button');
const settingsPopover = createPopover(settingsMenu, settingsButton);
function setSettingsMenu(open) {
  if (open) { setMenu(false); setFrameMenu(false); agentsPopover.hide(); widthPopover.hide(); settingsPopover.show(); } else settingsPopover.hide();
}
settingsButton.addEventListener('click', () => setSettingsMenu(!settingsPopover.open));
const showChangesSwitch = $('#show-changes');
function renderSettings() {
  showChangesSwitch.setAttribute('aria-checked', String(settings.showChanges));
}
function receiveSettings(value) {
  if (!value) return;
  settings = { ...settings, ...value };
  renderSettings();
}
renderSettings();
const setShowChanges = (showChanges) => fetch(`${bridge}/settings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ showChanges }), signal: AbortSignal.timeout(5000) })
  .then((response) => (response.ok ? response.json() : null), () => null);
showChangesSwitch.addEventListener('click', () => {
  // It switches at once, and back if the helper didn't take it.
  const was = settings.showChanges;
  receiveSettings({ showChanges: !was });
  void setShowChanges(!was).then((value) => receiveSettings(value ?? { showChanges: was }));
});

// Whose plan each agent uses.
const PLANS = { claude: 'Claude plan', codex: 'ChatGPT plan', gemini: 'Google account', cursor: 'Cursor plan' };
function renderAgents() {
  if (!agentsInfo) return;
  const rows = [];
  for (const agent of agentsInfo.agents) {
    const waiting = agent.live.some((session) => session.waiting);
    // The one that runs in the background on Send. One that's open and
    // waiting gets the comments first.
    const on = agent.background && agent.runs && autopilot?.agent === agent.key;
    const busy = on && autopilot.running;
    const disconnect = agent.configured || on ? { action: 'Disconnect', onAction: () => connectAgent(agent.key, false) } : {};
    const background = busy ? `${autopilot.step ?? 'Working'}: ${agent.name} is making your changes in Paper.`
      : `On. Send runs ${agent.name} for you, in the background. Uses your ${PLANS[agent.key] ?? 'own plan'}, only when you send.`;
    if (agent.runs && agent.signingIn && !busy) {
      rows.push(agentRow({ state: 'off', name: agent.name, status: 'Finish signing in in your browser' }));
    } else if (agent.runs && agent.signedIn === false && !busy && (on || agent.signsInInTerminal)) {
      // Signed out. One that isn't on and signs in in the browser shows
      // Connect below instead: it starts the sign-in too, in one click.
      rows.push(agentRow({ state: 'off', name: agent.name, status: `Sign in to ${agent.name} first`, action: 'Sign in', onAction: () => connectAgent(agent.key, true, 'sign-in') }));
    } else if (agent.live.length) {
      rows.push(agentRow({ state: waiting || on ? 'ready' : 'idle', name: agent.name, ...disconnect,
        status: !agent.configured && !on ? `Disconnected. ${agent.name} keeps it until you restart it.` : waiting ? 'Waiting for your comments' : on ? background : 'Connected. Ask it to wait for your Paper Mirror comments.' }));
    } else if (on) {
      rows.push(agentRow({ state: 'ready', name: agent.name, status: background, ...disconnect }));
    } else if (agent.runs) {
      rows.push(agentRow({ state: 'off', name: agent.name, status: 'Installed, not connected', action: 'Connect', onAction: () => connectAgent(agent.key) }));
    } else if (agent.configured) {
      rows.push(agentRow({ state: 'off', name: agent.name, status: `Set up. Open ${agent.name} (restart it if it's open) to connect.`, ...disconnect }));
    } else if (agent.installed) {
      rows.push(agentRow({ state: 'off', name: agent.name, status: 'Installed, not connected', action: 'Connect', onAction: () => connectAgent(agent.key) }));
    }
  }
  for (const session of agentsInfo.others) {
    rows.push(agentRow({ state: session.waiting ? 'ready' : 'idle', name: session.name, status: session.waiting ? 'Waiting for your comments' : 'Connected' }));
  }
  if (!rows.length) rows.push(agentRow({ state: 'off', name: 'No agents found', status: 'Install Claude Code, Codex, Gemini CLI or Cursor, or add the MCP server below to your agent.' }));
  $('#agents-list').replaceChildren(...rows);
  // The dot and tip on the plug.
  const live = [...agentsInfo.agents.flatMap((agent) => agent.live.map((session) => ({ ...session, name: agent.name }))), ...agentsInfo.others];
  const ready = agentsInfo.waiting || (autopilot?.enabled && autopilot.available);
  $('#agent-dot').dataset.state = ready ? 'ready' : live.length ? 'idle' : 'none';
  // One short line each: who will take the comments.
  const names = [...new Set(live.map((session) => session.name))];
  $('#agents-label').textContent = agentsInfo.waiting ? `${live.find((session) => session.waiting)?.name ?? 'Your agent'} is waiting`
    : autopilot?.enabled && autopilot.available ? `${autopilot.name} is on`
    : names.length > 1 ? `${names.length} agents connected`
    : names.length ? `${names[0]} connected` : 'Connect an agent';
}
function receiveAgents(info) {
  if (!info) return;
  agentsInfo = info;
  renderAgents();
  renderSend();
}

const toolHints = [...document.querySelectorAll('.tool-hint')];
let tipTimer;
for (const hint of toolHints) {
  bindTip(hint, hint.querySelector('.hint-tip'), hint.querySelector('button'));
  let leaving;
  const show = (instant) => { hint.classList.toggle('tip-instant', instant); hint.classList.add('tip-on'); };
  const open = (delay) => {
    clearTimeout(tipTimer);
    clearTimeout(leaving);
    const shown = toolHints.filter((other) => other !== hint && other.classList.contains('tip-on'));
    if (shown.length) {
      for (const other of shown) { other.classList.add('tip-instant'); other.classList.remove('tip-on'); }
      show(true);
    } else if (!hint.classList.contains('tip-on')) tipTimer = setTimeout(() => show(false), delay);
  };
  const close = () => {
    clearTimeout(tipTimer);
    // A moment's grace, so a neighbour can take over without a fade.
    leaving = setTimeout(() => { hint.classList.remove('tip-instant', 'tip-on'); }, 60);
  };
  hint.addEventListener('pointerenter', () => open(1000));
  hint.addEventListener('pointerleave', close);
  hint.addEventListener('focusin', (event) => { if (event.target.matches(':focus-visible')) open(0); });
  hint.addEventListener('focusout', close);
  hint.querySelector('button').addEventListener('pointerdown', () => { clearTimeout(tipTimer); hint.classList.remove('tip-on'); });
}

// The preview's coordinates are its own; the page's add where the frame sits.
function inPage([x, y, width, height]) {
  const box = frame.getBoundingClientRect();
  return { left: box.left + x, top: box.top + y, width, height };
}
function onPick(pick) {
  if (!Array.isArray(pick.point)) return;
  // Shift-click adds a layer to the comment you're writing, or takes it off.
  if (pick.shift === true && composing && !composing.done) { toggleLayer(pick); return; }
  // The click that closed a comment isn't a new one.
  if (holdsComment()) { saveComment(); deadClick = 0; return; }
  if (Date.now() - deadClick < DEAD_CLICK) { deadClick = 0; return; }
  if (composing) saveComment();
  const [x, y] = pick.point;
  const flip = (Array.isArray(pick.flip) ? pick.flip : []).map(Boolean);
  const [fx = false, fy = false] = flip;
  openComposer(inPage([fx ? x - PIN : x, fy ? y : y - PIN, PIN, PIN]), { pick, flip: [fx, fy] });
}
// A comment can be about several layers: the one its pin is on, and the
// others you Shift-click while it's open (up to 10).
const MAX_LAYERS = 10;
const sameLayers = (a, b) => a.length === b.length && a.every((layer, index) => layer.node === b[index].node);
function toggleLayer(pick) {
  if (composing.preview) editPreview(); // a comment just posted: it's being edited again
  const own = composing.pick?.node ?? composing.comment?.node;
  const index = composing.layers.findIndex((other) => other.node === pick.node);
  if (pick.node === own) return;
  if (index >= 0) composing.layers.splice(index, 1);
  else if (composing.layers.length < MAX_LAYERS) composing.layers.push({ node: pick.node, html: pick.html, label: pick.text, layerName: typeof pick.name === 'string' ? pick.name : '' });
  syncComments();
  commentText.focus();
}
// key: it was opened from the keyboard (Tab to the pin, Enter), so Esc gives
// the pin focus again.
function onPin({ id, rect, flip, key }) {
  const comment = frameComments().find((other) => other.id === id);
  if (!comment || !Array.isArray(rect)) return;
  deadClick = 0; // a pin click always opens its pin
  if (composing) saveComment();
  const flips = [Boolean(flip?.[0]), Boolean(flip?.[1])];
  openComposer(inPage(rect), { comment, flip: flips, done: comment.state === 'resolved', back: key === true });
}

// The helper doesn't read Paper while this tab is hidden, and refreshes when you
// come back to it (for example after editing in Paper), also if it had paused itself.
function isVisible() { return document.visibilityState === 'visible'; }
function isHere() { return isVisible() && document.hasFocus(); }
let awaySince = isHere() ? 0 : Date.now();
function reportView() {
  const here = isHere();
  const returned = here && awaySince > 0 && Date.now() - awaySince > 800;
  awaySince = here ? 0 : (awaySince || Date.now());
  post('view', { c: viewerId, visible: isVisible() ? 1 : 0, returned: returned ? 1 : 0, here: here ? 1 : 0, looking: looking ? 1 : 0 });
}
document.addEventListener('visibilitychange', reportView);
addEventListener('focus', reportView);
addEventListener('blur', reportView);
// With Paper in front you look at the mirror without clicking it. Resting the
// pointer on it says so, and the helper reads the frame once. A browser in the
// background hears the pointer come and go, but not move (Safari not even that).
const GLANCE = 400; // longer than crossing the window takes
let glanceTimer;
let pointerIn = false;
let looking = false; // the helper knows the pointer rests here
function pointerCame() {
  // A new frame under a pointer that was there already isn't a visit.
  const same = pointerIn && Date.now() - shownAt < 1500;
  pointerIn = true;
  if (same || document.hasFocus()) return;
  clearTimeout(glanceTimer);
  glanceTimer = setTimeout(() => { if (!document.hasFocus()) { looking = true; post('glance'); } }, GLANCE);
}
function pointerLeft() { pointerIn = false; looking = false; clearTimeout(glanceTimer); }
// The preview covers the page and says it itself; this is for the other pages.
document.documentElement.addEventListener('pointerenter', (event) => { if (!html && event.pointerType === 'mouse') pointerCame(); });
document.documentElement.addEventListener('pointerleave', () => { if (!html) pointerLeft(); });
addEventListener('message', (event) => {
  if (loading && event.source === loading.view.contentWindow) {
    if (event.data?.mirrorDetected) { onDetected(loading.view, event.data.mirrorDetected); return; }
    if (Array.isArray(event.data?.mirrorGone)) { goneIn.set(loading.view, goneIds(event.data.mirrorGone)); return; }
    loading.heard = true;
    if (event.data === 'mirror-need-shaders') { giveShaders(event.source); return; }
    if (event.data === 'mirror-no-shaders') { dropAsk(event.source); return; }
    if (typeof event.data?.mirrorOverflow === 'boolean') loading.overflowing = event.data.mirrorOverflow;
    if (event.data === 'mirror-drawn') loading.drawn = true;
    if (event.data === 'mirror-ready' || (loading.drawn && loading.late)) takeOver(loading.view);
    return;
  }
  if (event.source !== frame.contentWindow) return;
  if (event.data?.mirrorDetected) { onDetected(frame, event.data.mirrorDetected); return; }
  if (Array.isArray(event.data?.mirrorGone)) { goneIn.set(frame, goneIds(event.data.mirrorGone)); return; }
  if (event.data?.mirrorUpdated) { answered(event.data.mirrorUpdated, true); return; }
  if (event.data?.mirrorFailed) { answered(event.data.mirrorFailed, false); return; }
  if (event.data === 'mirror-need-shaders') { giveShaders(event.source); return; }
  if (event.data === 'mirror-no-shaders') { dropAsk(event.source); return; }
  if (typeof event.data?.mirrorOverflow === 'boolean') { overflowing = event.data.mirrorOverflow; renderFit(); return; }
  const position = event.data?.mirrorScroll;
  if (Array.isArray(position) && position.length === 2 && position.every(Number.isFinite)) { scrolled = position; return; }
  const told = event.data?.mirrorPoint;
  if (told) {
    const { id, point } = told;
    if (composing && id === composing.follows && Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)) followPoint(point);
    return;
  }
  if (event.data === 'mirror-activity') { void noteActivity(); return; }
  if (event.data === 'mirror-move') { noteMove(); return; }
  if (event.data === 'mirror-enter') { pointerCame(); return; }
  if (event.data === 'mirror-leave') { pointerLeft(); return; }
  const pick = event.data?.mirrorPick;
  if (pick && typeof pick.node === 'string' && Array.isArray(pick.rect)) {
    if (commenting) onPick(pick);
    return;
  }
  if (typeof event.data?.mirrorPin?.id === 'string') { onPin(event.data.mirrorPin); return; }
  if (typeof event.data?.mirrorGo === 'string') { followLink(event.data.mirrorGo, event.data.rect); return; }
  const field = event.data?.mirrorField;
  if (typeof field?.layer === 'string' && typeof field.value === 'string') { typed.set(field.layer, field.value.slice(0, 500)); return; }
  if (event.data === 'mirror-outside') { if (!commenting) closeOverlay(); return; }
  if (event.data?.mirrorDrawn >= pinsDrawn?.seq) { pinsDrawn.done(); return; }
  if (event.data === 'mirror-comment') { setCommenting(!commenting); return; }
  if (event.data === 'mirror-select') { if (commenting) setCommenting(false); return; }
  if (event.data === 'mirror-send') { void sendComments(); return; }
  if (event.data === 'mirror-undo') { void undoChange(); return; }
  if (event.data === 'mirror-unnamed') { void loadNames(true); return; }
  if (event.data === 'mirror-toggle') void toggleUpdates();
  else if (event.data === 'mirror-refresh') post('refresh');
  else if (event.data === 'mirror-fit') toggleFit();
});

// ---------- Phone preview (frames go through this site's /api/relay) ----------

// Off for now: the phone button is hidden and nothing is sent to the relay.
// The relay and phone page stay in the codebase so this can be switched back on.
const PHONE_PREVIEW = false;
$('#phone').hidden = !PHONE_PREVIEW;

const PHONE_KEY = 'paper-mirror-phone';
let phone = !PHONE_PREVIEW ? null : (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(PHONE_KEY));
    return saved && /^[\w-]{43}$/.test(saved.id) && /^[\w-]{43}$/.test(saved.key) ? saved : null;
  } catch { return null; }
})();
let pushing = false;
let pushQueued = false;
let lastTouch = 0;
const phoneDialog = $('#phone-dialog');

function savePhone() {
  try { localStorage.setItem(PHONE_KEY, JSON.stringify(phone)); } catch { /* the link lasts for this tab */ }
}

function phoneLink() { return `${site}/p#${phone.id}`; }

async function relay(body, keepalive = false) {
  // text/plain keeps this a simple request, so it also works from localhost:47831.
  const response = await fetch(site + '/api/relay', {
    method: 'POST', body: JSON.stringify(body), keepalive,
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw Object.assign(new Error(detail.message ?? 'The phone relay is unavailable.'), { status: response.status });
  }
  return response.json();
}

function phoneError(error) {
  const message = $('#phone-error');
  message.hidden = !error;
  message.textContent = error?.message ?? '';
  if (error) activity.textContent = 'Phone preview: ' + error.message;
}

async function pushToPhone() {
  if (!phone?.on || !html || !site) return;
  if (pushing) { pushQueued = true; return; }
  pushing = true;
  try {
    await relay({ id: phone.id, key: phone.key, etag, data: await gzipBase64(html) });
    lastTouch = Date.now();
    phoneError(null);
  } catch (error) {
    phoneError(error);
  } finally {
    pushing = false;
    if (pushQueued) { pushQueued = false; void pushToPhone(); }
  }
}

// Runs on the helper's 15-second ping. The relay shows the phone "stopped"
// if these check-ins stop, even when the tab closes without saying so.
function touchPhone() {
  if (!phone?.on || !html || pushing || Date.now() - lastTouch < 10_000) return;
  lastTouch = Date.now();
  relay({ id: phone.id, key: phone.key, touch: true })
    .then((reply) => { if (reply.resend) void pushToPhone(); })
    .catch(phoneError);
}

async function openPhone() {
  if (!site) {
    phoneError(new Error('Phone preview needs the mirror site. Open your Vercel link instead.'));
    return;
  }
  phone ??= { id: randomId(), key: randomId() };
  phone.on = true;
  savePhone();
  $('#phone-link').textContent = phoneLink();
  $('#phone-qr').src = await QRCode.toDataURL(phoneLink(), { width: 464, margin: 1, color: { dark: '#191a19', light: '#ffffff' } });
  phoneError(null);
  if (!phoneDialog.open) phoneDialog.showModal();
  void pushToPhone();
}

$('#phone').addEventListener('click', () => void openPhone());
$('#phone-stop').addEventListener('click', () => {
  if (phone) {
    phone.on = false;
    savePhone();
    relay({ id: phone.id, key: phone.key, stop: true }).catch(() => {});
  }
  phoneDialog.close();
});
$('#phone-reset').addEventListener('click', () => {
  if (phone) relay({ id: phone.id, key: phone.key, stop: true }).catch(() => {});
  phone = null;
  void openPhone();
});

addEventListener('pagehide', () => {
  closeEvents();
  // Tell the phone right away that this tab closed. If this is lost, the phone
  // still sees the frame go stale and the stored copy expires.
  if (phone?.on && site) relay({ id: phone.id, key: phone.key, stop: true }, true).catch(() => {});
});
addEventListener('pageshow', (event) => {
  if (event.persisted) { html = undefined; check(); }
});

renderToolbar();
check();
requestAnimationFrame(() => requestAnimationFrame(() => { $('.os-switch').dataset.ready = 'true'; }));
