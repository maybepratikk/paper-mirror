// Fonts installed on this computer. Paper uses fonts from the user's machine
// as well as Google Fonts, so the preview needs them too: the helper reads each
// font file's family name, weight and style, and serves the ones a frame uses.
import { open, readdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { extname, join } from 'node:path';

const FORMATS = { '.ttf': 'truetype', '.otf': 'opentype' };
const REFRESH_MS = 60_000; // look for newly installed fonts at most this often

export function fontDirs({ platform = process.platform, home = homedir(), env = process.env } = {}) {
  if (platform === 'darwin') return [join(home, 'Library', 'Fonts'), '/Library/Fonts', '/System/Library/Fonts', '/System/Library/Fonts/Supplemental'];
  if (platform === 'win32') {
    return [env.WINDIR && join(env.WINDIR, 'Fonts'), env.LOCALAPPDATA && join(env.LOCALAPPDATA, 'Microsoft', 'Windows', 'Fonts')].filter(Boolean);
  }
  return [join(home, '.fonts'), join(home, '.local', 'share', 'fonts'), '/usr/share/fonts', '/usr/local/share/fonts'];
}

async function readAt(file, offset, length) {
  const buffer = Buffer.alloc(length);
  const { bytesRead } = await file.read(buffer, 0, length, offset);
  return buffer.subarray(0, bytesRead);
}

function decodeName(bytes, platformId) {
  if (platformId === 0 || platformId === 3) {
    let text = '';
    for (let i = 0; i + 1 < bytes.length; i += 2) text += String.fromCharCode(bytes.readUInt16BE(i));
    return text;
  }
  return bytes.toString('latin1');
}

// The name, weight and style of one font file (.ttf or .otf). Collections
// (.ttc) are skipped: browsers can't load them with @font-face.
export async function readFontFace(path) {
  const format = FORMATS[extname(path).toLowerCase()];
  if (!format) return null;
  const file = await open(path, 'r');
  try {
    const header = await readAt(file, 0, 12);
    if (header.length < 12) return null;
    const tag = header.toString('latin1', 0, 4);
    if (!['\0\u0001\0\0', 'OTTO', 'true'].includes(tag)) return null;
    const count = header.readUInt16BE(4);
    const directory = await readAt(file, 12, count * 16);
    const tables = new Map();
    for (let i = 0; i + 16 <= directory.length; i += 16) {
      tables.set(directory.toString('latin1', i, i + 4), { offset: directory.readUInt32BE(i + 8), length: directory.readUInt32BE(i + 12) });
    }
    const nameTable = tables.get('name');
    if (!nameTable || nameTable.length > 1_000_000) return null;
    const name = await readAt(file, nameTable.offset, nameTable.length);
    const records = name.readUInt16BE(2);
    const strings = name.readUInt16BE(4);
    const names = new Map(); // nameId -> { text, rank }
    for (let i = 0; i < records; i++) {
      const at = 6 + i * 12;
      if (at + 12 > name.length) break;
      const platformId = name.readUInt16BE(at);
      const languageId = name.readUInt16BE(at + 4);
      const nameId = name.readUInt16BE(at + 6);
      if (![1, 2, 16, 17].includes(nameId)) continue;
      // Prefer Windows English, then any Unicode, then Mac Roman.
      const rank = platformId === 3 && languageId === 0x409 ? 3 : platformId === 3 || platformId === 0 ? 2 : platformId === 1 && languageId === 0 ? 1 : 0;
      if (!rank || (names.get(nameId)?.rank ?? 0) >= rank) continue;
      const start = strings + name.readUInt16BE(at + 10);
      const text = decodeName(name.subarray(start, start + name.readUInt16BE(at + 8)), platformId).trim();
      if (text) names.set(nameId, { text, rank });
    }
    const family = (names.get(16) ?? names.get(1))?.text;
    if (!family) return null;
    const style = (names.get(17) ?? names.get(2))?.text ?? '';
    let weight = 400;
    let width = 5; // 1 (ultra-condensed) to 9 (ultra-expanded); 5 is normal
    let italic = /italic|oblique/i.test(style);
    const os2 = tables.get('OS/2');
    if (os2 && os2.length >= 64) {
      const data = await readAt(file, os2.offset, 64);
      weight = data.readUInt16BE(4) || 400;
      width = data.readUInt16BE(6) || 5;
      italic = italic || Boolean(data.readUInt16BE(62) & 1);
    }
    // Variable fonts cover a range of weights.
    let weights = [weight, weight];
    const fvar = tables.get('fvar');
    if (fvar && fvar.length >= 16) {
      const data = await readAt(file, fvar.offset, Math.min(fvar.length, 4096));
      const axesAt = data.readUInt16BE(4);
      const axisCount = data.readUInt16BE(8);
      const axisSize = data.readUInt16BE(10);
      for (let i = 0; i < axisCount; i++) {
        const at = axesAt + i * axisSize;
        if (at + 16 > data.length) break;
        if (data.toString('latin1', at, at + 4) === 'wght') weights = [data.readInt32BE(at + 4) / 65536, data.readInt32BE(at + 12) / 65536].map(Math.round);
      }
    }
    return { family, weight, weights, width, italic, format, path };
  } catch {
    return null;
  } finally {
    await file.close();
  }
}

async function listFiles(dir, depth = 2) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return []; }
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && depth > 0) files.push(...await listFiles(path, depth - 1));
    else if (entry.isFile() && FORMATS[extname(entry.name).toLowerCase()]) files.push(path);
  }
  return files;
}

