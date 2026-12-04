import QRCode from 'qrcode';
import './toolbar.js';
import { animateIn, animateOut, bindLayer } from '@ui-sdk/core';
import { createPopover, place } from './popover.js';
import { atDesignWidth, keepDesignWidth } from './fit-memory.js';
import { corners, fleshMorph } from './morph.js';
import { gzipBase64, randomId } from './relay-codec.js';
import { hasShaders, shaderRuntime, withRuntime } from './frame-runtime.js';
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
let frameId; // the frame html is of. Files can have frames with the same id.
let scrolled = [0, 0]; // where it's scrolled to, kept across updates
let fitted = false; // F: show it at its exact design width instead of adapting it
let shownFitted = false; // so is the preview on screen

// Tells the next preview, for its own script: where to scroll, and whether to
// fit the frame to the window.
function framePage(page) {
  const [x, y] = scrolled;
  const meta = (fitted ? '<meta name="mirror-fit" content="1">' : '')
    + (x || y ? `<meta name="mirror-scroll" content="${Math.round(x)},${Math.round(y)}">` : '');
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
let shading = false; // it has the shaders' script
let loading = null; // the one that will take over: { view, page, node, heard, drawn, late, overflowing }
let updateSeq = 0;
let updateTimer;
let toTop = false; // another frame, or another size, that isn't on screen yet
let shownAt = 0;
const rulesOf = (page) => /<meta http-equiv="Content-Security-Policy"[^>]*>/.exec(page)?.[0] + /<script>.*?<\/script>/s.exec(page)?.[0];

function showFrame({ top = false } = {}) {
  if (top) { toTop = true; scrolled = [0, 0]; }
  // One that's loading takes in what came since when it takes over.
  if (loading && loading.id === frameId && !top) return;
  stopLoading();
  if (rules !== rulesOf(html)) { loadFrame(); return; }
  const message = { seq: ++updateSeq, page: html, fit: fitted, scroll: toTop ? [0, 0] : null };
  const send = (runtime) => { if (message.seq === updateSeq) frame.contentWindow?.postMessage({ mirrorUpdate: { ...message, runtime } }, '*'); };
  if (hasShaders(html) && !shading) void shaderRuntime().then((loaded) => send(loaded?.code)); else send();
  updateTimer ??= setTimeout(loadFrame, ANSWER);
}
function answered(seq, worked) {
  clearTimeout(updateTimer);
  updateTimer = seq === updateSeq ? undefined : setTimeout(loadFrame, ANSWER);
  if (seq !== updateSeq) return;
  if (!worked) { loadFrame(); return; }
  shading ||= hasShaders(html);
  if (toTop) syncComments(); // another frame's pins
  toTop = false;
  if (shownFitted !== fitted) { shownFitted = fitted; renderFit(); }
}

function loadFrame() {
  stopLoading();
  const view = frame.cloneNode();
  view.id = 'next-design';
  view.hidden = false;
  view.removeAttribute('srcdoc');
  const page = html;
  loading = { view, page, id: frameId, heard: false, drawn: false, late: false, overflowing: false };
  void withRuntime(framePage(page)).then((ready) => {
    if (loading?.view !== view) return;
    view.srcdoc = ready;
    view.addEventListener('load', () => {
      syncComments(view);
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
  const { page, heard } = loading;
  ({ overflowing } = loading);
  loading = null;
  // This page runs only the scripts it knows: with a helper of another version,
  // the preview is just the frame, says nothing, and can't take edits in.
  rules = heard ? rulesOf(page) : undefined;
  shading = hasShaders(page);
  toTop = false;
  shownFitted = fitted;
  const focused = document.activeElement === frame;
  frame.remove();
  view.id = 'design';
  frame = view;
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
let setupMode = 'install';

function renderSetup() {
  const install = setupMode === 'install';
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
  setupMode = setupMode === 'install' ? 'once' : 'install';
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
  frame.hidden = true;
  toolbar.hidden = true;
  status.hidden = true;
  setup.hidden = false;
  empty.hidden = true;
  document.body.dataset.view = 'setup';
  renderSetup();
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
  try {
    const response = await fetch(bridge + '/status', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    const helper = await response.json();
    if (helper.app !== 'paper-mirror') throw new Error('Not Paper Mirror');
    if (!helper.allowed) { showSetup(); return; }
    if (servedByBridge) {
      site = helper.site ?? null;
      try { if (site) localStorage.setItem(SITE_KEY, site); else localStorage.removeItem(SITE_KEY); } catch {}
    }
    connect();
  } catch {
    // Restarting to update: keep the preview on screen and try again shortly.
    if (Date.now() < updatingUntil) return;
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
    ({ state, paused, mode, usage, notice, frames = [], target = null, update = null, autoPaused = false, follows = false } = JSON.parse(event.data));
    if (wasPaused && !paused) resumedAt = Date.now();
    // The helper is about to restart into a new version (this tab was just
    // opened or reloaded): wait for it quietly instead of showing the setup page.
    if (update?.installing) { updatingUntil = Date.now() + 60_000; quietUpdate = true; }
    // The download didn't work: offer the update again.
    if (update?.failed) updatingUntil = 0;
    // Keep the last good frame on screen whenever there is one.
    if (state === 'select') showEmpty();
    else if (state !== 'ready' && !html) showMessage(notice ?? messages[state] ?? messages.waiting);
    renderToolbar();
    receiveAutopilot(JSON.parse(event.data).autopilot);
    receiveAgents(JSON.parse(event.data).agents);
    if ((target?.fileId ?? null) !== commentFile) void loadComments(target?.fileId ?? null);
  });
  events.addEventListener('comments', (event) => receiveComments(JSON.parse(event.data)));
  events.addEventListener('autopilot', (event) => receiveAutopilot(JSON.parse(event.data)));
  events.addEventListener('agents', (event) => receiveAgents(JSON.parse(event.data)));
  events.addEventListener('frame', (event) => {
    const data = JSON.parse(event.data);
    etag = data.etag;
    html = data.html;
    // An update to the same frame keeps where you'd scrolled; another frame starts
    // at the top, and at its design width if that's how you left it.
    const id = target ? `${target.fileId} ${target.nodeId}` : undefined;
    const top = id !== frameId;
    if (top) { frameId = id; fitted = atDesignWidth(id); }
    renderFit();
    showFrame({ top });
    pushToPhone();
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
function setMenu(open, focus = false) {
  if (open) { setFrameMenu(false); agentsPopover.hide(); menuPopover.show(); } else menuPopover.hide();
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
const CHECK = '<svg class="check-icon" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const frameLabel = (frame) => frame.name || 'Untitled frame';

function renderFrames(picked) {
  const show = frames.length > 1;
  picker.hidden = !show;
  if (!show) { setFrameMenu(false); return; }
  const current = frames.find((frame) => frame.nodeId === (picked ?? target?.nodeId)) ?? frames[0];
  $('#frame-name').textContent = frameLabel(current);
  frameButton.setAttribute('aria-label', `Frame: ${frameLabel(current)}. Choose another selected frame`);
  const key = JSON.stringify(frames);
  if (frameMenu.dataset.key !== key) {
    frameMenu.dataset.key = key;
    frameMenu.replaceChildren(...frames.map((frame) => {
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
  for (const option of frameMenu.children) option.setAttribute('aria-checked', String(option.dataset.id === current.nodeId));
}

let framePopover;
function setFrameMenu(open, focus = false) {
  framePopover ??= createPopover(frameMenu, frameButton);
  if (open) { setMenu(false); framePopover.show(); } else framePopover.hide();
  if (open && focus) frameMenu.querySelector('[aria-checked="true"]')?.focus();
}
frameButton.addEventListener('click', (event) => setFrameMenu(!framePopover?.open, event.detail === 0));
frameMenu.addEventListener('click', (event) => {
  const option = event.target.closest('.frame-option');
  if (!option) return;
  renderFrames(option.dataset.id); // the helper says so in a moment
  setFrameMenu(false);
  if (event.detail === 0) frameButton.focus(); // keyboard: keep focus on the button
  post('frame', { id: option.dataset.id });
});
frameMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const items = [...frameMenu.children];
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
  return root.includes(' data-mirror-widest') && innerWidth >= width ? null : width;
}
function renderFitToggle() {
  const fitToggle = $('#fit-toggle');
  const width = designWidth();
  $('#fit-hint').hidden = !width;
  fitToggle.classList.toggle('at-design', fitted);
  if (!width) return;
  $('#fit-label').textContent = fitted ? 'Fit to window' : `Show at ${width} px`;
  $('#fit-now').textContent = fitted ? `${innerWidth} px` : `now ${innerWidth}`;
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
renderFitToggle();
addEventListener('keydown', (event) => {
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
let comments = []; // { id, frame, frameName, node, at: [x, y] share of the layer, n, text, state, html, label, createdAt, sentAt }
let commentFile = null; // the Paper file they belong to; the helper keeps them per file

// The helper keeps the comments (per Paper file, until resolved), so they
// survive reloads and the agent can pick them up.
async function loadComments(fileId) {
  commentFile = fileId;
  comments = [];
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
function forget(comment) {
  if (!commentFile) return;
  fetch(commentsUrl(commentFile, `&id=${encodeURIComponent(comment.id)}`), { method: 'DELETE', signal: AbortSignal.timeout(5000) }).catch(() => {});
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
const frameComments = () => comments.filter((comment) => comment.frame === target?.nodeId);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let glow = null; // a pin that just took its comment in
// Runs done as the preview paints its pins: when a pin takes over from a morph,
// the two must not overlap (glass on glass is darker) or leave a gap.
let pinsSeq = 0;
let pinsDrawn = null; // { seq, done }
function handOver(done) {
  const waiting = pinsDrawn = { seq: pinsSeq + 1, done: () => { if (pinsDrawn === waiting) pinsDrawn = null; clearTimeout(timer); done(); } };
  const timer = setTimeout(() => waiting.done(), 100);
  syncComments();
}
function syncComments(view = frame) {
  // The box stands in for its pin while open, except a card beside its pin.
  const hidden = composing?.card ? composing.splitting ?? closing : composing?.comment?.id ?? closing;
  view.contentWindow?.postMessage({ mirrorComments: {
    on: commenting,
    seq: ++pinsSeq,
    pins: frameComments().map(({ id, node, at, n, state }) => ({ id, node, at, n, state, active: id === hidden, glow: id === glow })),
  } }, '*');
  glow = null;
  $('#comment-label').textContent = commenting ? 'Stop commenting' : 'Add comments';
  $('#comment-toggle').setAttribute('aria-pressed', String(commenting));
  renderSend();
}

// ---------- Send to agent (the button, or ⇧S) ----------

// Hands every draft in the file to the agent at once; their pins turn grey.
// Then the button says the agent is working, until it has resolved them.
const FLUID = 'cubic-bezier(0.32, 0.72, 0, 1)';
const sendButton = $('#send-comments');
let agentsInfo = null; // who can take the comments (see Agents below)
// Where Send goes: a waiting agent first, then Autopilot, then any connected
// agent (it picks them up when it next waits), else nobody yet.
function sendTarget() {
  const live = agentsInfo ? [...agentsInfo.agents.flatMap((agent) => agent.live), ...agentsInfo.others] : [];
  if (agentsInfo?.waiting) return 'agent';
  if (autopilot?.enabled && autopilot.available) return 'autopilot';
  if (live.length || !agentsInfo) return 'agent';
  return 'none';
}
let autopilot = null; // the helper's Autopilot status (see below)
let sending = false;
let sendState = null; // 'send' or 'working', to morph between them
function renderSend() {
  const drafts = comments.filter((comment) => comment.state === 'draft').length;
  const working = !drafts && (sending || comments.some((comment) => comment.state === 'sent'));
  const next = drafts ? 'send' : working ? 'working' : null;
  const target = sendTarget();
  // One steady word while the agent works, so the toolbar never changes width.
  const label = working ? 'Iterating'
    : target === 'none' ? 'Connect an agent'
    : target === 'autopilot' ? `Send ${drafts} to Autopilot`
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
  const ghosts = changes ? [sendButton.querySelector(sendState === 'working' ? '.working-icon' : '.send-icon'), $('#send-label')].map((part) => ghost(part)) : [];
  const resizes = !shown || !sendState || sendState !== next || $('#send-label').textContent !== label;
  sendState = next;
  sendButton.hidden = false;
  sendButton.toggleAttribute('data-working', working);
  sendButton.setAttribute('aria-disabled', String(working));
  $('#send-label').textContent = label;
  sendButton.title = !working && autopilot?.error ? autopilot.error : '';
  sendButton.setAttribute('aria-label', working ? 'Your agent is iterating on the comments' : target === 'none' ? 'Connect an agent to send your comments to' : `Send ${drafts} comment${drafts === 1 ? '' : 's'} to your agent (Shift+S)`);
  // The pill flows to its new width, whatever changed it.
  if (before && resizes) resizeSend(before, shown ? 340 : 240);
  if (!changes) return;
  // Its glass changes colour (CSS); the old icon and words lift away,
  // blurring, as the new ones rise in.
  const up = working ? -1 : 1;
  for (const ghostPart of ghosts) {
    ghostPart.animate([{ opacity: 1, filter: 'blur(0)', translate: '0 0' }, { opacity: 0, filter: 'blur(4px)', translate: `0 ${up * 8}px` }], { duration: 200, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => ghostPart.remove(), () => ghostPart.remove());
  }
  const icon = sendButton.querySelector(working ? '.working-icon' : '.send-icon');
  for (const part of [icon, $('#send-label')]) {
    part.animate([{ opacity: 0, filter: 'blur(4px)', translate: `0 ${-up * 8}px` }, { opacity: 1, filter: 'blur(0)', translate: '0 0' }], { duration: 300, delay: 80, easing: FLUID, fill: 'backwards' });
  }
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
// Autopilot: the helper runs Claude Code itself when you send, so no chat
// or terminal has to wait. It's switched in the Agents popover.
function receiveAutopilot(status) {
  if (!status) return;
  autopilot = status;
  renderAgents();
  renderSend();
}
// A copy of a part where it is now, to fade away while the real one changes.
function ghost(part) {
  const copy = part.cloneNode(true);
  copy.removeAttribute('id');
  copy.classList.add('send-ghost');
  const box = part.getBoundingClientRect();
  const button = sendButton.getBoundingClientRect();
  const pressed = button.height / sendButton.offsetHeight || 1; // it's scaled down while pressed
  Object.assign(copy.style, { left: (box.left - button.left) / pressed + 'px', top: (box.top - button.top) / pressed + 'px', width: box.width / pressed + 'px', display: 'block' });
  sendButton.append(copy);
  return copy;
}
async function sendComments() {
  // Nobody to take them yet: show who could, and how to connect them.
  if (sendTarget() === 'none') { setAgentsMenu(true); return; }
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
    if (commentFile === fileId) comments = result.comments ?? comments;
  } catch {
    activity.textContent = 'Couldn’t send the comments. Try again.';
  } finally {
    sending = false;
    syncComments();
  }
}
sendButton.addEventListener('click', () => void sendComments());

function setCommenting(on) {
  commenting = on;
  if (!on) closeComposer();
  syncComments();
}

// The box's pointed corner sits exactly on the point you clicked (the same
// corner the pin marks it with), and stays there as it grows with your text.
// Usually that's the bottom left; near the right edge the box is on the point's
// left, and near the top below it (flip, from the preview).
function placeComposer() {
  if (!composing || composing.card) return;
  const { pin, flip: [fx, fy] } = composing;
  const { width, height } = boxOf(composer);
  const x = fx ? pin.left + pin.width : pin.left;
  const y = fy ? pin.top : pin.top + pin.height;
  const left = fx ? Math.max(12, x - width) : Math.max(0, Math.min(innerWidth - 12 - width, x));
  const top = fy ? Math.min(innerHeight - 12 - height, y) : Math.max(12, y - height);
  Object.assign(composer.style, fy ? { left: left + 'px', top: top + 'px', bottom: 'auto' } : { left: left + 'px', top: 'auto', bottom: innerHeight - top - height + 'px' });
  // Where it grows from: that point.
  composer.style.setProperty('--origin', `${x - left}px ${y - top}px`);
}
// Its layout box, exact, whatever scale or slide is running.
function boxOf(el) {
  const { left, top, width, height } = getComputedStyle(el);
  return { left: parseFloat(left), top: parseFloat(top), width: parseFloat(width), height: parseFloat(height) };
}
new ResizeObserver(placeComposer).observe(composer);

// The morph resizes only the glass surface behind the content, from the pin's
// box (relative to the comment box) to the whole box; the content fades in on
// top once there's room. Nothing is laid out again while it runs.
const surface = composer.querySelector('.composer-surface');
const content = () => [...composer.children].filter((part) => part !== surface);
const label = surface.querySelector('.composer-pin-label');
// A pin's box relative to the comment box, which the surface is placed in.
const within = (pin, box) => ({ left: pin.left - box.left, top: pin.top - box.top, width: pin.width, height: pin.height });
const whole = (box) => ({ left: 0, top: 0, width: box.width, height: box.height });
let morph = null; // the morph's Web Animation, or a stop function from UI SDK
let layer = null;
const stopMotion = () => {
  if (typeof morph === 'function') morph();
  composer.removeAttribute('data-fades');
  morph = null;
};
let openedAt = 0;
function openComposer(pin, state) {
  openedAt = Date.now();
  stopMotion();
  for (const animation of composer.getAnimations()) animation.cancel(); // a card still sliding
  closing = null;
  composing = { flip: [false, false], ...state, pin };
  composer.removeAttribute('data-preview');
  commentText.readOnly = false;
  commentText.value = state.comment?.text ?? '';
  $('#comment-delete').hidden = !state.comment;
  composer.hidden = false;
  composer.style.cssText = '';
  composer.style.setProperty('--corners', corners(16, composing.flip).map((r) => r + 'px').join(' '));
  layer ??= bindLayer(composer, {
    topLayer: true,
    closeOnBlur: true,
    onDismiss: (reason) => {
      if (reason === 'escape-key') closeComposer();
      else {
        if (holdsComment()) deadClick = Date.now();
        saveComment();
      }
    },
  });
  placeComposer();
  if (state.comment && !reduced.matches) {
    label.textContent = state.comment.n;
    const box = boxOf(composer);
    morph = fleshMorph(surface, {
      pin: within(pin, box), card: whole(box), direction: 'out', kind: 'grow', flip: composing.flip, label, parts: content(), duration: 200,
      onDone: () => stopMotion(),
    });
  } else {
    composer.toggleAttribute('data-fades', true);
    morph = animateIn(composer);
  }
  commentText.focus();
  syncComments();
}
// Back into its pin (or, for a comment that was dropped, away at that spot).
function closeComposer(kept = Boolean(composing?.comment)) {
  if (!composing) return;
  const { pin, comment, saved, card, flip } = composing;
  // A kept comment morphs into its pin (a new one into the pin it just got),
  // which shows again once the morph lands; a dropped one shrinks back into
  // the point it came from.
  const id = comment?.id ?? saved;
  const morphs = kept && Boolean(id) && !reduced.matches;
  // While a box morphs into its pin, the pin stays hidden; the box shows its
  // number instead.
  closing = morphs ? id : null;
  composing = null;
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
    label.textContent = (comment ?? comments.find((other) => other.id === id))?.n ?? '';
    morph = fleshMorph(surface, {
      pin: within(pin, box), card: whole(box), direction: 'in', kind: card ? 'merge' : 'grow', flip, label, parts: content(), duration: card ? 380 : 180, from, now,
      onDone: () => {
        // The real pin takes over, with a soft white glow inside as it
        // receives the comment.
        closing = null;
        glow = id;
        const merged = morph;
        handOver(() => { if (morph === merged && !composing) done(); });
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
  if (!composing?.preview) return;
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

function saveComment(viaEnter = false) {
  if (!composing) return;
  if (composing.preview) { closeComposer(); return; }
  const text = commentText.value.trim();
  const { comment, pick } = composing;
  if (comment) {
    // An edited comment the agent already has goes back to being a draft.
    if (text && text !== comment.text) { Object.assign(comment, { text, state: 'draft', sentAt: null }); void persist(comment); }
    if (!text) { comments = comments.filter((other) => other !== comment); forget(comment); }
    closeComposer(Boolean(text));
    return;
  }
  if (pick && text) {
    const n = Math.max(0, ...frameComments().map((other) => other.n)) + 1;
    const [x, y, width, height] = pick.rect;
    const [px, py] = pick.point;
    const at = [width ? (px - x) / width : 0, height ? (py - y) / height : 0];
    const id = randomId().slice(0, 12);
    const comment = { id, frame: target?.nodeId, frameName: target?.name ?? '', node: pick.node, at, n, text, state: 'draft', html: pick.html, label: pick.text, createdAt: Date.now() };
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
const agentsPopover = createPopover(agentsMenu, agentsButton);
function setAgentsMenu(open) {
  if (open) { setMenu(false); agentsPopover.show(); } else agentsPopover.hide();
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
async function connectAgent(key, connect = true) {
  try {
    const response = await fetch(`${bridge}/agents/${connect ? 'connect' : 'disconnect'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }), signal: AbortSignal.timeout(5000) });
    if (response.ok) receiveAgents(await response.json());
  } catch {}
}
const setAutopilot = (enabled) => fetch(`${bridge}/autopilot`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled }), signal: AbortSignal.timeout(5000) })
  .then((response) => (response.ok ? response.json() : null)).then((status) => status && receiveAutopilot(status), () => {});
function renderAgents() {
  if (!agentsInfo) return;
  const rows = [];
  if (autopilot?.available) {
    rows.push(agentRow({
      state: autopilot.enabled ? 'ready' : 'off',
      name: 'Autopilot',
      status: autopilot.running ? `${autopilot.step ?? 'Working'}: Claude Code is making your changes in Paper.`
        : autopilot.enabled ? 'On. Send runs Claude Code for you, in the background. Uses your Claude plan, only when you send.'
        : 'Claude Code makes the changes in Paper when you send. No chat or terminal. Uses your Claude plan, only when you send.',
      action: autopilot.enabled ? 'Turn off' : 'Turn on',
      onAction: () => setAutopilot(!autopilot.enabled),
    }));
  }
  for (const agent of agentsInfo.agents) {
    const waiting = agent.live.some((session) => session.waiting);
    const disconnect = agent.configured ? { action: 'Disconnect', onAction: () => connectAgent(agent.key, false) } : {};
    if (agent.live.length) {
      rows.push(agentRow({ state: waiting ? 'ready' : 'idle', name: agent.name, ...disconnect,
        status: !agent.configured ? `Disconnected. ${agent.name} keeps it until you restart it.` : waiting ? 'Waiting for your comments' : 'Connected. Ask it to wait for your Paper Mirror comments.' }));
    } else if (agent.configured) {
      rows.push(agentRow({ state: 'off', name: agent.name, status: `Set up. Open ${agent.name} (restart it if it's open) to connect.`, ...disconnect }));
    } else if (agent.installed) {
      rows.push(agentRow({ state: 'off', name: agent.name, status: 'Installed, not connected', action: 'Connect', onAction: () => connectAgent(agent.key) }));
    }
  }
  for (const session of agentsInfo.others) {
    rows.push(agentRow({ state: session.waiting ? 'ready' : 'idle', name: session.name, status: session.waiting ? 'Waiting for your comments' : 'Connected' }));
  }
  if (!rows.length) rows.push(agentRow({ state: 'off', name: 'No agents found', status: 'Install Claude Code, Codex or Cursor, or add the MCP server below to your agent.' }));
  $('#agents-list').replaceChildren(...rows);
  // The dot and tip on the plug.
  const live = [...agentsInfo.agents.flatMap((agent) => agent.live.map((session) => ({ ...session, name: agent.name }))), ...agentsInfo.others];
  const ready = agentsInfo.waiting || (autopilot?.enabled && autopilot.available);
  $('#agent-dot').dataset.state = ready ? 'ready' : live.length ? 'idle' : 'none';
  // One short line each: who will take the comments.
  const names = [...new Set(live.map((session) => session.name))];
  $('#agents-label').textContent = agentsInfo.waiting ? `${live.find((session) => session.waiting)?.name ?? 'Your agent'} is waiting`
    : autopilot?.enabled && autopilot.available ? 'Autopilot is on'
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
  // The click that closed a comment isn't a new one.
  if (holdsComment()) { saveComment(); deadClick = 0; return; }
  if (Date.now() - deadClick < 1000) { deadClick = 0; return; }
  if (composing) saveComment();
  const [x, y] = pick.point;
  const flip = (Array.isArray(pick.flip) ? pick.flip : []).map(Boolean);
  const [fx = false, fy = false] = flip;
  openComposer(inPage([fx ? x - PIN : x, fy ? y : y - PIN, PIN, PIN]), { pick, flip: [fx, fy] });
}
function onPin({ id, rect, flip }) {
  const comment = frameComments().find((other) => other.id === id);
  if (!comment || !Array.isArray(rect)) return;
  deadClick = 0; // a pin click always opens its pin
  if (composing) saveComment();
  openComposer(inPage(rect), { comment, flip: [Boolean(flip?.[0]), Boolean(flip?.[1])] });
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
    loading.heard = true;
    if (typeof event.data?.mirrorOverflow === 'boolean') loading.overflowing = event.data.mirrorOverflow;
    if (event.data === 'mirror-drawn') loading.drawn = true;
    if (event.data === 'mirror-ready' || (loading.drawn && loading.late)) takeOver(loading.view);
    return;
  }
  if (event.source !== frame.contentWindow) return;
  if (event.data?.mirrorUpdated) { answered(event.data.mirrorUpdated, true); return; }
  if (event.data?.mirrorFailed) { answered(event.data.mirrorFailed, false); return; }
  if (typeof event.data?.mirrorOverflow === 'boolean') { overflowing = event.data.mirrorOverflow; renderFit(); return; }
  const position = event.data?.mirrorScroll;
  if (Array.isArray(position) && position.length === 2 && position.every(Number.isFinite)) { scrolled = position; return; }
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
  if (event.data?.mirrorDrawn >= pinsDrawn?.seq) { pinsDrawn.done(); return; }
  if (event.data === 'mirror-comment') { setCommenting(!commenting); return; }
  if (event.data === 'mirror-select') { if (commenting) setCommenting(false); return; }
  if (event.data === 'mirror-send') { void sendComments(); return; }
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
