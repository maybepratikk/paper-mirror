// npm run check:render: before a release, draws a list of real frames the way
// the mirror does, and compares each with Paper's own screenshot of it. It fails
// when one has drifted (fonts, spacing, effects) more than its tolerance.
//
// The list is render-check.json, which stays out of git (render-check.example.json
// shows how it's written). The pictures and a report go to render-check/, also
// out of git. --config and --out name others, and --max-calls caps the counted
// calls a run may make.
//
// It only reads Paper: 2 counted calls a frame (get_jsx and get_screenshot; only
// get_jsx for a frame the mirror can't draw), plus 1 for each layer the mirror
// shows as Paper's picture, up to 4 a frame, as it does on screen. It changes
// nothing, not even what's selected, and keeps nothing.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAssets } from '../bridge/assets.mjs';
import { createFontIndex } from '../bridge/fonts.mjs';
import { ClosedError, LimitError, MAX_LAYER_SHOTS, PaperClient, PaperError, PaperTimeout } from '../bridge/paper.mjs';
import { PREVIEW_HOSTS, RUNTIME_TAG, renderFrameDetailed, scriptHash } from '../bridge/render.mjs';
import { ChromeError, findChrome, openChrome } from './chrome.mjs';
import { judge, toleranceAt } from './render-diff.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const OPEN_PAPER = 'Open Paper Desktop, with the file the list is for, and run it again.';

// ---------- The list ----------

// The frames to check, from the text of the list: { file, frames: [{ frame,
// page, scale, tolerance }] }. Says what's wrong with it otherwise.
export function readConfig(text) {
  let config;
  try { config = JSON.parse(text); } catch (error) { throw new Error(`It isn’t JSON: ${error.message}`); }
  if (!config || !Array.isArray(config.frames) || !config.frames.length) throw new Error('It needs "frames": the frames to check, by their name or id in Paper.');
  if (config.file !== undefined && typeof config.file !== 'string') throw new Error('"file" is the id of a Paper file.');
  const shared = tolerances(config.tolerance, 'tolerance');
  const scale = scaleOf(config.scale ?? 2, 'scale');
  return {
    file: config.file || null,
    frames: config.frames.map((entry, i) => {
      const item = typeof entry === 'string' ? { frame: entry } : entry;
      const where = `frames[${i}]`;
      if (!item || typeof item.frame !== 'string' || !item.frame.trim()) throw new Error(`${where} needs "frame": its name or id in Paper.`);
      if (item.page !== undefined && typeof item.page !== 'string') throw new Error(`${where}.page is the id of a page in Paper.`);
      const at = scaleOf(item.scale ?? scale, `${where}.scale`);
      return {
        frame: item.frame.trim(),
        page: item.page || null,
        scale: at,
        tolerance: { ...toleranceAt(at), ...shared, ...tolerances(item.tolerance, `${where}.tolerance`) },
      };
    }),
  };
}

function tolerances(value = {}, where) {
  const names = Object.keys(toleranceAt(2));
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`"${where}" is an object, like ${JSON.stringify(toleranceAt(2))}.`);
  for (const [key, amount] of Object.entries(value)) {
    if (!names.includes(key)) throw new Error(`${where}.${key} isn’t a tolerance. They are ${names.join(', ')}.`);
    if (typeof amount !== 'number' || !(amount >= 0 && amount <= 100)) throw new Error(`${where}.${key} is a number from 0 to 100.`);
  }
  return value;
}

function scaleOf(value, where) {
  if (value !== 1 && value !== 2) throw new Error(`${where} is 1 or 2.`);
  return value;
}

// The command line: { config, out, maxCalls }. Says what's wrong with it otherwise.
export function readArguments(argv) {
  const found = { config: join(root, 'render-check.json'), out: join(root, 'render-check'), maxCalls: Infinity };
  for (let at = 0; at < argv.length; at++) {
    const name = argv[at];
    const key = { '--config': 'config', '--out': 'out', '--max-calls': 'maxCalls' }[name];
    if (!key) throw new Error(`${name} isn’t an option. They are --config <file>, --out <folder> and --max-calls <number>.`);
    const value = argv[++at];
    if (value === undefined || value.startsWith('--')) throw new Error(`${name} needs a ${key === 'maxCalls' ? 'number' : key === 'out' ? 'folder' : 'file'} after it.`);
    if (key === 'maxCalls') {
      if (!/^\d+$/.test(value) || Number(value) < 2) throw new Error('--max-calls is a whole number, 2 or more: each frame takes 2.');
      found.maxCalls = Number(value);
    } else {
      found[key] = resolve(value);
    }
  }
  return found;
}

