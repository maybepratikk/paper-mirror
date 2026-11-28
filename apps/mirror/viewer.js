let token = location.hash.slice(1) || sessionStorage.getItem('paper-mirror-token');
if (location.hash && token) {
  sessionStorage.setItem('paper-mirror-token', token);
  history.replaceState(null, '', location.pathname);
}

const frame = document.querySelector('#design');
const status = document.querySelector('#status');
const toggle = document.querySelector('#toggle');
const activity = document.querySelector('#activity');
const connectionStatus = document.querySelector('#connection-status');
const toolbar = document.querySelector('.controls');
const toggleLabel = document.querySelector('#toggle-label');
let etag;
let paused = true;
let interval = 10;
let timer;
let refreshing = false;
let controlling = false;
let terminal = false;
let controlRevision = 0;
const messages = {
  waiting: 'Select a frame in Paper and press Space to start.',
  select: 'Select a frame in Paper.',
  rendering: 'Loading selection…',
  'open-paper': 'Open a design file in Paper Desktop.',
  unavailable: 'Paper could not render the selection. Retrying…',
};

function controls() {
  toggleLabel.textContent = paused ? 'Resume' : 'Pause';
  toolbar.dataset.paused = String(paused);
  toggle.setAttribute('aria-pressed', String(!paused));
  toggle.disabled = controlling || terminal || !token;
  activity.textContent = paused ? 'Paused · Preview held' : 'Live · Every ' + interval + 's';
  connectionStatus.setAttribute('aria-label', activity.textContent);
}

function showStatus(message, clear = false) {
  status.textContent = message;
  status.hidden = false;
  if (clear || !etag) {
    frame.hidden = true;
    frame.removeAttribute('srcdoc');
    etag = undefined;
  }
}

async function refresh() {
  if (refreshing || terminal) return;
  refreshing = true;
  const revision = controlRevision;
  clearTimeout(timer);
  try {
    const response = await fetch('/frame', {
      headers: { Authorization: 'Bearer ' + token, ...(etag ? { 'If-None-Match': etag } : {}) },
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401) {
      terminal = true;
      showStatus('This session link has expired. Open the latest link from the Mac.', true);
      return;
    }
    // A control response takes precedence over an older in-flight frame request.
    if (!controlling && revision === controlRevision) {
      paused = response.headers.get('X-Mirror-Paused') === 'true';
      interval = Number(response.headers.get('X-Mirror-Interval')) || 10;
    }
    if (response.status === 304) return;
    if (response.status === 202) {
      const { state } = await response.json();
      if (!paused) showStatus(messages[state] ?? messages.waiting);
    } else if (response.ok) {
      if (!response.headers.get('Content-Type')?.startsWith('text/html')) throw new Error('Preview unavailable');
      const html = await response.text();
      if (!paused) {
        frame.srcdoc = html;
        etag = response.headers.get('ETag');
        frame.hidden = false;
        status.hidden = true;
      }
    } else {
      throw new Error('Preview unavailable');
    }
  } catch {
    showStatus('Connection lost. Check that Paper Mirror is running on the Mac.');
  } finally {
    refreshing = false;
    controls();
    if (!terminal) timer = setTimeout(refresh, 1000);
  }
}

async function toggleUpdates() {
  if (controlling || terminal || !token) return;
  controlling = true;
  controlRevision++;
  const target = !paused;
  controls();
  try {
    const response = await fetch('/control/' + (target ? 'pause' : 'resume'), {
      method: 'POST', headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error('Control unavailable');
    const state = await response.json();
    paused = state.paused;
    interval = state.interval;
    if (!paused && !etag) showStatus('Loading selected frame…');
  } catch {
    activity.textContent = 'Could not change updates. Try again.';
    return;
  } finally {
    controlling = false;
    controls();
  }
  void refresh();
}

toggle.addEventListener('click', toggleUpdates);
addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
    || event.target.closest('button,input,textarea,select,[contenteditable=true]')) return;
  event.preventDefault();
  void toggleUpdates();
});
addEventListener('message', (event) => {
  if (event.source === frame.contentWindow && event.data === 'mirror-toggle') void toggleUpdates();
});
addEventListener('pagehide', () => {
  clearTimeout(timer);
  if (!token || terminal) return;
  // Best effort on close/navigation. The server's viewer lease also expires
  // if the browser exits before it can deliver this request.
  void fetch('/control/pause', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    keepalive: true,
  }).catch(() => {});
});
addEventListener('pageshow', (event) => {
  if (event.persisted && token) void refresh();
});
async function initialize() {
  if (!token && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    try {
      const response = await fetch('/local-session');
      if (response.ok) {
        const session = await response.json();
        if (/^[A-Za-z0-9_-]{43}$/.test(session.token)) token = session.token;
      }
    } catch { /* The regular pairing link remains available. */ }
  }
  controls();
  if (token) void refresh();
  else showStatus('Open the session link from the Mac.');
}
void initialize();
