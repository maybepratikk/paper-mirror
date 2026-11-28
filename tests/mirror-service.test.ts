import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMirrorService } from '../apps/mirror/service.mjs';

const token = 'test-pairing-credential-12345678901234567890';
let service;
afterEach(async () => { await service?.close(); });

describe('companion preview service', () => {
  it('serves a stable bookmark credential and starts without calling Paper', async () => {
    const connect = vi.fn(async () => { throw new Error('No Paper in this test'); });
    const options = { token, assetsUrl: new URL('../apps/mirror/', import.meta.url), paperFactory: () => ({ connect }) };
    service = await createMirrorService(options);
    const port = await service.listen('127.0.0.1');
    const origin = 'http://127.0.0.1:' + port;
    const headers = { Authorization: 'Bearer ' + token };
    expect((await fetch(origin)).status).toBe(200);
    expect((await fetch(origin + '/frame')).status).toBe(401);
    expect((await fetch(origin + '/frame', { headers })).headers.get('X-Mirror-Paused')).toBe('true');
    expect(connect).not.toHaveBeenCalled();
    expect((await fetch(origin + '/local-session')).status).toBe(403);
    service.setInterval(20);
    const resumed = await fetch(origin + '/control/resume', { method: 'POST', headers });
    expect(await resumed.json()).toEqual({ paused: false, interval: 20 });
    await vi.waitFor(() => expect(connect).toHaveBeenCalledTimes(1));
    await fetch(origin + '/control/pause', { method: 'POST', headers });
    await service.close();
    service = await createMirrorService(options);
    expect(await service.listen('127.0.0.1', port)).toBe(port);
    const frame = await fetch(origin + '/frame', { headers });
    expect(frame.status).toBe(202);
    expect(frame.headers.get('X-Mirror-Paused')).toBe('true');
    expect(connect).toHaveBeenCalledTimes(1);
    expect((await fetch(origin + '/InterVariable.ttf')).headers.get('Content-Type')).toBe('font/ttf');
  });

  it('only bootstraps local bookmarks for the installed companion', async () => {
    service = await createMirrorService({ token, assetsUrl: new URL('../apps/mirror/', import.meta.url),
      localBootstrap: true });
    const port = await service.listen('127.0.0.1');
    const url = 'http://localhost:' + port + '/local-session';
    expect((await (await fetch(url)).json()).token).toBe(token);
    expect((await fetch(url, { headers: { 'Sec-Fetch-Site': 'cross-site' } })).status).toBe(403);
    expect((await fetch(url, { headers: { Origin: 'https://example.com' } })).status).toBe(403);
    expect(service.paused).toBe(true);
  });
});
