// How a comment and its pin turn into each other.
//
// kind 'merge': a comment's card beside its pin joins it like liquid: a neck
// reaches across, the card flows over the pin, and the whole draws in as one
// rounded body until it is the pin. kind 'split': a comment is posted, and the
// pin comes out of its box. The box's pointed end stays and becomes the pin;
// the rest draws back, with a neck that thins to a thread and parts.
//
// The pin, the body and the neck are distance fields, blended so the joins are
// always smooth. The outline is traced from them each frame (marching squares,
// interpolated between samples, smoothed into curves) and the glass is cut to
// it, so it's one shape throughout. What makes it look like liquid: the body
// keeps its bulk as it shrinks (never a thin stick), ends round off the way
// surface tension would, nothing overshoots, and it all stands on one flat
// line, the pin's.
//
// kind 'grow': the pin itself grows into the box it opens (or shrinks back),
// one shape whose size and corners flow between the two. onPinness follows it
// (1: the pin, 0: the box), for a done pin's green.
//
// Both are timed and eased (no springs, no bounce), and every motion curve
// has a continuous speed, so nothing kinks. While one runs, the glass's
// shadow and edge are drawn from the same outline.

const SVG = 'http://www.w3.org/2000/svg';
const CLIP = 'comment-morph-clip';
// Corner radii (top-left, top-right, bottom-right, bottom-left): all r but the
// pointed one, at the comment's point. flip: [opens leftward, opens downward].
export function corners(r, [fx, fy] = [false, false]) {
  const pointed = fy ? (fx ? 1 : 0) : (fx ? 2 : 3);
  return [0, 1, 2, 3].map((corner) => (corner === pointed ? 4 : r));
}
const GRID = 1.25; // px between field samples

const clamp = (x, from = 0, to = 1) => Math.min(to, Math.max(from, x));
const lerp = (a, b, t) => a + (b - a) * t;
// Zero speed and acceleration at both ends, so nothing starts or stops abruptly.
const smooth = (from, to, x) => { const t = clamp((x - from) / (to - from)); return t * t * t * (t * (t * 6 - 15) + 10); };
const outQuad = (t) => 1 - (1 - t) ** 2;
const outCubic = (t) => 1 - (1 - t) ** 3;
// cubic-bezier(0.45, 0, 0.2, 1): gathers pace, then a long, soft landing.
function flow(time) {
  let from = 0;
  let to = 1;
  for (let i = 0; i < 20; i++) {
    const t = (from + to) / 2;
    if (3 * t * (1 - t) ** 2 * 0.45 + 3 * t * t * (1 - t) * 0.2 + t ** 3 < time) from = t; else to = t;
  }
  return 3 * to * to * (1 - to) + to ** 3;
}
const outQuart = (t) => 1 - (1 - t) ** 4;

function roundedRect(x, y, w, h, radii) {
  const most = Math.max(0, Math.min(w, h) / 2);
  const [tl, tr, br, bl] = radii.map((r) => clamp(r, 0, most));
  return `M${x + tl} ${y}H${x + w - tr}A${tr} ${tr} 0 0 1 ${x + w} ${y + tr}V${y + h - br}A${br} ${br} 0 0 1 ${x + w - br} ${y + h}`
    + `H${x + bl}A${bl} ${bl} 0 0 1 ${x} ${y + h - bl}V${y + tl}A${tl} ${tl} 0 0 1 ${x + tl} ${y}Z`;
}

// Signed distances (negative inside) to a rounded box, each corner its own
// radius, and to a line with round ends; y grows downward.
function boxField({ x, y, w, h }, [tl, tr, br, bl]) {
  const hx = w / 2, hy = h / 2, cx = x + hx, cy = y + hy, most = Math.min(hx, hy);
  return (px, py) => {
    const dx = px - cx, dy = py - cy;
    const r = Math.min(most, dx > 0 ? (dy > 0 ? br : tr) : (dy > 0 ? bl : tl));
    const qx = Math.abs(dx) - hx + r, qy = Math.abs(dy) - hy + r;
    return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
  };
}
const neckField = (x0, x1, y, r) => (px, py) => Math.hypot(px - clamp(px, Math.min(x0, x1), Math.max(x0, x1)), py - y) - r;

