// Blind set 4: ordinary product screens of the kind a designer keeps in their
// file, at a natural mix, so the score says how the detector does on real work.
// Written without looking at frame-detect.mjs. Lookalikes (tags, chips, tabs,
// nav items, rows, cards, stat tiles, steppers, pagination) appear as often as
// they would on a real screen and are left unlabelled: they must stay as drawn.
// About a third of the frames carry tidy, truthful layer names.
import { frame, themes } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];
type T = typeof themes.light;

const palette = (base: T, o: Partial<T>): T => ({ ...base, ...o });
const ui = 'Inter, Arial, sans-serif';
const crm = palette(themes.light, { bg: '#f8fafc', text: '#0f172a', muted: '#64748b', faint: '#94a3b8', line: '#e2e8f0', primary: '#4f46e5', soft: '#eef2ff' });
const slate = palette(themes.dark, { bg: '#0b1120', text: '#e2e8f0', muted: '#94a3b8', faint: '#64748b', line: '#1e293b', field: '#0f172a', primary: '#38bdf8', onPrimary: '#082f49', soft: '#1e293b' });
const navy = palette(themes.light, { bg: '#f5f7fb', text: '#0b1b3f', muted: '#5b6b8c', faint: '#98a3ba', line: '#e3e8f2', primary: '#0b3d91', soft: '#e9eef8' });
const violet = palette(themes.dark, { bg: '#0c0a14', text: '#f4f2ff', muted: '#a39fc0', faint: '#6d6890', line: '#272238', field: '#151221', primary: '#7c5cff', soft: '#1d1830' });
const mint = palette(themes.light, { bg: '#f4faf8', text: '#0f2e2a', muted: '#557571', faint: '#94aca8', line: '#dbe9e5', primary: '#0f766e', soft: '#e3f2ee' });
const mono = palette(themes.light, { text: '#18181b', muted: '#71717a', faint: '#a1a1aa', line: '#e4e4e7', primary: '#18181b', soft: '#f4f4f5' });
const sky = palette(themes.light, { bg: '#f5f8fc', text: '#0c1b33', muted: '#5a6b85', faint: '#98a6bb', line: '#dde5ef', primary: '#0062e3', soft: '#eaf1fb' });
const orange = palette(themes.light, { text: '#1f1a17', muted: '#7a6f69', faint: '#b3aaa4', line: '#efe8e3', field: '#f6f2ef', primary: '#ff5a1f', soft: '#fff1ea' });
const jobs = palette(themes.light, { bg: '#f6f7f9', text: '#14171f', muted: '#5d6472', faint: '#9aa1ad', line: '#e2e5ea', primary: '#0a66c2', soft: '#eaf2fb' });
const rose = palette(themes.light, { bg: '#fff8f8', text: '#2a1215', muted: '#86656a', faint: '#bfa4a8', line: '#f1dfe1', primary: '#e11d48', soft: '#fde8ec' });
const spot = palette(themes.dark, { bg: '#121212', text: '#ffffff', muted: '#b3b3b3', faint: '#6a6a6a', line: '#2a2a2a', field: '#242424', primary: '#1ed760', onPrimary: '#000000', soft: '#282828' });
const noir = palette(themes.dark, { bg: '#0a0a0a', text: '#ffffff', muted: '#a3a3a3', faint: '#737373', line: '#262626', field: '#171717', primary: '#e50914', soft: '#262626' });
const lime = palette(themes.dark, { bg: '#0b0d0a', text: '#f3f7ee', muted: '#9aa392', faint: '#5e6657', line: '#22261f', field: '#151813', primary: '#c6f432', onPrimary: '#0b0d0a', soft: '#1b1f18' });
const shop = palette(themes.light, { text: '#1a1a1a', muted: '#707070', faint: '#a0a0a0', line: '#dedede', primary: '#1773b0', soft: '#f5f5f5', font: 'Helvetica, Arial, sans-serif' });

// Icons the kit doesn't have, drawn the same way (24 × 24, stroked).
const I = {
  minus: '<path d="M5 12h14" />',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />',
  share: '<circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" />',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 10a7 7 0 0 1-14 0" /><path d="M12 17v5" />',
  video: '<path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" />',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />',
  clip: '<path d="m21.4 11-8.8 8.8a6 6 0 0 1-8.5-8.5l8.8-8.8a4 4 0 0 1 5.7 5.7l-8.8 8.8a2 2 0 0 1-2.8-2.8l8.1-8.1" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  edit: '<path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />',
  list: '<path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" />',
  chart: '<path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" />',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />',
  pause: '<rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />',
  skipBack: '<path d="M19 20 9 12l10-8v16Z" /><path d="M5 19V5" />',
  skipFwd: '<path d="m5 4 10 8-10 8V4Z" /><path d="M19 5v14" />',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="m18 2 4 4-4 4" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /><path d="m18 14 4 4-4 4" />',
  repeat: '<path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" />',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.4.3 1.6 1.1 2.9 2.5 2.9Z" />',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />',
  swap: '<path d="m16 3 4 4-4 4" /><path d="M20 7H4" /><path d="m8 21-4-4 4-4" /><path d="M4 17h16" />',
  key: '<circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" />',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H6V4h8a4 4 0 0 1 0 8" />',
  italic: '<path d="M19 4h-9" /><path d="M14 20H5" /><path d="M15 4 9 20" />',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5Z" /><path d="m2 17 10 5 10-5" /><path d="m2 12 10 5 10-5" />',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14" /><path d="M18 22V8a2 2 0 0 0-2-2H2" />',
  sun: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.9 4.9 1.4 1.4" /><path d="m17.7 17.7 1.4 1.4" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.3 17.7-1.4 1.4" /><path d="m19.1 4.9-1.4 1.4" />',
  undo: '<path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-15-6.7L3 13" />',
  redo: '<path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 15-6.7L21 13" />',
  navigation: '<path d="m3 11 19-9-9 19-2-8-8-2z" />',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H8.3a2 2 0 0 0-1.6.8L4 10l-1.5 1.1C1.7 11.3 1 12.1 1 13v3c0 .6.4 1 1 1h2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" />',
  bus: '<rect x="4" y="3" width="16" height="16" rx="2" /><path d="M4 11h16" /><path d="M8 19v2" /><path d="M16 19v2" />',
  walk: '<circle cx="13" cy="4" r="2" /><path d="m7 21 3-7 3 2v5" /><path d="m10 14 1-6 4 3h3" />',
  bike: '<circle cx="5.5" cy="17.5" r="3.5" /><circle cx="18.5" cy="17.5" r="3.5" /><path d="M15 6h2l3 11.5" /><path d="m5.5 17.5 4-8h6l-3 8" />',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5" />',
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" /><path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" />',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><path d="M14 2v6h6" />',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /><path d="M16 3.1a4 4 0 0 1 0 7.8" />',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2" />',
  cast: '<path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6" /><path d="M2 12a9 9 0 0 1 8 8" /><path d="M2 16a5 5 0 0 1 4 4" /><path d="M2 20h.01" />',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M8 16H3v5" />',
  type: '<path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" />',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" />',
  smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" /><path d="M12 18h.01" />',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" />',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" /><path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" />',
  checkCircle: '<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />',
  sliders: '<path d="M4 21v-7" /><path d="M4 10V3" /><path d="M12 21v-9" /><path d="M12 8V3" /><path d="M20 21v-5" /><path d="M20 12V3" /><path d="M1 14h6" /><path d="M9 8h6" /><path d="M17 16h6" />',
  external: '<path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
  terminal: '<path d="m4 17 6-6-6-6" /><path d="M12 19h8" />',
  webhook: '<path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" /><path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" /><path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8" />',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" />',
  headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />',
  compose: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z" />',
};

// Pieces most product files have, drawn once and reused the way a designer
// reuses components.
const fx = { flexGrow: 1, flexBasis: '0px', minWidth: '0px' };
const grow = (k: K) => k.box({ flexGrow: 1 });
const rule = (k: K, style: object = {}) => k.box({ height: '1px', alignSelf: 'stretch', backgroundColor: k.t.line, flexShrink: 0, ...style });
const pic = (k: K, w: string, h: string, a: string, b: string, style: object = {}) => k.box({ width: w, height: h, flexShrink: 0, backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, ...style });
const card = (k: K, style: object, ...kids: string[]) => k.col({ backgroundColor: k.t.field, border: `1px solid ${k.t.line}`, borderRadius: '12px', ...style }, ...kids);
const face = (k: K, initials: string, size: number, bg: string, fg: string) => k.row({ width: `${size}px`, height: `${size}px`, borderRadius: '999px', backgroundColor: bg, justifyContent: 'center', flexShrink: 0 }, k.text(initials, Math.round(size * 0.38), { color: fg, fontWeight: 600 }));
const bar = (k: K, pct: number, color = k.t.primary, track = k.t.soft, h = 6, style: object = {}) => k.box({ height: `${h}px`, borderRadius: '999px', backgroundColor: track, alignSelf: 'stretch', flexShrink: 0, ...style }, k.box({ width: `${pct}%`, height: `${h}px`, borderRadius: '999px', backgroundColor: color }));
const status = (k: K, color = k.t.text) => k.row({ height: '47px', paddingInline: '28px', justifyContent: 'space-between', alignSelf: 'stretch', flexShrink: 0 },
  k.text('9:41', 16, { color, fontWeight: 600, fontFamily: ui }),
  k.row({ gap: '6px' }, k.box({ width: '17px', height: '11px', borderRadius: '2px', backgroundColor: color }), k.box({ width: '15px', height: '11px', borderRadius: '2px', backgroundColor: color }),
    k.box({ width: '25px', height: '12px', borderRadius: '3px', border: `1px solid ${color}`, padding: '1px' }, k.box({ width: '18px', height: '8px', borderRadius: '1px', backgroundColor: color }))));
const homeBar = (k: K, color = k.t.text) => k.row({ height: '34px', justifyContent: 'center', alignSelf: 'stretch', flexShrink: 0 }, k.box({ width: '134px', height: '5px', borderRadius: '3px', backgroundColor: color }));
const tabBar = (k: K, items: [string, string][], on: number, o: { active?: string, idle?: string, bg?: string, name?: string } = {}) =>
  k.row({ paddingTop: '8px', paddingBottom: '30px', paddingInline: '8px', alignItems: 'flex-start', justifyContent: 'space-around', alignSelf: 'stretch', borderTop: `1px solid ${k.t.line}`, backgroundColor: o.bg ?? k.t.bg, flexShrink: 0 },
    ...items.map(([ic, words], i) => {
      const c = i === on ? (o.active ?? k.t.primary) : (o.idle ?? k.t.faint);
      const item = k.col({ alignItems: 'center', gap: '4px', width: '64px' }, k.icon(ic, 24, c), k.text(words, 10, { color: c, fontWeight: 500, fontFamily: ui }));
      return o.name ? k.name(o.name, item) : item;
    }));
const navItem = (k: K, ic: string, words: string, on = false, o: { count?: string, name?: string, onBg?: string } = {}) => {
  const html = k.row({ height: '34px', gap: '10px', paddingInline: '10px', borderRadius: '6px', alignSelf: 'stretch', backgroundColor: on ? (o.onBg ?? k.t.soft) : 'transparent', flexShrink: 0 },
    k.icon(ic, 16, on ? k.t.text : k.t.muted), k.text(words, 14, { color: on ? k.t.text : k.t.muted, fontWeight: on ? 500 : 400 }), grow(k), o.count ? k.text(o.count, 12, { color: k.t.faint }) : '');
  return o.name ? k.name(o.name, html) : html;
};
// Always out of scope, so always 'maybe': icon-only buttons, select triggers and
// multi-line text areas.
const iconBtn = (k: K, ic: string, o: { size?: number, radius?: number, border?: boolean, bg?: string, color?: string, icon?: number, style?: object } = {}) =>
  k.is('maybe', k.row({ width: `${o.size ?? 36}px`, height: `${o.size ?? 36}px`, justifyContent: 'center', borderRadius: `${o.radius ?? 8}px`, flexShrink: 0, ...(o.border === false ? {} : { border: `1px solid ${k.t.line}` }), ...(o.bg ? { backgroundColor: o.bg } : {}), ...(o.style ?? {}) },
    k.icon(ic, o.icon ?? 18, o.color ?? k.t.text)));
const select = (k: K, words: string, o: { w?: string, h?: number, lead?: string, placeholder?: boolean, radius?: number, fill?: string, size?: number } = {}) =>
  k.is('maybe', k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: '12px', border: `1px solid ${k.t.line}`, borderRadius: `${o.radius ?? 8}px`, backgroundColor: o.fill ?? k.t.field, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }) },
    o.lead ? k.icon(o.lead, 16) : '', k.text(words, o.size ?? 14, { color: o.placeholder ? k.t.faint : k.t.text }), grow(k), k.icon('chevronDown', 16)));
const area = (k: K, words: string, h = 96, o: { value?: boolean, radius?: number, fill?: string } = {}) =>
  k.is('maybe', k.box({ height: `${h}px`, paddingBlock: '10px', paddingInline: '12px', border: `1px solid ${k.t.line}`, borderRadius: `${o.radius ?? 8}px`, backgroundColor: o.fill ?? k.t.field, alignSelf: 'stretch', flexShrink: 0 },
    k.text(words, 14, { color: o.value ? k.t.text : k.t.faint, whiteSpace: 'normal' })));
const stepper = (k: K, n: number, o: { h?: number, round?: boolean } = {}) => {
  const h = o.h ?? 32;
  const b = (ic: string, off = false) => k.is('maybe', k.row({ width: `${h}px`, height: `${h}px`, justifyContent: 'center', borderRadius: o.round === false ? '6px' : '999px', border: `1px solid ${k.t.line}`, opacity: off ? 0.4 : 1, flexShrink: 0 }, k.icon(ic, 14, k.t.text)));
  return k.row({ gap: '10px', flexShrink: 0 }, b(I.minus, n === 0), k.text(String(n), 14, { fontWeight: 600, width: '14px', textAlign: 'center' }), b('plus'));
};
const radio = (k: K, words: string, on = false) => k.row({ gap: '8px' }, k.row({ width: '18px', height: '18px', borderRadius: '999px', border: `${on ? 5 : 1}px solid ${on ? k.t.primary : k.t.line}`, backgroundColor: k.t.field, flexShrink: 0 }), k.text(words, 14));
const two = (k: K, ...kids: string[]) => k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' }, ...kids.map((c) => k.col({ ...fx }, c)));

// 1. SaaS dashboard.
const saasDashboard = () => frame('SaaS dashboard', 1440, 900, themes.light, (k) => {
  const { t } = k;
  const stat = (label: string, value: string, delta: string, good = true) => k.name('Card', card(k, { padding: '20px', gap: '8px', ...fx },
    k.text(label, 13, { color: t.muted }),
    k.row({ gap: '10px' }, k.text(value, 28, { fontWeight: 600 }), k.name('Badge', k.tag(delta, good ? '#15803d' : '#b91c1c', good ? '#dcfce7' : '#fee2e2'))),
    k.text('vs. last week', 12, { color: t.faint })));
  const project = (name: string, owner: string, initials: string, state: [string, string, string], updated: string) => k.row({ height: '52px', paddingInline: '20px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
    k.row({ gap: '10px', width: '360px' }, k.box({ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: t.soft, flexShrink: 0 }), k.text(name, 14, { fontWeight: 500 })),
    k.row({ gap: '8px', width: '240px' }, face(k, initials, 24, '#e0e7ff', '#3730a3'), k.text(owner, 14, { color: t.muted })),
    k.row({ width: '200px' }, k.name('Tag', k.tag(state[0], state[1], state[2]))),
    k.text(updated, 14, { color: t.muted }), grow(k), k.icon('more', 16));
  const bars = [62, 80, 54, 96, 120, 88, 140, 132, 110, 150, 168, 144];
  const sidebar = k.col({ width: '248px', alignSelf: 'stretch', padding: '16px', gap: '4px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa', flexShrink: 0 },
    k.is('maybe', k.row({ height: '44px', gap: '10px', paddingInline: '8px', borderRadius: '8px', alignSelf: 'stretch', border: `1px solid ${t.line}`, backgroundColor: t.field },
      k.row({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: t.primary, justifyContent: 'center' }, k.text('A', 12, { color: '#ffffff', fontWeight: 700 })),
      k.text('Acme Inc', 14, { fontWeight: 600 }), grow(k), k.icon('chevronsUpDown', 14))),
    k.box({ height: '16px' }),
    navItem(k, 'home', 'Overview', true, { name: 'Nav item' }),
    navItem(k, I.folder, 'Projects', false, { name: 'Nav item', count: '24' }),
    navItem(k, I.users, 'Customers', false, { name: 'Nav item' }),
    navItem(k, I.chart, 'Reports', false, { name: 'Nav item' }),
    navItem(k, I.wallet, 'Billing', false, { name: 'Nav item' }),
    navItem(k, 'settings', 'Settings', false, { name: 'Nav item' }),
    grow(k),
    k.name('Card', card(k, { padding: '16px', gap: '10px', alignSelf: 'stretch' },
      k.text('Free plan', 13, { fontWeight: 600 }),
      k.text('3 of 5 projects used', 12, { color: t.muted }),
      bar(k, 60),
      k.name('Button', k.is('button', k.primary('Upgrade plan', { h: 32, size: 13 }))))));
  const top = k.row({ height: '64px', paddingInline: '32px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.name('Search', k.is('search', k.row({ width: '320px', height: '36px', gap: '8px', paddingInline: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: t.field },
      k.icon('search', 16), k.text('Search projects, people…', 14, { color: t.faint }), grow(k),
      k.row({ height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: t.soft }, k.text('⌘K', 11, { color: t.muted }))))),
    grow(k), iconBtn(k, 'bell'), face(k, 'JL', 32, '#fde68a', '#92400e'));
  const head = k.row({ gap: '12px', alignSelf: 'stretch' },
    k.col({ gap: '4px' }, k.text('Overview', 24, { fontWeight: 600 }), k.text('Here’s what happened across your projects this week.', 14, { color: t.muted })),
    grow(k),
    select(k, 'Nov 29 – Dec 5, 2026', { w: '236px', lead: 'calendar', h: 36 }),
    k.name('Button', k.is('button', k.outline('Export', { h: 36, lead: 'upload' }))),
    k.name('Button', k.is('button', k.primary('New project', { h: 36, lead: 'plus' }))));
  const chart = k.name('Card', card(k, { padding: '20px', gap: '20px', ...fx },
    k.row({ alignSelf: 'stretch' }, k.col({ gap: '4px' }, k.text('Revenue', 14, { color: t.muted }), k.text('$84,210', 22, { fontWeight: 600 })), grow(k), k.segmented(['Daily', 'Weekly', 'Monthly'], 1)),
    k.row({ height: '180px', alignItems: 'flex-end', gap: '14px', alignSelf: 'stretch' }, ...bars.map((h, i) => k.box({ ...fx, height: `${h}px`, borderRadius: '4px', backgroundColor: i === bars.length - 2 ? t.primary : '#bfdbfe' }))),
    k.row({ justifyContent: 'space-between', alignSelf: 'stretch' }, ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => k.text(m, 11, { color: t.faint })))));
  const activity = k.name('Card', card(k, { padding: '20px', gap: '14px', width: '380px', flexShrink: 0 },
    k.row({ alignSelf: 'stretch' }, k.text('Activity', 14, { fontWeight: 600 }), grow(k), k.text('View all', 13, { color: t.primary, fontWeight: 500 })),
    ...[['MR', 'Maya Ross', 'moved Website refresh to Review', '12m'], ['DK', 'Dev Kumar', 'invited 2 people to Mobile app', '1h'], ['SO', 'Sara Ortiz', 'closed 14 issues in API v2', '3h'], ['JL', 'You', 'created Q1 planning', 'Yesterday']].map(([i, n, what, when]) =>
      k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-start' }, face(k, i, 28, '#e0e7ff', '#3730a3'), k.col({ gap: '2px', ...fx }, k.text(n, 13, { fontWeight: 500 }), k.text(what, 13, { color: t.muted })), k.text(when, 12, { color: t.faint })))));
  const table = k.name('Card', card(k, { alignSelf: 'stretch', overflow: 'clip' },
    k.row({ height: '56px', paddingInline: '20px', alignSelf: 'stretch' }, k.text('Recent projects', 15, { fontWeight: 600 }), grow(k), k.chips(['All', 'Active', 'Archived'], { selected: 0, h: 28 })),
    k.row({ height: '36px', paddingInline: '20px', backgroundColor: '#f9fafb', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
      ...[['Name', '360px'], ['Owner', '240px'], ['Status', '200px'], ['Updated', '120px']].map(([w, wd]) => k.text(w, 12, { color: t.muted, fontWeight: 500, width: wd }))),
    project('Website refresh', 'Maya Ross', 'MR', ['Active', '#15803d', '#dcfce7'], '2 hours ago'),
    project('Mobile app v3', 'Dev Kumar', 'DK', ['In review', '#a16207', '#fef9c3'], 'Yesterday'),
    project('API v2 migration', 'Sara Ortiz', 'SO', ['Paused', '#475569', '#f1f5f9'], 'Dec 1')));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, sidebar,
    k.col({ ...fx },
      top,
      k.col({ padding: '32px', gap: '24px', alignSelf: 'stretch' }, head,
        k.row({ gap: '16px', alignSelf: 'stretch' }, stat('Monthly revenue', '$84.2k', '+12.4%'), stat('Active customers', '1,284', '+3.1%'), stat('Churn', '1.8%', '−0.4%'), stat('Open tickets', '37', '+6', false)),
        k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'stretch' }, chart, activity),
        table)));
});

