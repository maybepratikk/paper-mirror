// Saving while another program has the file open: on Windows, the rename or
// removal fails for a moment (EPERM, EACCES or EBUSY). Put in here by making
// fs fail a number of times, on any system, as Windows would.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore } from '../bridge/store.mjs';
import { createBridge } from '../bridge/service.mjs';
import { spawnSync } from 'node:child_process';

vi.mock('node:fs', async (original) => {
  const real = await original<typeof import('node:fs')>();
  return { ...real, renameSync: vi.fn(real.renameSync), rmSync: vi.fn(real.rmSync), writeFileSync: vi.fn(real.writeFileSync), readFileSync: vi.fn(real.readFileSync) };
});

const real = await vi.importActual<typeof import('node:fs')>('node:fs');
const platform = process.platform;
const pretend = (name: string) => Object.defineProperty(process, 'platform', { value: name, configurable: true });
const busy = (code: string) => () => { throw Object.assign(new Error(`${code}: operation not permitted`), { code }); };
const renames = vi.mocked(fs.renameSync);
const removals = vi.mocked(fs.rmSync);
const writes = vi.mocked(fs.writeFileSync);
const reads = vi.mocked(fs.readFileSync);
const onDisk = (dir: string, name: string) => JSON.parse(fs.readFileSync(join(dir, name), 'utf8'));
// New files beside the old ones: one being written (.part), or one that waits (.waiting).
const parts = (dir: string) => fs.readdirSync(dir).filter((name) => name.endsWith('.part') || name.endsWith('.waiting'));
const HELD = (name: string) => `Couldn’t save ${name} (EBUSY). It keeps what was saved before; this change is kept and saved as soon as it can be.`;
const later = (ms: number) => new Promise((done) => setTimeout(done, ms));
// Held: renaming onto a file whose name ends so fails, as while another program has it open.
const hold = (...names: string[]) => renames.mockImplementation((from, to) => {
  if (names.some((name) => String(to).endsWith(name))) busy('EBUSY')();
  return real.renameSync(from, to);
});

