// Fits a frame that adapts into a window narrower than its design.
//
// Paper's export says how big things are, not what should happen when there's
// less room: rows have fixed heights, cards stay side by side, and words may
// break after any letter. So the preview looks at the frame at its design width
// first (what's on one line, what's a table, what fits where), and then builds
// it for this width the way a developer would:
//
// 1. Short text stays on one line, and in a row that's one line high, so does
//    longer text: it ends in "…". Other text wraps between words.
// 2. Cards go under each other when what's in them has no room side by side any
//    more, in lines that are about equally full. So do tabs and tags. A table
//    keeps its columns. Other rows fold only when they'd stick out otherwise.
//    Panels as high as the screen (an app's sidebar) pile up, the main one first,
//    and are then as high as what's in them.
// 3. Fixed heights grow if what's in them did.
// 4. A big heading gets smaller if its longest word doesn't fit.
// 5. What still doesn't fit: the frame is laid out as wide as it needs to be,
//    and drawn smaller.
//
// At the design width and wider it does nothing. It runs in the preview itself
// (see frameScript in render.mjs), before that's drawn: at first, after a resize
// or an edit ('mirrorupdate'), and when fonts have come in.
//
// It's a string, not a function, for the same reason as in frame-update.mjs.
export const frameNarrow = String.raw`(function () {
  const SLACK = 1.5; // rounding
  const LABEL = 160; // text up to this wide stays on one line
  const CUT = 64; // a label that ends in "…" shows at least this much
  const ROOMY = 120; // and this much before cards go under each other
  const READABLE = 200; // the same for a paragraph
  const CARD = 120; // what's narrower in a row isn't a card
  const APART = 16; // things drawn apart stay this far apart, if they can
  const CELLS = 72; // rows up to this high can be a table's
  const HEADING = 32; // text from this size gets smaller, down to this:
  const SMALLEST = 26;
  const LETTERS = 24; // a longer word (an address, a key) may break
  const MAIN = 360; // the main panel gets no narrower than this, and no lower
  const AIR = 48; // what's in the middle of a panel keeps this much above and below it

  // What stays together in a text: not over a space or a hyphen, and Chinese,
  // Japanese, Korean, Thai, Lao, Burmese and Khmer can go on after any letter.
  const SOLID = /[^\s\u200b\-\u2013\u2014\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]+/g;

  const px = (value) => (/^\d+(\.\d+)?px$/.test(value) ? parseFloat(value) : undefined);
  const sum = (list, of) => list.reduce((total, item) => total + of(item), 0);
  // Whether a frame is as high as a taller window (see render.mjs).
  const asWindow = (el) => (el.style.height + el.style.minHeight).includes('100vh');
  const most = (list, of) => list.reduce((top, item) => Math.max(top, of(item)), 0);

  // ---------- Changing styles, and taking that back ----------

  const before = new Map(); // layer -> its style
  function set(el, styles) {
    if (!before.has(el)) before.set(el, el.getAttribute('style'));
    for (const name in styles) el.style.setProperty(name, styles[name], 'important');
  }
  const restore = (el, style) => { if (style === null) el.removeAttribute('style'); else el.setAttribute('style', style); };
  function reset() {
    for (const [el, style] of before) restore(el, style);
    before.clear();
  }
  // A layer's HTML without these changes.
  function plain(el) {
    const copy = el.cloneNode(true);
    const copies = [copy, ...copy.querySelectorAll('*')];
    [el, ...el.querySelectorAll('*')].forEach((item, index) => { if (before.has(item)) restore(copies[index], before.get(item)); });
    return copy.outerHTML;
  }

  // ---------- The design ----------

  const range = document.createRange();
  // Where a text's letters are.
  function written(el) {
    range.selectNodeContents(el);
    const parts = [...range.getClientRects()].filter((box) => box.width > 0.5);
    if (!parts.length) return null;
    const tops = parts.map((box) => box.top).sort((a, b) => a - b);
    const high = most(parts, (box) => box.height);
    return {
      left: Math.min(...parts.map((box) => box.left)),
      right: Math.max(...parts.map((box) => box.right)),
      top: tops[0],
      bottom: Math.max(...parts.map((box) => box.bottom)),
      lines: tops.filter((top, index) => !index || top - tops[index - 1] > high / 2).length,
    };
  }
  // How wide its widest word is. One that's broken in the design may stay so.
  function widestWord(el) {
    let widest = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const words = [...walker.currentNode.nodeValue.matchAll(SOLID)].filter((word) => word[0].length <= LETTERS).sort((a, b) => b[0].length - a[0].length);
      for (const word of words.slice(0, 4)) {
        range.setStart(walker.currentNode, word.index);
        range.setEnd(walker.currentNode, word.index + word[0].length);
        if (range.getClientRects().length === 1) widest = Math.max(widest, range.getBoundingClientRect().width);
      }
    }
    return widest;
  }
  // Its padding (and borders) now: both sides, and at the right.
  function pads(item) {
    if (!item.scales) return [item.pad, item.end + item.edge];
    const css = getComputedStyle(item.el);
    const end = parseFloat(css.paddingRight) + item.edge;
    return [end + parseFloat(css.paddingLeft) + parseFloat(css.borderLeftWidth), end];
  }
  const inside = (item) => item.el.getBoundingClientRect().width - pads(item)[0];
  // How far something sticks out of the layer it's in, to the right and below.
  function spill(item) {
    const box = item.el.getBoundingClientRect();
    let right = 0;
    let below = 0;
    if (item.hand && !item.bleeds) right = box.right - item.parent.el.getBoundingClientRect().right;
    if (item.flow && item.parent) {
      const around = item.parent.el.getBoundingClientRect();
      right = box.right - around.right + pads(item.parent)[1];
      below = box.bottom - around.bottom;
    }
    const text = item.text && written(item.el);
    if (text) {
      if (!item.cut) right = Math.max(right, text.right - box.right);
      below = Math.max(below, text.bottom - box.bottom - item.line / 2);
    }
    return { right: Math.max(0, right), below: Math.max(0, below) };
  }

  function look(root) {
    const items = [];
    (function walk(el, parent) {
      const css = getComputedStyle(el);
      if (css.display === 'none') return;
      const box = el.getBoundingClientRect();
      const flex = css.display.endsWith('flex');
      const item = {
        el, parent, at: items.length, kids: [], left: box.left, top: box.top, width: box.width, height: box.height,
        flow: !/absolute|fixed/.test(css.position), hand: parent === items[0] && /absolute|fixed/.test(css.position),
        centered: el.style.left === '50%' && css.translate.startsWith('-50%'), // a dialog (see render.mjs)
        row: flex && css.flexDirection === 'row' && css.flexWrap === 'nowrap',
        column: flex && css.flexDirection === 'column',
        block: css.display === 'block', shell: el.dataset.mirrorLayout === 'columns',
        gap: parseFloat(css.columnGap) || 0, lineGap: parseFloat(css.rowGap) || 0, spread: css.justifyContent.startsWith('space'),
        middle: css.alignItems === 'center', centers: css.justifyContent === 'center', lies: /^(start|left)$/.test(css.textAlign),
        grows: css.flexGrow > 0, gives: css.flexGrow > 0 || css.flexShrink > 0,
        own: px(el.style.width), shrinks: el.style.maxWidth === '100%' || el.style.width === '100%',
        pad: parseFloat(css.paddingLeft) + parseFloat(css.paddingRight) + parseFloat(css.borderLeftWidth) + parseFloat(css.borderRightWidth),
        end: parseFloat(css.paddingRight), edge: parseFloat(css.borderRightWidth), start: parseFloat(css.borderLeftWidth), scales: /cqw/.test(el.style.cssText),
        font: parseFloat(css.fontSize), line: parseFloat(css.lineHeight) || parseFloat(css.fontSize) * 1.2,
        anywhere: el.style.overflowWrap === 'anywhere',
        drawn: css.backgroundImage !== 'none' || css.boxShadow !== 'none' || !/, 0\)$|transparent/.test(css.backgroundColor),
        // Pictures, shaders, and what's turned are one piece.
        solid: el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || /^(IMG|VIDEO|CANVAS)$/.test(el.tagName)
          || el.hasAttribute('data-mirror-shader') || css.transform !== 'none' || css.rotate !== 'none',
      };
      items.push(item);
      parent?.kids.push(item);
      if (item.solid) return;
      const kids = [...el.children];
      item.text = [...el.childNodes].some((node) => node.nodeType === 3 && node.nodeValue.trim())
        || (kids.length > 0 && kids.every((kid) => getComputedStyle(kid).display === 'inline'));
      if (!item.text) { for (const kid of kids) walk(kid, item); return; }
      const text = written(el);
      item.wide = text ? text.right - text.left : 0;
      item.lines = text?.lines ?? 0;
      item.code = css.whiteSpace === 'pre';
      item.wraps = css.whiteSpace !== 'nowrap';
      item.word = widestWord(el);
      item.small = item.font >= HEADING ? SMALLEST / item.font : 1;
    })(root, null);
    for (const item of items) item.flowing = item.kids.filter((kid) => kid.flow);
    for (const item of items) {
      if (!item.text || !item.wraps) continue;
      // The layer around it that's in a row.
      let cell = item;
      while (cell.parent && !cell.parent.row && cell.parent.flowing.length === 1) cell = cell.parent;
      const hugs = !cell.grows && cell.own === undefined;
      item.cut = item.lines === 1 && Boolean(cell.parent?.row && cell.gives) && px(cell.parent.el.style.height) < item.line * 2 && (!hugs || item.wide > LABEL);
      item.label = item.cut || item.lines === 1 && item.wide <= LABEL;
      item.heading = !item.label && !item.code && item.font >= HEADING;
      // What hugs longer text doesn't have to stay as wide as that.
      if (!item.label) for (let at = item; at?.flow && at.own === undefined; at = at.parent) if (!at.gives) at.gives = at.soft = true;
    }
    // What's in the middle of the frame, with space at both sides, keeps some of it.
    const [frame] = items;
    const edge = (item, side) => (side ? frame.left + frame.width - item.left - item.width : item.left - frame.left);
    for (const item of items) {
      const { parent } = item;
      item.middled = Boolean(item.flow && item.own && parent && parent.pad < APART * 2 && (!parent.row || parent.flowing.length === 1)
        && [0, 1].every((side) => edge(item, side) >= APART && edge(parent, side) < APART));
    }
    // The frame may cut off a shape that's partly outside it.
    const clips = getComputedStyle(root).overflowX !== 'visible';
    for (const item of items) if (item.hand) item.bleeds = clips && !item.el.textContent.trim();
    for (const item of items) item.spill = spill(item);
    for (const item of items) if (item.hand && item.width >= CARD) item.covers = covers(item, items);
    const found = tables(items);
    for (const rows of found) for (const row of rows) row.table = true;
    for (const item of items) if (item.row) { arrange(item); panels(item, items[0]); }
    // Every row of a table has the same columns.
    for (const rows of found) {
      for (const row of rows) for (const cell of row.flowing) needs(cell);
      rows[0].flowing.forEach((_, index) => {
        for (const key of ['least', 'full', 'need']) {
          const widest = most(rows, (row) => row.flowing[index][key]);
          for (const row of rows) row.flowing[index][key] = widest;
        }
      });
    }
    for (const item of items) needs(item);
    return items;
  }

  // Whether something placed by hand in the frame itself is drawn over a text that
  // isn't in it.
  function covers(hand, items) {
    const within = (item) => { while (item && item !== hand) item = item.parent; return item === hand; };
    const boxes = [];
    const texts = [];
    for (const item of items) {
      const mine = within(item);
      const text = item.text && written(item.el);
      if (mine && (item.drawn || item.solid)) boxes.push(item.el.getBoundingClientRect());
      if (text) (mine ? boxes : texts).push(text);
    }
    return texts.some((text) => boxes.some((box) => Math.min(text.right, box.right) - Math.max(text.left, box.left) > 2 && Math.min(text.bottom, box.bottom) - Math.max(text.top, box.top) > 2));
  }

  // Rows about as high as a line of text, with columns in the same places as two
  // others, or with as many as two others next to them.
  function tables(items) {
    const groups = new Map();
    for (const row of items) {
      if (!row.row || row.flowing.length < 2 || row.height > CELLS) continue;
      for (const key of [row.flowing.map((kid) => Math.round(kid.left / 2)).join(), row.parent && row.parent.at + ':' + row.flowing.length]) {
        if (key) groups.set(key, [...(groups.get(key) ?? []), row]);
      }
    }
    return [...groups.values()].filter((rows) => rows.length > 2);
  }

  // Whether what's in a row may go under each other: cards, tags, and whatever
  // else is wide enough (a title and a button, but not an icon and its label).
  function arrange(row) {
    const cards = row.flowing.filter((kid) => kid.width > 2); // not the lines between them
    const free = row.width - row.pad - row.gap * (row.flowing.length - 1) - sum(row.flowing, (kid) => kid.width);
    const { parent } = row;
    row.cards = cards;
    row.centered = Boolean(parent?.column && parent.middle);
    row.filled = free < SLACK && !(row.centered && row.width < parent.width - parent.pad - SLACK);
    // Things that are drawn apart stay apart.
    row.apart = !row.gap && row.spread && free > SLACK;
    const space = row.apart ? free / (row.flowing.length - 1) : row.gap;
    if (row.apart) row.gap = Math.min(space, APART);
    row.under = row.gap;
    row.between = row.flowing.length > cards.length ? row.gap * 2 + 2 : row.gap;
    if (cards.length < 2 || row.table || row.el.dataset.mirrorLayout === 'columns') return;
    const tags = cards.length > 2 && cards.every((kid) => !kid.grows && !kid.solid && Math.abs(kid.height - cards[0].height) <= 2);
    row.deals = cards.every((kid) => kid.width >= CARD && !kid.cut);
    if (row.apart && row.deals) row.under = Math.min(space, APART * 2);
    row.stacks = row.deals || tags || cards.every((kid) => kid.width >= 48);
    // Cards that are as wide as each other stay so.
    row.same = row.deals && cards.every((kid) => Math.abs(kid.width - cards[0].width) <= SLACK);
  }

  // Panels as high as the screen: a sidebar, a list, a form next to a picture. The
  // main one is the one that fills. An icon rail stays where it is.
  function panels(row, root) {
    const { cards } = row;
    if (!row.shell && !(cards.length > 1 && !row.table && row.height >= Math.max(MAIN, root.height * 0.6) && cards.every((card) => card.height >= row.height * 0.8))) return;
    const fills = cards.filter((card) => (row.shell ? card.el.dataset.mirrorLayout === 'main' : card.grows && card.own === undefined));
    row.panels = true;
    row.main = fills.length === 1 ? fills[0] : null;
    row.rails = row.main && !row.shell ? cards.filter((card) => card.width < CARD) : [];
    if (row.main && !row.shell) row.stacks = cards.length > row.rails.length + 1;
  }

  // The least width something can have, with everything in it that may go under
  // each other there, and the width it still looks right at with nothing moved.
  function needs(item) {
    if (item.need !== undefined) return;
    for (const kid of item.kids) needs(kid);
    const { flowing, row, gap } = item;
    if (item.same) for (const card of flowing) if (item.cards.includes(card)) for (const key of ['least', 'full', 'need']) card[key] = most(item.cards, (other) => other[key]);
    let least = 0;
    let full = 0;
    if (item.text) {
      if (item.cut) [least, full] = [Math.min(item.wide, CUT), Math.min(item.wide, ROOMY)];
      else if (item.label || !item.wraps) least = full = item.wide;
      else {
        least = item.code ? Math.min(item.wide, CARD) : item.heading ? item.word * item.small : item.word;
        full = Math.max(least, Math.min(item.wide, READABLE));
      }
    } else if (flowing.length) {
      const gaps = gap * (flowing.length - 1);
      const roomy = (kid) => (gap ? kid.full : Math.max(kid.full, Math.min(kid.width, kid.full + APART)));
      const beside = item.rails ?? [];
      least = row && !item.stacks ? sum(flowing, (kid) => kid.least) + gaps
        : most(flowing, (kid) => (beside.includes(kid) ? 0 : kid.least)) + sum(beside, (kid) => kid.width + gap);
      full = row ? sum(flowing, roomy) + gaps : most(flowing, (kid) => kid.full);
    } else if (item.solid || item.own !== undefined || item.width >= CARD && (item.drawn || item.kids.length)) {
      // A picture, or a chart.
      const gives = item.shrinks || !item.solid && item.own === undefined;
      least = gives ? Math.min(item.width, CARD) : item.width;
      full = gives ? Math.min(item.width, READABLE) : item.width;
    }
    if (item.text || flowing.length) { least += item.scales ? 32 : item.pad; full += item.scales ? 32 : item.pad; }
    // Columns that had space between them don't touch.
    if (item.parent?.row && !item.parent.gap && least && item.parent.flowing.at(-1) !== item) least += APART / 2;
    // What can't get narrower, or is wider than its layer in the design already.
    const fixed = item.parent?.row && !item.gives || item.own !== undefined && !item.shrinks && !item.grows;
    item.least = fixed ? item.width : Math.min(least, item.width);
    item.full = fixed ? item.width : Math.min(full, item.width);
    // Rows in it go under each other before what's around it does, up to a point.
    item.moves = item.deals || item.kids.some((kid) => kid.moves);
    item.need = item.cut ? item.least : Math.max(item.least, item.moves ? item.full / 2 : item.full);
  }

  // ---------- Which cards share a line ----------

  // Cards of the same size make a grid. Others: as few lines as fit, about
  // equally full. Each card has a width (in the design) and a need.
  function divide(cards, room, gap) {
    const lines = [];
    if (cards.every((card) => Math.abs(card.width - cards[0].width) <= Math.max(2, cards[0].width * 0.05))) {
      const fit = Math.max(1, Math.floor((room + gap + SLACK) / (most(cards, (card) => card.need) + gap)));
      const each = Math.ceil(cards.length / Math.ceil(cards.length / fit));
      for (let at = 0; at < cards.length; at += each) lines.push(cards.slice(at, at + each));
      return lines;
    }
    const fits = (line) => line.length === 1 || sum(line, (card) => card.need) + gap * (line.length - 1) <= room + SLACK;
    for (let count = 1; count < cards.length && cards.length <= 10; count++) {
      let best = null;
      (function cut(rest, left, done) {
        if (!left) {
          const sizes = done.map((line) => sum(line, (card) => card.width));
          const uneven = Math.max(...sizes) - Math.min(...sizes);
          if (!rest.length && (!best || uneven < best.uneven - SLACK)) best = { uneven, lines: done };
          return;
        }
        for (let size = rest.length - left + 1; size > 0; size--) if (fits(rest.slice(0, size))) cut(rest.slice(size), left - 1, [...done, rest.slice(0, size)]);
      })(cards, count, []);
      if (best) return best.lines;
    }
    for (const card of cards) if (lines.length && fits([...lines.at(-1), card])) lines.at(-1).push(card); else lines.push([card]);
    return lines;
  }

  // As the browser does it: each goes to the next line when it doesn't fit.
  function flow(cards, room, gap) {
    const lines = [];
    for (const card of cards) {
      const line = lines.at(-1);
      if (line && sum([...line, card], (item) => item.width) + gap * line.length <= room) line.push(card);
      else lines.push([card]);
    }
    return lines;
  }

  // Widths in proportion to the design, with room for what each one needs.
  function share(cards, room) {
    const widths = new Map();
    let rest = cards;
    let left = room;
    while (rest.length) {
      const total = sum(rest, (card) => card.width);
      const tight = rest.filter((card) => card.need > left * card.width / total + 0.01);
      if (!tight.length || tight.length === rest.length) {
        for (const card of rest) widths.set(card, left * card.width / total);
        break;
      }
      for (const card of tight) widths.set(card, card.need);
      left -= sum(tight, (card) => card.need);
      rest = rest.filter((card) => !tight.includes(card));
    }
    return widths;
  }

  // ---------- Fitting the frame into a width ----------

  // A layer, and what it's in, as high as what's in it, and not less than now.
  function grow(item) {
    for (; item && !item.grown; item = item.parent) {
      item.grown = true;
      const height = item.el.style.height;
      if (height && !/auto|content/.test(height)) set(item.el, { height: 'auto', 'min-height': height.endsWith('%') ? 'auto' : height });
      if (item.parent?.column && item.gives) set(item.el, { 'flex-shrink': '0', 'flex-basis': 'auto' });
    }
  }

  // Panels that aren't next to each other any more are as high as what's in them,
  // not as high as the screen. What's left of the first screen goes to the main one.
  function settle(row) {
    for (const card of row.cards) lower(card, card === row.main ? MAIN : row.same ? MAIN / 2 : 0);
    if (row.main) set(row.main.el, { 'flex-grow': '1' });
    let at = row;
    for (; at; at = at.parent) {
      at.grown = true;
      const screen = !at.parent && asWindow(at.el) ? '100vh' : '0';
      // Placed by hand, down to the bottom of the frame.
      const rest = at.hand && /100% - [\d.]+px/.exec(at.el.style.height);
      set(at.el, { height: 'auto', 'min-height': rest ? 'calc(' + rest[0] + ')' : screen });
      if (at.parent?.column) set(at.el, { flex: '1 0 auto' });
      if (!at.parent) set(at.el.parentElement, { 'min-height': screen });
      if (at.parent?.row && !at.parent.piled) break; // next to one that is
    }
    grow(at?.parent);
  }
  function lower(item, least) {
    const { el, kids, flowing } = item;
    if (item.solid) return;
    item.grown = true;
    const high = px(el.style.height) ?? px(el.style.minHeight) ?? item.height;
    set(el, { height: 'auto', 'min-height': least + 'px', ...('mirrorShort' in el.dataset && { 'margin-bottom': '0' }) });
    if (flowing.length) {
      const above = Math.min(AIR, Math.min(...flowing.map((kid) => kid.top)) - item.top);
      if (above > 0 && (item.column && item.centers || item.row && item.middle)) set(el, { 'padding-block': above + 'px' });
      if (item.column && item.spread && item.lineGap < APART) set(el, { 'row-gap': APART + 'px' });
      if (item.block && flowing.length === 1) set(el, { display: 'flex', 'flex-direction': 'column' });
      for (const kid of flowing) {
        if (kid.height < item.height * 0.6) continue;
        lower(kid, 0);
        if (item.row) set(kid.el, { 'align-self': 'stretch' });
        else if (!kid.solid) set(kid.el, { flex: '1 0 auto' });
      }
    } else if (kids.length) {
      // Placed by hand, like on a canvas: down to the lowest one.
      const tops = kids.map((kid) => kid.top - item.top);
      const lowest = most(kids, (kid) => kid.top + kid.height) - item.top;
      set(el, { 'min-height': Math.max(least, Math.min(high, lowest + Math.max(0, Math.min(AIR, ...tops)))) + 'px' });
    } else if (!item.text) set(el, { 'aspect-ratio': item.width + ' / ' + high, 'max-height': high + 'px' }); // a picture
  }

  // Panels under each other, the main one first, next to an icon rail if there is one.
  function pile(row) {
    const { cards, flowing, main, rails } = row;
    row.piled = true;
    const rest = [main, ...cards.filter((card) => card !== main && !rails.includes(card))];
    const left = rails.filter((rail) => rail.at < main.at);
    const right = rails.filter((rail) => rail.at > main.at);
    if (!row.shell) {
      const columns = [...left.map((rail) => rail.width + 'px'), 'minmax(0, 1fr)', ...right.map((rail) => rail.width + 'px')];
      set(row.el, { display: 'grid', 'grid-template-columns': columns.join(' '), 'grid-template-rows': '1fr' });
      for (const line of flowing) if (!cards.includes(line)) set(line.el, { display: 'none' });
      rest.forEach((card, index) => set(card.el, { 'grid-area': index + 1 + ' / ' + (left.length + 1), width: 'auto', 'min-width': '0', 'max-width': 'none' }));
      [...left, main, ...right].forEach((rail, index) => { if (rail !== main) set(rail.el, { 'grid-area': '1 / ' + (index + 1) + ' / span ' + rest.length }); });
    }
    for (const card of rest) if (card.edge && !card.start) set(card.el, { 'border-right-color': 'transparent' });
    settle(row);
  }

  function stack(row, room) {
    const { cards, flowing, between } = row;
    const last = cards.at(-1);
    set(row.el, { 'flex-wrap': 'wrap', 'row-gap': row.under + 'px', 'align-content': 'flex-start', ...(row.centered && !row.filled && { 'justify-content': 'center' }) });
    // A bar keeps the space above and below what's in it.
    const air = row.middle && px(row.el.style.height) ? (row.height - most(cards, (card) => card.height)) / 2 : 0;
    if (air > 0) set(row.el, { 'padding-block': air + 'px' });
    // Cards that fill the row, or are the same, share lines the way it looks best.
    // Others (tags, a title and its button) go to the next line when they have to.
    const chosen = row.filled || row.same || cards.some((card) => card.grows);
    const lines = chosen ? divide(cards, room, between) : flow(cards, room, between);
    const column = (room - between * (lines[0].length - 1)) / lines[0].length;
    for (const line of lines) {
      const end = line.at(-1);
      const after = flowing[flowing.indexOf(end) + 1];
      // Nothing to separate at the end of a line.
      if (after && !cards.includes(after)) set(after.el, { display: 'none' });
      if (end !== last && end.edge && !last.edge) set(end.el, { 'border-right-color': 'transparent' });
      const wide = line.filter((card) => !card.solid && (card.grows || card.own >= CARD));
      for (const card of line) set(card.el, { 'min-width': '0', 'max-width': '100%', ...(wide.includes(card) && { 'flex-shrink': '1' }) });
      if (!row.filled && !wide.some((card) => card.grows)) {
        if (!row.same) continue;
        // The space that's left goes next to the cards, so the line ends here.
        const widths = line.map((card) => Math.min(card.width, column - 0.5));
        const rest = room - between * (line.length - 1) - sum(widths, (width) => width) - 0.5;
        line.forEach((card, index) => {
          const slot = row.spread ? column - widths[index] - (card === end ? 0.5 : 0) : card === end ? rest / (row.centered ? 2 : 1) : 0;
          set(card.el, { flex: '0 1 ' + widths[index] + 'px', width: 'auto', 'margin-right': slot + 'px', ...(row.centered && !row.spread && card === line[0] && { 'margin-left': rest / 2 + 'px' }) });
        });
        if (row.spread) set(row.el, { 'justify-content': 'flex-start' });
        continue;
      }
      // In a grid, the last cards are as wide as the others.
      if (row.same && cards.length > 4 && line.length < lines[0].length) { for (const card of line) set(card.el, { flex: '0 1 ' + (column - 0.5) + 'px', width: 'auto' }); continue; }
      const inner = room - between * (line.length - 1) - sum(line, (card) => (wide.includes(card) ? 0 : Math.min(card.need, room)));
      for (const [card, width] of share(wide, inner)) set(card.el, { flex: '1 1 ' + (width - 0.5) + 'px', width: 'auto' });
    }
    if (row.panels) settle(row); else grow(row);
  }

  const depths = new Map();
  function depth(item) {
    if (!item) return 0;
    if (!depths.has(item)) depths.set(item, depth(item.parent) + (item.stacks ? 1 : 0));
    return depths.get(item);
  }

  // Lays the frame out this wide, and says how much wider it should have been.
  function adapt(frame, items, width) {
    reset();
    set(frame, { width: width + 'px', 'max-width': 'none' });
    for (const item of items) {
      item.grown = item.piled = false;
      item.smaller = 1;
      if (item.anywhere || !item.parent) set(item.el, { 'overflow-wrap': 'break-word' });
      if (item.cut) {
        set(item.el, { 'white-space': 'nowrap', 'overflow-x': 'clip', 'text-overflow': 'ellipsis' });
        if (item.grows && item.parent.row && item.parent.gap < 8 && !item.pad) set(item.el, { 'padding-right': 8 - item.parent.gap + 'px' });
      } else if (item.label) set(item.el, { 'white-space': 'nowrap' });
      else if (item.lines === 1 && item.lies && item.own === undefined && item.parent?.column && item.parent.middle) set(item.el, { 'text-align': 'center' });
      if (item.code) set(item.el, { 'white-space': 'pre-wrap' });
      // Nothing in a row gets narrower than what's in it needs.
      const row = item.flow && item.parent?.row && item.parent;
      if (row) {
        if (item.gives && row.el.dataset.mirrorLayout !== 'columns') set(item.el, { 'min-width': (row.stacks ? item.need : item.least) + 'px' });
        if (item.soft) set(item.el, { 'flex-shrink': '1' });
      } else if (item.flow && item.parent && !item.parent.row && !item.solid && !item.el.style.maxWidth && !item.spill.right) set(item.el, { 'max-width': '100%' });
      if (item.apart) set(item.el, { 'column-gap': item.gap + 'px' });
      if (item.middled || item.hand && item.centered) set(item.el, { 'max-width': 'calc(100% - ' + APART * 2 + 'px)' });
      // A text placed by hand doesn't say how wide it is.
      if (item.hand && !item.centered && /%$/.test(item.el.style.left) && item.spill.right <= 0) {
        const left = item.left - items[0].left;
        const after = items[0].width - left - item.width;
        set(item.el, { left: Math.max(0, after <= AIR ? width - item.width - after : (width - item.width) * left / (left + after)) + 'px' });
      }
    }
    // An app's sidebars are under the main panel here already (see render.mjs).
    for (const row of items) if (row.shell && row.main && getComputedStyle(row.el).flexDirection === 'column') pile(row);
    // From the outside in: what's around a row decides how much room it has.
    const levels = [];
    for (const item of items) if (item.stacks) (levels[depth(item)] ??= []).push(item);
    for (const level of levels.filter(Boolean)) {
      const rooms = level.map((row) => [row, inside(row), row.main && row.main.el.getBoundingClientRect().width]);
      for (const [row, room, main] of rooms) {
        const full = sum(row.flowing, (kid) => kid.need) + row.gap * (row.flowing.length - 1) > room + SLACK;
        if (row.main && (full || main < Math.min(MAIN, row.main.width) - SLACK)) pile(row);
        else if (full) stack(row, room);
      }
    }
    for (const [item, room] of items.filter((item) => item.heading || item.code).map((item) => [item, inside(item)])) {
      if (item.word <= room) continue;
      if (item.code) { set(item.el, { 'word-break': 'break-all' }); continue; }
      item.smaller = Math.max(item.small, room / item.word * 0.99);
      const layers = [item.el, ...item.el.querySelectorAll('[style*="font-size"]')].map((el) => [el, getComputedStyle(el)])
        .map(([el, css]) => [el, parseFloat(css.fontSize), parseFloat(css.lineHeight)]);
      for (const [el, size, line] of layers) set(el, { 'font-size': size * item.smaller + 'px', ...(line && { 'line-height': line * item.smaller + 'px' }) });
    }
    for (let round = 0; ; round++) {
      let short = 0;
      const higher = new Set();
      for (const item of items) {
        const now = spill(item);
        short = Math.max(short, now.right - item.spill.right - SLACK);
        if (item.text && item.wraps && !item.label && !item.code) short = Math.max(short, item.word * item.smaller - inside(item) - 0.1);
        if (now.below > item.spill.below + SLACK) higher.add(item.text ? item : item.parent);
      }
      const held = [...higher].filter((item) => !item.grown);
      if (!held.length || round > 8) {
        // The frame holds what's placed by hand in it, however high that is now.
        const placed = items.filter((item) => item.hand && item.grown);
        if (placed.length) {
          const root = items[0].el;
          const { height, minHeight } = root.style;
          set(root, { height: 'auto', 'min-height': '0' }); // so nothing is as high as the window
          const low = most(placed, (item) => item.el.getBoundingClientRect().bottom) - root.getBoundingClientRect().top;
          set(root, { height: height || 'auto', 'min-height': 'max(' + low + 'px, ' + (/\d/.test(minHeight) ? minHeight : '0px') + ')' });
        }
        // What's placed by hand doesn't end up on a text that it wasn't on before.
        return short > 0 || !items.some((item) => item.covers === false && covers(item, items)) ? short : width / 4;
      }
      for (const item of held) grow(item);
    }
  }

  // ---------- When ----------

  let seen = null; // the design
  let fitted = 0; // how wide the window was the last time
  let outer = 0; // with its scroll bar
  function fit(fresh) {
    try { narrow(fresh); } catch (error) { console.error(error); reset(); } // the design without it
  }
  function narrow(fresh) {
    const room = document.documentElement.clientWidth;
    // A scroll bar that comes and goes doesn't fit it again and again.
    if (!fresh && (room === fitted || innerWidth === outer && room > fitted)) return;
    fitted = room;
    outer = innerWidth;
    if (fresh) { seen = null; depths.clear(); }
    reset();
    const frame = document.querySelector('.frame-layout:not(.nested)');
    const root = frame?.querySelector('[data-preview-root]');
    const design = Number(frame?.dataset.mirrorWidth);
    if (!root || !design || room >= design || document.querySelector('meta[name=mirror-fit]')) return;
    const adapts = frame.matches('.flexible,.responsive-shell');
    let width = adapts ? Math.min(design, Math.max(room, parseFloat(getComputedStyle(root).minWidth) || 0)) : design;
    if (adapts && !seen) {
      set(frame, { width: design + 'px', 'max-width': 'none' });
      for (const name of ['height', 'min-height']) {
        const high = /^max\((.+?px), /.exec(root.style.getPropertyValue(name));
        if (high) set(root, { [name]: high[1] }); // also as high as the design
      }
      seen = look(root);
    }
    for (let tries = 0; width < design && tries < 12; tries++) {
      const short = adapt(frame, seen, width);
      if (short <= 0) break;
      width = Math.min(design, Math.max(width * 1.02, width + short));
    }
    if (width === room) { set(frame, { width: 'auto' }); return; }
    if (width === design) { reset(); set(frame, { width: design + 'px', 'max-width': 'none' }); }
    const scale = room / width;
    if (adapts) for (const el of [frame, root]) {
      const high = asWindow(el) ? [el.style.height, el.style.minHeight].filter((value) => /\d/.test(value)).join(', ').replaceAll('100vh', 100 / scale + 'vh')
        : px(getComputedStyle(el).minHeight) && getComputedStyle(el).minHeight + ', ' + 100 / scale + 'vh';
      if (high) set(el, { 'min-height': 'max(' + high + ')' });
    }
    set(frame, { transform: 'scale(' + scale + ')', 'transform-origin': '0 0', margin: '0' });
    const drawn = frame.offsetHeight * scale;
    set(document.body, { height: drawn > innerHeight + 1 ? drawn + 'px' : '100vh' }); // when it's as high as the window, it stays so
  }

  // An edit has put the frame's own styles back already, but not the page's.
  function edited() {
    for (const el of [...before.keys()]) if (el !== document.body) before.delete(el);
    fit(true);
  }

  return { divide, share, plain, fit, edited };
})`.replace(/^\s+|\s*\/\/ .*$/gm, ''); // without its indents and notes
