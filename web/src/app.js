import QRCode from 'qrcode';
import './toolbar.js';
import { gzipBase64, randomId } from './relay-codec.js';
import { withRuntime } from './frame-runtime.js';
import { MAC_UNINSTALL, NPM_UNINSTALL, WINDOWS_UNINSTALL, startCommand } from '../../bridge/commands.mjs';

const PORT = 47831;
const servedByBridge = location.port === String(PORT) && ['localhost', '127.0.0.1'].includes(location.hostname);
const bridge = servedByBridge ? location.origin : `http://127.0.0.1:${PORT}`;

const $ = (selector) => document.querySelector(selector);
const frame = $('#design');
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
let follows = false; // the helper follows the Paper selection by itself (Live, or Saver on Paper Pro)
let target = null;
let scrolled = [0, 0]; // where the preview is scrolled to, kept across updates
let scrolledFrame; // the frame that position belongs to

const FIT_KEY = 'paper-mirror-fit';
let fitted = false; // Fit to window: scale the frame to the window instead of reflowing it
try { fitted = localStorage.getItem(FIT_KEY) === '1'; } catch {}

// Tells the next preview, for its own script: where to scroll, and whether to
// fit the frame to the window.
function framePage(page) {
  const [x, y] = scrolled;
  const meta = (fitted ? '<meta name="mirror-fit" content="1">' : '')
    + (x || y ? `<meta name="mirror-scroll" content="${Math.round(x)},${Math.round(y)}">` : '');
  return meta ? page.replace('<meta charset="utf-8">', (head) => head + meta) : page;
}

