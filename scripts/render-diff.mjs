// How far the mirror's drawing of a frame is from Paper's own screenshot of it,
// for npm run check:render. Images are RGBA pixels, { width, height, data }, as
// a canvas gives them: this runs in the browser that decodes them, and in the
// tests. Nothing here reads files or Paper.
//
// Paper's screenshot is a JPEG, and its edges are smoothed a little differently
// from Chrome's, so two pixels count as different only when they differ in
// colour (COLOR), after both images are softened by a pixel (BLUR), and neither
// has a pixel that looks like it within a pixel's shift (SHIFT). Changes too
// faint for that, like a soft shadow that's gone, are looked for in brightness
// only, with both images blurred much more (WIDE), a smaller difference (FAINT)
// and the same leeway for a shift, but only where the picture is smooth (less
// detail around than BUSY): around text, a blur that wide changes with every
// glyph's edges.
//
// Text placed a fraction of a pixel over still changes the shades along every
// glyph's edge, as much as another font does. So in each square of TILE px
// that has changed pixels, ours is also tried moved by up to a pixel, a quarter
// of one at a time, and the square is judged again, without SHIFT's leeway,
// where ours fits it best. A square that's mostly changed (MOST) is drift
// whatever the move. What's left is drift: another font, other spacing, a
// missing shadow, a layer out of place.
//
// Two scores come out, in % of pixels: `changed` over the whole frame, and
// `spot`, the worst square of SPOT px, so that one small thing gone wrong, like
// a missing icon or a wrong letter, isn't lost in a big frame. Sizes are in px
// at 1x.
//
// The numbers come from the mirror against itself: made-up frames drawn in
// Chrome, with Paper's screenshot stood in for by a JPEG (quality 0.8 and 0.5)
// of the same frame, or of a drifted one. They need checking against a real
// Paper screenshot (docs/development.md). The frames: a 390 × 640 and a 390 × 844
// phone screen, light and dark, and a 1440 × 2400 dashboard. At 2x, frames that
// match, or whose text was drawn a little differently (everything 0.25 px over,
// or each text layer a different 0.05 to 0.3 px over), scored at most 0.14%
// changed and a 4.8% spot. Arial for Helvetica scored a 14 to 18% spot, text
// #333 or #64748B made black 17 to 19%, one wrong letter 22.5%, an added one
// 15%, a lost underline 14.2%, a card at 90% opacity 11 to 12%, a button gone
// from 8 to 24 px corners 22%, and 0.01em letter-spacing on short labels 18.7%.
// Type 1 px larger, 1 px more padding, a shadow or an icon gone scored 31% or
// more. #333 made #555 sits right on the 10 line (9.7 to 10.1%), so it's caught
// or not with the frame and the JPEG. Under 10, so not caught: a lost "…"
// (8.3%), corners of 8 for 12 on a white card on a light grey (0.2%). Text 0.5 px over,
// which Chrome draws a whole pixel lower, fails (23%): it is 1 px off.
//
// At 1x, text drawn a little differently scored up to a 9.6% spot, and Arial for
// Helvetica only 3 to 6% on a phone screen, so a frame at 1x has a spot limit of
// 15 and misses a swapped font. Frames are compared at 2x unless the list says 1.

export const COLOR = 0.07; // 0 (the same) to 1 (black against white)
const BLUR = 1;
const SHIFT = 1;
const WIDE = 4;
const FAINT = 0.02;
const BUSY = 10; // levels of brightness, of 255
const SPOT = 24;
const TILE = 12;
const MOST = 0.8; // of a square's pixels

// What a frame may drift before the check fails. `size` is in px, the others in
// % of pixels. A frame in the list can have its own. At 1x, `spot` is 15.
export const TOLERANCE = { changed: 1, spot: 10, size: 1 };
export const toleranceAt = (scale) => (scale === 1 ? { ...TOLERANCE, spot: 15 } : { ...TOLERANCE });

// Each pixel as Y, I and Q (brightness and colour, as the eye weighs them),
// over a white page, on a W × H canvas. NaN where the image doesn't reach.
function planes({ width, height, data }, W, H) {
  const out = [new Float32Array(W * H).fill(NaN), new Float32Array(W * H).fill(NaN), new Float32Array(W * H).fill(NaN)];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const a = data[at + 3] / 255;
      const [r, g, b] = [data[at], data[at + 1], data[at + 2]].map((value) => 255 + (value - 255) * a);
      const to = y * W + x;
      out[0][to] = r * 0.29889531 + g * 0.58662247 + b * 0.11448223;
      out[1][to] = r * 0.59597799 - g * 0.2741761 - b * 0.32180189;
      out[2][to] = r * 0.21147017 - g * 0.52261711 + b * 0.31114694;
    }
  }
  return out;
}

