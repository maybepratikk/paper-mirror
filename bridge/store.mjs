import { chmodSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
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
// week), the last frame so a new tab shows it at once, and the chosen mode.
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

  // The last frame is a copy of a design: keep the folder private to this user.
  if (dir) try { chmodSync(dir, 0o700); } catch { /* Not created yet, or no POSIX permissions. */ }
  let days = read('usage.json', {});
  let frame = read('last-frame.json', null);
  let settings = read('settings.json', {});
  let pending;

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
    loadFrame: () => frame,
    saveFrame(value) { frame = value; write('last-frame.json', value); },
    settings: () => settings,
    saveSettings(value) { settings = { ...settings, ...value }; write('settings.json', settings); },
    flush() { clearTimeout(pending); prune(); write('usage.json', days); },
  };
}