function showFrame() {
  const shown = html;
  void withRuntime(framePage(shown)).then((ready) => { if (html === shown) frame.srcdoc = ready; });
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
  events = new EventSource(`${bridge}/events?c=${viewerId}&visible=${isVisible() ? 1 : 0}`);
  // Connecting while an update restarts the helper: this is the new one.
  let updated = Date.now() < updatingUntil;
  events.addEventListener('state', (event) => {
    if (updated) { updated = false; updatingUntil = 0; quietUpdate = false; }
    let state;
    ({ state, paused, mode, usage, notice, frames = [], target = null, update = null, autoPaused = false, follows = false } = JSON.parse(event.data));
    // The helper is about to restart into a new version (this tab was just
    // opened or reloaded): wait for it quietly instead of showing the setup page.
    if (update?.installing) { updatingUntil = Date.now() + 60_000; quietUpdate = true; }
    // The download didn't work: offer the update again.
    if (update?.failed) updatingUntil = 0;
    // Keep the last good frame on screen whenever there is one.
    if (state === 'select') showEmpty();
    else if (state !== 'ready' && !html) showMessage(notice ?? messages[state] ?? messages.waiting);
    renderToolbar();
  });
  events.addEventListener('frame', (event) => {
    const data = JSON.parse(event.data);
    etag = data.etag;
    html = data.html;
    overflowing = false;
    renderFit();
    // An update to the same frame keeps where you'd scrolled; another frame starts at the top.
    if (target?.nodeId !== scrolledFrame) { scrolledFrame = target?.nodeId; scrolled = [0, 0]; }
    showFrame();
    frame.hidden = false;
    status.hidden = true;
    hideEmpty();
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
  frame.hidden = true;
  frame.removeAttribute('srcdoc');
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
  controlling = true;
  renderToolbar();
  try {
    const response = await fetch(bridge + '/control/' + (paused ? 'resume' : 'pause'), { method: 'POST', signal: AbortSignal.timeout(5000) });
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

// ---------- Popovers: each opens from its own button ----------

// Places a menu or tip by the button that opened it, 4px above (or below)
// the toolbar, growing out of the button's center. Tips and the frame menu are
// centered on their button; the mode menu (align "edge") lines its right edge
// up with the button's right edge, or its left edge when there's no room.
// Always kept inside the window.
function anchor(pop, trigger, align = 'center') {
  const bar = toolbar.getBoundingClientRect();
  const button = trigger.getBoundingClientRect();
  const width = pop.offsetWidth;
  const center = button.left + button.width / 2;
  const wanted = align === 'edge'
    ? (button.right - width < 12 ? button.left : button.right - width)
    : center - width / 2;
  const left = Math.max(12, Math.min(innerWidth - 12 - width, wanted));
  pop.style.left = left - bar.left + 'px';
  pop.style.transformOrigin = `${Math.max(0, Math.min(width, center - left))}px ${toolbar.dataset.menuBelow === 'true' ? 'top' : 'bottom'}`;
}

// ---------- Options menu (opened from the mode button) ----------

const menu = $('#mirror-menu');
const menuButton = $('#menu-button');
function setMenu(open, focus = false) {
  menu.hidden = !open;
  if (open) anchor(menu, menuButton, 'edge');
  menuButton.setAttribute('aria-expanded', String(open));
  if (open && focus) menu.querySelector('[aria-checked="true"]')?.focus();
}
menuButton.addEventListener('click', (event) => setMenu(menu.hidden, event.detail === 0));
document.addEventListener('pointerdown', (event) => { if (!menu.hidden && !event.target.closest('.control-info')) setMenu(false); });
// Clicking into the previewed frame moves focus to it; close the menu then too.
addEventListener('blur', () => setMenu(false));
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { setMenu(false); menuButton.focus(); }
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
//    you come back. Live follows Paper by itself. Shown until read once.
let overflowing = false;
let twoScreens = false;
const TWO_SCREENS_KEY = 'paper-mirror-two-screens-tip';
const twoScreensRead = () => { try { return Boolean(localStorage.getItem(TWO_SCREENS_KEY)); } catch { return true; } };
function infoMessage() {
  const fit = html ? frameFit(html) : null;
  if (html && !fitted && (overflowing || fit)) {
    return (overflowing
      ? 'This frame is wider than the window, so part of it is cut off or scrolls.'
      : fit.kind === 'pinned'
        ? 'Some layers sit at fixed positions, so they won’t move with the screen.'
        : 'Fixed layout, so it stays the same size on every screen.')
      + ' To adapt, use auto layout with fill width in Paper.';
  }
  if (twoScreens && mode === 'saver' && !follows && !twoScreensRead()) return 'Working on two screens? Live follows Paper instantly (best on Paper Pro).';
  return null;
}
function renderFit() {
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
for (const type of ['pointerenter', 'focusin']) fitHint.addEventListener(type, () => anchor(fitTip, fitButton));
// Touch screens have no hover: a tap toggles the hint.
fitButton.addEventListener('click', () => { anchor(fitTip, fitButton); fitHint.classList.toggle('open'); });
document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.fit-hint')) fitHint.classList.remove('open'); });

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
for (const type of ['pointerenter', 'focusin']) updateHint.addEventListener(type, () => anchor(updateTip, updateButton));
updateButton.addEventListener('click', () => {
  anchor(updateTip, updateButton);
  if (!update?.canInstall) { updateHint.classList.toggle('open'); return; }
  updatingUntil = Date.now() + 60_000;
  renderUpdate();
  post('update');
});
document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.update-hint')) updateHint.classList.remove('open'); });

// ---------- Frame picker (several frames selected in Paper) ----------

const picker = $('.frame-picker');
const frameButton = $('#frame-button');
const frameMenu = $('#frame-menu');
const CHECK = '<svg class="check-icon" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const frameLabel = (frame) => frame.name || 'Untitled frame';

function renderFrames() {
  const show = frames.length > 1;
  picker.hidden = !show;
  if (!show) { setFrameMenu(false); return; }
  const current = frames.find((frame) => frame.nodeId === target?.nodeId) ?? frames[0];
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

function setFrameMenu(open, focus = false) {
  if (open) setMenu(false);
  frameMenu.hidden = !open;
  if (open) anchor(frameMenu, frameButton);
  frameButton.setAttribute('aria-expanded', String(open));
  if (open && focus) frameMenu.querySelector('[aria-checked="true"]')?.focus();
}
frameButton.addEventListener('click', (event) => setFrameMenu(frameMenu.hidden, event.detail === 0));
menuButton.addEventListener('click', () => setFrameMenu(false));
document.addEventListener('pointerdown', (event) => { if (!frameMenu.hidden && !event.target.closest('.frame-picker')) setFrameMenu(false); });
addEventListener('blur', () => setFrameMenu(false));
frameMenu.addEventListener('click', (event) => {
  const option = event.target.closest('.frame-option');
  if (!option) return;
  target = { nodeId: option.dataset.id };
  renderFrames();
  setFrameMenu(false);
  if (event.detail === 0) frameButton.focus(); // keyboard: keep focus on the button
  post('frame', { id: option.dataset.id });
});
frameMenu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { setFrameMenu(false); frameButton.focus(); }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const items = [...frameMenu.children];
  const index = items.indexOf(document.activeElement);
  items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
});

// ---------- Activity (the helper pauses after 5 minutes without any) ----------

// Clicks and key presses on the mirror, including inside the preview, count as
// activity. After the helper paused itself, any of them resumes it.
let activitySent = 0;
function noteActivity(event) {
  if (!events) return;
  if (autoPaused && paused) {
    if (event?.target?.closest?.('#toggle')) return; // the button resumes by itself
    autoPaused = false;
    void toggleUpdates();
    return;
  }
  if (Date.now() - activitySent < 15_000) return;
  activitySent = Date.now();
  post('activity');
}
for (const type of ['pointerdown', 'keydown']) addEventListener(type, noteActivity, true);

// A toolbar button clicked with the mouse lets go of focus, so Space keeps
// meaning pause and resume instead of pressing that button again. Keyboard
// users (detail 0) keep focus where they put it.
toolbar.addEventListener('click', (event) => {
  if (event.detail > 0) event.target.closest('button')?.blur();
});

toggle.addEventListener('click', toggleUpdates);
$('#refresh').addEventListener('click', () => { setMenu(false); post('refresh'); });

// ---------- Fit to window ----------

const fitToggle = $('#fit-toggle');
function renderFitToggle() { fitToggle.setAttribute('aria-pressed', String(fitted)); }
function toggleFit() {
  fitted = !fitted;
  try { localStorage.setItem(FIT_KEY, fitted ? '1' : '0'); } catch {}
  renderFitToggle();
  overflowing = false;
  renderFit();
  // Scroll positions differ at another scale: start the refit frame at the top.
  scrolled = [0, 0];
  if (html) showFrame();
}
fitToggle.addEventListener('click', () => { setMenu(false); toggleFit(); });
renderFitToggle();
addEventListener('keydown', (event) => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
    || event.target.closest('button,input,textarea,select,dialog,[contenteditable=true]')) return;
  if (event.code === 'Space') { event.preventDefault(); void toggleUpdates(); }
  else if (event.code === 'KeyR') { event.preventDefault(); post('refresh'); }
  else if (event.code === 'KeyF') { event.preventDefault(); toggleFit(); }
});

// The helper reads Paper less while this tab is hidden, and refreshes when you
// come back to it (for example after editing in Paper).
function isVisible() { return document.visibilityState === 'visible'; }
let awaySince = isVisible() && document.hasFocus() ? 0 : Date.now();
function reportView() {
  const here = isVisible() && document.hasFocus();
  const returned = here && awaySince > 0 && Date.now() - awaySince > 800;
  awaySince = here ? 0 : (awaySince || Date.now());
  post('view', { c: viewerId, visible: isVisible() ? 1 : 0, returned: returned ? 1 : 0 });
}
document.addEventListener('visibilitychange', reportView);
addEventListener('focus', reportView);
addEventListener('blur', reportView);
addEventListener('message', (event) => {
  if (event.source !== frame.contentWindow) return;
  if (typeof event.data?.mirrorOverflow === 'boolean') { overflowing = event.data.mirrorOverflow; renderFit(); return; }
  const position = event.data?.mirrorScroll;
  if (Array.isArray(position) && position.length === 2 && position.every(Number.isFinite)) { scrolled = position; return; }
  if (event.data === 'mirror-activity') { noteActivity(); return; }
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
