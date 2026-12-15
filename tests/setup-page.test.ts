import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startCommand } from '../bridge/commands.mjs';
import { hasBrowser, openBrowser } from './browser';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const SITE = 'https://mirror.example.com';

// The setup page with its own styles and none of its script, filled in the
// way the script fills it: the line for this computer, and the info card's
// toggle, for someone who reached a helper before.
function setupPage() {
  return read('web/index.html')
    .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${read('web/style.css')} * { transition: none !important; }</style>`)
    .replace(/<script\b[\s\S]*?<\/script>/g, '');
}
function fillIn(command: string) {
  document.querySelector<HTMLElement>('#status')!.hidden = true;
  document.querySelector<HTMLElement>('#setup')!.hidden = false;
  document.body.dataset.view = 'setup';
  document.querySelector('#command')!.textContent = command;
  document.querySelector('#mode-toggle-label')!.textContent = 'Install it once instead';
  document.querySelector('#note-node')!.textContent = 'The first time, it downloads a private copy of Node.js from nodejs.org (about 30–50 MB). If Node.js 20 or newer is already installed, it uses that.';
}

describe('the setup page’s words', () => {
  it('are written once, in the page: the script only picks which', () => {
    const page = read('web/index.html');
    const script = read('web/src/app.js');
    for (const words of ['Set up Paper Mirror on this computer', 'Paper only shares designs with apps running on your computer', 'Start Paper Mirror again', 'The helper isn’t running on this computer']) {
      expect(page.split(words).length - 1, words).toBe(1);
      expect(script, words).not.toContain(words);
    }
  });
});

describe.skipIf(!hasBrowser)('the setup page in a real browser', () => {
  let browser: Awaited<ReturnType<typeof openBrowser>>;
  beforeAll(async () => { browser = await openBrowser(); }, 60000);
  afterAll(() => browser?.close());

  it('keeps the info card over the command, so its toggle can be tapped in a short, narrow window', async () => {
    const command = startCommand('mac', SITE, false);
    for (const [width, height] of [[360, 640], [375, 640], [375, 548], [375, 600], [600, 500], [1512, 982]]) {
      await browser.show(setupPage(), width);
      await browser.resize(width, height);
      const hit = await browser.run((fill: string, command: string) => {
        new Function('command', `(${fill})(command)`)(command);
        document.querySelector<HTMLElement>('#info')!.dataset.open = 'true';
        const toggle = document.querySelector('#mode-toggle')!;
        const box = toggle.getBoundingClientRect();
        const x = box.left + box.width / 2, y = box.top + box.height / 2;
        return { onScreen: y < innerHeight, onTop: toggle.contains(document.elementFromPoint(x, y)) };
      }, fillIn.toString(), command);
      expect(hit, `${width}×${height}`).toEqual({ onScreen: true, onTop: true });
    }
  });

  it('keeps the command where it is when the words above it change', async () => {
    const command = startCommand('mac', SITE, false);
    for (const width of [1512, 390]) {
      await browser.show(setupPage(), width);
      const seen = await browser.run((fill: string, command: string) => {
        new Function('command', `(${fill})(command)`)(command);
        const at = (lead: string) => {
          for (const id of ['#setup-title', '#setup-text']) document.querySelector<HTMLElement>(id)!.dataset.lead = lead;
          return [document.querySelector<HTMLElement>('#setup-text')!.innerText, Math.round(document.querySelector('.setup-command')!.getBoundingClientRect().top)];
        };
        return [at('first'), at('again'), at('first')];
      }, fillIn.toString(), command);
      expect(seen[0][0], `${width}`).toMatch(/^Paper only shares designs/);
      expect(seen[1][0], `${width}`).toMatch(/^The helper isn’t running/);
      expect(seen.map(([, top]) => top), `${width}`).toEqual([seen[0][1], seen[0][1], seen[0][1]]);
    }
  });

  it('puts the words it shows in the middle of the room both versions keep', async () => {
    const command = startCommand('mac', SITE, false);
    for (const [width, height] of [[1512, 982], [320, 640]]) {
      await browser.show(setupPage(), width);
      await browser.resize(width, height);
      const seen = await browser.run((fill: string, command: string) => {
        new Function('command', `(${fill})(command)`)(command);
        const middle = (box: DOMRect) => box.top + box.height / 2;
        // Where the words are, not their box (a grid cell stretches that).
        const words = (el: Element) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
        const off = (lead: string) => {
          const offs = ['#setup-title', '#setup-text'].map((id) => {
            const stack = document.querySelector<HTMLElement>(id)!;
            stack.dataset.lead = lead;
            return Math.round(Math.abs(middle(words(stack.querySelector(`[data-for="${lead}"]`)!)) - middle(stack.getBoundingClientRect())));
          });
          return [...offs, Math.round(document.querySelector('.setup-command')!.getBoundingClientRect().top)];
        };
        return [off('first'), off('again')];
      }, fillIn.toString(), command);
      const [first, again] = seen;
      // Within a pixel: the words' box is the font's, a little off its line's.
      expect(Math.max(...first.slice(0, 2), ...again.slice(0, 2)), `${width}: ${first} / ${again}`).toBeLessThanOrEqual(1);
      expect(again[2], `${width}`).toBe(first[2]); // the bar stays
    }
  });
});