// 2. CRM contact record.
const crmContact = () => frame('CRM contact', 1280, 820, crm, (k) => {
  const { t } = k;
  const topNav = k.row({ height: '56px', paddingInline: '24px', gap: '28px', backgroundColor: t.field, borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '8px' }, k.box({ width: '22px', height: '22px', borderRadius: '6px', backgroundColor: t.primary }), k.text('Northwind', 15, { fontWeight: 700 })),
    ...['Contacts', 'Companies', 'Deals', 'Reports'].map((w, i) => k.row({ height: '56px', borderBottom: i === 0 ? `2px solid ${t.primary}` : 'none' }, k.text(w, 14, { color: i === 0 ? t.text : t.muted, fontWeight: 500 }))),
    grow(k),
    k.is('search', k.input({ w: '280px', h: 36, lead: 'search', placeholder: 'Search contacts' })),
    face(k, 'JL', 30, '#fde68a', '#92400e'));
  const about = (key: string, value: string) => k.col({ gap: '2px' }, k.text(key, 12, { color: t.muted }), k.text(value, 14));
  const left = k.col({ width: '320px', padding: '24px', gap: '18px', borderRight: `1px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0 },
    k.row({ gap: '6px' }, k.text('Contacts', 13, { color: t.muted }), k.icon('chevronRight', 12, t.faint), k.text('Maya Patel', 13, { color: t.muted })),
    k.col({ gap: '12px', alignItems: 'flex-start' },
      face(k, 'MP', 64, '#c7d2fe', '#3730a3'),
      k.col({ gap: '2px' }, k.text('Maya Patel', 20, { fontWeight: 600 }), k.text('VP Operations · Lumen Health', 14, { color: t.muted })),
      k.row({ gap: '6px' }, k.tag('Customer', '#4338ca', '#e0e7ff'), k.tag('Decision maker', '#0369a1', '#e0f2fe'))),
    k.row({ gap: '8px', alignSelf: 'stretch' },
      k.is('button', k.soft('Email', { h: 34, lead: 'mail', size: 13 })),
      k.is('button', k.soft('Call', { h: 34, lead: I.phone, size: 13 })),
      iconBtn(k, 'more', { size: 34 })),
    rule(k),
    k.text('About', 13, { fontWeight: 600 }),
    about('Email', 'maya.patel@lumenhealth.com'),
    about('Phone', '+1 (415) 555-0142'),
    about('Company', 'Lumen Health · 1,200 employees'),
    k.col({ gap: '4px' }, k.text('Owner', 12, { color: t.muted }), k.row({ gap: '8px' }, face(k, 'JL', 22, '#fde68a', '#92400e'), k.text('Jordan Lee', 14))),
    about('Last contacted', 'Dec 3, 2026 · Email'));
  const event = (ic: string, tint: string, title: string, body: string, when: string) => k.row({ gap: '12px', alignItems: 'flex-start', alignSelf: 'stretch' },
    k.row({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: tint, justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 15, t.text)),
    k.col({ gap: '4px', ...fx }, k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(title, 14, { fontWeight: 500 }), grow(k), k.text(when, 12, { color: t.faint })), k.text(body, 13, { color: t.muted, whiteSpace: 'normal' })));
  const composer = k.is('maybe', card(k, { padding: '12px', gap: '10px', alignSelf: 'stretch' },
    k.box({ height: '52px' }, k.text('Write a note… use @ to mention a teammate', 14, { color: t.faint })),
    k.row({ gap: '12px', alignSelf: 'stretch' }, k.icon(I.bold, 16), k.icon(I.italic, 16), k.icon(I.list, 16), k.icon(I.clip, 16), grow(k),
      k.is('button', k.primary('Save note', { h: 32, size: 13 })))));
  const center = k.col({ ...fx, padding: '24px', gap: '18px', backgroundColor: t.bg },
    k.tabs(['Activity', 'Notes', 'Emails', 'Deals', 'Files'], 0),
    composer,
    k.text('This week', 12, { color: t.muted, fontWeight: 600 }),
    event('mail', '#e0e7ff', 'Email opened', 'Q1 renewal proposal, opened 3 times', '2h ago'),
    event(I.phone, '#dcfce7', 'Call logged by Jordan Lee', 'Talked through adding seats for the Denver clinics. Send pricing by Friday.', 'Yesterday'),
    event('calendar', '#fef3c7', 'Meeting booked', 'Renewal review · Thu, Dec 10 at 2:00 PM', 'Dec 2'),
    k.text('November', 12, { color: t.muted, fontWeight: 600 }),
    event(I.file, '#f1f5f9', 'Contract uploaded', 'Lumen-MSA-2026.pdf · 1.2 MB', 'Nov 24'));
  const deal = (name: string, amount: string, stage: [string, string, string], steps: number, close: string) => card(k, { padding: '14px', gap: '10px', alignSelf: 'stretch' },
    k.text(name, 14, { fontWeight: 500 }),
    k.row({ gap: '8px' }, k.text(amount, 14, { fontWeight: 600 }), k.tag(stage[0], stage[1], stage[2])),
    k.row({ gap: '4px', alignSelf: 'stretch' }, ...[0, 1, 2, 3, 4].map((i) => k.box({ ...fx, height: '4px', borderRadius: '2px', backgroundColor: i < steps ? t.primary : t.line }))),
    k.text(close, 12, { color: t.muted }));
  const right = k.col({ width: '300px', padding: '24px', gap: '14px', borderLeft: `1px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0 },
    k.row({ alignSelf: 'stretch' }, k.text('Deals', 14, { fontWeight: 600 }), grow(k), k.text('+ Add', 13, { color: t.primary, fontWeight: 500 })),
    deal('Enterprise renewal', '$48,000', ['Negotiation', '#a16207', '#fef9c3'], 4, 'Close date · Jan 15, 2027'),
    deal('Denver expansion', '$12,500', ['Qualified', '#0369a1', '#e0f2fe'], 2, 'Close date · Feb 28, 2027'),
    k.box({ height: '6px' }),
    k.text('Tasks', 14, { fontWeight: 600 }),
    k.checkbox('Send Denver pricing', false),
    k.checkbox('Share security docs', true),
    k.checkbox('Book QBR', false));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, topNav, k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, left, center, right));
});

// 3. Project board, dark.
const projectBoard = () => frame('Project board', 1440, 900, themes.dark, (k) => {
  const { t } = k;
  const label = (w: string, hue: string) => k.tag(w, hue, `${hue}26`, { h: 20, radius: 4, size: 11 });
  const issue = (id: string, title: string, labels: [string, string][], who: string, due = '', done = false) => card(k, { padding: '12px', gap: '10px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#111317' },
    k.row({ alignSelf: 'stretch', gap: '6px' }, done ? k.icon(I.checkCircle, 14, '#22c55e') : '', k.text(id, 12, { color: t.faint }), grow(k), k.icon('more', 14, t.faint)),
    k.text(title, 14, { whiteSpace: 'normal', color: done ? t.muted : t.text }),
    labels.length ? k.row({ gap: '6px' }, ...labels.map(([w, h]) => label(w, h))) : '',
    k.row({ alignSelf: 'stretch', gap: '8px' }, face(k, who, 22, '#334155', '#e2e8f0'), grow(k), due ? k.row({ gap: '4px' }, k.icon('calendar', 12), k.text(due, 12, { color: t.muted })) : ''));
  const column = (name: string, dot: string, count: string, ...cards: string[]) => k.col({ width: '312px', gap: '10px', flexShrink: 0 },
    k.row({ gap: '8px', height: '32px', alignSelf: 'stretch' }, k.dot(dot), k.text(name, 14, { fontWeight: 500 }), k.text(count, 13, { color: t.faint }), grow(k), k.icon('plus', 16), k.icon('more', 16)),
    ...cards);
  const head = k.row({ height: '60px', paddingInline: '24px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: '#7c3aed', justifyContent: 'center' }, k.icon(I.smartphone, 14, '#ffffff')),
    k.text('Mobile App v3', 16, { fontWeight: 600 }), k.icon('star', 16, t.faint),
    k.box({ width: '12px' }),
    k.segmented(['Board', 'List', 'Timeline'], 0),
    grow(k),
    k.row({ gap: '4px' }, face(k, 'MR', 28, '#f472b6', '#ffffff'), face(k, 'DK', 28, '#38bdf8', '#082f49'), face(k, 'SO', 28, '#a3e635', '#1a2e05'), k.text('+4', 12, { color: t.muted })),
    k.is('button', k.outline('Share', { h: 34, size: 13 })),
    k.is('button', k.primary('New issue', { h: 34, size: 13, lead: 'plus' })));
  const tools = k.row({ height: '56px', paddingInline: '24px', gap: '8px', alignSelf: 'stretch', flexShrink: 0 },
    k.is('search', k.input({ w: '240px', h: 32, lead: 'search', placeholder: 'Filter issues' })),
    k.is('button', k.outline('Filter', { h: 32, size: 13, lead: 'filter' })),
    k.chips(['My issues', 'Bugs', 'Due this week'], { h: 28 }),
    grow(k),
    k.row({ gap: '6px' }, k.text('Group by', 13, { color: t.muted }), k.text('Status', 13, { fontWeight: 500 }), k.icon('chevronDown', 14)));
  const addIssue = k.is('maybe', k.row({ height: '36px', gap: '8px', paddingInline: '10px', borderRadius: '8px', alignSelf: 'stretch' }, k.icon('plus', 14), k.text('Add issue', 13, { color: t.muted })));
  const board = k.row({ paddingInline: '24px', paddingTop: '8px', gap: '16px', alignItems: 'flex-start', alignSelf: 'stretch' },
    column('Backlog', '#6b7079', '12',
      issue('MOB-142', 'Offline mode for saved drafts', [['Feature', '#a78bfa']], 'DK'),
      issue('MOB-150', 'Crash when rotating on iPad mini', [['Bug', '#f87171']], 'SO', 'Dec 9'),
      issue('MOB-151', 'Haptics on pull to refresh', [['Polish', '#38bdf8']], 'MR'),
      addIssue),
    column('In progress', '#eab308', '4',
      issue('MOB-131', 'New onboarding carousel', [['Feature', '#a78bfa'], ['Design', '#f472b6']], 'MR', 'Dec 8'),
      issue('MOB-137', 'Notification settings screen', [['Feature', '#a78bfa']], 'DK', 'Dec 11')),
    column('In review', '#a855f7', '3',
      issue('MOB-128', 'Move sign in to passkeys', [['Security', '#fb923c']], 'JL', 'Dec 7'),
      issue('MOB-133', 'Empty states for search', [['Design', '#f472b6']], 'MR')),
    column('Done', '#22c55e', '18',
      issue('MOB-120', 'Dark mode for settings', [], 'SO', '', true),
      issue('MOB-118', 'Keyboard covers the composer', [['Bug', '#f87171']], 'DK', '', true)));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, head, tools, board);
});

// 4. Docs / wiki page.
const docsPage = () => frame('Docs page', 1280, 860, themes.warm, (k) => {
  const { t } = k;
  const tree = (words: string, depth = 0, on = false, ic = I.file) => k.name('Nav item', k.row({ height: '30px', gap: '8px', paddingLeft: `${10 + depth * 16}px`, paddingRight: '10px', borderRadius: '6px', alignSelf: 'stretch', backgroundColor: on ? '#e7dfd3' : 'transparent', flexShrink: 0 },
    k.icon(ic, 14, on ? t.text : t.muted), k.text(words, 14, { color: on ? t.text : t.muted, fontWeight: on ? 500 : 400, fontFamily: ui })));
  const side = k.col({ width: '264px', paddingBlock: '16px', paddingInline: '12px', gap: '2px', backgroundColor: t.soft, borderRight: `1px solid ${t.line}`, flexShrink: 0 },
    k.row({ gap: '8px', height: '36px', paddingInline: '8px' }, k.box({ width: '20px', height: '20px', borderRadius: '5px', backgroundColor: t.primary }), k.text('Handbook', 15, { fontWeight: 600, fontFamily: ui })),
    k.box({ height: '8px' }),
    k.name('Search', k.is('search', k.input({ h: 32, lead: 'search', placeholder: 'Search pages', radius: 6 }))),
    k.box({ height: '12px' }),
    k.text('PAGES', 11, { color: t.faint, fontWeight: 600, paddingInline: '10px', fontFamily: ui, letterSpacing: '0.06em' }),
    tree('Getting started'), tree('Engineering', 0, false, I.folder), tree('Onboarding', 1), tree('Code review', 1, true), tree('On-call', 1), tree('Architecture', 1),
    tree('Design', 0, false, I.folder), tree('People', 0, false, I.folder), tree('Policies', 0, false, I.folder),
    grow(k),
    k.row({ gap: '8px', height: '32px', paddingInline: '10px' }, k.icon('plus', 14), k.text('New page', 14, { color: t.muted, fontFamily: ui })));
  const top = k.row({ height: '52px', paddingInline: '24px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.text('Engineering', 13, { color: t.muted, fontFamily: ui }), k.icon('chevronRight', 14, t.faint), k.text('Code review', 13, { fontFamily: ui }),
    grow(k), k.text('Edited 2 hours ago', 13, { color: t.faint, fontFamily: ui }),
    k.row({ gap: '4px' }, face(k, 'RK', 26, '#fed7aa', '#9a3412'), face(k, 'AM', 26, '#bbf7d0', '#166534')),
    k.name('Button', k.is('button', k.primary('Share', { h: 32, size: 13 }))),
    k.name('Icon button', iconBtn(k, 'more', { size: 32, border: false })));
  const p = (words: string) => k.text(words, 16, { lineHeight: '27px', whiteSpace: 'normal', color: '#3f3a36' });
  const h2 = (words: string) => k.text(words, 22, { fontWeight: 600, marginTop: '8px' });
  const doc = k.col({ width: '680px', gap: '16px', paddingTop: '48px', flexShrink: 0 },
    k.text('Code review guidelines', 38, { fontWeight: 700, lineHeight: '46px' }),
    k.row({ gap: '10px' }, k.name('Tag', k.tag('Engineering', '#9a3412', '#ffedd5')), k.text('8 min read', 13, { color: t.muted, fontFamily: ui }), k.text('·', 13, { color: t.faint }), k.text('Owner: Rafael Kim', 13, { color: t.muted, fontFamily: ui })),
    k.row({ gap: '12px', paddingBlock: '14px', paddingInline: '16px', borderRadius: '8px', backgroundColor: '#fef3c7', alignItems: 'flex-start', alignSelf: 'stretch' },
      k.icon('info', 18, '#a16207'), k.text('This page is reviewed every quarter. Last review: October 2026.', 14, { color: '#713f12', fontFamily: ui, whiteSpace: 'normal' })),
    p('Every change that reaches main is read by at least one other engineer. Reviews are how we share context, catch mistakes early and keep the codebase consistent, not a gate to get through.'),
    h2('Before you ask for a review'),
    k.checkbox('The change does one thing and the description says why', true),
    k.checkbox('Tests cover the new behaviour and pass locally', true),
    k.checkbox('Screenshots or a recording for anything visual', false),
    h2('Running the checks'),
    k.col({ padding: '16px', borderRadius: '8px', backgroundColor: '#1c1917', gap: '4px', alignSelf: 'stretch' }, ...['pnpm install', 'pnpm lint', 'pnpm test --changed'].map((l) => k.text(l, 13, { color: '#e7e5e4', fontFamily: 'Menlo, monospace' }))),
    p('Reviewers aim to respond within one working day. If a review is blocking you, say so in the team channel.'));
  const rail = k.col({ width: '240px', paddingTop: '56px', gap: '10px', flexShrink: 0 },
    k.text('On this page', 12, { color: t.muted, fontWeight: 600, fontFamily: ui }),
    ...['Before you ask for a review', 'Running the checks', 'Giving feedback', 'Approving'].map((w, i) => k.text(w, 13, { color: i === 0 ? t.primary : t.muted, fontFamily: ui })),
    k.box({ height: '16px' }),
    k.name('Card', card(k, { padding: '14px', gap: '10px', alignSelf: 'stretch' },
      k.row({ gap: '8px' }, face(k, 'AM', 24, '#bbf7d0', '#166534'), k.text('Ana Moreno', 13, { fontWeight: 600, fontFamily: ui }), k.text('1d', 12, { color: t.faint, fontFamily: ui })),
      k.text('Should we link the PR template from here?', 13, { whiteSpace: 'normal', fontFamily: ui }),
      k.name('Input', k.is('field', k.input({ h: 32, placeholder: 'Reply…', radius: 6 }))),
      k.text('Resolve', 12, { color: t.muted, fontFamily: ui }))));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, side,
    k.col({ ...fx }, top, k.row({ gap: '56px', paddingLeft: '72px', alignItems: 'flex-start', alignSelf: 'stretch' }, doc, rail)));
});

// 5. Analytics, dark slate.
const analytics = () => frame('Analytics', 1440, 900, slate, (k) => {
  const { t } = k;
  const panel = { backgroundColor: '#0f172a' };
  const kpi = (label: string, value: string, delta: string, up: boolean, spark: number[]) => card(k, { padding: '18px', gap: '8px', ...fx, ...panel },
    k.text(label, 13, { color: t.muted }),
    k.row({ gap: '10px', alignItems: 'baseline' }, k.text(value, 28, { fontWeight: 600 }), k.text(delta, 13, { color: up ? '#34d399' : '#f87171', fontWeight: 500 })),
    k.row({ height: '28px', gap: '3px', alignItems: 'flex-end', alignSelf: 'stretch' }, ...spark.map((s) => k.box({ ...fx, height: `${s}px`, borderRadius: '1px', backgroundColor: up ? 'rgba(52,211,153,0.5)' : 'rgba(248,113,113,0.5)' }))));
  const days = [42, 48, 45, 52, 60, 58, 49, 55, 63, 70, 66, 61, 72, 78, 74, 69, 80, 86, 83, 77, 88, 92, 85, 90, 97, 101, 95, 99, 108, 112];
  const rail = k.col({ width: '64px', alignSelf: 'stretch', alignItems: 'center', paddingTop: '18px', gap: '22px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
    k.box({ width: '28px', height: '28px', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg, #38bdf8, #6366f1)' }),
    k.icon(I.chart, 20, t.text), k.icon(I.activity, 20), k.icon(I.users, 20), k.icon('globe', 20), k.icon('settings', 20));
  const head = k.row({ gap: '12px', alignSelf: 'stretch' },
    k.col({ gap: '2px' }, k.text('Traffic', 24, { fontWeight: 600 }), k.text('acme.com · updated 2 min ago', 13, { color: t.muted })),
    k.box({ width: '8px' }),
    select(k, 'acme.com', { w: '180px', h: 36, lead: 'globe' }),
    grow(k),
    k.segmented(['24h', '7d', '30d', '90d'], 2),
    k.row({ gap: '8px' }, k.toggle(false), k.text('Compare', 13, { color: t.muted })),
    iconBtn(k, I.download, { size: 36 }),
    k.is('button', k.primary('Add report', { h: 36, size: 13, lead: 'plus' })));
  const chart = card(k, { padding: '20px', gap: '16px', alignSelf: 'stretch', ...panel },
    k.row({ gap: '16px', alignSelf: 'stretch' }, k.text('Unique visitors', 15, { fontWeight: 600 }), grow(k), k.row({ gap: '6px' }, k.dot(t.primary), k.text('This period', 12, { color: t.muted })), k.row({ gap: '6px' }, k.dot('#334155'), k.text('Previous', 12, { color: t.muted }))),
    k.row({ height: '220px', gap: '6px', alignItems: 'flex-end', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, ...days.map((d) => k.box({ ...fx, height: `${Math.round(d * 1.8)}px`, borderRadius: '3px 3px 0px 0px', backgroundColor: 'rgba(56,189,248,0.55)' }))),
    k.row({ justifyContent: 'space-between', alignSelf: 'stretch' }, ...['Nov 6', 'Nov 13', 'Nov 20', 'Nov 27', 'Dec 5'].map((d) => k.text(d, 11, { color: t.faint }))));
  const pageRow = (path: string, views: string, pct: number) => k.row({ height: '34px', paddingInline: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundImage: `linear-gradient(90deg, rgba(56,189,248,0.14) ${pct}%, transparent ${pct}%)` }, k.text(path, 13), grow(k), k.text(views, 13, { color: t.muted }));
  const pages = card(k, { padding: '20px', gap: '6px', ...fx, ...panel },
    k.row({ alignSelf: 'stretch', paddingBottom: '8px' }, k.text('Top pages', 15, { fontWeight: 600 }), grow(k), k.text('Visitors', 12, { color: t.faint })),
    pageRow('/', '18.4k', 100), pageRow('/pricing', '7.9k', 43), pageRow('/blog/shipping-faster', '5.2k', 28), pageRow('/docs/getting-started', '3.8k', 21), pageRow('/changelog', '2.1k', 11),
    k.text('View all pages', 13, { color: t.primary, marginTop: '6px' }));
  const source = (dot: string, name: string, pct: number) => k.col({ gap: '6px', alignSelf: 'stretch' },
    k.row({ gap: '8px', alignSelf: 'stretch' }, k.dot(dot), k.text(name, 13), grow(k), k.text(`${pct}%`, 13, { color: t.muted })), bar(k, pct * 2.5, dot, t.line, 4));
  const sources = card(k, { padding: '20px', gap: '14px', ...fx, ...panel },
    k.row({ alignSelf: 'stretch', gap: '16px' }, k.text('Sources', 15, { fontWeight: 600 }), grow(k), k.text('Channels', 12, { fontWeight: 600 }), k.text('Referrers', 12, { color: t.faint }), k.text('Campaigns', 12, { color: t.faint })),
    source('#38bdf8', 'Direct', 38), source('#a78bfa', 'Organic search', 31), source('#34d399', 'Social', 14), source('#fbbf24', 'Referral', 11), source('#f472b6', 'Email', 6));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, rail,
    k.col({ ...fx, padding: '28px 32px', gap: '20px' }, head,
      k.row({ gap: '16px', alignSelf: 'stretch' }, kpi('Visitors', '48.2k', '+12.4%', true, [8, 10, 9, 12, 14, 13, 16, 18, 17, 20, 22, 24]), kpi('Pageviews', '131k', '+8.0%', true, [10, 12, 11, 13, 12, 15, 16, 15, 18, 19, 18, 21]), kpi('Bounce rate', '41%', '+2.1%', false, [14, 12, 15, 16, 14, 17, 18, 16, 19, 18, 20, 21]), kpi('Avg. visit', '3m 12s', '+9s', true, [12, 14, 13, 12, 15, 16, 15, 17, 16, 18, 19, 18])),
      chart,
      k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'stretch' }, pages, sources)));
});

// 6. Banking home, mobile.
const bankingHome = () => frame('Banking home', 390, 844, navy, (k) => {
  const { t } = k;
  const action = (ic: string, words: string) => k.is('maybe', k.col({ alignItems: 'center', gap: '8px', width: '72px' },
    k.row({ width: '52px', height: '52px', borderRadius: '999px', backgroundColor: t.field, border: `1px solid ${t.line}`, justifyContent: 'center' }, k.icon(ic, 20, t.primary)),
    k.text(words, 12, { fontWeight: 500 })));
  const tx = (logo: string, tint: string, name: string, when: string, amount: string, plus = false) => k.row({ height: '60px', gap: '12px', alignSelf: 'stretch' },
    k.row({ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: tint, justifyContent: 'center', flexShrink: 0 }, k.text(logo, 15, { color: '#ffffff', fontWeight: 700 })),
    k.col({ gap: '2px', ...fx }, k.text(name, 15, { fontWeight: 500 }), k.text(when, 13, { color: t.muted })),
    k.text(amount, 15, { fontWeight: 600, color: plus ? '#0f8a4f' : t.text }));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.col({ paddingInline: '20px', gap: '20px', alignSelf: 'stretch', flexGrow: 1 },
      k.row({ height: '52px', gap: '12px', alignSelf: 'stretch' }, face(k, 'SK', 36, '#dbe4f6', t.primary),
        k.col({}, k.text('Good morning', 12, { color: t.muted }), k.text('Sam Kim', 16, { fontWeight: 600 })), grow(k),
        iconBtn(k, 'bell', { size: 40, radius: 999, bg: t.field })),
      k.col({ padding: '20px', gap: '14px', borderRadius: '20px', backgroundImage: 'linear-gradient(135deg, #0b3d91, #1e5bd6)', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Total balance', 13, { color: '#c7d6f5' }), grow(k), iconBtn(k, 'eye', { size: 28, radius: 999, border: false, color: '#c7d6f5', icon: 16 })),
        k.text('$12,480.32', 34, { color: '#ffffff', fontWeight: 700 }),
        k.row({ gap: '8px' }, k.tag('Checking •• 4821', '#ffffff', 'rgba(255,255,255,0.16)', { h: 26 }), k.text('+$1,240 this month', 12, { color: '#a7f3d0' }))),
      k.row({ justifyContent: 'space-between', alignSelf: 'stretch' }, action('send', 'Send'), action('download', 'Request'), action(I.file, 'Pay bills'), action('more', 'More')),
      k.col({ alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch', height: '32px' }, k.text('Recent activity', 16, { fontWeight: 600 }), grow(k), k.text('See all', 14, { color: t.primary, fontWeight: 500 })),
        tx('B', '#16a34a', 'Blue Bottle Coffee', 'Today · Card', '−$6.75'),
        tx('A', '#0f172a', 'Acme Corp payroll', 'Yesterday · Direct deposit', '+$3,120.00', true),
        tx('S', '#ef4444', 'Safeway', 'Dec 4 · Card', '−$84.12'),
        tx('L', '#7c3aed', 'Lyft', 'Dec 3 · Card', '−$18.40')),
      k.row({ padding: '14px', gap: '12px', borderRadius: '14px', backgroundColor: t.soft, alignSelf: 'stretch' },
        k.icon('star', 20, t.primary),
        k.col({ ...fx, gap: '2px' }, k.text('Earn 4.10% APY on savings', 14, { fontWeight: 600 }), k.text('Open a high-yield account', 13, { color: t.primary, fontWeight: 500 }))),
      grow(k)),
    tabBar(k, [['home', 'Home'], [I.card, 'Cards'], ['send', 'Pay'], [I.chart, 'Insights'], ['user', 'Profile']], 0, { bg: t.field }));
});

// 7. Stock detail, mobile dark.
const stockDetail = () => frame('Stock detail', 390, 844, themes.dark, (k) => {
  const { t } = k;
  const green = '#22c55e';
  const pts = [30, 34, 31, 36, 40, 38, 42, 41, 46, 44, 48, 52, 50, 47, 53, 57, 55, 60, 58, 63, 61, 66, 70, 68, 72, 69, 74, 78, 76, 80, 84, 82, 86, 90, 88, 92, 95, 93, 97, 100];
  const kv = (key: string, value: string) => k.row({ height: '30px', alignSelf: 'stretch' }, k.text(key, 13, { color: t.muted }), grow(k), k.text(value, 13, { fontWeight: 500 }));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '44px', paddingInline: '20px', gap: '16px', alignSelf: 'stretch' }, k.icon('arrowLeft', 22, t.text), grow(k), k.icon(I.bookmark, 20, t.text), k.icon(I.share, 20, t.text)),
    k.col({ paddingInline: '20px', gap: '6px', alignSelf: 'stretch' },
      k.text('AAPL', 13, { color: t.muted, fontWeight: 600 }),
      k.text('Apple Inc.', 22, { fontWeight: 600 }),
      k.text('$231.48', 34, { fontWeight: 700 }),
      k.row({ gap: '8px' }, k.tag('+2.14 (0.93%)', green, 'rgba(34,197,94,0.14)', { h: 24, radius: 6 }), k.text('Today', 13, { color: t.muted }))),
    k.row({ height: '170px', gap: '2px', alignItems: 'flex-end', paddingInline: '20px', marginTop: '16px', alignSelf: 'stretch' },
      ...pts.map((p) => k.box({ ...fx, height: `${Math.round(p * 1.6)}px`, backgroundImage: 'linear-gradient(180deg, rgba(34,197,94,0.55), rgba(34,197,94,0.02))', borderTop: `2px solid ${green}` }))),
    k.row({ gap: '4px', paddingInline: '20px', paddingBlock: '14px', alignSelf: 'stretch', justifyContent: 'space-between' },
      ...['1D', '1W', '1M', '3M', '1Y', 'ALL'].map((w, i) => k.row({ height: '30px', paddingInline: '12px', borderRadius: '8px', backgroundColor: i === 0 ? t.soft : 'transparent', justifyContent: 'center' }, k.text(w, 13, { color: i === 0 ? t.text : t.muted, fontWeight: 600 })))),
    k.col({ paddingInline: '20px', gap: '16px', alignSelf: 'stretch' },
      card(k, { padding: '16px', gap: '10px', alignSelf: 'stretch', backgroundColor: t.field },
        k.text('Your position', 14, { fontWeight: 600 }),
        k.row({ alignSelf: 'stretch' },
          k.col({ ...fx, gap: '2px' }, k.text('Shares', 12, { color: t.muted }), k.text('12.5', 16, { fontWeight: 600 })),
          k.col({ ...fx, gap: '2px' }, k.text('Market value', 12, { color: t.muted }), k.text('$2,893.50', 16, { fontWeight: 600 })),
          k.col({ ...fx, gap: '2px' }, k.text('Total return', 12, { color: t.muted }), k.text('+$412.10', 16, { fontWeight: 600, color: green })))),
      k.text('Stats', 16, { fontWeight: 600 }),
      k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ ...fx }, kv('Open', '229.10'), kv('High', '232.05'), kv('Low', '228.64')),
        k.col({ ...fx }, kv('Mkt cap', '3.52T'), kv('P/E', '35.2'), kv('Div yield', '0.43%')))),
    grow(k),
    k.row({ gap: '12px', paddingInline: '20px', paddingTop: '12px', paddingBottom: '34px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
      k.is('button', k.outline('Sell', { h: 50, radius: 14, w: '169px', size: 16, weight: 600 })),
      k.is('button', k.row({ width: '169px', height: '50px', borderRadius: '14px', backgroundColor: green, justifyContent: 'center', flexShrink: 0 }, k.text('Buy', 16, { color: '#052e16', fontWeight: 600 })))));
});

