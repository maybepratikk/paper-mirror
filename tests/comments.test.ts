import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanComment, createComments } from '../bridge/comments.mjs';
import { createBridge } from '../bridge/service.mjs';
import { createStore } from '../bridge/store.mjs';

const comment = (overrides = {}) => ({ id: 'c1', frame: '1A-0', frameName: 'Home', node: '1B-0', at: [0.2, 0.5], n: 1, text: 'Bigger title', state: 'draft', html: '<h1>Hi</h1>', label: 'Hi', layerName: 'Title', ...overrides });

describe('comments for the agent', () => {
  it('keeps only the fields it knows, within limits, and drops empty or broken ones', () => {
    const cleaned = cleanComment({ ...comment(), text: '  Bigger title  ', extra: 'nope', at: [2, -1], state: 'weird' });
    expect(cleaned).toMatchObject({ id: 'c1', text: 'Bigger title', at: [1, 0], state: 'draft' });
    expect(cleaned).not.toHaveProperty('extra');
    expect(cleanComment(comment({ text: '   ' }))).toBeNull();
    expect(cleanComment(comment({ id: '../etc' }))).toBeNull();
    expect(cleanComment(null)).toBeNull();
    // An undo keeps only its words and note, within limits.
    expect(cleanComment(comment({ undo: { text: 'Bigger title', note: 'x'.repeat(3000), extra: 1 } })).undo).toEqual({ text: 'Bigger title', note: 'x'.repeat(2000) });
    expect(cleanComment(comment({ undo: 'nope' })).undo).toBeNull();
    expect(cleanComment(comment({ layerName: 'x'.repeat(300) })).layerName).toHaveLength(200);
    // Where on the frame it was clicked, for when its layer is deleted.
    expect(cleanComment(comment({ spot: [0.25, 1.5] })).spot).toEqual([0.25, 1]);
    expect(cleanComment(comment({ spot: [0.25, 'x'] }))).not.toHaveProperty('spot');
    expect(cleanComment(comment())).not.toHaveProperty('spot');
    // How the mirror showed it, within limits.
    expect(cleanComment(comment({ seen: { window: 390.4, fit: true, frame: 390, design: 1440, scale: 0.4166666, layer: [342, 96], extra: 1 } })).seen)
      .toEqual({ window: 390, fit: true, frame: 390, design: 1440, scale: 0.417, layer: [342, 96] });
    expect(cleanComment(comment({ seen: { window: 1600, fit: false, frame: 'x', scale: 3, layer: [1] } })).seen).toEqual({ window: 1600, fit: false, frame: null, design: null, scale: 1, layer: null });
    expect(cleanComment(comment({ seen: { fit: true } }))).not.toHaveProperty('seen');
    // The other layers it's about: ten at most, each checked like its own.
    const many = Array.from({ length: 12 }, (_, i) => ({ node: `2${i}-0`, html: 'h'.repeat(5000), label: 'l'.repeat(400), layerName: 'n'.repeat(300), style: 'x' }));
    const layers = cleanComment(comment({ layers: [{ node: 'not an id!' }, 'nope', null, ...many] })).layers;
    expect(layers).toHaveLength(10);
    expect(layers[0]).toEqual({ node: '20-0', html: 'h'.repeat(4000), label: 'l'.repeat(300), layerName: 'n'.repeat(200) });
    expect(cleanComment(comment()).layers).toEqual([]);
    expect(cleanComment(comment({ layers: 'nope' })).layers).toEqual([]);
  });

  it('saves them per Paper file and sends only the drafts, all at once', () => {
    const batches = [];
    const comments = createComments({ store: createStore(), onSent: (batch) => batches.push(batch) });
    comments.save('file-a', [comment(), comment({ id: 'c2', n: 2, state: 'sent', sentAt: 1 })]);
    comments.save('file-b', [comment({ id: 'c3' })]);
    const { comments: after, sent } = comments.send('file-a');
    expect(sent).toBe(1);
    expect(after.map((c) => c.state)).toEqual(['sent', 'sent']);
    expect(batches).toEqual([{ fileId: 'file-a', comments: [expect.objectContaining({ id: 'c1', state: 'sent' })] }]);
    expect(comments.list('file-b')[0].state).toBe('draft');
    expect(comments.send('file-a').sent).toBe(0); // nothing new to send
    expect(batches).toHaveLength(1);
  });

  it('asks for a prototype of the selected frames by itself, and keeps only its links', () => {
    const batches = [];
    const comments = createComments({ store: createStore(), onSent: (batch) => batches.push(batch) });
    comments.save('f1', [comment()]);
    const screens = [{ node: '1A-0', name: 'Home' }, { node: '2A-0', name: 'Sign in' }, { node: '3A-0', name: 'Dashboard' }];
    expect(comments.prototype('f1', screens.slice(0, 1))).toBeNull(); // one frame is no prototype
    const { request } = comments.prototype('f1', screens);
    expect(request).toMatchObject({ kind: 'prototype', state: 'sent', frame: '1A-0', node: '1A-0', screens });
    expect(batches).toEqual([{ fileId: 'f1', comments: [expect.objectContaining({ id: request.id })] }]);
    expect(comments.list('f1')[0].state).toBe('draft'); // the draft isn't sent with it
    // One at a time.
    expect(comments.prototype('f1', screens).request.id).toBe(request.id);
    expect(batches).toHaveLength(1);
    // The agent links them: only between its screens, or back, and one per layer.
    const result = comments.link(request.id, [
      { screen: '1A-0', layer: '1B-0', to: '2A-0' },
      { screen: '2A-0', layer: '2B-0', to: '3A-0' },
      { screen: '2A-0', layer: '2C-0', to: 'back' },
      { screen: '3A-0', layer: '3B-0', to: '9Z-0' },
      { screen: '9Z-0', layer: '9B-0', to: '1A-0' },
      { screen: '1A-0', layer: '1C-0', to: '1A-0' },
      { screen: '1A-0', layer: 'bad id!', to: '2A-0' },
      'nope',
    ]);
    expect(result).toMatchObject({ fileId: 'f1', linked: 3 });
    expect(comments.links('f1')).toEqual([{ screen: '1A-0', layer: '1B-0', to: '2A-0' }, { screen: '2A-0', layer: '2B-0', to: '3A-0' }, { screen: '2A-0', layer: '2C-0', to: 'back' }]);
    // Done, it goes; the draft stays.
    expect(comments.list('f1').map((c) => c.id)).toEqual(['c1']);
    expect(comments.link(request.id, [])).toBeNull();
    // Made again for two of the frames: their links are replaced, the other's stay.
    const again = comments.prototype('f1', screens.slice(1)).request;
    comments.link(again.id, [{ screen: '3A-0', layer: '3B-0', to: '2A-0' }]);
    expect(comments.links('f1')).toEqual([{ screen: '1A-0', layer: '1B-0', to: '2A-0' }, { screen: '3A-0', layer: '3B-0', to: '2A-0' }]);
    // How each opens, and fields to type in.
    const third = comments.prototype('f1', screens).request;
    comments.link(third.id, [
      { screen: '1A-0', layer: '1B-0', to: '2A-0', as: 'sheet' },
      { screen: '1A-0', layer: '1E-0', to: '3A-0', as: 'push' }, // screens come in at once: not kept
      { screen: '2A-0', layer: '2C-0', to: 'back', as: 'modal' }, // back undoes how it opened
      { screen: '2A-0', layer: '2D-0', to: '3A-0', as: 'spin' },
      { screen: '2A-0', layer: '2E-0', to: '1A-0', as: 'dissolve' },
      { screen: '3A-0', layer: '3B-0', to: '1A-0', as: 'instant' },
      { screen: '3A-0', layer: '3C-0', input: 'password' },
      { screen: '3A-0', layer: '3D-0', input: 'date' },
    ]);
    expect(comments.links('f1')).toEqual([
      { screen: '1A-0', layer: '1B-0', to: '2A-0', as: 'sheet' },
      { screen: '1A-0', layer: '1E-0', to: '3A-0' },
      { screen: '2A-0', layer: '2C-0', to: 'back' },
      { screen: '2A-0', layer: '2D-0', to: '3A-0' },
      { screen: '2A-0', layer: '2E-0', to: '1A-0' },
      { screen: '3A-0', layer: '3B-0', to: '1A-0' },
      { screen: '3A-0', layer: '3C-0', input: 'password' },
    ]);
  });

  it('takes a prototype request away when cancelled or resolved, instead of keeping it', () => {
    const comments = createComments({ store: createStore(), keepResolved: () => true });
    const screens = [{ node: '1A-0', name: 'Home' }, { node: '2A-0', name: 'Sign in' }];
    comments.save('f1', [comment({ state: 'sent', sentAt: 1 })]);
    const first = comments.prototype('f1', screens).request;
    expect(comments.cancel('f1').cancelled).toBe(2);
    expect(comments.list('f1').map((c) => [c.id, c.state])).toEqual([['c1', 'draft']]);
    const second = comments.prototype('f1', screens).request;
    expect(second.id).not.toBe(first.id);
    expect(comments.resolve([second.id], { [second.id]: 'Linked' })).toBe(1);
    expect(comments.list('f1').map((c) => c.id)).toEqual(['c1']);
  });

  it('keeps nothing on disk for a file without comments', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-comments-'));
    const comments = createComments({ store: createStore(dir) });
    comments.save('file-a', [comment()]);
    expect(readdirSync(dir)).toContain('comments-file-a.json');
    expect(createComments({ store: createStore(dir) }).list('file-a')).toHaveLength(1);
    comments.save('file-a', []);
    expect(readdirSync(dir)).not.toContain('comments-file-a.json');
  });
});

