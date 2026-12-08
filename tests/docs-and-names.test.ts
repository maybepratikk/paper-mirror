import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('the mirror page', () => {
  it('names every button for screen readers', () => {
    const page = read('web/index.html');
    // These two get their words from the script, as they change.
    const script = read('web/src/app.js');
    expect(script).toContain("$('#mode-toggle-label').textContent =");
    expect(script).toContain("updateButton.setAttribute('aria-label',");
    const byScript = ['mode-toggle', 'update-button'];
    const unnamed = [...page.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)]
      .filter(([, attributes, inside]) => !/\baria-label(ledby)?="[^"]+"/.test(attributes)
        && !inside.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim())
      .map(([, attributes]) => /\bid="([^"]+)"/.exec(attributes)?.[1] ?? attributes.trim())
      .filter((id) => !byScript.includes(id));
    expect(unnamed).toEqual([]);
  });
});

describe('the docs', () => {
  it('say a prototype needs ?prototype in the address until it launches', () => {
    for (const doc of ['docs/privacy.md', 'docs/security.md']) {
      const unsaid = read(doc).split('\n').filter((line) => /prototype/i.test(line) && !line.includes('?prototype'));
      expect(unsaid, doc).toEqual([]);
    }
  });
});
