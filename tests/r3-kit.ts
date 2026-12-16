// Shared drawing helpers for blind sets 11–13 (round 3). Not a set itself: the
// harness only loads detect-blind-*.ts.
import { frame } from './detect-kit';

export type K = Parameters<Parameters<typeof frame>[4]>[0];

export const MONO = 'JetBrains Mono, Menlo, monospace';

export const I = {
  swap: '<path d="M7 16V4" /><path d="m3 8 4-4 4 4" /><path d="M17 8v12" /><path d="m21 16-4 4-4-4" />',
  cart: '<circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />',
  paperclip: '<path d="m21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />',
  smile: '<circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" />',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H6V4h8a4 4 0 0 1 0 8" />',
  italic: '<path d="M19 4h-9" /><path d="M14 20H5" /><path d="M15 4 9 20" />',
  underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4" /><path d="M4 20h16" />',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />',
  alignL: '<path d="M21 6H3" /><path d="M15 12H3" /><path d="M17 18H3" />',
  alignC: '<path d="M21 6H3" /><path d="M17 12H7" /><path d="M19 18H5" />',
  alignR: '<path d="M21 6H3" /><path d="M21 12H9" /><path d="M21 18H7" />',
  minus: '<path d="M5 12h14" />',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.8 9.8 0 0 1 6.7 2.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.8 9.8 0 0 1-6.7-2.7L3 16" /><path d="M8 16H3v5" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />',
  pause: '<rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />',
  stop: '<rect x="5" y="5" width="14" height="14" />',
  rec: '<circle cx="12" cy="12" r="7" />',
  skipBack: '<path d="M19 20 9 12l10-8v16Z" /><path d="M5 19V5" />',
  loop: '<path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  terminal: '<path d="m4 17 6-6-6-6" /><path d="M12 19h8" />',
  grid: '<rect width="7" height="7" x="3" y="3" /><rect width="7" height="7" x="14" y="3" /><rect width="7" height="7" x="3" y="14" /><rect width="7" height="7" x="14" y="14" />',
  sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3" />',
  fx: '<path d="M9 17c2 0 3-1.5 3.5-4l1-5C14 5.5 15 4 17 4" /><path d="M8 10h7" /><path d="m14 15 5 5" /><path d="m19 15-5 5" />',
  edit: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />',
  eyeSmall: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />',
  key: '<circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" />',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />',
  sliders: '<path d="M4 21v-7" /><path d="M4 10V3" /><path d="M12 21v-9" /><path d="M12 8V3" /><path d="M20 21v-5" /><path d="M20 12V3" /><path d="M1 14h6" /><path d="M9 8h6" /><path d="M17 16h6" />',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" /><path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" />',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v3" />',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1" /><rect width="5" height="5" x="16" y="3" rx="1" /><rect width="5" height="5" x="3" y="16" rx="1" /><path d="M21 16h-3a2 2 0 0 0-2 2v3" /><path d="M21 21v.01" /><path d="M12 7v3a2 2 0 0 1-2 2H7" /><path d="M3 12h.01" /><path d="M12 3h.01" /><path d="M12 16v.01" /><path d="M16 12h1" /><path d="M21 12v.01" /><path d="M12 21v-1" />',
  train: '<rect width="16" height="16" x="4" y="3" rx="2" /><path d="M4 11h16" /><path d="M12 3v8" /><path d="m8 19-2 3" /><path d="m18 22-2-3" /><path d="M8 15h.01" /><path d="M16 15h.01" />',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r=".5" />',
  layers: '<path d="m12.8 2.2 8.6 3.9a1 1 0 0 1 0 1.8l-8.6 3.9a2 2 0 0 1-1.6 0L2.6 7.9a1 1 0 0 1 0-1.8l8.6-3.9a2 2 0 0 1 1.6 0Z" /><path d="m22 17.6-9.2 4.2a2 2 0 0 1-1.6 0L2 17.6" /><path d="m22 12.6-9.2 4.2a2 2 0 0 1-1.6 0L2 12.6" />',
  rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.8 1 6.5 2.5L21 8" /><path d="M21 3v5h-5" />',
  corner: '<path d="M3 21V9a6 6 0 0 1 6-6h12" />',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.8 9.8 0 0 0-6.7 2.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" />',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" />',
  wand: '<path d="m21.6 2.4-1.2-1.2a1.2 1.2 0 0 0-1.7 0L1.2 18.7a1.2 1.2 0 0 0 0 1.7l1.2 1.2a1.2 1.2 0 0 0 1.7 0L21.6 4.1a1.2 1.2 0 0 0 0-1.7Z" /><path d="m14 7 3 3" />',
};

