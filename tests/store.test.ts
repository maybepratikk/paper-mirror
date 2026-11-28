import { describe, expect, it } from 'vitest';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore } from '../bridge/store.mjs';

describe('helper data folder', () => {
  it.skipIf(process.platform === 'win32')('keeps the saved frame private to this user', () => {
    const dir = join(mkdtempSync(join(tmpdir(), 'pm-store-')), 'data');
    const store = createStore(dir);
    store.saveFrame({ html: '<p>design</p>' });
    expect(statSync(dir).mode & 0o777).toBe(0o700);
    expect(statSync(join(dir, 'last-frame.json')).mode & 0o777).toBe(0o600);
  });
});
