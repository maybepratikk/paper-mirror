import { afterEach, describe, expect, it, vi } from 'vitest';

const id = 'a'.repeat(43);
const key = 'b'.repeat(43);
const url = 'https://mirror.example.com/api/relay';

async function load(memory = true) {
  vi.resetModules();
  vi.stubEnv('KV_REST_API_URL', '');
  vi.stubEnv('KV_REST_API_TOKEN', '');
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
  vi.stubEnv('PAPER_MIRROR_MEMORY_STORE', memory ? '1' : '');
  vi.stubEnv('PAPER_MIRROR_PHONE_PREVIEW', '1');
  return import('../api/relay.js');
}
const post = (relay, body, headers = {}) => relay.POST(new Request(url, { method: 'POST', body: JSON.stringify(body), headers }));
const get = (relay, headers = {}) => relay.GET(new Request(url, { headers: { 'X-Mirror-Id': id, ...headers } }));

afterEach(() => vi.unstubAllEnvs());

describe('phone relay', () => {
  it('answers nothing while phone preview is off', async () => {
    const relay = await load();
    vi.stubEnv('PAPER_MIRROR_PHONE_PREVIEW', '');
    expect((await post(relay, { id, key, etag: 'e1', data: 'AAAA' })).status).toBe(404);
    expect((await get(relay)).status).toBe(404);
  });

  it('explains how to set up storage when none is connected', async () => {
    const relay = await load(false);
    const response = await post(relay, { id, key, etag: 'e1', data: 'AAAA' });
    expect(response.status).toBe(503);
    expect((await response.json()).message).toMatch(/Redis/);
  });

  it('stores frames for the phone, answers 304 when unchanged, and 410 after the tab closes', async () => {
    const relay = await load();
    expect((await get(relay)).status).toBe(404);
    expect((await post(relay, { id, key, etag: 'e1', data: 'AAAA' })).status).toBe(200);
    const first = await get(relay);
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ etag: 'e1', data: 'AAAA' });
    expect((await get(relay, { 'If-None-Match': 'e1' })).status).toBe(304);
    expect((await post(relay, { id, key, stop: true })).status).toBe(200);
    expect((await get(relay)).status).toBe(410);
    expect((await post(relay, { id, key, etag: 'e2', data: 'BBBB' })).status).toBe(200);
    expect((await get(relay, { 'If-None-Match': 'e1' })).status).toBe(200);
  });

  it('shows the phone a stopped preview when the computer stops checking in', async () => {
    vi.useFakeTimers();
    try {
      const relay = await load();
      await post(relay, { id, key, etag: 'e1', data: 'AAAA' });
      vi.advanceTimersByTime(30_000);
      expect(await (await post(relay, { id, key, touch: true })).json()).toEqual({ ok: true, resend: false });
      vi.advanceTimersByTime(40_000);
      expect((await get(relay)).status).toBe(200);
      vi.advanceTimersByTime(10_000);
      expect((await get(relay)).status).toBe(404);
      expect(await (await post(relay, { id, key, touch: true })).json()).toEqual({ ok: true, resend: true });
    } finally {
      vi.useRealTimers();
    }
  });

  it('only lets the computer that claimed a link write to it', async () => {
    const relay = await load();
    await post(relay, { id, key, etag: 'e1', data: 'AAAA' });
    const stranger = await post(relay, { id, key: 'c'.repeat(43), etag: 'e9', data: 'ZZZZ' });
    expect(stranger.status).toBe(403);
    expect((await post(relay, { id, key: 'c'.repeat(43), stop: true })).status).toBe(403);
    expect(await (await get(relay)).json()).toMatchObject({ etag: 'e1' });
  });

  it('rejects malformed links, frames, and oversized frames', async () => {
    const relay = await load();
    expect((await relay.GET(new Request(url, { headers: { 'X-Mirror-Id': 'short' } }))).status).toBe(400);
    expect((await post(relay, { id, key, etag: 'e1', data: '<script>' })).status).toBe(400);
    // Secrets must be strings: an array would pass the pattern test and then crash the hash.
    expect((await post(relay, { id: [id], key, etag: 'e1', data: 'AAAA' })).status).toBe(400);
    expect((await post(relay, { id, key: [key], etag: 'e1', data: 'AAAA' })).status).toBe(400);
    expect((await post(relay, { id, key, etag: 'e1', data: 'A'.repeat(700_004) })).status).toBe(413);
  });

  it('allows the bridge’s local page to post, and no other origin', async () => {
    const relay = await load();
    const local = await post(relay, { id, key, etag: 'e1', data: 'AAAA' }, { Origin: 'http://localhost:47831' });
    expect(local.headers.get('access-control-allow-origin')).toBe('http://localhost:47831');
    const other = await post(relay, { id, key, etag: 'e1', data: 'AAAA' }, { Origin: 'https://evil.example' });
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
  });
});
