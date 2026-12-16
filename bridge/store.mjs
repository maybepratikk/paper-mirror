import { chmodSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const DAY = 86_400_000;

// On Windows, replacing or removing a file fails for a moment while another
// program has it open (antivirus, the search indexer, a backup tool), with
// EPERM, EACCES or EBUSY. There it's tried again, waiting 10 ms longer each
// time (up to 100 ms), for 1.5 s in all, as graceful-fs does. Elsewhere those
// errors are real: it fails at once, as it always did.
const BUSY = new Set(['EPERM', 'EACCES', 'EBUSY']);
const PATIENCE = 1500;
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function patiently(act, patience = PATIENCE) {
  const start = Date.now();
  for (let wait = 0; ; wait = Math.min(wait + 10, 100)) {
    try {
      return act();
    } catch (error) {
      if (process.platform !== 'win32' || !BUSY.has(error.code) || Date.now() - start + wait > patience) throw error;
      pause(wait);
    }
  }
}
// Puts `from` in the place of `to` in one step, so `to` is always the old file
// or the new one, whole.
export const replaceFile = (from, to) => patiently(() => renameSync(from, to));

export function defaultDataDir() {
  if (process.env.PAPER_MIRROR_HOME) return process.env.PAPER_MIRROR_HOME;
  return process.platform === 'win32' && process.env.LOCALAPPDATA
    ? join(process.env.LOCALAPPDATA, 'paper-mirror')
    : join(homedir(), '.paper-mirror');
}

// Keeps a count of the mirror's own counted Paper calls (per day, for the last
// week), the chosen settings, and comments for the user's agent (per Paper
// file, until resolved), and the links of prototypes (per file: which layer
// opens which frame, by id). Never a design: frames only live in memory while
// a mirror tab is open.
// With no dir it keeps everything in memory (tests, dev).
//
// Each save writes the new file beside the old one (name.part) and renames it
// into place, so a file is always the old one or the new one, whole.
//
// A save that fails, also after trying again, says so in the log and loses
// nothing: the file keeps what was saved before, whole, and the change is read
// from memory in its place. The new file waits beside it (renamed to
// name.waiting, so writing the next one can't cut it short), and is put in
// place every few seconds, after any other save, when the helper stops, or at
// the next start, whichever works first. Only the first try of a file waits:
// while that file is known to be held, or soon after waiting for any file
// didn't help, a save tries once and goes on, so the helper never stops for
// long. If even the new file can't wait beside it, the change is only in
// memory, and stopping says it's lost.
//
// With open: false, the folder is left alone until open(): a helper that
// waits for another one to close reads, but saves nothing and picks up
// nothing, so it can't put an old copy over what the running one saves.
const RETRY_MS = 3000;
// How far a file's time may be ahead of the clock before it's taken as set
// while the clock was ahead (a network folder's server can be a little ahead).
const SKEW = 60_000;
const COOLDOWN = 30_000;
// The files it keeps: lists of comments and links, objects of settings and usage.
const KEPT = /^(usage|settings|(comments|links)-[\w-]+)\.json$/;
const shaped = (name, value) => (/^(comments|links)-/.test(name) ? Array.isArray(value) : Boolean(value) && typeof value === 'object' && !Array.isArray(value));
export function createStore(dir = null, { log = (message) => console.error(message), retryMs = RETRY_MS, open: openNow = true } = {}) {
  const unsaved = new Map(); // file name -> what didn't save yet
  const after = new Map(); // file name -> the file whose save it waits for
  const told = new Set(); // files the log said couldn't be saved
  const beside = new Set(); // files with a new one waiting beside them, or an old one that couldn't go
  const fresh = new Set(); // unsaved files whose newest change waits beside them (not only in memory)
  const unread = new Set(); // files with one beside them that couldn't be read at the start yet
  let strained = -Infinity; // when waiting for a held file last didn't help
  let timer = null, retrying = false, stopping = false, opened = false;
  let days = {}, settings = {};
  const read = (name, fallback) => {
    if (!dir) return fallback;
    if (unsaved.has(name)) return unsaved.get(name);
    try {
      const value = JSON.parse(readFileSync(join(dir, name), 'utf8'));
      return shaped(name, value) ? value : fallback;
    } catch { return fallback; }
  };
  const patience = (name) => (unsaved.has(name) || Date.now() - strained < COOLDOWN ? 0 : PATIENCE);
  const failed = (name, value, error, waited) => {
    if (waited && BUSY.has(error.code)) strained = Date.now();
    if (!told.has(name)) {
      told.add(name);
      log(`Couldn’t save ${name} (${error.code ?? error.message}). It keeps what was saved before; ${stopping ? 'the next start saves this change' : 'this change is kept and saved as soon as it can be'}.`);
    }
    unsaved.set(name, value);
    schedule();
  };
  const saved = (name) => {
    after.delete(name);
    unsaved.delete(name);
    fresh.delete(name);
    if (told.delete(name)) log(`Saved ${name} again.`);
    retry(); // saving works again: whatever is waiting too
  };
  // A file that waits for another one to be saved first (its new file stays
  // beside it until then).
  const waits = (name) => unsaved.has(after.get(name)) || unread.has(after.get(name));
  const keep = (name, value) => { unsaved.set(name, value); schedule(); return false; };
  // The new file (name.part) waits beside the file, whole. If even that
  // fails, the change is only in memory, and what waited before stays.
  const stash = (name, wait) => {
    const file = join(dir, name);
    try {
      patiently(() => renameSync(file + '.part', file + '.waiting'), wait);
      beside.add(name);
      fresh.add(name);
    } catch {
      fresh.delete(name);
      try { rmSync(file + '.part', { force: true }); } catch { /* the next start removes it */ }
    }
  };
  const besides = (name, text, wait) => {
    try {
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      writeFileSync(join(dir, name) + '.part', text, { mode: 0o600 });
    } catch {
      fresh.delete(name);
      try { rmSync(join(dir, name) + '.part', { force: true }); } catch { /* the next start removes it */ }
      return;
    }
    stash(name, wait);
  };
  // Saved: what waited beside it is old now. If it can't go yet, it's tried
  // again after the next save (and the next start drops it, as older).
  const settle = (name) => {
    if (!beside.has(name)) return;
    try {
      rmSync(join(dir, name) + '.waiting', { force: true });
      beside.delete(name);
    } catch { /* older than the file now */ }
  };
  const write = (name, value, wait = patience(name)) => {
    if (!dir) return false;
    if (!opened) return keep(name, value);
    const file = join(dir, name);
    let whole = false;
    try {
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      writeFileSync(file + '.part', JSON.stringify(value), { mode: 0o600 });
      whole = true;
      if (waits(name)) { stash(name, wait); return keep(name, value); }
      patiently(() => renameSync(file + '.part', file), wait);
    } catch (error) {
      // A whole new file waits beside the old one; a broken one goes (what
      // waited before stays).
      if (whole) stash(name, 0);
      else {
        fresh.delete(name);
        try { rmSync(file + '.part', { force: true }); } catch { /* the next start removes it */ }
      }
      failed(name, value, error, wait);
      return false;
    }
    settle(name);
    saved(name);
    return true;
  };
  // Nothing left in a file: no file either. With one beside it, an empty list
  // goes in its place first, and what's beside it goes after, as after any
  // save: removing only the file would bring what's beside it back at the
  // next start, and removing that first would leave the older file if
  // emptying this one failed. The empty file goes too once nothing is beside it.
  const remove = (name, wait = patience(name)) => {
    if (!dir) return false;
    if (!opened) return keep(name, []);
    const file = join(dir, name);
    if (waits(name)) { besides(name, '[]', wait); return keep(name, []); }
    if (beside.has(name)) {
      if (!write(name, [], wait)) return false;
      if (!beside.has(name)) try { rmSync(file, { force: true }); } catch { /* an empty list is no list */ }
      return true;
    }
    try {
      patiently(() => rmSync(file, { force: true }), wait);
    } catch (error) {
      // An empty list beside it, so the next start removes it.
      besides(name, '[]', 0);
      failed(name, [], error, wait);
      return false;
    }
    saved(name);
    return true;
  };
  const save = (name, value, wait) => (Array.isArray(value) && !value.length ? remove(name, wait) : write(name, value, wait));
  // Tries what's waiting again, once each, in the order it came (a file that
  // waits for another one goes after it), until nothing more saves.
  function retry(until = 0) {
    if (retrying || !dir || !opened) return;
    retrying = true;
    try {
      for (const name of [...unread]) pickUp(name, until);
      for (let more = true; more && unsaved.size;) {
        more = false;
        for (const [name, value] of [...unsaved]) if (unsaved.get(name) === value && save(name, value, Math.max(0, until - Date.now()))) more = true;
      }
    } finally { retrying = false; }
    schedule();
  }
  function schedule() {
    if (timer || !(unsaved.size || unread.size) || stopping || !opened) return;
    timer = setTimeout(() => { timer = null; retry(); }, retryMs);
    timer.unref?.();
  }

  // What waits beside a file, put in place: it's the newest, unless it isn't
  // whole or the file was saved after it, and then it goes, and the log says
  // so. One that can't be read now (another program has it open) stays, and
  // is read again in a few seconds.
  function pickUp(name, until) {
    const file = join(dir, name);
    let text;
    try {
      text = readFileSync(file + '.waiting', 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') { unread.delete(name); beside.delete(name); return; } // put in place or dropped since
      if (!unread.has(name)) log(`Couldn’t read ${name}.waiting (${error.code ?? error.message}), a change that wasn’t saved. It stays, and is read again in a few seconds.`);
      unread.add(name);
      return;
    }
    unread.delete(name);
    let value, broken = false;
    try {
      value = JSON.parse(text);
      broken = !shaped(name, value);
    } catch { broken = true; }
    const why = broken ? 'it isn’t whole' : older(name);
    if (why) {
      log(`Left out ${name}.waiting: ${why}.`);
      try { rmSync(file + '.waiting', { force: true }); beside.delete(name); } catch { return; /* it goes after the next save, or the next start drops it */ }
      // A file emptied so that what was beside it would go first: now it goes too.
      if (!broken && read(name, null)?.length === 0) try { rmSync(file, { force: true }); } catch { /* an empty list is no list */ }
      return;
    }
    // Changed in this process before it was the helper: that's newer.
    if (!unsaved.has(name)) save(name, value, Math.max(0, until - Date.now()));
  }
  // Whether the file was saved after what waits beside it, by their times.
  // A file stamped later than now was saved while the clock was ahead, and
  // it was put back since: its time says nothing, and what waits is newer.
  function older(name) {
    const file = join(dir, name);
    let main, side;
    try { main = statSync(file).mtimeMs; side = statSync(file + '.waiting').mtimeMs; } catch { return null; } // no file yet
    if (main > Date.now() + SKEW) {
      log(`${name} is stamped ${Math.round((main - Date.now()) / 60_000)} min from now (the clock was put back since it was saved): what waits beside it is taken as newer.`);
      return null;
    }
    return main > side ? `${name} was saved after it` : null;
  }

  // This process is the helper now: the folder is its own.
  function open() {
    if (!dir || opened) return;
    opened = true;
    // Keep the folder private to this user.
    try { chmodSync(dir, 0o700); } catch { /* Not created yet, or no POSIX permissions. */ }
    // Designs are never stored: remove the last frame older versions saved.
    try { patiently(() => rmSync(join(dir, 'last-frame.json'), { force: true })); } catch (error) { log(`Couldn’t remove last-frame.json (${error.code ?? error.message}). It’s tried again at the next start.`); }
    let names = [];
    try { names = readdirSync(dir); } catch { /* No folder yet. */ }
    // A new file cut short when the computer stopped mid-save, or one an
    // older version left behind (it never read them), goes. So does one of a
    // file it doesn't keep (a design).
    for (const name of names) {
      const waiting = name.endsWith('.json.waiting') ? name.slice(0, -'.waiting'.length) : null;
      if (/^[\w-]+\.json\.part$/.test(name) || (waiting && !KEPT.test(waiting))) try { rmSync(join(dir, name), { force: true }); } catch { /* the next start removes it */ }
    }
    // What a save before couldn't put in place waits beside its file: it's the
    // newest, so it goes in now, or is read from there until it can. Not one
    // that's older than its file (that file was saved since), or isn't whole.
    const waiting = names.filter((name) => name.endsWith('.json.waiting')).map((name) => name.slice(0, -'.waiting'.length)).filter((name) => KEPT.test(name));
    // A file's links before its comments: comments wait for their links.
    waiting.sort((a, b) => b.startsWith('links-') - a.startsWith('links-'));
    const until = Date.now() + PATIENCE;
    for (const name of waiting) {
      if (name.startsWith('comments-')) after.set(name, 'links-' + name.slice('comments-'.length));
      beside.add(name);
      pickUp(name, until);
    }
    days = read('usage.json', {});
    settings = read('settings.json', {});
    retry();
  }
  if (openNow) open();
  else {
    days = read('usage.json', {});
    settings = read('settings.json', {});
  }
  let pending;
  const notes = new Map(); // without a dir: comments per file, in memory
  const linked = new Map(); // without a dir: prototype links per file, in memory
  const commentFile = (fileId) => `comments-${String(fileId).replace(/[^\w-]/g, '_').slice(0, 80)}.json`;
  const linksFile = (fileId) => `links-${String(fileId).replace(/[^\w-]/g, '_').slice(0, 80)}.json`;

  const today = () => new Date().toISOString().slice(0, 10);
  const prune = () => {
    const cutoff = new Date(Date.now() - 6 * DAY).toISOString().slice(0, 10);
    for (const day of Object.keys(days)) if (day < cutoff) delete days[day];
  };

  return {
    recordCall() {
      days[today()] = (days[today()] ?? 0) + 1;
      if (stopping) return;
      clearTimeout(pending);
      pending = setTimeout(() => { prune(); write('usage.json', days); }, 1000);
      pending.unref?.();
    },
    usage() {
      prune();
      return { today: days[today()] ?? 0, week: Object.values(days).reduce((sum, count) => sum + count, 0) };
    },
    settings: () => settings,
    saveSettings(value) { settings = { ...settings, ...value }; write('settings.json', settings); },
    open,
    // The helper is stopping: everything waiting gets one more try, with
    // patience, and what still can't be saved is named, once. Only once: a
    // helper that started a new one in its place leaves the files to it.
    // What's waiting stays beside its file for the next start, and in memory:
    // a change after this is made on it, not on the old file.
    flush() {
      clearTimeout(pending);
      clearTimeout(timer);
      timer = null;
      prune();
      if (!dir || !opened || stopping) return;
      stopping = true;
      write('usage.json', days);
      retry(Date.now() + PATIENCE);
      const left = [...unsaved.keys()], kept = left.filter((name) => fresh.has(name)), lost = left.filter((name) => !fresh.has(name));
      if (kept.length) log(`Couldn’t save ${kept.join(', ')} before stopping. ${kept.length === 1 ? 'It keeps' : 'They keep'} what was saved before; the next start saves what’s waiting beside ${kept.length === 1 ? 'it' : 'them'}.`);
      // Not even beside it (that's held too, or the disk is full): only in memory.
      if (lost.length) log(`Couldn’t save ${lost.join(', ')} before stopping, nor put the change beside ${lost.length === 1 ? 'it' : 'them'}. ${lost.length === 1 ? 'It keeps' : 'They keep'} what was saved before; the change was only in memory and is lost.`);
      if (unread.size) log(`Couldn’t read ${[...unread].map((name) => name + '.waiting').join(', ')} before stopping. The next start reads ${unread.size === 1 ? 'it' : 'them'}.`);
    },
    comments: (fileId) => (dir ? read(commentFile(fileId), []) : notes.get(fileId) ?? []),
    // Every file's comments (each comment names its file).
    allComments() {
      if (!dir) return [...notes.values()].flat();
      const names = new Set([...unsaved.keys()]);
      try { for (const name of readdirSync(dir)) names.add(name); } catch { /* No folder yet. */ }
      return [...names].filter((name) => /^comments-[\w-]+\.json$/.test(name)).flatMap((name) => read(name, []));
    },
    // after: 'links' when the comments may only change on disk once the file's
    // links have (a prototype request leaves once its links are saved).
    saveComments(fileId, list, { after: first = null } = {}) {
      if (!dir) { notes.set(fileId, list); return; }
      if (first === 'links') after.set(commentFile(fileId), linksFile(fileId));
      save(commentFile(fileId), list);
    },
    links: (fileId) => (dir ? read(linksFile(fileId), []) : linked.get(fileId) ?? []),
    saveLinks(fileId, list) {
      if (!dir) { linked.set(fileId, list); return; }
      save(linksFile(fileId), list);
    },
  };
}
