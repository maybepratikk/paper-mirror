import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from 'node:http';
import { createBridge } from '../bridge/service.mjs';

const site = 'https://mirror.example.com';
let bridge;
afterEach(async () => { await bridge?.close(); bridge = undefined; });

function fakePaper(canRead) {
  const calls = [];
  const guard = (name) => { if (!canRead()) throw new Error('paused'); calls.push(name); };
  return {
    calls,
    async connect() { guard('connect'); },
    async basicInfo() {
      guard('basic');
      return { fileId: 'file', pageId: 'p', tokenHash: 't', nodeCount: 3, tokens: [], artboards: [{ id: 'frame', name: 'Home', width: 390, height: 844, childCount: 1 }] };
    },
    async selection() {
      guard('selection');
      return { fileId: 'file', selectedNodes: [{ id: 'frame', component: 'Frame', artboardId: null, width: 390, height: 844 }] };
    },
    async render() { guard('render'); return { html: '<!doctype html><p>Hi</p>' }; },
  };
}

async function start() {
  let paper;
  bridge = createBridge({ sites: [site], paperFactory: (canRead) => (paper = fakePaper(canRead)) });
  const port = await bridge.listen(0);
  return { port, paper, base: `http://127.0.0.1:${port}` };
}

// Reads server-sent events until `count` arrive or `until(event)` is true, then closes the stream.
function readEvents(port, count, headers = { Origin: site }, until = (_event) => false) {
  return new Promise((resolve, reject) => {
    const events = [];
    const req = request({ host: '127.0.0.1', port, path: '/events', headers }, (res) => {
      if (res.statusCode !== 200) { resolve({ status: res.statusCode, events }); req.destroy(); return; }
      let buffer = '';
      res.on('data', (chunk) => {
        buffer += chunk;
        let index;
        while ((index = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, index);
          buffer = buffer.slice(index + 2);
          const event = /^event: (.*)$/m.exec(block)?.[1];
          const data = /^data: (.*)$/m.exec(block)?.[1];
          if (event) events.push({ event, data: JSON.parse(data) });
          if (events.length >= count || (event && until(event))) {
            resolve({ status: 200, events, cors: res.headers['access-control-allow-origin'] });
            req.destroy();
            return;
          }
        }
      });
    });
    req.on('error', (error) => { if (error.code !== 'ECONNRESET') reject(error); });
    req.end();
  });
}