// 8. Crypto wallet, send form.
const cryptoSend = () => frame('Crypto send', 390, 844, violet, (k) => {
  const { t } = k;
  const recent = (initials: string, bg: string, words: string) => k.row({ height: '34px', gap: '8px', paddingLeft: '4px', paddingRight: '12px', borderRadius: '999px', border: `1px solid ${t.line}`, flexShrink: 0 }, face(k, initials, 26, bg, '#ffffff'), k.text(words, 13));
  const line = (key: string, value: string, strong = false) => k.row({ height: '28px', alignSelf: 'stretch' }, k.text(key, 14, { color: t.muted }), grow(k), k.text(value, 14, { fontWeight: strong ? 600 : 400 }));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '48px', paddingInline: '20px', alignSelf: 'stretch' }, k.icon('arrowLeft', 22, t.text), grow(k), k.text('Send', 17, { fontWeight: 600 }), grow(k), k.icon(I.qr, 22, t.text)),
    k.col({ paddingInline: '20px', paddingTop: '12px', gap: '18px', alignSelf: 'stretch', flexGrow: 1 },
      k.is('maybe', k.row({ padding: '12px', gap: '12px', borderRadius: '16px', backgroundColor: t.field, border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.row({ width: '40px', height: '40px', borderRadius: '999px', backgroundColor: '#627eea', justifyContent: 'center' }, k.text('Ξ', 18, { color: '#ffffff', fontWeight: 700 })),
        k.col({ ...fx, gap: '2px' }, k.text('Ethereum', 15, { fontWeight: 600 }), k.text('Balance 2.4817 ETH', 13, { color: t.muted })),
        k.icon('chevronDown', 18))),
      k.col({ gap: '8px', alignSelf: 'stretch' },
        k.text('To', 13, { color: t.muted, fontWeight: 500 }),
        k.is('field', k.input({ h: 52, radius: 14, placeholder: 'Address or ENS name', trail: I.qr })),
        k.row({ gap: '8px' }, recent('LM', '#ec4899', 'lena.eth'), recent('0x', '#334155', '0x8f3…a21c'), recent('KO', '#14b8a6', 'kofi.eth'))),
      k.col({ gap: '8px', alignSelf: 'stretch' },
        k.text('Amount', 13, { color: t.muted, fontWeight: 500 }),
        k.is('field', k.col({ padding: '16px', gap: '6px', borderRadius: '16px', backgroundColor: t.field, border: `1px solid ${t.primary}`, alignSelf: 'stretch' },
          k.row({ gap: '6px', alignSelf: 'stretch' }, k.text('0.50', 34, { fontWeight: 600 }), k.box({ width: '2px', height: '34px', backgroundColor: t.primary, flexShrink: 0 }), k.text('ETH', 18, { color: t.muted, fontWeight: 500 }), grow(k),
            k.is('button', k.row({ height: '28px', paddingInline: '12px', borderRadius: '999px', backgroundColor: t.soft, justifyContent: 'center', flexShrink: 0 }, k.text('Max', 13, { color: '#b9a8ff', fontWeight: 600 })))),
          k.row({ gap: '6px' }, k.text('≈ $1,742.18', 14, { color: t.muted }), k.icon(I.swap, 14))))),
      k.col({ padding: '14px 16px', gap: '2px', borderRadius: '16px', backgroundColor: t.soft, alignSelf: 'stretch' },
        line('Network fee', '~$2.14 · Standard'),
        line('Arrives in', '~30 seconds'),
        rule(k, { marginBlock: '6px' }),
        line('Total', '0.5006 ETH', true)),
      k.row({ gap: '10px', padding: '12px 14px', borderRadius: '12px', border: '1px solid rgba(251,191,36,0.35)', backgroundColor: 'rgba(251,191,36,0.08)', alignItems: 'flex-start', alignSelf: 'stretch' },
        k.icon('info', 16, '#fbbf24'), k.text('Only send ETH on Ethereum mainnet to this address.', 13, { color: '#fde68a', whiteSpace: 'normal' })),
      grow(k),
      k.is('button', k.primary('Review send', { h: 54, radius: 16, size: 16, weight: 600 })),
      k.box({ height: '24px' })));
});

// 9. Insurance claim form.
const insuranceClaim = () => frame('Insurance claim', 1280, 900, themes.light, (k) => {
  const { t } = k;
  const step = (n: number, words: string, state: 'done' | 'on' | 'todo') => k.row({ gap: '10px', flexShrink: 0 },
    k.row({ width: '28px', height: '28px', borderRadius: '999px', justifyContent: 'center', backgroundColor: state === 'todo' ? t.field : t.primary, border: state === 'todo' ? `1px solid ${t.line}` : 'none' },
      state === 'done' ? k.icon('check', 14, '#ffffff') : k.text(String(n), 13, { color: state === 'todo' ? t.muted : '#ffffff', fontWeight: 600 })),
    k.text(words, 14, { color: state === 'todo' ? t.muted : t.text, fontWeight: 500 }));
  const link = (on: boolean) => k.box({ ...fx, height: '1px', backgroundColor: on ? t.primary : t.line });
  const nav = k.row({ height: '64px', paddingInline: '40px', gap: '32px', backgroundColor: t.field, borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '10px' }, k.icon(I.shield, 22, t.primary), k.text('Harbor Insurance', 16, { fontWeight: 700 })),
    k.text('Policies', 14, { color: t.muted }), k.text('Claims', 14, { fontWeight: 600 }), k.text('Payments', 14, { color: t.muted }), k.text('Help', 14, { color: t.muted }),
    grow(k), face(k, 'DW', 32, '#dbeafe', '#1d4ed8'));
  const form = k.name('Card', card(k, { width: '720px', padding: '32px', gap: '22px', flexShrink: 0 },
    k.col({ gap: '4px' },
      k.row({ gap: '6px' }, k.text('Claims', 13, { color: t.muted }), k.icon('chevronRight', 12, t.faint), k.text('New claim', 13, { color: t.muted })),
      k.text('File a claim', 26, { fontWeight: 600 }),
      k.text('Auto policy HB-204-118 · 2022 Subaru Outback', 14, { color: t.muted })),
    k.name('Stepper', k.row({ gap: '12px', alignSelf: 'stretch' }, step(1, 'Policy', 'done'), link(true), step(2, 'Incident', 'on'), link(false), step(3, 'Photos', 'todo'), link(false), step(4, 'Review', 'todo'))),
    rule(k),
    two(k,
      k.labelled('Date of incident', k.name('Date picker', k.is('maybe', k.input({ value: '12/03/2026', trail: 'calendar' })))),
      k.labelled('Time', k.name('Time picker', k.is('maybe', k.input({ value: '4:30 PM', trail: I.clock }))))),
    k.labelled('What happened?', k.name('Select', select(k, 'Collision with another vehicle'))),
    k.labelled('Where did it happen?', k.name('Input', k.is('field', k.input({ lead: I.pin, value: 'Market St and 5th St, San Francisco, CA' })))),
    k.col({ gap: '8px', alignSelf: 'stretch' }, k.label('Was anyone injured?'), k.row({ gap: '24px' }, radio(k, 'No', true), radio(k, 'Yes'), radio(k, 'Not sure'))),
    k.labelled('Police report number', k.name('Input', k.is('field', k.input({ placeholder: 'e.g. SF-2026-118342' }))), k.text('Optional. You can add it later.', 12, { color: t.muted })),
    k.labelled('Describe what happened', k.name('Textarea', area(k, 'In your own words: where you were going, what the other driver did, road conditions…', 112))),
    rule(k),
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.name('Button', k.is('button', k.ghost('Save and exit', { h: 40 }))),
      grow(k),
      k.name('Button', k.is('button', k.outline('Back', { h: 40, lead: 'arrowLeft' }))),
      k.name('Button', k.is('button', k.primary('Continue', { h: 40, trail: 'arrowRight' }))))));
  const kv = (key: string, value: string) => k.row({ height: '28px', alignSelf: 'stretch' }, k.text(key, 13, { color: t.muted }), grow(k), k.text(value, 13, { fontWeight: 500 }));
  const aside = k.col({ width: '300px', gap: '16px', flexShrink: 0 },
    k.name('Card', card(k, { padding: '20px', gap: '6px', alignSelf: 'stretch' },
      k.row({ gap: '8px', paddingBottom: '6px' }, k.text('Your policy', 14, { fontWeight: 600 }), k.tag('Active')),
      kv('Policy', 'HB-204-118'), kv('Collision deductible', '$500'), kv('Rental cover', '$40 / day'), kv('Renews', 'Mar 1, 2027'))),
    k.name('Card', card(k, { padding: '20px', gap: '12px', alignSelf: 'stretch', backgroundColor: '#f8fafc' },
      k.text('Need a hand?', 14, { fontWeight: 600 }),
      k.text('Our claims team is here 24/7. Most claims are reviewed within 2 business days.', 13, { color: t.muted, whiteSpace: 'normal' }),
      k.name('Button', k.is('button', k.outline('Chat with an agent', { h: 36, size: 13, lead: I.message }))),
      k.text('or call 1-800-555-0199', 13, { color: t.muted }))));
  return k.col({ alignSelf: 'stretch', flexGrow: 1, backgroundColor: '#f8fafc' }, nav,
    k.row({ gap: '32px', paddingTop: '32px', justifyContent: 'center', alignItems: 'flex-start', alignSelf: 'stretch' }, form, aside));
});

// 10. Doctor booking, mobile.
const doctorBooking = () => frame('Doctor booking', 390, 844, mint, (k) => {
  const { t } = k;
  const day = (dow: string, n: string, on = false, off = false) => k.col({ width: '58px', height: '72px', borderRadius: '14px', alignItems: 'center', justifyContent: 'center', gap: '4px', backgroundColor: on ? t.primary : t.field, border: on ? 'none' : `1px solid ${t.line}`, opacity: off ? 0.45 : 1, flexShrink: 0 },
    k.text(dow, 12, { color: on ? '#cdeee8' : t.muted }), k.text(n, 18, { color: on ? '#ffffff' : t.text, fontWeight: 600 }));
  const slot = (w: string, on = false, off = false) => k.row({ width: '108px', height: '40px', justifyContent: 'center', borderRadius: '10px', border: on ? `1.5px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: on ? t.soft : t.field, opacity: off ? 0.45 : 1, flexShrink: 0 },
    k.text(w, 14, { color: on ? t.primary : t.text, fontWeight: 500, textDecoration: off ? 'line-through' : 'none' }));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '48px', paddingInline: '20px', alignSelf: 'stretch' }, k.icon('arrowLeft', 22, t.text), grow(k), k.text('Book a visit', 17, { fontWeight: 600 }), grow(k), k.icon('more', 22, t.text)),
    k.col({ paddingInline: '20px', paddingTop: '8px', gap: '18px', alignSelf: 'stretch', flexGrow: 1 },
      card(k, { padding: '16px', gap: '14px', alignSelf: 'stretch', borderRadius: '16px' },
        k.row({ gap: '14px', alignSelf: 'stretch' }, face(k, 'EC', 56, '#ccebe5', t.primary),
          k.col({ ...fx, gap: '3px' }, k.text('Dr. Elena Cruz', 17, { fontWeight: 600 }), k.text('Family medicine · 12 yrs', 13, { color: t.muted }),
            k.row({ gap: '6px' }, k.icon('star', 14, '#f59e0b'), k.text('4.9', 13, { fontWeight: 600 }), k.text('(312 reviews)', 13, { color: t.muted })))),
        k.row({ gap: '8px' }, k.tag('In network', '#0f766e', '#d5f0ea'), k.tag('Speaks Spanish', '#475569', '#eef2f1'))),
      k.segmented(['In person', 'Video visit'], 0),
      k.col({ gap: '12px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('December 2026', 16, { fontWeight: 600 }), grow(k), k.row({ gap: '18px' }, k.icon('<path d="m15 18-6-6 6-6" />', 18, t.faint), k.icon('chevronRight', 18, t.text))),
        k.row({ justifyContent: 'space-between', alignSelf: 'stretch' }, day('Mon', '7', false, true), day('Tue', '8', true), day('Wed', '9'), day('Thu', '10'), day('Fri', '11'))),
      k.col({ gap: '12px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Available times', 16, { fontWeight: 600 }), grow(k), k.text('Pacific time', 13, { color: t.muted })),
        k.row({ gap: '9px', flexWrap: 'wrap', alignSelf: 'stretch' }, slot('8:30 AM'), slot('9:15 AM', false, true), slot('10:00 AM', true), slot('11:45 AM'), slot('1:30 PM'), slot('3:00 PM'))),
      k.labelled('Reason for visit', k.is('field', k.input({ h: 48, radius: 12, placeholder: 'e.g. annual check-up, sore throat' }))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.icon(I.shield, 18, t.primary),
        k.col({ ...fx, gap: '1px' }, k.text('Blue Shield PPO', 14, { fontWeight: 500 }), k.text('Member ID ending 2231', 12, { color: t.muted })),
        k.text('Change', 14, { color: t.primary, fontWeight: 600 })),
      grow(k),
      k.is('button', k.primary('Book Tue, Dec 8 at 10:00 AM', { h: 52, radius: 14, size: 16, weight: 600 })),
      k.box({ height: '26px' })));
});

// 11. Event page with registration.
const eventRegistration = () => frame('Event registration', 1280, 960, mono, (k) => {
  const { t } = k;
  const info = (ic: string, a: string, b: string) => k.row({ gap: '12px' }, k.row({ width: '40px', height: '40px', borderRadius: '10px', border: `1px solid ${t.line}`, justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 18, t.text)), k.col({ gap: '2px' }, k.text(a, 14, { fontWeight: 600 }), k.text(b, 13, { color: t.muted })));
  const ticket = (name: string, price: string, note: string, n: number | null, extra = '') => k.row({ padding: '14px', gap: '12px', borderRadius: '10px', border: `1px solid ${n ? t.text : t.line}`, alignSelf: 'stretch' },
    k.col({ gap: '2px', ...fx }, k.row({ gap: '8px' }, k.text(name, 14, { fontWeight: 600 }), extra), k.text(note, 12, { color: t.muted })),
    k.text(price, 14, { fontWeight: 600, color: n === null ? t.faint : t.text }), n === null ? '' : stepper(k, n, { h: 28 }));
  const nav = k.row({ height: '60px', paddingInline: '40px', gap: '28px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '8px' }, k.box({ width: '22px', height: '22px', borderRadius: '999px', backgroundColor: t.text }), k.text('Gather', 16, { fontWeight: 700 })),
    k.text('Explore', 14, { color: t.muted }), k.text('Calendar', 14, { color: t.muted }), grow(k), k.text('Create event', 14, { fontWeight: 500 }), face(k, 'NB', 30, '#e4e4e7', '#18181b'));
  const left = k.col({ width: '640px', gap: '20px', flexShrink: 0 },
    k.col({ height: '300px', borderRadius: '16px', padding: '28px', justifyContent: 'flex-end', backgroundImage: 'linear-gradient(135deg, #f97316, #db2777)', alignSelf: 'stretch' },
      k.text('CONFIG', 64, { color: '#ffffff', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: '64px' }), k.text('SUMMIT 2027', 22, { color: '#ffe4e6', fontWeight: 600, letterSpacing: '0.12em' })),
    k.row({ gap: '6px' }, k.tag('In person', '#18181b', '#f4f4f5'), k.tag('Design', '#7c2d12', '#ffedd5'), k.tag('Engineering', '#1e3a8a', '#dbeafe')),
    k.text('Config Summit 2027', 34, { fontWeight: 700 }),
    info('calendar', 'Thursday, March 18, 2027', '9:00 AM – 6:00 PM PT'),
    info(I.pin, 'Fort Mason Center', '2 Marina Blvd, San Francisco'),
    k.row({ gap: '10px', alignSelf: 'stretch', paddingBlock: '12px', borderTop: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}` },
      face(k, 'FL', 32, '#18181b', '#ffffff'), k.col({ ...fx }, k.text('Hosted by Figure Labs', 14, { fontWeight: 500 }), k.text('42 past events', 12, { color: t.muted })),
      k.is('button', k.outline('Follow', { h: 32, size: 13 }))),
    k.text('About', 16, { fontWeight: 600 }),
    k.text('A day of talks and workshops on building design tools, design systems and the craft of shipping interfaces. Lunch, coffee and an evening party at the pier are included.', 15, { color: '#3f3f46', whiteSpace: 'normal', lineHeight: '24px' }));
  const form = card(k, { width: '440px', padding: '24px', gap: '14px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
    k.text('Registration', 20, { fontWeight: 600 }),
    ticket('General admission', '$349', 'Talks, lunch and the evening party', 1),
    ticket('Student', '$99', 'Student ID needed at the door', 0),
    ticket('Workshop add-on', '$149', 'Hands-on session, March 17', null, k.tag('Sold out', '#b91c1c', '#fee2e2', { h: 20, size: 11 })),
    rule(k),
    k.text('Your details', 14, { fontWeight: 600 }),
    two(k, k.labelled('First name', k.is('field', k.input({ value: 'Noor' }))), k.labelled('Last name', k.is('field', k.input({ placeholder: 'Last name' })))),
    k.labelled('Email', k.is('email', k.input({ placeholder: 'you@company.com' }))),
    k.labelled('Dietary needs', select(k, 'None', { placeholder: true })),
    k.text('Have a promo code?', 13, { fontWeight: 500, textDecoration: 'underline' }),
    rule(k),
    k.row({ alignSelf: 'stretch' }, k.text('Total', 15, { fontWeight: 500 }), grow(k), k.text('$349.00', 15, { fontWeight: 700 })),
    k.is('button', k.primary('Register · $349.00', { h: 48, size: 15, weight: 600 })),
    k.text('By registering you agree to the code of conduct.', 12, { color: t.muted }));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, nav,
    k.row({ gap: '48px', paddingTop: '32px', justifyContent: 'center', alignItems: 'flex-start', alignSelf: 'stretch' }, left, form));
});

