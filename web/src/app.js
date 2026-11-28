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

const copy = {
  mac: {
    open: 'Open Terminal.</strong> Press <kbd>⌘</kbd> <kbd>Space</kbd>, type <em>Terminal</em>, and press <kbd>Return</kbd>.',
    paste: 'Paste this line and press <kbd>Return</kbd>.',
    install: '<strong>That’s it.</strong> The helper now starts by itself when you log in, so you can close Terminal. macOS may show a “Background Items Added” notice.',
    app: 'Terminal',
  },
  windows: {
    open: 'Open PowerShell.</strong> Press the <kbd>Windows</kbd> key, type <em>PowerShell</em>, and press <kbd>Enter</kbd>.',
    paste: 'Paste this line and press <kbd>Enter</kbd>.',
    install: '<strong>That’s it.</strong> The helper now starts by itself when you sign in to Windows, so you can close PowerShell.',
    app: 'PowerShell',
  },
};
let setupOs = /Windows/i.test(navigator.userAgent) ? 'windows' : 'mac';
let setupMode = 'install';

function renderSetup() {
  const origin = site ?? location.origin;
  const text = copy[setupOs];
  const install = setupMode === 'install';
  for (const os of ['mac', 'windows']) {
    const tab = $(`#tab-${os}`);
    tab.setAttribute('aria-selected', String(os === setupOs));
    tab.tabIndex = os === setupOs ? 0 : -1;
  }
  $('#steps').setAttribute('aria-labelledby', `tab-${setupOs}`);
  $('#step-open').innerHTML = '<strong>' + text.open;
  $('#step-paste').innerHTML = text.paste;
  $('#command').textContent = startCommand(setupOs, origin, install);
  $('#step-after').innerHTML = install ? text.install : '<strong>Keep the window open.</strong> This page connects by itself.';
  $('#note-node').textContent = install
    ? 'It downloads its own copy of Node.js from nodejs.org (about 30–50 MB) into a folder in your home, so system updates can’t break it. Nothing else is installed.'
    : 'The first time, it downloads a private copy of Node.js from nodejs.org (about 30–50 MB). If Node.js 22 or newer is already installed, it uses that.';
  $('#uninstall-app').textContent = text.app;
  $('#uninstall-command').textContent = setupOs === 'windows' ? WINDOWS_UNINSTALL : MAC_UNINSTALL;
}

for (const os of ['mac', 'windows']) {
  $(`#tab-${os}`).addEventListener('click', () => { setupOs = os; renderSetup(); });
  $(`#tab-${os}`).addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    setupOs = os === 'mac' ? 'windows' : 'mac';
    renderSetup();
    $(`#tab-${setupOs}`).focus();
  });
}
for (const radio of document.querySelectorAll('input[name="mode"]')) {
  radio.addEventListener('change', () => { setupMode = radio.value; renderSetup(); });
}
const isSafari = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS/.test(navigator.userAgent);
$('#safari-note').classList.toggle('highlight', isSafari);

function showSetup(reason) {
  closeEvents();
  frame.hidden = true;
  toolbar.hidden = true;
  status.hidden = true;
  setup.hidden = false;
  document.body.dataset.view = 'setup';
  renderSetup();
  $('#setup-title').textContent = reason === 'other-site'
    ? 'Paper Mirror is running for a different site'
    : reason === 'stopped' ? 'The Paper Mirror helper stopped' : 'Set up Paper Mirror on this computer';
  $('#setup-lead').textContent = reason === 'other-site'
    ? 'A helper is already running, but for another mirror site. Close its terminal window, or remove it with the line under “Remove the helper”, then set it up again below.'
    : reason === 'stopped'
      ? 'Its terminal window was closed or it was stopped. Install it once so it starts by itself, or run it again just this time.'
      : 'Paper only shares designs with apps running on your computer, so Paper Mirror uses a small helper. There’s no account and no app to download.';
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const text = $('#' + button.dataset.copy).textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren($('#' + button.dataset.copy));
    button.textContent = setupOs === 'windows' ? 'Press Ctrl+C' : 'Press ⌘C';
  }
  setTimeout(() => { button.textContent = 'Copy'; }, 1600);
});

// ---------- Finding and connecting to the helper ----------

let checking = false;
let everConnected = false;

async function check() {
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
    pushToPhone();
  });
  events.addEventListener('ping', () => touchPhone());
  events.addEventListener('error', () => {
    // The helper stopped (terminal closed). Show the setup page until it's back.
    closeEvents();
    check();
  });
}

function showMessage(message, clear = false) {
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