// A smooth minimum: the union of two fields with the join filleted by k (0: a
// plain union). Cubic, so the fillet's curve runs into both sides evenly.
function blend(a, b, k) {
  if (k <= 0.001) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * h * k / 6;
}

// The outline where field(x, y) = 0, sampled every GRID px across the area
// from (x0, y0) to (x1, y1), as a smoothed path. Points sit on the cell edges,
// interpolated, and are chained into closed loops by the edges they share.
function contour(field, x0, y0, x1, y1) {
  const cols = Math.ceil((x1 - x0) / GRID) + 1;
  const rows = Math.ceil((y1 - y0) / GRID) + 1;
  const values = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) values[j * cols + i] = field(x0 + i * GRID, y0 + j * GRID);
  const at = (i, j) => values[j * cols + i];
  const points = new Map(); // edge key -> [x, y]
  const point = (key, x1, y1, v1, x2, y2, v2) => { // in grid units
    if (!points.has(key)) {
      const t = v1 / (v1 - v2);
      points.set(key, [x0 + (x1 + (x2 - x1) * t) * GRID, y0 + (y1 + (y2 - y1) * t) * GRID]);
    }
    return key;
  };
  const links = new Map(); // edge key -> the edge keys it joins
  const link = (a, b) => {
    (links.get(a) ?? links.set(a, []).get(a)).push(b);
    (links.get(b) ?? links.set(b, []).get(b)).push(a);
  };
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      const mask = (a < 0 ? 8 : 0) | (b < 0 ? 4 : 0) | (c < 0 ? 2 : 0) | (d < 0 ? 1 : 0);
      if (mask === 0 || mask === 15) continue;
      const top = () => point(`h${i},${j}`, i, j, a, i + 1, j, b);
      const right = () => point(`v${i + 1},${j}`, i + 1, j, b, i + 1, j + 1, c);
      const bottom = () => point(`h${i},${j + 1}`, i, j + 1, d, i + 1, j + 1, c);
      const left = () => point(`v${i},${j}`, i, j, a, i, j + 1, d);
      const inside = (a + b + c + d) / 4 < 0;
      switch (mask) {
        case 1: case 14: link(left(), bottom()); break;
        case 2: case 13: link(bottom(), right()); break;
        case 3: case 12: link(left(), right()); break;
        case 4: case 11: link(top(), right()); break;
        case 6: case 9: link(top(), bottom()); break;
        case 7: case 8: link(left(), top()); break;
        case 5: if (inside) { link(left(), top()); link(bottom(), right()); } else { link(left(), bottom()); link(top(), right()); } break;
        case 10: if (inside) { link(left(), bottom()); link(top(), right()); } else { link(left(), top()); link(bottom(), right()); } break;
      }
    }
  }
  // Chain the edges into loops, each drawn through the midpoints of its
  // points with the points as curve handles: smooth, and true to the field.
  const seen = new Set();
  let d = '';
  for (const startKey of links.keys()) {
    if (seen.has(startKey)) continue;
    const loop = [];
    let key = startKey;
    let previous = null;
    while (key && !seen.has(key)) {
      seen.add(key);
      loop.push(points.get(key));
      const next = links.get(key).find((other) => other !== previous && !seen.has(other));
      previous = key;
      key = next;
    }
    if (loop.length < 3) continue;
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const first = mid(loop.at(-1), loop[0]);
    d += `M${first[0].toFixed(2)} ${first[1].toFixed(2)}`;
    for (let k = 0; k < loop.length; k++) {
      const p = loop[k];
      const m = mid(p, loop[(k + 1) % loop.length]);
      d += `Q${p[0].toFixed(2)} ${p[1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)}`;
    }
    d += 'Z';
  }
  return d;
}