// 12. Course player.
const coursePlayer = () => frame('Course player', 1440, 900, themes.light, (k) => {
  const { t } = k;
  const lesson = (words: string, mins: string, state: 'done' | 'on' | 'todo') => k.name('List item', k.row({ height: '46px', gap: '12px', paddingInline: '20px', alignSelf: 'stretch', backgroundColor: state === 'on' ? '#eff6ff' : 'transparent', borderLeft: `3px solid ${state === 'on' ? t.primary : 'transparent'}` },
    state === 'done' ? k.icon(I.checkCircle, 18, '#16a34a') : k.icon(state === 'on' ? 'play' : I.video, 16, state === 'on' ? t.primary : t.faint),
    k.text(words, 14, { color: state === 'todo' ? t.muted : t.text, fontWeight: state === 'on' ? 600 : 400 }), grow(k), k.text(mins, 12, { color: t.faint })));
  const module = (words: string, count: string, open = false) => k.row({ height: '52px', paddingInline: '20px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#f9fafb', borderTop: `1px solid ${t.line}`, borderBottom: open ? `1px solid ${t.line}` : 'none' },
    k.col({ ...fx, gap: '1px' }, k.text(words, 14, { fontWeight: 600 }), k.text(count, 12, { color: t.muted })), k.icon(open ? 'chevronDown' : 'chevronRight', 16));
  const top = k.row({ height: '60px', paddingInline: '24px', gap: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '8px' }, k.box({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: '#111827' }), k.text('Lumen Academy', 15, { fontWeight: 700 })),
    k.box({ width: '1px', height: '24px', backgroundColor: t.line }),
    k.text('Product Design Foundations', 14, { color: t.muted }),
    grow(k),
    k.col({ gap: '6px', width: '180px' }, k.text('42% complete', 12, { color: t.muted }), bar(k, 42, '#16a34a', t.soft, 6)),
    k.name('Button', k.is('maybe', k.row({ height: '36px', gap: '8px', paddingInline: '14px', borderRadius: '8px', border: `1px solid ${t.line}`, opacity: 0.5, flexShrink: 0 }, k.icon('lock', 14), k.text('Get certificate', 13, { fontWeight: 500 })))),
    face(k, 'TS', 32, '#fde68a', '#92400e'));
  const video = k.col({ height: '500px', borderRadius: '12px', overflow: 'clip', backgroundImage: 'linear-gradient(135deg, #334155, #0f172a)', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'stretch', flexShrink: 0 },
    k.box({ height: '48px' }),
    k.name('Play button', iconBtn(k, 'play', { size: 72, radius: 999, border: false, bg: 'rgba(255,255,255,0.92)', color: '#0f172a', icon: 26 })),
    k.col({ alignSelf: 'stretch', paddingBlock: '12px', paddingInline: '16px', gap: '10px', backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.6), rgba(0,0,0,0))' },
      bar(k, 34, '#ffffff', 'rgba(255,255,255,0.3)', 4),
      k.row({ gap: '18px', alignSelf: 'stretch' }, k.icon('play', 18, '#ffffff'), k.icon(I.volume, 18, '#ffffff'), k.text('04:12 / 12:30', 13, { color: '#ffffff' }), grow(k),
        k.text('CC', 12, { color: '#ffffff', fontWeight: 700 }), k.text('1x', 13, { color: '#ffffff' }), k.icon('settings', 18, '#ffffff'), k.icon(I.maximize, 18, '#ffffff'))));
  const note = (time: string, words: string) => k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' }, k.tag(time, t.primary, '#dbeafe', { radius: 4 }), k.text(words, 14, { whiteSpace: 'normal', ...fx }));
  const main = k.col({ ...fx, paddingBlock: '24px', paddingInline: '32px', gap: '20px' },
    video,
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.col({ gap: '2px' }, k.text('Module 3 · Lesson 4', 13, { color: t.muted }), k.text('Designing for touch', 22, { fontWeight: 600 })),
      grow(k),
      k.name('Button', k.is('button', k.outline('Mark as complete', { h: 38, lead: 'check' }))),
      k.name('Button', k.is('button', k.primary('Next lesson', { h: 38, trail: 'arrowRight' })))),
    k.name('Tabs', k.tabs(['Overview', 'Notes', 'Questions', 'Resources'], 1)),
    k.row({ gap: '10px', alignSelf: 'stretch' },
      k.col({ ...fx }, k.name('Input', k.is('field', k.input({ placeholder: 'Add a note at 04:12…', lead: I.edit })))),
      k.name('Button', k.is('button', k.soft('Save note', { h: 40 })))),
    note('02:45', 'Minimum tap target is 44 × 44 pt on iOS and 48 × 48 dp on Android.'),
    note('03:30', 'Keep destructive actions out of the thumb zone.'));
  const side = k.col({ width: '400px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
    k.col({ padding: '20px', gap: '8px', alignSelf: 'stretch' }, k.text('Course content', 16, { fontWeight: 600 }), k.text('18 of 42 lessons · 6h 10m left', 13, { color: t.muted })),
    module('Module 2: Visual hierarchy', '6 of 6 · 48 min'),
    module('Module 3: Interaction', '3 of 7 · 1h 05m', true),
    lesson('3.1 Affordances', '8:12', 'done'), lesson('3.2 States and feedback', '11:40', 'done'), lesson('3.3 Motion with purpose', '9:05', 'done'),
    lesson('3.4 Designing for touch', '12:30', 'on'), lesson('3.5 Forms that work', '14:20', 'todo'), lesson('3.6 Errors and recovery', '10:02', 'todo'), lesson('3.7 Quiz', '5 questions', 'todo'),
    module('Module 4: Systems', '0 of 8 · 1h 32m'),
    module('Module 5: Shipping', '0 of 5 · 52 min'));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, top, k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, main, side));
});

// 13. Quiz, mobile Material.
const quiz = () => frame('Quiz', 390, 844, themes.material, (k) => {
  const { t } = k;
  const option = (letter: string, words: string, on = false) => k.row({ minHeight: '60px', paddingBlock: '12px', paddingInline: '16px', gap: '14px', borderRadius: '12px', border: on ? `2px solid ${t.primary}` : '1px solid #cac4d0', backgroundColor: on ? t.soft : 'transparent', alignSelf: 'stretch' },
    k.row({ width: '32px', height: '32px', borderRadius: '999px', justifyContent: 'center', backgroundColor: on ? t.primary : 'transparent', border: on ? 'none' : '1px solid #cac4d0', flexShrink: 0 }, k.text(letter, 14, { color: on ? '#ffffff' : t.muted, fontWeight: 500 })),
    k.text(words, 16, { whiteSpace: 'normal', ...fx }));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '56px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch' }, k.icon('x', 24, t.text), k.col({ ...fx }, bar(k, 30, t.primary, '#e7e0ec', 8)), k.text('3 / 10', 14, { color: t.muted, fontWeight: 500 })),
    k.col({ paddingInline: '20px', paddingTop: '16px', gap: '16px', alignSelf: 'stretch', flexGrow: 1 },
      k.row({ gap: '8px' }, k.tag('Networking basics', t.primary, t.soft, { h: 26, radius: 8, size: 12 }), k.row({ height: '26px', gap: '4px', paddingInline: '8px', borderRadius: '8px', border: '1px solid #cac4d0' }, k.icon(I.clock, 13), k.text('02:14', 12, { color: t.muted }))),
      k.text('Question 3', 14, { color: t.muted, fontWeight: 500 }),
      k.text('Which HTTP status code means the server could not find the requested resource?', 22, { whiteSpace: 'normal', lineHeight: '30px' }),
      k.box({ height: '4px' }),
      option('A', '301 Moved Permanently'),
      option('B', '403 Forbidden'),
      option('C', '404 Not Found', true),
      option('D', '500 Internal Server Error'),
      grow(k),
      k.row({ alignSelf: 'stretch', paddingBottom: '36px' },
        k.text('Skip', 14, { color: t.primary, fontWeight: 500 }), grow(k),
        k.is('button', k.primary('Check answer', { h: 48, radius: 24, w: '180px', size: 15 })))));
});