// A box with words and icons: buttons, tags, badges, pills and chips all use it.
export type BO = { bg?: string, fg?: string, h?: number, px?: number, r?: number, size?: number, weight?: number, border?: string, shadow?: string, lead?: string, trail?: string, ic?: string, gap?: number, w?: string, style?: object, isz?: number, font?: string };
export function bx(k: K, words: string, o: BO = {}) {
  const fg = o.fg ?? k.t.text;
  const s = o.size ?? 14;
  const isz = o.isz ?? s + 2;
  return k.row({
    height: `${o.h ?? 36}px`, paddingInline: `${o.px ?? 14}px`, gap: `${o.gap ?? 6}px`, borderRadius: `${o.r ?? 8}px`, justifyContent: 'center', flexShrink: 0,
    ...(o.bg ? (o.bg.includes('gradient') ? { backgroundImage: o.bg } : { backgroundColor: o.bg }) : {}),
    ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.w ? { width: o.w } : {}), ...(o.style ?? {}),
  },
  o.lead ? k.icon(o.lead, isz, o.ic ?? fg) : '',
  words ? k.text(words, s, { color: fg, fontWeight: o.weight ?? 500, ...(o.font ? { fontFamily: o.font } : {}) }) : '',
  o.trail ? k.icon(o.trail, isz, o.ic ?? fg) : '');
}

// A field: a box with a value or a placeholder, optional icons and things before or after.
export type FO = { h?: number, w?: string, r?: number, bg?: string, border?: string, value?: string, ph?: string, lead?: string, trail?: string, size?: number, color?: string, phColor?: string, px?: number, under?: string, pre?: string[], post?: string[], style?: object, font?: string, shadow?: string, ic?: string, caret?: boolean, right?: boolean, gap?: number };
export function fld(k: K, o: FO) {
  const t = k.t;
  const s = o.size ?? 14;
  const f = o.font ? { fontFamily: o.font } : {};
  const words = o.value ? k.text(o.value, s, { color: o.color ?? t.text, ...f }) : o.ph ? k.text(o.ph, s, { color: o.phColor ?? t.faint, ...f }) : '';
  const look = o.under ? { borderBottom: o.under } : { borderRadius: `${o.r ?? 8}px`, ...(o.border === 'none' ? {} : { border: o.border ?? `1px solid ${t.line}` }), backgroundColor: o.bg ?? t.field, ...(o.shadow ? { boxShadow: o.shadow } : {}) };
  const ic = Math.max(12, Math.round(s * 1.15));
  const kids = [...(o.pre ?? []), o.lead ? k.icon(o.lead, ic, o.ic ?? t.muted) : '',
    o.caret ? k.box({ width: '1px', height: `${s + 4}px`, backgroundColor: t.text, flexShrink: 0 }) : '', words, k.box({ flexGrow: 1 }), ...(o.post ?? []), o.trail ? k.icon(o.trail, ic, o.ic ?? t.muted) : ''];
  return k.row({ height: `${o.h ?? 40}px`, gap: `${o.gap ?? 8}px`, paddingInline: `${o.px ?? (o.under ? 0 : 12)}px`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...look, ...(o.right ? { flexDirection: 'row-reverse' } : {}), ...(o.style ?? {}) }, ...kids);
}

// A square icon box: icon buttons, and things drawn like them.
export const ib = (k: K, ic: string, o: { size?: number, box?: number, r?: number, bg?: string, border?: string, color?: string, shadow?: string, style?: object } = {}) =>
  k.row({ width: `${o.box ?? 32}px`, height: `${o.box ?? 32}px`, justifyContent: 'center', borderRadius: `${o.r ?? 8}px`, flexShrink: 0, ...(o.bg ? { backgroundColor: o.bg } : {}), ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.style ?? {}) },
    k.icon(ic, o.size ?? 16, o.color ?? k.t.muted));

export const sp = (k: K) => k.box({ flexGrow: 1 });
export const para = (k: K, words: string, size = 14, style: object = {}) => k.text(words, size, { whiteSpace: 'normal', color: k.t.muted, ...style });
export const av = (k: K, initials: string, bg = '#fde68a', fg = '#92400e', size = 32) =>
  k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0 }, k.text(initials, Math.round(size * 0.4), { color: fg, fontWeight: 600, lineHeight: `${Math.round(size * 0.6)}px` }));
export const lab = (k: K, words: string, field: string, hint = '', grow = false) =>
  k.col({ gap: '6px', ...(grow ? { flexGrow: 1, flexBasis: '0px' } : { alignSelf: 'stretch' }) }, k.label(words), field, hint);
export const hr = (k: K) => k.box({ height: '1px', backgroundColor: k.t.line, alignSelf: 'stretch', flexShrink: 0 });
export const abs = (l: number, t: number, w?: number, h?: number, extra: object = {}) => ({ position: 'absolute', left: `${l}px`, top: `${t}px`, ...(w ? { width: `${w}px` } : {}), ...(h ? { height: `${h}px` } : {}), ...extra });
