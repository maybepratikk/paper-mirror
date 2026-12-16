import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Window } from 'happy-dom';
import { frameName, frameTitle, tabTitle } from '../web/src/tab-title.js';

const segments = (text: string) => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map(({ segment }) => segment);

describe('the tab title', () => {
  it('names the frame on screen, and only says Paper Mirror when none is', () => {
    expect(tabTitle({ name: 'Overview' })).toBe('Overview · Paper Mirror');
    expect(tabTitle(null)).toBe('Paper Mirror');
  });

  it('calls a frame without a name Untitled frame, like the frame menu', () => {
    for (const name of [null, undefined, '', '   ', '\n\t']) expect(tabTitle({ name })).toBe('Untitled frame · Paper Mirror');
  });

  it('puts a name with line breaks and runs of spaces on one line', () => {
    expect(frameTitle('  Hero\n  section\t2 ')).toBe('Hero section 2');
  });

  it('keeps emoji and other scripts whole', () => {
    expect(frameTitle('🚀 Launch · 発売 👩‍👩‍👧')).toBe('🚀 Launch · 発売 👩‍👩‍👧');
  });

  it('cuts a very long name to 60 characters, never through an emoji', () => {
    const long = frameTitle('A'.repeat(200));
    expect([...long]).toHaveLength(60);
    expect(long.endsWith('A…')).toBe(true);
    const family = '👩‍👩‍👧';
    const cut = segments(frameTitle(family.repeat(70)));
    expect(cut).toHaveLength(60);
    expect(cut.slice(0, -1).every((segment) => segment === family)).toBe(true);
    expect(cut.at(-1)).toBe('…');
    expect(frameTitle(`${'x'.repeat(58)} ${'y'.repeat(10)}`)).toBe(`${'x'.repeat(58)}…`); // no space before the …
    expect(frameTitle('B'.repeat(60))).toBe('B'.repeat(60));
  });

  it('calls a name of only invisible characters Untitled frame', () => {
    for (const name of ['\u200b', '\u2800\u2800', '\u3164', '\u115f\u1160\uffa0', '\u200e\u200f\u061c', '\u200d', ' \ufeff ', '\u00ad']) {
      expect(frameTitle(name), JSON.stringify(name)).toBe('Untitled frame');
    }
  });

  it('drops invisible marks, so a name can’t lay the title out the other way', () => {
    expect(frameTitle('\u200fHome')).toBe('Home');
    expect(tabTitle({ name: '\u200f\u200eHo\u200bme\u061c' })).toBe('Home · Paper Mirror');
    expect(frameTitle('\u2800Home\u3164')).toBe('Home');
  });

  it('keeps format characters you can see, and the ones that make a flag', () => {
    const england = '\u{1f3f4}\u{e0067}\u{e0062}\u{e0065}\u{e006e}\u{e0067}\u{e007f}';
    expect(frameTitle(`${england} Launch`)).toBe(`${england} Launch`);
    expect(segments(frameTitle(england))).toEqual([england]);
    expect(frameTitle('؀١٢٣ Price')).toBe('؀١٢٣ Price'); // Arabic number sign
    expect(frameTitle('Sura ۝١')).toBe('Sura ۝١'); // end of ayah
    expect(frameTitle('܏Syriac')).toBe('܏Syriac');
  });

  it('drops the other invisible ones wherever they are', () => {
    expect(frameTitle('Ho⁠me﻿᠎⁡⁪￹\u{e0001}')).toBe('Home');
  });

  it('gives the frame menu the same name, uncut', () => {
    expect(frameName('  Hero\n section ')).toBe('Hero section');
    expect(frameName('\u200b \u2800')).toBe('Untitled frame');
    expect(frameName('A'.repeat(200))).toBe('A'.repeat(200));
  });

  it('is what the frame menu calls a frame too', () => {
    const line = /const frameLabel = [^\n]+/.exec(readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8'))![0];
    const frameLabel = new Function('frameName', `${line} return frameLabel;`)(frameName);
    for (const name of [null, '   ', '\u200b', '\u200fHome', '  Hero\n section ']) expect(frameLabel({ name }), JSON.stringify(name)).toBe(frameName(name));
  });

  it('names the frame on screen on the frame menu’s button, also one that isn’t among the selected frames', () => {
    const code = /function renderFrames\(picked\) \{[\s\S]*?\n\}/.exec(readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8'))![0];
    const render = (arg: any) => {
      const { document } = new Window();
      document.body.innerHTML = '<div id="picker"></div><span id="frame-name"></span><button id="frame-button"></button><div id="frame-options"></div>';
      return new Function('arg', 'document', 'frameName', `
        const { frames, target, shown, picked } = arg;
        const $ = (selector) => document.querySelector(selector), picker = $('#picker'), frameButton = $('#frame-button'), frameOptions = $('#frame-options');
        const setFrameMenu = () => {}, CHECK = '', frameLabel = (frame) => frameName(frame.name), frameState = null;
        ${code}
        renderFrames(picked);
        return [$('#frame-name').textContent, [...frameOptions.children].map((option) => option.getAttribute('aria-checked'))];`)(arg, document, frameName);
    };
    const frames = [{ nodeId: 'home', name: 'Home' }, { nodeId: 'about', name: 'About' }];
    const about = { fileId: 'f', nodeId: 'about', name: 'About' };
    expect(render({ frames, target: about, shown: about })).toEqual(['About', ['false', 'true']]);
    expect(render({ frames, target: about, shown: about, picked: 'home' })).toEqual(['Home', ['true', 'false']]);
    // A prototype's next screen, not selected in Paper: its own name, none of them checked.
    const pricing = { fileId: 'f', nodeId: 'pricing', name: 'Pricing' };
    expect(render({ frames, target: pricing, shown: pricing })).toEqual(['Pricing', ['false', 'false']]);
    // Going there: the screen still on screen until it comes.
    expect(render({ frames, target: about, shown: about, picked: 'pricing' })).toEqual(['About', ['false', 'true']]);
  });

  it('names the screen under a sheet as soon as the sheet closes, before the helper sends it', () => {
    const code = /function closeOverlay\(\) \{[\s\S]*?\n\}/.exec(readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8'))![0];
    const close = (frames: any[], shownUnder: any) => new Function('arg', `
      let overlay = arg.overlay, frame = { remove() {} }, returnTo = null, scrolled = [0, 0], shown = arg.shown, title = null;
      const frames = arg.frames, stopLoading = () => {}, renderFrames = () => {}, post = () => {}, syncComments = () => {};
      const renderTitle = () => { title = shown?.name ?? null; };
      ${code}
      closeOverlay();
      return title;`)({
      frames,
      shown: { fileId: 'f', nodeId: 'filters', name: 'Filters sheet' },
      overlay: { under: { id: '', inert: true }, dim: { remove() {} }, base: 'home', scrolled: [0, 0], shownUnder },
    });
    // Among the frames selected in Paper: its name there, the newest.
    expect(close([{ nodeId: 'home', name: 'Home, final' }, { nodeId: 'filters', name: 'Filters sheet' }], { fileId: 'f', nodeId: 'home', name: 'Home' })).toBe('Home, final');
    // Not among them: the name it had when the sheet opened over it.
    expect(close([], { fileId: 'f', nodeId: 'home', name: 'Home' })).toBe('Home');
  });

  it('drops characters that would turn the title around or hide part of it', () => {
    expect(frameTitle('Home\u202egnp.exe')).toBe('Home gnp.exe');
    expect(frameTitle('Home\u2066x\u2069\u0000')).toBe('Home x');
  });

  it('is text: HTML in a name stays as it is written and adds nothing to the page', () => {
    const name = '<img src=x onerror="alert(1)"> & <b>Home</b>';
    expect(frameTitle(name)).toBe(name);
    const { document } = new Window();
    document.write('<!doctype html><html><head><title>Paper Mirror</title></head><body></body></html>');
    document.title = tabTitle({ name });
    expect(document.title).toBe(`${name} · Paper Mirror`);
    expect(document.querySelectorAll('img, b')).toHaveLength(0);
  });
});
