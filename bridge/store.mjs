import { chmodSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const DAY = 86_400_000;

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
export function createStore(dir = null) {
  const read = (name, fallback) => {
    if (!dir) return fallback;
    try { return JSON.parse(readFileSync(join(dir, name), 'utf8')); } catch { return fallback; }
  };
  const write = (name, value) => {
    if (!dir) return;
    try {
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      const file = join(dir, name);
      writeFileSync(file + '.part', JSON.stringify(value), { mode: 0o600 });
      renameSync(file + '.part', file);
    } catch { /* The mirror works without saving. */ }
  };

  // Keep the folder private to this user.
  if (dir) try { chmodSync(dir, 0o700); } catch { /* Not created yet, or no POSIX permissions. */ }
  // Designs are never stored: remove the last frame older versions saved.
  if (dir) rmSync(join(dir, 'last-frame.json'), { force: true });
  let days = read('usage.json', {});
  let settings = read('settings.json', {});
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
    flush() { clearTimeout(pending); prune(); write('usage.json', days); },
    comments: (fileId) => (dir ? read(commentFile(fileId), []) : notes.get(fileId) ?? []),
    // Every file's comments (each comment names its file).
    allComments() {
      if (!dir) return [...notes.values()].flat();
      let names = [];
      try { names = readdirSync(dir).filter((name) => /^comments-[\w-]+\.json$/.test(name)); } catch { /* No folder yet. */ }
      return names.flatMap((name) => read(name, []));
    },
    saveComments(fileId, list) {
      if (!dir) { notes.set(fileId, list); return; }
      // Nothing left for this file: no file either.
      if (list.length === 0) { rmSync(join(dir, commentFile(fileId)), { force: true }); return; }
      write(commentFile(fileId), list);
    },
    links: (fileId) => (dir ? read(linksFile(fileId), []) : linked.get(fileId) ?? []),
    saveLinks(fileId, list) {
      if (!dir) { linked.set(fileId, list); return; }
      if (list.length === 0) { rmSync(join(dir, linksFile(fileId)), { force: true }); return; }
      write(linksFile(fileId), list);
    },
  };
}
