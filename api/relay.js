import { createHash } from 'node:crypto';
import { getStore } from './_lib/store.js';

// The computer's mirror tab POSTs gzipped frames here; the phone page GETs them.
// - `id` is the phone link's secret (in the QR code). Only its hash is used as a key.
// - `key` is a second secret only the computer has. The first write claims the id,
//   so someone holding just the phone link can read but never write.
// The computer's tab checks in every 15 seconds. The etag key lives 45 seconds,
// so if the tab closes without saying so, the phone learns within a minute.
// Frames and link ownership expire 30 minutes after the last check-in.

const TTL = 1800;
const LIVE_TTL = 45;
const MAX_DATA = 700_000;
const SECRET = /^[A-Za-z0-9_-]{43}$/;
const LOCAL_ORIGINS = new Set(['http://localhost:47831', 'http://127.0.0.1:47831']);

const hash = (value) => createHash('sha256').update(value).digest('base64url');
const keys = (id) => {
  const base = 'pm:' + hash(id);
  return { owner: base + ':owner', etag: base + ':etag', frame: base + ':frame' };
};

function cors(request) {
  const origin = request.headers.get('origin');
  return origin && LOCAL_ORIGINS.has(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };
}

function json(request, status, body) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(request) },
  });
}

// Phone preview is switched off in the page (PHONE_PREVIEW in web/src/app.js).
// Until it's back, the relay answers nothing, so nobody can store frames on a
// deployment's Redis or host pages under its /p link.
const enabled = () => process.env.PAPER_MIRROR_PHONE_PREVIEW === '1';
const off = (request) => json(request, 404, { message: 'Phone preview is off.' });

const notConfigured = (request) => json(request, 503, {
  message: 'Phone preview needs a free Redis store. In Vercel, open Storage, create an Upstash Redis database, connect it to this project, and redeploy.',
});

export async function GET(request) {
  if (!enabled()) return off(request);
  const id = request.headers.get('x-mirror-id') ?? '';
  if (!SECRET.test(id)) return json(request, 400, { message: 'Invalid link.' });
  const store = getStore();
  if (!store) return notConfigured(request);
  const k = keys(id);
  try {
    const [etag] = await store.run([['GET', k.etag]]);
    if (etag === null) return json(request, 404, { message: 'Nothing shared yet.' });
    if (etag === 'stopped') return json(request, 410, { message: 'Sharing stopped.' });
    if (request.headers.get('if-none-match') === etag) return json(request, 304);
    const [frame] = await store.run([['GET', k.frame]]);
    if (frame === null) return json(request, 404, { message: 'Nothing shared yet.' });
    return new Response(frame, { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ETag: etag } });
  } catch (error) {
    console.error(error);
    return json(request, 502, { message: 'The store is unavailable.' });
  }
}

export async function POST(request) {
  if (!enabled()) return off(request);
  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_DATA + 2000) return json(request, 413, { message: 'This frame is too large for phone preview.' });
    body = JSON.parse(text);
  } catch {
    return json(request, 400, { message: 'Invalid request.' });
  }
  const { id, key } = body ?? {};
  if (typeof id !== 'string' || typeof key !== 'string' || !SECRET.test(id) || !SECRET.test(key)) return json(request, 400, { message: 'Invalid request.' });
  const store = getStore();
  if (!store) return notConfigured(request);
  const k = keys(id);
  const owner = hash(key);
  try {
    const [, current] = await store.run([['SET', k.owner, owner, 'NX', 'EX', TTL], ['GET', k.owner]]);
    if (current !== owner) return json(request, 403, { message: 'This phone link belongs to another computer. Make a new link.' });

    if (body.stop) {
      await store.run([['SET', k.etag, 'stopped', 'EX', TTL], ['DEL', k.frame], ['EXPIRE', k.owner, TTL]]);
      return json(request, 200, { ok: true });
    }
    if (body.touch) {
      const [, live] = await store.run([['EXPIRE', k.owner, TTL], ['EXPIRE', k.etag, LIVE_TTL], ['EXPIRE', k.frame, TTL]]);
      // The etag already expired (the tab was asleep), so ask for the frame again.
      return json(request, 200, { ok: true, resend: live !== 1 });
    }
    const { etag, data } = body;
    if (typeof etag !== 'string' || !/^[\w-]{1,64}$/.test(etag) || typeof data !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(data)) {
      return json(request, 400, { message: 'Invalid frame.' });
    }
    if (data.length > MAX_DATA) return json(request, 413, { message: 'This frame is too large for phone preview.' });
    // Write the frame before its etag so a phone never sees a new etag with an old frame.
    await store.run([
      ['SET', k.frame, JSON.stringify({ etag, data }), 'EX', TTL],
      ['SET', k.etag, etag, 'EX', LIVE_TTL],
      ['EXPIRE', k.owner, TTL],
    ]);
    return json(request, 200, { ok: true });
  } catch (error) {
    console.error(error);
    return json(request, 502, { message: 'The store is unavailable. Try again.' });
  }
}

export function OPTIONS(request) {
  return new Response(null, {
    status: 204,
    headers: { ...cors(request), 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' },
  });
}
