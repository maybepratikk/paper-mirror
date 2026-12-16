// Shows an edit in the preview that's on screen, without loading it again: only
// the layers that are different change. Loading it again would blank it for a
// moment, and restart its shaders and scrolling.
//
// This runs in the preview itself (see frameScript in render.mjs), which the page
// can't reach into. The page sends the new version of the preview
// ({mirrorUpdate: {seq, page, fit, scroll}}) and hears when it's shown
// ({mirrorUpdated: seq}). Once it is, 'mirrorupdate' tells the preview's other
// scripts. Versions with other rules (CSP) can't be shown this way: the page
// loads those anew.
//
// The shaders' script comes from the page too ({mirrorShaders: code}, when the
// preview asks with 'mirror-need-shaders'): the page keeps it, and the preview,
// which has no origin, can't. A preview that opens with shaders asks at once, and
// says it's ready (see frameKeys in render.mjs) once they run; one on screen
// asks with its first shader. The page answers null while it hasn't got it, and
// sends it once it has, unless the preview has shown a frame without shaders
// since ('mirror-no-shaders').
//
// It's a string, not a function, because pages allow the script by its hash:
// the same text has to come out of the build, the helper and the tests.
export const frameUpdate = String.raw`(function () {
  const SLOW = 1000; // images and fonts that take longer than this come in later

  // ---------- Layers ----------

  // Nodes that can become one another. Layers have their Paper id. What's inside
  // a shader belongs to the shader.
  const shader = (node) => node.nodeType === 1 && node.hasAttribute('data-mirror-shader');
  const alike = (a, b) => a.nodeName === b.nodeName && (a.id || '') === (b.id || '') && shader(a) === shader(b);

  function patch(old, next) {
    if (old.nodeType !== 1) { if (old.nodeValue !== next.nodeValue) old.nodeValue = next.nodeValue; return; }
    for (const { name } of [...old.attributes]) if (!next.hasAttribute(name)) old.removeAttribute(name);
    for (const { name, value, namespaceURI } of next.attributes) if (old.getAttribute(name) !== value) old.setAttributeNS(namespaceURI, name, value);
    if (!shader(next)) patchInside(old, next);
  }

  function patchInside(old, next) {
    const wanted = new Set([...next.childNodes].map((node) => node.id).filter(Boolean));
    const known = new Map();
    for (const node of [...old.childNodes]) {
      if (!node.id) continue;
      if (wanted.has(node.id)) known.set(node.id, node); else node.remove();
    }
    let at = old.firstChild; // everything before this is done
    for (const want of [...next.childNodes]) {
      let have = want.id ? known.get(want.id) : at;
      if (!want.id) while (have && !alike(have, want)) have = have.nextSibling;
      if (!have || !alike(have, want)) { old.insertBefore(document.importNode(want, true), at); continue; }
      if (have === at) at = at.nextSibling;
      else if (old.moveBefore) old.moveBefore(have, at); // keeps scrolling and animations
      else old.insertBefore(have, at);
      patch(have, want);
    }
    while (at) { const after = at.nextSibling; at.remove(); at = after; }
  }

  // ---------- What it takes to show them ----------

  // The frame, or Paper's picture of it. The scripts and the comments stay.
  const content = (page) => [...page.body.children].find((node) => node.matches('.frame-layout,[data-mirror-screenshot]'));

  function images(root) {
    const found = new Set();
    for (const node of root.querySelectorAll('img,image,feImage,[style*="url("]')) {
      for (const name of ['src', 'href', 'xlink:href']) if (node.getAttribute(name)) found.add(node.getAttribute(name));
      if (node.getAttribute('srcset')) found.add(node.getAttribute('srcset').split(/\s/)[0]);
      for (const [, , url] of (node.getAttribute('style') || '').matchAll(/url\((["']?)(.*?)\1\)/g)) found.add(url);
    }
    for (const url of found) if (url[0] === '#') found.delete(url);
    return found;
  }
  let ready = []; // kept, so the browser keeps them too
  function loadImages(next) {
    const shown = images(document.body);
    const fresh = [...images(next)].filter((url) => !shown.has(url)).map((url) => Object.assign(new Image(), { src: url }));
    if (fresh.length) ready = fresh;
    return fresh.map((image) => image.decode());
  }

  // Every font in use, as "italic 600 16px Geist", with the text it's used for.
  // Design tokens are variables on the frame.
  function fontsIn(root) {
    const used = new Map();
    const plain = (value, deep = 0) => value && deep < 5
      ? value.replace(/var\((--[\w-]+)[^()]*\)/g, (all, name) => plain(root.style.getPropertyValue(name).trim(), deep + 1) || all) : value;
    (function walk(node, style, weight, family) {
      if (node.nodeType === 3) {
        const font = family && style + ' ' + weight + ' 16px ' + family;
        if (font && node.nodeValue.trim()) used.set(font, (used.get(font) || '') + node.nodeValue);
      } else if (node.nodeType === 1) {
        const own = node.style || {};
        for (const child of node.childNodes) walk(child, plain(own.fontStyle) || style, plain(own.fontWeight) || weight, plain(own.fontFamily) || family);
      }
    })(root, 'normal', '400', '');
    return used;
  }
  // Only these sheets are ours: Paper's shaders add one of their own.
  const ownSheet = (page) => page.querySelector('style[data-mirror-style]');
  const fontSheets = (page) => new Map([...page.querySelectorAll('[data-mirror-fonts]')].map((sheet) => [sheet.outerHTML, sheet]));

  // New lists go in front of the ones in use, which win until these have loaded
  // too: a list with one more weight is a new list, with every font in it again.
  let lists = null; // on their way
  async function loadFonts(fresh, used) {
    if (fresh.length) {
      const before = new Set(document.fonts);
      const face = (font) => [font.family, font.style, font.weight, font.unicodeRange].join();
      const coming = lists = Promise.all([lists, ...fresh.map((sheet) => new Promise((done) => {
        const copy = document.importNode(sheet, true);
        if (copy.localName === 'link') copy.onload = copy.onerror = done; else done();
        document.head.prepend(copy);
      }))]).then(() => {
        if (lists === coming) lists = null;
        const inUse = new Set([...before].filter((font) => font.status === 'loaded').map(face));
        return Promise.allSettled([...document.fonts].filter((font) => !before.has(font) && inUse.has(face(font))).map((font) => font.load()));
      });
    }
    await lists;
    // One that's on screen already doesn't have to be waited for, loaded or not.
    // (Asking document.fonts.check first doesn't help: it says that Inter is there
    // before it is. Loading one that's there takes no time.)
    const shown = fontsIn(content(document));
    await Promise.allSettled([...used].filter(([font]) => !shown.has(font)).map(([font, text]) => document.fonts.load(font, text)));
  }

  // ---------- The shaders' script ----------

  // From the page, run as this preview's own script, which its rules allow by
  // its hash. It's asked for once, and the page gives it when it has it, which
  // can be later: only the edit that asks waits for it, as long as for a picture,
  // or until the page says it hasn't got it yet. Its shaders show their base
  // colours until then. It's asked for again only if it didn't run, or after a
  // frame without shaders, which tells the page it's no longer needed.
  let asked = false; // the page has this preview's ask
  let answered = null; // the edit that asked hears the page's first answer
  const heard = () => { const done = answered; answered = null; done?.(); };
  function loadShaders() {
    if (window.mirrorShaders || asked) return null;
    asked = true;
    parent.postMessage('mirror-need-shaders', '*');
    return new Promise((done) => { answered = done; });
  }
  function noShaders() {
    if (!asked) return null;
    asked = false;
    heard();
    if (!window.mirrorShaders) parent.postMessage('mirror-no-shaders', '*');
    return null;
  }
  window.addEventListener('message', (event) => {
    if (event.source !== parent || !event.data || event.data.mirrorShaders === undefined || !asked) return;
    const code = event.data.mirrorShaders; // or null: not yet
    if (typeof code === 'string' && code && !window.mirrorShaders) {
      document.body.append(Object.assign(document.createElement('script'), { textContent: code }));
      if (!window.mirrorShaders) asked = false; // its rules don't allow it
    }
    heard();
  });
  // A frame with shaders asks once it's all there: the tag for them comes after
  // this script. It's ready when they run, the page says not yet, or a second on.
  const opened = () => { if (document.querySelector('[data-mirror-runtime]')) window.mirrorShading = Promise.race([loadShaders() || Promise.resolve(), new Promise((done) => setTimeout(done, SLOW))]); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', opened); else opened();

  // ---------- An update ----------

  let latest = 0;
  let since = 0; // when the first edit that isn't shown yet came in
  async function show({ seq, page: html, fit, scroll }) {
    latest = seq;
    since ||= Date.now();
    const page = new DOMParser().parseFromString(html, 'text/html');
    const next = content(page);
    const fonts = fontSheets(page);
    const known = fontSheets(document);
    const fresh = [...fonts].filter(([key]) => !known.has(key)).map(([, sheet]) => sheet);
    const shading = page.querySelector('[data-mirror-runtime]') ? loadShaders() : noShaders();
    // Mostly it's all there, and this takes no time.
    await Promise.race([
      Promise.allSettled([...loadImages(next), loadFonts(fresh, fontsIn(next)), shading]),
      new Promise((done) => setTimeout(done, since + SLOW - Date.now())),
    ]);
    if (seq !== latest) return; // a newer one is on its way
    lists = null; // they had their chance
    since = 0;

    for (const [key, sheet] of fontSheets(document)) if (!fonts.has(key)) sheet.remove();
    const [had, has] = [ownSheet(document), ownSheet(page)];
    if (had.textContent !== has.textContent) had.textContent = has.textContent;
    const old = content(document);
    if (alike(old, next)) patch(old, next); else old.replaceWith(document.importNode(next, true));

    const setting = document.querySelector('meta[name=mirror-fit]');
    if (!fit) setting?.remove();
    else if (!setting) document.head.append(Object.assign(document.createElement('meta'), { name: 'mirror-fit', content: '1' }));
    dispatchEvent(new Event('mirrorupdate'));
    if (scroll) scrollTo(...scroll);
    parent.postMessage({ mirrorUpdated: seq }, '*');
  }
  const update = (message) => show(message).catch(() => parent.postMessage({ mirrorFailed: message.seq }, '*'));

  return { patch, update };
})`.replace(/^\s+|\s*\/\/ .*$/gm, ''); // without its indents and notes
