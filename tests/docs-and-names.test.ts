import { readdirSync, readFileSync } from 'node:fs';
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
  // Prototypes and the fields and buttons in any frame are on for everyone
  // since 0.8.0: nothing says they need something in the address. (?detect=only
  // stays, to see only what the detector finds.)
  it('don’t say prototypes or the fields and buttons need ?prototype or ?detect', () => {
    for (const doc of ['README.md', ...readdirSync(new URL('../docs/', import.meta.url)).filter((file) => file.endsWith('.md')).map((file) => `docs/${file}`)]) {
      expect(read(doc), doc).not.toMatch(/\?prototype|\?detect(?!=only)/);
    }
  });
});
