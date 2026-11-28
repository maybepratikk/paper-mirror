import QRCode from 'qrcode';
import './toolbar.js';
import { gzipBase64, randomId } from './relay-codec.js';
import { MAC_UNINSTALL, WINDOWS_UNINSTALL, startCommand } from '../../bridge/commands.mjs';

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
const toggleLabel = $('#toggle-label');
const activity = $('#activity');
const connectionStatus = $('#connection-status');

const messages = {
  waiting: 'Select a frame in Paper.',
  select: 'Select a frame in Paper.',
  rendering: 'Loading your frame…',
  'open-paper': 'Open a design file in Paper Desktop.',
  unavailable: 'Paper couldn’t render this frame. Retrying…',
};

let events;
let paused = false;
let interval = 10;
let previewState = 'waiting';
let etag;
let html;
let controlling = false;
let site = servedByBridge ? null : location.origin;

// ---------- Setup page (shown whenever the helper isn't reachable) ----------

let setupOs = /Windows/i.test(navigator.userAgent) ? 'windows' : 'mac';
let setupMode = 'install';

function renderSetup() {
  const origin = site ?? location.origin;
  const install = setupMode === 'install';
  for (const os of ['mac', 'windows']) {
    const tab = $(`#tab-${os}`);
    tab.setAttribute('aria-selected', String(os === setupOs));
    tab.tabIndex = os === setupOs ? 0 : -1;
  }
  $('#command').textContent = startCommand(setupOs, origin, install);
  const ghosts = $('#command-ghosts');
  ghosts.replaceChildren(...['mac', 'windows'].flatMap((os) => [true, false].map((mode) => {
    const ghost = document.createElement('code');
    ghost.textContent = startCommand(os, origin, mode);
    return ghost;
  })));
  $('#command-manual').textContent = setupOs === 'windows' ? 'Ctrl+C' : '⌘C';
  $('.os-switch').dataset.os = setupOs;
  $('#mode-toggle-label').textContent = install ? 'Run it just this time instead' : 'Install it once instead';
  $('#note-node').textContent = install
    ? 'It downloads its own copy of Node.js from nodejs.org (about 30–50 MB) into a folder in your home, so system updates can’t break it. Nothing else is installed.'
    : 'The first time, it downloads a private copy of Node.js from nodejs.org (about 30–50 MB). If Node.js 22 or newer is already installed, it uses that.';
  $('#uninstall-command').textContent = setupOs === 'windows' ? WINDOWS_UNINSTALL : MAC_UNINSTALL;
}