describe('the helper’s comment routes', () => {
  const site = 'https://mirror.example.com';
  let bridge;
  afterEach(async () => { await bridge?.close(); bridge = undefined; });
  async function start(onCommentsSent = () => {}) {
    bridge = createBridge({ sites: [site], paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; } }), onCommentsSent });
    return `http://127.0.0.1:${await bridge.listen(0)}`;
  }

  it('lists, saves and sends a file’s comments for the mirror page', async () => {
    const sent = [];
    const base = await start((batch) => sent.push(batch));
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const saved = await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    expect((await saved.json()).comments).toHaveLength(1);
    // Another tab adds its own: neither overwrites the other.
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id: 'c9', n: 2 }) }) });
    await fetch(`${base}/comments?file=f1&id=c9`, { method: 'DELETE', headers });
    expect((await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments[0].text).toBe('Bigger title');
    const result = await (await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers })).json();
    expect(result.sent).toBe(1);
    expect(sent[0].comments[0].id).toBe('c1');
  });

  it('tells open tabs when an agent picks the sent comments up, whichever way it asks', async () => {
    const base = await start();
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    // A mirror tab, keeping every list of comments the helper sends it.
    const tab = new AbortController();
    const lists = [];
    const stream = (await fetch(`${base}/events`, { headers: { Origin: site }, signal: tab.signal })).body.pipeThrough(new TextDecoderStream()).getReader();
    void (async () => {
      let buffer = '';
      for (let read; !(read = await stream.read().catch(() => ({ done: true }))).done;) {
        buffer += read.value;
        for (let end; (end = buffer.indexOf('\n\n')) >= 0; buffer = buffer.slice(end + 2)) {
          const block = buffer.slice(0, end);
          if (/^event: comments$/m.test(block)) lists.push(JSON.parse(/^data: (.*)$/m.exec(block)[1]).comments);
        }
      }
    })();
    const sendOne = async (id) => {
      await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id }) }) });
      await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    };
    const shown = async (id) => {
      for (let tries = 0; tries < 50; tries++) {
        const seen = lists.at(-1)?.find((c) => c.id === id);
        if (seen?.deliveredAt) return seen;
        await new Promise((done) => setTimeout(done, 20));
      }
      return lists.at(-1)?.find((c) => c.id === id);
    };
    try {
      // Sent, and no agent has them yet.
      await sendOne('a');
      expect((await shown('a'))).toMatchObject({ state: 'sent', deliveredAt: null });
      // list_comments (how Autopilot and a woken Claude Code get them).
      expect((await (await fetch(`${base}/agent/comments`)).json()).comments.map((c) => c.id)).toEqual(['a']);
      expect((await shown('a')).deliveredAt).toBeGreaterThan(0);
      // wait_for_comments.
      await sendOne('b');
      expect((await (await fetch(`${base}/agent/wait?timeout=1`)).json()).comments.map((c) => c.id)).toEqual(['b']);
      expect((await shown('b')).deliveredAt).toBeGreaterThan(0);
    } finally {
      tab.abort();
    }
  });

  it('forgets an agent’s wait when its connection drops after a second hello', async () => {
    const base = await start();
    const hello = () => fetch(`${base}/agent/hello`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 'agent-1', client: { name: 'claude-code', version: '2.1' } }) });
    const waiting = async () => (await (await fetch(`${base}/agents`)).json()).waiting;
    await hello();
    const drop = new AbortController();
    const wait = fetch(`${base}/agent/wait?timeout=600&agent=agent-1`, { signal: drop.signal }).catch(() => null);
    for (let tries = 0; tries < 50 && !await waiting(); tries++) await new Promise((done) => setTimeout(done, 10));
    expect(await waiting()).toBe(true);
    await hello();
    drop.abort(); // the agent quit
    await wait;
    for (let tries = 0; tries < 50 && await waiting(); tries++) await new Promise((done) => setTimeout(done, 10));
    expect(await waiting()).toBe(false);
  });

  it('cancels Autopilot from the mirror page with its comments back as drafts in the answer', async () => {
    const { EventEmitter } = await import('node:events');
    // Claude Code takes a moment to quit after it's told to.
    const spawn = () => {
      const child = new EventEmitter();
      child.stdout = Object.assign(new EventEmitter(), { setEncoding() {} });
      child.stderr = Object.assign(new EventEmitter(), { setEncoding() {} });
      child.kill = () => setTimeout(() => child.emit('close', null), 50);
      setTimeout(() => void fetch(`${base}/agent/comments?agent=autopilot`), 5); // list_comments: it has them
      return child;
    };
    const store = createStore();
    store.saveSettings({ autopilot: true });
    bridge = createBridge({ sites: [site], store, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; } }), autopilotOptions: { spawn, claude: () => '/bin/claude' } });
    const base = `http://127.0.0.1:${await bridge.listen(0)}`;
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    for (let tries = 0; tries < 50 && !(await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments[0].deliveredAt; tries++) await new Promise((done) => setTimeout(done, 10));
    const result = await (await fetch(`${base}/comments/cancel?file=f1`, { method: 'POST', headers })).json();
    expect(result.comments[0]).toMatchObject({ id: 'c1', state: 'draft', sentAt: null, deliveredAt: null });
    await new Promise((done) => setTimeout(done, 100)); // Claude Code has quit
    expect((await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments[0]).toMatchObject({ state: 'draft' });
    expect((await (await fetch(`${base}/autopilot`, { headers })).json())).toMatchObject({ running: false, error: null });
  });

  it('saves a comment with every field at its limit, and the box takes no more than that', async () => {
    const { readFileSync } = await import('node:fs');
    const { MAX_TEXT } = await import('../bridge/comments.mjs');
    const box = /<textarea id="comment-text"[^>]*>/.exec(readFileSync(new URL('../web/index.html', import.meta.url), 'utf8'))[0];
    expect(box).toContain(`maxlength="${MAX_TEXT}"`);
    const base = await start();
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    // 3-byte characters: the most bytes each field can take.
    const long = (n) => '界'.repeat(n);
    const layers = Array.from({ length: 10 }, (_, i) => ({ node: `2B-${i}`, html: `<p>${long(3993)}</p>`, label: long(300), layerName: long(200) }));
    const full = comment({ text: long(MAX_TEXT), html: `<h1>${long(3991)}</h1>`, label: long(300), layerName: long(200), frameName: long(200), layers });
    const saved = await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: full }) });
    expect(saved.status).toBe(200);
    expect((await saved.json()).comments[0].text).toHaveLength(MAX_TEXT);
  });

  it('cancels from the mirror page: sent comments come back as drafts', async () => {
    const base = await start();
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    expect((await fetch(`${base}/comments/cancel?file=f1`, { headers })).status).toBe(405);
    const result = await (await fetch(`${base}/comments/cancel?file=f1`, { method: 'POST', headers })).json();
    expect(result.cancelled).toBe(1);
    expect(result.comments[0]).toMatchObject({ id: 'c1', state: 'draft', sentAt: null });
    expect((await (await fetch(`${base}/agent/comments`)).json()).comments).toEqual([]);
  });

  it('keeps what an agent resolved, with its note, until the page removes it', async () => {
    const base = await start();
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    const resolve = (body) => fetch(`${base}/agent/resolve`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
    expect(await resolve({ ids: ['c1'], notes: { c1: '  Title 20 → 24px  ' } })).toEqual({ resolved: 1, returned: 0 });
    const [done] = (await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments;
    expect(done).toMatchObject({ id: 'c1', state: 'resolved', note: 'Title 20 → 24px' });
    expect(done.resolvedAt).toBeGreaterThan(0);
    // Done: no agent gets it again, and resolving it again does nothing.
    expect((await (await fetch(`${base}/agent/comments`)).json()).comments).toEqual([]);
    expect(await resolve({ ids: ['c1'] })).toEqual({ resolved: 0, returned: 0 });
    // Read on the page, it goes.
    await fetch(`${base}/comments?file=f1&id=c1`, { method: 'DELETE', headers });
    expect((await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments).toEqual([]);
    // One the agent couldn't do comes back as a draft with its reason, not done.
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id: 'c2' }) }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    expect(await resolve({ ids: ['c2'], reasons: { c2: 'This frame has no layer named Header' } })).toEqual({ resolved: 0, returned: 1 });
    const [back] = (await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments;
    expect(back).toMatchObject({ id: 'c2', state: 'draft', sentAt: null, reason: 'This frame has no layer named Header' });
  });

  it('undoes from the mirror page: a done comment goes back to the agent', async () => {
    const sent = [];
    const base = await start((batch) => sent.push(batch));
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    await fetch(`${base}/agent/resolve`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: ['c1'], notes: { c1: 'Title 20 → 24px' } }) });
    const undo = (id = 'c1', method = 'POST') => fetch(`${base}/comments/undo?file=f1&id=${id}`, { method, headers });
    expect((await undo('c1', 'GET')).status).toBe(405);
    const result = await (await undo()).json();
    expect(result.sent).toBe(1);
    expect(result.comments[0]).toMatchObject({ id: 'c1', state: 'sent', text: 'Bigger title', undo: { text: 'Bigger title', note: 'Title 20 → 24px' } });
    expect(sent.at(-1).comments.map((c) => c.id)).toEqual(['c1']);
    const [open] = (await (await fetch(`${base}/agent/comments`)).json()).comments;
    expect(open).toMatchObject({ id: 'c1', undo: { note: 'Title 20 → 24px' } });
    expect((await (await undo()).json()).sent).toBe(0); // not done any more
    expect((await (await undo('zz')).json()).sent).toBe(0);
  });

  it('switches showing what changed: off, done comments go at once, and new ones aren’t kept', async () => {
    const base = await start();
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const list = async () => (await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments;
    const resolve = (ids) => fetch(`${base}/agent/resolve`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
    expect(await (await fetch(`${base}/settings`, { headers })).json()).toEqual({ showChanges: true });
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id: 'c2', n: 2 }) }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    await resolve(['c1']);
    expect((await list()).map((c) => [c.id, c.state])).toEqual([['c1', 'resolved'], ['c2', 'sent']]);
    expect((await fetch(`${base}/settings`, { method: 'POST', headers, body: '{"showChanges":"no"}' })).status).toBe(400);
    expect((await fetch(`${base}/settings`, { method: 'PUT', headers, body: '{}' })).status).toBe(405);
    const off = await fetch(`${base}/settings`, { method: 'POST', headers, body: JSON.stringify({ showChanges: false }) });
    expect(await off.json()).toEqual({ showChanges: false });
    expect((await list()).map((c) => c.id)).toEqual(['c2']);
    await resolve(['c2']);
    expect(await list()).toEqual([]);
    expect((await (await fetch(`${base}/status`)).ok)).toBe(true);
  });

  it('asks for a prototype only with several frames selected, and gives open tabs its links', async () => {
    const base = await start();
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const agent = (body) => fetch(`${base}/agent/links`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
    // Nothing is selected in Paper.
    expect((await fetch(`${base}/prototype?file=f1`, { method: 'POST', headers })).status).toBe(409);
    const { request } = bridge.comments.prototype('f1', [{ node: '1A-0', name: 'Home' }, { node: '2A-0', name: 'Sign in' }]);
    expect((await (await fetch(`${base}/agent/comments`)).json()).comments[0]).toMatchObject({ kind: 'prototype' });
    expect(await agent({ id: request.id, links: [{ screen: '1A-0', layer: '1B-0', to: '2A-0' }] })).toEqual({ linked: 1 });
    expect((await (await fetch(`${base}/links?file=f1`, { headers })).json()).links).toEqual([{ screen: '1A-0', layer: '1B-0', to: '2A-0' }]);
    expect((await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments).toEqual([]);
    expect(await agent({ id: request.id, links: [] })).toEqual({ linked: null }); // done already
  });

  it('turns away other websites and bad file ids', async () => {
    const base = await start();
    const evil = { Origin: 'https://evil.example', 'Content-Type': 'application/json' };
    expect((await fetch(`${base}/comments?file=f1`, { headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers: evil, body: '{}' })).status).toBe(403);
    expect((await fetch(`${base}/comments?file=f1&id=c1`, { method: 'DELETE', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments/cancel?file=f1`, { method: 'POST', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments/undo?file=f1&id=c1`, { method: 'POST', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/settings`, { headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/links?file=f1`, { headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/prototype?file=f1`, { method: 'POST', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/settings`, { method: 'POST', headers: evil, body: '{"showChanges":false}' })).status).toBe(403);
    expect((await fetch(`${base}/comments?file=../x`, { headers: { Origin: site } })).status).toBe(400);
  });
});

describe('the agent picking comments up', () => {
  const draft = (id, n = 1) => comment({ id, n });

  it('waits for a send, hands each batch over once, and removes what it resolves', async () => {
    const changes = [];
    const comments = createComments({ store: createStore(), onChange: (change) => changes.push(change) });
    comments.save('f1', [draft('a'), draft('b', 2)]);
    const waiting = comments.wait(5000);
    setTimeout(() => comments.send('f1'), 10);
    const batch = await waiting;
    expect(batch.map((c) => c.id)).toEqual(['a', 'b']);
    expect(batch[0]).toMatchObject({ file: 'f1', state: 'sent' });
    expect(await comments.wait(20)).toEqual([]); // already picked up
    expect(comments.open().map((c) => c.id)).toEqual(['a', 'b']);
    expect(comments.resolve(['a'])).toBe(1);
    // Resolved comments are done: they're removed, pins and all.
    expect(comments.list('f1').map((c) => c.id)).toEqual(['b']);
    expect(changes.at(-1)).toMatchObject({ fileId: 'f1', comments: [expect.objectContaining({ id: 'b' })] });
    expect(comments.open().map((c) => c.id)).toEqual(['b']);
  });

  it('takes back what no agent has picked up, and keeps what one is working on', async () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [draft('a')]);
    comments.send('f1');
    expect(await comments.wait(20)).toHaveLength(1); // an agent has a
    comments.put('f1', draft('b', 2));
    comments.send('f1');
    const { comments: after, cancelled } = comments.cancel('f1');
    expect(cancelled).toBe(1);
    expect(after.map((c) => [c.id, c.state])).toEqual([['a', 'sent'], ['b', 'draft']]);
    expect(after[1].sentAt).toBeNull();
    expect(await comments.wait(20)).toEqual([]); // nothing left to hand over
    expect(comments.cancel('f1').cancelled).toBe(0);
  });

  it('resolves only sent comments: one taken back or edited since stays', async () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [draft('a'), draft('b', 2)]);
    comments.send('f1');
    await comments.wait(20);
    // The user edits b after the agent has it: a draft again.
    const b = comments.list('f1')[1];
    comments.put('f1', { ...b, text: 'Even bigger', state: 'draft', sentAt: null });
    expect(comments.resolve(['a', 'b'])).toBe(1);
    expect(comments.list('f1').map((c) => [c.id, c.state])).toEqual([['b', 'draft']]);
    // Sent again, it's handed over again.
    comments.send('f1');
    expect((await comments.wait(20)).map((c) => [c.id, c.text])).toEqual([['b', 'Even bigger']]);
  });

  it('keeps resolved comments as done, with the agent’s note, when asked to', async () => {
    const comments = createComments({ store: createStore(), keepResolved: () => true });
    comments.save('f1', [draft('a'), draft('b', 2)]);
    comments.save('f2', [draft('c')]);
    comments.send('f1');
    comments.send('f2');
    await comments.wait(20);
    const long = 'x'.repeat(400);
    expect(comments.resolve(['a', 'b', 'c'], { a: 'Title 20 → 24px', b: 42, c: long, zz: 'ignored' })).toBe(3);
    expect(comments.list('f1').map((c) => [c.id, c.state, c.note])).toEqual([['a', 'resolved', 'Title 20 → 24px'], ['b', 'resolved', '']]);
    expect(comments.list('f2')[0].note).toHaveLength(300);
    // Done ones aren't open, aren't sent again, and can't be cancelled.
    expect(comments.open()).toEqual([]);
    expect(comments.send('f1').sent).toBe(0);
    expect(comments.cancel('f1').cancelled).toBe(0);
    // Notes that aren't a plain object are ignored.
    comments.put('f1', draft('d', 3));
    comments.send('f1');
    expect(comments.resolve(['d'], ['nope'])).toBe(1);
    expect(comments.list('f1').at(-1)).toMatchObject({ id: 'd', state: 'resolved', note: '' });
    // Cleared, every file loses its done ones.
    expect(comments.clearResolved().map((file) => [file.fileId, file.comments.length])).toEqual([['f1', 0], ['f2', 0]]);
    expect(comments.clearResolved()).toEqual([]);
  });

  it('undoes a done comment: back to the agent by itself, with the note on what it changed', async () => {
    const batches = [];
    const comments = createComments({ store: createStore(), keepResolved: () => true, onSent: (batch) => batches.push(batch) });
    comments.save('f1', [draft('a'), draft('b', 2)]);
    comments.send('f1');
    await comments.wait(20);
    comments.resolve(['a', 'b'], { a: 'Title 20 → 24px' });
    comments.put('f1', draft('c', 3)); // a draft of the user's own: not sent along
    const waiting = comments.wait(5000);
    expect(comments.undo('f1', 'a').sent).toBe(1);
    // Your words stay yours: what to undo goes along with them.
    expect((await waiting).map((c) => [c.id, c.text, c.undo])).toEqual([['a', 'Bigger title', { text: 'Bigger title', note: 'Title 20 → 24px' }]]);
    expect(batches.at(-1)).toEqual({ fileId: 'f1', comments: [expect.objectContaining({ id: 'a', state: 'sent', note: '', resolvedAt: null })] });
    expect(comments.list('f1').map((c) => [c.id, c.state])).toEqual([['a', 'sent'], ['b', 'resolved'], ['c', 'draft']]);
    // No note: the agent gets what was asked.
    comments.undo('f1', 'b');
    expect(comments.list('f1')[1]).toMatchObject({ text: 'Bigger title', undo: { text: 'Bigger title', note: '' } });
    // Only done ones: a sent or draft comment, or one that isn't there, stays as it is.
    expect(comments.undo('f1', 'a').sent).toBe(0);
    expect(comments.undo('f1', 'c').sent).toBe(0);
    expect(comments.undo('f1', 'zz').sent).toBe(0);
    // Done again, it can be undone again (undoing the undo).
    comments.resolve(['a'], { a: 'Title 24 → 20px' });
    comments.undo('f1', 'a');
    expect(comments.list('f1')[0]).toMatchObject({ text: 'Bigger title', undo: { text: 'Bigger title', note: 'Title 24 → 20px' } });
    // One the agent couldn't undo comes back with your words and its reason.
    comments.giveBack({ a: 'The title is gone' });
    expect(comments.list('f1')[0]).toMatchObject({ state: 'draft', text: 'Bigger title', reason: 'The title is gone' });
  });

  it('gives comments sent before the agent asked at once, across files', async () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [draft('a')]);
    comments.save('f2', [draft('b')]);
    comments.send('f1');
    comments.send('f2');
    expect((await comments.wait(5000)).map((c) => c.file)).toEqual(['f1', 'f2']);
  });

  it('gives back what the agent couldn’t do, with its reason, until it’s sent again', () => {
    const changed = [];
    const comments = createComments({ store: createStore(), onChange: ({ fileId }) => changed.push(fileId) });
    comments.save('f1', [draft('a'), draft('b', 2)]);
    comments.send('f1');
    // Only sent ones, and only text.
    expect(comments.giveBack({ a: '  This frame has no layer named Header ', b: 7, z: 'not sent' })).toBe(1);
    const byId = (id) => comments.list('f1').find((c) => c.id === id);
    expect(byId('a')).toMatchObject({ state: 'draft', sentAt: null, deliveredAt: null, reason: 'This frame has no layer named Header' });
    expect(byId('b')).toMatchObject({ state: 'sent' });
    expect(changed).toEqual(['f1']);
    // Given back is never done as well.
    expect(comments.resolve(['a'])).toBe(0);
    // Sent again, it's tried again: the reason goes.
    comments.send('f1');
    expect(byId('a').state).toBe('sent');
    expect(byId('a')).not.toHaveProperty('reason');
    // Only a draft keeps one.
    expect(cleanComment({ ...draft('c'), state: 'sent', reason: 'Why' })).not.toHaveProperty('reason');
    expect(cleanComment({ ...draft('c'), reason: '   ' })).not.toHaveProperty('reason');
    expect(cleanComment({ ...draft('c'), reason: 'x'.repeat(400) }).reason).toHaveLength(300);
  });
});

