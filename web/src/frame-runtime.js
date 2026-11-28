// Frames with Paper shaders ask for /shader-runtime.js. The preview iframe is
// sandboxed without an origin, and Chrome won't let such frames load scripts
// from localhost, so the page fetches the runtime once and inlines it. If this
// fails, the frame keeps its <script src>.
const MARKER = '<script src="/shader-runtime.js" data-mirror-runtime defer></script>';
const FRAME_SCRIPTS = /(<meta http-equiv="Content-Security-Policy" content="[^"]*?script-src )/;
let runtime;

async function sha256(code) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

async function load() {
  const response = await fetch('/shader-runtime.js');
  if (!response.ok) return null;
  const code = await response.text();
  // Allowed by hash. The hash is worked out here because the helper can be from
  // an older deploy than this page (installed helpers update within hours).
  let hash = null;
  try { hash = `'sha256-${await sha256(code)}'`; } catch { /* No WebCrypto: rely on the helper's hash. */ }
  return { code, hash };
}

export async function withRuntime(html) {
  if (!html.includes(MARKER)) return html;
  runtime ??= load().catch(() => null);
  const loaded = await runtime;
  if (!loaded) { runtime = undefined; return html; }
  let page = html.replace(MARKER, () => `<script>${loaded.code}</script>`);
  if (loaded.hash && !page.includes(loaded.hash)) page = page.replace(FRAME_SCRIPTS, (start) => `${start}${loaded.hash} `);
  return page;
}