for (const os of ['mac', 'windows']) {
  $(`#tab-${os}`).addEventListener('click', () => { setupOs = os; renderSetup(); });
  $(`#tab-${os}`).addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    // Keyboard changes move instantly; animation is for pointer clicks.
    const toggle = $('.os-switch');
    toggle.dataset.instant = 'true';
    setupOs = os === 'mac' ? 'windows' : 'mac';
    renderSetup();
    $(`#tab-${setupOs}`).focus();
    requestAnimationFrame(() => requestAnimationFrame(() => { delete toggle.dataset.instant; }));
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

function showSetup(reason) {
  closeEvents();
  frame.hidden = true;
  toolbar.hidden = true;
  status.hidden = true;
  setup.hidden = false;
  empty.hidden = true;
  document.body.dataset.view = 'setup';
  renderSetup();
  // Every state uses the same first-time copy from the design.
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
let everConnected = false;

const previewSetup = new URLSearchParams(location.search).has('setup');
const previewSelect = new URLSearchParams(location.search).has('select');

async function check() {
  if (previewSetup) { showSetup('offline'); return; }
  if (previewSelect) { toolbar.hidden = false; controls(); showEmpty(); return; }
  if (checking || events) return;
  checking = true;
  try {
    const response = await fetch(bridge + '/status', { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    const info = await response.json();
    if (info.app !== 'paper-mirror') throw new Error('Not Paper Mirror');
    if (!info.allowed) { showSetup('other-site'); return; }
    if (servedByBridge) site = info.site ?? null;
    connect();
  } catch {
    showSetup(everConnected ? 'stopped' : 'offline');
  } finally {
    checking = false;
    if (!events) setTimeout(check, 2000);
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
  if (!html) showMessage('Connecting to Paper…');
  events = new EventSource(bridge + '/events');
  events.addEventListener('open', () => { everConnected = true; });
  events.addEventListener('state', (event) => {
    const state = JSON.parse(event.data);
    paused = state.paused;
    interval = state.interval;
    previewState = state.state;
    if (previewState !== 'ready' && !paused) {
      // Keep the last good frame on screen while Paper retries.
      if (previewState === 'unavailable' && html) activity.textContent = messages.unavailable;
      else if (previewState === 'waiting' || previewState === 'select') showEmpty();
      else showMessage(messages[previewState] ?? messages.waiting, previewState !== 'unavailable');
    }
    controls();
  });
  events.addEventListener('frame', (event) => {
    const data = JSON.parse(event.data);
    etag = data.etag;
    html = data.html;
    frame.srcdoc = html;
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

function showMessage(message, clear = false) {
  hideEmpty();
  status.textContent = message;
  status.hidden = false;
  if (clear) {
    frame.hidden = true;
    frame.removeAttribute('srcdoc');
    html = undefined;
    etag = undefined;
  }
}

function controls() {
  toggleLabel.textContent = paused ? 'Resume' : 'Pause';
  toolbar.dataset.paused = String(paused);
  toggle.setAttribute('aria-pressed', String(!paused));
  toggle.disabled = controlling;
  activity.textContent = paused ? 'Paused · Preview held' : `Live · Every ${interval}s`;
  connectionStatus.setAttribute('aria-label', activity.textContent);
  $('#phone').dataset.on = String(Boolean(phone?.on));
}

async function toggleUpdates() {
  if (controlling || !events) return;
  controlling = true;
  controls();
  try {
    const response = await fetch(bridge + '/control/' + (paused ? 'resume' : 'pause'), { method: 'POST', signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('Control unavailable');
    ({ paused, interval } = await response.json());
  } catch {
    activity.textContent = 'Couldn’t change updates. Try again.';
  } finally {
    controlling = false;
    controls();
  }
}

toggle.addEventListener('click', toggleUpdates);
addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
    || event.target.closest('button,input,textarea,select,dialog,[contenteditable=true]')) return;
  event.preventDefault();
  void toggleUpdates();
});
addEventListener('message', (event) => {
  if (event.source === frame.contentWindow && event.data === 'mirror-toggle') void toggleUpdates();
});

// ---------- Phone preview (frames go through this site's /api/relay) ----------

const PHONE_KEY = 'paper-mirror-phone';
let phone = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(PHONE_KEY));
    return saved && /^[\w-]{43}$/.test(saved.id) && /^[\w-]{43}$/.test(saved.key) ? saved : null;
  } catch { return null; }
})();
let pushing = false;
let pushQueued = false;
let lastTouch = 0;
const dialog = $('#phone-dialog');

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
  return response.json().catch(() => ({}));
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
    const sentEtag = etag;
    await relay({ id: phone.id, key: phone.key, etag: sentEtag, data: await gzipBase64(html) });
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
  if (!phone) phone = { id: randomId(), key: randomId(), on: true };
  phone.on = true;
  savePhone();
  $('#phone-link').textContent = phoneLink();
  $('#phone-qr').src = await QRCode.toDataURL(phoneLink(), { width: 464, margin: 1, color: { dark: '#191a19', light: '#ffffff' } });
  phoneError(null);
  if (!dialog.open) dialog.showModal();
  controls();
  void pushToPhone();
}

$('#phone').addEventListener('click', () => void openPhone());
$('#phone-stop').addEventListener('click', () => {
  if (phone) {
    phone.on = false;
    savePhone();
    relay({ id: phone.id, key: phone.key, stop: true }).catch(() => {});
  }
  dialog.close();
  controls();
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

controls();
check();
requestAnimationFrame(() => requestAnimationFrame(() => { $('.os-switch').dataset.ready = 'true'; }));
