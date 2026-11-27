const token = location.hash.slice(1) || sessionStorage.getItem('paper-mirror-token');
if (location.hash && token) {
  sessionStorage.setItem('paper-mirror-token', token);
  history.replaceState(null, '', location.pathname);
}

const frame = document.querySelector('#design');
const status = document.querySelector('#status');
let etag;
const messages = {
  waiting: 'Connecting to Paper…',
  clipboard: 'Copy a frame in Paper with Option+R, then press Enter in Paper Mirror’s Terminal.',
  select: 'Select a frame in Paper.',
  rendering: 'Loading selection…',
  'open-paper': 'Open a design file in Paper Desktop.',
  unavailable: 'Paper could not render the selection. Retrying…',
};

function showStatus(message) {
  status.textContent = message;
  status.hidden = false;
  frame.hidden = true;
  frame.removeAttribute('srcdoc');
  etag = undefined;
}

async function refresh() {
  try {
    const response = await fetch('/frame', {
      headers: { Authorization: `Bearer ${token}`, ...(etag ? { 'If-None-Match': etag } : {}) },
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401) {
      showStatus('This session link has expired. Open the latest link from the Mac.');
      return;
    }
    if (response.status === 304) {
      setTimeout(refresh, 850);
      return;
    }
    if (response.status === 202) {
      const { state } = await response.json();
      showStatus(messages[state] ?? messages.waiting);
    } else if (response.ok) {
      if (!response.headers.get('Content-Type')?.startsWith('text/html')) throw new Error('Preview unavailable');
      frame.srcdoc = await response.text();
      etag = response.headers.get('ETag');
      frame.hidden = false;
      status.hidden = true;
    } else {
      throw new Error('Preview unavailable');
    }
  } catch {
    showStatus('Connection lost. Check that Paper Mirror is running on the Mac.');
  }
  setTimeout(refresh, 850);
}

if (token) void refresh();
else showStatus('Open the session link from the Mac.');