describe('pmirror mcp', () => {
  it('introduces itself, lists its tools, and passes the agent’s calls to the helper', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const calls = [];
    const fetch = async (url, options = {}) => {
      calls.push([new URL(url).pathname, options.method ?? 'GET', options.body ?? null]);
      const given = (key) => Object.keys(JSON.parse(options.body)[key] ?? {}).length;
      const body = url.includes('/agent/wait') ? { comments: [{ ...comment(), file: 'f1', sentAt: 1 }] } : url.includes('resolve') ? { resolved: JSON.parse(options.body).ids.length, returned: given('reasons') } : { comments: [] };
      return { ok: true, json: async () => body };
    };
    const mcp = createMcp({ port: 1, version: '9.9.9', fetch });
    const init = await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
    expect(init.result).toMatchObject({ serverInfo: { name: 'pmirror', version: '9.9.9' }, capabilities: { tools: {} } });
    expect(init.result.instructions).toContain('wait_for_comments');
    const tools = (await mcp.handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).result.tools.map((tool) => tool.name);
    expect(tools).toEqual(['wait_for_comments', 'list_comments', 'link_screens', 'resolve_comments']);
    const waited = (await mcp.handle({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'wait_for_comments', arguments: {} } })).result;
    expect(waited.structuredContent.comments[0]).toMatchObject({ id: 'c1', comment: 'Bigger title', paperFileId: 'f1', layer: { nodeId: '1B-0', name: 'Title' }, frame: { name: 'Home' } });
    await mcp.handle({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'resolve_comments', arguments: { ids: ['c1'] } } });
    expect(calls.at(-1)).toEqual(['/agent/resolve', 'POST', JSON.stringify({ ids: ['c1'], notes: {}, reasons: {} })]);
    // Its note on what it changed goes along: only for those ids, only text.
    await mcp.handle({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'resolve_comments', arguments: { ids: ['c1', 'c2'], notes: { c1: 'Button 40 → 48px tall', c2: 7, c9: 'not sent' } } } });
    expect(calls.at(-1)).toEqual(['/agent/resolve', 'POST', JSON.stringify({ ids: ['c1', 'c2'], notes: { c1: 'Button 40 → 48px tall' }, reasons: {} })]);
    // The ones it couldn't do go back with a reason, and aren't done.
    const gave = (await mcp.handle({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'resolve_comments', arguments: { ids: ['c1', 'c2'], notes: { c1: 'Title 32 → 40px', c2: 'Done' }, couldNotDo: { c2: 'This frame has no layer named Header', c3: 5 } } } })).result;
    expect(calls.at(-1)).toEqual(['/agent/resolve', 'POST', JSON.stringify({ ids: ['c1'], notes: { c1: 'Title 32 → 40px' }, reasons: { c2: 'This frame has no layer named Header' } })]);
    expect(gave.content[0].text).toContain('Resolved 1 comment. Gave 1 back');
    const onlyBack = (await mcp.handle({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'resolve_comments', arguments: { couldNotDo: { c2: 'No such layer' } } } })).result;
    expect(onlyBack.content[0].text).toMatch(/^Gave 1 back/);
    expect(init.result.instructions).toContain('couldNotDo');
    expect(await mcp.handle({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull();
    expect(waited.structuredContent.comments[0]).not.toHaveProperty('undo');
    // An undo tells the agent what to undo, while the user's words stay theirs.
    const undoing = createMcp({ port: 1, version: '9.9.9', fetch: async () => ({ ok: true, json: async () => ({ comments: [{ ...comment(), file: 'f1', state: 'sent', sentAt: 1, undo: { text: 'Bigger title', note: 'Title 20 → 24px' } }] }) }) });
    const undone = (await undoing.handle({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'wait_for_comments', arguments: {} } })).result.structuredContent.comments[0];
    expect(undone).toMatchObject({ comment: 'Undo: Title 20 → 24px', undo: { comment: 'Bigger title', note: 'Title 20 → 24px' } });
    expect(waited.structuredContent.comments[0]).not.toHaveProperty('otherLayers');
    expect(init.result.instructions).toContain('undo');
    expect(init.result.instructions).toContain('otherLayers');
    expect(init.result.instructions).toContain('link_screens');
    expect(init.result.instructions).toContain('one action per screen'); // and a flow that makes sense
    expect(init.result.instructions).toContain('without screenshots'); // from the outline of each screen
  });

  it('gives the agent a prototype request, and passes its links to the helper', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const calls = [];
    const request = { ...cleanComment({ id: 'p1', frame: '1A-0', node: '1A-0', text: 'Make a clickable prototype of these screens.', state: 'sent', sentAt: 1, kind: 'prototype', screens: [{ node: '1A-0', name: 'Home' }, { node: '2A-0', name: '' }] }), file: 'f1', outlines: { '1A-0': 'Home 1A-0 390×844\n Primary 1B-0 342×44: "Sign in" 1C-0' } };
    const fetch = async (url, options = {}) => {
      calls.push([new URL(url).pathname, options.body ?? null]);
      return { ok: true, json: async () => (url.includes('/agent/links') ? { linked: 2 } : { comments: [request] }) };
    };
    const mcp = createMcp({ port: 1, version: '1', fetch });
    const call = async (id, name, args) => (await mcp.handle({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } })).result;
    const waited = await call(1, 'wait_for_comments', {});
    expect(waited.structuredContent.comments[0]).toEqual({
      id: 'p1', kind: 'prototype', comment: 'Make a clickable prototype of these screens.', paperFileId: 'f1',
      screens: [{ nodeId: '1A-0', name: 'Home', layers: 'Home 1A-0 390×844\n Primary 1B-0 342×44: "Sign in" 1C-0' }, { nodeId: '2A-0', name: null }], sentAt: new Date(1).toISOString(),
    });
    expect(waited.content[0].text).toContain('link_screens');
    expect(waited.content[0].text).not.toContain('\n  '); // the list itself on one line, to use fewer tokens
    const linked = await call(2, 'link_screens', {
      id: 'p1',
      links: [{ screen: '1A-0', layer: '1B-0', goesTo: '2A-0', opensAs: 'sheet' }, { screen: '1A-0', layer: '1C-0', goesTo: '1A-0' }],
      fields: [{ screen: '1A-0', layer: '1D-0', kind: 'password' }],
    });
    expect(calls.at(-1)).toEqual(['/agent/links', JSON.stringify({ id: 'p1', links: [
      { screen: '1A-0', layer: '1B-0', to: '2A-0', as: 'sheet' }, { screen: '1A-0', layer: '1C-0', to: '1A-0' }, { screen: '1A-0', layer: '1D-0', input: 'password' },
    ] })]);
    expect(linked.content[0].text).toContain('Saved the prototype: 2 layers (links and fields);');
    expect(linked.content[0].text).toContain('1 left out');
    expect((await call(3, 'link_screens', { id: 'p1' })).isError).toBe(true);
  });

  it('tells the agent what to undo', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const fetch = async () => ({ ok: true, json: async () => ({ comments: [{ ...comment(), file: 'f1', text: 'Undo: Title 20 → 24px', undo: { text: 'Bigger title', note: 'Title 20 → 24px' } }] }) });
    const mcp = createMcp({ port: 1, version: '1', fetch });
    const listed = (await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_comments', arguments: {} } })).result;
    expect(listed.structuredContent.comments[0]).toMatchObject({ comment: 'Undo: Title 20 → 24px', undo: { comment: 'Bigger title', note: 'Title 20 → 24px' } });
  });

  it('tells the agent every layer a comment is about', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const layers = [{ node: '1C-0', html: '<p>Sub</p>', label: 'Sub', layerName: 'Subtitle' }, { node: '1D-0', html: '', label: '', layerName: '' }];
    const fetch = async () => ({ ok: true, json: async () => ({ comments: [{ ...comment({ text: 'Make these the same size', layers }), file: 'f1' }] }) });
    const mcp = createMcp({ port: 1, version: '1', fetch });
    const listed = (await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_comments', arguments: {} } })).result;
    expect(listed.structuredContent.comments[0]).toMatchObject({
      layer: { nodeId: '1B-0', name: 'Title' },
      otherLayers: [{ nodeId: '1C-0', name: 'Subtitle', text: 'Sub', html: '<p>Sub</p>' }, { nodeId: '1D-0', name: null, text: null, html: null }],
    });
  });

  it('tells the agent how the mirror showed the frame', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const seen = { window: 390, fit: true, frame: 390, design: 1440, scale: 1, layer: [342, 96] };
    const fetch = async () => ({ ok: true, json: async () => ({ comments: [{ ...comment({ seen }), file: 'f1' }, { ...comment({ id: 'c2', seen: { ...seen, window: 600, frame: 1440, scale: 0.417 } }), file: 'f1' }, { ...comment({ id: 'c3' }), file: 'f1' }] }) });
    const mcp = createMcp({ port: 1, version: '1', fetch });
    const [narrow, smaller, older] = (await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_comments', arguments: {} } })).result.structuredContent.comments;
    expect(narrow.seenInMirror).toEqual({ windowWidth: 390, fitToWindow: true, frameWidth: 390, designWidth: 1440, layerSize: { width: 342, height: 96 } });
    expect(smaller.seenInMirror).toMatchObject({ windowWidth: 600, frameWidth: 1440, drawnSmallerAt: 0.417 });
    expect(older).not.toHaveProperty('seenInMirror');
    const init = await mcp.handle({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
    expect(init.result.instructions).toContain('seenInMirror');
  });

  it('says how to start Paper Mirror when the helper isn’t running', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const mcp = createMcp({ port: 1, version: '1', fetch: async () => { throw new Error('refused'); } });
    const result = (await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_comments', arguments: {} } })).result;
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('npx pmirror');
  });
});