// The average of each pixel and its neighbours, `radius` px around, where
// there are some: across, then down, keeping a running sum.
function soften(plane, W, H, radius) {
  const across = new Float32Array(W * H);
  const out = new Float32Array(W * H);
  const pass = (from, to, along, step, lines, lineStep) => {
    for (let line = 0; line < lines; line++) {
      const start = line * lineStep;
      let sum = 0;
      let n = 0;
      const add = (i, sign) => {
        const value = from[start + i * step];
        if (!Number.isNaN(value)) { sum += sign * value; n += sign; }
      };
      for (let i = 0; i < Math.min(radius, along); i++) add(i, 1);
      for (let i = 0; i < along; i++) {
        if (i + radius < along) add(i + radius, 1);
        if (i - radius - 1 >= 0) add(i - radius - 1, -1);
        const at = start + i * step;
        to[at] = Number.isNaN(from[at]) ? NaN : sum / n;
      }
    }
  };
  pass(plane, across, W, 1, H, W);
  pass(across, out, H, W, W, 1);
  return out;
}

// From 0 (the same) to about 1 (black against white).
const distance = (a, i, b, j) => {
  const y = a[0][i] - b[0][j];
  const ii = a[1][i] - b[1][j];
  const q = a[2][i] - b[2][j];
  return Math.sqrt((0.5053 * y * y + 0.299 * ii * ii + 0.1957 * q * q) / 35215);
};

// The same, in brightness only.
const brightness = (a, i, b, j) => Math.abs(a[0][i] - b[0][j]) * Math.sqrt(0.5053 / 35215);

// Whether pixel `at` of `a` looks like a pixel of `b` within `shift` px of it.
function found(a, b, at, W, H, shift, color, measure = distance) {
  const x = at % W;
  const y = (at - x) / W;
  for (let dy = -shift; dy <= shift; dy++) {
    for (let dx = -shift; dx <= shift; dx++) {
      const [nx, ny] = [x + dx, y + dy];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const near = ny * W + nx;
      if (!Number.isNaN(b[0][near]) && measure(a, at, b, near) <= color) return true;
    }
  }
  return false;
}

// Paper's screenshot against ours, at `scale` px per design px. A pixel only
// one of them has (they aren't the same size) is a changed one.
export function compare(paper, ours, { scale = 1, color = COLOR } = {}) {
  const W = Math.max(paper.width, ours.width);
  const H = Math.max(paper.height, ours.height);
  const both = [paper, ours].map((image) => planes(image, W, H));
  const [a, b] = both.map((image) => image.map((plane) => soften(plane, W, H, BLUR)));
  const wide = Math.round(WIDE * scale);
  const [wideA, wideB] = both.map(([y]) => [soften(y, W, H, wide)]);
  const [busyA, busyB] = [[a, wideA], [b, wideB]].map(([fine, blurred]) => soften(fine[0].map((value, i) => Math.abs(value - blurred[0][i])), W, H, wide));
  const faint = (at) => Math.max(busyA[at], busyB[at]) > BUSY || brightness(wideA, at, wideB, at) <= FAINT
    || (found(wideA, wideB, at, W, H, SHIFT, FAINT, brightness) && found(wideB, wideA, at, W, H, SHIFT, FAINT, brightness));
  // Whether a pixel shows no faint change: 0 not known yet, 1 none, 2 some.
  const calm = new Uint8Array(W * H);
  const mask = new Uint8Array(W * H);
  let changed = 0;
  for (let at = 0; at < W * H; at++) {
    const absent = Number.isNaN(a[0][at]) || Number.isNaN(b[0][at]);
    const same = !absent && (distance(a, at, b, at) <= color || (found(a, b, at, W, H, SHIFT, color) && found(b, a, at, W, H, SHIFT, color)));
    if (same) {
      calm[at] = faint(at) ? 1 : 2;
      if (calm[at] === 1) continue;
    }
    mask[at] = 1;
    changed++;
  }
  const quiet = (at) => (calm[at] || (calm[at] = faint(at) ? 1 : 2)) === 1;
  changed -= fit(a, b, mask, quiet, W, H, Math.round(TILE * scale), color);
  return { width: W, height: H, changed: 100 * changed / (W * H || 1), ...worstSpot(mask, W, H, Math.round(SPOT * scale)), mask };
}

// The moves tried, a quarter of a pixel apart, the smallest first.
const MOVES = [];
for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dx || dy) MOVES.push([dx / 4, dy / 4]);
MOVES.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));

// A plane's value between pixels, from the four around it. NaN outside.
function sample(plane, x, y, W, H) {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const [fx, fy] = [x - left, y - top];
  const [right, below] = [fx ? left + 1 : left, fy ? top + 1 : top];
  if (left < 0 || top < 0 || right >= W || below >= H) return NaN;
  return (1 - fy) * ((1 - fx) * plane[top * W + left] + fx * plane[top * W + right])
    + fy * ((1 - fx) * plane[below * W + left] + fx * plane[below * W + right]);
}