// Tests that wait for a held file two or three times (up to 1.5 s each, as
// the store does) have a time limit of their own: a busy machine adds to it.
describe('saving a file another program has open', () => {
  let dir: string;
  let said: string[];
  let store: ReturnType<typeof createStore>;
  let opened: ReturnType<typeof createStore>[];
  // A helper starting on the folder (this test's log, unless it has its own).
  const open = (options: { log?: (message: string) => void, retryMs?: number, open?: boolean } = {}) => {
    const lines = said;
    const started = createStore(dir, { log: (message: string) => lines.push(message), ...options });
    opened.push(started);
    return started;
  };
  beforeEach(() => {
    dir = fs.mkdtempSync(join(tmpdir(), 'pm-store-busy-'));
    said = [];
    opened = [];
    store = open();
    renames.mockClear();
    removals.mockClear();
  });
  afterEach(() => {
    pretend(platform);
    renames.mockReset().mockImplementation(real.renameSync);
    removals.mockReset().mockImplementation(real.rmSync);
    writes.mockReset().mockImplementation(real.writeFileSync);
    reads.mockReset().mockImplementation(real.readFileSync);
    // Stopped, so none of them tries again after the folder is gone.
    for (const each of opened) each.flush();
    real.rmSync(dir, { recursive: true, force: true });
  });

  it.each(['EPERM', 'EACCES', 'EBUSY'])('on Windows, tries a rename that fails with %s again, and saves', (code) => {
    pretend('win32');
    store.saveSettings({ mode: 'saver' });
    renames.mockImplementationOnce(busy(code)).mockImplementationOnce(busy(code)).mockImplementationOnce(busy(code));
    const started = Date.now();
    store.saveSettings({ mode: 'live' });
    expect(Date.now() - started).toBeLessThan(500);
    expect(renames).toHaveBeenCalledTimes(5); // 1 for the first save, 3 that failed, and the one that worked
    expect(onDisk(dir, 'settings.json')).toEqual({ mode: 'live' });
    expect(parts(dir)).toEqual([]);
    expect(said).toEqual([]);
  });

  it('on Windows, gives up after about 1.5 s: says so, keeps the old file whole, and keeps the change until a save works', async () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a' }]);
    hold('comments-file-a.json');
    const started = Date.now();
    store.saveComments('file-a', [{ id: 'a' }, { id: 'b' }]);
    const took = Date.now() - started;
    expect(took).toBeGreaterThanOrEqual(1300);
    expect(took).toBeLessThan(2500);
    expect(renames.mock.calls.length).toBeGreaterThan(10);
    // The file is what was saved before, whole; what didn't save is read in
    // its place, and waits beside it, whole, for the next start.
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
    expect(onDisk(dir, 'comments-file-a.json.waiting')).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(parts(dir)).toEqual(['comments-file-a.json.waiting']);
    expect(said).toEqual([HELD('comments-file-a.json')]);
    expect(store.comments('file-a')).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(store.allComments()).toEqual([{ id: 'a' }, { id: 'b' }]);
    // Once the other program lets go, the next change saves it all.
    renames.mockImplementation(real.renameSync);
    store.saveComments('file-a', [...store.comments('file-a'), { id: 'c' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
    expect(parts(dir)).toEqual([]);
    expect(said.at(-1)).toBe('Saved comments-file-a.json again.');
  });

  it('lists the comments of a file whose first save failed', () => {
    pretend('win32');
    renames.mockImplementation(busy('EPERM'));
    store.saveComments('file-b', [{ id: 'b' }]);
    expect(fs.existsSync(join(dir, 'comments-file-b.json'))).toBe(false);
    expect(store.allComments()).toEqual([{ id: 'b' }]);
  });

  it('on Windows, tries again to remove the file of a file with no comments left', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a' }]);
    removals.mockImplementationOnce(busy('EPERM')).mockImplementationOnce(busy('EPERM'));
    store.saveComments('file-a', []);
    expect(fs.existsSync(join(dir, 'comments-file-a.json'))).toBe(false);
    expect(store.comments('file-a')).toEqual([]);
    expect(said).toEqual([]);
  });

  it('on Windows, when the file can’t be removed, reads it as empty and says so', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a' }]);
    removals.mockImplementation(busy('EPERM'));
    store.saveComments('file-a', []);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
    expect(store.comments('file-a')).toEqual([]);
    expect(store.allComments()).toEqual([]);
    expect(said).toHaveLength(1);
  });

  it('elsewhere, fails at once, as it always did, keeping the old file and saying so', () => {
    pretend('darwin');
    store.saveSettings({ mode: 'saver' });
    renames.mockImplementation((from, to) => { if (String(to).endsWith('settings.json')) busy('EPERM')(); return real.renameSync(from, to); });
    const started = Date.now();
    store.saveSettings({ mode: 'live' });
    expect(Date.now() - started).toBeLessThan(100);
    expect(renames).toHaveBeenCalledTimes(3); // the first save, the one that failed, and the new file put beside it
    expect(onDisk(dir, 'settings.json')).toEqual({ mode: 'saver' });
    expect(onDisk(dir, 'settings.json.waiting')).toEqual({ mode: 'live' });
    expect(store.settings()).toEqual({ mode: 'live' });
    expect(said).toHaveLength(1);
  });

  it('on Windows, fails at once on other errors', () => {
    pretend('win32');
    renames.mockImplementation(busy('ENOSPC'));
    const started = Date.now();
    store.saveSettings({ mode: 'live' });
    expect(Date.now() - started).toBeLessThan(100);
    expect(renames).toHaveBeenCalledTimes(2); // the save, and putting the new file beside the old one (which failed too)
    expect(said[0]).toContain('(ENOSPC)');
  });
  it('on Windows, waits only the first time: a file that stays held doesn’t stop the helper again', () => {
    pretend('win32');
    hold('comments-file-a.json');
    let started = Date.now();
    store.saveComments('file-a', [{ id: 'a' }]);
    expect(Date.now() - started).toBeGreaterThanOrEqual(1300);
    // Every later save tries once and goes on, to it or to another held file.
    hold('comments-file-a.json', 'settings.json');
    started = Date.now();
    for (let i = 0; i < 10; i++) store.saveComments('file-a', [{ id: 'a' }, { id: `b${i}` }]);
    store.saveSettings({ mode: 'live' });
    expect(Date.now() - started).toBeLessThan(300);
    expect(store.comments('file-a')).toEqual([{ id: 'a' }, { id: 'b9' }]);
    expect(store.settings()).toEqual({ mode: 'live' });
    // A file that isn't held still saves.
    store.saveComments('file-b', [{ id: 'x' }]);
    expect(onDisk(dir, 'comments-file-b.json')).toEqual([{ id: 'x' }]);
    expect(said).toEqual([HELD('comments-file-a.json'), HELD('settings.json')]);
  });

  it('on Windows, soon after waiting didn’t help, doesn’t wait again', () => {
    pretend('win32');
    hold('settings.json');
    store.saveSettings({ mode: 'saver' });
    renames.mockImplementation(real.renameSync);
    store.saveSettings({ mode: 'live' }); // saves: nothing is held now
    hold('settings.json');
    const started = Date.now();
    store.saveSettings({ mode: 'saver' });
    expect(Date.now() - started).toBeLessThan(300);
    expect(store.settings()).toEqual({ mode: 'saver' });
  });

  it('puts a held change in place by itself once the other program lets go', async () => {
    pretend('win32');
    const quick = open({ retryMs: 30 });
    quick.saveComments('file-a', [{ id: 'a' }]);
    hold('comments-file-a.json');
    quick.saveComments('file-a', [{ id: 'a' }, { id: 'b' }]);
    await later(100);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]); // still held
    renames.mockImplementation(real.renameSync);
    await later(100);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(parts(dir)).toEqual([]);
    expect(said).toEqual([HELD('comments-file-a.json'), 'Saved comments-file-a.json again.']);
  });

  it('puts a held change in place when another file saves', () => {
    pretend('win32');
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a' }]);
    renames.mockImplementation(real.renameSync);
    store.saveComments('file-b', [{ id: 'b' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
    expect(onDisk(dir, 'comments-file-b.json')).toEqual([{ id: 'b' }]);
    expect(parts(dir)).toEqual([]);
  });

  it('when the helper stops, tries once more; what still can’t be saved is named, and the next start saves it', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a' }]);
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a', state: 'resolved', note: 'made it red' }]);
    store.saveComments('file-c', []);
    const started = Date.now();
    store.flush();
    expect(Date.now() - started).toBeLessThan(2500); // patience once, for all of them
    expect(said.at(-1)).toBe('Couldn’t save comments-file-a.json before stopping. It keeps what was saved before; the next start saves what’s waiting beside it.');
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
    // Still held at the next start: read from beside it, and saved once it can be.
    const next = open();
    expect(next.comments('file-a')).toEqual([{ id: 'a', state: 'resolved', note: 'made it red' }]);
    expect(next.allComments()).toEqual([{ id: 'a', state: 'resolved', note: 'made it red' }]);
    // Let go: the start after that puts it in place.
    renames.mockImplementation(real.renameSync);
    const third = open();
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a', state: 'resolved', note: 'made it red' }]);
    expect(third.comments('file-a')).toEqual([{ id: 'a', state: 'resolved', note: 'made it red' }]);
    expect(parts(dir)).toEqual([]);
  }, 15_000);

  it('a change made while the helper stops is made on what was waiting, not on the old file', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a0' }]);
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }]);
    store.flush();
    const stopped = 'Couldn’t save comments-file-a.json before stopping. It keeps what was saved before; the next start saves what’s waiting beside it.';
    expect(said.at(-1)).toBe(stopped);
    // Autopilot gives back what it had, after the last try.
    expect(store.comments('file-a')).toEqual([{ id: 'a0' }, { id: 'a1' }]);
    store.saveComments('file-a', [...store.comments('file-a'), { id: 'a2', state: 'draft' }]);
    expect(onDisk(dir, 'comments-file-a.json.waiting')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2', state: 'draft' }]);
    expect(said.at(-1)).toBe(stopped);
    // Another file that can't be saved now: the next start saves it, not "as soon as it can be".
    hold('comments-file-a.json', 'settings.json');
    store.saveSettings({ mode: 'live' });
    expect(said.at(-1)).toBe('Couldn’t save settings.json (EBUSY). It keeps what was saved before; the next start saves this change.');
    renames.mockImplementation(real.renameSync);
    const next = open();
    expect(next.comments('file-a')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2', state: 'draft' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2', state: 'draft' }]);
    expect(next.settings()).toEqual({ mode: 'live' });
    expect(parts(dir)).toEqual([]);
  }, 15_000);

  it('a helper that waits for another one to close leaves the folder alone, and picks up what was left once it’s the helper', async () => {
    pretend('win32');
    const running = open({ retryMs: 30 });
    running.saveComments('file-a', [{ id: 'a0' }]);
    hold('comments-file-a.json');
    running.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }]);
    const waiting = open({ retryMs: 30, open: false });
    expect(waiting.comments('file-a')).toEqual([{ id: 'a0' }]); // it reads what's on disk, and nothing more
    running.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    await later(150);
    expect(onDisk(dir, 'comments-file-a.json.waiting')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    // It never was the helper: it saves nothing when it ends.
    waiting.flush();
    expect(fs.existsSync(join(dir, 'usage.json'))).toBe(false);
    expect(onDisk(dir, 'comments-file-a.json.waiting')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    // The running one stops while it's still held; the next is the helper now.
    running.flush();
    const next = open({ open: false });
    renames.mockImplementation(real.renameSync);
    next.open();
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    expect(next.comments('file-a')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    expect(parts(dir)).toEqual([]);
  }, 15_000);

  it('a save cut short (a full disk, or the computer stopping) loses only its own change, not what waited beside the file', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a0' }]);
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }]);
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    // The next new file is cut short half way.
    writes.mockImplementationOnce((file, data, options) => {
      real.writeFileSync(file, String(data).slice(0, 10), options);
      throw Object.assign(new Error('ENOSPC: no space left on device'), { code: 'ENOSPC' });
    });
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }, { id: 'a3' }]);
    expect(onDisk(dir, 'comments-file-a.json.waiting')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    expect(parts(dir)).toEqual(['comments-file-a.json.waiting']);
    // The computer stops here: the next start has all but the last change.
    renames.mockImplementation(real.renameSync);
    const next = open();
    expect(next.comments('file-a')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    expect(parts(dir)).toEqual([]);
  });

  it('at the start, drops what waits beside a file when it’s older than the file, not whole, of the wrong kind, a design, or left by an older version', () => {
    store.saveComments('file-a', [{ id: 'new' }]);
    store.saveSettings({ mode: 'live' });
    const put = (name: string, text: string) => real.writeFileSync(join(dir, name), text);
    put('comments-file-a.json.waiting', JSON.stringify([{ id: 'old' }]));
    const dayAgo = new Date(Date.now() - 86_400_000);
    fs.utimesSync(join(dir, 'comments-file-a.json.waiting'), dayAgo, dayAgo);
    put('comments-file-b.json.waiting', '{"not":"a list"}');
    put('settings.json.waiting', '"hello"');
    put('links-file-a.json.waiting', 'null');
    put('last-frame.json.waiting', '{"html":"<p>old design</p>"}');
    put('last-frame.json.part', '{"html":"<p>old design</p>"}');
    // 0.7.4 left this when its rename failed, then emptied the file. It never read it.
    put('comments-file-c.json.part', JSON.stringify([{ id: 'done', state: 'sent' }]));
    said.length = 0;
    const next = open();
    // Each change it leaves out is named: none goes without a word.
    expect(said.sort()).toEqual([
      'Left out comments-file-a.json.waiting: comments-file-a.json was saved after it.',
      'Left out comments-file-b.json.waiting: it isn’t whole.',
      'Left out links-file-a.json.waiting: it isn’t whole.',
      'Left out settings.json.waiting: it isn’t whole.',
    ]);
    expect(next.comments('file-a')).toEqual([{ id: 'new' }]);
    expect(next.comments('file-b')).toEqual([]);
    expect(next.comments('file-c')).toEqual([]);
    expect(next.allComments()).toEqual([{ id: 'new' }]);
    expect(next.settings()).toEqual({ mode: 'live' });
    expect(next.links('file-a')).toEqual([]);
    expect(fs.readdirSync(dir).sort()).toEqual(['comments-file-a.json', 'settings.json']);
  });

  it('on Windows, a file it can’t save doesn’t stop another one waiting its moment', () => {
    pretend('win32');
    // settings.json can't be saved (its disk is full, say), and it didn't wait.
    renames.mockImplementation((from, to) => { if (String(to).endsWith('settings.json')) busy('ENOSPC')(); return real.renameSync(from, to); });
    store.saveSettings({ mode: 'live' });
    said.length = 0;
    // A comments file held for a moment still gets its wait, and saves without a word.
    renames.mockImplementationOnce(busy('EBUSY')).mockImplementationOnce(busy('EBUSY'));
    store.saveComments('file-a', [{ id: 'a' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
    expect(said).toEqual([]);
  });

  it('when the helper stops while a file is held, what Autopilot had comes back as drafts beside what waited, and the next start has both', async () => {
    const { EventEmitter } = await import('node:events');
    pretend('win32');
    // Claude Code takes a moment to quit after it's told to.
    let base = '';
    const spawn = () => {
      const child = Object.assign(new EventEmitter(), {
        stdout: Object.assign(new EventEmitter(), { setEncoding() {} }),
        stderr: Object.assign(new EventEmitter(), { setEncoding() {} }),
        kill: () => setTimeout(() => child.emit('close', 143), 50),
      });
      setTimeout(() => fetch(`${base}/agent/comments?agent=autopilot`).catch(() => {}), 5); // list_comments: it has them
      return child;
    };
    const site = 'https://example.com';
    const note = (id: string, text: string) => ({ id, frame: '1A-0', frameName: 'Home', node: '1B-0', at: [0.2, 0.5], n: 1, text, state: 'draft', html: '<h1>Hi</h1>', label: 'Hi', layerName: 'Title' });
    store.saveSettings({ autopilot: true });
    const bridge = createBridge({ sites: [site], store, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }) as never, autopilotOptions: { spawn, claude: () => '/bin/claude' } });
    base = `http://127.0.0.1:${await bridge.listen(0)}`;
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: note('a1', 'Bigger title') }) });
    await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers });
    for (let tries = 0; tries < 50 && !store.comments('f1')[0]?.deliveredAt; tries++) await later(10);
    expect(store.comments('f1')[0]).toMatchObject({ id: 'a1', state: 'sent', deliveredTo: 'autopilot' });
    // Held: a new draft waits beside the file.
    hold('comments-f1.json');
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: note('a2', 'my new note') }) });
    await bridge.close();
    await later(150); // Claude Code has quit
    renames.mockImplementation(real.renameSync);
    const next = open();
    expect(next.comments('f1').map(({ id, state }) => ({ id, state }))).toEqual([{ id: 'a1', state: 'draft' }, { id: 'a2', state: 'draft' }]);
    expect(said.filter((line) => line.startsWith('autopilot:'))).toEqual([]);
  }, 15_000);

  it('a change that saves before the helper stops is there at the next start', () => {
    pretend('win32');
    hold('settings.json');
    store.saveSettings({ mode: 'saver' });
    renames.mockImplementation(real.renameSync);
    store.flush();
    expect(open().settings()).toEqual({ mode: 'saver' });
    expect(parts(dir)).toEqual([]);
  });

  it('a removal that waited is done at the next start', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a' }]);
    removals.mockImplementation(busy('EPERM'));
    store.saveComments('file-a', []);
    store.flush();
    removals.mockImplementation(real.rmSync);
    const next = open();
    expect(fs.existsSync(join(dir, 'comments-file-a.json'))).toBe(false);
    expect(next.comments('file-a')).toEqual([]);
    expect(parts(dir)).toEqual([]);
  });

  it('deleting the last comments while an old file beside it is held empties the file, and the next start has none', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a0' }]);
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }]); // waits beside it
    // A backup tool goes through the folder: now what waits is held, the file free.
    hold('comments-file-a.json.waiting');
    removals.mockImplementation((path, options) => { if (String(path).endsWith('.waiting')) busy('EBUSY')(); return real.rmSync(path, options); });
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a0' }, { id: 'a1' }, { id: 'a2' }]);
    const started = Date.now();
    store.saveComments('file-a', []);
    expect(Date.now() - started).toBeLessThan(500); // the file is free: no wait
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([]);
    store.flush();
    expect(said.filter((line) => line.includes('before stopping'))).toEqual([]);
    // Quit, and the hold ends: the old one beside it goes, and so does the empty file.
    renames.mockImplementation(real.renameSync);
    removals.mockImplementation(real.rmSync);
    const next = open();
    expect(next.comments('file-a')).toEqual([]);
    expect(next.allComments()).toEqual([]);
    expect(fs.readdirSync(dir).filter((name) => name.startsWith('comments-'))).toEqual([]);
  });

  it('deleting a held file’s last comment on a full disk loses only the deletion, not the change waiting beside it', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a0', state: 'sent' }]);
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a0', state: 'resolved' }]); // waits beside it
    removals.mockImplementation((path, options) => { if (String(path).endsWith('comments-file-a.json')) busy('EBUSY')(); return real.rmSync(path, options); });
    writes.mockImplementation(busy('ENOSPC'));
    store.saveComments('file-a', []);
    // The computer stops here: at worst it's resolved, never sent again.
    renames.mockImplementation(real.renameSync);
    removals.mockImplementation(real.rmSync);
    writes.mockImplementation(real.writeFileSync);
    expect(open().comments('file-a')).toEqual([{ id: 'a0', state: 'resolved' }]);
  });

  it('when a change can’t even wait beside its file, the stop says it was only in memory', () => {
    pretend('win32');
    store.saveComments('file-a', [{ id: 'a0' }]);
    store.saveComments('file-b', [{ id: 'b0' }]);
    hold('comments-file-a.json', 'comments-file-a.json.waiting', 'comments-file-b.json');
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }]);
    store.saveComments('file-b', [{ id: 'b0' }, { id: 'b1' }]);
    said.length = 0;
    store.flush();
    expect(said).toEqual([
      'Couldn’t save comments-file-b.json before stopping. It keeps what was saved before; the next start saves what’s waiting beside it.',
      'Couldn’t save comments-file-a.json before stopping, nor put the change beside it. It keeps what was saved before; the change was only in memory and is lost.',
    ]);
  }, 15_000);

  it('at the start, keeps what waits beside a file that can’t be read yet, says so, and reads it again', async () => {
    store.saveComments('file-a', [{ id: 'a0' }]);
    real.writeFileSync(join(dir, 'comments-file-a.json.waiting'), JSON.stringify([{ id: 'a0' }, { id: 'a1' }]));
    // Another program has it open without letting it be read.
    reads.mockImplementation((path, options) => { if (String(path).endsWith('.waiting')) busy('EBUSY')(); return real.readFileSync(path, options); });
    said.length = 0;
    const next = open({ retryMs: 20 });
    await later(100);
    expect(said).toEqual(['Couldn’t read comments-file-a.json.waiting (EBUSY), a change that wasn’t saved. It stays, and is read again in a few seconds.']);
    reads.mockImplementation(real.readFileSync);
    expect(onDisk(dir, 'comments-file-a.json.waiting')).toEqual([{ id: 'a0' }, { id: 'a1' }]);
    // Let go: read and put in place.
    for (let tries = 0; tries < 50 && parts(dir).length; tries++) await later(10);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a0' }, { id: 'a1' }]);
    expect(next.comments('file-a')).toEqual([{ id: 'a0' }, { id: 'a1' }]);
    expect(parts(dir)).toEqual([]);
  });

  it('at the start, what waits beside a file isn’t taken as older when the file is stamped ahead of the clock (it was put back since)', () => {
    store.saveComments('file-a', [{ id: 'a0' }]);
    const hourAhead = new Date(Date.now() + 3_600_000);
    fs.utimesSync(join(dir, 'comments-file-a.json'), hourAhead, hourAhead);
    pretend('win32');
    hold('comments-file-a.json');
    store.saveComments('file-a', [{ id: 'a0' }, { id: 'a1' }]); // waits beside it, stamped now
    store.flush();
    renames.mockImplementation(real.renameSync);
    said.length = 0;
    const next = open();
    expect(next.comments('file-a')).toEqual([{ id: 'a0' }, { id: 'a1' }]);
    expect(said).toEqual(['comments-file-a.json is stamped 60 min from now (the clock was put back since it was saved): what waits beside it is taken as newer.']);
    expect(parts(dir)).toEqual([]);
  }, 15_000);

  it('a stopping helper makes its last save before it gives up the port', async () => {
    const bridge = createBridge({ sites: ['https://example.com'], store, paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; }, async close() {} }) as never });
    const port = await bridge.listen(0);
    // Whether another helper could take the port at that moment.
    let free: boolean | null = null;
    const flush = store.flush;
    store.flush = () => {
      free ??= spawnSync(process.execPath, ['-e', `require('node:net').createServer().once('error', () => process.exit(1)).listen(${port}, '127.0.0.1', () => process.exit(0))`]).status === 0;
      flush();
    };
    await bridge.close();
    expect(free).toBe(false);
  });

  it('a file cut short (the computer stopped mid-save) beside one is left out at the next start', () => {
    store.saveComments('file-a', [{ id: 'a' }]);
    fs.writeFileSync(join(dir, 'comments-file-a.json.part'), '[{"id":"a"},{"id"');
    const next = open();
    expect(next.comments('file-a')).toEqual([{ id: 'a' }]);
    expect(parts(dir)).toEqual([]);
  });

  it('a request leaves its file only once its links are saved', () => {
    pretend('win32');
    const request = { id: 'r', kind: 'prototype' };
    store.saveComments('file-a', [{ id: 'a' }, request]);
    hold('links-file-a.json');
    store.saveLinks('file-a', [{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    store.saveComments('file-a', [{ id: 'a' }], { after: 'links' });
    // On disk the request is still there; in memory it's gone and the links are in.
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, request]);
    expect(store.comments('file-a')).toEqual([{ id: 'a' }]);
    expect(store.links('file-a')).toEqual([{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    // A later change to the comments waits too.
    store.saveComments('file-a', [{ id: 'a' }, { id: 'b' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, request]);
    // Stopped while held: nothing is lost. The next start has both changes,
    // and on disk the request stays until the links are in.
    store.flush();
    const next = open();
    expect(next.links('file-a')).toEqual([{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    expect(next.comments('file-a')).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, request]);
    expect(fs.existsSync(join(dir, 'links-file-a.json'))).toBe(false);
    // Let go: the start after that puts the links in place, then the comments.
    renames.mockImplementation(real.renameSync);
    open();
    expect(onDisk(dir, 'links-file-a.json')).toEqual([{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(parts(dir)).toEqual([]);
  }, 15_000);

  it('after a stop while a request’s links were held, its comments wait for them, and the request stays on disk', () => {
    const request = { id: 'r', kind: 'prototype' };
    store.saveComments('file-a', [{ id: 'a' }, request]);
    // Both new files were written beside the old ones when the helper stopped.
    fs.writeFileSync(join(dir, 'comments-file-a.json.waiting'), JSON.stringify([{ id: 'a' }]));
    fs.writeFileSync(join(dir, 'links-file-a.json.waiting'), JSON.stringify([{ screen: '1-0', layer: '2-0', to: '3-0' }]));
    pretend('win32');
    hold('links-file-a.json');
    const next = open();
    expect(next.comments('file-a')).toEqual([{ id: 'a' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }, request]);
    renames.mockImplementation(real.renameSync);
    next.saveSettings({ mode: 'live' });
    expect(onDisk(dir, 'links-file-a.json')).toEqual([{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
  });

  it('a request’s links saved once let go, then its file', () => {
    pretend('win32');
    const request = { id: 'r', kind: 'prototype' };
    store.saveComments('file-a', [{ id: 'a' }, request]);
    hold('links-file-a.json');
    store.saveLinks('file-a', [{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    store.saveComments('file-a', [{ id: 'a' }], { after: 'links' });
    renames.mockImplementation(real.renameSync);
    store.saveSettings({ mode: 'live' }); // any save puts what's waiting in place, in order
    expect(onDisk(dir, 'links-file-a.json')).toEqual([{ screen: '1-0', layer: '2-0', to: '3-0' }]);
    expect(onDisk(dir, 'comments-file-a.json')).toEqual([{ id: 'a' }]);
    expect(said).toEqual([HELD('links-file-a.json'), 'Saved links-file-a.json again.']);
  });

  it('on Windows, starts with last-frame.json held: says so once, and the next start removes it', () => {
    pretend('win32');
    fs.writeFileSync(join(dir, 'last-frame.json'), '{}');
    removals.mockImplementation((path, options) => { if (String(path).endsWith('last-frame.json')) busy('EBUSY')(); return real.rmSync(path, options); });
    const started = Date.now();
    const lines: string[] = [];
    const held = open({ log: (message: string) => lines.push(message) });
    expect(Date.now() - started).toBeLessThan(2500);
    expect(lines).toEqual(['Couldn’t remove last-frame.json (EBUSY). It’s tried again at the next start.']);
    held.saveSettings({ mode: 'live' }); // it works
    removals.mockImplementation(real.rmSync);
    open();
    expect(fs.existsSync(join(dir, 'last-frame.json'))).toBe(false);
  });
});
