// Frames with Paper shaders have a tag for Paper's shader package
// (/shader-runtime.js). The page fetches the package once, from the address the
// build named after it on the page's own site (the helper, for its local page),
// so the browser keeps it. A preview couldn't keep it: it has no origin, and
// Chrome keeps nothing a page without one loads. So the preview asks the page
// for it ('mirror-need-shaders'), and runs it as its own script, which its
// rules allow by its hash. A preview stays about 100 KB, and the package is
// downloaded once.
const MARKER = '<script src="/shader-runtime.js" data-mirror-runtime defer></script>';
// What the preview finds in its place, to ask for it.
const ASK = '<template data-mirror-runtime></template>';
const FRAME_SCRIPTS = /(<meta http-equiv="Content-Security-Policy" content="[^"]*?script-src )/;
// { path, integrity, frames }, from the build. frames is the hash of the
// previews' own script this page allows.
const RUNTIME = typeof PAPER_MIRROR_SHADERS === 'object' ? PAPER_MIRROR_SHADERS : null;
// A download that takes longer than this is given up (it stalled), and tried
// again: at the next edit, or by itself while a preview waits for it, later
// after each one that failed, and when the network comes back. The next one
// has twice as long, then four times (a slow network).
const LIMIT = 30_000; // it's about 150 KB
const AGAIN = 5_000; // the least time between two tries
const LONGEST = 60_000; // the most a waiting preview's next try waits
// A preview waits this long for it before it shows (frame-update.mjs, SLOW).
// The first to ask while it's on its way waits that long, until a try has
// failed; whoever asks after that is told at once that it isn't here (it's
// stuck or slow), and still gets it when it is.
const SOON = 1000;
let code = null; // the script's text, on its way
let askedAt = 0; // when the first wait for the download on its way started
let failed = 0; // downloads in a row that failed
let failedAt = 0;
let retry; // the next try by itself
const waiting = new Set(); // { take, alive, notYet, who }: who gets it when it's here

export const hasShaders = (html) => html.includes(MARKER);

function download() {
  clearTimeout(retry);
  retry = undefined;
  // Longer after one that failed, in case the network is slow.
  const stop = new AbortController();
  const deadline = setTimeout(() => stop.abort(), LIMIT * Math.min(2 ** failed, 4));
  askedAt = 0;
  const loading = code = fetch(RUNTIME.path, { integrity: RUNTIME.integrity, signal: stop.signal })
    .then((response) => (response.ok ? response.text() : null))
    .catch(() => null)
    .then((text) => {
      clearTimeout(deadline);
      if (text) {
        failed = 0;
        const takers = [...waiting];
        waiting.clear();
        for (const { take, alive } of takers) if (alive()) take(text);
        return text;
      }
      code = null;
      failed++;
      failedAt = Date.now();
      tryLater();
      return null;
    });
  return loading;
}

// Who waits for it and still needs it.
function needed() {
  for (const one of waiting) if (!one.alive()) waiting.delete(one);
  if (!waiting.size) { clearTimeout(retry); retry = undefined; }
  return waiting.size > 0;
}

// While someone waits for it, it's tried again by itself.
function tryLater() {
  if (!needed() || code || retry !== undefined) return;
  const wait = Math.min(AGAIN * 2 ** Math.max(failed - 1, 0), LONGEST);
  retry = setTimeout(() => { retry = undefined; if (!code && needed()) void download(); }, Math.max(0, failedAt + wait - Date.now()));
}
// When the network comes back, at once, but no sooner than a few seconds after
// the last try that failed: it can come and go many times a second.
globalThis.addEventListener?.('online', () => {
  if (!RUNTIME || code || !needed()) return;
  if (Date.now() - failedAt >= AGAIN) { void download(); return; }
  clearTimeout(retry);
  retry = setTimeout(() => { retry = undefined; if (!code && needed()) void download(); }, failedAt + AGAIN - Date.now());
});

// The script's text, or null when it can't be had now: then shaders show their
// base colour until it's here. One try at a time, and a few seconds apart.
export function shaderCode() {
  if (!RUNTIME) return Promise.resolve(null);
  if (code) return code;
  if (failed && Date.now() - failedAt < AGAIN) return Promise.resolve(null);
  return download();
}

// How much longer to wait for the download on its way. Once a try has failed,
// none: the link is bad, so a preview shows its frame at once, and still gets
// the script if this try works.
function patience() {
  if (failed) return 0;
  if (!askedAt) askedAt = Date.now();
  return askedAt + SOON - Date.now();
}

// When the script's here, `take` gets it, once, unless it's no longer `alive`.
// If it can't be had now, `notYet` hears it, once: when a try fails, or when
// the first to wait for the one on its way has waited a second (at once if
// it already has).
function whenHere({ take, alive = () => true, notYet = () => {}, who = null }) {
  const one = { take, alive, notYet, who };
  waiting.add(one);
  let told = false;
  const tell = () => { if (!told && waiting.has(one)) { told = true; notYet(); } };
  const loading = shaderCode();
  if (loading === code) setTimeout(tell, patience());
  void loading.then((text) => {
    if (!waiting.has(one)) return;
    if (!text) { tell(); return; }
    waiting.delete(one);
    if (alive()) take(text);
  });
  tryLater();
}

// A preview asked for it ('mirror-need-shaders'): it gets it once it's here.
// Until then it's told it isn't (null), so that it shows its edits at once, with
// its shaders' base colours. A preview has one ask: its latest.
export function giveShaders(preview) {
  if (!preview) return;
  const say = (text) => preview.postMessage({ mirrorShaders: text }, '*');
  if (!RUNTIME) { say(null); return; }
  dropAsk(preview);
  whenHere({ take: say, alive: () => !preview.closed, notYet: () => say(null), who: preview });
}

// A preview no longer needs it: it shows a frame without shaders
// ('mirror-no-shaders'), or another page in its place.
export function dropAsk(preview) {
  for (const one of waiting) if (one.who === preview) waiting.delete(one);
  needed();
}

// The preview's page, ready to load. Its own script asks for the shaders' script.
// A helper of another version has a script this page doesn't allow, which can't
// ask: its preview gets the script in its page, as before 0.8, if it's here
// soon (as a preview would wait). Otherwise it's shown with its
// shaders' base colours, and `later` gets its page with the script once it's
// here, while it's still `alive`.
export async function withRuntime(html, later = null, alive = () => true) {
  if (!RUNTIME || !hasShaders(html)) return html;
  if (RUNTIME.frames && html.includes(RUNTIME.frames)) {
    void shaderCode(); // on its way before the preview asks
    return allowed(html.replace(MARKER, ASK));
  }
  const text = await Promise.race([shaderCode(), new Promise((done) => setTimeout(done, patience(), null))]);
  if (text) return withCode(html, text);
  if (later) whenHere({ take: (code) => later(withCode(html, code)), alive });
  return html;
}

const withCode = (html, text) => allowed(html.replace(MARKER, () => `<script>${text}</script>`));

// The helper can be from an older deploy than this page (installed helpers
// update within minutes), with another version of the script.
function allowed(page) {
  const hash = `'${RUNTIME.integrity}'`;
  return page.includes(hash) ? page : page.replace(FRAME_SCRIPTS, (start) => `${start}${hash} `);
}