// ---------- Pictures ----------

// The size of a JPEG or PNG, from its header, or null.
export function imageSize(bytes) {
  if (bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47) return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  for (let at = 2; at + 9 < bytes.length;) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    if (marker === 0xff) { at++; continue; }
    const length = bytes.readUInt16BE(at + 2);
    // Start of frame: any SOFn but DHT (C4), JPG (C8) and DAC (CC).
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) };
    at += 2 + length;
  }
  return null;
}

// A frame's folder name: its name in plain letters ("Ünïcödé" is "unicode").
export const slug = (name) => name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'frame';

// ---------- The report's folder ----------

// What the check writes in the report's folder, and the file that says which of
// it is there. Nothing else in the folder is ever touched.
const MARK = '.render-check';
const OURS = /^(\d+-[a-z0-9-]+|index\.html)$/;
// What Finder leaves in a folder you only opened: the folder still counts as empty.
const FINDER = '.DS_Store';

// Gets the report's folder ready, before anything is asked of Paper: makes it,
// or checks that the check made it. Gives back what an earlier run left there.
export async function prepareOut(out) {
  let entries;
  try {
    entries = await readdir(out);
  } catch (error) {
    if (error.code === 'ENOTDIR') throw new Error(`${out} is a file. --out names a folder for the report.`);
    if (error.code !== 'ENOENT') throw new Error(`Can’t use ${out} for the report: ${error.message}`);
    entries = [];
  }
  let left = [];
  if (entries.includes(MARK)) {
    try { left = JSON.parse(await readFile(join(out, MARK), 'utf8')).entries; } catch { left = []; }
    left = Array.isArray(left) ? left.filter((name) => typeof name === 'string' && OURS.test(name)) : [];
  } else if (entries.some((name) => name !== FINDER)) {
    throw new Error(`${out} has other things in it, so the report won’t go there. Name an empty or new folder with --out.`);
  }
  // The report itself goes there at the end: found now, before Paper is asked.
  if ((await lstat(join(out, 'index.html')).catch(() => null))?.isDirectory()) {
    throw new Error(`${out} has a folder called index.html, where the report goes. Take it away, or name another folder with --out.`);
  }
  try {
    await mkdir(out, { recursive: true });
    await writeMark(out, left);
  } catch (error) {
    throw new Error(`Can’t write the report to ${out}: ${error.message}`);
  }
  return left;
}

const writeMark = (out, entries) => put(join(out, MARK), `${JSON.stringify({ madeBy: 'npm run check:render', entries }, null, 2)}\n`);

// Writes one of the report's files, or makes one of its folders, never through
// a link: a link or file at that name goes first, so nothing outside is written.
async function put(path, data) {
  await rm(path, { force: true });
  await writeFile(path, data, { flag: 'wx' });
}
async function folder(path) {
  const found = await lstat(path).catch(() => null);
  if (found?.isDirectory()) return;
  if (found) await rm(path, { force: true });
  await mkdir(path);
}

// ---------- The check ----------

// Waits for the frame to be drawn in the page, and says where it is, and which
// layers are Paper's pictures (with their share of the frame) or would be, but
// had none: Paper gives 4 a frame.
const drawn = async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
  await new Promise((done) => setTimeout(done, document.querySelector('[data-mirror-shader]') ? 1500 : 300));
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const frame = document.querySelector('.frame-layout:not(.nested),[data-mirror-screenshot]') ?? document.body;
  const { x, y, width, height } = frame.getBoundingClientRect();
  const layers = [...document.querySelectorAll('[data-mirror-shot]')];
  const pictured = layers.filter((layer) => layer.matches('img') || layer.querySelector(':scope > img'));
  let area = 0;
  for (const layer of pictured) {
    const box = layer.getBoundingClientRect();
    area += Math.max(0, Math.min(box.right, x + width) - Math.max(box.left, x)) * Math.max(0, Math.min(box.bottom, y + height) - Math.max(box.top, y));
  }
  return { x: x + scrollX, y: y + scrollY, width, height, pictures: { count: pictured.length, share: Math.min(100, 100 * area / (width * height || 1)), without: layers.length - pictured.length } };
};