// 14. Flight search and results.
const flightSearch = () => frame('Flight search', 1440, 900, sky, (k) => {
  const { t } = k;
  const place = (cap: string, value: string, w: string) => k.is('field', k.col({ width: w, height: '58px', justifyContent: 'center', gap: '2px', paddingInline: '16px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0 },
    k.text(cap, 12, { color: t.muted }), k.text(value, 15, { fontWeight: 500 })));
  const pick = (cap: string, value: string, w: string, ic: string) => k.is('maybe', k.row({ width: w, height: '58px', gap: '10px', paddingInline: '16px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0 },
    k.col({ gap: '2px', ...fx }, k.text(cap, 12, { color: t.muted }), k.text(value, 15, { fontWeight: 500 })), k.icon(ic, 18)));
  const tick = (words: string, on: boolean, price = '') => k.row({ alignSelf: 'stretch', height: '28px' }, k.checkbox(words, on), grow(k), k.text(price, 13, { color: t.muted }));
  const sort = (name: string, sub: string, on = false) => k.col({ ...fx, padding: '12px 16px', gap: '2px', borderRadius: '10px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: on ? t.soft : t.field },
    k.text(name, 14, { fontWeight: 600, color: on ? t.primary : t.text }), k.text(sub, 13, { color: t.muted }));
  const flight = (code: string, tint: string, air: string, dep: string, arr: string, dur: string, stops: [string, string, string], price: string, badge = '') => card(k, { flexDirection: 'row', alignItems: 'center', paddingBlock: '18px', paddingInline: '20px', gap: '20px', alignSelf: 'stretch' },
    k.row({ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: tint, justifyContent: 'center', flexShrink: 0 }, k.text(code, 13, { color: '#ffffff', fontWeight: 700 })),
    k.col({ width: '150px', gap: '2px' }, badge ? k.tag(badge, '#15803d', '#dcfce7', { h: 20, size: 11 }) : '', k.text(air, 14, { fontWeight: 500 }), k.text('Economy · 787-9', 12, { color: t.muted })),
    k.row({ gap: '14px' }, k.text(dep, 18, { fontWeight: 600 }), k.col({ width: '120px', alignItems: 'center', gap: '4px' }, k.text(dur, 12, { color: t.muted }), k.box({ height: '1px', alignSelf: 'stretch', backgroundColor: t.faint }), k.tag(stops[0], stops[1], stops[2], { h: 18, size: 11 })), k.text(arr, 18, { fontWeight: 600 })),
    k.text('SFO – HND', 13, { color: t.muted }),
    grow(k),
    k.col({ alignItems: 'flex-end', gap: '1px' }, k.text(price, 20, { fontWeight: 700 }), k.text('round trip', 12, { color: t.muted })),
    k.is('button', k.primary('Select', { h: 40, w: '96px' })));
  const nav = k.row({ height: '64px', paddingInline: '40px', gap: '28px', backgroundColor: t.field, borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '8px' }, k.icon(I.plane, 22, t.primary), k.text('Skyway', 18, { fontWeight: 700 })),
    k.text('Flights', 14, { fontWeight: 600, color: t.primary }), k.text('Hotels', 14, { color: t.muted }), k.text('Car rental', 14, { color: t.muted }),
    grow(k), k.text('USD', 14, { color: t.muted }), k.is('button', k.outline('Sign in', { h: 36, size: 13 })));
  const search = k.col({ padding: '20px', gap: '14px', backgroundColor: t.field, borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
    k.row({ gap: '6px' }, ...['Round trip', 'One way', 'Multi-city'].map((w, i) => k.row({ height: '30px', paddingInline: '12px', borderRadius: '999px', backgroundColor: i === 0 ? t.soft : 'transparent' }, k.text(w, 13, { color: i === 0 ? t.primary : t.muted, fontWeight: 500 })))),
    k.row({ gap: '8px', alignSelf: 'stretch' },
      place('From', 'San Francisco (SFO)', '250px'),
      iconBtn(k, I.swap, { size: 36, radius: 999, bg: t.field, icon: 16 }),
      place('To', 'Tokyo (HND)', '250px'),
      pick('Depart', 'Fri, Jan 16', '180px', 'calendar'),
      pick('Return', 'Sun, Jan 25', '180px', 'calendar'),
      pick('Travelers', '1 adult, Economy', '200px', 'chevronDown'),
      k.is('button', k.primary('Search', { h: 58, lead: 'search', size: 15, weight: 600 }))));
  const filters = k.col({ width: '260px', gap: '10px', flexShrink: 0 },
    k.row({ alignSelf: 'stretch' }, k.text('Filters', 16, { fontWeight: 600 }), grow(k), k.text('Reset', 13, { color: t.primary, fontWeight: 500 })),
    k.text('Stops', 13, { color: t.muted, fontWeight: 600, marginTop: '8px' }),
    tick('Nonstop', true, '$1,098'), tick('1 stop', true, '$842'), tick('2+ stops', false, '$795'),
    k.text('Airlines', 13, { color: t.muted, fontWeight: 600, marginTop: '8px' }),
    tick('ANA', true), tick('Japan Airlines', true), tick('United', true), tick('Zipair', false),
    k.text('Price', 13, { color: t.muted, fontWeight: 600, marginTop: '8px' }),
    k.row({ alignSelf: 'stretch', height: '18px' }, k.box({ flexGrow: 7, height: '4px', backgroundColor: t.primary, borderRadius: '2px' }), k.box({ width: '18px', height: '18px', borderRadius: '999px', backgroundColor: t.field, border: `2px solid ${t.primary}`, flexShrink: 0 }), k.box({ flexGrow: 3, height: '4px', backgroundColor: t.line, borderRadius: '2px' })),
    k.text('Up to $1,400', 13, { color: t.muted }));
  const results = k.col({ ...fx, gap: '12px' },
    k.row({ gap: '12px', alignSelf: 'stretch' }, sort('Best', '$892 · 13h 05m', true), sort('Cheapest', '$842 · 16h 05m'), sort('Fastest', '$1,124 · 11h 05m')),
    k.text('238 results · Prices include taxes and fees', 13, { color: t.muted }),
    flight('NH', '#1d4ed8', 'ANA', '10:40 AM', '2:45 PM+1', '11h 05m', ['Nonstop', '#15803d', '#dcfce7'], '$1,124', 'Fastest'),
    flight('JL', '#dc2626', 'Japan Airlines', '1:05 PM', '5:20 PM+1', '11h 15m', ['Nonstop', '#15803d', '#dcfce7'], '$1,098'),
    flight('UA', '#0e7490', 'United', '11:30 AM', '7:35 PM+1', '16h 05m', ['1 stop · LAX', '#a16207', '#fef9c3'], '$842', 'Cheapest'),
    k.is('button', k.outline('Show 20 more flights', { h: 44 })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, nav, search,
    k.row({ gap: '32px', paddingBlock: '24px', paddingInline: '40px', alignItems: 'flex-start', alignSelf: 'stretch' }, filters, results));
});

// 15. Email campaign editor.
const emailEditor = () => frame('Email campaign editor', 1440, 900, themes.light, (k) => {
  const { t } = k;
  const tile = (ic: string, words: string) => k.col({ width: '84px', height: '72px', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0 }, k.icon(ic, 18, t.text), k.text(words, 12));
  const top = k.row({ height: '60px', paddingInline: '20px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.icon('arrowLeft', 20, t.text), k.text('Black Friday early access', 16, { fontWeight: 600 }), k.tag('Draft', '#92400e', '#fef3c7'),
    grow(k),
    k.row({ gap: '6px' }, k.icon(I.checkCircle, 14, '#16a34a'), k.text('Saved', 13, { color: t.muted })),
    k.is('button', k.soft('Preview', { h: 36, lead: 'eye', size: 13 })),
    k.is('button', k.outline('Send test', { h: 36, size: 13, lead: 'send' })),
    k.is('button', k.primary('Schedule', { h: 36, size: 13, lead: 'calendar' })));
  const left = k.col({ width: '320px', padding: '20px', gap: '16px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
    k.segmented(['Content', 'Design', 'Settings'], 0),
    k.labelled('Subject line', k.is('field', k.input({ value: 'Your early access starts now' })), k.text('28 / 60 characters', 12, { color: t.faint })),
    k.labelled('Preview text', k.is('field', k.input({ value: '48 hours before everyone else.' }))),
    k.labelled('From name', k.is('field', k.input({ value: 'Northwind Studio' }))),
    k.labelled('Send to', select(k, 'All subscribers · 12,480')),
    rule(k),
    k.text('Blocks', 13, { fontWeight: 600 }),
    k.row({ gap: '10px', flexWrap: 'wrap', alignSelf: 'stretch' }, tile(I.type, 'Text'), tile(I.image, 'Image'), tile('<rect width="18" height="8" x="3" y="8" rx="2" />', 'Button'), tile(I.minus, 'Divider'), tile('<rect width="7" height="18" x="3" y="3" rx="1" /><rect width="7" height="18" x="14" y="3" rx="1" />', 'Columns'), tile(I.share, 'Social')));
  const product = (name: string, price: string, a: string, b: string) => k.col({ ...fx, gap: '8px' }, pic(k, '100%', '180px', a, b), k.text(name, 14, { fontWeight: 600 }), k.text(price, 14, { color: '#6b7280' }));
  const email = k.col({ width: '600px', backgroundColor: '#ffffff', borderRadius: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.06)', flexShrink: 0 },
    k.row({ height: '64px', justifyContent: 'center', alignSelf: 'stretch' }, k.text('NORTHWIND', 16, { fontWeight: 700, letterSpacing: '0.3em' })),
    pic(k, '600px', '220px', '#fcd34d', '#f97316'),
    k.col({ padding: '32px', gap: '16px', alignItems: 'center', alignSelf: 'stretch' },
      k.text('Early access is open', 28, { fontWeight: 700 }),
      k.text('Members get 48 hours before everyone else. Up to 40% off the whole studio collection, while it lasts.', 15, { color: '#4b5563', whiteSpace: 'normal', textAlign: 'center', lineHeight: '24px' }),
      k.col({ alignItems: 'center', gap: '6px' },
        k.row({ gap: '12px', height: '30px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827' }, k.icon(I.bold, 14, '#ffffff'), k.icon(I.italic, 14, '#ffffff'), k.icon(I.link, 14, '#ffffff'), k.icon('trash', 14, '#ffffff')),
        k.row({ padding: '4px', border: '2px solid #3b82f6', borderRadius: '6px' },
          k.is('maybe', k.row({ height: '48px', paddingInline: '28px', backgroundColor: '#111827', borderRadius: '4px', justifyContent: 'center' }, k.text('Shop the sale', 15, { color: '#ffffff', fontWeight: 600 }))))),
      k.row({ gap: '16px', alignSelf: 'stretch', marginTop: '12px' }, product('Linen throw', '$68', '#e7e5e4', '#a8a29e'), product('Stoneware mug', '$24', '#bfdbfe', '#60a5fa'))));
  const canvas = k.col({ ...fx, alignItems: 'center', paddingTop: '20px', gap: '16px', backgroundColor: '#f1f5f9', overflow: 'clip' },
    k.row({ gap: '12px' },
      k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: '#e2e8f0' }, k.row({ width: '32px', height: '28px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#ffffff' }, k.icon(I.monitor, 16, t.text)), k.row({ width: '32px', height: '28px', justifyContent: 'center' }, k.icon(I.smartphone, 16))),
      k.text('100%', 13, { color: t.muted })),
    email);
  const right = k.col({ width: '300px', padding: '20px', gap: '16px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
    k.row({ alignSelf: 'stretch' }, k.text('Button', 15, { fontWeight: 600 }), grow(k), k.icon('x', 16)),
    k.labelled('Label', k.is('field', k.input({ value: 'Shop the sale' }))),
    k.labelled('Link', k.is('field', k.input({ value: 'https://northwind.studio/sale', lead: I.link }))),
    k.col({ gap: '8px' }, k.label('Color'), k.row({ gap: '8px' }, ...['#111827', '#2563eb', '#16a34a', '#f97316', '#e11d48'].map((c, i) => k.box({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: c, border: i === 0 ? '2px solid #93c5fd' : 'none' })))),
    k.col({ gap: '8px' }, k.label('Alignment'), k.segmented(['Left', 'Center', 'Right'], 1)),
    k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Full width on mobile', 14), grow(k), k.toggle(true)));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, top, k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, left, canvas, right));
});

// 16. Airline check-in, iOS.
const checkIn = () => frame('Airline check-in', 390, 844, themes.ios, (k) => {
  const { t } = k;
  const cell = (label: string, ph: string, last = false) => k.is('field', k.row({ height: '48px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderBottom: last ? 'none' : `0.5px solid ${t.line}` },
    k.text(label, 16, { width: '130px' }), k.text(ph, 16, { color: t.faint })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch' }, k.text('Cancel', 17, { color: t.primary }), grow(k), k.text('Check in', 17, { fontWeight: 600 }), grow(k), k.box({ width: '52px' })),
    k.col({ paddingInline: '16px', paddingTop: '12px', gap: '16px', alignSelf: 'stretch', flexGrow: 1 },
      k.col({ gap: '6px' }, k.text('Find your trip', 28, { fontWeight: 700 }), k.text('Check-in opens 24 hours before departure.', 15, { color: t.muted })),
      k.row({ padding: '2px', borderRadius: '9px', backgroundColor: '#e3e3e8', alignSelf: 'stretch' },
        k.row({ ...fx, height: '28px', justifyContent: 'center', borderRadius: '7px', backgroundColor: '#ffffff', boxShadow: '0 3px 8px rgba(0,0,0,0.12)' }, k.text('Confirmation code', 13, { fontWeight: 600 })),
        k.row({ ...fx, height: '28px', justifyContent: 'center' }, k.text('Ticket number', 13))),
      k.col({ borderRadius: '10px', backgroundColor: '#ffffff', alignSelf: 'stretch', overflow: 'clip' }, cell('Code', 'e.g. K7XQ2M'), cell('Last name', 'As on your ID', true)),
      k.text('Your 6-character code is in your confirmation email.', 13, { color: t.muted, paddingInline: '16px', whiteSpace: 'normal' }),
      k.is('button', k.primary('Find trip', { h: 50, radius: 12, size: 17, weight: 600 })),
      k.is('button', k.row({ height: '50px', borderRadius: '12px', backgroundColor: 'rgba(0,122,255,0.12)', gap: '8px', justifyContent: 'center', alignSelf: 'stretch' }, k.icon(I.qr, 18, t.primary), k.text('Scan boarding pass', 17, { color: t.primary, fontWeight: 600 }))),
      k.text('UPCOMING', 13, { color: t.muted, paddingInline: '16px', marginTop: '8px' }),
      k.col({ padding: '16px', gap: '10px', borderRadius: '10px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('SFO', 22, { fontWeight: 700 }), k.icon(I.plane, 18, t.muted), k.text('JFK', 22, { fontWeight: 700 }), grow(k), k.tag('On time', '#1b7f3b', '#dff5e5')),
        k.text('UA 1532 · Thu, Dec 10 · 7:05 AM', 15, { color: t.muted }),
        k.row({ gap: '6px' }, k.icon(I.clock, 14), k.text('Check-in opens in 3 hours', 13, { color: t.muted }))),
      grow(k)),
    homeBar(k));
});

// 17. Food delivery, restaurant menu.
const restaurantMenu = () => frame('Food delivery menu', 390, 844, orange, (k) => {
  const { t } = k;
  const dish = (name: string, desc: string, price: string, a: string, b: string, badge = '') => k.row({ paddingBlock: '14px', gap: '14px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' },
    k.col({ ...fx, gap: '4px', alignItems: 'flex-start' }, badge ? k.tag(badge, '#c2410c', '#ffedd5', { h: 20, size: 11 }) : '', k.text(name, 15, { fontWeight: 600 }), k.text(desc, 13, { color: t.muted, whiteSpace: 'normal' }), k.text(price, 14, { fontWeight: 500, marginTop: '4px' })),
    k.box({ width: '96px', height: '96px', borderRadius: '12px', backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, flexShrink: 0, position: 'relative' },
      iconBtn(k, 'plus', { size: 32, radius: 999, border: false, bg: '#ffffff', color: t.text, icon: 16, style: { position: 'absolute', right: '6px', bottom: '6px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)' } })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    k.col({ height: '150px', alignSelf: 'stretch', backgroundImage: 'linear-gradient(160deg, #fb923c, #9a3412)', flexShrink: 0 },
      status(k, '#ffffff'),
      k.row({ paddingInline: '16px', alignSelf: 'stretch' }, iconBtn(k, 'arrowLeft', { size: 36, radius: 999, border: false, bg: '#ffffff', color: t.text }), grow(k), iconBtn(k, 'heart', { size: 36, radius: 999, border: false, bg: '#ffffff', color: t.text }))),
    k.col({ paddingInline: '16px', paddingTop: '16px', gap: '12px', alignSelf: 'stretch', flexGrow: 1 },
      k.col({ gap: '4px' }, k.text('Bun Mee Kitchen', 22, { fontWeight: 700 }), k.text('Vietnamese · $$ · 1.2 mi', 14, { color: t.muted })),
      k.row({ gap: '6px' }, k.tag('4.7 (2k+)', '#1f1a17', '#f6f2ef', { h: 26 }), k.tag('25–35 min', '#1f1a17', '#f6f2ef', { h: 26 }), k.tag('$0 delivery fee', '#15803d', '#dcfce7', { h: 26 })),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.segmented(['Delivery', 'Pickup'], 0), grow(k), k.text('Group order', 13, { fontWeight: 600 })),
      k.is('search', k.input({ h: 44, radius: 12, lead: 'search', placeholder: 'Search the menu', fill: t.field })),
      k.chips(['Popular', 'Banh mi', 'Bowls', 'Drinks', 'Sides'], { selected: 0, h: 34 }),
      k.text('Popular', 18, { fontWeight: 700, marginTop: '4px' }),
      dish('Lemongrass chicken banh mi', 'Pickled carrot, daikon, cilantro, jalapeño, house mayo', '$12.50', '#fde68a', '#d97706', 'Most ordered'),
      dish('Crispy tofu rice bowl', 'Broken rice, nuoc cham, herbs, crushed peanuts', '$14.00', '#bbf7d0', '#15803d'),
      grow(k)),
    k.col({ padding: '12px 16px 30px', alignSelf: 'stretch', backgroundColor: '#ffffff', borderTop: `1px solid ${t.line}` },
      k.is('button', k.row({ height: '56px', paddingInline: '16px', gap: '12px', borderRadius: '16px', backgroundColor: t.primary, alignSelf: 'stretch' },
        k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.22)', justifyContent: 'center' }, k.text('3', 14, { color: '#ffffff', fontWeight: 700 })),
        k.text('View cart', 16, { color: '#ffffff', fontWeight: 600 }), grow(k), k.text('$31.40', 16, { color: '#ffffff', fontWeight: 600 })))));
});

// 18. Restaurant reservation.
const reservation = () => frame('Restaurant reservation', 1280, 820, themes.warm, (k) => {
  const { t } = k;
  const nav = k.row({ height: '64px', paddingInline: '40px', gap: '24px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.text('Tablewise', 20, { fontWeight: 700, color: t.primary }),
    k.name('Search', k.is('search', k.input({ w: '360px', h: 40, lead: 'search', placeholder: 'Restaurant, cuisine or area', radius: 999 }))),
    grow(k),
    k.text('For restaurants', 14, { color: t.muted, fontFamily: ui }),
    k.text('Sign in', 14, { fontWeight: 500, fontFamily: ui }),
    k.name('Button', k.is('button', k.primary('Sign up', { h: 36, size: 13, radius: 999 }))));
  const left = k.col({ width: '760px', gap: '18px', flexShrink: 0 },
    k.row({ gap: '8px', alignSelf: 'stretch' }, pic(k, '500px', '300px', '#7c2d12', '#f59e0b', { borderRadius: '12px 0px 0px 12px' }),
      k.col({ gap: '8px' }, pic(k, '252px', '146px', '#a16207', '#fde68a', { borderRadius: '0px 12px 0px 0px' }), pic(k, '252px', '146px', '#57534e', '#d6d3d1', { borderRadius: '0px 0px 12px 0px' }))),
    k.text('Osteria Lucia', 32, { fontWeight: 700 }),
    k.row({ gap: '8px' }, k.name('Tag', k.tag('Italian', '#9a3412', '#ffedd5')), k.name('Tag', k.tag('$$$', '#57534e', '#f0ebe3')), k.name('Tag', k.tag('Mission District', '#57534e', '#f0ebe3')),
      k.box({ width: '8px' }), k.icon('star', 16, '#d97706'), k.text('4.8', 14, { fontWeight: 600, fontFamily: ui }), k.text('· 1,204 reviews', 14, { color: t.muted, fontFamily: ui })),
    k.name('Tabs', k.tabs(['Overview', 'Menu', 'Reviews', 'Photos'], 0)),
    k.text('Hand-rolled pasta and wood-fired plates from chef Lucia Bianchi, in a narrow brick room on Valencia Street. The six-course tasting menu changes weekly.', 16, { color: '#44403c', whiteSpace: 'normal', lineHeight: '26px' }),
    k.text('Popular dishes', 15, { fontWeight: 600 }),
    k.chips(['Cacio e pepe', 'Burrata', 'Tiramisù', 'Branzino']));
  const reserve = k.name('Card', card(k, { width: '380px', padding: '24px', gap: '14px', flexShrink: 0, boxShadow: '0 4px 16px rgba(28,25,23,0.06)' },
    k.text('Make a reservation', 20, { fontWeight: 600 }),
    k.labelled('Party size', k.name('Select', select(k, '2 people', { lead: I.users }))),
    two(k, k.labelled('Date', k.name('Select', select(k, 'Sat, Dec 12', { lead: 'calendar' }))), k.labelled('Time', k.name('Select', select(k, '7:30 PM', { lead: I.clock })))),
    k.label('Select a time'),
    k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' }, ...['6:45 PM', '7:00 PM', '7:30 PM', '8:15 PM', '8:45 PM'].map((w, i) => k.name('Chip', k.chip(w, { selected: i === 2, radius: 8, h: 36 })))),
    k.name('Button', k.is('button', k.primary('Reserve for 7:30 PM', { h: 46, size: 15, weight: 600 }))),
    k.row({ gap: '8px' }, k.icon(I.activity, 14, t.primary), k.text('Booked 38 times today', 13, { color: t.muted, fontFamily: ui })),
    k.text('You won’t be charged yet.', 12, { color: t.faint, fontFamily: ui })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, nav,
    k.row({ gap: '40px', paddingTop: '28px', justifyContent: 'center', alignItems: 'flex-start', alignSelf: 'stretch' }, left, reserve));
});

// 19. Real estate listing.
const homeListing = () => frame('Home listing', 1440, 1180, themes.light, (k) => {
  const { t } = k;
  const tile = (a: string, b: string, radius: string, extra = '') => k.box({ ...fx, height: '176px', borderRadius: radius, backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, position: 'relative' }, extra);
  const fact = (key: string, value: string) => k.col({ ...fx, padding: '14px', gap: '2px', borderRadius: '10px', backgroundColor: '#f9fafb' }, k.text(key, 12, { color: t.muted }), k.text(value, 15, { fontWeight: 600 }));
  const stat = (ic: string, words: string) => k.row({ gap: '6px' }, k.icon(ic, 16, t.muted), k.text(words, 15));
  const tourDay = (dow: string, n: string, on = false) => k.col({ ...fx, height: '64px', alignItems: 'center', justifyContent: 'center', borderRadius: '10px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}` }, k.text(dow, 12, { color: t.muted }), k.text(n, 18, { fontWeight: 600 }));
  const nav = k.row({ height: '64px', paddingInline: '32px', gap: '24px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '8px' }, k.icon('home', 22, t.primary), k.text('Homefront', 18, { fontWeight: 700 })),
    k.is('search', k.input({ w: '340px', h: 40, lead: 'search', placeholder: 'Address, city or ZIP' })),
    ...['Buy', 'Rent', 'Sell', 'Mortgage'].map((w) => k.text(w, 14, { fontWeight: 500 })),
    grow(k), k.text('Saved homes', 14, { color: t.muted }), face(k, 'RA', 32, '#dbeafe', '#1d4ed8'));
  const gallery = k.row({ gap: '8px', alignSelf: 'stretch' },
    k.box({ ...fx, height: '360px', borderRadius: '12px 0px 0px 12px', backgroundImage: 'linear-gradient(135deg, #a3b18a, #3a5a40)' }),
    k.col({ ...fx, gap: '8px' },
      k.row({ gap: '8px', alignSelf: 'stretch' }, tile('#d6ccc2', '#a68a64', '0px'), tile('#cad2c5', '#52796f', '0px 12px 0px 0px')),
      k.row({ gap: '8px', alignSelf: 'stretch' }, tile('#e9edc9', '#ccd5ae', '0px'), tile('#b7b7a4', '#6b705c', '0px 0px 12px 0px',
        k.is('button', k.row({ position: 'absolute', right: '12px', bottom: '12px', height: '36px', paddingInline: '14px', gap: '8px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }, k.icon(I.grid, 16, t.text), k.text('View all 32 photos', 13, { fontWeight: 600 })))))));
  const head = k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' },
    k.col({ gap: '8px' },
      k.row({ gap: '8px' }, k.tag('New listing', '#1d4ed8', '#dbeafe'), k.tag('Open house Sat 1–3 PM', '#a16207', '#fef9c3')),
      k.text('$1,285,000', 32, { fontWeight: 700 }),
      k.text('2418 Alder Street, Portland, OR 97214', 16, { color: t.muted }),
      k.row({ gap: '20px' }, stat('home', '4 beds'), stat(I.users, '3 baths'), stat(I.grid, '2,640 sqft'))),
    grow(k),
    k.is('button', k.outline('Save', { h: 40, lead: 'heart' })),
    k.is('button', k.outline('Share', { h: 40, lead: I.share })));
  const pay = card(k, { padding: '24px', gap: '16px', alignSelf: 'stretch' },
    k.row({ alignSelf: 'stretch' }, k.text('Estimate your payment', 18, { fontWeight: 600 }), grow(k), k.text('$7,214/mo', 22, { fontWeight: 700 })),
    k.row({ gap: '3px', alignSelf: 'stretch', height: '10px' }, k.box({ flexGrow: 66, height: '10px', borderRadius: '5px 0px 0px 5px', backgroundColor: '#2563eb' }), k.box({ flexGrow: 18, height: '10px', backgroundColor: '#14b8a6' }), k.box({ flexGrow: 10, height: '10px', backgroundColor: '#f59e0b' }), k.box({ flexGrow: 6, height: '10px', borderRadius: '0px 5px 5px 0px', backgroundColor: '#a855f7' })),
    k.row({ gap: '18px' }, ...[['#2563eb', 'Principal and interest'], ['#14b8a6', 'Property tax'], ['#f59e0b', 'Insurance'], ['#a855f7', 'HOA']].map(([c, w]) => k.row({ gap: '6px' }, k.dot(c), k.text(w, 12, { color: t.muted })))),
    two(k, k.labelled('Home price', k.is('field', k.input({ value: '$1,285,000' }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Down payment'), k.row({ gap: '8px', alignSelf: 'stretch' }, k.col({ ...fx }, k.is('field', k.input({ value: '$257,000' }))), k.is('field', k.input({ value: '20%', w: '80px' }))))),
    two(k, k.labelled('Interest rate', k.is('field', k.input({ value: '6.25%' }))), k.labelled('Loan type', select(k, '30-year fixed'))));
  const left = k.col({ ...fx, gap: '24px' },
    head, rule(k),
    k.text('About this home', 18, { fontWeight: 600 }),
    k.text('A 1912 Craftsman on a quiet, tree-lined block in Laurelhurst, with original fir floors, a remodeled kitchen and a finished basement with its own entrance. Two blocks to the park.', 15, { color: '#374151', whiteSpace: 'normal', lineHeight: '25px' }),
    k.row({ gap: '12px', alignSelf: 'stretch' }, fact('Year built', '1912'), fact('Lot', '5,000 sqft'), fact('Parking', '2-car garage'), fact('HOA', 'None')),
    pay);
  const right = k.col({ width: '380px', gap: '16px', flexShrink: 0 },
    card(k, { padding: '20px', gap: '16px', alignSelf: 'stretch', boxShadow: '0 4px 16px rgba(0,0,0,0.06)' },
      k.row({ gap: '12px', alignSelf: 'stretch' }, face(k, 'PR', 48, '#fce7f3', '#9d174d'), k.col({ ...fx, gap: '2px' }, k.text('Priya Raman', 16, { fontWeight: 600 }), k.text('Compass · 4.9 (88 reviews)', 13, { color: t.muted }))),
      k.text('Tour this home', 15, { fontWeight: 600 }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, tourDay('Sat', '12'), tourDay('Sun', '13'), tourDay('Mon', '14', true)),
      k.is('button', k.primary('Request a tour', { h: 46, size: 15, weight: 600 })),
      k.is('button', k.outline('Contact agent', { h: 46, size: 15 })),
      k.text('Usually replies within an hour', 12, { color: t.muted, textAlign: 'center' })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, nav,
    k.col({ paddingInline: '80px', paddingTop: '20px', gap: '24px', alignSelf: 'stretch' },
      k.row({ gap: '6px' }, k.icon('arrowLeft', 14, t.muted), k.text('Back to search', 13, { color: t.muted })),
      gallery,
      k.row({ gap: '48px', alignItems: 'flex-start', alignSelf: 'stretch' }, left, right)));
});

// 20. Job board with the application open.
const jobBoard = () => frame('Job board', 1440, 940, jobs, (k) => {
  const { t } = k;
  const job = (logo: string, tint: string, title: string, company: string, salary: string, tags: string[], posted: string, on = false) => k.name('Card', card(k, { padding: '16px', gap: '10px', alignSelf: 'stretch', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}` },
    k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' },
      k.row({ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: tint, justifyContent: 'center', flexShrink: 0 }, k.text(logo, 16, { color: '#ffffff', fontWeight: 700 })),
      k.col({ ...fx, gap: '2px' }, k.text(title, 15, { fontWeight: 600 }), k.text(company, 13, { color: t.muted }), k.text(salary, 13, { fontWeight: 500 })),
      k.icon(I.bookmark, 18, on ? t.primary : t.faint)),
    k.row({ gap: '6px', alignSelf: 'stretch' }, ...tags.map((w) => k.name('Tag', k.tag(w, '#334155', '#eef1f5', { radius: 6 }))), grow(k), k.text(posted, 12, { color: t.faint }))));
  const top = k.row({ height: '68px', paddingInline: '32px', gap: '12px', backgroundColor: t.field, borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.text('Hirely', 20, { fontWeight: 800, color: t.primary }), k.box({ width: '16px' }),
    k.name('Search', k.is('search', k.input({ w: '340px', h: 40, lead: 'search', placeholder: 'Job title, skill or company' }))),
    k.name('Input', k.is('field', k.input({ w: '220px', h: 40, lead: I.pin, value: 'Remote' }))),
    k.name('Button', k.is('button', k.primary('Search', { h: 40 }))),
    grow(k), k.text('Post a job', 14, { fontWeight: 500 }), face(k, 'MC', 32, '#dbeafe', '#1e40af'));
  const filters = k.row({ height: '56px', paddingInline: '32px', gap: '8px', alignSelf: 'stretch', flexShrink: 0 },
    ...['Remote', 'Full-time', 'Senior', '$150k+', 'Posted this week'].map((w, i) => k.name('Chip', k.chip(w, { selected: i === 0, h: 32, trail: i === 0 ? 'x' : undefined }))),
    k.name('Button', k.is('button', k.outline('All filters', { h: 32, lead: I.sliders, size: 13 }))),
    grow(k), k.text('Sort: Most relevant', 13, { color: t.muted }), k.icon('chevronDown', 14));
  const list = k.col({ width: '480px', gap: '10px', flexShrink: 0 },
    k.text('1,284 jobs', 13, { color: t.muted }),
    job('L', '#5e6ad2', 'Senior Product Designer', 'Linear · Remote (US, EU)', '$170k – $210k', ['Remote', 'Full-time'], '2d ago', true),
    job('R', '#111827', 'Product Designer, Growth', 'Ramp · New York or remote', '$150k – $190k', ['Hybrid', 'Full-time'], '4d ago'),
    job('V', '#0f766e', 'Design Engineer', 'Vercel · Remote', '$160k – $200k', ['Remote', 'Full-time'], '1w ago'),
    job('N', '#e11d48', 'Staff Designer, Platform', 'Notion · San Francisco', '$205k – $250k', ['On-site'], '1w ago'));
  const tabsRow = k.row({ gap: '24px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
    k.name('Tab', k.row({ height: '40px' }, k.text('Job details', 14, { color: t.muted, fontWeight: 500 }))),
    k.name('Tab', k.row({ height: '40px', borderBottom: `2px solid ${t.primary}` }, k.text('Apply', 14, { color: t.primary, fontWeight: 600 }))));
  const detail = k.name('Card', card(k, { ...fx, padding: '24px', gap: '16px' },
    k.row({ gap: '14px', alignSelf: 'stretch' },
      k.row({ width: '52px', height: '52px', borderRadius: '12px', backgroundColor: '#5e6ad2', justifyContent: 'center' }, k.text('L', 20, { color: '#ffffff', fontWeight: 700 })),
      k.col({ ...fx, gap: '2px' }, k.text('Senior Product Designer', 22, { fontWeight: 600 }), k.text('Linear · Remote (US, EU) · $170k – $210k', 14, { color: t.muted }))),
    tabsRow,
    k.col({ gap: '2px' }, k.text('Apply to Linear', 16, { fontWeight: 600 }), k.text('Takes about 3 minutes. Your answers go only to Linear.', 13, { color: t.muted })),
    two(k, k.labelled('Full name', k.name('Input', k.is('field', k.input({ value: 'Maya Chen' })))), k.labelled('Email', k.name('Input', k.is('email', k.input({ value: 'maya.chen@hey.com' }))))),
    two(k,
      k.labelled('Phone', k.name('Input', k.is('field', k.row({ height: '40px', gap: '10px', paddingInline: '12px', border: `1px solid ${t.line}`, borderRadius: '8px', backgroundColor: t.field, alignSelf: 'stretch' },
        k.text('+1', 14), k.icon('chevronDown', 12), k.box({ width: '1px', height: '20px', backgroundColor: t.line }), k.text('(555) 000-0000', 14, { color: t.faint }))))),
      k.labelled('LinkedIn', k.name('Input', k.is('field', k.input({ placeholder: 'linkedin.com/in/…' }))))),
    k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Resume'),
      k.row({ padding: '12px', gap: '12px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#fafbfc', alignSelf: 'stretch' },
        k.row({ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#fee2e2', justifyContent: 'center' }, k.icon(I.file, 18, '#b91c1c')),
        k.col({ ...fx, gap: '1px' }, k.text('maya-chen-resume.pdf', 14, { fontWeight: 500 }), k.text('214 KB · uploaded today', 12, { color: t.muted })),
        k.name('Button', k.is('button', k.outline('Replace', { h: 32, size: 13 }))))),
    k.labelled('Why Linear?', k.name('Textarea', area(k, 'A few sentences is plenty.', 88)), k.text('Optional · 500 characters max', 12, { color: t.faint })),
    k.checkbox('Let other companies on Hirely find my profile', true),
    rule(k),
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.name('Button', k.is('button', k.outline('Save for later', { h: 40 }))), grow(k),
      k.name('Button', k.is('button', k.primary('Submit application', { h: 40 }))))));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, top, filters,
    k.row({ gap: '24px', paddingInline: '32px', alignItems: 'flex-start', alignSelf: 'stretch' }, list, detail));
});

// 21. Dating profile, mobile.
const datingProfile = () => frame('Dating profile', 390, 844, rose, (k) => {
  const { t } = k;
  const basic = (ic: string, words: string) => k.row({ gap: '10px', height: '36px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.icon(ic, 16, t.muted), k.text(words, 14));
  return k.col({ alignSelf: 'stretch', flexGrow: 1, position: 'relative' },
    status(k),
    k.row({ height: '48px', paddingInline: '20px', alignSelf: 'stretch' }, k.text('kindred', 26, { fontWeight: 700, color: t.primary, fontFamily: 'Georgia, serif' }), grow(k), k.icon(I.sliders, 22, t.text)),
    k.col({ paddingInline: '16px', gap: '14px', alignSelf: 'stretch', flexGrow: 1, flexBasis: '0px', minHeight: '0px', overflow: 'clip' },
      k.col({ height: '440px', borderRadius: '20px', padding: '20px', gap: '6px', justifyContent: 'flex-end', backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55)), linear-gradient(160deg, #fda4af, #7c3aed)', alignSelf: 'stretch', flexShrink: 0 },
        k.row({ gap: '8px' }, k.text('Ava, 29', 30, { color: '#ffffff', fontWeight: 700 }), k.tag('Verified', '#ffffff', 'rgba(255,255,255,0.24)', { h: 22 })),
        k.row({ gap: '6px' }, k.icon(I.pin, 14, '#ffffff'), k.text('Portland · 3 mi away', 14, { color: '#ffffff' }))),
      k.chips(['Climbing', 'Natural wine', 'Film photos', 'Dogs'], { h: 32, wrap: true }),
      card(k, { padding: '18px', gap: '10px', alignSelf: 'stretch', borderRadius: '16px', flexShrink: 0 },
        k.text('A shower thought I recently had', 13, { color: t.muted, fontWeight: 500 }),
        k.text('Every houseplant I own is a slow argument about how much light my flat really gets.', 20, { whiteSpace: 'normal', fontFamily: 'Georgia, serif', lineHeight: '28px' }),
        k.row({ alignSelf: 'stretch' }, grow(k), iconBtn(k, 'heart', { size: 40, radius: 999, color: t.primary }))),
      card(k, { paddingInline: '18px', paddingBlock: '8px', alignSelf: 'stretch', borderRadius: '16px', flexShrink: 0 },
        basic(I.edit, 'Product designer'), basic('home', 'Portland, OR'), basic('globe', 'English, Portuguese'))),
    k.row({ position: 'absolute', left: '0px', top: '740px', width: '390px', justifyContent: 'center', gap: '36px' },
      iconBtn(k, 'x', { size: 60, radius: 999, border: false, bg: '#ffffff', color: t.text, icon: 26, style: { boxShadow: '0 6px 20px rgba(42,18,21,0.18)' } }),
      iconBtn(k, 'heart', { size: 60, radius: 999, border: false, bg: t.primary, color: '#ffffff', icon: 26, style: { boxShadow: '0 6px 20px rgba(225,29,72,0.35)' } })));
});

// 22. Social feed, mobile.
const socialFeed = () => frame('Social feed', 390, 844, themes.light, (k) => {
  const { t } = k;
  const story = (initials: string, name: string, bg: string, you = false) => k.name('Story', k.col({ width: '68px', alignItems: 'center', gap: '6px', flexShrink: 0 },
    k.row({ width: '66px', height: '66px', borderRadius: '999px', justifyContent: 'center', backgroundImage: you ? 'none' : 'linear-gradient(45deg, #f59e0b, #ec4899, #8b5cf6)', border: you ? `1px solid ${t.line}` : 'none' },
      k.row({ width: '60px', height: '60px', borderRadius: '999px', backgroundColor: '#ffffff', justifyContent: 'center' }, face(k, initials, 54, bg, '#ffffff'))),
    k.text(name, 11, { color: you ? t.muted : t.text })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '44px', paddingInline: '16px', gap: '20px', alignSelf: 'stretch' }, k.text('Pixelgram', 24, { fontWeight: 700, fontFamily: 'Georgia, serif', fontStyle: 'italic' }), grow(k), k.icon('heart', 24, t.text), k.icon(I.message, 24, t.text)),
    k.col({ alignSelf: 'stretch', flexGrow: 1, flexBasis: '0px', minHeight: '0px', overflow: 'clip' },
      k.row({ gap: '10px', paddingInline: '12px', paddingBlock: '8px', alignSelf: 'stretch', overflow: 'clip', borderBottom: `1px solid ${t.line}` },
        story('JL', 'Your story', '#9ca3af', true), story('AM', 'ana.m', '#f97316'), story('KO', 'kofi', '#0ea5e9'), story('RS', 'rin.s', '#10b981'), story('DP', 'dpark', '#8b5cf6'), story('LM', 'lu.mo', '#ec4899')),
      k.row({ height: '56px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch' }, face(k, 'SM', 32, '#111827', '#ffffff'),
        k.col({ ...fx }, k.text('studio.mono', 14, { fontWeight: 600 }), k.text('Lisbon, Portugal', 12, { color: t.muted })),
        k.name('Button', k.is('button', k.soft('Follow', { h: 30, size: 13, radius: 8 }))), k.icon('more', 20, t.text)),
      pic(k, '390px', '330px', '#fde68a', '#0369a1'),
      k.row({ height: '44px', paddingInline: '12px', gap: '16px', alignSelf: 'stretch' }, k.icon('heart', 24, t.text), k.icon(I.message, 24, t.text), k.icon('send', 24, t.text), grow(k), k.icon(I.bookmark, 24, t.text)),
      k.col({ paddingInline: '12px', gap: '4px', alignSelf: 'stretch' },
        k.text('2,184 likes', 14, { fontWeight: 600 }),
        k.text('studio.mono Morning light in Alfama, shot on a walk before the trams start.', 14, { whiteSpace: 'normal' }),
        k.text('View all 48 comments', 14, { color: t.muted }),
        k.row({ gap: '10px', alignSelf: 'stretch', paddingBlock: '6px' }, face(k, 'JL', 24, '#9ca3af', '#ffffff'),
          k.name('Input', k.is('field', k.row({ ...fx, height: '32px' }, k.text('Add a comment…', 14, { color: t.faint })))),
          k.text('Post', 14, { color: '#93c5fd', fontWeight: 600 })))),
    tabBar(k, [['home', 'Home'], ['search', 'Search'], ['plus', 'Create'], ['play', 'Reels'], ['user', 'Profile']], 0, { active: t.text, idle: t.text, name: 'Tab' }));
});

// 23. Messaging, desktop dark.
const messaging = () => frame('Messaging', 1280, 820, themes.dark, (k) => {
  const { t } = k;
  const convo = (initials: string, bg: string, name: string, last: string, time: string, unread = '', on = false) => k.row({ height: '64px', paddingInline: '12px', gap: '12px', borderRadius: '10px', alignSelf: 'stretch', backgroundColor: on ? t.soft : 'transparent' },
    face(k, initials, 40, bg, '#ffffff'),
    k.col({ ...fx, gap: '2px' }, k.row({ alignSelf: 'stretch' }, k.text(name, 14, { fontWeight: unread ? 600 : 500 }), grow(k), k.text(time, 12, { color: t.faint })),
      k.row({ alignSelf: 'stretch', gap: '8px' }, k.text(last, 13, { color: unread ? t.text : t.muted, overflow: 'hidden', textOverflow: 'ellipsis', ...fx }),
        unread ? k.name('Badge', k.row({ height: '20px', minWidth: '20px', paddingInline: '6px', borderRadius: '999px', backgroundColor: t.primary, justifyContent: 'center' }, k.text(unread, 11, { color: '#ffffff', fontWeight: 600 }))) : '')));
  const bubble = (words: string, mine = false) => k.row({ paddingBlock: '10px', paddingInline: '14px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', backgroundColor: mine ? t.primary : t.soft, maxWidth: '460px' }, k.text(words, 14, { whiteSpace: 'normal', color: mine ? '#ffffff' : t.text }));
  const theirs = (initials: string, bg: string, name: string, time: string, ...kids: string[]) => k.row({ gap: '10px', alignItems: 'flex-start', alignSelf: 'stretch' }, face(k, initials, 32, bg, '#ffffff'),
    k.col({ gap: '6px', alignItems: 'flex-start' }, k.row({ gap: '8px' }, k.text(name, 13, { fontWeight: 600 }), k.text(time, 12, { color: t.faint })), ...kids));
  const rail = k.col({ width: '68px', alignItems: 'center', paddingTop: '16px', gap: '14px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
    k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#7c3aed', justifyContent: 'center' }, k.text('N', 16, { color: '#ffffff', fontWeight: 700 })),
    k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: t.soft, justifyContent: 'center' }, k.text('Ac', 14, { color: t.muted, fontWeight: 600 })),
    k.box({ width: '24px', height: '1px', backgroundColor: t.line }),
    k.icon(I.message, 22, t.text), k.icon('bell', 22), k.icon(I.file, 22), grow(k));
  const list = k.col({ width: '320px', paddingInline: '12px', gap: '10px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
    k.row({ height: '60px', paddingInline: '4px', alignSelf: 'stretch' }, k.text('Messages', 18, { fontWeight: 600 }), grow(k), k.name('Icon button', iconBtn(k, I.compose, { size: 32 }))),
    k.name('Search', k.is('search', k.input({ h: 36, lead: 'search', placeholder: 'Search messages' }))),
    k.row({ gap: '6px' }, ...['All', 'Unread', 'Mentions'].map((w, i) => k.name('Tab', k.row({ height: '28px', paddingInline: '12px', borderRadius: '999px', backgroundColor: i === 0 ? t.soft : 'transparent' }, k.text(w, 13, { color: i === 0 ? t.text : t.muted, fontWeight: 500 }))))),
    convo('DC', '#7c3aed', 'Design crit', 'Noah: v2 of the empty states is up', '10:42', '', true),
    convo('AL', '#0ea5e9', 'Aisha Lee', 'Can you look at the token PR today?', '10:15', '2'),
    convo('EN', '#f97316', 'Eng · Mobile', 'Build 4.12 is on TestFlight', '9:58', '5'),
    convo('MK', '#16a34a', 'Marcus Kim', 'Thanks, that works for me', 'Yesterday'),
    convo('RO', '#e11d48', 'Rosa Ortega', 'Sent the brief, shout with questions', 'Mon'));
  const chat = k.col({ ...fx },
    k.row({ height: '60px', paddingInline: '20px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
      face(k, 'DC', 32, '#7c3aed', '#ffffff'), k.col({ gap: '1px' }, k.text('Design crit', 15, { fontWeight: 600 }), k.text('6 members · 2 online', 12, { color: t.muted })),
      grow(k), k.icon(I.phone, 18), k.icon(I.video, 18),
      k.name('Button', k.is('button', k.soft('Start huddle', { h: 32, size: 13, lead: I.headphones })))),
    k.col({ padding: '24px', gap: '18px', alignSelf: 'stretch', flexGrow: 1 },
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.box({ ...fx, height: '1px', backgroundColor: t.line }), k.row({ height: '24px', paddingInline: '10px', borderRadius: '999px', border: `1px solid ${t.line}` }, k.text('Today', 12, { color: t.muted })), k.box({ ...fx, height: '1px', backgroundColor: t.line })),
      theirs('NO', '#f97316', 'Noah Okafor', '10:31', bubble('Pushed v2 of the empty states. The search one finally has a real illustration.'),
        k.row({ padding: '10px', gap: '10px', borderRadius: '10px', border: `1px solid ${t.line}`, width: '280px' },
          k.row({ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#3b0764', justifyContent: 'center' }, k.icon(I.file, 18, '#d8b4fe')),
          k.col({ ...fx }, k.text('empty-states-v2.fig', 13, { fontWeight: 500 }), k.text('4.8 MB', 12, { color: t.muted })), k.icon(I.download, 16)),
        k.row({ height: '24px', gap: '4px', paddingInline: '8px', borderRadius: '999px', backgroundColor: t.soft, border: `1px solid ${t.line}` }, k.icon('heart', 12, '#f472b6'), k.text('3', 12, { color: t.muted }))),
      k.col({ gap: '6px', alignItems: 'flex-end', alignSelf: 'stretch' }, bubble('These look great. Can we try the illustration at 80% size?', true), bubble('Also the CTA on the inbox one feels a bit loud', true), k.text('Read 10:40', 11, { color: t.faint })),
      theirs('NO', '#f97316', 'Noah Okafor', '10:42', bubble('On it, v3 after lunch')),
      grow(k),
      k.text('Aisha is typing…', 12, { color: t.muted })),
    k.row({ paddingInline: '20px', paddingBottom: '20px', gap: '10px', alignSelf: 'stretch' },
      iconBtn(k, I.clip, { size: 40, radius: 999 }),
      k.col({ ...fx }, k.name('Input', k.is('field', k.input({ h: 40, radius: 20, placeholder: 'Message Design crit' })))),
      k.name('Button', k.is('button', k.primary('Send', { h: 40, radius: 20, trail: 'send' })))));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, rail, list, chat);
});

// 24. Music player, now playing.
const nowPlaying = () => frame('Now playing', 390, 844, spot, (k) => {
  const { t } = k;
  return k.col({ alignSelf: 'stretch', flexGrow: 1, backgroundImage: 'linear-gradient(180deg, #5b21b6 0%, #121212 62%)' },
    status(k, '#ffffff'),
    k.row({ height: '52px', paddingInline: '20px', alignSelf: 'stretch' }, k.icon('chevronDown', 24, '#ffffff'), grow(k),
      k.col({ alignItems: 'center' }, k.text('PLAYING FROM PLAYLIST', 10, { color: t.muted, letterSpacing: '0.1em', fontWeight: 600 }), k.text('Late Night Drive', 13, { fontWeight: 600 })),
      grow(k), k.icon('more', 24, '#ffffff')),
    k.col({ paddingInline: '24px', paddingTop: '16px', gap: '18px', alignItems: 'center', alignSelf: 'stretch', flexGrow: 1, flexBasis: '0px', minHeight: '0px', overflow: 'clip' },
      pic(k, '290px', '290px', '#f472b6', '#4c1d95', { borderRadius: '8px', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }),
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.col({ ...fx, gap: '2px' }, k.text('Neon Harbor', 22, { fontWeight: 700 }), k.text('Kite Season', 15, { color: t.muted })), k.icon(I.checkCircle, 26, t.primary)),
      k.col({ gap: '6px', alignSelf: 'stretch' }, bar(k, 44, '#ffffff', 'rgba(255,255,255,0.25)', 4),
        k.row({ alignSelf: 'stretch' }, k.text('1:48', 11, { color: t.muted }), grow(k), k.text('−2:15', 11, { color: t.muted }))),
      k.row({ justifyContent: 'space-between', alignSelf: 'stretch' }, k.icon(I.shuffle, 22, t.primary), k.icon(I.skipBack, 30, '#ffffff'),
        iconBtn(k, I.pause, { size: 66, radius: 999, border: false, bg: '#ffffff', color: '#000000', icon: 26 }),
        k.icon(I.skipFwd, 30, '#ffffff'), k.icon(I.repeat, 22, t.muted)),
      k.row({ alignSelf: 'stretch', gap: '20px' }, k.row({ gap: '6px' }, k.icon(I.cast, 16, t.primary), k.text('Living Room Speaker', 12, { color: t.primary, fontWeight: 600 })), grow(k), k.icon(I.share, 18, '#ffffff'), k.icon(I.list, 18, '#ffffff')),
      k.col({ borderRadius: '12px', backgroundColor: '#282828', overflow: 'clip', alignSelf: 'stretch', flexShrink: 0 },
        k.col({ height: '72px', padding: '14px', backgroundImage: 'linear-gradient(135deg, #be185d, #312e81)', alignSelf: 'stretch' }, k.text('About the artist', 15, { fontWeight: 700 })),
        k.row({ padding: '16px', gap: '12px', alignSelf: 'stretch' },
          k.col({ ...fx, gap: '2px' }, k.text('Kite Season', 16, { fontWeight: 700 }), k.text('1.2M monthly listeners', 13, { color: t.muted })),
          k.is('button', k.row({ height: '32px', paddingInline: '16px', borderRadius: '999px', border: '1px solid #7c7c7c', justifyContent: 'center', flexShrink: 0 }, k.text('Follow', 13, { fontWeight: 600 })))))));
});

// 25. Video streaming home.
const streamingHome = () => frame('Streaming home', 1440, 900, noir, (k) => {
  const { t } = k;
  const thumb = (title: string, a: string, b: string, pct = 0, badge = '') => k.col({ width: '256px', gap: '8px', flexShrink: 0 },
    k.col({ height: '144px', borderRadius: '6px', overflow: 'clip', backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, justifyContent: 'space-between', alignSelf: 'stretch' },
      k.row({ padding: '8px' }, badge ? k.tag(badge, '#ffffff', t.primary, { h: 20, radius: 3, size: 11 }) : ''),
      pct ? k.box({ height: '3px', alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.3)' }, k.box({ width: `${pct}%`, height: '3px', backgroundColor: t.primary })) : ''),
    k.text(title, 14, { color: t.muted }));
  const top10 = (n: string, a: string, b: string) => k.row({ width: '220px', height: '170px', alignItems: 'flex-end', flexShrink: 0 },
    k.text(n, 150, { fontWeight: 800, color: '#0a0a0a', lineHeight: '150px', textShadow: '0 0 2px #737373', marginRight: '-26px' }),
    k.box({ width: '116px', height: '170px', borderRadius: '4px', backgroundImage: `linear-gradient(160deg, ${a}, ${b})`, flexShrink: 0 }));
  const hero = k.col({ height: '600px', alignSelf: 'stretch', backgroundImage: 'linear-gradient(90deg, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0) 60%), linear-gradient(0deg, #0a0a0a 0%, rgba(10,10,10,0) 30%), linear-gradient(135deg, #1e3a8a, #0f766e 50%, #a16207)', flexShrink: 0 },
    k.row({ height: '72px', paddingInline: '56px', gap: '24px', alignSelf: 'stretch' },
      k.text('STREAMLY', 26, { color: t.primary, fontWeight: 800, letterSpacing: '0.04em' }), k.box({ width: '16px' }),
      k.text('Home', 14, { fontWeight: 600 }), ...['Series', 'Films', 'New and popular', 'My list'].map((w) => k.text(w, 14, { color: '#e5e5e5' })),
      grow(k), k.icon('search', 20, '#ffffff'), k.icon('bell', 20, '#ffffff'), k.box({ width: '32px', height: '32px', borderRadius: '4px', backgroundColor: '#2563eb' })),
    k.col({ paddingInline: '56px', paddingTop: '120px', gap: '16px', width: '640px' },
      k.row({ gap: '8px' }, k.text('N', 22, { color: t.primary, fontWeight: 800 }), k.text('S E R I E S', 13, { color: '#d4d4d4', fontWeight: 600 })),
      k.text('The Long Quiet', 64, { fontWeight: 800, lineHeight: '68px' }),
      k.row({ gap: '10px' }, k.text('2026', 14, { color: '#d4d4d4' }), k.row({ height: '20px', paddingInline: '6px', border: '1px solid #a3a3a3', borderRadius: '3px' }, k.text('TV-MA', 11, { color: '#d4d4d4' })), k.text('3 Seasons', 14, { color: '#d4d4d4' }), k.row({ height: '20px', paddingInline: '6px', border: '1px solid #a3a3a3', borderRadius: '3px' }, k.text('HD', 11, { color: '#d4d4d4' }))),
      k.text('A lighthouse keeper on a remote Norwegian island starts receiving radio messages from a ship that sank forty years ago.', 17, { whiteSpace: 'normal', lineHeight: '26px', color: '#e5e5e5' }),
      k.row({ gap: '12px', paddingTop: '8px' },
        k.is('button', k.row({ height: '48px', paddingInline: '28px', gap: '10px', borderRadius: '6px', backgroundColor: '#ffffff', justifyContent: 'center' }, k.icon('play', 22, '#000000'), k.text('Play', 18, { color: '#000000', fontWeight: 700 }))),
        k.is('button', k.row({ height: '48px', paddingInline: '24px', gap: '10px', borderRadius: '6px', backgroundColor: 'rgba(109,109,110,0.7)', justifyContent: 'center' }, k.icon('info', 22, '#ffffff'), k.text('More info', 18, { color: '#ffffff', fontWeight: 700 }))))),
    grow(k),
    k.row({ alignSelf: 'stretch', paddingBottom: '96px', paddingRight: '0px', gap: '12px' }, grow(k),
      iconBtn(k, I.volume, { size: 40, radius: 999, color: '#ffffff', style: { border: '1px solid rgba(255,255,255,0.7)' } }),
      k.row({ height: '36px', width: '110px', paddingLeft: '12px', borderLeft: '3px solid #d4d4d4', backgroundColor: 'rgba(51,51,51,0.6)' }, k.text('16+', 16, { color: '#ffffff' }))));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    hero,
    k.col({ paddingInline: '56px', gap: '12px', alignSelf: 'stretch', marginTop: '-60px' },
      k.text('Continue watching for Dana', 20, { fontWeight: 700 }),
      k.row({ gap: '8px', alignSelf: 'stretch', overflow: 'clip' },
        thumb('The Long Quiet · S2:E4', '#1e3a8a', '#0f766e', 62), thumb('Harbor Lights', '#7c2d12', '#facc15', 30, 'New episode'), thumb('Field Notes', '#14532d', '#a3e635', 85), thumb('Night Shift', '#312e81', '#db2777', 12), thumb('Salt and Iron', '#44403c', '#d6d3d1', 48), thumb('Undertow', '#0c4a6e', '#38bdf8', 70)),
      k.text('Top 10 shows in the U.S. today', 20, { fontWeight: 700, marginTop: '12px' }),
      k.row({ gap: '16px', alignSelf: 'stretch', overflow: 'clip' }, top10('1', '#7f1d1d', '#f97316'), top10('2', '#1e3a8a', '#60a5fa'), top10('3', '#14532d', '#86efac'), top10('4', '#581c87', '#e879f9'), top10('5', '#78350f', '#fde047'), top10('6', '#164e63', '#67e8f9'))));
});

// 26. Photo editor.
const photoEditor = () => frame('Photo editor', 1440, 900, themes.dark, (k) => {
  const { t } = k;
  const slider = (name: string, value: string, pos: number) => k.col({ gap: '8px', alignSelf: 'stretch' },
    k.row({ alignSelf: 'stretch' }, k.text(name, 13, { color: t.muted }), grow(k), k.text(value, 13, { fontWeight: 500 })),
    k.row({ height: '14px', alignSelf: 'stretch' }, k.box({ flexGrow: pos, height: '3px', backgroundColor: '#e5e7eb', borderRadius: '2px' }), k.box({ width: '14px', height: '14px', borderRadius: '999px', backgroundColor: '#ffffff', flexShrink: 0 }), k.box({ flexGrow: 100 - pos, height: '3px', backgroundColor: '#3a3d42', borderRadius: '2px' })));
  const preset = (name: string, a: string, b: string, on = false) => k.col({ ...fx, gap: '6px', alignItems: 'center' }, k.box({ height: '64px', alignSelf: 'stretch', borderRadius: '6px', backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, border: on ? `2px solid ${t.primary}` : '2px solid transparent' }), k.text(name, 11, { color: on ? t.text : t.muted }));
  const tool = (ic: string, on = false) => iconBtn(k, ic, { size: 40, border: false, bg: on ? t.soft : undefined, color: on ? t.text : t.muted, icon: 20 });
  const top = k.row({ height: '52px', paddingInline: '16px', gap: '14px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.box({ width: '24px', height: '24px', borderRadius: '6px', backgroundImage: 'linear-gradient(135deg, #f472b6, #6366f1)' }),
    k.text('IMG_2041.HEIC', 14, { fontWeight: 500 }), k.tag('Edited', '#a5b4fc', 'rgba(99,102,241,0.18)', { h: 20 }),
    k.box({ width: '12px' }), k.icon(I.undo, 18), k.icon(I.redo, 18, t.faint),
    grow(k),
    select(k, '100%', { w: '96px', h: 32, size: 13 }),
    k.is('button', k.ghost('Reset', { h: 32, size: 13 })),
    k.is('button', k.primary('Export', { h: 32, size: 13, lead: I.download })));
  const tools = k.col({ width: '60px', alignItems: 'center', paddingTop: '12px', gap: '6px', borderRight: `1px solid ${t.line}`, flexShrink: 0 }, tool(I.sun, true), tool(I.crop), tool(I.layers), tool(I.type));
  const canvas = k.col({ ...fx, alignItems: 'center', justifyContent: 'center', backgroundColor: '#050608', gap: '16px' },
    pic(k, '760px', '506px', '#f59e0b', '#1e3a8a', { boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }),
    k.row({ gap: '8px' }, ...[['#fbbf24', '#1e3a8a', true], ['#fca5a5', '#7f1d1d', false], ['#a7f3d0', '#065f46', false], ['#c4b5fd', '#4c1d95', false], ['#e5e7eb', '#374151', false]].map(([a, b, on]) => k.box({ width: '72px', height: '48px', borderRadius: '4px', backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, border: on ? '2px solid #ffffff' : '2px solid transparent', opacity: on ? 1 : 0.7 }))));
  const panel = k.col({ width: '320px', padding: '16px', gap: '18px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
    k.segmented(['Adjust', 'Filters', 'Crop'], 0),
    k.row({ alignSelf: 'stretch' }, k.text('Light', 14, { fontWeight: 600 }), grow(k), k.is('button', k.soft('Auto', { h: 28, size: 12 }))),
    slider('Exposure', '+0.35', 58), slider('Contrast', '+12', 56), slider('Highlights', '−40', 30), slider('Shadows', '+28', 64),
    k.text('Color', 14, { fontWeight: 600 }),
    slider('Temperature', '5,600K', 52), slider('Saturation', '+8', 54),
    k.text('Presets', 14, { fontWeight: 600 }),
    k.row({ gap: '8px', alignSelf: 'stretch' }, preset('Original', '#f59e0b', '#1e3a8a', true), preset('Vivid', '#fb7185', '#1d4ed8'), preset('Mono', '#e5e7eb', '#111827')),
    k.text('Size', 14, { fontWeight: 600 }),
    k.row({ gap: '8px', alignSelf: 'stretch' },
      k.col({ ...fx }, k.is('field', k.input({ h: 32, value: '4032', lead: '<path d="M4 6h16" /><path d="M4 6v4" /><path d="M20 6v4" />' }))),
      k.icon('lock', 14),
      k.col({ ...fx }, k.is('field', k.input({ h: 32, value: '3024', lead: '<path d="M6 4v16" /><path d="M6 4h4" /><path d="M6 20h4" />' })))));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, top, k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, tools, canvas, panel));
});

// 27. Maps, directions, iOS.
const directions = () => frame('Directions', 390, 844, themes.ios, (k) => {
  const { t } = k;
  const at = (l: number, tp: number, w: number, h: number, c: string, style: object = {}) => k.box({ position: 'absolute', left: `${l}px`, top: `${tp}px`, width: `${w}px`, height: `${h}px`, backgroundColor: c, ...style });
  const mode = (ic: string, time: string, on = false) => k.row({ ...fx, height: '34px', gap: '4px', justifyContent: 'center', borderRadius: '8px', backgroundColor: on ? t.primary : 'transparent' }, k.icon(ic, 15, on ? '#ffffff' : t.text), k.text(time, 12, { color: on ? '#ffffff' : t.text, fontWeight: 600 }));
  const route = (time: string, sub: string, via: string, best = false) => k.row({ paddingBlock: '14px', gap: '12px', alignSelf: 'stretch', borderBottom: `0.5px solid ${t.line}` },
    k.col({ ...fx, gap: '2px' }, k.text(time, 22, { fontWeight: 700 }), k.text(sub, 14, { color: t.muted }), k.text(via, 13, { color: best ? '#1b7f3b' : t.muted })),
    k.is('button', k.row({ width: '76px', height: '44px', borderRadius: '10px', backgroundColor: '#34c759', justifyContent: 'center', flexShrink: 0 }, k.text('GO', 17, { color: '#ffffff', fontWeight: 700 }))));
  return k.col({ alignSelf: 'stretch', flexGrow: 1, position: 'relative', backgroundColor: '#e9ece5' },
    at(0, 0, 390, 844, '#e9ece5'),
    at(-20, 300, 440, 14, '#ffffff', { transform: 'rotate(-8deg)' }),
    at(150, -20, 14, 600, '#ffffff', { transform: 'rotate(12deg)' }),
    at(40, 380, 150, 110, '#cfe8c4', { borderRadius: '18px' }),
    at(250, 120, 160, 140, '#b8dcf3', { borderRadius: '40px 0px 0px 60px' }),
    at(96, 430, 7, 120, t.primary, { borderRadius: '4px' }),
    at(96, 300, 7, 136, t.primary, { borderRadius: '4px' }),
    at(96, 300, 150, 7, t.primary, { borderRadius: '4px' }),
    at(88, 540, 22, 22, '#ffffff', { borderRadius: '999px', border: `6px solid ${t.primary}` }),
    at(234, 280, 26, 26, '#ff3b30', { borderRadius: '999px 999px 999px 4px', transform: 'rotate(-45deg)' }),
    status(k),
    k.col({ position: 'absolute', left: '12px', top: '54px', width: '366px', padding: '12px', gap: '10px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 6px 24px rgba(0,0,0,0.14)' },
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.col({ alignItems: 'center', gap: '4px', width: '14px' }, k.box({ width: '10px', height: '10px', borderRadius: '999px', backgroundColor: t.primary }), k.box({ width: '2px', height: '30px', backgroundColor: t.line }), k.icon(I.pin, 14, '#ff3b30')),
        k.col({ ...fx, gap: '8px' },
          k.is('field', k.row({ height: '40px', paddingInline: '12px', borderRadius: '10px', backgroundColor: '#f2f2f7', alignSelf: 'stretch' }, k.text('My Location', 16, { color: t.primary }))),
          k.is('field', k.row({ height: '40px', paddingInline: '12px', borderRadius: '10px', backgroundColor: '#f2f2f7', alignSelf: 'stretch' }, k.text('Ferry Building', 16)))),
        iconBtn(k, I.swap, { size: 32, radius: 999, border: false, bg: '#f2f2f7', color: t.text, icon: 16 })),
      k.row({ gap: '4px', alignSelf: 'stretch' }, mode(I.car, '18 min', true), mode(I.bus, '32 min'), mode(I.walk, '1 hr'), mode(I.bike, '22 min'))),
    iconBtn(k, I.navigation, { size: 44, radius: 10, border: false, bg: '#ffffff', color: t.primary, icon: 20, style: { position: 'absolute', left: '334px', top: '252px', boxShadow: '0 2px 10px rgba(0,0,0,0.15)' } }),
    k.col({ position: 'absolute', left: '0px', top: '508px', width: '390px', height: '336px', paddingInline: '16px', paddingTop: '8px', borderRadius: '16px 16px 0px 0px', backgroundColor: '#ffffff', boxShadow: '0 -4px 20px rgba(0,0,0,0.1)' },
      k.row({ justifyContent: 'center', alignSelf: 'stretch', paddingBottom: '8px' }, k.box({ width: '36px', height: '5px', borderRadius: '3px', backgroundColor: '#d1d1d6' })),
      k.row({ alignSelf: 'stretch' }, k.text('Directions', 20, { fontWeight: 700 }), grow(k), k.text('Avoid', 15, { color: t.primary }), k.icon('chevronDown', 14, t.primary)),
      route('18 min', '4.2 mi · Fastest route', 'via US-101 N', true),
      route('21 min', '4.8 mi', 'via Market St'),
      k.row({ gap: '8px', paddingTop: '12px' }, k.icon('plus', 16, t.primary), k.text('Add stop', 15, { color: t.primary }))));
});

// 28. Fitness tracker, mobile dark.
const fitnessToday = () => frame('Fitness today', 390, 844, lime, (k) => {
  const { t } = k;
  const ring = (size: number, color: string, ...kids: string[]) => k.row({ width: `${size}px`, height: `${size}px`, borderRadius: '999px', border: `14px solid ${color}33`, borderTopColor: color, borderRightColor: color, justifyContent: 'center', flexShrink: 0 }, ...kids);
  const legend = (color: string, name: string, value: string) => k.row({ gap: '10px' }, k.box({ width: '4px', height: '32px', borderRadius: '2px', backgroundColor: color }), k.col({}, k.text(name, 12, { color: t.muted }), k.text(value, 16, { fontWeight: 600 })));
  const tile = (ic: string, color: string, label: string, value: string, unit: string) => k.col({ ...fx, padding: '14px', gap: '8px', borderRadius: '16px', backgroundColor: t.field },
    k.row({ gap: '6px' }, k.icon(ic, 14, color), k.text(label, 12, { color: t.muted })),
    k.row({ gap: '4px', alignItems: 'baseline' }, k.text(value, 22, { fontWeight: 700 }), k.text(unit, 12, { color: t.muted })));
  const workout = (ic: string, name: string, sub: string, when: string) => k.row({ height: '60px', gap: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
    k.row({ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: t.soft, justifyContent: 'center' }, k.icon(ic, 18, t.primary)),
    k.col({ ...fx, gap: '2px' }, k.text(name, 15, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted })), k.text(when, 12, { color: t.faint }), k.icon('chevronRight', 16, t.faint));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.col({ paddingInline: '20px', gap: '16px', alignSelf: 'stretch', flexGrow: 1, flexBasis: '0px', minHeight: '0px', overflow: 'clip' },
      k.row({ alignSelf: 'stretch', paddingTop: '6px' }, k.col({ gap: '2px' }, k.text('Sunday, Dec 6', 13, { color: t.muted }), k.text('Today', 30, { fontWeight: 700 })), grow(k),
        k.row({ height: '28px', gap: '6px', paddingInline: '10px', borderRadius: '999px', backgroundColor: 'rgba(251,146,60,0.14)' }, k.icon(I.flame, 14, '#fb923c'), k.text('12-day streak', 12, { color: '#fdba74', fontWeight: 600 }))),
      k.segmented(['Day', 'Week', 'Month'], 0),
      k.row({ padding: '18px', gap: '22px', borderRadius: '20px', backgroundColor: t.field, alignSelf: 'stretch' },
        ring(150, '#fa114f', ring(118, '#a6ff00', ring(86, '#00e5ff'))),
        k.col({ gap: '12px' }, legend('#fa114f', 'Move', '420 / 600 kcal'), legend('#a6ff00', 'Exercise', '32 / 45 min'), legend('#00e5ff', 'Stand', '9 / 12 hr'))),
      k.is('button', k.primary('Start workout', { h: 54, radius: 16, size: 16, weight: 700, lead: 'play' })),
      k.row({ gap: '10px', alignSelf: 'stretch' }, tile(I.walk, '#a6ff00', 'Steps', '8,412', ''), tile(I.navigation, '#00e5ff', 'Distance', '6.1', 'km')),
      k.row({ gap: '10px', alignSelf: 'stretch' }, tile('heart', '#fa114f', 'Heart rate', '64', 'bpm avg'), tile(I.clock, '#c4b5fd', 'Sleep', '7h 20m', '')),
      k.row({ alignSelf: 'stretch', paddingTop: '4px' }, k.text('Recent workouts', 17, { fontWeight: 700 }), grow(k), k.text('See all', 14, { color: t.primary, fontWeight: 500 })),
      workout(I.walk, 'Morning run', '5.2 km · 28:14 · 312 kcal', 'Today'),
      workout(I.bike, 'Evening ride', '18.4 km · 46:02', 'Fri')),
    tabBar(k, [['home', 'Today'], [I.activity, 'Activity'], [I.flame, 'Workouts'], ['user', 'Profile']], 0, { bg: t.bg }));
});

// 29. Product page with the cart drawer open. The page behind the scrim is
// inert while the drawer is open, so its Add to cart is 'maybe'.
const productCart = () => frame('Product page with cart', 1440, 900, themes.light, (k) => {
  const { t } = k;
  const ink = '#111111';
  const black = (words: string, h: number, style: object = {}) => k.row({ height: `${h}px`, borderRadius: '6px', backgroundColor: ink, justifyContent: 'center', alignSelf: 'stretch', flexShrink: 0, ...style }, k.text(words, 15, { color: '#ffffff', fontWeight: 600 }));
  const option = (words: string, on = false) => k.row({ height: '40px', paddingInline: '18px', borderRadius: '8px', border: on ? `2px solid ${ink}` : `1px solid ${t.line}`, justifyContent: 'center', flexShrink: 0 }, k.text(words, 14, { fontWeight: on ? 600 : 400 }));
  const swatch = (c: string, on = false) => k.row({ width: '36px', height: '36px', borderRadius: '999px', border: on ? `2px solid ${ink}` : '2px solid transparent', justifyContent: 'center' }, k.box({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: c }));
  const nav = k.row({ height: '64px', paddingInline: '40px', gap: '28px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', flexShrink: 0 },
    k.text('FORM', 20, { fontWeight: 800, letterSpacing: '0.2em' }),
    ...['Shop', 'Furniture', 'Lighting', 'Textiles', 'Journal'].map((w, i) => k.name('Nav item', k.text(w, 14, { color: i === 1 ? ink : t.muted, fontWeight: i === 1 ? 600 : 400 }))),
    grow(k), k.icon('search', 20, ink), k.icon('user', 20, ink),
    k.row({ position: 'relative' }, k.icon(I.bag, 20, ink), k.name('Badge', k.row({ position: 'absolute', right: '-8px', top: '-6px', width: '16px', height: '16px', borderRadius: '999px', backgroundColor: ink, justifyContent: 'center' }, k.text('2', 10, { color: '#ffffff', fontWeight: 700 })))));
  const gallery = k.row({ gap: '12px', alignItems: 'flex-start' },
    k.col({ gap: '10px' }, ...[['#e7e5e4', '#a8a29e', true], ['#d6d3d1', '#78716c', false], ['#f5f5f4', '#d6d3d1', false], ['#e7e5e4', '#57534e', false]].map(([a, b, on]) => pic(k, '72px', '72px', a as string, b as string, { borderRadius: '6px', border: on ? `2px solid ${ink}` : 'none' }))),
    pic(k, '440px', '560px', '#f5f5f4', '#a8a29e', { borderRadius: '8px' }));
  const info = k.col({ width: '400px', gap: '16px', flexShrink: 0 },
    k.text('Arlo Lounge Chair', 30, { fontWeight: 600 }),
    k.row({ gap: '6px' }, ...[0, 1, 2, 3, 4].map(() => k.icon('star', 14, '#f59e0b')), k.text('4.8 · 126 reviews', 13, { color: t.muted, textDecoration: 'underline' })),
    k.row({ gap: '12px' }, k.text('$649', 24, { fontWeight: 600 }), k.name('Tag', k.tag('Free shipping', '#166534', '#dcfce7'))),
    k.text('or 4 payments of $162.25', 13, { color: t.muted }),
    rule(k),
    k.text('Fabric · Oat boucle', 14, { fontWeight: 500 }),
    k.row({ gap: '6px' }, swatch('#e8dcc8', true), swatch('#9c8b74'), swatch('#4b5563'), swatch('#7f1d1d')),
    k.text('Leg finish', 14, { fontWeight: 500 }),
    k.row({ gap: '8px' }, option('Walnut', true), option('Oak'), option('Black')),
    k.name('Button', k.is('maybe', black('Add to cart', 52, { marginTop: '8px' }))),
    k.row({ gap: '8px', justifyContent: 'center' }, k.icon('heart', 16, ink), k.text('Add to wishlist', 14)),
    k.col({ gap: '10px', paddingTop: '8px' }, k.row({ gap: '10px' }, k.icon(I.clock, 16), k.text('Ships in 2–3 weeks', 14, { color: t.muted })), k.row({ gap: '10px' }, k.icon(I.refresh, 16), k.text('30-day returns, free pickup', 14, { color: t.muted }))));
  const item = (name: string, variant: string, price: string, a: string, b: string, qty: string) => k.row({ gap: '14px', paddingBlock: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' },
    pic(k, '88px', '88px', a, b, { borderRadius: '6px' }),
    k.col({ ...fx, gap: '4px' }, k.row({ alignSelf: 'stretch' }, k.text(name, 15, { fontWeight: 500 }), grow(k), k.text(price, 15, { fontWeight: 500 })), k.text(variant, 13, { color: t.muted }),
      k.row({ gap: '16px', paddingTop: '8px', alignSelf: 'stretch' }, qty, grow(k), k.text('Remove', 13, { color: t.muted, textDecoration: 'underline' }))));
  const drawer = k.col({ position: 'absolute', left: '1020px', top: '0px', width: '420px', height: '900px', backgroundColor: '#ffffff', boxShadow: '-8px 0 30px rgba(0,0,0,0.12)' },
    k.row({ height: '64px', paddingInline: '24px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Your cart (2)', 18, { fontWeight: 600 }), grow(k), k.name('Icon button', iconBtn(k, 'x', { size: 32, border: false }))),
    k.col({ paddingInline: '24px', paddingBlock: '12px', gap: '8px', backgroundColor: '#f0fdf4', alignSelf: 'stretch' }, k.text('You’ve unlocked free shipping', 13, { color: '#166534', fontWeight: 500 }), bar(k, 100, '#16a34a', '#dcfce7', 4)),
    k.col({ paddingInline: '24px', alignSelf: 'stretch' },
      item('Arlo Lounge Chair', 'Oat boucle · Walnut', '$649', '#f5f5f4', '#a8a29e', stepper(k, 1, { h: 30, round: false })),
      item('Linen Throw Pillow', 'Rust · 20 × 20 in', '$69', '#fdba74', '#9a3412', select(k, 'Qty 1', { w: '92px', h: 30, size: 13 }))),
    grow(k),
    k.col({ padding: '24px', gap: '12px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text('Add a note to your order', 13, { textDecoration: 'underline' }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.col({ ...fx }, k.name('Input', k.is('field', k.input({ h: 44, placeholder: 'Discount code', radius: 6 })))), k.name('Button', k.is('button', k.outline('Apply', { h: 44, radius: 6 })))),
      k.row({ alignSelf: 'stretch' }, k.text('Subtotal', 15), grow(k), k.text('$718.00', 15, { fontWeight: 600 })),
      k.text('Taxes and shipping calculated at checkout', 12, { color: t.muted }),
      k.name('Button', k.is('button', black('Checkout · $718.00', 52))),
      k.text('Continue shopping', 14, { textAlign: 'center', textDecoration: 'underline' })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1, position: 'relative' },
    nav,
    k.row({ paddingInline: '40px', paddingTop: '16px', gap: '6px', alignSelf: 'stretch' }, k.text('Home', 13, { color: t.muted }), k.text('/', 13, { color: t.faint }), k.text('Furniture', 13, { color: t.muted }), k.text('/', 13, { color: t.faint }), k.text('Chairs', 13)),
    k.row({ paddingInline: '40px', paddingTop: '20px', gap: '48px', alignItems: 'flex-start', alignSelf: 'stretch' }, gallery, info),
    k.box({ position: 'absolute', left: '0px', top: '0px', width: '1440px', height: '900px', backgroundColor: 'rgba(0,0,0,0.35)' }),
    drawer);
});

// 30. Checkout.
const checkout = () => frame('Checkout', 1280, 1500, shop, (k) => {
  const { t } = k;
  const f = (ph: string, o: { trail?: string, kind?: 'field' | 'email' } = {}) => k.is(o.kind ?? 'field', k.input({ h: 48, radius: 6, placeholder: ph, trail: o.trail }));
  const wrap = (html: string) => k.col({ ...fx }, html);
  const h = (words: string) => k.text(words, 19, { fontWeight: 600, marginTop: '12px' });
  const crumb = (words: string, state: 'done' | 'on' | 'todo') => k.text(words, 13, { color: state === 'done' ? t.primary : state === 'on' ? t.text : t.muted, fontWeight: state === 'on' ? 500 : 400 });
  const brand = (words: string, bg: string, fg: string) => k.row({ width: '38px', height: '24px', borderRadius: '4px', backgroundColor: bg, justifyContent: 'center', border: `1px solid ${t.line}` }, k.text(words, 9, { color: fg, fontWeight: 800 }));
  const ship = (name: string, sub: string, price: string, on = false, last = false) => k.row({ height: '64px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', backgroundColor: on ? '#f0f5fa' : t.field, border: on ? `1px solid ${t.primary}` : 'none', borderBottom: last || on ? undefined : `1px solid ${t.line}`, borderRadius: on ? '6px 6px 0px 0px' : '0px 0px 6px 6px' },
    k.row({ width: '18px', height: '18px', borderRadius: '999px', border: `${on ? 6 : 1}px solid ${on ? t.primary : t.line}`, backgroundColor: '#ffffff', flexShrink: 0 }),
    k.col({ ...fx, gap: '2px' }, k.text(name, 14), k.text(sub, 13, { color: t.muted })), k.text(price, 14, { fontWeight: 600 }));
  const express = (bg: string, words: string, fg: string, style: object = {}) => k.is('button', k.row({ ...fx, height: '48px', borderRadius: '6px', backgroundColor: bg, justifyContent: 'center' }, k.text(words, 17, { color: fg, fontWeight: 800, ...style })));
  const left = k.col({ width: '700px', paddingBlock: '40px', paddingLeft: '120px', paddingRight: '48px', gap: '14px', flexShrink: 0 },
    k.text('FORM', 22, { fontWeight: 800, letterSpacing: '0.2em' }),
    k.row({ gap: '8px' }, crumb('Cart', 'done'), k.icon('chevronRight', 12, t.faint), crumb('Information', 'on'), k.icon('chevronRight', 12, t.faint), crumb('Shipping', 'todo'), k.icon('chevronRight', 12, t.faint), crumb('Payment', 'todo')),
    k.text('Express checkout', 13, { color: t.muted, textAlign: 'center', marginTop: '8px' }),
    k.row({ gap: '10px', alignSelf: 'stretch' }, express('#5a31f4', 'Shop Pay', '#ffffff'), express('#ffc439', 'PayPal', '#003087', { fontStyle: 'italic' }), express('#000000', 'G Pay', '#ffffff')),
    k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ ...fx, height: '1px', backgroundColor: t.line }), k.text('OR', 12, { color: t.muted }), k.box({ ...fx, height: '1px', backgroundColor: t.line })),
    k.row({ alignSelf: 'stretch' }, h('Contact'), grow(k), k.text('Log in', 13, { color: t.primary, textDecoration: 'underline', marginTop: '12px' })),
    f('Email', { kind: 'email' }),
    k.checkbox('Email me with news and offers', true),
    h('Delivery'),
    select(k, 'United States', { h: 48, radius: 6 }),
    k.row({ gap: '12px', alignSelf: 'stretch' }, wrap(f('First name')), wrap(f('Last name'))),
    f('Address', { trail: 'search' }),
    f('Apartment, suite, etc. (optional)'),
    k.row({ gap: '12px', alignSelf: 'stretch' }, wrap(f('City')), wrap(select(k, 'State', { h: 48, radius: 6, placeholder: true })), wrap(f('ZIP code'))),
    f('Phone', { trail: 'info' }),
    h('Shipping method'),
    k.col({ borderRadius: '6px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, ship('Standard', '3 to 5 business days', 'FREE', true), ship('Express', '1 to 2 business days', '$24.00', false, true)),
    h('Payment'),
    k.text('All transactions are secure and encrypted.', 13, { color: t.muted }),
    k.col({ borderRadius: '6px', border: `1px solid ${t.line}`, alignSelf: 'stretch', overflow: 'clip' },
      k.row({ height: '52px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', backgroundColor: '#f0f5fa', borderBottom: `1px solid ${t.primary}` },
        k.row({ width: '18px', height: '18px', borderRadius: '999px', border: `6px solid ${t.primary}`, backgroundColor: '#ffffff' }), k.text('Credit card', 14), grow(k),
        brand('VISA', '#ffffff', '#1a1f71'), brand('MC', '#ffffff', '#eb001b'), brand('AMEX', '#2e77bc', '#ffffff')),
      k.col({ padding: '16px', gap: '12px', backgroundColor: t.soft, alignSelf: 'stretch' },
        f('Card number', { trail: 'lock' }),
        k.row({ gap: '12px', alignSelf: 'stretch' }, wrap(f('Expiration date (MM / YY)')), wrap(f('Security code', { trail: 'info' }))),
        f('Name on card')),
      k.row({ height: '52px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.row({ width: '18px', height: '18px', borderRadius: '999px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }), k.text('PayPal', 14))),
    k.is('button', k.primary('Pay now', { h: 56, radius: 6, size: 17, weight: 600 })),
    k.row({ gap: '16px', paddingTop: '16px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch', marginTop: '16px' }, ...['Refund policy', 'Shipping', 'Privacy policy', 'Terms of service'].map((w) => k.text(w, 12, { color: t.primary, textDecoration: 'underline' }))));
  const line = (name: string, variant: string, price: string, a: string, b: string) => k.row({ gap: '14px', alignSelf: 'stretch' },
    k.box({ width: '64px', height: '64px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, position: 'relative', flexShrink: 0 },
      k.row({ position: 'absolute', right: '-8px', top: '-8px', width: '22px', height: '22px', borderRadius: '999px', backgroundColor: '#666666', justifyContent: 'center' }, k.text('1', 12, { color: '#ffffff', fontWeight: 600 }))),
    k.col({ ...fx, gap: '2px' }, k.text(name, 14, { fontWeight: 500 }), k.text(variant, 12, { color: t.muted })), k.text(price, 14));
  const sum = (key: string, value: string) => k.row({ alignSelf: 'stretch' }, k.text(key, 14), grow(k), k.text(value, 14));
  const right = k.col({ ...fx, paddingBlock: '40px', paddingLeft: '48px', paddingRight: '120px', gap: '18px', backgroundColor: '#f5f5f5', borderLeft: `1px solid ${t.line}` },
    line('Arlo Lounge Chair', 'Oat boucle / Walnut', '$649.00', '#f5f5f4', '#a8a29e'),
    line('Linen Throw Pillow', 'Rust / 20 × 20 in', '$69.00', '#fdba74', '#9a3412'),
    k.row({ gap: '10px', alignSelf: 'stretch' }, k.col({ ...fx }, k.is('field', k.input({ h: 48, radius: 6, placeholder: 'Discount code or gift card' }))), k.is('button', k.outline('Apply', { h: 48, radius: 6 }))),
    sum('Subtotal · 2 items', '$718.00'), sum('Shipping', 'FREE'), sum('Estimated taxes', '$63.20'),
    k.row({ alignSelf: 'stretch', alignItems: 'baseline', gap: '8px' }, k.text('Total', 19, { fontWeight: 600 }), grow(k), k.text('USD', 12, { color: t.muted }), k.text('$781.20', 22, { fontWeight: 600 })));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, left, right);
});

// 31. Marketplace, new listing form.
const sellItem = () => frame('Marketplace listing form', 1280, 1040, themes.warm, (k) => {
  const { t } = k;
  const photo = (a: string, b: string, cover = false) => k.box({ width: '120px', height: '120px', borderRadius: '10px', backgroundImage: `linear-gradient(135deg, ${a}, ${b})`, position: 'relative', flexShrink: 0 },
    cover ? k.row({ position: 'absolute', left: '8px', top: '8px' }, k.tag('Cover', '#ffffff', 'rgba(28,25,23,0.7)', { h: 20, radius: 4, size: 11 })) : '');
  const top = k.row({ height: '64px', paddingInline: '40px', gap: '16px', borderBottom: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch', flexShrink: 0 },
    k.text('stoop', 24, { fontWeight: 700, color: t.primary }), k.box({ width: '1px', height: '24px', backgroundColor: t.line }), k.text('Sell an item', 15, { fontFamily: ui, color: t.muted }),
    grow(k),
    k.is('button', k.outline('Save draft', { h: 38 })),
    k.is('button', k.primary('Publish', { h: 38 })));
  const form = k.col({ width: '660px', gap: '22px', flexShrink: 0 },
    k.text('List an item', 30, { fontWeight: 700 }),
    k.col({ gap: '8px', alignSelf: 'stretch' }, k.label('Photos'), k.text('Add up to 10. The first one is the cover.', 13, { color: t.muted }),
      k.row({ gap: '10px' }, photo('#78350f', '#d6a76b', true), photo('#92400e', '#fcd34d'), photo('#57534e', '#d6d3d1'),
        k.is('maybe', k.col({ width: '120px', height: '120px', borderRadius: '10px', border: `1.5px dashed ${t.faint}`, alignItems: 'center', justifyContent: 'center', gap: '6px', flexShrink: 0 }, k.icon('plus', 20, t.muted), k.text('Add photo', 13, { color: t.muted, fontFamily: ui }))))),
    k.labelled('Title', k.is('field', k.input({ value: 'Mid-century walnut sideboard' })), k.text('28 / 80', 12, { color: t.faint, alignSelf: 'flex-end' })),
    k.labelled('Category', select(k, 'Furniture  ›  Storage')),
    k.col({ gap: '8px', alignSelf: 'stretch' }, k.label('Condition'), k.chips(['New', 'Like new', 'Good', 'Fair'], { selected: 1, h: 34 })),
    k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-end' },
      k.col({ width: '220px', gap: '6px' }, k.label('Price'), k.is('field', k.input({ lead: '<path d="M12 2v20" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />', value: '480' }))),
      k.row({ gap: '10px', height: '40px' }, k.toggle(true), k.text('Accept offers', 14, { fontFamily: ui }))),
    k.labelled('Description', area(k, 'Solid walnut, made in Denmark in the 1960s. Two sliding doors, three drawers. Small scratch on the top, see photo 3.', 120, { value: true })),
    k.col({ gap: '10px', alignSelf: 'stretch' }, k.label('Delivery'), k.row({ gap: '24px' }, k.checkbox('Local pickup', true), k.checkbox('Ship it', false))),
    k.labelled('Pickup ZIP code', k.is('field', k.input({ value: '11215', w: '160px' }))));
  const tip = (words: string) => k.row({ gap: '8px', alignItems: 'flex-start', alignSelf: 'stretch' }, k.icon('check', 14, '#15803d', { marginTop: '3px' }), k.text(words, 13, { whiteSpace: 'normal', fontFamily: ui, ...fx }));
  const side = k.col({ width: '360px', gap: '16px', flexShrink: 0, paddingTop: '52px' },
    k.text('Preview', 13, { color: t.muted, fontFamily: ui, fontWeight: 600 }),
    k.col({ borderRadius: '14px', overflow: 'clip', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      pic(k, '360px', '240px', '#78350f', '#d6a76b'),
      k.col({ padding: '16px', gap: '8px', alignSelf: 'stretch' },
        k.text('$480', 22, { fontWeight: 700 }),
        k.text('Mid-century walnut sideboard', 15),
        k.text('Brooklyn, NY · Listed just now', 13, { color: t.muted, fontFamily: ui }),
        k.row({ gap: '10px', paddingTop: '4px' }, face(k, 'SR', 28, '#fed7aa', '#9a3412'), k.text('Sam Rivera · 4.9 (31 sales)', 13, { fontFamily: ui })),
        k.is('maybe', k.primary('Message seller', { h: 40 })))),
    k.col({ padding: '16px', gap: '10px', borderRadius: '14px', backgroundColor: t.soft, alignSelf: 'stretch' },
      k.text('Tips for a quick sale', 14, { fontWeight: 600, fontFamily: ui }),
      tip('Shoot in daylight, with the whole piece in frame'), tip('Give measurements in the description'), tip('Price within 10% of similar listings')));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 }, top,
    k.row({ gap: '56px', paddingTop: '32px', justifyContent: 'center', alignItems: 'flex-start', alignSelf: 'stretch' }, form, side));
});

// 32. Settings: members and invites.
const members = () => frame('Members settings', 1440, 900, themes.light, (k) => {
  const { t } = k;
  const person = (initials: string, bg: string, name: string, email: string, role: string, seen: string, pending = false) => k.row({ height: '60px', paddingInline: '16px', gap: '12px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
    face(k, initials, 32, bg, '#ffffff'),
    k.col({ width: '320px', gap: '1px' }, k.row({ gap: '8px' }, k.text(name, 14, { fontWeight: 500 }), pending ? k.name('Badge', k.tag('Pending', '#a16207', '#fef9c3', { h: 20, size: 11 })) : ''), k.text(email, 13, { color: t.muted })),
    k.text(seen, 13, { color: t.muted, width: '180px' }),
    k.row({ gap: '4px', width: '120px' }, k.text(role, 14), k.icon('chevronDown', 14)),
    grow(k), pending ? k.text('Resend', 13, { color: t.primary, fontWeight: 500 }) : '', k.icon('more', 16));
  const group = (words: string) => k.text(words, 12, { color: t.faint, fontWeight: 600, paddingInline: '10px', marginTop: '14px' });
  const side = k.col({ width: '240px', padding: '20px 12px', gap: '2px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa', flexShrink: 0 },
    k.row({ gap: '8px', paddingInline: '10px', height: '32px' }, k.icon('arrowLeft', 16), k.text('Settings', 15, { fontWeight: 600 })),
    group('WORKSPACE'),
    navItem(k, 'settings', 'General', false, { name: 'Nav item' }), navItem(k, I.users, 'Members', true, { name: 'Nav item' }), navItem(k, I.card, 'Billing', false, { name: 'Nav item' }),
    navItem(k, I.layers, 'Integrations', false, { name: 'Nav item' }), navItem(k, I.shield, 'Security', false, { name: 'Nav item' }),
    group('ACCOUNT'),
    navItem(k, 'user', 'Profile', false, { name: 'Nav item' }), navItem(k, 'bell', 'Notifications', false, { name: 'Nav item' }));
  const invite = k.name('Card', card(k, { padding: '20px', gap: '14px', alignSelf: 'stretch' },
    k.col({ gap: '2px' }, k.text('Invite teammates', 15, { fontWeight: 600 }), k.text('They’ll get an email with a link to join Acme.', 13, { color: t.muted })),
    k.row({ gap: '8px', alignSelf: 'stretch' },
      k.col({ ...fx }, k.name('Input', k.is('email', k.input({ lead: 'mail', placeholder: 'name@acme.com, another@acme.com' })))),
      k.name('Select', select(k, 'Member', { w: '140px' })),
      k.name('Button', k.is('button', k.primary('Send invites', { h: 40 })))),
    rule(k),
    k.row({ gap: '8px', alignSelf: 'stretch' },
      k.col({ ...fx, gap: '6px' }, k.text('Or share an invite link', 13, { fontWeight: 500 }),
        k.is('maybe', k.row({ height: '36px', paddingInline: '12px', borderRadius: '8px', backgroundColor: t.soft, border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('https://acme.app/join/7Kq2-xP9w', 13, { color: t.muted, fontFamily: 'Menlo, monospace' })))),
      k.col({ gap: '6px', justifyContent: 'flex-end', alignSelf: 'stretch' }, k.name('Button', k.is('button', k.outline('Copy link', { h: 36, size: 13, lead: 'copy' }))))),
    k.row({ gap: '10px' }, k.toggle(true), k.text('Anyone with an @acme.com email can join without an invite', 13))));
  const table = card(k, { alignSelf: 'stretch', overflow: 'clip' },
    k.row({ height: '60px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch' },
      k.name('Search', k.is('search', k.input({ w: '260px', h: 36, lead: 'search', placeholder: 'Search members' }))),
      k.row({ gap: '4px' }, ...[['Active', '12'], ['Pending', '3']].map(([w, n], i) => k.name('Tab', k.row({ height: '30px', gap: '6px', paddingInline: '10px', borderRadius: '6px', backgroundColor: i === 0 ? t.soft : 'transparent' }, k.text(w, 13, { fontWeight: 500, color: i === 0 ? t.text : t.muted }), k.text(n, 12, { color: t.faint }))))),
      grow(k),
      k.is('button', k.outline('Export CSV', { h: 34, size: 13, lead: I.download }))),
    k.row({ height: '34px', paddingInline: '16px', gap: '12px', backgroundColor: '#f9fafb', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text('Name', 12, { color: t.muted, fontWeight: 500, width: '364px' }), k.text('Last active', 12, { color: t.muted, fontWeight: 500, width: '180px' }), k.text('Role', 12, { color: t.muted, fontWeight: 500 })),
    person('JL', '#2563eb', 'Jordan Lee', 'jordan@acme.com', 'Owner', 'Online now'),
    person('MR', '#db2777', 'Maya Ross', 'maya@acme.com', 'Admin', '2 hours ago'),
    person('DK', '#0d9488', 'Dev Kumar', 'dev@acme.com', 'Member', 'Yesterday'),
    person('SO', '#9333ea', 'Sara Ortiz', 'sara@acme.com', 'Member', 'Dec 1'),
    person('PW', '#9ca3af', 'priya.w@acme.com', 'Invited by Jordan Lee', 'Member', 'Invited Dec 4', true));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, side,
    k.col({ ...fx, paddingBlock: '32px', paddingInline: '48px', gap: '20px' },
      k.col({ gap: '4px', width: '880px' }, k.text('Members', 24, { fontWeight: 600 }), k.text('Manage who can see and edit the Acme workspace.', 14, { color: t.muted })),
      k.col({ width: '880px', gap: '20px' }, invite, table,
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('12 of 15 seats used', 13, { color: t.muted }), k.col({ width: '160px' }, bar(k, 80, t.primary, t.soft, 6)), k.text('Add seats', 13, { color: t.primary, fontWeight: 500 })))));
});

// 33. Sign in, desktop split.
const signIn = () => frame('Sign in', 1280, 800, themes.light, (k) => {
  const { t } = k;
  const brand = k.col({ width: '560px', padding: '48px', gap: '20px', backgroundImage: 'linear-gradient(160deg, #1e3a8a, #2563eb 60%, #60a5fa)', flexShrink: 0 },
    k.row({ gap: '10px' }, k.box({ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#ffffff' }), k.text('Ledgerly', 20, { color: '#ffffff', fontWeight: 700 })),
    grow(k),
    k.text('“We closed the books four days faster in the first month. Our auditors noticed.”', 26, { color: '#ffffff', whiteSpace: 'normal', lineHeight: '36px', fontWeight: 500 }),
    k.row({ gap: '12px' }, face(k, 'HN', 40, '#bfdbfe', '#1e3a8a'), k.col({}, k.text('Hana Nakamura', 15, { color: '#ffffff', fontWeight: 600 }), k.text('Controller, Fieldwork', 13, { color: '#bfdbfe' }))),
    k.text('© 2026 Ledgerly, Inc.', 12, { color: '#93c5fd', marginTop: '24px' }));
  const form = k.col({ width: '380px', gap: '16px' },
    k.box({ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: t.primary }),
    k.col({ gap: '6px' }, k.text('Welcome back', 28, { fontWeight: 600 }), k.text('Sign in to your Ledgerly account', 15, { color: t.muted })),
    k.name('Button', k.is('button', k.outline('Continue with Google', { h: 44, lead: '<path d="M21 12h-9" /><path d="M20.5 8.5A9 9 0 1 0 21 14" />' }))),
    k.name('Button', k.is('button', k.outline('Continue with SSO', { h: 44, lead: I.key }))),
    k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ ...fx, height: '1px', backgroundColor: t.line }), k.text('or', 13, { color: t.faint }), k.box({ ...fx, height: '1px', backgroundColor: t.line })),
    k.labelled('Email', k.name('Input', k.is('email', k.input({ h: 44, placeholder: 'name@company.com' })))),
    k.col({ gap: '6px', alignSelf: 'stretch' },
      k.row({ alignSelf: 'stretch' }, k.label('Password'), grow(k), k.text('Forgot password?', 13, { color: t.primary, fontWeight: 500 })),
      k.name('Input', k.is('password', k.input({ h: 44, value: '••••••••••', trail: 'eye', trailBox: true })))),
    k.checkbox('Keep me signed in for 30 days', true),
    k.name('Button', k.is('button', k.primary('Sign in', { h: 44 }))),
    k.row({ gap: '4px', justifyContent: 'center', alignSelf: 'stretch' }, k.text('Don’t have an account?', 14, { color: t.muted }), k.text('Sign up', 14, { color: t.primary, fontWeight: 500 })));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, brand, k.col({ ...fx, alignItems: 'center', justifyContent: 'center' }, form));
});

// 34. Sign up, first onboarding step, Material.
const signUp = () => frame('Sign up', 390, 844, themes.material, (k) => {
  const { t } = k;
  const m3 = (kind: 'field' | 'email' | 'password', label: string, value: string, o: { focus?: boolean, caret?: boolean, end?: string } = {}) => k.is(kind, k.row({ height: '56px', paddingInline: '16px', gap: '8px', borderRadius: '4px', border: o.focus ? `2px solid ${t.primary}` : `1px solid ${t.line}`, alignSelf: 'stretch', position: 'relative', flexShrink: 0 },
    value ? k.text(label, 12, { position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: t.bg, color: o.focus ? t.primary : t.muted }) : '',
    k.text(value || label, 16, { color: value ? t.text : t.muted }),
    o.caret ? k.box({ width: '2px', height: '22px', backgroundColor: t.primary, flexShrink: 0 }) : '',
    grow(k), o.end ?? ''));
  const pill = (words: string, lead: string) => k.is('button', k.row({ height: '48px', gap: '10px', borderRadius: '24px', border: `1px solid ${t.line}`, justifyContent: 'center', alignSelf: 'stretch' }, k.icon(lead, 18, t.primary), k.text(words, 14, { color: t.primary, fontWeight: 500 })));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '56px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch' }, k.icon('arrowLeft', 24, t.text), k.row({ ...fx, gap: '6px' }, k.box({ ...fx, height: '4px', borderRadius: '2px', backgroundColor: t.primary }), k.box({ ...fx, height: '4px', borderRadius: '2px', backgroundColor: '#e7e0ec' }), k.box({ ...fx, height: '4px', borderRadius: '2px', backgroundColor: '#e7e0ec' })), k.text('1 of 3', 13, { color: t.muted })),
    k.col({ paddingInline: '24px', paddingTop: '12px', gap: '18px', alignSelf: 'stretch', flexGrow: 1 },
      k.col({ gap: '8px' }, k.text('Create your account', 28, { fontWeight: 400 }), k.text('Track shared expenses with your household.', 14, { color: t.muted })),
      pill('Continue with Google', 'globe'),
      pill('Continue with Apple', 'user'),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ ...fx, height: '1px', backgroundColor: '#cac4d0' }), k.text('or', 13, { color: t.muted }), k.box({ ...fx, height: '1px', backgroundColor: '#cac4d0' })),
      m3('field', 'Full name', 'Jordan Rivera'),
      m3('email', 'Email', 'jordan@', { focus: true, caret: true }),
      k.col({ gap: '4px', alignSelf: 'stretch' },
        m3('password', 'Password', '', { end: k.is('eye', k.row({ width: '40px', height: '40px', justifyContent: 'center', flexShrink: 0 }, k.icon('eyeOff', 22, t.muted))) }),
        k.text('At least 8 characters, with a number', 12, { color: t.muted, paddingInline: '16px' })),
      k.row({ gap: '12px', alignItems: 'flex-start', alignSelf: 'stretch' }, k.row({ width: '18px', height: '18px', borderRadius: '2px', border: `2px solid ${t.muted}`, flexShrink: 0, marginTop: '2px' }), k.text('I agree to the Terms of Service and Privacy Policy', 14, { whiteSpace: 'normal', ...fx })),
      grow(k),
      k.is('button', k.primary('Create account', { h: 48, radius: 24, size: 15 })),
      k.row({ gap: '4px', justifyContent: 'center', alignSelf: 'stretch', paddingBottom: '28px' }, k.text('Already have an account?', 14, { color: t.muted }), k.text('Log in', 14, { color: t.primary, fontWeight: 500 }))));
});

// 35. Two-step verification, mobile dark. Three digits typed, so Verify is
// still disabled.
const twoFactor = () => frame('Two-step verification', 390, 844, themes.dark, (k) => {
  const { t } = k;
  const cell = (d: string, focus = false) => k.is('maybe', k.row({ width: '46px', height: '58px', borderRadius: '12px', justifyContent: 'center', backgroundColor: t.field, border: focus ? `2px solid ${t.primary}` : `1px solid ${t.line}`, flexShrink: 0 },
    d ? k.text(d, 24, { fontWeight: 600 }) : focus ? k.box({ width: '2px', height: '26px', backgroundColor: t.text }) : ''));
  return k.col({ alignSelf: 'stretch', flexGrow: 1 },
    status(k),
    k.row({ height: '48px', paddingInline: '20px', alignSelf: 'stretch' }, k.icon('arrowLeft', 22, t.text)),
    k.col({ paddingInline: '24px', paddingTop: '24px', gap: '20px', alignSelf: 'stretch', flexGrow: 1 },
      k.row({ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(20,71,230,0.18)', justifyContent: 'center' }, k.icon(I.shield, 26, '#7ea2ff')),
      k.col({ gap: '8px' }, k.text('Two-step verification', 26, { fontWeight: 600 }), k.text('Enter the 6-digit code from your authenticator app.', 15, { color: t.muted, whiteSpace: 'normal', lineHeight: '22px' })),
      k.row({ gap: '8px', alignSelf: 'stretch', justifyContent: 'center' }, cell('4'), cell('8'), cell('1'), k.text('–', 20, { color: t.faint }), cell('', true), cell(''), cell('')),
      k.row({ gap: '6px' }, k.icon(I.clock, 14), k.text('Resend code in 0:42', 13, { color: t.muted })),
      k.checkbox('Trust this device for 30 days', false),
      grow(k),
      k.is('maybe', k.row({ height: '52px', borderRadius: '14px', backgroundColor: t.primary, opacity: 0.4, justifyContent: 'center', alignSelf: 'stretch' }, k.text('Verify', 16, { color: '#ffffff', fontWeight: 600 }))),
      k.text('Use a backup code instead', 14, { color: '#7ea2ff', fontWeight: 500, textAlign: 'center' }),
      k.text('Lost your device? Contact support', 13, { color: t.faint, textAlign: 'center', paddingBottom: '30px' })));
});

// 36. Developer console, API keys.
const apiKeys = () => frame('API keys', 1440, 900, slate, (k) => {
  const { t } = k;
  const mono = 'Menlo, monospace';
  const key = (name: string, masked: string, created: string, used: string, scope: [string, string, string]) => k.row({ height: '56px', paddingInline: '20px', gap: '12px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
    k.text(name, 14, { fontWeight: 500, width: '220px' }),
    k.text(masked, 13, { fontFamily: mono, color: t.muted, width: '240px' }),
    k.text(created, 13, { color: t.muted, width: '140px' }),
    k.text(used, 13, { color: t.muted, width: '140px' }),
    k.name('Badge', k.tag(scope[0], scope[1], scope[2], { radius: 6 })), grow(k), k.icon('more', 16));
  const side = k.col({ width: '248px', padding: '16px', gap: '4px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
    k.is('maybe', k.row({ height: '40px', gap: '10px', paddingInline: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.box({ width: '20px', height: '20px', borderRadius: '6px', backgroundImage: 'linear-gradient(135deg, #38bdf8, #6366f1)' }), k.text('acme-api', 14, { fontWeight: 600 }), grow(k), k.icon('chevronsUpDown', 14))),
    k.row({ paddingInline: '10px', paddingBlock: '10px' }, k.name('Badge', k.tag('Production', '#34d399', 'rgba(52,211,153,0.14)', { radius: 6 }))),
    navItem(k, 'home', 'Overview', false, { name: 'Nav item' }), navItem(k, I.key, 'API keys', true, { name: 'Nav item' }), navItem(k, I.webhook, 'Webhooks', false, { name: 'Nav item' }),
    navItem(k, I.terminal, 'Logs', false, { name: 'Nav item' }), navItem(k, I.chart, 'Usage', false, { name: 'Nav item' }), navItem(k, 'settings', 'Settings', false, { name: 'Nav item' }),
    grow(k),
    k.col({ padding: '12px', gap: '8px', borderRadius: '10px', backgroundColor: t.soft, alignSelf: 'stretch' }, k.text('Requests this month', 12, { color: t.muted }), k.text('1.2M of 2M', 14, { fontWeight: 600 }), bar(k, 60, t.primary, t.line, 4)));
  const code = [['curl https://api.acme.dev/v1/charges \\', '#e2e8f0'], ['  -u sk_live_••••••••a91c: \\', '#94a3b8'], ['  -d amount=2000 \\', '#94a3b8'], ['  -d currency=usd', '#94a3b8']];
  const main = k.col({ ...fx, paddingBlock: '32px', paddingInline: '40px', gap: '20px' },
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.col({ gap: '4px' }, k.text('API keys', 24, { fontWeight: 600 }), k.text('Use secret keys from your server. Never put them in client code.', 14, { color: t.muted })),
      grow(k),
      k.name('Button', k.is('button', k.outline('Docs', { h: 36, size: 13, trail: I.external }))),
      k.name('Button', k.is('button', k.primary('Create secret key', { h: 36, size: 13, lead: 'plus' })))),
    k.name('Card', card(k, { padding: '18px', gap: '12px', alignSelf: 'stretch', border: '1px solid rgba(56,189,248,0.4)', backgroundColor: 'rgba(56,189,248,0.06)' },
      k.row({ gap: '8px' }, k.icon(I.checkCircle, 16, '#34d399'), k.text('Secret key created. Copy it now: you won’t be able to see it again.', 14, { fontWeight: 500 })),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.col({ ...fx }, k.name('Input', k.is('maybe', k.row({ height: '38px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#020617', alignSelf: 'stretch' }, k.text('sk_live_••••••••••••••••••••••••', 13, { fontFamily: mono }))))),
        k.name('Button', k.is('button', k.soft('Copy', { h: 38, size: 13, lead: 'copy' })))))),
    k.name('Card', card(k, { alignSelf: 'stretch', overflow: 'clip' },
      k.row({ height: '56px', paddingInline: '20px', gap: '12px', alignSelf: 'stretch' }, k.text('Secret keys', 15, { fontWeight: 600 }), grow(k), k.name('Search', k.is('search', k.input({ w: '240px', h: 34, lead: 'search', placeholder: 'Filter keys' })))),
      k.row({ height: '34px', paddingInline: '20px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` }, ...[['Name', '220px'], ['Key', '240px'], ['Created', '140px'], ['Last used', '140px'], ['Permissions', '120px']].map(([w, wd]) => k.text(w, 12, { color: t.faint, fontWeight: 500, width: wd }))),
      key('Production server', 'sk_live_…a91c', 'Oct 2, 2026', '2 min ago', ['All', '#e2e8f0', '#1e293b']),
      key('Billing worker', 'sk_live_…7f03', 'Aug 19, 2026', '1 hour ago', ['Restricted', '#fbbf24', 'rgba(251,191,36,0.14)']),
      key('Zapier', 'rk_live_…c2d8', 'Jun 5, 2026', '3 days ago', ['Restricted', '#fbbf24', 'rgba(251,191,36,0.14)']))),
    k.name('Card', card(k, { alignSelf: 'stretch', overflow: 'clip' },
      k.row({ height: '44px', paddingInline: '16px', gap: '20px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        ...['cURL', 'Node', 'Python', 'Go'].map((w, i) => k.name('Tab', k.row({ height: '44px', borderBottom: i === 0 ? `2px solid ${t.primary}` : 'none' }, k.text(w, 13, { color: i === 0 ? t.text : t.muted, fontWeight: 500 })))),
        grow(k), iconBtn(k, 'copy', { size: 28, border: false, icon: 14, color: t.muted })),
      k.col({ padding: '16px', gap: '4px', backgroundColor: '#020617', alignSelf: 'stretch' }, ...code.map(([l, c]) => k.text(l, 13, { fontFamily: mono, color: c }))))));
  return k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' }, side, main);
});

export const blind = () => [
  saasDashboard(), crmContact(), projectBoard(), docsPage(), analytics(), bankingHome(), stockDetail(), cryptoSend(), insuranceClaim(),
  doctorBooking(), eventRegistration(), coursePlayer(), quiz(), flightSearch(), emailEditor(), checkIn(), restaurantMenu(), reservation(),
  homeListing(), jobBoard(), datingProfile(), socialFeed(), messaging(), nowPlaying(), streamingHome(), photoEditor(), directions(),
  fitnessToday(), productCart(), checkout(), sellItem(), members(), signIn(), signUp(), twoFactor(), apiKeys(),
];