describe('waking the agent (channel)', () => {
  it('announces each send without picking the comments up', async () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [comment({ id: 'a' })]);
    const next = comments.nextSend(5000);
    setTimeout(() => comments.send('f1'), 10);
    expect(await next).toBe(1);
    expect((await comments.wait(20)).map((c) => c.id)).toEqual(['a']); // still there for the agent
  });

  it('declares the channel and words the event', async () => {
    const { createMcp, channelEvent } = await import('../bridge/mcp.mjs');
    const init = await createMcp({ port: 1, version: '1', fetch: async () => ({ ok: true, json: async () => ({}) }) }).handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    expect(init.result.capabilities.experimental).toEqual({ 'claude/channel': {} });
    expect(channelEvent(2)).toMatchObject({ method: 'notifications/claude/channel', params: { meta: { comments: '2' } } });
  });
});

describe('autopilot', () => {
  const { EventEmitter } = require('node:events');
  function fakeSpawn(script) {
    const calls = [];
    const spawn = (bin, args) => {
      const child = new EventEmitter();
      child.stdout = new EventEmitter(); child.stdout.setEncoding = () => {};
      child.stderr = new EventEmitter(); child.stderr.setEncoding = () => {};
      child.kill = () => child.emit('close', 1);
      calls.push({ bin, args });
      setTimeout(() => script(child), 5);
      return child;
    };
    return { spawn, calls };
  }

  it('runs Claude Code on send with only Paper and pmirror, and shows its steps', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const seen = [];
    const { spawn, calls } = fakeSpawn((child) => {
      child.stdout.emit('data', JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'mcp__paper__write_html' }] } }) + '\n');
      comments.resolve(['a']);
      child.emit('close', 0);
    });
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude', notify: (s) => seen.push(s) });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    expect(calls).toHaveLength(0); // off by default
    pilot.setEnabled(true);
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(calls[0].args).toEqual(expect.arrayContaining(['--strict-mcp-config', '--allowedTools', 'mcp__paper,mcp__pmirror']));
    // None of Claude Code's own tools: no commands, files or web.
    const after = (flag) => calls[0].args[calls[0].args.indexOf(flag) + 1];
    expect(after('--tools')).toBe('');
    expect(after('--disallowedTools').split(',')).toEqual(expect.arrayContaining(['Bash', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'WebFetch', 'WebSearch']));
    expect(seen.map((s) => s.step)).toContain('Editing in Paper');
    expect(seen.at(-1)).toMatchObject({ running: false, error: null });
    expect(comments.list('f1')).toEqual([]);
  });

  it('puts what it didn’t resolve back as drafts', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => child.emit('close', 1));
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(comments.list('f1')[0]).toMatchObject({ state: 'draft', sentAt: null });
    expect(comments.list('f1')[0]).not.toHaveProperty('reason'); // it stopped: no reason to give
    expect(pilot.status().error).toContain('drafts');
  });

  it('says why it couldn’t do a comment: its own reason, or Claude’s last message', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn, calls } = fakeSpawn((child) => {
      comments.resolve(['a'], { a: 'Title 32 → 40px' });
      comments.giveBack({ b: 'This frame has no layer named Header' });
      child.stdout.emit('data', JSON.stringify({ type: 'result', is_error: false, result: '**Done.** Changed the title.\n\n- The `Logo` needs a picture I don\'t have.' }) + '\n');
      child.emit('close', 0);
    });
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.save('f1', [comment({ id: 'a' }), comment({ id: 'b', n: 2 }), comment({ id: 'c', n: 3 })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(calls[0].args[calls[0].args.indexOf('-p') + 1]).toContain('couldNotDo');
    const byId = (id) => comments.list('f1').find((c) => c.id === id);
    expect(byId('b')).toMatchObject({ state: 'draft', reason: 'This frame has no layer named Header' });
    expect(byId('c')).toMatchObject({ state: 'draft', reason: 'Done. Changed the title. The Logo needs a picture I don\'t have.' });
    expect(pilot.status().error).toBe('Autopilot couldn\'t do 2 comments');
  });

  it('counts the comments it gave back itself, when it left none', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => { comments.giveBack({ a: 'No layer named Header' }); child.emit('close', 0); });
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(comments.list('f1')[0]).toMatchObject({ state: 'draft', reason: 'No layer named Header' });
    expect(pilot.status().error).toBe('Autopilot couldn\'t do a comment');
  });

  it('stops when the user cancels, with the comments back as drafts and no error', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => { void comments.wait(0); }); // picks them up, then works on
    const reverted = [];
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude', onRevert: (fileId) => reverted.push(fileId) });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(pilot.status().running).toBe(true);
    expect(comments.list('f1')[0].deliveredAt).toBeGreaterThan(0);
    pilot.cancel();
    expect(pilot.status()).toMatchObject({ running: false, error: null });
    expect(comments.list('f1')[0]).toMatchObject({ state: 'draft', sentAt: null, deliveredAt: null });
    expect(reverted).toEqual(['f1']);
  });

  it('runs a prototype on its own on Sonnet, and comments on the user’s own model', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn, calls } = fakeSpawn((child) => child.emit('close', 0));
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.prototype('f1', [{ node: '1A-0', name: 'Home' }, { node: '2A-0', name: 'Sign in' }]);
    await new Promise((r) => setTimeout(r, 30));
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    const model = (call) => (call.args.includes('--model') ? call.args[call.args.indexOf('--model') + 1] : null);
    expect(calls.map(model)).toEqual(['sonnet', null]);
    expect(calls[0].args[calls[0].args.indexOf('-p') + 1]).toContain('no screenshots');
  });

  it('takes away a prototype request it didn’t make, with no draft left behind', async () => {
    const { createAutopilot, stepFor } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => child.emit('close', 0));
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.prototype('f1', [{ node: '1A-0', name: 'Home' }, { node: '2A-0', name: 'Sign in' }]);
    await new Promise((r) => setTimeout(r, 30));
    expect(comments.list('f1')).toEqual([]);
    expect(pilot.status().error).toBe('Autopilot couldn\'t make the prototype');
    expect(stepFor('mcp__pmirror__link_screens')).toBe('Linking the screens');
  });

  it('asks to update a Claude Code that is too old to turn its own tools off', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => { child.stderr.emit('data', "error: unknown option '--tools'\n"); child.emit('close', 1); });
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(pilot.status().error).toBe('Update Claude Code to use Autopilot. Your comments are back as drafts');
    expect(comments.list('f1')[0].state).toBe('draft');
  });
});