// Compares the two pictures of frame n in the page, and gives back the scores
// and the diff and overlay pictures, as PNG data.
const compared = async (n, scale) => {
  const { compare, diffImage, overlayImage } = await import('/render-diff.mjs');
  const pixels = (src) => new Promise((done, failed) => {
    const image = new Image();
    image.onload = () => {
      const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      done(context.getImageData(0, 0, canvas.width, canvas.height));
    };
    image.onerror = () => failed(new Error(`Couldn’t read ${src}`));
    image.src = src;
  });
  const png = async ({ width, height, data }) => {
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext('2d').putImageData(new ImageData(data, width, height), 0, 0);
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    return new Promise((done) => { const reader = new FileReader(); reader.onload = () => done(reader.result.split(',')[1]); reader.readAsDataURL(blob); });
  };
  const [paper, ours] = await Promise.all([pixels(`/shot/${n}/paper`), pixels(`/shot/${n}/ours`)]);
  const result = compare(paper, ours, { scale });
  return { changed: result.changed, spot: result.spot, at: result.at, diff: await png(diffImage(paper, result)), overlay: await png(overlayImage(paper, ours)) };
};

// The shaders' script npm run build makes, or null.
const builtRuntime = async () => (await loadAssets()).get('/shader-runtime.js')?.bytes.toString('utf8') ?? null;
const UNBUILT = 'This frame has a Paper shader, and the shaders’ script isn’t built: run npm run build first.';
const SHADER = /\sdata-mirror-shader="/;

// What stops the run: the frames after it aren't checked.
class Stop extends Error {}
// --max-calls would be passed.
class OverBudget extends LimitError {}

// Whether Paper stopped answering: anything but an answer from Paper, like the
// relay quitting, or a request it didn't answer in time.
const silent = (error) => !(error instanceof PaperError || error instanceof LimitError || error instanceof ClosedError || error instanceof Stop);
// What Paper's silence was: a call it didn't answer in time, or no relay.
const unheard = (error) => (error instanceof PaperTimeout ? `no answer in ${error.seconds} s` : error.message);

