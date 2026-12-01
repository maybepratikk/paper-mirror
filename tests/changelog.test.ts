import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { whatsNew } from '../scripts/build.mjs';

const changelog = `# Changelog

## 0.7.0 · 2 December 2026

- Keeps your **scroll position** when a frame updates. Switching frames starts at the top.
- Another change.

## 0.6.9 · 1 December 2026

- See [the guide](docs/guide.md) for \`npx pmirror doctor\`.
`;

describe('what’s new in the update tip', () => {
  it('takes the first sentence of the version’s first line, as plain text', () => {
    expect(whatsNew(changelog, '0.7.0')).toBe('Keeps your scroll position when a frame updates.');
    expect(whatsNew(changelog, '0.6.9')).toBe('See the guide for npx pmirror doctor.');
  });

  it('gives nothing for a version without an entry, or a different version that starts the same', () => {
    expect(whatsNew(changelog, '0.8.0')).toBeNull();
    expect(whatsNew(changelog, '0.7')).toBeNull();
  });

  it('keeps it short', () => {
    const long = `## 1.0.0 · today\n\n- ${'word '.repeat(60)}\n`;
    const note = whatsNew(long, '1.0.0');
    expect(note.length).toBeLessThanOrEqual(100);
    expect(note.endsWith('…')).toBe(true);
  });

  it('has an entry for the current version, so a release always says what’s new', () => {
    const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(whatsNew(readFileSync('CHANGELOG.md', 'utf8'), version)).toBeTruthy();
  });
});