describe('agents', () => {
  it('knows who is connected and waiting, and forgets them after they go', async () => {
    const { createAgentRegistry, agentKey } = await import('../bridge/agents.mjs');
    expect([agentKey('claude-code'), agentKey('codex-mcp-client'), agentKey('cursor-vscode'), agentKey('zed')]).toEqual(['claude', 'codex', 'cursor', 'other']);
    const registry = createAgentRegistry();
    registry.hello('session-1', 'claude-code', '2.1');
    const listening = registry.opened('session-1', 'listen');
    expect(registry.list()).toMatchObject([{ key: 'claude', waiting: false }]);
    const waiting = registry.opened('session-1', 'wait');
    expect(registry.waiting()).toBe(true);
    waiting();
    listening();
    expect(registry.waiting()).toBe(false);
    expect(registry.list()).toHaveLength(1); // a grace period before it's gone
  });

  it('counts a wait from an agent whose hello hasn’t arrived yet, and names it once it does', async () => {
    const { createAgentRegistry } = await import('../bridge/agents.mjs');
    const registry = createAgentRegistry();
    const waiting = registry.opened('session-9', 'wait');
    expect(registry.waiting()).toBe(true);
    expect(registry.list()).toMatchObject([{ id: 'session-9', key: 'other', waiting: true }]);
    registry.hello('session-9', 'claude-code', '2.1');
    expect(registry.list()).toMatchObject([{ id: 'session-9', key: 'claude', waiting: true }]);
    waiting();
    expect(registry.waiting()).toBe(false);
    expect(registry.opened('not an id', 'wait')).toBeTypeOf('function');
    expect(registry.list()).toHaveLength(1);
  });

  it('stops counting a wait once it closes, though the agent said hello again meanwhile', async () => {
    const { createAgentRegistry } = await import('../bridge/agents.mjs');
    const registry = createAgentRegistry();
    registry.hello('session-1', 'claude-code', '2.1');
    const waiting = registry.opened('session-1', 'wait');
    registry.hello('session-1', 'claude-code', '2.1'); // pmirror mcp does, every loop
    expect(registry.waiting()).toBe(true);
    waiting();
    expect(registry.waiting()).toBe(false);
    expect(registry.list()).toMatchObject([{ key: 'claude', waiting: false }]);
  });

  it('finds installed agents and connects one to Paper Mirror', async () => {
    const { scanAgents, connectAgent } = await import('../bridge/agents.mjs');
    const { mkdirSync, readFileSync, writeFileSync } = await import('node:fs');
    const home = mkdtempSync(join(tmpdir(), 'pm-agents-'));
    mkdirSync(join(home, '.codex'));
    writeFileSync(join(home, '.codex', 'config.toml'), 'model = "x"\n');
    expect(scanAgents({ home })).toMatchObject({ codex: { installed: true, configured: false }, cursor: { installed: false } });
    connectAgent('codex', { command: 'node', args: ['/b.mjs', 'mcp'], home });
    connectAgent('codex', { command: 'node', args: ['/b.mjs', 'mcp'], home }); // twice: still one entry
    const toml = readFileSync(join(home, '.codex', 'config.toml'), 'utf8');
    expect(toml.match(/\[mcp_servers\.pmirror\]/g)).toHaveLength(1);
    expect(toml).toContain('model = "x"');
    connectAgent('cursor', { command: 'node', args: ['/b.mjs', 'mcp'], home });
    expect(scanAgents({ home })).toMatchObject({ codex: { configured: true }, cursor: { installed: true, configured: true } });
    const { disconnectAgent } = await import('../bridge/agents.mjs');
    disconnectAgent('codex', { home });
    disconnectAgent('cursor', { home });
    expect(scanAgents({ home })).toMatchObject({ codex: { configured: false }, cursor: { configured: false } });
    expect(readFileSync(join(home, '.codex', 'config.toml'), 'utf8')).toContain('model = "x"');
  });
});