// Checks each frame of the list, and writes the report to `out` (made ready
// with prepareOut, which gave `left`). Never throws: what stopped the run is in
// `stopped`. `paperFactory` stands in for Paper in tests, and `runtime` for the
// shaders' script that npm run build makes.
export async function runCheck({ config, out = null, left = [], maxCalls = Infinity, signal = null, paperFactory = null, chromePath = findChrome(), runtime: built, log = () => {} }) {
  const runtime = built !== undefined ? built : await builtRuntime();
  const fontIndex = createFontIndex();
  const faces = new Map(); // id -> installed font
  const pages = new Map(); // n -> the frame's page, as the mirror draws it
  const shots = new Map(); // `${n}/paper` or `${n}/ours` -> { type, bytes }
  // Only for the Chrome below, on this computer: every page it loads is from here.
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    const [, kind, n, which] = path.split('/');
    const send = (type, body) => res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body);
    if (kind === 'frame' && pages.has(n)) return send('text/html; charset=utf-8', pages.get(n));
    if (kind === 'shot' && shots.has(`${n}/${which}`)) { const { type, bytes } = shots.get(`${n}/${which}`); return send(type, bytes); }
    if (kind === 'fonts' && faces.has(n)) {
      res.writeHead(200, { 'Content-Type': faces.get(n).format === 'opentype' ? 'font/otf' : 'font/ttf' });
      return void createReadStream(faces.get(n).path).on('error', () => res.destroy()).pipe(res);
    }
    if (path === '/render-diff.mjs') return send('text/javascript; charset=utf-8', await readFile(new URL('./render-diff.mjs', import.meta.url)));
    if (path === '/compare') return send('text/html; charset=utf-8', '<!doctype html><title>Compare</title>');
    res.writeHead(404).end();
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  // Installed fonts, as the helper serves them to a preview.
  const fonts = {
    prepare: () => fontIndex.prepare(),
    lookup: (family) => fontIndex.lookup(family),
    origin,
    url(face) {
      const id = createHash('sha256').update(face.path).digest('base64url').slice(0, 16);
      faces.set(id, face);
      return `${origin}/fonts/${id}`;
    },
  };
  const calls = {};
  const unanswered = {}; // counted calls Paper didn't answer: it may have counted them
  const used = () => Object.values(calls).reduce((sum, count) => sum + count, 0);
  const options = { onCall: (name) => { calls[name] = (calls[name] ?? 0) + 1; }, runtimeHash: runtime && scriptHash(runtime), fonts };
  const paper = paperFactory ? paperFactory(() => true, options) : new PaperClient(() => true, options);
  // Every picture, of a frame or of a layer, goes through here: none past
  // --max-calls, and one Paper doesn't answer is noted, as Paper may count it.
  let hung = null;
  let reserve = 0; // calls the frame still needs after this picture
  const screenshot = paper.screenshot.bind(paper);
  paper.screenshot = async (...args) => {
    if (used() + 1 + reserve > maxCalls) throw new OverBudget(`It stopped at --max-calls ${maxCalls}.`);
    try {
      return await screenshot(...args);
    } catch (error) {
      if (silent(error)) {
        unanswered.get_screenshot = (unanswered.get_screenshot ?? 0) + 1;
        hung ??= error;
      }
      throw error;
    }
  };
  // Before a frame's layer pictures, its own need is known: it stops there
  // when they and its screenshot would go over --max-calls, or when it has a
  // shader and the shaders' script isn't built, so only its get_jsx is spent.
  // A frame the mirror can't draw isn't drawn: Paper's picture of it would
  // only be spent.
  const draw = paper.draw.bind(paper);
  let outside = new Set(); // the hosts of pictures the frame has that the mirror leaves out
  paper.draw = async (text, frame) => {
    await fonts.prepare().catch(() => {});
    let html;
    let missing;
    let leftOut;
    try {
      ({ html, missing, leftOut } = renderFrameDetailed(text, { width: frame.width, height: frame.height }, frame.tokens ?? [], { runtimeHash: options.runtimeHash, shots: new Map(), localFonts: fonts }));
    } catch {
      return { html: null, code: null, fallback: 'frame' };
    }
    for (const host of leftOut) outside.add(host);
    if (!runtime && SHADER.test(html)) throw new Stop(UNBUILT);
    const pictures = Math.min(missing.length, MAX_LAYER_SHOTS);
    if (used() + pictures + 1 > maxCalls) {
      throw new OverBudget(`It stopped at --max-calls ${maxCalls}: “${frame.name}” takes ${pictures + 2}, with ${pictures} layer${pictures === 1 ? '' : 's'} shown as Paper’s pictures.`);
    }
    return draw(text, frame);
  };
  let chrome = null;
  const results = [];
  const infos = new Map(); // page -> Paper's basic info (free)
  let stopped = null;
  let lost = false; // it stopped because Paper's relay went
  let note = null;
  const stop = () => { void chrome?.close().catch(() => {}); void paper.close().catch(() => {}); };
  signal?.addEventListener('abort', stop, { once: true });
  // Stopped from outside: by Ctrl-C and the like, or by an error nothing
  // caught, a bug in the check, which main passes on as { crash }.
  const halted = () => {
    const crash = signal.reason?.crash;
    return crash ? `It stopped on an error in the check: ${crash.message ?? crash}` : 'Stopped.';
  };
  // Why an error stops the run, or null when it's only about its frame.
  const stops = (error) => {
    if (signal?.aborted) return halted();
    if (error instanceof Stop || error instanceof OverBudget) return error.message;
    if (error instanceof LimitError) return `${error.message}. Paper’s counted calls are used up until it resets them, also for the live mirror.`;
    if (error instanceof ClosedError) return `${error.message}. ${OPEN_PAPER}`;
    if (error instanceof ChromeError) return `${error.message}, so the rest weren’t checked.`;
    if (error.paper && silent(error)) return `Paper stopped answering (${unheard(error)}). ${OPEN_PAPER}`;
    return null;
  };
  // Paper's relay went (it quit, or doesn't answer).
  const gone = (error) => error instanceof ClosedError || (error.paper && silent(error));
  const lostPaper = (message) => Object.assign(new Stop(message), { lost: true });
  try {
    try {
      chrome = await openChrome(chromePath, { hosts: PREVIEW_HOSTS });
    } catch (error) {
      throw new Stop(error.message);
    }
    if (signal?.aborted) throw new Stop(halted());
    try {
      await paper.connect();
    } catch (error) {
      throw signal?.aborted ? new Stop(halted()) : lostPaper(`Paper isn’t answering (${unheard(error)}). ${OPEN_PAPER}`);
    }
    for (const [i, item] of config.frames.entries()) {
      if (signal?.aborted) throw new Stop(halted());
      // Paper didn't answer when the last frame was let go.
      if (hung) throw lostPaper(`Paper stopped answering (${unheard(hung)}). ${OPEN_PAPER}`);
      if (used() + 2 > maxCalls) throw new Stop(`It stopped at --max-calls ${maxCalls}: a frame takes 2.`);
      const n = String(i + 1).padStart(2, '0');
      const result = { n, frame: item.frame, name: item.frame, tolerance: item.tolerance, scale: item.scale };
      results.push(result);
      try {
        await checkFrame(item, result);
      } catch (error) {
        const why = stops(error);
        Object.assign(result, { pass: false, reasons: [why ? 'Not checked.' : error.message] });
        if (why) throw Object.assign(new Stop(why), { lost: !signal?.aborted && gone(error) });
      } finally {
        log(result);
      }
    }
  } catch (error) {
    stopped = error instanceof Stop ? error.message : `It stopped: ${error.detail ?? error.message}`;
    lost = Boolean(error.lost);
  } finally {
    // Paper didn't answer as the last frame was let go: nothing came after it
    // to stop, but it may still show the mirror at work there.
    if (hung && !stopped) note = `Paper didn’t answer when the last frame was let go (${unheard(hung)}): the mirror’s marks may stay on it until Paper drops them.`;
    signal?.removeEventListener('abort', stop);
    server.close();
    try { await chrome?.close(); } finally { await paper.close(); }
  }
  // Ctrl-C, Ctrl-\ or closing the terminal reach the whole job, Paper's relay
  // too, which can quit before the check hears it: then it was stopped, and
  // it wasn't Paper's doing.
  if (lost && signal && !signal.aborted) {
    await new Promise((done) => {
      const timer = setTimeout(done, 250);
      signal.addEventListener('abort', () => { clearTimeout(timer); done(); }, { once: true });
    });
  }
  if (lost && signal?.aborted) stopped = halted();

  async function checkFrame(item, result) {
    // What Paper does is marked, to tell its errors from Chrome's.
    const asked = async (tool, run) => {
      try {
        return await run();
      } catch (error) {
        if (silent(error)) {
          if (tool) unanswered[tool] = (unanswered[tool] ?? 0) + 1;
          hung ??= error;
        }
        throw Object.assign(error, { paper: true });
      }
    };
    if (!infos.has(item.page)) infos.set(item.page, await asked(null, () => paper.basicInfo(item.page ?? undefined)));
    const info = infos.get(item.page);
    result.fileId = info.fileId;
    if (config.file && info.fileId !== config.file) throw new Stop(`Another file is open in Paper, not ${config.file}: open the one in the list, and run it again.`);
    const found = info.artboards.filter(({ id, name }) => id === item.frame || name === item.frame);
    if (!found.length) throw new Error(`There’s no frame “${item.frame}” on ${item.page ? 'that page' : 'the page you’re viewing'} in Paper.`);
    if (found.length > 1) throw new Error(`More than one frame is called “${item.frame}”: rename one in Paper.`);
    const [frame] = found;
    result.name = frame.name;
    result.folder = `${result.n}-${slug(frame.name)}`;
    let picture;
    let html;
    try {
      let fallback;
      reserve = 1;
      outside = new Set();
      try {
        ({ html, fallback } = await asked('get_jsx', () => paper.render({ ...frame, fileId: info.fileId, nodeId: frame.id, tokens: info.tokens })));
      } finally {
        reserve = 0;
      }
      result.leftOut = [...outside].sort();
      // A layer's picture Paper didn't answer: the frame is drawn without it.
      if (hung) throw Object.assign(hung, { paper: true });
      if (fallback) throw new Error('The mirror can’t draw this frame (on screen it shows Paper’s picture of it), so it isn’t compared.');
      // Without the script, the mirror leaves its shader layers blank.
      if (!runtime && SHADER.test(html)) throw new Stop(UNBUILT);
      picture = await asked(null, () => paper.screenshot(info.fileId, frame.id, item.scale));
    } finally {
      // Takes the mirror's dots off the frame, unless Paper stopped answering.
      // When it doesn't answer that either, the next frame isn't started.
      if (!hung) {
        await paper.release(info.fileId, frame.id).catch((error) => {
          if (silent(error)) hung = error;
        });
      }
    }
    const paperShot = Buffer.from(picture.data, 'base64');
    const size = imageSize(paperShot);
    if (!size) throw new Error('Paper’s screenshot isn’t a picture this can read.');
    const at = (scale) => Math.abs(size.width - frame.width * scale) <= 1 && Math.abs(size.height - frame.height * scale) <= 1;
    if (!at(item.scale)) {
      const other = item.scale === 2 ? 1 : 2;
      throw new Error(at(other)
        ? `Paper’s screenshot is at ${other}x, not ${item.scale}x. To compare this frame at ${other}x, give it "scale": ${other} in the list.`
        : `Paper’s screenshot is ${size.width} × ${size.height} px, which isn’t this frame (${frame.width} × ${frame.height}) at ${item.scale}x, so it can’t be compared.`);
    }
    // Drawn at as many device px per px as Paper's screenshot has.
    const ratio = size.width / frame.width;
    const megapixels = size.width * size.height / 1e6;
    pages.set(result.n, runtime ? html.replace(RUNTIME_TAG, () => `<script>${runtime}</script>`) : html);
    await chrome.open(`${origin}/frame/${result.n}`, { width: frame.width, height: frame.height, scale: ratio });
    const { pictures, ...box } = await chrome.run(drawn, [], 60_000 + 1000 * megapixels);
    result.pictures = pictures;
    const ourShot = await chrome.shot(box, 60_000 + 1000 * megapixels);
    shots.set(`${result.n}/paper`, { type: picture.mimeType, bytes: paperShot });
    shots.set(`${result.n}/ours`, { type: 'image/png', bytes: ourShot });
    await chrome.open(`${origin}/compare`);
    const { diff, overlay, ...scores } = await chrome.run(compared, [result.n, ratio], 60_000 + 3000 * megapixels);
    Object.assign(result, scores, { size: { paper: [frame.width, frame.height], ours: [box.width, box.height] }, files: { paper: paperShot, ours: ourShot, diff: Buffer.from(diff, 'base64'), overlay: Buffer.from(overlay, 'base64') }, paperType: picture.mimeType });
    Object.assign(result, judge(scores, result.size, item.tolerance));
  }

  const unchecked = config.frames.length - results.filter((result) => result.reasons?.[0] !== 'Not checked.').length;
  let report = null;
  if (out) {
    try {
      await writeReport(out, left, results, { calls, unanswered, stopped, note, unchecked, total: config.frames.length });
      report = join(out, 'index.html');
    } catch (error) {
      stopped = [stopped, `The report couldn’t be written: ${error.message}`].filter(Boolean).join(' ');
    }
  }
  return { results, calls, unanswered, stopped, note, unchecked, report };
}