function svgLayer(className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}
const pathIn = (parent) => parent.appendChild(document.createElementNS(SVG, 'path'));

// pin and card: { left, top, width, height } relative to the surface's parent
// (the comment box). direction 'in' goes into the pin, 'out' out of it. A 'grow'
// cut short can be carried on from where it was: pass its stop.pinness as from.
// 'split' starts from the box at start; merging before it's done carries on
// from its stop.now.
export function fleshMorph(surface, { pin, card, direction, kind = 'merge', label, parts = [], duration, flip = [false, false], from = direction === 'in' ? 0 : 1, start: startBox = null, now = null, onPinness, onDone }) {
  if (now) card = now.card;
  const [fx, fy] = flip;
  const PIN_RADII = corners(14, flip);
  const CARD_RADII = corners(16, flip);
  const parent = surface.parentElement;
  // The outline: a clip path for the glass, a shadow under it, an edge on it.
  const defs = svgLayer('morph-defs');
  const clip = defs.appendChild(document.createElementNS(SVG, 'clipPath'));
  clip.id = CLIP;
  const clipPath = pathIn(clip);
  // The same layers the resting glass has as box-shadows, so nothing appears
  // or goes when they take over: a soft shadow each for the box and the pin, a
  // dark ring outside the outline, and a light hairline and top highlight in it.
  const shadows = [svgLayer('morph-shadow'), svgLayer('morph-shadow')];
  const [boxShadow, pinShadow] = shadows.map(pathIn);
  const ring = svgLayer('morph-ring');
  const ringPath = pathIn(ring);
  const edge = svgLayer('morph-edge');
  const hairline = pathIn(edge);
  const highlight = pathIn(edge);
  edge.style.clipPath = `url(#${CLIP})`;
  const layers = [...shadows, ring, edge];
  for (const layer of [...shadows, ring]) parent.insertBefore(layer, surface);
  surface.after(edge);
  parent.append(defs);
  surface.toggleAttribute('data-morphing', true);

  const pad = 12;
  const all = [pin, card, startBox].filter(Boolean);
  const box = {
    left: Math.min(...all.map((r) => r.left)) - pad,
    top: Math.min(...all.map((r) => r.top)) - pad,
    right: Math.max(...all.map((r) => r.left + r.width)) + pad,
    bottom: Math.max(...all.map((r) => r.top + r.height)) + pad,
  };
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  for (const el of [surface, ...layers]) Object.assign(el.style, { left: box.left + 'px', top: box.top + 'px', width: width + 'px', height: height + 'px' });
  for (const svg of layers) svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  surface.style.clipPath = `url(#${CLIP})`;
  // The words and buttons are cut to the same outline, so nothing spills out.
  const partPaths = parts.map((part, index) => {
    const partClip = defs.appendChild(document.createElementNS(SVG, 'clipPath'));
    partClip.id = `${CLIP}-${index}`;
    const path = pathIn(partClip);
    part.style.clipPath = `url(#${partClip.id})`;
    return path;
  });
  // Moves the words with the glass they're on; the cut stays with the glass.
  const offsets = parts.map((part) => [box.left - part.offsetLeft, box.top - part.offsetTop]);
  // The box's pointed corner, where the pin is: the words grow from there.
  const corner = [card.left + (fx ? card.width : 0), card.top + (fy ? 0 : card.height)];
  const origins = parts.map((part) => [corner[0] - part.offsetLeft, corner[1] - part.offsetTop]);
  if (kind === 'grow') parts.forEach((part, index) => (part.style.transformOrigin = `${origins[index][0]}px ${origins[index][1]}px`));
  function shift(x, y) {
    parts.forEach((part, index) => {
      part.style.translate = x || y ? `${x}px ${y}px` : '';
      partPaths[index].setAttribute('transform', `translate(${offsets[index][0] - x} ${offsets[index][1] - y})`);
    });
  }
  shift(...(now?.shift ?? [0, 0]));

  const p = { x: pin.left - box.left, y: pin.top - box.top, w: pin.width, h: pin.height };
  const c = { x: card.left - box.left, y: card.top - box.top, w: card.width, h: card.height };
  const leftward = c.x + c.w / 2 < p.x + p.w / 2; // the card's side of the pin

  // d: the outline. The shadows are cast by the plain shapes behind it, each
  // { d, e, alpha }: e is how much of a pin it is (a box's shadow is wider and
  // softer). Everything outside is cut out under the glass, as a box-shadow
  // is, so the glass keeps its colour.
  const around = `M-60 -60H${width + 60}V${height + 60}H-60Z`;
  function show(d, ...casts) {
    d ||= 'M0 0Z';
    for (const path of [clipPath, hairline, ringPath, ...partPaths]) path.setAttribute('d', d);
    highlight.setAttribute('d', around + d); // all but the shape 1px down: its top edge
    const outside = `path(evenodd, "${around}${d}")`;
    ring.style.clipPath = outside;
    [boxShadow, pinShadow].forEach((path, index) => {
      const { d: cast = 'M0 0Z', e = 0, alpha = 0 } = casts[index] ?? {};
      path.setAttribute('d', cast);
      path.setAttribute('transform', `translate(0 ${lerp(8, 4, e)})`);
      path.style.fillOpacity = String(lerp(0.24, 0.22, e) * alpha);
      shadows[index].style.filter = `blur(${lerp(12, 6, e)}px)`;
      shadows[index].style.clipPath = outside;
    });
  }
  const pinShape = roundedRect(p.x, p.y, p.w, p.h, PIN_RADII);

  let pinness = from; // 0: the box, 1: the pin
  function grow(t) {
    // Quick off the mark, soft landing, both ways, from wherever it starts.
    const e = direction === 'out' ? from * (1 - outQuart(1 - t)) : from + (1 - from) * outQuart(t);
    pinness = e;
    onPinness?.(e); // so a done pin's green can go with the shape
    const x = lerp(c.x, p.x, e);
    const w = lerp(c.w, p.w, e);
    const h = lerp(c.h, p.h, e);
    const y = lerp(c.y, p.y, e); // their corners at the point coincide, so it stays there
    const r = lerp(16, 14, e);
    const d = roundedRect(x, y, w, h, corners(r, flip));
    show(d, { d, e, alpha: 1 });
    // The pin's number (or check) stays in the middle of the shape, and softly
    // goes as soon as it opens (and comes back only as it's nearly a pin).
    const mark = smooth(0.7, 0.95, e);
    Object.assign(label.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', fontSize: '12px', opacity: String(mark), scale: String(lerp(0.8, 1, mark)), filter: mark < 1 ? `blur(${(1 - mark) * 3}px)` : '' });
    // The words grow with the glass, from its pointed corner, so its edge never
    // cuts through them, and come into focus as it nears its full size.
    const fit = Math.min(1, w / c.w, h / c.h);
    const words = 1 - smooth(0.03, 0.4, e);
    parts.forEach((part, index) => {
      Object.assign(part.style, { opacity: String(words), scale: fit < 1 ? String(fit) : '', filter: words < 1 ? `blur(${(1 - words) * 4}px)` : '' });
      // A part's cut scales with it, so it's drawn that much bigger to stay the glass's outline.
      const [ox, oy] = origins[index];
      partPaths[index].setAttribute('transform', `translate(${ox} ${oy}) scale(${1 / Math.max(fit, 0.01)}) translate(${offsets[index][0] - ox} ${offsets[index][1] - oy})`);
    });
  }

  // Merging and splitting are worked out one way only, with the card on the
  // pin's right and both standing on the line below, and mirrored if need be.
  const mirror = (r) => ({ x: leftward ? width - r.x - r.w : r.x, y: fy ? height - r.y - r.h : r.y, w: r.w, h: r.h });
  const mirrorCorners = ([tl, tr, br, bl]) => {
    const [a, b, d, e] = leftward ? [tr, tl, bl, br] : [tl, tr, br, bl];
    return fy ? [e, d, b, a] : [a, b, d, e];
  };
  const P = mirror(p);
  const C = mirror(c);
  const Q = mirrorCorners(PIN_RADII);
  const K = now?.radii ?? mirrorCorners(CARD_RADII);
  const pinRight = P.x + P.w;
  const floor = Math.max(P.y + P.h, C.y + C.h);
  const ofPin = boxField(P, Q);
  // The outline of the pin, the body and the neck between them. k: how widely
  // the body joins the pin (no joining on the pin's outer side,
  // which keeps its line).
  function liquid(body, radii, k, neck, neckK) {
    const ofBody = boxField(body, radii);
    const ofNeck = neck > 0.3 ? neckField(P.x + P.w / 2, Math.max(body.x + 12, P.x + P.w / 2), P.y + P.h / 2, neck) : null;
    const field = (x, y) => {
      const inner = smooth(P.x + 5, P.x + 24, x);
      let d = blend(ofPin(x, y), ofBody(x, y), k * inner);
      if (ofNeck) d = blend(d, ofNeck(x, y), neckK * inner);
      return Math.max(d, y - floor);
    };
    const area = mirror({ x: P.x - 5, y: Math.min(P.y, body.y) - 5, w: Math.max(pinRight, body.x + body.w) - P.x + 10, h: floor - Math.min(P.y, body.y) + 10 });
    return contour((x, y) => field(leftward ? width - x : x, fy ? height - y : y), area.x, area.y, area.x + area.w, area.y + area.h);
  }
  const plain = (r, radii) => { const m = mirror(r); return roundedRect(m.x, m.y, m.w, m.h, mirrorCorners(radii)); };
  const placeLabel = () => Object.assign(label.style, { left: p.x + 'px', top: p.y + 'px', width: p.w + 'px', height: p.h + 'px', fontSize: '12px' });

  let state = null; // where a split has got to
  const B = startBox && mirror({ x: startBox.left - box.left, y: startBox.top - box.top, w: startBox.width, h: startBox.height });
  function split(t) {
    // Away at once, then easing to rest.
    const e = (flow(t) + outCubic(t)) / 2;
    const body = { x: lerp(B.x, C.x, e), y: lerp(B.y, C.y, e), w: lerp(B.w, C.w, e), h: lerp(B.h, C.h, e) };
    const apart = Math.max(0, body.x - P.x);
    // The end leaving the pin is drawn round, and settles as it comes free.
    const settled = smooth(0.55, 1, t);
    const radii = [K[0] + 8 * smooth(0, 0.4, t) * (1 - settled), K[1], K[2], lerp(K[3], 15, smooth(0.05, 0.4, t) * (1 - settled))];
    // The join widens as they part (never before, or the box would swell), and
    // the neck thins from the pin's own thickness to nothing.
    const k = Math.min(24, apart * 1.1) * (1 - smooth(0.35, 0.8, t));
    const neck = 12 * (1 - smooth(0.3, 0.72, t)) * smooth(0, 12, apart);
    const neckK = Math.min(14, apart) * (1 - smooth(0.6, 0.85, t));
    const out = smooth(0.1, 0.8, t);
    show(t === 0 ? roundedRect(startBox.left - box.left, startBox.top - box.top, startBox.width, startBox.height, CARD_RADII)
      : t === 1 ? pinShape + roundedRect(c.x, c.y, c.w, c.h, CARD_RADII)
      : liquid(body, radii, k, neck, neckK),
    { d: plain(body, radii), alpha: 1 }, { d: pinShape, e: 1, alpha: out });
    const at = mirror(body);
    // The words go with the end of the glass they start at.
    const moved = [at.x - c.x, at.y - c.y];
    shift(...moved);
    placeLabel();
    label.style.opacity = String(smooth(0.1, 0.5, t)); // once the words are out of its way
    state = { card: { left: at.x + box.left, top: at.y + box.top, width: at.w, height: at.h }, radii, k, neck, neckK, shift: moved, pinShadow: out, number: smooth(0.1, 0.5, t) };
  }

  // t: 0 = the card as it is, 1 = all of it in the pin.
  function merge(t) {
    const held = now ? 1 - smooth(0, 0.35, t) : 0; // what a split under way still has
    // Its near end flows over the pin to the pin's outer side while its far end
    // and its height draw in together, so it stays a full, rounded body.
    const near = lerp(C.x, P.x, smooth(0, 0.62, t) * 0.6 + outQuad(clamp(t / 0.62)) * 0.4);
    const far = lerp(C.x + C.w, pinRight, flow(t));
    const h = lerp(C.h, P.h, flow(clamp(t / 0.95)));
    const foot = lerp(C.y + C.h, P.y + P.h, flow(t));
    const body = { x: near, y: foot - h, w: far - near, h };
    const round = smooth(0.1, 0.7, t);
    const radii = [
      // The shoulder slopes to the pin, then is the pin's own.
      lerp(lerp(K[0], h * 0.62, smooth(0.05, 0.4, t)), h / 2, smooth(0.45, 0.8, t)),
      lerp(K[1], h / 2, round), lerp(K[2], h / 2, round),
      lerp(K[3], 14, smooth(0, 0.2, t)),
    ];
    // The join is widest as they meet, and closes as the body covers the pin.
    const gap = near - pinRight;
    const over = clamp(-gap / P.w);
    const k = Math.max(24 * smooth(0.02, 0.22, t) * (1 - over) ** 0.8, (now?.k ?? 0) * held);
    const neck = Math.max(10 * smooth(0.02, 0.2, t) * clamp(1 + gap / 6), (now?.neck ?? 0) * held);
    const neckK = Math.max(12 * smooth(0, 0.15, t), (now?.neckK ?? 0) * held);
    if (t === 0 && !now) {
      const d = roundedRect(c.x, c.y, c.w, c.h, CARD_RADII);
      show(pinShape + d, { d, alpha: 1 }, { d: pinShape, e: 1, alpha: 1 });
    } else {
      const merged = smooth(0.55, 1, t);
      show(t === 1 ? pinShape : liquid(body, radii, k, neck, neckK),
        { d: plain(body, radii), e: t, alpha: 1 - merged },
        { d: pinShape, e: 1, alpha: now ? lerp(now.pinShadow, 1, smooth(0, 0.5, t)) : 1 });
    }
    // The pin is there throughout, number and all, and the number holds still.
    placeLabel();
    label.style.opacity = String(now ? lerp(now.number, 1, smooth(0, 0.4, t)) : 1);
    const text = 1 - smooth(0, 0.24, t);
    for (const part of parts) Object.assign(part.style, { opacity: String(text), filter: text < 1 ? `blur(${(1 - text) * 4}px)` : '' });
  }

  const draw = { grow, merge, split }[kind];
  const start = performance.now();
  let frame = 0;
  function tick(now) {
    const time = clamp((now - start) / duration);
    draw(direction === 'in' ? time : 1 - time);
    if (time < 1) { frame = requestAnimationFrame(tick); return; }
    frame = 0;
    onDone?.();
  }
  draw(direction === 'in' ? 0 : 1);
  frame = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(frame);
    for (const layer of layers) layer.remove();
    defs.remove();
    surface.removeAttribute('data-morphing');
    for (const key of ['left', 'top', 'width', 'height', 'clipPath']) surface.style[key] = '';
    for (const key of ['left', 'top', 'width', 'height', 'fontSize', 'opacity', 'scale', 'filter']) label.style[key] = '';
    for (const part of parts) for (const key of ['opacity', 'clipPath', 'translate', 'scale', 'filter', 'transformOrigin']) part.style[key] = '';
  };
  Object.defineProperties(stop, { pinness: { get: () => pinness }, now: { get: () => state } });
  return stop;
}