describe('one comment, one taker: Autopilot or an agent, never both', () => {
  const site = 'https://mirror.example.com';
  const headers = { Origin: site, 'Content-Type': 'application/json' };
  let bridge;
  afterEach(async () => { await bridge?.close(); bridge = undefined; });

  // The helper with Autopilot on and a stand-in Claude Code. Its pmirror mcp
  // lists the comments as Autopilot's own (agent=autopilot), as a real run does.
  async function helper({ run = async () => {} } = {}) {
    const { EventEmitter } = await import('node:events');
    const runs = [];
    const spawn = (bin, args) => {
      const child = new EventEmitter();
      child.stdout = Object.assign(new EventEmitter(), { setEncoding() {} });
      child.stderr = Object.assign(new EventEmitter(), { setEncoding() {} });
      child.kill = () => setTimeout(() => child.emit('close', null), 5);
      const mcp = JSON.parse(args[args.indexOf('--mcp-config') + 1]).mcpServers.pmirror;
      runs.push({ child, mcp });
      setTimeout(() => void run(child), 5);
      return child;
    };
    const store = createStore();
    store.saveSettings({ autopilot: true });
    bridge = createBridge({ sites: [site], store, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }), autopilotOptions: { spawn, claude: () => '/bin/claude' } });
    const base = `http://127.0.0.1:${await bridge.listen(0)}`;
    const send = async (id = 'c1') => {
      await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id }) }) });
      await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    };
    const list = async (agent) => (await (await fetch(`${base}/agent/comments${agent ? `?agent=${agent}` : ''}`)).json()).comments.map((c) => c.id);
    return { base, runs, send, list };
  }
  const later = (ms) => new Promise((done) => setTimeout(done, ms));

  it('counts an agent as waiting even before its hello arrives, so Autopilot steps aside', async () => {
    const { base, runs, send } = await helper();
    // wait_for_comments reaches the helper first.
    const waited = fetch(`${base}/agent/wait?timeout=5&agent=agent-early-1`).then((r) => r.json());
    await later(30);
    expect((await (await fetch(`${base}/agents`, { headers })).json()).waiting).toBe(true);
    await send();
    expect((await waited).comments.map((c) => c.id)).toEqual(['c1']);
    await later(30);
    expect(runs).toHaveLength(0);
  });

  it('never hands Autopilot’s comments to an agent that starts waiting after the send', async () => {
    const { base, runs, send, list } = await helper();
    await send();
    expect(runs).toHaveLength(1);
    // The agent asks a moment later, before Autopilot's Claude Code lists them.
    const waited = fetch(`${base}/agent/wait?timeout=1&agent=agent-late-1`).then((r) => r.json());
    expect(await list('agent-late-2')).toEqual([]);
    expect(await list('autopilot')).toEqual(['c1']);
    expect((await waited).comments).toEqual([]);
  });

  it('gives Autopilot only what no agent has, and takes back only its own', async () => {
    const { base, runs, send, list } = await helper({ run: async (child) => { await later(40); child.emit('close', 0); } });
    // An agent has c1 (picked up while it waited, with Autopilot off for a moment).
    await fetch(`${base}/autopilot`, { method: 'POST', headers, body: JSON.stringify({ enabled: false }) });
    const waited = fetch(`${base}/agent/wait?timeout=5&agent=agent-busy-1`).then((r) => r.json());
    await later(20);
    await send('c1');
    expect((await waited).comments.map((c) => c.id)).toEqual(['c1']);
    // It keeps working on it (it stays connected), and Autopilot is turned on again.
    const listening = fetch(`${base}/agent/next-send?timeout=2&agent=agent-busy-1`);
    await fetch(`${base}/autopilot`, { method: 'POST', headers, body: JSON.stringify({ enabled: true }) });
    await send('c2');
    expect(runs).toHaveLength(1);
    expect(await list('autopilot')).toEqual(['c2']);
    // The run ends without resolving anything: only c2 comes back as a draft.
    await later(80);
    const states = (await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments.map((c) => [c.id, c.state]);
    expect(states).toEqual([['c1', 'sent'], ['c2', 'draft']]);
    await listening;
  });

  it('doesn’t start Claude Code when there’s nothing left for it', async () => {
    const { base, runs, send } = await helper();
    const waited = fetch(`${base}/agent/wait?timeout=5&agent=agent-quick-1`).then((r) => r.json());
    await fetch(`${base}/agent/hello`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 'agent-quick-1', client: { name: 'codex-mcp-client' } }) });
    await later(20);
    await send();
    await waited;
    expect(runs).toHaveLength(0);
  });

  it('runs Autopilot’s pmirror mcp as Autopilot, for this helper', async () => {
    const { runs, send } = await helper();
    await send();
    expect(runs[0].mcp.env).toMatchObject({ PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: String(process.pid) });
  });

  it('pmirror mcp says hello before it waits, and lists comments as itself', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const calls = [];
    const fetch = async (url) => { calls.push(new URL(url).pathname + new URL(url).search); return { ok: true, json: async () => ({ comments: [] }) }; };
    const mcp = createMcp({ port: 1, version: '9.9.9', fetch, session: 'agent-named-1' });
    await mcp.callTool('wait_for_comments');
    expect(calls).toEqual(['/agent/hello', expect.stringMatching(/^\/agent\/wait\?.*agent=agent-named-1/)]);
    await mcp.callTool('list_comments');
    expect(calls.at(-1)).toBe('/agent/comments?agent=agent-named-1');
  });
});