// ---------- The report ----------

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const percent = (value) => (value === undefined ? '–' : `${Math.round(value * 100) / 100}%`);

export const describeCalls = (calls, unanswered = {}) => {
  const total = Object.values(calls).reduce((sum, count) => sum + count, 0);
  const parts = Object.entries(calls).map(([name, count]) => `${name} ${count}`);
  const maybe = Object.values(unanswered).reduce((sum, count) => sum + count, 0);
  return `${total} counted Paper call${total === 1 ? '' : 's'}${parts.length ? ` (${parts.join(', ')})` : ''}${maybe ? `, and ${maybe} more Paper didn’t answer, which it may have counted` : ''}`;
};

// What a frame scored, with what's allowed.
export const describeScores = (result) => `${percent(result.changed)} of it differs (${result.tolerance.changed}% allowed), and ${percent(result.spot)} of its worst spot (${result.tolerance.spot}% allowed)`;

// What can pass at 1x, and is caught at 2x.
const AT_1X = 'a swapped font (like Arial for Helvetica), one wrong letter, something moved by 1 px, text a shade darker or lighter, or a layer at 90% opacity';

// What else the frame's line should say: layers shown as Paper's pictures match
// whatever the mirror would draw there.
export function describeNotes(result) {
  const notes = [];
  // Paper shows them, so that's where it differs, as it does on screen.
  const hosts = result.changed === undefined ? [] : result.leftOut ?? [];
  if (hosts.length) {
    const named = hosts.length > 3 ? [...hosts.slice(0, 2), `${hosts.length - 2} more hosts`] : hosts;
    const from = named.length === 1 ? named[0] : `${named.slice(0, -1).join(', ')} and ${named.at(-1)}`;
    notes.push(hosts.length === 1
      ? `An image from ${from} is left out, as the mirror leaves it out: it shows only images from Paper.`
      : `Images from ${from} are left out, as the mirror leaves them out: it shows only images from Paper.`);
  }
  const { count = 0, share = 0, without = 0 } = result.pictures ?? {};
  if (count) notes.push(`${count} layer${count === 1 ? ' is' : 's are'} shown as Paper’s own picture${count === 1 ? '' : 's'} (${Math.round(share)}% of the frame): there, Paper is compared with itself.`);
  if (without) notes.push(`${without} more layer${without === 1 ? '' : 's'} the mirror can’t draw had no picture (Paper gives 4 a frame), and ${without === 1 ? 'is' : 'are'} drawn as the mirror can.`);
  if (result.scale === 1 && result.changed !== undefined) notes.push(`Compared at 1x, where ${AT_1X} can pass.`);
  return notes;
}

