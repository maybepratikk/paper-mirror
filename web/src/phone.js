import { gunzipBase64 } from './relay-codec.js';
import { dropAsk, giveShaders, withRuntime } from './frame-runtime.js';

const POLL_MS = 2000;
const id = location.hash.slice(1);
const frame = document.querySelector('#design');
const status = document.querySelector('#status');
const message = document.querySelector('#message');
const badge = document.querySelector('#badge');
const badgeText = document.querySelector('#badge-text');
let etag;
let timer;
let polling = false;
let shown = false;

function show(text, state) {
  status.dataset.state = state;
  badge.dataset.state = state;
  if (shown) {
    // Keep the last frame visible and say what's happening in a small badge.
    badgeText.textContent = text;
    badge.hidden = state === 'live';
  } else {
    message.textContent = text;
    status.hidden = false;
  }
}

async function poll() {
  if (polling || document.hidden) return;
  polling = true;
  clearTimeout(timer);
  try {
    const response = await fetch('/api/relay', {
      headers: { 'X-Mirror-Id': id, ...(etag ? { 'If-None-Match': etag } : {}) },
      cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    if (response.status === 200) {
      const { etag: next, data } = await response.json();
      const html = await gunzipBase64(data);
      etag = next;
      // From a helper of another version, it can come again with the shaders' script.
      const page = await withRuntime(html, (ready) => { frame.srcdoc = ready; }, () => etag === next);
      // The preview it replaces needs nothing more: this one asks for itself.
      dropAsk(frame.contentWindow);
      frame.srcdoc = page;
      frame.hidden = false;
      status.hidden = true;
      shown = true;
      show('Live', 'live');
    } else if (response.status === 304) {
      show('Live', 'live');
    } else if (response.status === 410 || (response.status === 404 && shown)) {
      show('Your computer stopped sharing. Open the mirror tab on your computer to continue.', 'stopped');
    } else if (response.status === 404) {
      show('Waiting for your computer. Open your mirror link there and keep the tab open.', 'waiting');
    } else if (response.status === 503) {
      show('Phone preview isn’t set up on this site yet. See the README to add a free Redis store.', 'stopped');
    } else {
      throw new Error('Relay unavailable');
    }
  } catch {
    show('Connection lost. Retrying…', 'waiting');
  } finally {
    polling = false;
    timer = setTimeout(poll, POLL_MS);
  }
}

// The preview asks for the shaders' script: this page keeps it, so a new
// frame doesn't download it again.
addEventListener('message', (event) => {
  if (event.source !== frame.contentWindow) return;
  if (event.data === 'mirror-need-shaders') giveShaders(event.source);
  if (event.data === 'mirror-no-shaders') dropAsk(event.source);
});

if (!/^[\w-]{43}$/.test(id)) {
  show('This link is incomplete. Scan the QR code from the mirror tab on your computer.', 'stopped');
} else {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void poll(); });
  void poll();
}