// A comment an agent (or Autopilot) picked up, whose taker may be gone: an
// agent that was quit, or the helper restarted while it worked. The grace is
// short here; it's 15 seconds for real.
describe('a comment whose taker is gone', () => {
  const site = 'https://mirror.example.com';
  const headers = { Origin: site, 'Content-Type': 'application/json' };
  const GRACE = 150;
  const later = (ms) => new Promise((done) => setTimeout(done, ms));
  let bridge;
  const open = new Set<AbortController>();
  afterEach(async () => { for (const request of open) request.abort(); open.clear(); await bridge?.close(); bridge = undefined; });

  // The helper (started again, when held says who had c1 before), with a
  // stand-in Claude Code for Autopilot.
  async function helper({ held = null, autopilot = false } = {}) {
    const { EventEmitter } = await import('node:events');
    const runs = [];
    const spawn = () => {
      const child = new EventEmitter();
      child.stdout = Object.assign(new EventEmitter(), { setEncoding() {} });
      child.stderr = Object.assign(new EventEmitter(), { setEncoding() {} });
      child.kill = () => setTimeout(() => child.emit('close', null), 5);
      runs.push(child);
      return child;
    };
    const store = createStore();
    if (autopilot) store.saveSettings({ autopilot: true });
    if (held) store.saveComments('f1', [comment({ file: 'f1', state: 'sent', sentAt: 1, deliveredAt: 2, deliveredTo: held })]);
    bridge = createBridge({ sites: [site], store, agentGrace: GRACE, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }), autopilotOptions: { spawn, claude: () => '/bin/claude' } });
    const base = `http://127.0.0.1:${await bridge.listen(0)}`;
    // A request that stays open until the test ends (or abort() is called).
    const keep = (path) => {
      const request = new AbortController();
      open.add(request);
      const answer = fetch(base + path, { signal: request.signal }).then((r) => r.json(), () => null);
      return Object.assign(answer, { abort: () => request.abort() });
    };
    return {
      base, runs, keep,
      send: async (id = 'c1') => {
        await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id }) }) });
        await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
      },
      page: async (id = 'c1') => (await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments.find((c) => c.id === id),
      hello: (id) => fetch(`${base}/agent/hello`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, client: { name: 'claude-code' } }) }),
      wait: async (agent, seconds = 1) => (await (await fetch(`${base}/agent/wait?timeout=${seconds}&agent=${agent}`)).json()).comments.map((c) => c.id),
      list: async (agent) => (await (await fetch(`${base}/agent/comments?agent=${agent}`)).json()).comments.map((c) => c.id),
      cancel: async () => (await (await fetch(`${base}/comments/cancel?file=f1`, { method: 'POST', headers })).json()).cancelled,
      // A mirror tab: every list of comments the helper sends it.
      tab() {
        const request = new AbortController();
        open.add(request);
        const lists = [];
        void fetch(`${base}/events`, { headers: { Origin: site }, signal: request.signal }).then(async (response) => {
          const stream = response.body.pipeThrough(new TextDecoderStream()).getReader();
          let buffer = '';
          for (let read; !(read = await stream.read().catch(() => ({ done: true }))).done;) {
            buffer += read.value;
            for (let end; (end = buffer.indexOf('\n\n')) >= 0; buffer = buffer.slice(end + 2)) {
              const block = buffer.slice(0, end);
              if (/^event: comments$/m.test(block)) lists.push(JSON.parse(/^data: (.*)$/m.exec(block)[1]).comments);
            }
          }
        }, () => {});
        return lists;
      },
    };
  }
  // Waits up to a second for check() to be true.
  async function until(check) {
    for (let tries = 0; tries < 100; tries++) {
      if (await check()) return true;
      await later(10);
    }
    return false;
  }

  for (const [who, held] of [['an agent that was quit', 'agent-quit-1'], ['Autopilot, before the helper restarted', 'autopilot']]) {
    it(`waits for an agent again, picked up by ${who}`, async () => {
      const { page, wait } = await helper({ held });
      // Right after the restart it's still theirs: they may be coming back.
      expect(await page()).toMatchObject({ deliveredAt: 2, deliveredTo: held });
      await later(GRACE + 50);
      // Then the page shows it waiting, with Cancel, not Iterating.
      const shown = await page();
      expect(shown).toMatchObject({ state: 'sent', deliveredAt: null });
      expect(shown).not.toHaveProperty('deliveredTo');
      // The next agent gets it.
      expect(await wait('agent-next-1')).toEqual(['c1']);
      expect(await page()).toMatchObject({ deliveredTo: 'agent-next-1' });
    });

    it(`can be taken back, picked up by ${who}`, async () => {
      const { page, cancel } = await helper({ held });
      await later(GRACE + 50);
      expect(await cancel()).toBe(1);
      expect(await page()).toMatchObject({ state: 'draft' });
    });

    it(`tells open tabs when it waits for an agent again, picked up by ${who}`, async () => {
      const { tab } = await helper({ held });
      const lists = tab();
      expect(await until(() => lists.some((list) => list.find((c) => c.id === 'c1')?.deliveredAt === null))).toBe(true);
    });
  }

  it('stays with an agent that’s still there', async () => {
    const { page, hello, keep, cancel } = await helper({ held: 'agent-live-1' });
    // Its pmirror mcp finds the helper again: hello, and it listens.
    await hello('agent-live-1');
    keep('/agent/next-send?timeout=5&agent=agent-live-1');
    await later(GRACE * 2 + 50);
    expect(await page()).toMatchObject({ deliveredAt: 2, deliveredTo: 'agent-live-1' });
    expect(await cancel()).toBe(0);
  });

  it('stays with the agent working on it when the helper restarts: a second agent that waits gets nothing', async () => {
    const { page, keep, wait } = await helper({ held: 'agent-slow-1' });
    // Another agent waits right away; the one working on it is back a moment
    // later (its pmirror mcp listens again).
    const other = wait('agent-other-1');
    await later(GRACE / 3);
    keep('/agent/next-send?timeout=5&agent=agent-slow-1');
    expect(await other).toEqual([]);
    expect(await page()).toMatchObject({ deliveredAt: 2, deliveredTo: 'agent-slow-1' });
  });

  it('stays with the agent working on it when the helper restarts: Autopilot takes only what’s new', async () => {
    const { runs, send, keep, list, page } = await helper({ held: 'agent-slow-1', autopilot: true });
    await send('c2');
    expect(runs).toHaveLength(1);
    expect(await list('autopilot')).toEqual(['c2']);
    keep('/agent/next-send?timeout=5&agent=agent-slow-1');
    await later(GRACE + 50);
    expect(await page('c1')).toMatchObject({ deliveredTo: 'agent-slow-1' });
  });

  it('waits for an agent again when the helper restarted, though the Autopilot run it lost still says hello', async () => {
    const { page, hello, keep, cancel } = await helper({ held: 'autopilot' });
    // The lost run's pmirror mcp, as Autopilot, listening.
    await hello('autopilot');
    keep('/agent/next-send?timeout=5&agent=autopilot');
    await later(GRACE + 50);
    expect(await page()).toMatchObject({ state: 'sent', deliveredAt: null });
    expect(await cancel()).toBe(1);
  });

  it('tells open tabs when the Autopilot run the helper lost goes', async () => {
    const { hello, keep, tab } = await helper({ held: 'autopilot' });
    const lists = tab();
    await hello('autopilot');
    keep('/agent/next-send?timeout=5&agent=autopilot').abort();
    await later(GRACE * 2 + 50);
    expect(lists.at(-1)?.find((c) => c.id === 'c1')).toMatchObject({ state: 'sent', deliveredAt: null });
  });

  it('wakes a waiting agent as soon as one is freed, not when its wait ends', async () => {
    const { send, wait, keep } = await helper();
    // Agent A picks c1 up, then is quit.
    const first = wait('agent-gone-1');
    await later(20);
    await send();
    expect(await first).toEqual(['c1']);
    // B waits meanwhile.
    const started = Date.now();
    expect(await wait('agent-next-1', 3)).toEqual(['c1']);
    expect(Date.now() - started).toBeLessThan(1500);
  });

  it('wakes a listening agent (channel) as soon as one is freed', async () => {
    const { send, wait, keep } = await helper();
    const first = wait('agent-gone-1');
    await later(20);
    await send();
    expect(await first).toEqual(['c1']);
    const started = Date.now();
    expect(await keep('/agent/next-send?timeout=3&agent=agent-listen-1')).toEqual({ waiting: 1 });
    expect(Date.now() - started).toBeLessThan(1500);
  });

  it('starts Autopilot as soon as one is freed', async () => {
    const { runs, send, wait, list } = await helper({ autopilot: true });
    // An agent picks c1 up (Autopilot steps aside), then is quit.
    const first = wait('agent-gone-1');
    await later(20);
    await send();
    expect(await first).toEqual(['c1']);
    expect(runs).toHaveLength(0);
    expect(await until(() => runs.length === 1)).toBe(true);
    expect(await list('autopilot')).toEqual(['c1']);
  });

  it('starts Autopilot when the helper restarted and the agent that had one doesn’t come back', async () => {
    const { runs, list } = await helper({ held: 'agent-quit-1', autopilot: true });
    expect(runs).toHaveLength(0);
    expect(await until(() => runs.length === 1)).toBe(true);
    expect(await list('autopilot')).toEqual(['c1']);
  });

  it('stays freed when the agent that had it comes back, and that agent’s wait gets it', async () => {
    const { send, wait, page } = await helper();
    const first = wait('agent-stall-1');
    await later(20);
    await send();
    expect(await first).toEqual(['c1']);
    // It stalls (a laptop asleep) past the grace: c1 waits for an agent again.
    expect(await until(async () => (await page()).deliveredAt === null)).toBe(true);
    // Back, it waits again, and gets it.
    expect(await wait('agent-stall-1')).toEqual(['c1']);
    expect(await page()).toMatchObject({ deliveredTo: 'agent-stall-1' });
  });

  it('isn’t one of your agents in the Agents menu: Autopilot’s own pmirror mcp', async () => {
    const { createAgentRegistry } = await import('../bridge/agents.mjs');
    const registry = createAgentRegistry();
    registry.hello('autopilot', 'claude-code', '2.1');
    expect(registry.list()).toEqual([]);
    expect(registry.has('autopilot')).toBe(true);
  });
});