describe('bridge', () => {
  it('lets any page see that it is running, but tells other sites they are not allowed', async () => {
    const { base } = await start();
    const mine = await fetch(base + '/status', { headers: { Origin: site } });
    expect(mine.headers.get('access-control-allow-origin')).toBe('*');
    expect(await mine.json()).toMatchObject({ app: 'paper-mirror', allowed: true, site });
    const other = await (await fetch(base + '/status', { headers: { Origin: 'https://evil.example' } })).json();
    expect(other).toEqual({ app: 'paper-mirror', version: 'dev', allowed: false });
  });

  it('rejects other origins, cross-site requests without an Origin, and foreign Host headers', async () => {
    const { base, port, paper } = await start();
    expect((await readEvents(port, 1, { Origin: 'https://evil.example' })).status).toBe(403);
    expect((await readEvents(port, 1, { 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403);
    expect((await fetch(base + '/control/pause', { method: 'POST', headers: { Origin: 'https://evil.example' } })).status).toBe(403);
    const rebound = await new Promise((resolve) => {
      request({ host: '127.0.0.1', port, path: '/status', headers: { Host: `attacker.example:${port}` } }, (res) => resolve(res.statusCode)).end();
    });
    expect(rebound).toBe(400);
    expect(paper.calls).toEqual([]);
  });

  it('opens its own page however you get there, but keeps the live parts to itself', async () => {
    const assets = new Map([
      ['/index.html', { mime: 'text/html; charset=utf-8', bytes: Buffer.from('<!doctype html><p>Mirror</p>') }],
      ['/InterVariable.ttf', { mime: 'font/ttf', bytes: Buffer.from('font') }],
    ]);
    let paper;
    bridge = createBridge({ sites: [], assets, paperFactory: (canRead) => (paper = fakePaper(canRead)) });
    const port = await bridge.listen(0);
    const send = (method: string, path: string, headers: Record<string, string>) => new Promise<{ status?: number, csp?: string }>((resolve) => {
      const req = request({ host: '127.0.0.1', port, method, path, headers: { Host: `localhost:${port}`, ...headers } }, (res) => {
        resolve({ status: res.statusCode, csp: res.headers['content-security-policy'] as string | undefined });
        req.destroy();
      });
      req.on('error', () => {});
      req.end();
    });
    const page = { 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Dest': 'document' };
    // Typed or opened from the terminal (none), a link in a chat or on the setup
    // page (cross-site), a page on another localhost port (same-site), a reload.
    for (const site of ['none', 'cross-site', 'same-site', 'same-origin']) {
      expect((await send('GET', '/', { ...page, 'Sec-Fetch-Site': site })).status).toBe(200);
    }
    // It can't be shown inside another site's page.
    expect((await send('GET', '/', { ...page, 'Sec-Fetch-Site': 'cross-site' })).csp).toContain("frame-ancestors 'none'");
    expect((await send('GET', '/InterVariable.ttf', { 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Dest': 'font', 'Sec-Fetch-Site': 'same-origin' })).status).toBe(200);

    // Another site still can't open the stream or press the controls.
    expect((await send('GET', '/events', { ...page, 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403);
    expect((await send('GET', '/events', { 'Sec-Fetch-Mode': 'no-cors', 'Sec-Fetch-Dest': 'image', 'Sec-Fetch-Site': 'same-site' })).status).toBe(403);
    expect((await send('POST', '/control/pause', { 'Sec-Fetch-Site': 'cross-site', Origin: 'https://evil.example' })).status).toBe(403);
    expect(paper.calls).toEqual([]);
  });

  it('answers malformed paths with an error instead of stopping', async () => {
    const { base, port } = await start();
    for (const path of ['//', '///', '//%']) {
      const status = await new Promise((resolve) => {
        request({ host: '127.0.0.1', port, path, headers: { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' } }, (res) => resolve(res.statusCode)).end();
      });
      expect(status).toBe(400);
    }
    expect((await fetch(base + '/status')).status).toBe(200);
  });

  it('reads Paper only while a preview tab is connected', async () => {
    const { port, paper } = await start();
    expect(paper.calls).toEqual([]);
    const { events, cors } = await readEvents(port, 50, undefined, (event) => event === 'frame');
    expect(cors).toBe(site);
    const frame = events.find((e) => e.event === 'frame');
    expect(frame.data.html).toContain('<p>Hi</p>');
    expect(events.at(-1).event).toBe('frame');
    await vi.waitFor(() => expect(bridge.viewers).toBe(0));
    const callsAfterClose = paper.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(paper.calls.length).toBe(callsAfterClose);
    expect(paper.calls.slice(0, 4)).toEqual(['connect', 'basic', 'selection', 'basic']);
    expect(paper.calls).toContain('render');
  });

  it('pauses and resumes for the allowed site', async () => {
    const { base } = await start();
    const paused = await fetch(base + '/control/pause', { method: 'POST', headers: { Origin: site } });
    expect(paused.headers.get('access-control-allow-origin')).toBe(site);
    expect(await paused.json()).toMatchObject({ paused: true });
    expect(await (await fetch(base + '/control/resume', { method: 'POST', headers: { Origin: site } })).json()).toMatchObject({ paused: false });
  });

  it('answers Chrome private-network preflights for the allowed site only', async () => {
    const { base } = await start();
    const ok = await fetch(base + '/events', { method: 'OPTIONS', headers: { Origin: site, 'Access-Control-Request-Private-Network': 'true' } });
    expect(ok.status).toBe(204);
    expect(ok.headers.get('access-control-allow-private-network')).toBe('true');
    expect((await fetch(base + '/events', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } })).status).toBe(403);
  });
});

describe('updates offered in the toolbar', () => {
  async function startWith(onUpdate) {
    bridge = createBridge({ sites: [site], paperFactory: (canRead) => fakePaper(canRead), onUpdate });
    const port = await bridge.listen(0);
    return `http://127.0.0.1:${port}`;
  }
  const post = (base, path) => fetch(base + path, { method: 'POST', headers: { Origin: site } });

  it('reports an available update in the state', async () => {
    const base = await startWith(() => {});
    expect((await (await post(base, '/control/refresh')).json()).update).toBeNull();
    bridge.setUpdate({ version: '9.9.9', canInstall: true });
    expect((await (await post(base, '/control/refresh')).json()).update).toEqual({ version: '9.9.9', canInstall: true });
  });

  it('updates on click only when a launcher can restart the helper', async () => {
    const onUpdate = vi.fn();
    const base = await startWith(onUpdate);
    expect((await post(base, '/control/update')).status).toBe(404);
    bridge.setUpdate({ version: '9.9.9', canInstall: false });
    expect((await post(base, '/control/update')).status).toBe(404);
    bridge.setUpdate({ version: '9.9.9', canInstall: true });
    expect((await post(base, '/control/update')).status).toBe(200);
    await new Promise((done) => setTimeout(done, 150));
    expect(onUpdate).toHaveBeenCalledOnce();
  });

  it('refuses update requests from other sites', async () => {
    const onUpdate = vi.fn();
    const base = await startWith(onUpdate);
    bridge.setUpdate({ version: '9.9.9', canInstall: true });
    expect((await fetch(base + '/control/update', { method: 'POST', headers: { Origin: 'https://evil.example' } })).status).toBe(403);
    await new Promise((done) => setTimeout(done, 150));
    expect(onUpdate).not.toHaveBeenCalled();
  });
});

describe('applying updates when a tab opens', () => {
  it('tells the helper each time a preview tab connects', async () => {
    const onViewer = vi.fn();
    bridge = createBridge({ sites: [site], paperFactory: (canRead) => fakePaper(canRead), onViewer });
    const port = await bridge.listen(0);
    await readEvents(port, 1);
    await readEvents(port, 1);
    expect(onViewer).toHaveBeenCalledTimes(2);
  });

  it('passes an update being installed on to the page', async () => {
    bridge = createBridge({ sites: [site], paperFactory: (canRead) => fakePaper(canRead) });
    const port = await bridge.listen(0);
    bridge.setUpdate({ version: '9.9.9', canInstall: true, installing: true });
    const { events: [state] } = await readEvents(port, 1);
    expect(state.data.update).toEqual({ version: '9.9.9', canInstall: true, installing: true });
  });
});

describe('after Paper closes', () => {
  it('a reloaded tab gets "Select a frame", not the last frame', async () => {
    const { ClosedError } = await import('../bridge/paper.mjs');
    let closed = false;
    const paper = (canRead) => {
      const base = fakePaper(canRead);
      const check = () => { if (closed) throw new ClosedError("Paper Desktop isn't running."); };
      return { ...base, async basicInfo(...args) { check(); return base.basicInfo(...args); }, async selection() { check(); return base.selection(); } };
    };
    bridge = createBridge({ sites: [site], paperFactory: paper });
    const port = await bridge.listen(0);
    const first = await readEvents(port, 10, undefined, (event) => event === 'frame');
    expect(first.events.some((e) => e.event === 'frame')).toBe(true);

    closed = true;
    const watching = readEvents(port, 20, undefined, (event) => event === 'state');
    await watching;
    await new Promise((done) => setTimeout(done, 3500)); // the next free check notices Paper is gone
    const reload = await readEvents(port, 3, undefined, (event) => event === 'ping');
    expect(reload.events.every((e) => e.event !== 'state' || e.data.target === null)).toBe(true);
    expect(reload.events.some((e) => e.event === 'state' && e.data.state === 'select')).toBe(true);
    expect(reload.events.some((e) => e.event === 'frame')).toBe(false);
  }, 15_000);

  it('a tab opened after Paper quit while no tab was open never gets the old frame', async () => {
    const { ClosedError } = await import('../bridge/paper.mjs');
    let closed = false;
    const paper = (canRead) => {
      const base = fakePaper(canRead);
      const check = () => { if (closed) throw new ClosedError("Paper Desktop isn't running."); };
      return { ...base, async basicInfo(...args) { check(); return base.basicInfo(...args); }, async selection() { check(); return base.selection(); } };
    };
    bridge = createBridge({ sites: [site], paperFactory: paper });
    const port = await bridge.listen(0);
    await readEvents(port, 10, undefined, (event) => event === 'frame'); // a tab shows a frame, then closes
    closed = true; // Paper quits while no tab is open: nothing is watching
    const reopened = await readEvents(port, 6, undefined, (event) => event === 'ping');
    expect(reopened.events.some((e) => e.event === 'frame')).toBe(false);
    expect(reopened.events.every((e) => e.event !== 'state' || e.data.target === null)).toBe(true);
  }, 20_000);
});