// Each frame's pictures in its own folder, and index.html with all of them.
// What an earlier run left (`left`) is taken away first, and only that.
async function writeReport(out, left, results, { calls, unanswered, stopped, note, unchecked, total }) {
  const entries = [...results.filter((result) => result.files).map((result) => result.folder), 'index.html'];
  // Listed before anything is written, so a run that's cut short still has
  // everything it may have left in the list.
  await writeMark(out, [...new Set([...left, ...entries])]);
  for (const name of left) await rm(join(out, name), { recursive: true, force: true });
  const rows = [];
  for (const result of results) {
    const pictures = [];
    if (result.files) {
      await folder(join(out, result.folder));
      const paperFile = result.paperType === 'image/png' ? 'paper.png' : 'paper.jpg';
      for (const [file, bytes] of [[paperFile, result.files.paper], ['ours.png', result.files.ours], ['diff.png', result.files.diff], ['overlay.png', result.files.overlay]]) {
        await put(join(out, result.folder, file), bytes);
      }
      for (const [file, label] of [[paperFile, 'Paper'], ['ours.png', 'The mirror'], ['diff.png', 'What differs'], ['overlay.png', 'Both, overlaid']]) {
        pictures.push(`<figure><a href="${result.folder}/${file}"><img src="${result.folder}/${file}" alt="${label}"></a><figcaption>${label}</figcaption></figure>`);
      }
    }
    const lines = [
      ...(result.changed !== undefined ? [`<p>${escape(describeScores(result))}.</p>`] : []),
      ...(result.pass ? [] : result.reasons.map((reason) => `<p class="reason">${escape(reason)}</p>`)),
      ...describeNotes(result).map((note) => `<p class="note">${escape(note)}</p>`),
    ];
    rows.push(`<section class="${result.pass ? 'pass' : 'fail'}">
<h2>${result.pass ? '✓' : '✗'} ${escape(result.name)}</h2>
${lines.join('\n')}
<div class="pictures">${pictures.join('')}</div>
</section>`);
  }
  const failed = results.filter((result) => !result.pass).length;
  const title = stopped ? `stopped, with ${unchecked} of ${total} frames not checked`
    : failed ? `${failed} of ${results.length} frames drifted` : `all ${results.length} frames match Paper`;
  await put(join(out, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Render check</title>
<style>
body{font:14px/1.45 system-ui,sans-serif;margin:32px;color:#222}
h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:0 0 4px}
section{border-top:1px solid #ddd;padding:20px 0}
.pass h2{color:#1a7f37}.fail h2,.reason,.stopped{color:#c62828}.note{color:#666}
p{margin:0 0 4px}
.pictures{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:12px}
figure{margin:0}img{width:100%;height:auto;border:1px solid #ddd;display:block}
figcaption{color:#666;margin-top:4px}
</style>
<h1>Render check: ${escape(title)}</h1>
${stopped ? `<p class="stopped">${escape(stopped)}</p>\n` : ''}${note ? `<p class="stopped">${escape(note)}</p>\n` : ''}<p>${new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })}. ${escape(describeCalls(calls, unanswered))}. Nothing in Paper was changed.</p>
<p class="note">The tolerances were set with the mirror against itself, not yet against Paper’s own screenshots.</p>
${rows.join('\n')}
</html>
`);
  await writeMark(out, entries);
}

// ---------- npm run check:render ----------

async function main() {
  let options;
  try {
    options = readArguments(process.argv.slice(2));
  } catch (error) {
    console.log(`\n  ✗ ${error.message}\n`);
    process.exit(1);
  }
  let config;
  try {
    config = readConfig(await readFile(options.config, 'utf8'));
  } catch (error) {
    console.log(error.code === 'ENOENT'
      ? `\n  There’s no list of frames to check at ${options.config}.\n  Copy render-check.example.json to render-check.json and put your frames in it.\n`
      : `\n  ✗ ${options.config}: ${error.message}\n`);
    process.exit(1);
  }
  const runtime = await builtRuntime();
  let left;
  try {
    left = await prepareOut(options.out);
  } catch (error) {
    console.log(`\n  ✗ ${error.message}\n  Nothing was asked of Paper.\n`);
    process.exit(1);
  }
  const count = config.frames.length;
  const fit = Math.floor(options.maxCalls / 2);
  console.log(`\n  Comparing ${count} frame${count === 1 ? '' : 's'} with Paper’s screenshots: ${2 * count} counted Paper calls, and 1 more for each layer the mirror shows as Paper’s picture (up to 4 a frame).`);
  if (fit < count) console.log(`  --max-calls ${options.maxCalls}: it stops before going over, after ${fit} frame${fit === 1 ? '' : 's'} at most, or sooner when frames have layers shown as Paper’s pictures.`);
  const low = config.frames.filter((item) => item.scale === 1).length;
  if (low) console.log(`  ${low} of them ${low === 1 ? 'is' : 'are'} compared at 1x, where ${AT_1X} can pass. 2x catches those.`);
  if (!runtime) console.log('  The shaders’ script isn’t built, so it stops at the first frame with a Paper shader: run npm run build first.');
  console.log('');

  const controller = new AbortController();
  let code = 0;
  const signalled = (number) => () => {
    if (controller.signal.aborted) process.exit(code); // a second time: at once
    code = number;
    controller.abort();
  };
  // Closing the terminal (SIGHUP) and Ctrl-\ (SIGQUIT) too. Chrome is in a
  // process group of its own, so they reach only the check, which stops,
  // writes the report and takes Chrome and its profile away.
  for (const [name, number] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129], ['SIGQUIT', 131]]) {
    try { process.on(name, signalled(number)); } catch { /* not on Windows */ }
  }
  // An error nothing caught, a bug in the check itself: it stops as on Ctrl-C,
  // closing Chrome and Paper, and still writes the report for the frames it
  // compared, with the error, and exits with 1. Ended after 30 s, should
  // stopping hang. (process.exit, SIGKILL or Node.js itself crashing leave no
  // time for a report.)
  const crashed = (error) => {
    console.error(error);
    code ||= 1;
    if (controller.signal.aborted) return;
    controller.abort({ crash: error });
    setTimeout(() => process.exit(code), 30_000).unref();
  };
  process.on('uncaughtException', crashed);
  process.on('unhandledRejection', crashed);
  const { results, calls, unanswered, stopped, note, report } = await runCheck({
    config, out: options.out, left, maxCalls: options.maxCalls, signal: controller.signal, runtime,
    log: (result) => {
      const scores = result.changed !== undefined ? `: ${percent(result.changed)} differs, and ${percent(result.spot)} of its worst spot` : '';
      console.log(`  ${result.pass ? '✓' : '✗'} ${result.name}${scores}`);
      if (!result.pass) for (const reason of result.reasons) console.log(`      ${reason}`);
      for (const note of describeNotes(result)) console.log(`      ${note}`);
    },
  });
  const fileId = results.find((result) => result.fileId)?.fileId;
  const failed = results.filter((result) => !result.pass && result.reasons[0] !== 'Not checked.').length;
  if (stopped) console.log(`\n  ✗ ${stopped}`);
  if (note) console.log(`\n  ${note}`);
  console.log(`\n  ${describeCalls(calls, unanswered)}. Nothing in Paper was changed.${fileId ? ` The file open in Paper is ${fileId}.` : ''}`);
  if (report) console.log(`  Report: ${report}`);
  if (stopped) console.log(`\n  ${results.filter((result) => result.changed !== undefined).length} of ${count} frames were compared before it stopped.\n`);
  else console.log(failed ? `\n  ${failed} of ${results.length} frames drifted from Paper.\n` : '\n  Every frame matches Paper.\n');
  process.exit(code || (failed || stopped ? 1 : 0));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