// The helper crashed (or was killed) during an Autopilot run: nothing is left
// to stop the run, or to take what it did.
describe('an Autopilot run its helper lost', () => {
  const later = (ms) => new Promise((done) => setTimeout(done, ms));
  // Autopilot's pmirror mcp, as the helper with id 'start-1' (process 4242)
  // started it, under its Claude Code (process 777).
  const autopilot = { PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: '4242', PMIRROR_HELPER_ID: 'start-1' };
  async function guard({ env = autopilot, alive = () => true, answer = async () => 'start-1', parentNow = () => 777, patience = 1000 } = {}) {
    const { guardAutopilot } = await import('../bridge/mcp.mjs');
    const killed = [];
    let exited = 0;
    const fetch = async (url) => {
      expect(new URL(url).pathname).toBe('/agent/helper');
      const helper = await answer();
      return { ok: true, json: async () => ({ helper }) };
    };
    const stop = guardAutopilot({ env, port: 1, fetch, parent: 777, parentNow, alive, kill: (pid, signal) => killed.push([pid, signal]), exit: () => { exited += 1; }, every: 5, patience });
    return { stop, killed, exited: () => exited };
  }

  it('ends its Claude Code when the helper’s process is gone', async () => {
    const { killed, exited } = await guard({ alive: () => false });
    await later(40);
    expect(killed).toEqual([[777, 'SIGTERM']]);
    expect(exited()).toBe(1);
  });

  it('ends it when the helper that answers is another one, though its process id is in use again', async () => {
    const { killed } = await guard({ answer: async () => 'start-2' });
    await later(40);
    expect(killed).toEqual([[777, 'SIGTERM']]);
  });

  it('ends it when no helper has answered for as long as a helper waits for an agent to come back', async () => {
    const { killed } = await guard({ answer: async () => { throw new Error('refused'); }, patience: 80 });
    await later(40);
    expect(killed).toEqual([]);
    await later(100);
    expect(killed).toEqual([[777, 'SIGTERM']]);
  });

  it('keeps it while its own helper answers', async () => {
    const { stop, killed, exited } = await guard();
    await later(60);
    stop();
    expect(killed).toEqual([]);
    expect(exited()).toBe(0);
  });

  it('only watches Autopilot’s own pmirror mcp: never one of your agents’, whatever its settings say', async () => {
    for (const env of [{ PMIRROR_HELPER: '4242', PMIRROR_HELPER_ID: 'start-1' }, { PMIRROR_AGENT: 'agent-mine-1', PMIRROR_HELPER: '4242', PMIRROR_HELPER_ID: 'start-1' }, { PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: '4242' }, { PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER_ID: 'start-1' }]) {
      const { stop, killed, exited } = await guard({ env, alive: () => false });
      await later(30);
      expect(stop, JSON.stringify(env)).toBe(null);
      expect(killed).toEqual([]);
      expect(exited()).toBe(0);
    }
  });

  it('never ends a process that isn’t its Claude Code any more: it only stops itself', async () => {
    const { killed, exited } = await guard({ alive: () => false, parentNow: () => 1 });
    await later(40);
    expect(killed).toEqual([]);
    expect(exited()).toBe(1);
  });

  it('tells Autopilot’s pmirror mcp which helper started it', async () => {
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const { EventEmitter } = await import('node:events');
    const runs = [];
    const spawn = (bin, args) => {
      const child = Object.assign(new EventEmitter(), { stdout: Object.assign(new EventEmitter(), { setEncoding() {} }), stderr: Object.assign(new EventEmitter(), { setEncoding() {} }), kill() {} });
      runs.push(JSON.parse(args[args.indexOf('--mcp-config') + 1]).mcpServers.pmirror.env);
      return child;
    };
    const site = 'https://mirror.example.com';
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const bridge = createBridge({ sites: [site], store, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }), autopilotOptions: { spawn, claude: () => '/bin/claude' } });
    try {
      const base = `http://127.0.0.1:${await bridge.listen(0)}`;
      const { helper } = await (await fetch(`${base}/agent/helper`)).json();
      expect(helper).toMatch(/^[\w-]{16,}$/);
      await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
      await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
      expect(runs[0]).toEqual({ PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: String(process.pid), PMIRROR_HELPER_ID: helper });
      // Another site can't read it.
      expect((await fetch(`${base}/agent/helper`, { headers: { Origin: 'https://elsewhere.example.com' } })).status).toBe(403);
    } finally {
      await bridge.close();
    }
  });

  // Real processes: a stand-in Claude Code that starts pmirror mcp the way a
  // run does, and a helper (this test) that answers as one start.
  it('ends a real run whose helper is gone or another one, and leaves the rest alone', async () => {
    const { spawn } = await import('node:child_process');
    const { once } = await import('node:events');
    const dir = mkdtempSync(join(tmpdir(), 'pmirror-orphan-'));
    const claude = join(dir, 'claude.mjs');
    writeFileSync(claude, [
      "import { spawn } from 'node:child_process';",
      'const [env, command, ...args] = process.argv.slice(2);',
      "spawn(command, args, { stdio: ['pipe', 'pipe', 'ignore'], env: { ...process.env, ...JSON.parse(env) } });",
      'setInterval(() => {}, 1000);',
    ].join('\n'));
    // pmirror mcp, talking to this test's helper.
    const runner = join(dir, 'mcp.mjs');
    writeFileSync(runner, `import { runMcp } from ${JSON.stringify(new URL('../bridge/mcp.mjs', import.meta.url).href)};\nrunMcp({ port: Number(process.argv[2]), version: 'test' });\n`);
    const cli = new URL('../bridge/cli.mjs', import.meta.url).pathname;
    const bridge = createBridge({ sites: [], paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }) });
    const port = await bridge.listen(0);
    const { helper } = await (await fetch(`http://127.0.0.1:${port}/agent/helper`)).json();
    // A process that has ended, and one using a process id (as the helper's could be again).
    const ended = spawn(process.execPath, ['-e', '']);
    await once(ended, 'exit');
    const other = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)']);
    const run = (env, command = [process.execPath, runner, String(port)]) => spawn(process.execPath, [claude, JSON.stringify(env), ...command]);
    const lost = run({ PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: String(ended.pid), PMIRROR_HELPER_ID: helper });
    const reused = run({ PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: String(other.pid), PMIRROR_HELPER_ID: 'an-earlier-start' });
    const kept = run({ PMIRROR_AGENT: 'autopilot', PMIRROR_HELPER: String(process.pid), PMIRROR_HELPER_ID: helper });
    // Your own Claude Code, with the variable set by mistake: its pmirror mcp isn't Autopilot's.
    const yours = run({ PMIRROR_HELPER: String(ended.pid), PMIRROR_HELPER_ID: 'an-earlier-start' }, [process.execPath, cli, 'mcp']);
    try {
      const started = Date.now();
      for (const ends of [lost, reused]) {
        const [, signal] = await once(ends, 'exit');
        expect(signal).toBe('SIGTERM');
      }
      expect(Date.now() - started).toBeLessThan(5000);
      await later(Math.max(0, 2500 - (Date.now() - started)));
      for (const stays of [kept, yours]) {
        expect(stays.exitCode).toBe(null);
        expect(stays.signalCode).toBe(null);
      }
    } finally {
      for (const child of [lost, reused, kept, yours, other]) child.kill();
      await bridge.close();
    }
  }, 15_000);
});

describe('what you’ve read, and undos that come back', () => {
  const done = (id, resolvedAt, more = {}) => comment({ id, n: resolvedAt, state: 'resolved', resolvedAt, sentAt: resolvedAt - 1, note: `${id} changed`, ...more });

  it('reading the newest change marks the older ones on its frame as read, for every tab and reload', () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [done('a', 1), done('b', 2), done('z', 1, { frame: '9A-0' })]);
    const after = comments.read('f1', 'b');
    expect(after.map((c) => [c.id, c.read ?? false])).toEqual([['a', true], ['z', false]]);
    // The mark is stored with the comment.
    expect(createComments({ store: { ...createStore(), comments: () => after } }).list('f1')[0]).toMatchObject({ id: 'a', read: true });
    expect(cleanComment({ ...after[0], file: 'f1' })).toMatchObject({ read: true });
    expect(cleanComment(comment({ read: true }))).not.toHaveProperty('read'); // only on a done one
  });

  it('reading an undone change marks nothing, so ⌘Z still reaches the change before it', () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [done('a', 1), done('b', 2), done('c', 4, { undo: { text: 'Bigger title', note: 'Title 20 → 24px' } })]);
    expect(comments.read('f1', 'c').map((c) => [c.id, c.read ?? false])).toEqual([['a', false], ['b', false]]);
  });

  it('an undo the agent couldn’t do comes back as the comment on screen, not as an undo', () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [done('a', 1, { undo: { text: 'Bigger title', note: 'Title 20 → 24px' }, state: 'sent', resolvedAt: null })]);
    comments.giveBack({ a: 'The title was changed since' });
    expect(comments.list('f1')[0]).toMatchObject({ state: 'draft', reason: 'The title was changed since', undo: null });
    // Sent again as it is, it asks for what it says.
    comments.send('f1');
    expect(comments.open()[0].undo).toBeNull();
  });

  it('an undo taken back before an agent had it is the comment on screen too', () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [done('a', 1)]);
    comments.undo('f1', 'a');
    expect(comments.cancel('f1').comments[0]).toMatchObject({ state: 'draft', undo: null });
  });

  it('a draft stored with an undo (before this) is sent as what it says', () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [comment({ id: 'a', undo: { text: 'Bigger title', note: '' } })]);
    comments.send('f1');
    expect(comments.open()[0].undo).toBeNull();
  });

  it('the helper marks what you read when the page says so, and tells every tab', async () => {
    const site = 'https://mirror.example.com';
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const store = createStore();
    const bridge = createBridge({ sites: [site], store, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }) });
    try {
      const base = `http://127.0.0.1:${await bridge.listen(0)}`;
      for (const c of [done('a', 1), done('b', 2)]) await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: c }) });
      const read = await (await fetch(`${base}/comments?file=f1&id=b&read=1`, { method: 'DELETE', headers })).json();
      expect(read.comments.map((c) => [c.id, c.read ?? false])).toEqual([['a', true]]);
      // A plain delete (an emptied comment) marks nothing.
      await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: done('c', 3) }) });
      const plain = await (await fetch(`${base}/comments?file=f1&id=c`, { method: 'DELETE', headers })).json();
      expect(plain.comments.map((c) => c.id)).toEqual(['a']);
    } finally {
      await bridge.close();
    }
  });
});
