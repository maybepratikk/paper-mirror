import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore } from '../bridge/store.mjs';

describe('helper data folder', () => {
  it.skipIf(process.platform === 'win32')('keeps the folder private to this user', () => {
    const dir = join(mkdtempSync(join(tmpdir(), 'pm-store-')), 'data');
    const store = createStore(dir);
    store.saveSettings({ mode: 'saver' });
    expect(statSync(dir).mode & 0o777).toBe(0o700);
  });

  it('never keeps a design: removes a last frame older versions saved', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-store-'));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'last-frame.json'), '{"html":"<p>old design</p>"}');
    const store = createStore(dir);
    expect(existsSync(join(dir, 'last-frame.json'))).toBe(false);
    expect('loadFrame' in store || 'saveFrame' in store).toBe(false);
  });
});