// Judges each square of `side` px with changed pixels again, against ours
// moved by under a pixel, where that leaves the fewest changed (see the top).
// Gives back how many fewer pixels are changed.
function fit(a, b, mask, quiet, W, H, side, color) {
  const differs = (at, [dx, dy]) => {
    const x = at % W;
    const y = (at - x) / W;
    const [by, bi, bq] = b.map((plane) => sample(plane, x + dx, y + dy, W, H));
    if (Number.isNaN(by) || Number.isNaN(a[0][at])) return true;
    const [dY, dI, dQ] = [a[0][at] - by, a[1][at] - bi, a[2][at] - bq];
    return !(Math.sqrt((0.5053 * dY * dY + 0.299 * dI * dI + 0.1957 * dQ * dQ) / 35215) <= color && quiet(at));
  };
  let cleared = 0;
  for (let top = 0; top < H; top += side) {
    for (let left = 0; left < W; left += side) {
      const square = [];
      let changed = 0;
      for (let y = top; y < Math.min(H, top + side); y++) {
        for (let x = left; x < Math.min(W, left + side); x++) {
          square.push(y * W + x);
          changed += mask[y * W + x];
        }
      }
      if (!changed || changed > MOST * square.length) continue;
      let best = changed;
      let move = null;
      for (const tried of MOVES) {
        let still = 0;
        for (const at of square) if (differs(at, tried) && ++still >= best) break;
        if (still < best) {
          [best, move] = [still, tried];
          if (!best) break;
        }
      }
      if (!move) continue;
      for (const at of square) mask[at] = differs(at, move) ? 1 : 0;
      cleared += changed - best;
    }
  }
  return cleared;
}

// The square of `side` px with the most changed pixels, from a table of sums,
// moved a quarter of its side at a time. A frame smaller than that is one spot.
function worstSpot(mask, W, H, side) {
  const [w, h] = [Math.min(side, W), Math.min(side, H)];
  const sums = new Uint32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let line = 0;
    for (let x = 0; x < W; x++) {
      line += mask[y * W + x];
      sums[(y + 1) * (W + 1) + x + 1] = sums[y * (W + 1) + x + 1] + line;
    }
  }
  const step = Math.max(1, Math.floor(side / 4));
  const starts = (size, length) => {
    const list = [];
    for (let at = 0; at + size < length; at += step) list.push(at);
    list.push(length - size);
    return list;
  };
  let worst = { spot: 0, at: null };
  for (const y of starts(h, H)) {
    for (const x of starts(w, W)) {
      const count = sums[(y + h) * (W + 1) + x + w] - sums[y * (W + 1) + x + w] - sums[(y + h) * (W + 1) + x] + sums[y * (W + 1) + x];
      const share = 100 * count / (w * h || 1);
      if (share > worst.spot) worst = { spot: share, at: { x, y, width: w, height: h } };
    }
  }
  return worst;
}

// Whether a frame passes: { pass, reasons }. `size` is the frame's size in
// Paper and ours, in design px: { paper: [w, h], ours: [w, h] }.
export function judge({ changed, spot }, size, tolerance = TOLERANCE) {
  const allowed = { ...TOLERANCE, ...tolerance };
  const reasons = [];
  const round = (value) => Math.round(value * 100) / 100;
  if (size) {
    const off = Math.max(...size.paper.map((value, i) => Math.abs(value - size.ours[i])));
    if (off > allowed.size) reasons.push(`Its size is ${size.ours.map(Math.round).join(' × ')}, and ${size.paper.map(Math.round).join(' × ')} in Paper`);
  }
  if (changed > allowed.changed) reasons.push(`${round(changed)}% of it differs (${allowed.changed}% allowed)`);
  if (spot > allowed.spot) reasons.push(`${round(spot)}% of one spot differs (${allowed.spot}% allowed)`);
  return { pass: !reasons.length, reasons };
}

// Paper's screenshot, faded, with what differs in red.
export function diffImage(paper, { width, height, mask }) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = y * width + x;
      const from = (y * paper.width + x) * 4;
      const inside = x < paper.width && y < paper.height;
      const grey = inside ? (paper.data[from] * 0.3 + paper.data[from + 1] * 0.59 + paper.data[from + 2] * 0.11) : 255;
      const faded = 255 - (255 - grey) * 0.25;
      data.set(mask[at] ? [230, 40, 40, 255] : [faded, faded, faded, 255], at * 4);
    }
  }
  return { width, height, data };
}

// Ours over Paper's, each at half strength: what's in the same place looks
// sharp, and what moved looks doubled.
export function overlayImage(paper, ours) {
  const width = Math.max(paper.width, ours.width);
  const height = Math.max(paper.height, ours.height);
  const data = new Uint8ClampedArray(width * height * 4);
  const pixel = (image, x, y) => {
    if (x >= image.width || y >= image.height) return [255, 255, 255];
    const at = (y * image.width + x) * 4;
    const a = image.data[at + 3] / 255;
    return [0, 1, 2].map((c) => 255 + (image.data[at + c] - 255) * a);
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [p, o] = [pixel(paper, x, y), pixel(ours, x, y)];
      data.set([(p[0] + o[0]) / 2, (p[1] + o[1]) / 2, (p[2] + o[2]) / 2, 255], (y * width + x) * 4);
    }
  }
  return { width, height, data };
}