// Finds installed fonts by family name. Built on first use, refreshed when a
// family isn't found (it may have just been installed).
export function createFontIndex({ dirs = fontDirs() } = {}) {
  let families = null; // lowercase family -> faces
  let builtAt = 0;
  let building = null;

  async function build() {
    const next = new Map();
    for (const dir of dirs) {
      for (const path of await listFiles(dir)) {
        const face = await readFontFace(path);
        if (!face) continue;
        const key = face.family.toLowerCase();
        (next.get(key) ?? next.set(key, []).get(key)).push(face);
      }
    }
    families = next;
    builtAt = Date.now();
  }

  async function ready(fresh) {
    if (!families || (fresh && Date.now() - builtAt > REFRESH_MS)) {
      building ??= build().finally(() => { building = null; });
      await building;
    }
  }

  return {
    // Builds the index the first time. Call before lookup().
    prepare: () => ready(false),
    // The installed faces of a family, or null. A miss looks for newly
    // installed fonts in the background, for the next render.
    lookup(family) {
      const faces = families?.get(family.toLowerCase()) ?? null;
      if (!faces && families && Date.now() - builtAt > REFRESH_MS) ready(true).catch(() => {});
      return faces;
    },
    async find(family) {
      await ready(false);
      if (!families.has(family.toLowerCase())) await ready(true);
      return families.get(family.toLowerCase()) ?? null;
    },
    async size() { await ready(false); return families.size; },
  };
}

// The closest face for a weight and style, following the browser's rules:
// exact or inside a variable range, then the nearest weight in the expected direction.
export function closestFace(faces, weight, italic) {
  // Normal width first (a family may also have condensed or wide faces), then the style.
  const normal = faces.filter((face) => face.width === 5);
  const widths = normal.length ? normal : faces;
  const pool = widths.filter((face) => face.italic === italic);
  const candidates = pool.length ? pool : widths;
  return candidates.reduce((best, face) => {
    const [low, high] = face.weights;
    const distance = weight < low ? low - weight : weight > high ? weight - high : 0;
    const bestDistance = best && (weight < best.weights[0] ? best.weights[0] - weight : weight > best.weights[1] ? weight - best.weights[1] : 0);
    return !best || distance < bestDistance ? face : best;
  }, null);
}

export async function fileSize(path) { return (await stat(path)).size; }
