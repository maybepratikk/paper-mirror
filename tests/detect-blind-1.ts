// Blind test frames for frame-detect: realistic screens packed with layers that
// look like buttons and text fields but aren't, next to the real ones drawn in
// tricky ways. Written without reading the detector. Only real buttons, fields,
// password eyes and honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

// More drawings, 24 × 24 and stroked, as Paper exports them.
const I = {
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  video: '<path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" />',
  mic: '<rect width="6" height="12" x="9" y="2" rx="3" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v3" />',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  minus: '<path d="M5 12h14" />',
  arrowUp: '<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" />',
  reply: '<path d="m9 17-5-5 5-5" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" />',
  forward: '<path d="m15 17 5-5-5-5" /><path d="M4 18v-2a4 4 0 0 1 4-4h12" />',
  pause: '<rect width="4" height="16" x="6" y="4" rx="1" /><rect width="4" height="16" x="14" y="4" rx="1" />',
  skipBack: '<path d="M19 20 9 12l10-8v16Z" /><path d="M5 19V5" />',
  skipFwd: '<path d="m5 4 10 8-10 8V4Z" /><path d="M19 5v14" />',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="m18 2 4 4-4 4" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /><path d="m18 14 4 4-4 4" />',
  repeat: '<path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" />',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.3 1.6 1.3 2.7 2.5 2.7Z" />',
  car: '<path d="M19 17h2v-4l-2-5H5l-2 5v4h2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /><path d="M9 17h6" />',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />',
  layout: '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" />',
  list: '<path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" />',
  undo: '<path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-15-6.7L3 13" />',
  redo: '<path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 15-6.7L21 13" />',
  alignLeft: '<path d="M21 6H3" /><path d="M15 12H3" /><path d="M17 18H3" />',
  alignCenter: '<path d="M21 6H3" /><path d="M17 12H7" /><path d="M19 18H5" />',
  sun: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.9 4.9 1.4 1.4" /><path d="m17.7 17.7 1.4 1.4" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.3 17.7-1.4 1.4" /><path d="m19.1 4.9-1.4 1.4" />',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" />',
  thermo: '<path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />',
  wifi: '<path d="M12 20h.01" /><path d="M2 8.8a15 15 0 0 1 20 0" /><path d="M5 12.9a10 10 0 0 1 14 0" /><path d="M8.5 16.4a5 5 0 0 1 7 0" />',
  bluetooth: '<path d="m7 7 10 10-5 5V2l5 5L7 17" />',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z" />',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />',
  hash: '<path d="M4 9h16" /><path d="M4 15h16" /><path d="M10 3 8 21" /><path d="M16 3l-2 18" />',
  headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />',
  smile: '<circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" />',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.7 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z" />',
  dumbbell: '<path d="M6.5 6.5h11" /><path d="M6.5 17.5h11" /><path d="M6 20V4" /><path d="M18 20V4" /><path d="M3 15V9" /><path d="M21 15V9" />',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3-3a2 2 0 0 0-3 0l-9 9" />',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />',
  italic: '<path d="M19 4h-9" /><path d="M14 20H5" /><path d="M15 4 9 20" />',
  underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4" /><path d="M4 20h16" />',
  cmd: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />',
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  key: '<circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" />',
  starFill: '<path d="M12 2 15 9l7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9z" fill="#F59E0B" stroke="#F59E0B" />',
  heartFill: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" fill="#F43F5E" stroke="#F43F5E" />',
  playFill: '<path d="M6 3 20 12 6 21Z" fill="#111111" stroke="#111111" />',
  apple: '<path d="M12 7c1-2.5 3-3.5 4.5-3.5-.2 1.8-1.4 3.4-3 3.8" /><path d="M16.5 8c-1.5 0-2.5.8-4.5.8S9 8 7.5 8C5 8 3 10.2 3 13.5 3 17.6 5.8 22 8 22c1.3 0 2-.7 4-.7s2.7.7 4 .7c1.8 0 3.6-3 4.5-5.5-2-1-3-2.7-3-4.5 0-1.8 1-3.2 2.5-4C19 8.6 17.8 8 16.5 8Z" />',
};

// Themes of our own next to the kit's five.
const midnight: Theme = { bg: '#0B1020', text: '#EEF1F8', muted: '#8A93A8', faint: '#5B6378', line: '#1F2740', field: '#141B2E', primary: '#7C5CFF', onPrimary: '#FFFFFF', soft: '#1A2238', font: 'Inter, Arial, sans-serif' };
const tint: Theme = { bg: '#F4F7FB', text: '#0B1F33', muted: '#5A6B7F', faint: '#94A3B8', line: '#DCE3EC', field: '#FFFFFF', primary: '#0F62FE', onPrimary: '#FFFFFF', soft: '#E8EEF6', font: 'IBM Plex Sans, Arial, sans-serif' };
const contrast: Theme = { bg: '#000000', text: '#FFFFFF', muted: '#D4D4D4', faint: '#A3A3A3', line: '#FFFFFF', field: '#000000', primary: '#FFD400', onPrimary: '#000000', soft: '#1A1A1A', font: 'Atkinson Hyperlegible, Arial, sans-serif' };
const brutal: Theme = { bg: '#F4EFE6', text: '#0A0A0A', muted: '#3F3F3F', faint: '#7A7A7A', line: '#0A0A0A', field: '#FFFFFF', primary: '#FF4F00', onPrimary: '#0A0A0A', soft: '#E6DDCC', font: 'Space Grotesk, Arial, sans-serif' };
const plum: Theme = { bg: '#1B0F2E', text: '#FFFFFF', muted: 'rgba(255,255,255,0.64)', faint: 'rgba(255,255,255,0.4)', line: 'rgba(255,255,255,0.14)', field: 'rgba(255,255,255,0.08)', primary: '#C084FC', onPrimary: '#1B0F2E', soft: 'rgba(255,255,255,0.1)', font: 'Inter, Arial, sans-serif' };
const neon: Theme = { bg: '#0A0A0A', text: '#F5F5F5', muted: '#A3A3A3', faint: '#525252', line: '#262626', field: '#141414', primary: '#C6FF3D', onPrimary: '#0A0A0A', soft: '#1C1C1C', font: 'Inter, Arial, sans-serif' };
const glassy: Theme = { bg: '#2A1B5C', text: '#FFFFFF', muted: 'rgba(255,255,255,0.72)', faint: 'rgba(255,255,255,0.45)', line: 'rgba(255,255,255,0.22)', field: 'rgba(255,255,255,0.12)', primary: '#FFFFFF', onPrimary: '#2A1B5C', soft: 'rgba(255,255,255,0.14)', font: 'SF Pro Display, Inter, Arial, sans-serif' };
const slack: Theme = { bg: '#1A1D21', text: '#D1D2D3', muted: '#ABABAD', faint: '#7E8085', line: '#35373B', field: '#222529', primary: '#007A5A', onPrimary: '#FFFFFF', soft: '#27292D', font: 'Lato, Arial, sans-serif' };

// A box with one line of words in it. Buttons, tags, badges and chips are all
// drawn with it here, as they are in real files: only the label says which is which.
type P = { bg?: string, fg?: string, h?: number, px?: number, r?: number, size?: number, weight?: number, border?: string, shadow?: string, lead?: string, trail?: string, ic?: string, gap?: number, w?: string, font?: string, style?: object, iconSize?: number };
function pill(k: K, words: string, o: P = {}) {
  const fg = o.fg ?? k.t.text;
  const s = o.size ?? 12;
  const is = o.iconSize ?? s + 2;
  return k.row({
    height: `${o.h ?? 24}px`, paddingInline: `${o.px ?? 8}px`, gap: `${o.gap ?? 6}px`, borderRadius: `${o.r ?? 999}px`, justifyContent: 'center', flexShrink: 0,
    ...(o.bg ? (o.bg.includes('gradient') ? { backgroundImage: o.bg } : { backgroundColor: o.bg }) : {}),
    ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.w ? { width: o.w } : {}), ...(o.style ?? {}),
  },
  o.lead ? k.icon(o.lead, is, o.ic ?? fg) : '',
  words ? k.text(words, s, { color: fg, fontWeight: o.weight ?? 500, ...(o.font ? { fontFamily: o.font } : {}) }) : '',
  o.trail ? k.icon(o.trail, is, o.ic ?? fg) : '');
}

// A one-line box with words in it, drawn by hand: fields, read-only boxes and selects.
type FO = { h?: number, w?: string, r?: number, bg?: string, border?: string, shadow?: string, value?: string, ph?: string, lead?: string, trail?: string, size?: number, color?: string, phColor?: string, px?: number, under?: string, extra?: string[], pre?: string[], caret?: string, font?: string, style?: object };
function fieldBox(k: K, o: FO) {
  const t = k.t;
  const s = o.size ?? 14;
  const f = o.font ? { fontFamily: o.font } : {};
  const words = o.value ? k.text(o.value, s, { color: o.color ?? t.text, ...f }) : o.ph ? k.text(o.ph, s, { color: o.phColor ?? t.faint, ...f }) : '';
  const look = o.under ? { borderBottom: o.under } : { borderRadius: `${o.r ?? 8}px`, border: o.border ?? `1px solid ${t.line}`, ...(o.shadow ? { boxShadow: o.shadow } : {}), backgroundColor: o.bg ?? t.field };
  return k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: `${o.px ?? 12}px`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...look, ...(o.style ?? {}) },
    ...(o.pre ?? []), o.lead ? k.icon(o.lead, 16, t.muted) : '', words, o.caret ? k.box({ width: '1.5px', height: `${s + 4}px`, backgroundColor: o.caret, flexShrink: 0 }) : '',
    k.box({ flexGrow: 1 }), ...(o.extra ?? []), o.trail ? k.icon(o.trail, 16, t.muted) : '');
}

const spacer = (k: K) => k.box({ flexGrow: 1 });
const rule = (k: K, color?: string) => k.box({ height: '1px', alignSelf: 'stretch', backgroundColor: color ?? k.t.line, flexShrink: 0 });
const hrule = (k: K, color?: string) => k.box({ height: '1px', flexGrow: 1, backgroundColor: color ?? k.t.line });
const vrule = (k: K, h = 20, color?: string) => k.box({ width: '1px', height: `${h}px`, backgroundColor: color ?? k.t.line, flexShrink: 0 });
function av(k: K, initials: string, bg = '#fde68a', fg = '#92400e', size = 32, extra: object = {}) {
  return k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0, ...extra }, k.text(initials, Math.round(size * 0.38), { color: fg, fontWeight: 600, lineHeight: `${Math.round(size * 0.5)}px` }));
}
function kbd(k: K, key: string, o: { bg?: string, fg?: string, line?: string } = {}) {
  return k.row({ height: '20px', minWidth: '20px', paddingInline: '5px', justifyContent: 'center', borderRadius: '4px', border: `1px solid ${o.line ?? k.t.line}`, backgroundColor: o.bg ?? k.t.soft, flexShrink: 0 },
    k.text(key, 11, { color: o.fg ?? k.t.muted, fontFamily: MONO, lineHeight: '14px' }));
}
function nav(k: K, ic: string, words: string, o: { sel?: boolean, count?: string, sb?: string, sf?: string, h?: number, r?: number, dot?: string, fg?: string } = {}) {
  const t = k.t;
  const fg = o.sel ? (o.sf ?? t.text) : (o.fg ?? t.muted);
  return k.row({ height: `${o.h ?? 34}px`, gap: '10px', paddingInline: '10px', borderRadius: `${o.r ?? 8}px`, alignSelf: 'stretch', flexShrink: 0, ...(o.sel ? { backgroundColor: o.sb ?? t.soft } : {}) },
    k.icon(ic, 16, fg), k.text(words, 14, { color: fg, fontWeight: o.sel ? 600 : 500 }), spacer(k),
    o.count ? k.text(o.count, 12, { color: o.sel ? fg : t.faint }) : '', o.dot ? k.dot(o.dot) : '');
}
// An icon-only button: a box with a drawing and no words.
const iconBtn = (k: K, ic: string, o: { size?: number, box?: number, r?: number, bg?: string, border?: string, color?: string, shadow?: string, style?: object } = {}) =>
  k.row({ width: `${o.box ?? 32}px`, height: `${o.box ?? 32}px`, justifyContent: 'center', borderRadius: `${o.r ?? 8}px`, flexShrink: 0, ...(o.bg ? { backgroundColor: o.bg } : {}), ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.style ?? {}) },
    k.icon(ic, o.size ?? 16, o.color ?? k.t.muted));
const para = (k: K, words: string, size = 14, style: object = {}) => k.text(words, size, { whiteSpace: 'normal', color: k.t.muted, ...style });

export const blind = () => [
  bankHome(), bankTransfer(), rideHail(), foodDelivery(), mailClient(), calendarMonth(), bookingSlots(), projectBoard(),
  crmTable(), analytics(), settingsProfile(), onboarding(), checkout(), socialFeed(), musicPlayer(), docsEditor(),
  adminForm(), loginEs(), signupDe(), teamChat(), messenger(), billingAlerts(), pricing(), productPage(),
  commandPalette(), apiKeys(), shareDialog(), brutalist(), smartHome(), iosSettings(), cmsJa(), fitness(), handDrawn(),
];

// 1. A banking home screen: a light "Pro" badge, a status tag on every row, a
// pill-shaped selected tab in the bottom bar and two real buttons on a gradient.
function bankHome() {
  return frame('Banking home, mobile dark', 390, 844, midnight, (k) => {
    const t = k.t;
    const action = (ic: string, words: string) => k.is('maybe', k.col({ gap: '8px', alignItems: 'center', width: '72px', flexShrink: 0 },
      k.row({ width: '52px', height: '52px', borderRadius: '999px', backgroundColor: t.soft, justifyContent: 'center' }, k.icon(ic, 20, t.text)),
      k.text(words, 12, { color: t.muted })));
    const txn = (ic: string, who: string, when: string, amount: string, status: string, hue: string, tone: string) => k.row({ gap: '12px', alignSelf: 'stretch', paddingBlock: '9px' },
      k.row({ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: t.soft, justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 18, t.text)),
      k.col({ gap: '2px' }, k.text(who, 14, { fontWeight: 500 }), k.text(when, 12, { color: t.muted })),
      spacer(k),
      k.col({ gap: '4px', alignItems: 'flex-end' }, k.text(amount, 14, { fontWeight: 600 }), k.tag(status, hue, tone, { h: 20, size: 11 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ padding: '20px 20px 0', gap: '12px', alignSelf: 'stretch' },
        av(k, 'PS', '#2B3557', '#C9D2FF', 40),
        k.col({ gap: '2px' }, k.text('Good morning', 12, { color: t.muted }),
          k.row({ gap: '8px' }, k.text('Pratik Singh', 16, { fontWeight: 600 }), pill(k, 'Pro', { bg: '#EEF1F8', fg: '#0B1020', h: 22, size: 11, weight: 700 }))),
        spacer(k),
        k.is('maybe', k.box({ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '999px', backgroundColor: t.soft, flexShrink: 0 },
          k.icon('bell', 18, t.text),
          k.row({ position: 'absolute', top: '4px', right: '4px', height: '16px', minWidth: '16px', paddingInline: '4px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#FF4D6D' }, k.text('3', 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' }))))),
      k.col({ margin: '20px', padding: '20px', gap: '14px', borderRadius: '20px', backgroundImage: 'linear-gradient(135deg, #6D4AFF 0%, #2E7CF6 100%)', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Total balance', 13, { color: 'rgba(255,255,255,0.75)' }), spacer(k), k.text('•••• 4821', 13, { color: 'rgba(255,255,255,0.75)', fontFamily: MONO })),
        k.text('$24,806.12', 34, { color: '#ffffff', fontWeight: 700, letterSpacing: '-0.02em' }),
        k.row({ gap: '8px' }, pill(k, '+2.4% this month', { bg: 'rgba(255,255,255,0.18)', fg: '#ffffff' }), pill(k, 'USD', { border: '1px solid rgba(255,255,255,0.4)', fg: '#ffffff', size: 11, r: 6 })),
        k.row({ gap: '10px', alignSelf: 'stretch' },
          k.is('button', pill(k, 'Add money', { bg: '#ffffff', fg: '#2B1B7A', h: 40, px: 18, size: 14, weight: 600, lead: 'plus', style: { flexGrow: 1 } })),
          k.is('button', pill(k, 'Transfer', { bg: 'rgba(255,255,255,0.16)', fg: '#ffffff', h: 40, px: 18, size: 14, weight: 600, border: '1px solid rgba(255,255,255,0.3)', style: { flexGrow: 1 } })))),
      k.row({ paddingInline: '20px', justifyContent: 'space-between', alignSelf: 'stretch' }, action('send', 'Send'), action(I.download, 'Request'), action(I.zap, 'Top up'), action('more', 'More')),
      k.row({ padding: '20px 20px 4px', alignSelf: 'stretch' }, k.segmented(['Accounts', 'Cards'], 0), spacer(k), k.text('See all', 13, { color: '#A08BFF', fontWeight: 500 })),
      k.col({ paddingInline: '20px', alignSelf: 'stretch' },
        txn(I.bag, 'Whole Foods', 'Today, 9:41', '−$64.20', 'Pending', '#F5B83D', 'rgba(245,184,61,0.14)'),
        txn('send', 'Ana Martins', 'Yesterday', '−$250.00', 'Sent', '#A9B1C4', 'rgba(138,147,168,0.18)'),
        txn(I.zap, 'Salary · Acme', '1 Dec', '+$6,120.00', 'Received', '#3DDC97', 'rgba(61,220,151,0.14)'),
        txn(I.car, 'Uber', '30 Nov', '−$18.40', 'Refund', '#7CB4FF', 'rgba(124,180,255,0.14)')),
      spacer(k),
      k.row({ padding: '10px 16px 24px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch', justifyContent: 'space-between', backgroundColor: '#0E1426' },
        k.row({ height: '40px', paddingInline: '16px', gap: '8px', borderRadius: '999px', backgroundColor: 'rgba(124,92,255,0.18)', flexShrink: 0 }, k.icon('home', 18, '#B9A8FF'), k.text('Home', 13, { color: '#B9A8FF', fontWeight: 600 })),
        ...[['calendar', 'Plan'], ['star', 'Rewards'], ['user', 'Me']].map(([ic, w]) => k.col({ gap: '2px', alignItems: 'center', width: '64px' }, k.icon(ic, 20, t.muted), k.text(w, 11, { color: t.muted })))));
  });
}

// 2. Sending money: a big amount field with a currency select inside it, a
// read-only recipient box, amount chips with one filled, and a two-way segmented.
function bankTransfer() {
  return frame('Send money, mobile light', 390, 844, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '14px' },
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 36, r: 999, border: `1px solid ${t.line}`, color: t.text, size: 18 })),
        k.text('Send money', 17, { fontWeight: 600 }), spacer(k), k.text('Step 2 of 3', 12, { color: t.muted })),
      k.row({ gap: '6px', alignSelf: 'stretch' }, ...[1, 1, 0].map((on) => k.box({ flexGrow: 1, height: '4px', borderRadius: '999px', backgroundColor: on ? t.primary : t.line }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('To'),
        k.row({ gap: '12px', padding: '12px', borderRadius: '12px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          av(k, 'AM', '#dbeafe', '#1e40af', 36),
          k.col({ gap: '2px' }, k.text('Ana Martins', 14, { fontWeight: 600 }), k.text('•••• 0193 · Monzo', 12, { color: t.muted })),
          spacer(k), k.text('Change', 13, { color: t.primary, fontWeight: 500 }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Amount'),
        k.is('field', k.row({ height: '64px', paddingInline: '16px', gap: '6px', borderRadius: '14px', border: `2px solid ${t.primary}`, backgroundColor: '#ffffff', alignSelf: 'stretch' },
          k.text('$', 28, { color: t.muted, fontWeight: 500 }), k.text('250.00', 28, { fontWeight: 600 }), k.box({ width: '2px', height: '30px', backgroundColor: t.primary, flexShrink: 0 }), spacer(k),
          k.is('maybe', pill(k, 'USD', { bg: t.soft, h: 30, px: 10, size: 13, weight: 600, trail: 'chevronDown', r: 8 })))),
        k.text('You have $3,204.10 available', 12, { color: t.muted })),
      k.chips(['$50', '$100', '$250', '$500'], { selected: 2, h: 32 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('From'),
        k.is('maybe', k.row({ height: '56px', paddingInline: '14px', gap: '12px', borderRadius: '12px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.row({ width: '32px', height: '22px', borderRadius: '4px', backgroundColor: '#111827', justifyContent: 'center', flexShrink: 0 }, k.text('VISA', 8, { color: '#ffffff', fontWeight: 700, lineHeight: '10px' })),
          k.col({ gap: '1px' }, k.text('Everyday •••• 4821', 14, { fontWeight: 500 }), k.text('$3,204.10', 12, { color: t.muted })),
          spacer(k), k.icon('chevronsUpDown', 16, t.muted)))),
      k.labelled('Reference (optional)', k.is('field', k.input({ placeholder: 'e.g. Rent for March', h: 44, radius: 12 }))),
      k.segmented(['Standard · Free', 'Instant · $1.50'], 0),
      k.row({ gap: '10px', padding: '12px', borderRadius: '10px', backgroundColor: '#eff6ff', alignSelf: 'stretch' }, k.icon('info', 16, '#2563eb'), k.text('Arrives by Thursday, 10 Dec', 13, { color: '#1e3a8a' })),
      spacer(k),
      k.is('button', k.primary('Review transfer', { h: 52, radius: 14, w: '100%', size: 16, weight: 600 })),
      k.is('button', k.ghost('Cancel', { h: 44, radius: 14, w: '100%' })));
  });
}

// 3. Ride-hailing: a "Where to?" search with a "Now" select inside it, ride
// options as bordered rows, an ETA label on the map, a black full-width button.
function rideHail() {
  const uber: Theme = { ...themes.light, primary: '#000000', text: '#000000', soft: '#EEEEEE', line: '#E2E2E2' };
  return frame('Ride options, mobile', 390, 844, uber, (k) => {
    const t = k.t;
    const option = (name: string, seats: string, eta: string, price: string, sel: boolean, badge = '') => k.row({ gap: '12px', paddingInline: '12px', height: '64px', borderRadius: '12px', border: sel ? '2px solid #000000' : '2px solid transparent', alignSelf: 'stretch' },
      k.row({ width: '56px', height: '40px', borderRadius: '8px', backgroundColor: '#F3F3F3', justifyContent: 'center', flexShrink: 0 }, k.icon(I.car, 26, '#000000')),
      k.col({ gap: '3px' },
        k.row({ gap: '6px' }, k.text(name, 16, { fontWeight: 600 }), k.icon('user', 12, t.muted), k.text(seats, 12, { color: t.muted }), badge ? k.tag(badge, '#ffffff', '#276EF1', { h: 18, size: 10, radius: 4 }) : ''),
        k.text(eta, 12, { color: t.muted })),
      spacer(k), k.text(price, 16, { fontWeight: 600 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.box({ height: '240px', alignSelf: 'stretch', position: 'relative', backgroundColor: '#E9EEF2', flexShrink: 0 },
        k.box({ position: 'absolute', left: '0px', top: '120px', width: '390px', height: '14px', backgroundColor: '#FFFFFF' }),
        k.box({ position: 'absolute', left: '210px', top: '0px', width: '12px', height: '240px', backgroundColor: '#FFFFFF' }),
        k.box({ position: 'absolute', left: '60px', top: '60px', width: '156px', height: '66px', borderLeft: '4px solid #000000', borderTop: '4px solid #000000' }),
        k.box({ position: 'absolute', left: '52px', top: '120px', width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#000000', border: '4px solid #ffffff' }),
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 40, r: 999, bg: '#ffffff', shadow: '0 2px 8px rgba(0,0,0,0.16)', color: '#000000', size: 18, style: { position: 'absolute', left: '16px', top: '16px' } })),
        k.row({ position: 'absolute', left: '120px', top: '22px', height: '30px', paddingInline: '10px', gap: '6px', borderRadius: '6px', backgroundColor: '#000000' }, k.text('3 min', 12, { color: '#ffffff', fontWeight: 600 }), k.text('Pickup', 12, { color: 'rgba(255,255,255,0.7)' }))),
      k.col({ flexGrow: 1, alignSelf: 'stretch', marginTop: '-16px', borderRadius: '16px 16px 0 0', backgroundColor: '#ffffff', padding: '12px 16px 16px', gap: '10px', boxShadow: '0 -4px 16px rgba(0,0,0,0.08)' },
        k.box({ width: '36px', height: '4px', borderRadius: '999px', backgroundColor: '#D6D6D6', alignSelf: 'center' }),
        k.is('search', k.row({ height: '48px', paddingInline: '14px', gap: '10px', borderRadius: '10px', backgroundColor: '#EEEEEE', alignSelf: 'stretch' },
          k.icon('search', 18, '#000000'), k.text('Where to?', 16, { color: '#5E5E5E', fontWeight: 500 }), spacer(k),
          k.is('maybe', pill(k, 'Now', { bg: '#ffffff', h: 32, px: 10, size: 13, weight: 600, lead: I.clock, trail: 'chevronDown' })))),
        k.row({ gap: '12px', height: '48px', alignSelf: 'stretch' },
          k.row({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: '#EEEEEE', justifyContent: 'center', flexShrink: 0 }, k.icon('home', 16, '#000000')),
          k.col({ gap: '1px' }, k.text('Home', 14, { fontWeight: 600 }), k.text('221B Baker Street, London', 12, { color: t.muted })), spacer(k), k.icon('chevronRight', 16, t.muted)),
        rule(k),
        k.text('Choose a ride', 18, { fontWeight: 700 }),
        option('UberX', '4', '3 min away · 10:24 drop-off', '$12.40', true),
        option('Comfort', '4', '5 min away · 10:21 drop-off', '$16.80', false, 'Faster'),
        option('UberXL', '6', '7 min away · 10:31 drop-off', '$21.10', false),
        k.row({ gap: '10px', height: '36px', alignSelf: 'stretch' },
          k.row({ width: '34px', height: '22px', borderRadius: '4px', backgroundColor: '#1A1F71', justifyContent: 'center', flexShrink: 0 }, k.text('VISA', 9, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' })),
          k.text('•••• 4242', 14, { fontWeight: 500 }), k.tag('Personal', '#000000', '#EEEEEE', { h: 20, radius: 4, size: 11 }), spacer(k), k.icon('chevronRight', 16, t.muted)),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('button', k.row({ height: '56px', flexGrow: 1, justifyContent: 'center', borderRadius: '8px', backgroundColor: '#000000' }, k.text('Choose UberX', 17, { color: '#ffffff', fontWeight: 600 }))),
          k.is('maybe', iconBtn(k, 'calendar', { box: 56, r: 8, bg: '#EEEEEE', color: '#000000', size: 20 })))));
  });
}

// 4. Food delivery: a dark "Free delivery" badge on a photo, a rating chip, a
// coupon code in a dashed box, small "Add" buttons and a cart bar that is a button.
function foodDelivery() {
  return frame('Food delivery, mobile warm', 390, 844, themes.warm, (k) => {
    const t = k.t;
    const sans = { fontFamily: 'Inter, Arial, sans-serif' };
    const dish = (name: string, desc: string, price: string, end: string) => k.row({ gap: '12px', alignSelf: 'stretch', paddingBlock: '10px', borderBottom: `1px solid ${t.line}` },
      k.col({ gap: '4px', flexGrow: 1, flexShrink: 1 }, k.text(name, 15, { fontWeight: 600 }), k.text(desc, 12, { color: t.muted, ...sans }), k.text(price, 14, { fontWeight: 600, ...sans })),
      k.col({ gap: '8px', alignItems: 'center' }, k.box({ width: '72px', height: '56px', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #fdba74, #ea580c)' }), end));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '18px 18px 20px', gap: '14px' },
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.col({ gap: '2px' }, k.text('Deliver to', 12, { color: t.muted, ...sans }), k.is('maybe', k.row({ gap: '4px' }, k.text('Home · 221B Baker St', 15, { fontWeight: 600 }), k.icon('chevronDown', 14, t.text)))),
        spacer(k),
        k.is('maybe', k.box({ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, flexShrink: 0 },
          k.icon(I.bag, 18, t.text),
          k.row({ position: 'absolute', top: '-5px', right: '-5px', width: '18px', height: '18px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary, border: `2px solid ${t.bg}` }, k.text('2', 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px', ...sans }))))),
      k.name('Search', k.is('search', k.row({ height: '48px', paddingInline: '14px', gap: '10px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 0 0 1px #e7e5e4, 0 1px 2px rgba(0,0,0,0.04)', alignSelf: 'stretch' },
        k.icon('search', 18, t.muted), k.text('Search dishes or restaurants', 14, { color: t.faint, ...sans }), spacer(k), vrule(k, 20), k.icon('filter', 16, t.text)))),
      k.row({ gap: '8px' }, k.name('Chip', k.chip('All', { selected: true })), k.name('Chip', k.chip('Pizza', { lead: I.flame })), k.name('Chip', k.chip('Sushi')), k.name('Chip', k.chip('Vegan', { lead: 'heart' }))),
      k.row({ gap: '12px', padding: '14px', borderRadius: '14px', backgroundColor: '#ffedd5', alignSelf: 'stretch' },
        k.col({ gap: '6px' }, k.text('40% off your first order', 15, { fontWeight: 700, color: '#7c2d12' }),
          k.row({ gap: '8px' }, k.text('Use code', 12, { color: '#9a3412', ...sans }), pill(k, 'HELLO40', { border: '1px dashed #c2410c', fg: '#c2410c', r: 6, font: MONO, weight: 600 }))),
        spacer(k), k.text('Copy', 13, { color: t.primary, fontWeight: 600, ...sans })),
      k.col({ gap: '10px', alignSelf: 'stretch' },
        k.box({ height: '132px', alignSelf: 'stretch', position: 'relative', borderRadius: '16px', backgroundImage: 'linear-gradient(120deg, #78350f 0%, #b45309 60%, #f59e0b 100%)' },
          k.name('Badge', k.row({ position: 'absolute', left: '12px', top: '12px', height: '26px', paddingInline: '10px', gap: '6px', borderRadius: '999px', backgroundColor: 'rgba(28,25,23,0.86)' }, k.icon(I.zap, 12, '#fde68a'), k.text('Free delivery', 12, { color: '#ffffff', fontWeight: 600, ...sans }))),
          k.is('maybe', iconBtn(k, 'heart', { box: 34, r: 999, bg: 'rgba(255,255,255,0.92)', color: t.text, style: { position: 'absolute', right: '12px', top: '12px' } }))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text("Nonna's Kitchen", 18, { fontWeight: 700 }), spacer(k),
          pill(k, '4.7', { bg: '#ffffff', border: `1px solid ${t.line}`, lead: I.starFill, h: 26, size: 12, weight: 600, font: 'Inter, Arial, sans-serif' }), k.text('(1.2k)', 12, { color: t.muted, ...sans })),
        k.row({ gap: '8px' }, pill(k, '25–35 min', { border: `1px solid ${t.line}`, lead: I.clock, fg: t.text, ic: t.muted, h: 24, font: 'Inter, Arial, sans-serif' }), k.text('$$ · Italian · 1.2 km', 12, { color: t.muted, ...sans }))),
      k.text('Popular', 16, { fontWeight: 700 }),
      dish('Margherita', 'San Marzano, fior di latte, basil', '$14.50',
        k.name('Button', k.is('button', pill(k, 'Add', { bg: t.soft, fg: t.text, h: 30, px: 12, size: 13, weight: 600, lead: 'plus', font: 'Inter, Arial, sans-serif' })))),
      dish('Truffle rigatoni', 'Black truffle, parmesan, cream', '$19.00',
        k.row({ height: '30px', gap: '2px', borderRadius: '999px', backgroundColor: t.primary, paddingInline: '2px', flexShrink: 0 },
          k.is('maybe', iconBtn(k, I.minus, { box: 26, r: 999, color: '#ffffff', size: 14 })), k.text('2', 13, { color: '#ffffff', fontWeight: 700, ...sans }), k.is('maybe', iconBtn(k, 'plus', { box: 26, r: 999, color: '#ffffff', size: 14 })))),
      spacer(k),
      k.name('Frame', k.is('button', k.row({ height: '56px', paddingInline: '16px', gap: '12px', borderRadius: '16px', backgroundColor: t.primary, alignSelf: 'stretch' },
        k.row({ width: '26px', height: '26px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.22)', justifyContent: 'center', flexShrink: 0 }, k.text('3', 13, { color: '#ffffff', fontWeight: 700, ...sans })),
        k.text('View cart', 16, { color: '#ffffff', fontWeight: 600, ...sans }), spacer(k), k.text('$52.50', 16, { color: '#ffffff', fontWeight: 600, ...sans })))));
  });
}

// 5. An email client: a filled selected nav item with a count badge, a search
// with a ⌘K hint, tags on rows, smart-reply chips, outline Reply and Forward.
function mailClient() {
  return frame('Email client, desktop', 1280, 800, themes.light, (k) => {
    const t = k.t;
    const mail = (who: string, initials: string, hue: string, when: string, subject: string, preview: string, tags: string[], sel = false, unread = false) => k.col({ padding: '12px 16px', gap: '4px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', ...(sel ? { backgroundColor: '#eff6ff', boxShadow: `inset 3px 0 0 ${t.primary}` } : {}) },
      k.row({ gap: '10px', alignSelf: 'stretch' }, av(k, initials, hue, '#ffffff', 24), k.text(who, 14, { fontWeight: unread ? 700 : 500 }), spacer(k), k.text(when, 12, { color: unread ? t.primary : t.muted, fontWeight: unread ? 600 : 400 })),
      k.text(subject, 13, { fontWeight: unread ? 600 : 500, paddingLeft: '34px' }),
      k.row({ gap: '6px', paddingLeft: '34px', alignSelf: 'stretch' }, k.text(preview, 12, { color: t.muted, overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '230px' }), spacer(k),
        ...tags.map((g) => g === 'Work' ? k.tag('Work', '#1d4ed8', '#dbeafe', { h: 18, size: 11, radius: 4 }) : g === 'Invoice' ? k.tag('Invoice', '#047857', '#d1fae5', { h: 18, size: 11, radius: 4 }) : k.tag(g, '#6b21a8', '#f3e8ff', { h: 18, size: 11, radius: 4 }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '232px', padding: '16px 12px', gap: '2px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa', flexShrink: 0 },
        k.row({ gap: '8px', paddingInline: '8px', height: '32px', marginBottom: '12px' }, k.icon('mail', 20, t.primary), k.text('Postbox', 16, { fontWeight: 700 })),
        k.is('button', k.primary('Compose', { lead: I.pencil, h: 40, radius: 12, w: '100%' })),
        k.box({ height: '12px' }),
        k.row({ height: '34px', gap: '10px', paddingInline: '10px', borderRadius: '8px', backgroundColor: '#dbeafe', alignSelf: 'stretch' },
          k.icon('mail', 16, '#1d4ed8'), k.text('Inbox', 14, { color: '#1d4ed8', fontWeight: 600 }), spacer(k), pill(k, '12', { bg: t.primary, fg: '#ffffff', h: 18, px: 6, size: 11, weight: 700 })),
        nav(k, 'star', 'Starred'), nav(k, I.clock, 'Snoozed'), nav(k, 'send', 'Sent'), nav(k, I.file, 'Drafts', { count: '3' }), nav(k, I.archive, 'Archive'),
        k.text('Labels', 12, { color: t.faint, fontWeight: 600, margin: '16px 10px 6px' }),
        ...[['Work', '#3b82f6'], ['Personal', '#22c55e'], ['Receipts', '#f59e0b'], ['Travel', '#a855f7']].map(([w, c]) => k.row({ height: '30px', gap: '10px', paddingInline: '12px', alignSelf: 'stretch' }, k.dot(c), k.text(w, 13, { color: t.muted }))),
        spacer(k),
        k.col({ gap: '6px', padding: '10px', alignSelf: 'stretch' }, k.text('8.2 GB of 15 GB used', 12, { color: t.muted }),
          k.box({ height: '4px', borderRadius: '999px', backgroundColor: t.line, alignSelf: 'stretch' }, k.box({ width: '55%', height: '4px', borderRadius: '999px', backgroundColor: t.primary })),
          k.text('Get more storage', 12, { color: t.primary, fontWeight: 500 }))),
      k.col({ flexGrow: 1, alignSelf: 'stretch' },
        k.row({ height: '64px', paddingInline: '20px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.is('maybe', fieldBox(k, { w: '480px', h: 40, r: 10, bg: '#f3f4f6', border: '1px solid transparent', lead: 'search', ph: 'Search mail', extra: [kbd(k, '⌘'), kbd(k, 'K')] })),
          k.is('maybe', iconBtn(k, 'filter', { box: 36 })), spacer(k), k.is('maybe', iconBtn(k, 'settings', { box: 36 })), av(k, 'PS', '#1f2937', '#ffffff', 32)),
        k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
          k.col({ width: '420px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
            k.box({ paddingInline: '16px', alignSelf: 'stretch', display: 'flex' }, k.tabs(['Primary', 'Social', 'Promotions', 'Updates'], 0)),
            mail('Ana Martins', 'AM', '#2563eb', '9:41', 'Q4 planning: draft agenda', 'Attached the agenda for Thursday, can you look...', ['Work'], true, true),
            mail('Stripe', 'S', '#635bff', '8:02', 'Your invoice for November', 'Invoice #4821 for $128.00 is ready.', ['Invoice'], false, true),
            mail('Leo Park', 'LP', '#16a34a', 'Yesterday', 'Re: Offsite venue', 'The second one looks great, I booked...', ['Travel']),
            mail('Figma', 'F', '#0f172a', 'Tue', 'Ana commented on Onboarding v3', '“Can we try the stepper here?”', []),
            mail('Linear', 'L', '#5e6ad2', 'Mon', '3 issues assigned to you', 'ENG-212, ENG-219 and ENG-230 are...', ['Work'])),
          k.col({ flexGrow: 1, padding: '20px 28px', gap: '16px' },
            k.row({ gap: '4px', alignSelf: 'stretch' }, k.is('maybe', iconBtn(k, I.archive)), k.is('maybe', iconBtn(k, 'trash')), k.is('maybe', iconBtn(k, I.clock)), vrule(k, 20), spacer(k),
              k.text('1 of 248', 12, { color: t.muted }), k.is('maybe', iconBtn(k, 'chevronDown')), k.is('maybe', iconBtn(k, 'chevronRight'))),
            k.row({ gap: '10px' }, k.text('Q4 planning: draft agenda', 22, { fontWeight: 700 }), k.tag('Work', '#1d4ed8', '#dbeafe', { h: 22, radius: 4 }), pill(k, 'Important', { bg: '#f59e0b', fg: '#ffffff', h: 22, r: 4, size: 11, weight: 700 })),
            k.row({ gap: '12px', alignSelf: 'stretch' }, av(k, 'AM', '#2563eb', '#ffffff', 40),
              k.col({ gap: '2px' }, k.row({ gap: '6px' }, k.text('Ana Martins', 14, { fontWeight: 600 }), k.text('ana@acme.com', 13, { color: t.muted })), k.text('to me, Leo', 12, { color: t.muted })),
              spacer(k), k.text('9:41 AM (2 hours ago)', 12, { color: t.muted })),
            para(k, 'Hi both, I put together a first pass at the agenda for Thursday. The big items are the pricing change, the onboarding redesign and hiring for Q1. Could you add anything I missed by tomorrow?', 14, { color: t.text, width: '560px', lineHeight: '22px' }),
            k.row({ gap: '12px', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${t.line}`, width: '260px' },
              k.row({ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: '#fee2e2', justifyContent: 'center', flexShrink: 0 }, k.text('PDF', 9, { color: '#b91c1c', fontWeight: 700, lineHeight: '12px' })),
              k.col({ gap: '1px' }, k.text('agenda-q4.pdf', 13, { fontWeight: 500 }), k.text('240 KB', 11, { color: t.muted }))),
            k.row({ gap: '8px' }, ...['Sounds good!', 'Can we push to Friday?', 'Thanks, Ana'].map((w) => k.is('maybe', k.chip(w, { h: 32 })))),
            k.row({ gap: '8px' },
              k.is('button', k.outline('Reply', { lead: I.reply, h: 36, radius: 18 })),
              k.is('button', k.outline('Forward', { lead: I.forward, h: 36, radius: 18 })))))));
  });
}

// 6. A month calendar: a small outline "Today" button, a three-way segmented,
// date cells with a filled selected day, event blocks, and a tiny "Join" button.
function calendarMonth() {
  return frame('Calendar month, desktop', 1200, 780, themes.light, (k) => {
    const t = k.t;
    const events: Record<number, [string, string, string][]> = {
      1: [['9:30 Standup', '#dbeafe', '#1e40af']],
      3: [['Lunch with Ana', '#dcfce7', '#166534'], ['15:00 1:1', '#dbeafe', '#1e40af']],
      5: [['Design review', '#ede9fe', '#5b21b6'], ['Ship v2.4', '#fee2e2', '#991b1b'], ['Team drinks', '#fef3c7', '#92400e']],
      8: [['Dentist', '#fef3c7', '#92400e']],
      10: [['All hands', '#ede9fe', '#5b21b6']],
      15: [['Sprint planning', '#dbeafe', '#1e40af']],
      17: [['Launch', '#fee2e2', '#991b1b']],
      22: [['Offsite', '#dcfce7', '#166534']],
    };
    const days = [30, ...Array.from({ length: 31 }, (_, i) => i + 1), 1, 2, 3];
    const cell = (d: number, i: number) => {
      const other = i === 0 || i > 31;
      const list = other ? [] : events[d] ?? [];
      return k.col({ flexGrow: 1, flexBasis: '0px', height: '112px', padding: '6px', gap: '3px', borderRight: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}` },
        d === 5 && !other
          ? k.row({ width: '24px', height: '24px', borderRadius: '999px', backgroundColor: t.primary, justifyContent: 'center' }, k.text('5', 12, { color: '#ffffff', fontWeight: 600 }))
          : k.text(String(d), 12, { color: other ? t.faint : t.text, fontWeight: 500, paddingLeft: '6px', lineHeight: '24px' }),
        ...list.slice(0, 2).map(([w, bg, fg]) => k.row({ height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: bg, alignSelf: 'stretch' }, k.text(w, 11, { color: fg, fontWeight: 500 }))),
        list.length > 2 ? k.text(`+${list.length - 2} more`, 11, { color: t.muted, paddingLeft: '6px' }) : '');
    };
    const weeks = Array.from({ length: 5 }, (_, w) => k.row({ alignSelf: 'stretch' }, ...days.slice(w * 7, w * 7 + 7).map((d, j) => cell(d, w * 7 + j))));
    const mini = (n: number, i: number) => {
      const other = i === 0 || i > 31;
      if (n === 5 && !other) return k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: t.primary, justifyContent: 'center' }, k.text('5', 12, { color: '#ffffff', fontWeight: 600 }));
      if (n === 3 && !other) return k.row({ width: '28px', height: '28px', borderRadius: '999px', boxShadow: `inset 0 0 0 1px ${t.primary}`, justifyContent: 'center' }, k.text('3', 12, { color: t.primary, fontWeight: 600 }));
      return k.row({ width: '28px', height: '28px', justifyContent: 'center' }, k.text(String(n), 12, { color: other ? t.faint : t.text }));
    };
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '64px', paddingInline: '20px', gap: '10px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.is('maybe', iconBtn(k, 'menu', { box: 36 })), k.icon('calendar', 22, t.primary), k.text('Calendar', 18, { fontWeight: 600, marginRight: '24px' }),
        k.is('button', k.outline('Today', { h: 32, radius: 6, size: 13 })),
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 32 })), k.is('maybe', iconBtn(k, 'arrowRight', { box: 32 })),
        k.text('December 2026', 20, { fontWeight: 600 }), spacer(k),
        k.is('maybe', iconBtn(k, 'search', { box: 36 })), k.segmented(['Day', 'Week', 'Month'], 2),
        k.is('button', k.primary('Create', { lead: 'plus', h: 36, radius: 18 })), av(k, 'PS', '#0f172a', '#ffffff', 32)),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.col({ width: '256px', padding: '16px', gap: '16px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
          k.col({ gap: '4px' },
            k.row({ alignSelf: 'stretch', height: '28px' }, k.text('December 2026', 13, { fontWeight: 600 }), spacer(k), k.is('maybe', iconBtn(k, 'arrowLeft', { box: 24, size: 14 })), k.is('maybe', iconBtn(k, 'arrowRight', { box: 24, size: 14 }))),
            k.row({ gap: '4px' }, ...['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => k.row({ width: '28px', height: '24px', justifyContent: 'center' }, k.text(d, 11, { color: t.muted })))),
            ...Array.from({ length: 5 }, (_, w) => k.row({ gap: '4px' }, ...days.slice(w * 7, w * 7 + 7).map((d, j) => mini(d, w * 7 + j))))),
          k.col({ gap: '8px' }, k.text('My calendars', 12, { color: t.muted, fontWeight: 600 }), k.checkbox('Work', true), k.checkbox('Personal', true), k.checkbox('Holidays in UK', false)),
          k.col({ gap: '10px', padding: '12px', borderRadius: '10px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Up next', 11, { color: t.muted, fontWeight: 600 }), spacer(k), k.tag('Accepted', '#166534', '#dcfce7', { h: 20, size: 11 })),
            k.text('Design review', 14, { fontWeight: 600 }), k.text('10:00 – 11:00 · in 12 min', 12, { color: t.muted }),
            k.row({ gap: '8px' }, k.is('button', k.primary('Join', { lead: I.video, h: 28, radius: 6, size: 12 })), k.row({}, av(k, 'AM', '#2563eb', '#ffffff', 22, { border: '2px solid #ffffff' }), av(k, 'LP', '#16a34a', '#ffffff', 22, { border: '2px solid #ffffff', marginLeft: '-6px' }))))),
        k.col({ flexGrow: 1, alignSelf: 'stretch' },
          k.row({ alignSelf: 'stretch', height: '32px', borderBottom: `1px solid ${t.line}` }, ...['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => k.row({ flexGrow: 1, flexBasis: '0px', paddingLeft: '12px' }, k.text(d, 11, { color: t.muted, fontWeight: 600 })))),
          ...weeks)));
  });
}

// 7. Booking: a strip of date cells with one filled, and a grid of bookable
// times where the chosen one is filled with the primary colour, like a button.
function bookingSlots() {
  return frame('Book a session, mobile iOS', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const slot = (w: string, state: 'open' | 'sel' | 'off' = 'open') => k.row({ width: '108px', height: '44px', justifyContent: 'center', borderRadius: '10px', flexShrink: 0,
      ...(state === 'sel' ? { backgroundColor: t.primary } : state === 'off' ? { backgroundColor: t.soft } : { backgroundColor: '#ffffff', border: `1px solid ${t.line}` }) },
      k.text(w, 15, { color: state === 'sel' ? '#ffffff' : state === 'off' ? t.faint : t.text, fontWeight: 500, ...(state === 'off' ? { textDecoration: 'line-through' } : {}) }));
    const day = (d: string, n: string, sel = false) => k.col({ width: '62px', height: '66px', gap: '2px', justifyContent: 'center', alignItems: 'center', borderRadius: '14px', flexShrink: 0, backgroundColor: sel ? t.primary : '#ffffff' },
      k.text(d, 12, { color: sel ? 'rgba(255,255,255,0.8)' : t.muted }), k.text(n, 20, { color: sel ? '#ffffff' : t.text, fontWeight: 600 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '12px 16px 28px', gap: '14px' },
      k.row({ height: '44px', alignSelf: 'stretch' }, k.icon('arrowLeft', 18, t.primary), k.text('Back', 17, { color: t.primary }), spacer(k), k.text('Book a session', 17, { fontWeight: 600 }), spacer(k), k.box({ width: '60px' })),
      k.row({ gap: '12px', padding: '14px', borderRadius: '12px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
        av(k, 'JL', '#e0e7ff', '#3730a3', 48),
        k.col({ gap: '2px' }, k.text('Dr. Julia Lee', 16, { fontWeight: 600 }), k.text('Physiotherapist · Clinic 4', 13, { color: t.muted })),
        spacer(k), pill(k, '4.9', { bg: '#fff7ed', fg: '#9a3412', lead: I.starFill, h: 26, size: 13, weight: 600 })),
      k.row({ alignSelf: 'stretch' }, k.text('Length', 15, { fontWeight: 600 }), spacer(k), k.segmented(['30 min', '60 min'], 0)),
      k.row({ gap: '8px', alignSelf: 'stretch', justifyContent: 'space-between' }, day('Mon', '14', true), day('Tue', '15'), day('Wed', '16'), day('Thu', '17'), day('Fri', '18')),
      k.text('Morning', 13, { color: t.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }),
      k.row({ gap: '9px', flexWrap: 'wrap', alignSelf: 'stretch' }, slot('9:00'), slot('9:30', 'off'), slot('10:00', 'sel'), slot('10:30'), slot('11:00', 'off'), slot('11:30')),
      k.text('Afternoon', 13, { color: t.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }),
      k.row({ gap: '9px', flexWrap: 'wrap', alignSelf: 'stretch' }, slot('13:00'), slot('13:30'), slot('14:00', 'off'), slot('15:30'), slot('16:00'), slot('16:30')),
      spacer(k),
      k.row({ alignSelf: 'stretch' }, k.col({ gap: '2px' }, k.text('Mon 14 Dec · 10:00', 15, { fontWeight: 600 }), k.text('30 min with Dr. Lee', 13, { color: t.muted })), spacer(k), k.text('$80', 20, { fontWeight: 700 })),
      k.is('button', k.primary('Confirm booking', { h: 50, radius: 12, w: '100%', size: 17, weight: 600 })));
  });
}

// 8. A project board in the dark: filled nav items, toggle filter chips, count
// pills, "P1" badges, due-date chips, small toolbar buttons and dashed "Add card".
function projectBoard() {
  return frame('Project board, desktop dark', 1440, 900, themes.dark, (k) => {
    const t = k.t;
    const label = (g: string) => k.name('Tag', g === 'Bug' ? k.tag('Bug', '#fca5a5', 'rgba(239,68,68,0.16)', { h: 20, radius: 4, size: 11 })
      : g === 'Design' ? k.tag('Design', '#d8b4fe', 'rgba(168,85,247,0.16)', { h: 20, radius: 4, size: 11 })
      : g === 'Backend' ? k.tag('Backend', '#93c5fd', 'rgba(59,130,246,0.16)', { h: 20, radius: 4, size: 11 })
      : k.tag(g, '#86efac', 'rgba(34,197,94,0.14)', { h: 20, radius: 4, size: 11 }));
    const prio = (p: string, bg: string) => k.name('Badge', k.row({ width: '24px', height: '18px', borderRadius: '4px', backgroundColor: bg, justifyContent: 'center', flexShrink: 0 }, k.text(p, 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' })));
    const task = (id: string, title: string, tags: string[], p: [string, string], who: string, due: string, comments: string) => k.name('Card', k.col({ padding: '12px', gap: '10px', borderRadius: '10px', backgroundColor: '#121417', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(id, 12, { color: t.faint, fontFamily: MONO }), spacer(k), prio(p[0], p[1])),
      k.text(title, 14, { fontWeight: 500, whiteSpace: 'normal' }),
      k.row({ gap: '6px', flexWrap: 'wrap' }, ...tags.map(label)),
      k.row({ gap: '8px', alignSelf: 'stretch' }, av(k, who, '#334155', '#e2e8f0', 22), pill(k, due, { border: `1px solid ${t.line}`, fg: t.muted, h: 22, size: 11, lead: 'calendar', r: 6 }), spacer(k), k.icon(I.chat, 14, t.faint), k.text(comments, 12, { color: t.faint }))));
    const column = (name: string, count: string, dot: string, ...cards: string[]) => k.col({ width: '300px', gap: '10px', flexShrink: 0 },
      k.row({ gap: '8px', alignSelf: 'stretch', height: '32px' }, k.dot(dot), k.text(name, 14, { fontWeight: 600 }), pill(k, count, { bg: t.soft, fg: t.muted, h: 20, px: 7, size: 11 }), spacer(k), k.is('maybe', iconBtn(k, 'plus', { box: 26, r: 6 }))),
      ...cards,
      k.is('button', k.row({ height: '36px', gap: '6px', justifyContent: 'center', borderRadius: '8px', border: `1px dashed ${t.line}`, alignSelf: 'stretch' }, k.icon('plus', 14, t.muted), k.text('Add card', 13, { color: t.muted }))));
    const project = (w: string, c: string, sel = false) => k.row({ height: '32px', gap: '10px', paddingInline: '10px', borderRadius: '8px', alignSelf: 'stretch', ...(sel ? { backgroundColor: t.soft } : {}) },
      k.box({ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: c, flexShrink: 0 }), k.text(w, 14, { color: sel ? t.text : t.muted, fontWeight: sel ? 600 : 500 }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '248px', padding: '14px 12px', gap: '4px', borderRight: `1px solid ${t.line}`, backgroundColor: '#0B0C10', flexShrink: 0 },
        k.is('maybe', k.row({ height: '40px', paddingInline: '8px', gap: '10px', borderRadius: '8px', alignSelf: 'stretch' },
          k.row({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: '#5B5BD6', justifyContent: 'center' }, k.text('A', 12, { color: '#ffffff', fontWeight: 700 })), k.text('Acme Inc', 14, { fontWeight: 600 }), spacer(k), k.icon('chevronsUpDown', 14, t.muted))),
        k.name('Search', k.is('maybe', fieldBox(k, { h: 32, r: 8, bg: t.soft, border: '1px solid transparent', lead: 'search', ph: 'Search', size: 13, extra: [kbd(k, '⌘K')] }))),
        k.box({ height: '8px' }),
        nav(k, 'home', 'Home'), nav(k, 'user', 'My issues', { count: '4' }), nav(k, 'bell', 'Inbox', { dot: '#3b82f6' }),
        k.text('Projects', 12, { color: t.faint, fontWeight: 600, margin: '16px 10px 4px' }),
        project('Website redesign', '#f59e0b', true), project('Mobile app', '#22c55e'), project('Billing v2', '#a855f7'), project('Data platform', '#06b6d4'),
        k.is('maybe', nav(k, 'plus', 'Add project')),
        spacer(k),
        k.row({ gap: '10px', padding: '8px', alignSelf: 'stretch' }, av(k, 'PS', '#1e293b', '#e2e8f0', 28), k.text('Pratik', 13, { color: t.muted }), spacer(k), pill(k, 'Pro', { bg: '#F2F3F5', fg: '#07080B', h: 20, size: 10, weight: 700, r: 4 }))),
      k.col({ flexGrow: 1, alignSelf: 'stretch' },
        k.row({ height: '56px', paddingInline: '20px', gap: '10px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.text('Projects', 14, { color: t.muted }), k.text('/', 14, { color: t.faint }), k.text('Website redesign', 14, { fontWeight: 600 }), k.icon('star', 14, t.faint), spacer(k),
          k.row({}, ...[['AM', '#2563eb'], ['LP', '#16a34a'], ['JR', '#db2777']].map(([i, c], n) => av(k, i, c, '#ffffff', 28, { border: '2px solid #07080B', marginLeft: n ? '-8px' : '0px' })),
            k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: t.soft, border: '2px solid #07080B', marginLeft: '-8px', justifyContent: 'center' }, k.text('+3', 10, { color: t.muted, fontWeight: 600 }))),
          k.name('Button', k.is('button', k.outline('Share', { h: 32, size: 13, lead: I.link }))),
          k.name('Button', k.is('button', k.primary('New task', { h: 32, size: 13, lead: 'plus' })))),
        k.row({ paddingInline: '20px', gap: '20px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          ...[['Board', I.layout, ''], ['List', I.list, ''], ['Timeline', 'calendar', ''], ['Files', I.file, '12']].map(([w, ic, n], i) => k.row({ height: '42px', gap: '6px', ...(i === 0 ? { boxShadow: `inset 0 -2px 0 ${t.text}` } : {}) },
            k.icon(ic, 14, i === 0 ? t.text : t.muted), k.text(w, 14, { color: i === 0 ? t.text : t.muted, fontWeight: 500 }), n ? pill(k, n, { bg: t.soft, fg: t.muted, h: 18, px: 6, size: 11 }) : ''))),
        k.row({ height: '52px', paddingInline: '20px', gap: '8px', alignSelf: 'stretch' },
          k.name('Chip', k.chip('My tasks', { selected: true, lead: 'check' })), k.name('Chip', k.chip('Due this week', { lead: 'calendar' })), k.name('Chip', k.chip('High priority', { lead: I.flame })), k.name('Chip', k.chip('Has PR', { lead: I.link })),
          k.is('maybe', pill(k, 'Filter', { border: `1px dashed ${t.line}`, fg: t.muted, h: 32, px: 12, size: 13, lead: 'plus' })),
          k.text('Clear all', 13, { color: t.muted, marginLeft: '4px' }), spacer(k),
          k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: t.soft }, k.row({ width: '28px', height: '26px', borderRadius: '6px', backgroundColor: '#2A2D32', justifyContent: 'center' }, k.icon(I.layout, 14, t.text)), k.row({ width: '28px', height: '26px', justifyContent: 'center' }, k.icon(I.list, 14, t.muted)))),
        k.row({ padding: '8px 20px 20px', gap: '16px', alignItems: 'flex-start', alignSelf: 'stretch', overflow: 'hidden' },
          column('To do', '4', '#6b7280',
            task('WEB-142', 'Audit colour contrast on marketing pages', ['Design'], ['P2', '#ca8a04'], 'AM', 'Dec 12', '3'),
            task('WEB-147', 'Hero video stutters on Safari 17', ['Bug'], ['P1', '#dc2626'], 'LP', 'Dec 9', '7')),
          column('In progress', '3', '#f59e0b',
            task('WEB-131', 'New pricing table with yearly toggle', ['Design', 'Frontend'], ['P1', '#dc2626'], 'PS', 'Dec 8', '12'),
            task('WEB-138', 'Move CMS webhooks to queue', ['Backend'], ['P3', '#4b5563'], 'JR', 'Dec 15', '1')),
          column('Review', '2', '#3b82f6',
            task('WEB-129', 'Footer links point to old docs', ['Bug'], ['P2', '#ca8a04'], 'AM', 'Dec 6', '4')),
          column('Done', '8', '#22c55e',
            task('WEB-120', 'Ship new navigation', ['Frontend'], ['P2', '#ca8a04'], 'LP', 'Dec 2', '9')))));
  });
}

// 9. A CRM table: a status pill on every row (one strongly filled), filter chips,
// page numbers with a filled current page, and Previous / Next buttons that have
// words. A floating bulk bar holds ghost buttons on dark next to a red one.
function crmTable() {
  return frame('CRM contacts table, desktop', 1360, 860, themes.light, (k) => {
    const t = k.t;
    const W = [44, 300, 220, 160, 210, 150, 150];
    const cell = (i: number, ...kids: string[]) => k.row({ width: `${W[i]}px`, gap: '10px', flexShrink: 0, paddingRight: '12px' }, ...kids);
    const check = (on: boolean) => k.row({ width: '16px', height: '16px', borderRadius: '4px', border: on ? 'none' : '1px solid #d1d5db', backgroundColor: on ? t.primary : '#ffffff', justifyContent: 'center', flexShrink: 0 }, on ? k.icon('check', 12, '#ffffff') : '');
    const status = (s: string) => s === 'Lead' ? k.tag('Lead', '#1d4ed8', '#dbeafe')
      : s === 'Customer' ? k.tag('Customer', '#047857', '#d1fae5')
      : s === 'Churned' ? k.tag('Churned', '#4b5563', '#f3f4f6')
      : s === 'Trial' ? k.tag('Trial', '#b45309', '#fef3c7')
      : s === 'Negotiation' ? k.tag('Negotiation', '#6d28d9', '#ede9fe')
      : pill(k, s, { bg: '#dc2626', fg: '#ffffff', h: 22, size: 12, weight: 600, lead: 'info', iconSize: 12 });
    const person = (sel: boolean, ini: string, hue: string, name: string, email: string, co: string, coHue: string, st: string, owner: string, value: string, last: string) =>
      k.name('Row', k.row({ height: '56px', paddingInline: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', ...(sel ? { backgroundColor: '#f5f8ff' } : {}) },
        cell(0, check(sel)),
        cell(1, av(k, ini, hue, '#ffffff', 32), k.col({ gap: '1px' }, k.text(name, 14, { fontWeight: 500 }), k.text(email, 12, { color: t.muted }))),
        cell(2, k.row({ width: '20px', height: '20px', borderRadius: '5px', backgroundColor: coHue, justifyContent: 'center', flexShrink: 0 }, k.text(co[0], 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' })), k.text(co, 14)),
        cell(3, k.name('Status', status(st))),
        cell(4, av(k, owner.split(' ').map((w) => w[0]).join(''), '#e5e7eb', '#374151', 22), k.text(owner, 13, { color: t.muted })),
        cell(5, k.text(value, 14, { fontWeight: 500, fontVariantNumeric: 'tabular-nums' })),
        cell(6, k.text(last, 13, { color: t.muted }))));
    const head = (i: number, w: string, sort = false) => cell(i, k.text(w, 12, { color: t.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }), sort ? k.icon('chevronsUpDown', 12, t.faint) : '');
    const page = (n: string, sel = false) => k.name('Frame', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px', flexShrink: 0, ...(sel ? { backgroundColor: '#111827' } : {}) }, k.text(n, 13, { color: sel ? '#ffffff' : t.text, fontWeight: 500 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 28px', gap: '16px' },
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.text('Contacts', 24, { fontWeight: 700 }), pill(k, '1,284', { bg: t.soft, fg: t.muted, h: 22 }), spacer(k),
        k.name('Button', k.is('button', k.ghost('Import', { lead: 'upload', h: 36, size: 13 }))),
        k.name('Button', k.is('button', k.outline('Export', { lead: I.download, h: 36, size: 13 }))),
        k.name('Primary', k.is('button', k.primary('Add contact', { lead: 'plus', h: 36, size: 13 })))),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.name('Search', k.is('search', k.input({ w: '300px', h: 36, lead: 'search', placeholder: 'Search name, email or company' }))),
        k.name('Chips', k.chips(['All', 'Leads', 'Customers', 'Churned'], { selected: 2, h: 30 })),
        k.is('button', k.outline('More filters', { lead: 'filter', h: 32, size: 13 })),
        spacer(k),
        k.segmented(['Table', 'Kanban'], 0)),
      k.col({ alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, overflow: 'hidden', position: 'relative', flexShrink: 0 },
        k.row({ height: '40px', paddingInline: '16px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          cell(0, check(false)), head(1, 'Name', true), head(2, 'Company', true), head(3, 'Status'), head(4, 'Owner'), head(5, 'Deal value', true), head(6, 'Last contact', true)),
        person(true, 'AM', '#2563eb', 'Ana Martins', 'ana@northwind.io', 'Northwind', '#0ea5e9', 'Customer', 'Leo Park', '$48,200', '2h ago'),
        person(false, 'JR', '#db2777', 'Jade Rivera', 'jade@helio.co', 'Helio', '#f97316', 'Lead', 'Pratik Singh', '$12,400', 'Yesterday'),
        person(true, 'TO', '#16a34a', 'Tomás Ortega', 'tomas@verde.mx', 'Verde', '#22c55e', 'Negotiation', 'Leo Park', '$86,000', '3d ago'),
        person(false, 'KW', '#7c3aed', 'Kim Wong', 'kim@lumen.ai', 'Lumen', '#8b5cf6', 'Trial', 'Ana Martins', '$9,600', '5d ago'),
        person(false, 'SB', '#ea580c', 'Sam Baker', 'sam@forge.dev', 'Forge', '#64748b', 'At risk', 'Pratik Singh', '$31,750', '1w ago'),
        person(false, 'NE', '#0891b2', 'Nora Eriksen', 'nora@fjord.no', 'Fjord', '#0369a1', 'Churned', 'Leo Park', '$0', '2mo ago'),
        person(false, 'DI', '#4f46e5', 'Dev Iyer', 'dev@kite.in', 'Kite', '#e11d48', 'Customer', 'Ana Martins', '$22,300', '3w ago'),
        person(false, 'RL', '#65a30d', 'Rosa Lind', 'rosa@moss.se', 'Moss', '#15803d', 'Lead', 'Pratik Singh', '$5,000', '1mo ago'),
        k.name('Frame', k.row({ position: 'absolute', left: '400px', bottom: '16px', height: '48px', padding: '0 8px 0 16px', gap: '8px', borderRadius: '12px', backgroundColor: '#111827', boxShadow: '0 12px 32px rgba(17,24,39,0.28)' },
          k.text('2 selected', 13, { color: '#ffffff', fontWeight: 500 }), vrule(k, 20, '#374151'),
          k.is('button', pill(k, 'Assign owner', { fg: '#ffffff', h: 32, px: 10, size: 13, lead: 'user', r: 8 })),
          k.is('button', pill(k, 'Add to list', { fg: '#ffffff', h: 32, px: 10, size: 13, lead: 'plus', r: 8 })),
          k.is('button', pill(k, 'Delete', { bg: '#dc2626', fg: '#ffffff', h: 32, px: 12, size: 13, lead: 'trash', r: 8 })),
          k.is('maybe', iconBtn(k, 'x', { box: 32, color: '#9ca3af' }))))),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.text('Rows per page', 13, { color: t.muted }),
        k.is('maybe', fieldBox(k, { w: '72px', h: 32, value: '25', trail: 'chevronDown', size: 13, px: 10 })),
        k.text('1–25 of 1,284', 13, { color: t.muted }), spacer(k),
        k.is('button', k.outline('Previous', { lead: 'arrowLeft', h: 32, size: 13 })),
        page('1', true), page('2'), page('3'), page('…'), page('52'),
        k.is('button', k.outline('Next', { trail: 'arrowRight', h: 32, size: 13 }))));
  });
}

// 10. Analytics on a tinted page: stat tiles with filled delta pills, a "Live"
// tag, pill tabs whose selected one is a small dark pill, a date-range select.
function analytics() {
  return frame('Analytics overview, desktop tinted', 1440, 900, tint, (k) => {
    const t = k.t;
    const delta = (d: string, up = true) => pill(k, d, { bg: up ? '#DEF7EC' : '#FDE8E8', fg: up ? '#03543F' : '#9B1C1C', h: 20, px: 6, size: 11, weight: 600, lead: up ? I.arrowUp : 'chevronDown', iconSize: 10, gap: 3 });
    const stat = (label: string, value: string, d: string, up = true) => k.col({ flexGrow: 1, flexBasis: '0px', padding: '18px', gap: '8px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
      k.row({ gap: '6px', alignSelf: 'stretch' }, k.text(label, 13, { color: t.muted }), spacer(k), k.icon('info', 14, t.faint)),
      k.text(value, 28, { fontWeight: 600, letterSpacing: '-0.01em' }),
      k.row({ gap: '6px' }, delta(d, up), k.text('vs last 30 days', 12, { color: t.muted })));
    const bars = [42, 55, 48, 61, 70, 66, 58, 74, 81, 77, 69, 88, 92, 85, 79, 95, 90, 84, 99, 93, 87, 96, 104, 98, 91, 108, 112, 101, 97, 118];
    const pageRow = (path: string, views: string, pct: number) => k.row({ height: '36px', alignSelf: 'stretch', position: 'relative' },
      k.box({ position: 'absolute', left: '0px', top: '4px', height: '28px', width: `${pct}%`, borderRadius: '6px', backgroundColor: '#E3ECFA' }),
      k.text(path, 13, { fontFamily: MONO, paddingLeft: '10px', position: 'relative' }), spacer(k), k.text(views, 13, { fontWeight: 500, position: 'relative', paddingRight: '6px' }));
    const source = (letter: string, hue: string, domain: string, n: string, pct: string) => k.row({ height: '40px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.row({ width: '20px', height: '20px', borderRadius: '5px', backgroundColor: hue, justifyContent: 'center', flexShrink: 0 }, k.text(letter, 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' })),
      k.text(domain, 14), spacer(k), k.text(n, 13, { fontWeight: 500 }), pill(k, pct, { bg: t.soft, fg: t.muted, h: 20, size: 11, r: 4, w: '48px' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '32px', gap: '28px', backgroundColor: '#ffffff', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.row({ gap: '8px' }, k.box({ width: '22px', height: '22px', borderRadius: '6px', backgroundImage: 'linear-gradient(135deg, #0F62FE, #6929C4)' }), k.text('Pulse', 17, { fontWeight: 700 })),
        k.text('Overview', 14, { fontWeight: 600 }), k.text('Funnels', 14, { color: t.muted }), k.text('Retention', 14, { color: t.muted }), k.text('Goals', 14, { color: t.muted }),
        spacer(k),
        k.is('maybe', pill(k, 'acme.com', { border: `1px solid ${t.line}`, h: 32, px: 10, size: 13, r: 8, lead: 'globe', trail: 'chevronDown', ic: t.muted })),
        av(k, 'PS', '#0B1F33', '#ffffff', 32)),
      k.col({ flexGrow: 1, padding: '28px 32px', gap: '20px', alignSelf: 'stretch' },
        k.row({ gap: '12px', alignSelf: 'stretch' },
          k.col({ gap: '6px' }, k.text('Overview', 26, { fontWeight: 700 }),
            k.row({ gap: '10px' }, k.text('acme.com', 13, { color: t.muted }), pill(k, 'Live', { bg: '#DEF7EC', fg: '#03543F', h: 22, size: 11, weight: 600, lead: '<circle cx="12" cy="12" r="6" fill="#0E9F6E" stroke="none" />', iconSize: 10 }), k.text('128 online now', 13, { color: t.muted }))),
          spacer(k),
          k.segmented(['7d', '30d', '90d'], 1),
          k.is('maybe', fieldBox(k, { w: '240px', h: 36, lead: 'calendar', value: 'Nov 5 – Dec 5, 2026', trail: 'chevronDown', size: 13 })),
          k.is('button', k.outline('Download report', { lead: I.download, h: 36, size: 13 }))),
        k.row({ gap: '16px', alignSelf: 'stretch' }, stat('Visitors', '48,210', '+12.4%'), stat('Pageviews', '182,904', '+8.1%'), stat('Bounce rate', '38.2%', '−2.3%', false), stat('Avg. visit', '3m 12s', '+0.4%')),
        k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'stretch' },
          k.col({ flexGrow: 2, flexBasis: '0px', padding: '20px', gap: '16px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
            k.row({ gap: '16px', alignSelf: 'stretch' }, k.text('Traffic', 16, { fontWeight: 600 }),
              k.row({ gap: '6px' }, k.dot(t.primary), k.text('This period', 12, { color: t.muted })), k.row({ gap: '6px' }, k.dot('#A6C8FF'), k.text('Previous', 12, { color: t.muted })), spacer(k),
              k.row({ gap: '4px' },
                pill(k, 'Visitors', { bg: '#0B1F33', fg: '#ffffff', h: 28, px: 12, size: 12 }),
                pill(k, 'Pageviews', { fg: t.muted, h: 28, px: 12, size: 12 }),
                pill(k, 'Bounce rate', { fg: t.muted, h: 28, px: 12, size: 12 }))),
            k.row({ height: '200px', gap: '6px', alignItems: 'flex-end', alignSelf: 'stretch' }, ...bars.map((h, i) => k.box({ flexGrow: 1, flexBasis: '0px', height: `${Math.round(h * 1.6)}px`, borderRadius: '3px 3px 0 0', backgroundColor: i === bars.length - 1 ? '#0043CE' : t.primary, opacity: i === bars.length - 1 ? 1 : 0.85 }))),
            k.row({ alignSelf: 'stretch' }, ...['Nov 5', 'Nov 12', 'Nov 19', 'Nov 26', 'Dec 3'].map((d) => k.text(d, 11, { color: t.faint, flexGrow: 1 })))),
          k.col({ flexGrow: 1, flexBasis: '0px', padding: '20px', gap: '6px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
            k.row({ alignSelf: 'stretch', marginBottom: '6px' }, k.text('Top sources', 16, { fontWeight: 600 }), spacer(k), k.text('View all', 13, { color: t.primary, fontWeight: 500 })),
            source('G', '#4285F4', 'google.com', '18,402', '38%'), source('X', '#111111', 'x.com', '6,118', '13%'), source('N', '#FF6600', 'news.ycombinator.com', '4,930', '10%'),
            source('L', '#0A66C2', 'linkedin.com', '2,204', '5%'), source('D', '#6B7280', 'Direct', '9,876', '20%'))),
        k.col({ padding: '20px', gap: '8px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.row({ alignSelf: 'stretch', marginBottom: '6px' }, k.text('Top pages', 16, { fontWeight: 600 }), spacer(k), k.segmented(['Pages', 'Entry', 'Exit'], 0)),
          pageRow('/', '41,220', 92), pageRow('/pricing', '18,904', 48), pageRow('/blog/launch-week', '9,310', 26), pageRow('/docs/getting-started', '6,702', 18))));
  });
}

// 11. Profile settings with labels beside fields: a dark 28px "Pro" badge by the
// heading, a "Verified" tag inside the email field, a prefixed username field,
// a select, a textarea and a segmented. Some layers carry Paper names.
function settingsProfile() {
  return frame('Profile settings, desktop', 1200, 860, themes.light, (k) => {
    const t = k.t;
    const line = (label: string, hint: string, ...control: string[]) => k.row({ gap: '32px', paddingBlock: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' },
      k.col({ width: '220px', gap: '4px', flexShrink: 0 }, k.text(label, 14, { fontWeight: 600 }), hint ? para(k, hint, 13, { width: '220px' }) : ''),
      k.col({ flexGrow: 1, gap: '8px', maxWidth: '520px' }, ...control));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.name('Sidebar', k.col({ width: '240px', padding: '24px 16px', gap: '2px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
        k.text('Settings', 20, { fontWeight: 700, padding: '0 10px 16px' }),
        k.name('Row', nav(k, 'settings', 'General')), k.name('Row', nav(k, 'user', 'Profile', { sel: true })), k.name('Row', nav(k, 'bell', 'Notifications', { count: '2' })),
        k.name('Row', nav(k, I.card, 'Billing')), k.name('Row', nav(k, 'user', 'Team')), k.name('Row', nav(k, I.key, 'API keys')))),
      k.col({ flexGrow: 1, padding: '28px 48px' },
        k.row({ alignSelf: 'stretch', paddingBottom: '18px', borderBottom: `1px solid ${t.line}` },
          k.col({ gap: '4px' },
            k.row({ gap: '10px' }, k.text('Profile', 24, { fontWeight: 700 }), k.name('Badge', pill(k, 'Pro', { bg: '#111827', fg: '#ffffff', h: 28, px: 12, size: 13, weight: 600 }))),
            k.text('Manage how others see you on Paper.', 14, { color: t.muted }))),
        line('Photo', 'Shown on your profile and in comments.',
          k.row({ gap: '12px' }, k.name('Avatar', av(k, 'PS', '#fde68a', '#92400e', 56)),
            k.name('Button', k.is('button', k.outline('Upload', { h: 32, size: 13, lead: 'upload' }))),
            k.name('Frame', k.is('button', k.ghost('Remove', { h: 32, size: 13 }))))),
        line('Full name', '', k.name('Input', k.is('field', k.input({ value: 'Pratik Singh' })))),
        line('Email', 'We send receipts here.',
          k.name('Input', k.is('email', fieldBox(k, { lead: 'mail', value: 'pratik@paper.so', extra: [k.name('Tag', k.tag('Verified', '#047857', '#d1fae5'))] })))),
        line('Username', '',
          k.name('Input', k.is('field', k.row({ height: '40px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}`, overflow: 'hidden' },
            k.name('Rectangle', k.row({ height: '40px', paddingInline: '12px', backgroundColor: t.soft, borderRight: `1px solid ${t.line}`, flexShrink: 0 }, k.text('paper.so/', 14, { color: t.muted }))),
            k.row({ paddingInline: '12px', flexGrow: 1, height: '40px' }, k.text('pratik', 14))))),
          k.row({ gap: '6px' }, k.icon('check', 14, '#16a34a'), k.text('Available', 12, { color: '#16a34a' }))),
        line('Time zone', '', k.name('Select', k.is('maybe', fieldBox(k, { value: '(GMT+05:30) India Standard Time', trail: 'chevronDown' })))),
        line('Bio', 'A few words. Markdown works.',
          k.name('Textarea', k.is('maybe', k.col({ height: '84px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, para(k, 'Designer and engineer. Building a mirror for Paper.', 14, { color: t.text })))),
          k.text('183 characters left', 12, { color: t.muted })),
        line('Theme', '', k.row({}, k.name('Segmented', k.segmented(['Light', 'Dark', 'System'], 2)))),
        line('Public profile', 'Anyone with the link can see it.', k.row({ gap: '10px' }, k.name('Toggle', k.toggle(true)), k.text('Show my profile publicly', 14))),
        k.row({ gap: '8px', paddingTop: '18px', alignSelf: 'stretch', justifyContent: 'flex-end' },
          k.name('Button', k.is('button', k.ghost('Cancel'))),
          k.name('Button', k.is('button', k.primary('Save changes'))))));
  });
}

// 12. Material onboarding: a wrapping cloud of filter chips with four selected,
// radio cards, a progress bar, a plain "Skip" link and a pill button.
function onboarding() {
  return frame('Onboarding interests, mobile Material', 390, 844, themes.material, (k) => {
    const t = k.t;
    const interest = (w: string, on = false) => k.row({ height: '32px', paddingLeft: on ? '8px' : '12px', paddingRight: '12px', gap: '6px', borderRadius: '8px', flexShrink: 0, ...(on ? { backgroundColor: t.soft } : { border: '1px solid #cac4d0' }) },
      on ? k.icon('check', 16, t.text) : '', k.text(w, 14, { color: on ? '#1d192b' : t.muted, fontWeight: 500 }));
    const role = (title: string, desc: string, on = false) => k.row({ gap: '14px', padding: '14px 16px', borderRadius: '12px', alignSelf: 'stretch', border: on ? `2px solid ${t.primary}` : '1px solid #cac4d0', ...(on ? { backgroundColor: '#f3edf7' } : {}) },
      k.row({ width: '20px', height: '20px', borderRadius: '999px', border: `2px solid ${on ? t.primary : t.muted}`, justifyContent: 'center', flexShrink: 0 }, on ? k.box({ width: '10px', height: '10px', borderRadius: '999px', backgroundColor: t.primary }) : ''),
      k.col({ gap: '2px' }, k.text(title, 16, { fontWeight: 500 }), k.text(desc, 13, { color: t.muted })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '12px 20px 24px', gap: '16px' },
      k.row({ gap: '12px', alignSelf: 'stretch', height: '48px' },
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 40, r: 999, color: t.text, size: 20 })),
        k.row({ gap: '4px', flexGrow: 1 }, ...[1, 1, 0, 0].map((on) => k.box({ flexGrow: 1, height: '4px', borderRadius: '999px', backgroundColor: on ? t.primary : '#e6e0e9' }))),
        k.text('Skip', 14, { color: t.primary, fontWeight: 500 })),
      k.text('STEP 2 OF 4', 12, { color: t.primary, fontWeight: 600, letterSpacing: '0.08em' }),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('What are you into?', 28, { fontWeight: 400 }), spacer(k), pill(k, '4 selected', { bg: t.primary, fg: '#ffffff', h: 24, px: 10, size: 12 })),
      para(k, "Pick at least three. We'll tune your feed to match.", 14, { width: '340px' }),
      k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' },
        interest('Typography', true), interest('Motion', true), interest('Illustration'), interest('3D'), interest('Branding', true), interest('UX research'),
        interest('Prototyping', true), interest('Accessibility'), interest('Colour'), interest('Icons'), interest('Photography'), interest('Data viz')),
      k.text('Your role', 16, { fontWeight: 500, marginTop: '6px' }),
      role('Product designer', 'I design apps and websites', true), role('Developer', 'I build what designers draw'), role('Student', "I'm learning the craft"),
      spacer(k),
      k.is('button', k.primary('Continue', { h: 52, radius: 999, w: '100%', size: 16 })),
      k.is('button', k.ghost("I'll do this later", { h: 40, radius: 999, w: '100%', size: 14 })));
  });
}

// 13. Checkout: floating-label fields, a card form with brand badges, a
// discount field with an Apply button, an applied-code chip with ×, a quantity
// badge on a thumbnail, and two express-pay buttons.
function checkout() {
  return frame('Checkout, desktop', 1200, 1120, themes.light, (k) => {
    const t = k.t;
    const grow = (on: boolean) => on ? { flexGrow: 1, flexBasis: '0px' } : { alignSelf: 'stretch' };
    const fl = (label: string, value: string, extra: string[] = [], wide = false) => k.row({ height: '52px', paddingInline: '12px', gap: '8px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', flexShrink: 0, ...grow(wide) },
      k.col({ gap: '1px' }, k.text(label, 11, { color: t.muted }), k.text(value, 14)), spacer(k), ...extra);
    const ph = (words: string, extra: string[] = [], wide = false) => fieldBox(k, { h: 48, r: 6, border: '1px solid #d1d5db', ph: words, phColor: '#6b7280', extra, style: grow(wide) });
    const sec = (title: string, ...kids: string[]) => k.col({ gap: '12px', alignSelf: 'stretch' }, k.text(title, 18, { fontWeight: 600 }), ...kids);
    const brand = (w: string, bg: string, fg: string) => k.row({ height: '20px', paddingInline: '5px', borderRadius: '3px', backgroundColor: bg, border: '1px solid #e5e7eb', justifyContent: 'center', flexShrink: 0 }, k.text(w, 9, { color: fg, fontWeight: 800, lineHeight: '12px' }));
    const ship = (title: string, sub: string, price: string, on = false) => k.row({ height: '56px', paddingInline: '14px', gap: '12px', alignSelf: 'stretch', border: on ? '1px solid #111827' : '1px solid #d1d5db', borderRadius: '6px', ...(on ? { backgroundColor: '#f9fafb' } : {}) },
      k.row({ width: '18px', height: '18px', borderRadius: '999px', border: on ? '5px solid #111827' : '1px solid #9ca3af', flexShrink: 0 }),
      k.col({ gap: '1px' }, k.text(title, 14), k.text(sub, 12, { color: t.muted })), spacer(k), k.text(price, 14, { fontWeight: 600 }));
    const item = (name: string, variant: string, price: string, qty: string, hue: string) => k.row({ gap: '14px', alignSelf: 'stretch' },
      k.box({ position: 'relative', width: '64px', height: '64px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundImage: hue, flexShrink: 0 },
        k.row({ position: 'absolute', top: '-8px', right: '-8px', width: '22px', height: '22px', borderRadius: '999px', backgroundColor: '#6b7280', justifyContent: 'center' }, k.text(qty, 11, { color: '#ffffff', fontWeight: 600, lineHeight: '14px' }))),
      k.col({ gap: '2px' }, k.text(name, 14, { fontWeight: 500 }), k.text(variant, 12, { color: t.muted })), spacer(k), k.text(price, 14, { fontWeight: 500 }));
    const sum = (a: string, b: string, color = t.text) => k.row({ alignSelf: 'stretch' }, k.text(a, 14, { color: t.muted }), spacer(k), k.text(b, 14, { color, fontWeight: 500 }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '660px', padding: '40px 48px', gap: '22px', flexShrink: 0 },
        k.text('NORTHWIND', 20, { fontWeight: 800, letterSpacing: '0.18em' }),
        k.row({ gap: '8px' }, k.text('Cart', 12, { color: t.primary }), k.icon('chevronRight', 12, t.faint), k.text('Information', 12, { fontWeight: 600 }), k.icon('chevronRight', 12, t.faint), k.text('Shipping', 12, { color: t.muted }), k.icon('chevronRight', 12, t.faint), k.text('Payment', 12, { color: t.muted })),
        sec('Contact',
          k.is('email', ph('Email')),
          k.checkbox('Email me with news and offers', true)),
        sec('Delivery',
          k.is('maybe', fl('Country/Region', 'United Kingdom', [k.icon('chevronDown', 16, t.muted)])),
          k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('field', fl('First name', 'Pratik', [], true)), k.is('field', ph('Last name', [], true))),
          k.is('field', ph('Address', [k.icon('search', 16, t.muted)])),
          k.is('field', ph('Apartment, suite, etc. (optional)')),
          k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('field', ph('City', [], true)), k.is('field', fl('Postcode', 'NW1 6XE', [], true)))),
        sec('Shipping method',
          ship('Standard', '3–5 business days', 'Free', true), ship('Express', '1–2 business days', '$9.00')),
        k.col({ gap: '4px', alignSelf: 'stretch' }, k.text('Payment', 18, { fontWeight: 600 }), k.text('All transactions are secure and encrypted.', 13, { color: t.muted })),
        k.col({ alignSelf: 'stretch', borderRadius: '6px', border: '1px solid #111827', overflow: 'hidden' },
          k.row({ height: '48px', paddingInline: '14px', gap: '8px', alignSelf: 'stretch', backgroundColor: '#f0f5ff', borderBottom: '1px solid #d1d5db' },
            k.text('Credit card', 14, { fontWeight: 500 }), spacer(k), brand('VISA', '#ffffff', '#1a1f71'), brand('MC', '#ffffff', '#eb001b'), brand('AMEX', '#2e77bb', '#ffffff'), k.text('+4', 11, { color: t.muted })),
          k.col({ padding: '14px', gap: '12px', alignSelf: 'stretch', backgroundColor: '#f9fafb' },
            k.is('field', ph('Card number', [k.icon('lock', 16, t.muted)])),
            k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('field', ph('Expiration date (MM / YY)', [], true)), k.is('field', ph('Security code', [k.icon('info', 16, t.muted)], true))),
            k.is('field', fl('Name on card', 'Pratik Singh')))),
        k.is('button', k.primary('Pay now', { h: 56, w: '100%', radius: 6, size: 17, weight: 600 }))),
      k.col({ flexGrow: 1, padding: '48px 40px', gap: '18px', backgroundColor: '#f5f5f5', borderLeft: `1px solid ${t.line}` },
        item('Merino crew sweater', 'Black / M', '$196.00', '2', 'linear-gradient(135deg, #374151, #111827)'),
        item('Canvas tote', 'Natural', '$30.00', '1', 'linear-gradient(135deg, #fef3c7, #d6d3d1)'),
        k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('field', ph('Discount code or gift card', [], true)), k.is('button', k.outline('Apply', { h: 48, radius: 6 }))),
        k.row({ gap: '8px' }, pill(k, 'WELCOME10', { bg: '#e5e7eb', h: 28, px: 10, size: 12, weight: 600, r: 4, lead: I.flag, trail: 'x', ic: '#4b5563' })),
        rule(k),
        sum('Subtotal · 3 items', '$226.00'), sum('Discount', '−$22.60', '#047857'), sum('Shipping', 'Free'), sum('Estimated taxes', '$37.67'),
        rule(k),
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Total', 18, { fontWeight: 600 }), spacer(k), k.text('USD', 12, { color: t.muted }), k.text('$241.07', 24, { fontWeight: 700 })),
        k.row({ gap: '12px', alignSelf: 'stretch', marginTop: '12px' }, hrule(k), k.text('Express checkout', 12, { color: t.muted }), hrule(k)),
        k.row({ gap: '10px', alignSelf: 'stretch' },
          k.is('button', k.row({ height: '48px', flexGrow: 1, flexBasis: '0px', gap: '4px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#000000' }, k.icon(I.apple, 18, '#ffffff'), k.text('Pay', 18, { color: '#ffffff', fontWeight: 600 }))),
          k.is('button', k.row({ height: '48px', flexGrow: 1, flexBasis: '0px', gap: '6px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#ffffff', boxShadow: 'inset 0 0 0 1px #d1d5db' }, k.text('G', 18, { color: '#4285F4', fontWeight: 700 }), k.text('Pay', 18, { color: '#3c4043', fontWeight: 500 })))),
        k.row({ gap: '8px' }, pill(k, 'Free returns', { border: `1px solid ${t.line}`, lead: 'check', fg: t.muted, h: 26 }), pill(k, 'Secure checkout', { border: `1px solid ${t.line}`, lead: 'lock', fg: t.muted, h: 26 }))));
  });
}

// 14. A dark social feed: a small "Follow" button beside a "Sponsored" label,
// a "Shop now" bar under a photo, stories, a comment field with a "Post" link,
// suggestion cards and a floating "New posts" pill.
function socialFeed() {
  return frame('Social feed, mobile dark', 390, 844, themes.dark, (k) => {
    const t = k.t;
    const story = (ini: string, name: string, hue: string, seen = false) => k.col({ gap: '6px', alignItems: 'center', width: '68px', flexShrink: 0 },
      k.row({ width: '66px', height: '66px', borderRadius: '999px', justifyContent: 'center', ...(seen ? { border: `2px solid ${t.line}` } : { backgroundImage: 'linear-gradient(45deg, #f59e0b, #ec4899, #8b5cf6)' }) },
        av(k, ini, hue, '#ffffff', 58, { border: '3px solid #07080B' })),
      k.text(name, 11, { color: t.muted }));
    const suggest = (ini: string, hue: string, name: string, why: string, following: boolean) => k.col({ width: '150px', padding: '14px 12px', gap: '6px', alignItems: 'center', borderRadius: '12px', border: `1px solid ${t.line}`, flexShrink: 0 },
      av(k, ini, hue, '#ffffff', 56), k.text(name, 13, { fontWeight: 600 }), k.text(why, 11, { color: t.muted }),
      following ? k.is('button', pill(k, 'Following', { bg: t.soft, fg: t.text, h: 30, w: '100%', size: 13, weight: 600, r: 8 })) : k.is('button', pill(k, 'Follow', { bg: t.primary, fg: '#ffffff', h: 30, w: '100%', size: 13, weight: 600, r: 8 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '52px', paddingInline: '16px', gap: '6px', alignSelf: 'stretch' }, k.text('loop', 26, { fontWeight: 800, fontStyle: 'italic', letterSpacing: '-0.03em' }), spacer(k), k.is('maybe', iconBtn(k, 'heart', { box: 36, color: t.text, size: 22 })), k.is('maybe', iconBtn(k, 'send', { box: 36, color: t.text, size: 22 }))),
      k.row({ gap: '10px', paddingInline: '12px', paddingBottom: '10px', alignSelf: 'stretch', overflow: 'hidden', borderBottom: `1px solid ${t.line}` },
        k.col({ gap: '6px', alignItems: 'center', width: '68px', flexShrink: 0 },
          k.box({ position: 'relative', width: '66px', height: '66px' }, av(k, 'PS', '#334155', '#ffffff', 62, { margin: '2px' }),
            k.row({ position: 'absolute', right: '0px', bottom: '0px', width: '22px', height: '22px', borderRadius: '999px', backgroundColor: t.primary, border: '2px solid #07080B', justifyContent: 'center' }, k.icon('plus', 12, '#ffffff'))),
          k.text('Your story', 11, { color: t.muted })),
        story('MD', 'maya.d', '#be185d'), story('LP', 'leo', '#15803d'), story('AK', 'alex.k', '#1d4ed8'), story('JR', 'jade', '#b45309', true)),
      k.row({ height: '56px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch' },
        av(k, 'MD', '#be185d', '#ffffff', 34),
        k.col({ gap: '1px' }, k.row({ gap: '4px' }, k.text('maya.designs', 14, { fontWeight: 600 }), k.row({ width: '14px', height: '14px', borderRadius: '999px', backgroundColor: '#3b82f6', justifyContent: 'center' }, k.icon('check', 9, '#ffffff'))), k.text('Sponsored', 11, { color: t.muted })),
        spacer(k),
        k.is('button', pill(k, 'Follow', { bg: t.primary, fg: '#ffffff', h: 28, px: 14, size: 13, weight: 600, r: 8 })),
        k.is('maybe', iconBtn(k, 'more', { box: 28, color: t.text }))),
      k.box({ position: 'relative', height: '280px', alignSelf: 'stretch', backgroundImage: 'linear-gradient(160deg, #0f766e 0%, #155e75 45%, #1e1b4b 100%)', flexShrink: 0 },
        pill(k, '1/4', { bg: 'rgba(0,0,0,0.6)', fg: '#ffffff', h: 24, px: 9, style: { position: 'absolute', right: '12px', top: '12px' } })),
      k.is('button', k.row({ height: '42px', paddingInline: '14px', alignSelf: 'stretch', backgroundColor: '#1447E6' }, k.text('Shop now', 14, { color: '#ffffff', fontWeight: 600 }), spacer(k), k.icon('chevronRight', 16, '#ffffff'))),
      k.row({ height: '44px', paddingInline: '8px', gap: '2px', alignSelf: 'stretch' },
        k.is('maybe', iconBtn(k, I.heartFill, { box: 36, size: 22 })), k.is('maybe', iconBtn(k, I.chat, { box: 36, color: t.text, size: 22 })), k.is('maybe', iconBtn(k, 'send', { box: 36, color: t.text, size: 22 })),
        spacer(k), k.row({ gap: '4px' }, k.dot('#3b82f6'), k.dot(t.faint), k.dot(t.faint), k.dot(t.faint)), spacer(k), k.box({ width: '76px' }), k.is('maybe', iconBtn(k, I.flag, { box: 36, color: t.text, size: 22 }))),
      k.col({ paddingInline: '14px', gap: '4px', alignSelf: 'stretch' },
        k.text('Liked by alex.k and 2,341 others', 13, { fontWeight: 600 }),
        k.text('View all 48 comments', 13, { color: t.muted })),
      k.row({ padding: '8px 14px', gap: '10px', alignSelf: 'stretch' }, av(k, 'PS', '#334155', '#ffffff', 28),
        k.is('field', fieldBox(k, { h: 38, r: 999, ph: 'Add a comment…', bg: 'transparent', border: `1px solid ${t.line}`, extra: [k.text('Post', 13, { color: '#5B8CFF', fontWeight: 600 })], style: { flexGrow: 1 } }))),
      k.row({ paddingInline: '14px', alignSelf: 'stretch', marginTop: '6px' }, k.text('Suggested for you', 14, { fontWeight: 600 }), spacer(k), k.text('See all', 13, { color: '#5B8CFF' })),
      k.row({ gap: '10px', padding: '10px 14px', alignSelf: 'stretch', overflow: 'hidden' },
        suggest('TO', '#0e7490', 'tomas.o', 'Followed by leo', false), suggest('KW', '#7c3aed', 'kim.wong', 'New to Loop', true), suggest('NE', '#0369a1', 'nora', 'Follows you', false)),
      k.is('maybe', k.row({ position: 'absolute', left: '128px', top: '122px', height: '36px', paddingInline: '12px', gap: '6px', borderRadius: '999px', backgroundColor: t.primary, boxShadow: '0 6px 16px rgba(0,0,0,0.4)' },
        k.icon(I.arrowUp, 14, '#ffffff'), av(k, 'LP', '#15803d', '#ffffff', 20), k.text('New posts', 13, { color: '#ffffff', fontWeight: 600 }))));
  });
}

// 15. A music player on a gradient: an "E" explicit badge, "Lossless" and
// "Dolby Atmos" badges, a device chip, pill tabs, round transport controls
// and a glass "Save to library" button.
function musicPlayer() {
  return frame('Now playing, mobile gradient', 390, 844, plum, (k) => {
    const t = k.t;
    const ctl = (ic: string, size = 22) => k.is('maybe', iconBtn(k, ic, { box: 44, r: 999, color: '#ffffff', size }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '16px 24px 28px', gap: '14px', backgroundImage: 'linear-gradient(180deg, #5B2A86 0%, #2A1146 55%, #12081F 100%)' },
      k.row({ alignSelf: 'stretch' },
        k.is('maybe', iconBtn(k, 'chevronDown', { box: 36, r: 999, color: '#ffffff', size: 20 })), spacer(k),
        k.col({ alignItems: 'center', gap: '2px' }, k.text('PLAYING FROM PLAYLIST', 10, { color: t.muted, letterSpacing: '0.08em', fontWeight: 600 }), k.text('Late Night Drive', 13, { fontWeight: 600 })),
        spacer(k), k.is('maybe', iconBtn(k, 'more', { box: 36, r: 999, color: '#ffffff', size: 20 }))),
      k.box({ width: '280px', height: '280px', alignSelf: 'center', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #f472b6 0%, #7c3aed 50%, #1e3a8a 100%)', boxShadow: '0 24px 48px rgba(0,0,0,0.4)', flexShrink: 0 }),
      k.row({ alignSelf: 'stretch', gap: '8px' },
        k.col({ gap: '4px' },
          k.row({ gap: '8px' }, k.text('Midnight City', 22, { fontWeight: 700 }), k.row({ width: '16px', height: '16px', borderRadius: '3px', backgroundColor: 'rgba(255,255,255,0.6)', justifyContent: 'center' }, k.text('E', 10, { color: '#1B0F2E', fontWeight: 800, lineHeight: '12px' }))),
          k.text('M83', 15, { color: t.muted })),
        spacer(k), k.is('maybe', iconBtn(k, I.heartFill, { box: 40, r: 999, size: 22 }))),
      k.row({ gap: '8px' }, pill(k, 'Lossless', { border: '1px solid rgba(255,255,255,0.4)', fg: '#ffffff', h: 22, size: 11, r: 4 }), pill(k, 'Dolby Atmos', { bg: 'rgba(255,255,255,0.9)', fg: '#1B0F2E', h: 22, size: 11, r: 4, weight: 700 })),
      k.col({ gap: '6px', alignSelf: 'stretch' },
        k.box({ height: '4px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'stretch' }, k.box({ width: '55%', height: '4px', borderRadius: '999px', backgroundColor: '#ffffff' })),
        k.row({ alignSelf: 'stretch' }, k.text('2:14', 11, { color: t.muted }), spacer(k), k.text('−1:49', 11, { color: t.muted }))),
      k.row({ alignSelf: 'stretch', justifyContent: 'space-between' },
        ctl(I.shuffle, 20), ctl(I.skipBack, 24),
        k.is('maybe', k.row({ width: '68px', height: '68px', borderRadius: '999px', backgroundColor: '#ffffff', justifyContent: 'center', flexShrink: 0 }, k.icon(I.pause, 28, '#1B0F2E'))),
        ctl(I.skipFwd, 24), ctl(I.repeat, 20)),
      k.row({ alignSelf: 'stretch' },
        k.is('maybe', pill(k, 'AirPods Pro', { lead: I.headphones, fg: '#86EFAC', h: 28, px: 10, size: 12, bg: 'rgba(134,239,172,0.12)' })),
        spacer(k), k.is('maybe', iconBtn(k, 'upload', { box: 32, r: 999, color: '#ffffff', size: 18 }))),
      k.row({ gap: '4px', alignSelf: 'stretch' },
        pill(k, 'Up next', { bg: 'rgba(255,255,255,0.18)', fg: '#ffffff', h: 30, px: 14, size: 13, weight: 600 }),
        pill(k, 'Lyrics', { fg: t.muted, h: 30, px: 14, size: 13 }), pill(k, 'Related', { fg: t.muted, h: 30, px: 14, size: 13 })),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.box({ width: '44px', height: '44px', borderRadius: '6px', backgroundImage: 'linear-gradient(135deg, #22d3ee, #6366f1)', flexShrink: 0 }),
        k.col({ gap: '2px' }, k.text('Nightcall', 14, { fontWeight: 600 }), k.text('Kavinsky', 12, { color: t.muted })), spacer(k), k.text('4:18', 12, { color: t.muted })),
      spacer(k),
      k.is('button', k.row({ height: '48px', gap: '8px', justifyContent: 'center', borderRadius: '999px', alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.24)', backdropFilter: 'blur(20px)' },
        k.icon('plus', 18, '#ffffff'), k.text('Save to library', 15, { color: '#ffffff', fontWeight: 600 }))));
  });
}

// 16. A docs editor: a toolbar of selects, letter toggles (B I U), a font-size
// box with − and +, a tonal Share button, inline smart chips in the page,
// comment cards with a small Resolve button and a reply field, and a snackbar.
function docsEditor() {
  return frame('Docs editor, desktop', 1280, 820, themes.light, (k) => {
    const t = k.t;
    const tb = (ic: string, on = false) => k.is('maybe', iconBtn(k, ic, { box: 28, r: 4, bg: on ? '#d3e3fd' : undefined, color: on ? '#0b57d0' : '#444746' }));
    const sel = (w: string, width: string) => k.is('maybe', k.row({ height: '28px', width, paddingInline: '8px', gap: '4px', borderRadius: '4px', flexShrink: 0 }, k.text(w, 13, { color: '#444746' }), spacer(k), k.icon('chevronDown', 12, '#444746')));
    const letter = (l: string, style: object, on = false) => k.is('maybe', k.row({ width: '28px', height: '28px', borderRadius: '4px', justifyContent: 'center', flexShrink: 0, ...(on ? { backgroundColor: '#d3e3fd' } : {}) }, k.text(l, 15, { color: on ? '#0b57d0' : '#444746', ...style })));
    const sep = () => vrule(k, 20, '#c7c7c7');
    const comment = (ini: string, hue: string, who: string, when: string, words: string, open: boolean) => k.col({ padding: '12px', gap: '10px', borderRadius: '8px', backgroundColor: '#ffffff', alignSelf: 'stretch', boxShadow: open ? '0 1px 3px rgba(60,64,67,0.3), 0 4px 8px rgba(60,64,67,0.15)' : 'none', border: open ? 'none' : '1px solid #e3e3e3' },
      k.row({ gap: '8px', alignSelf: 'stretch' }, av(k, ini, hue, '#ffffff', 28), k.col({ gap: '0px' }, k.text(who, 13, { fontWeight: 600 }), k.text(when, 11, { color: t.muted })), spacer(k),
        open ? k.is('button', k.outline('Resolve', { h: 28, size: 12, radius: 999 })) : k.tag('Assigned to you', '#0b57d0', '#d3e3fd', { h: 20, size: 11 })),
      para(k, words, 13, { color: '#1f1f1f', width: '252px' }),
      open ? k.is('field', fieldBox(k, { h: 32, r: 999, ph: 'Reply or add others with @', size: 12, border: '1px solid #c7c7c7' })) : k.text('2 replies', 12, { color: '#0b57d0', fontWeight: 600 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', backgroundColor: '#f9fbfd' },
      k.row({ height: '64px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch' },
        k.row({ width: '28px', height: '36px', borderRadius: '4px', backgroundColor: '#4285F4', justifyContent: 'center', flexShrink: 0 }, k.icon(I.alignLeft, 16, '#ffffff')),
        k.col({ gap: '2px' },
          k.row({ gap: '8px' }, k.text('Product brief: Q1 launch', 18), k.is('maybe', iconBtn(k, 'star', { box: 24, size: 16, color: '#444746' })), k.icon('check', 14, t.muted), k.text('Saved to Drive', 12, { color: t.muted })),
          k.row({ gap: '14px' }, ...['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Extensions', 'Help'].map((w) => k.text(w, 13, { color: '#1f1f1f' })))),
        spacer(k),
        k.row({}, ...[['AM', '#2563eb'], ['LP', '#16a34a']].map(([i, c], n) => av(k, i, c, '#ffffff', 30, { border: '2px solid #f9fbfd', marginLeft: n ? '-6px' : '0px' }))),
        k.is('maybe', iconBtn(k, I.chat, { box: 40, r: 999, color: '#444746', size: 20 })),
        k.is('button', k.row({ height: '40px', paddingInline: '18px', gap: '8px', borderRadius: '999px', backgroundColor: '#c2e7ff', flexShrink: 0 }, k.icon('lock', 16, '#001d35'), k.text('Share', 14, { color: '#001d35', fontWeight: 600 }))),
        av(k, 'PS', '#7c3aed', '#ffffff', 32)),
      k.row({ height: '40px', margin: '0 12px', paddingInline: '10px', gap: '2px', borderRadius: '999px', backgroundColor: '#edf2fa', alignSelf: 'stretch' },
        tb(I.undo), tb(I.redo), sep(), sel('100%', '66px'), sep(), sel('Normal text', '118px'), sep(), sel('Inter', '96px'), sep(),
        k.is('maybe', iconBtn(k, I.minus, { box: 24, r: 4, color: '#444746', size: 14 })),
        k.is('maybe', k.row({ width: '34px', height: '24px', borderRadius: '4px', border: '1px solid #747775', justifyContent: 'center', flexShrink: 0 }, k.text('11', 13, { color: '#1f1f1f' }))),
        k.is('maybe', iconBtn(k, 'plus', { box: 24, r: 4, color: '#444746', size: 14 })), sep(),
        letter('B', { fontWeight: 800 }, true), letter('I', { fontStyle: 'italic', fontFamily: 'Georgia, serif' }), letter('U', { textDecoration: 'underline' }),
        k.is('maybe', k.col({ width: '28px', height: '28px', justifyContent: 'center', alignItems: 'center', gap: '1px', flexShrink: 0 }, k.text('A', 14, { color: '#444746', lineHeight: '16px' }), k.box({ width: '16px', height: '3px', backgroundColor: '#ea4335' }))),
        sep(), tb(I.link), tb(I.chat), tb(I.image), sep(), tb(I.alignLeft, true), tb(I.alignCenter), tb(I.list),
        spacer(k),
        k.is('maybe', pill(k, 'Editing', { lead: I.pencil, trail: 'chevronDown', h: 28, size: 13, r: 4, fg: '#444746' }))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', padding: '20px 24px', gap: '24px', position: 'relative' },
        spacer(k),
        k.col({ width: '680px', minHeight: '620px', padding: '56px 72px', gap: '14px', backgroundColor: '#ffffff', border: '1px solid #e3e3e3', flexShrink: 0 },
          k.text('Product brief: Q1 launch', 26, { fontWeight: 600 }),
          k.row({ gap: '6px', flexWrap: 'wrap' }, k.text('Owner', 14, { color: t.muted }), pill(k, 'Ana Martins', { bg: '#e8f0fe', fg: '#0b57d0', lead: 'user', h: 22 }),
            k.text('· Launch', 14, { color: t.muted }), pill(k, 'Jan 14, 2027', { bg: '#e8f0fe', fg: '#0b57d0', lead: 'calendar', h: 22 }),
            k.text('· Status', 14, { color: t.muted }), k.is('maybe', pill(k, 'In review', { bg: '#fef7e0', fg: '#8a5a00', trail: 'chevronDown', h: 22, weight: 600 }))),
          para(k, 'We are moving every team onto one planning surface before the new year. This brief covers the goals, the scope we are cutting, and how we will measure the launch.', 15, { color: '#1f1f1f', lineHeight: '24px', width: '536px' }),
          k.text('Goals', 18, { fontWeight: 600, marginTop: '8px' }),
          k.row({ gap: '0px', flexWrap: 'wrap', width: '536px' }, k.text('Cut onboarding time in half, and ', 15, { color: '#1f1f1f' }), k.text('raise week-two retention to 45%', 15, { color: '#1f1f1f', backgroundColor: '#fde293' }), k.text('.', 15, { color: '#1f1f1f' })),
          k.checkbox('Draft pricing page copy', true), k.checkbox('Record the walkthrough video', false), k.checkbox('Line up three launch partners', false)),
        k.col({ width: '300px', gap: '12px', flexShrink: 0 },
          comment('AM', '#2563eb', 'Ana Martins', '10:12 AM Today', 'Is 45% realistic? Last quarter we were at 31%.', true),
          comment('LP', '#16a34a', 'Leo Park', 'Yesterday', 'Can we add the partner list here before Friday?', false)),
        spacer(k),
        k.row({ position: 'absolute', left: '24px', bottom: '24px', height: '48px', paddingInline: '16px', gap: '24px', borderRadius: '4px', backgroundColor: '#1f1f1f', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' },
          k.text('Link copied to clipboard', 14, { color: '#f2f2f2' }))));
  });
}

// 17. A high-contrast admin form: black and yellow, 2px white borders on every
// field, an error state, a password with an eye and a "Generate" button beside
// it, team chips inside a box, a "Strong" badge and a yellow unsaved-changes bar.
function adminForm() {
  return frame('Create user, desktop high contrast', 1200, 1120, contrast, (k) => {
    const t = k.t;
    const yellow = '#FFD400';
    const fl = (label: string, field: string, help = '') => k.col({ gap: '8px', alignSelf: 'stretch' }, k.text(label, 15, { fontWeight: 700 }), field, help);
    const hc = (o: FO) => fieldBox(k, { h: 48, r: 4, border: '2px solid #FFFFFF', bg: '#000000', size: 16, ...o });
    const team = (w: string) => pill(k, w, { bg: '#FFFFFF', fg: '#000000', h: 30, px: 10, size: 14, weight: 700, r: 2, trail: 'x' });
    const roleRow = (name: string, desc: string, current = false) => k.row({ gap: '12px', paddingBlock: '12px', borderBottom: '1px solid #333333', alignSelf: 'stretch' },
      current ? pill(k, name, { bg: yellow, fg: '#000000', h: 26, px: 10, size: 13, weight: 800, r: 2 }) : pill(k, name, { border: '2px solid #FFFFFF', fg: '#FFFFFF', h: 26, px: 10, size: 13, weight: 700, r: 2 }),
      para(k, desc, 14, { color: t.muted, width: '260px' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '32px', gap: '14px', borderBottom: `2px solid ${yellow}`, alignSelf: 'stretch', backgroundColor: '#1A1600' },
        k.icon('info', 20, yellow), k.text('You have unsaved changes.', 15, { fontWeight: 700 }), k.text('Discard', 15, { textDecoration: 'underline' }), spacer(k),
        k.is('button', pill(k, 'Save now', { bg: yellow, fg: '#000000', h: 36, px: 16, size: 14, weight: 700, r: 4 }))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', padding: '32px', gap: '56px' },
        k.col({ width: '640px', gap: '24px', flexShrink: 0 },
          k.row({ gap: '8px' }, k.text('Users', 14, { textDecoration: 'underline' }), k.text('/', 14, { color: t.faint }), k.text('New user', 14)),
          k.text('Create user', 32, { fontWeight: 800 }),
          fl('Full name *', k.is('field', hc({ value: 'Jordan Lee' }))),
          fl('Work email *', k.is('email', hc({ value: 'jordan@acme', border: '3px solid #FF6B6B', caret: '#FFFFFF' })),
            k.row({ gap: '8px' }, k.icon('info', 16, '#FF6B6B'), k.text('Enter an email address like name@company.com', 14, { color: '#FF6B6B', fontWeight: 700 }))),
          fl('Username', k.is('field', hc({ value: 'jlee', extra: [k.icon('check', 18, '#4ADE80')] })), k.text('Lowercase letters and numbers only.', 14, { color: t.muted })),
          fl('Role', k.is('maybe', hc({ value: 'Editor', trail: 'chevronDown' }))),
          fl('Temporary password',
            k.row({ gap: '10px', alignSelf: 'stretch' },
              k.is('password', hc({ value: '••••••••••••', style: { flexGrow: 1 }, extra: [k.is('eye', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '4px', flexShrink: 0 }, k.icon('eye', 20, '#FFFFFF')))] })),
              k.is('button', pill(k, 'Generate', { border: '2px solid #FFFFFF', fg: '#FFFFFF', h: 48, px: 16, size: 15, weight: 700, r: 4, lead: I.zap }))),
            k.row({ gap: '10px' }, k.row({ gap: '4px' }, ...[1, 1, 1, 0].map((on) => k.box({ width: '40px', height: '6px', backgroundColor: on ? '#4ADE80' : '#333333' }))),
              pill(k, 'Strong', { bg: '#4ADE80', fg: '#000000', h: 22, size: 12, weight: 800, r: 2 }))),
          fl('Teams', k.is('maybe', k.row({ minHeight: '48px', padding: '7px 8px', gap: '6px', flexWrap: 'wrap', borderRadius: '4px', border: '2px solid #FFFFFF', alignSelf: 'stretch' },
            team('Design'), team('Platform'), k.text('Add team…', 15, { color: t.faint, paddingLeft: '4px' })))),
          k.col({ gap: '10px', alignSelf: 'stretch' }, k.text('Permissions', 15, { fontWeight: 700 }),
            k.row({ gap: '24px', flexWrap: 'wrap' }, k.checkbox('View projects', true), k.checkbox('Edit projects', true), k.checkbox('Manage billing', false), k.checkbox('Invite people', false))),
          k.row({ gap: '12px', paddingTop: '8px' },
            k.is('button', pill(k, 'Create user', { bg: yellow, fg: '#000000', h: 48, px: 24, size: 16, weight: 800, r: 4 })),
            k.is('button', pill(k, 'Create and add another', { border: '2px solid #FFFFFF', fg: '#FFFFFF', h: 48, px: 20, size: 16, weight: 700, r: 4 })),
            k.is('button', k.ghost('Cancel', { h: 48, size: 16 })))),
        k.col({ flexGrow: 1, gap: '20px', paddingTop: '88px' },
          k.col({ padding: '20px', gap: '6px', border: '2px solid #FFFFFF', borderRadius: '4px', alignSelf: 'stretch' },
            k.row({ gap: '8px' }, k.icon(I.shield, 18, yellow), k.text('Roles', 16, { fontWeight: 800 })),
            roleRow('Admin', 'Everything, including billing and deleting the workspace.'),
            roleRow('Editor', 'Create and edit projects. Cannot manage billing.', true),
            roleRow('Viewer', 'Read and comment only.')),
          k.col({ padding: '20px', gap: '12px', backgroundColor: '#1A1A1A', borderRadius: '4px', alignSelf: 'stretch' },
            k.text('Keyboard', 16, { fontWeight: 800 }),
            k.row({ gap: '8px' }, kbd(k, '⌘', { bg: '#000000', fg: '#FFFFFF', line: '#FFFFFF' }), kbd(k, 'S', { bg: '#000000', fg: '#FFFFFF', line: '#FFFFFF' }), k.text('Save', 14, { color: t.muted })),
            k.row({ gap: '8px' }, kbd(k, 'Esc', { bg: '#000000', fg: '#FFFFFF', line: '#FFFFFF' }), k.text('Cancel', 14, { color: t.muted }))))));
  });
}

// 18. A Spanish sign-in: email with a mail icon, password with an eye and a
// focus ring, a link in the label row, a language select, two social buttons.
function loginEs() {
  return frame('Iniciar sesión, mobile', 390, 844, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px 24px 28px', gap: '18px' },
      k.row({ alignSelf: 'stretch' }, k.row({ gap: '8px' }, k.box({ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#0f172a' }), k.text('Kiosko', 17, { fontWeight: 700 })), spacer(k),
        k.is('maybe', pill(k, 'ES', { border: `1px solid ${t.line}`, h: 30, px: 10, size: 13, lead: 'globe', trail: 'chevronDown', ic: t.muted, r: 8 }))),
      k.box({ height: '20px' }),
      k.text('Iniciar sesión', 28, { fontWeight: 700 }),
      k.text('Bienvenido de nuevo. Te echamos de menos.', 15, { color: t.muted }),
      k.labelled('Correo electrónico', k.is('email', k.input({ placeholder: 'tu@ejemplo.com', h: 48, radius: 10, lead: 'mail' }))),
      k.col({ gap: '6px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.label('Contraseña'), spacer(k), k.text('¿Olvidaste tu contraseña?', 13, { color: t.primary, fontWeight: 500 })),
        k.is('password', k.input({ value: '••••••••', h: 48, radius: 10, trail: 'eye', trailBox: true, ring: `0 0 0 2px ${t.primary}` }))),
      k.checkbox('Recordarme', true),
      k.is('button', k.primary('Iniciar sesión', { h: 48, radius: 10, w: '100%', size: 16, weight: 600 })),
      k.row({ gap: '12px', alignSelf: 'stretch' }, hrule(k), k.text('o', 13, { color: t.muted }), hrule(k)),
      k.is('button', k.row({ height: '48px', gap: '10px', justifyContent: 'center', borderRadius: '10px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('G', 18, { color: '#4285F4', fontWeight: 700 }), k.text('Continuar con Google', 15, { fontWeight: 500 }))),
      k.is('button', k.row({ height: '48px', gap: '10px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#000000', alignSelf: 'stretch' },
        k.icon(I.apple, 18, '#ffffff'), k.text('Continuar con Apple', 15, { color: '#ffffff', fontWeight: 500 }))),
      spacer(k),
      k.row({ gap: '4px', alignSelf: 'center' }, k.text('¿No tienes cuenta?', 14, { color: t.muted }), k.text('Regístrate', 14, { color: t.primary, fontWeight: 600 })),
      para(k, 'Al continuar aceptas los Términos y la Política de privacidad.', 12, { textAlign: 'center', width: '342px' }));
  });
}

// 19. A German sign-up, split screen: social buttons that grow to share a row,
// two fields side by side, password rules as tinted chips, trust tags on the
// photo side, and a primary button with an arrow.
function signupDe() {
  return frame('Konto erstellen, desktop warm', 1280, 820, themes.warm, (k) => {
    const t = k.t;
    const sans = 'Inter, Arial, sans-serif';
    const rulePill = (w: string, ok: boolean) => pill(k, w, { bg: ok ? '#dcfce7' : t.soft, fg: ok ? '#166534' : t.muted, lead: ok ? 'check' : 'x', h: 24, size: 12, font: sans });
    const trust = (w: string) => pill(k, w, { border: '1px solid rgba(255,255,255,0.5)', fg: '#ffffff', lead: I.shield, h: 28, px: 10, size: 12, font: sans });
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '560px', padding: '48px', gap: '20px', backgroundImage: 'linear-gradient(160deg, #c2410c 0%, #7c2d12 100%)', flexShrink: 0 },
        k.text('Werkbank', 22, { color: '#ffffff', fontWeight: 700 }),
        spacer(k),
        k.col({ padding: '24px', gap: '14px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)' },
          k.row({ gap: '2px' }, ...[0, 1, 2, 3, 4].map(() => k.icon(I.starFill, 16))),
          para(k, '„Seit wir Werkbank nutzen, sind unsere Übergaben an die Entwicklung doppelt so schnell.“', 19, { color: '#ffffff', lineHeight: '28px', width: '420px' }),
          k.row({ gap: '12px' }, av(k, 'LM', '#fed7aa', '#7c2d12', 40), k.col({ gap: '1px' }, k.text('Lena Maier', 14, { color: '#ffffff', fontWeight: 600, fontFamily: sans }), k.text('Gründerin, Studio Nord', 13, { color: 'rgba(255,255,255,0.75)', fontFamily: sans })))),
        k.row({ gap: '8px', flexWrap: 'wrap' }, trust('DSGVO-konform'), trust('SSL-verschlüsselt'), trust('Server in der EU'))),
      k.col({ flexGrow: 1, padding: '56px 96px', gap: '18px' },
        k.text('Konto erstellen', 30, { fontWeight: 700 }),
        k.text('14 Tage kostenlos. Keine Kreditkarte nötig.', 15, { color: t.muted, fontFamily: sans }),
        k.row({ gap: '12px', alignSelf: 'stretch' },
          k.is('button', pill(k, 'Google', { border: `1px solid ${t.line}`, bg: '#ffffff', h: 44, size: 14, lead: 'globe', r: 10, font: sans, style: { flexGrow: 1, flexBasis: '0px' } })),
          k.is('button', pill(k, 'Apple', { border: `1px solid ${t.line}`, bg: '#ffffff', h: 44, size: 14, lead: I.apple, r: 10, font: sans, style: { flexGrow: 1, flexBasis: '0px' } }))),
        k.row({ gap: '12px', alignSelf: 'stretch' }, hrule(k), k.text('oder', 13, { color: t.muted, fontFamily: sans }), hrule(k)),
        k.row({ gap: '12px', alignSelf: 'stretch' },
          k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.label('Vorname'), k.is('field', k.input({ value: 'Lena', h: 44, radius: 10 }))),
          k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.label('Nachname'), k.is('field', k.input({ placeholder: 'Muster', h: 44, radius: 10 })))),
        k.labelled('E-Mail-Adresse', k.is('email', k.input({ placeholder: 'name@firma.de', h: 44, radius: 10 }))),
        k.labelled('Passwort', k.is('password', k.input({ value: '••••••••••', h: 44, radius: 10, trail: 'eyeOff' })),
          k.row({ gap: '6px', marginTop: '2px' }, rulePill('8+ Zeichen', true), rulePill('Eine Zahl', true), rulePill('Ein Sonderzeichen', false))),
        k.checkbox('Ich akzeptiere die AGB und die Datenschutzerklärung', false),
        k.is('button', k.primary('Konto erstellen', { h: 48, w: '100%', trail: 'arrowRight', radius: 10, size: 15 })),
        k.row({ gap: '4px', alignSelf: 'center' }, k.text('Bereits registriert?', 14, { color: t.muted, fontFamily: sans }), k.text('Anmelden', 14, { color: t.primary, fontWeight: 600, fontFamily: sans }))));
  });
}

// 20. A team chat: a selected channel row with a fill, an unread count, date and
// "New" dividers, reaction chips, a bot message with real Approve / Reject
// buttons, a search box in the top bar and a composer.
function teamChat() {
  return frame('Team chat, desktop dark', 1280, 820, slack, (k) => {
    const t = k.t;
    const side = '#3F0E40';
    const chan = (w: string, o: { sel?: boolean, unread?: string, bold?: boolean } = {}) => k.row({ height: '28px', paddingInline: '12px', gap: '8px', borderRadius: '6px', alignSelf: 'stretch', ...(o.sel ? { backgroundColor: '#1164A3' } : {}) },
      k.icon(I.hash, 14, o.sel || o.bold ? '#ffffff' : '#C9B9CA'), k.text(w, 14, { color: o.sel || o.bold ? '#ffffff' : '#C9B9CA', fontWeight: o.sel || o.bold ? 700 : 400 }), spacer(k),
      o.unread ? pill(k, o.unread, { bg: '#CD2553', fg: '#ffffff', h: 18, px: 6, size: 11, weight: 700 }) : '');
    const dm = (ini: string, hue: string, w: string, online: boolean) => k.row({ height: '28px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch' },
      k.box({ position: 'relative', width: '20px', height: '20px', flexShrink: 0 }, k.row({ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: hue, justifyContent: 'center' }, k.text(ini, 9, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' })),
        k.box({ position: 'absolute', right: '-3px', bottom: '-3px', width: '9px', height: '9px', borderRadius: '999px', border: `2px solid ${side}`, backgroundColor: online ? '#2BAC76' : side, boxShadow: online ? 'none' : 'inset 0 0 0 1.5px #C9B9CA' })),
      k.text(w, 14, { color: '#C9B9CA' }));
    const react = (ic: string, n: string, mine = false) => pill(k, n, { lead: ic, h: 24, px: 8, size: 12, fg: mine ? '#ffffff' : t.muted, bg: mine ? 'rgba(29,155,209,0.2)' : t.soft, border: mine ? '1px solid #1D9BD1' : `1px solid ${t.soft}`, ic: mine ? '#7CC9EA' : t.muted });
    const msg = (ini: string, hue: string, who: string, when: string, words: string, ...more: string[]) => k.row({ gap: '10px', padding: '8px 20px', alignSelf: 'stretch', alignItems: 'flex-start' },
      k.row({ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: hue, justifyContent: 'center', flexShrink: 0 }, k.text(ini, 13, { color: '#ffffff', fontWeight: 700 })),
      k.col({ gap: '4px' }, k.row({ gap: '8px' }, k.text(who, 15, { color: '#ffffff', fontWeight: 700 }), k.text(when, 12, { color: t.faint })), para(k, words, 15, { color: t.text, width: '760px' }), ...more));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '40px', paddingInline: '16px', gap: '12px', backgroundColor: '#350D36', alignSelf: 'stretch', justifyContent: 'center' },
        k.is('search', fieldBox(k, { w: '600px', h: 26, r: 6, bg: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', ph: 'Search Acme Design', phColor: '#D8C9D9', size: 13, lead: 'search' }))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.col({ width: '260px', padding: '12px 8px', gap: '2px', backgroundColor: side, flexShrink: 0 },
          k.row({ height: '40px', paddingInline: '12px', alignSelf: 'stretch' },
            k.is('maybe', k.row({ gap: '4px' }, k.text('Acme Design', 17, { color: '#ffffff', fontWeight: 800 }), k.icon('chevronDown', 14, '#ffffff'))), spacer(k),
            k.is('maybe', iconBtn(k, I.pencil, { box: 32, r: 999, bg: '#ffffff', color: side, size: 15 }))),
          nav(k, I.chat, 'Threads', { fg: '#C9B9CA', h: 28 }), nav(k, 'bell', 'Mentions', { fg: '#C9B9CA', h: 28 }), nav(k, 'send', 'Drafts', { fg: '#C9B9CA', h: 28, count: '2' }),
          k.text('Channels', 13, { color: '#C9B9CA', fontWeight: 600, margin: '14px 12px 4px' }),
          chan('general'), chan('design', { sel: true }), chan('random', { unread: '4', bold: true }), chan('launch-week'), chan('help-figma'),
          k.is('maybe', k.row({ height: '28px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch' }, k.icon('plus', 14, '#C9B9CA'), k.text('Add channels', 14, { color: '#C9B9CA' }))),
          k.text('Direct messages', 13, { color: '#C9B9CA', fontWeight: 600, margin: '14px 12px 4px' }),
          dm('AM', '#2563eb', 'Ana Martins', true), dm('LP', '#16a34a', 'Leo Park', false), dm('KW', '#7c3aed', 'Kim Wong', true)),
        k.col({ flexGrow: 1, alignSelf: 'stretch' },
          k.row({ height: '52px', paddingInline: '20px', gap: '10px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.text('# design', 17, { color: '#ffffff', fontWeight: 800 }), k.icon('star', 14, t.faint), spacer(k),
            k.row({}, ...[['AM', '#2563eb'], ['LP', '#16a34a'], ['KW', '#7c3aed']].map(([i, c], n) => k.row({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: c, border: `2px solid ${t.bg}`, marginLeft: n ? '-6px' : '0px', justifyContent: 'center' }, k.text(i, 9, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' }))),
              k.text('24', 13, { color: t.muted, marginLeft: '6px' })),
            k.is('button', pill(k, 'Huddle', { border: `1px solid ${t.line}`, lead: I.headphones, h: 28, px: 10, r: 6, size: 13, fg: t.text }))),
          k.col({ flexGrow: 1, alignSelf: 'stretch', paddingBlock: '8px' },
            k.row({ gap: '0px', paddingInline: '20px', alignSelf: 'stretch' }, hrule(k), pill(k, 'Yesterday', { border: `1px solid ${t.line}`, h: 26, px: 12, size: 12, fg: t.text, weight: 700 }), hrule(k)),
            msg('AM', '#2563eb', 'Ana Martins', '4:12 PM', 'Pushed the new onboarding flow to the Paper file. Stepper is on frame 3, would love eyes on the copy.',
              k.row({ gap: '6px' }, react(I.smile, '3', true), react('heart', '2'), k.is('maybe', iconBtn(k, I.smile, { box: 24, r: 999, bg: t.soft, size: 14 }))),
              k.row({ gap: '8px' }, av(k, 'LP', '#16a34a', '#ffffff', 20), k.text('3 replies', 13, { color: '#1D9BD1', fontWeight: 700 }), k.text('Last reply 2 hours ago', 12, { color: t.faint }))),
            k.row({ gap: '0px', paddingInline: '20px', alignSelf: 'stretch' }, hrule(k, '#CD2553'), pill(k, 'New', { bg: '#CD2553', fg: '#ffffff', h: 18, px: 6, size: 11, weight: 700, r: 4 })),
            msg('LP', '#16a34a', 'Leo Park', '9:41 AM', 'Here is the export from this morning.',
              k.row({ gap: '12px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, width: '320px' },
                k.row({ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: '#E8912D', justifyContent: 'center', flexShrink: 0 }, k.icon(I.file, 18, '#ffffff')),
                k.col({ gap: '1px' }, k.text('onboarding-v3.pdf', 14, { color: '#ffffff', fontWeight: 600 }), k.text('PDF · 2.4 MB', 12, { color: t.faint })))),
            msg('CI', '#4A154B', 'Deploy Bot', '9:52 AM', 'web@4f2a91c passed checks. Deploy to production?',
              k.row({ gap: '8px', marginTop: '2px' },
                k.is('button', pill(k, 'Approve', { bg: '#007A5A', fg: '#ffffff', h: 30, px: 12, size: 13, weight: 700, r: 4 })),
                k.is('button', pill(k, 'Reject', { border: `1px solid ${t.faint}`, fg: t.text, h: 30, px: 12, size: 13, weight: 700, r: 4 })),
                k.text('Requested by Kim', 12, { color: t.faint })))),
          k.col({ padding: '0 20px 20px', alignSelf: 'stretch' },
            k.is('field', k.row({ height: '46px', paddingInline: '8px', gap: '8px', borderRadius: '8px', border: '1px solid #565856', backgroundColor: t.field, alignSelf: 'stretch' },
              k.is('maybe', iconBtn(k, 'plus', { box: 28, r: 999, bg: t.soft, size: 14 })), k.text('Message #design', 15, { color: t.faint }), spacer(k),
              k.is('maybe', iconBtn(k, I.smile, { box: 28, size: 16 })),
              k.is('maybe', iconBtn(k, 'send', { box: 30, r: 4, bg: '#007A5A', color: '#ffffff', size: 15 }))))))));
  });
}

// 21. A group chat with bubbles: sender names above them, a short blue
// outgoing bubble shaped like a pill button, a time pill, a reaction badge,
// a link card, smart replies and a composer.
function messenger() {
  return frame('Group chat, mobile', 390, 844, themes.light, (k) => {
    const t = k.t;
    const blue = '#0A84FF';
    const name = (w: string) => k.text(w, 11, { color: t.muted, paddingLeft: '48px', marginTop: '6px' });
    const inBubble = (words: string, face = '', hue = '#e5e7eb', extra: object = {}) => k.row({ gap: '8px', alignSelf: 'stretch', alignItems: 'flex-end' },
      face ? av(k, face, hue, '#ffffff', 28) : k.box({ width: '28px', flexShrink: 0 }),
      k.row({ minHeight: '36px', padding: '8px 14px', borderRadius: '18px', backgroundColor: '#E9E9EB', ...extra }, k.text(words, 15, { whiteSpace: 'normal', maxWidth: '230px' })));
    const outBubble = (words: string) => k.row({ alignSelf: 'flex-end', minHeight: '36px', padding: '8px 14px', borderRadius: '18px', backgroundColor: blue }, k.text(words, 15, { color: '#ffffff' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '12px', gap: '10px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 32, color: blue, size: 20 })),
        k.row({}, av(k, 'AM', '#2563eb', '#ffffff', 32, { border: '2px solid #ffffff' }), av(k, 'LP', '#16a34a', '#ffffff', 32, { border: '2px solid #ffffff', marginLeft: '-12px' })),
        k.col({ gap: '0px' }, k.text('Weekend trip', 16, { fontWeight: 600 }), k.text('Ana, Leo, Kim and you', 12, { color: t.muted })), spacer(k),
        k.is('maybe', iconBtn(k, I.phone, { box: 32, color: blue, size: 18 })), k.is('maybe', iconBtn(k, I.video, { box: 32, color: blue, size: 20 }))),
      k.col({ flexGrow: 1, padding: '10px 12px', gap: '4px', alignSelf: 'stretch' },
        pill(k, 'Sat 10:24', { bg: t.soft, fg: t.muted, h: 22, size: 11, style: { alignSelf: 'center', marginBottom: '6px' } }),
        name('Ana'), inBubble("Who's driving on Saturday?", 'AM', '#2563eb'),
        name('Leo'), inBubble('I can drive!'), inBubble('Leaving at 9 sharp', 'LP', '#16a34a'),
        k.box({ height: '6px' }),
        outBubble('On my way'), outBubble('Saving seats for you two'),
        k.text('Seen', 11, { color: t.muted, alignSelf: 'flex-end', paddingRight: '4px' }),
        name('Kim'),
        k.box({ position: 'relative', alignSelf: 'stretch', display: 'flex', flexDirection: 'column', paddingBottom: '10px' },
          inBubble('Found the cabin', '', '', {}),
          k.row({ position: 'absolute', left: '150px', bottom: '0px', height: '20px', paddingInline: '6px', gap: '3px', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }, k.icon(I.heartFill, 11), k.text('2', 11, { color: t.text, fontWeight: 600, lineHeight: '14px' }))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, av(k, 'KW', '#7c3aed', '#ffffff', 28),
          k.col({ width: '240px', borderRadius: '16px', overflow: 'hidden', backgroundColor: '#E9E9EB' },
            k.box({ height: '96px', alignSelf: 'stretch', backgroundImage: 'linear-gradient(135deg, #065f46, #0ea5e9)' }),
            k.col({ padding: '8px 12px', gap: '1px' }, k.text('Cabin by the lake', 14, { fontWeight: 600 }), k.text('airbnb.com', 12, { color: t.muted })))),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingLeft: '36px' },
          k.row({ height: '36px', paddingInline: '14px', gap: '4px', borderRadius: '18px', backgroundColor: '#E9E9EB' }, k.dot('#9ca3af'), k.dot('#9ca3af'), k.dot('#d1d5db'))),
        spacer(k),
        k.row({ gap: '8px', alignSelf: 'flex-end' }, ...['Sounds good', "I'll be there", 'Haha'].map((w) => k.is('maybe', pill(k, w, { border: `1px solid ${blue}`, fg: blue, h: 32, px: 12, size: 14, weight: 500 }))))),
      k.row({ padding: '8px 10px 28px', gap: '8px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.is('maybe', iconBtn(k, 'plus', { box: 36, r: 999, bg: t.soft, color: t.muted, size: 18 })),
        k.is('field', fieldBox(k, { h: 36, r: 999, ph: 'Message', bg: '#ffffff', border: '1px solid #d1d5db', extra: [k.icon(I.smile, 18, t.muted)], style: { flexGrow: 1 } })),
        k.is('maybe', iconBtn(k, I.arrowUp, { box: 36, r: 999, bg: blue, color: '#ffffff', size: 18 }))));
  });
}

// 22. Billing with every kind of notice: a trial banner with a button, tinted
// alerts with and without buttons, a "Current" badge, status pills in a table,
// a toast stack (no action, text action, button action) and two tooltips.
// Many layers carry Paper names.
function billingAlerts() {
  return frame('Billing with alerts and toasts, desktop', 1200, 820, themes.light, (k) => {
    const t = k.t;
    const invoice = (id: string, date: string, amount: string, st: string) => k.name('Row', k.row({ height: '50px', paddingInline: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text(id, 13, { fontFamily: MONO, width: '140px' }), k.text(date, 14, { color: t.muted, width: '160px' }), k.text(amount, 14, { fontWeight: 500, width: '120px' }),
      k.name('Status', st === 'Paid' ? k.tag('Paid', '#047857', '#d1fae5') : st === 'Due' ? k.tag('Due Dec 12', '#b45309', '#fef3c7') : k.tag('Refunded', '#4b5563', '#f3f4f6')),
      spacer(k), k.row({ gap: '6px' }, k.icon(I.download, 14, t.primary), k.text('PDF', 13, { color: t.primary, fontWeight: 500 }))));
    const alert = (bg: string, line: string, accent: string, title: string, body: string, end: string) => k.name('Alert', k.row({ padding: '14px 16px', gap: '12px', borderRadius: '10px', backgroundColor: bg, border: `1px solid ${line}`, borderLeft: `4px solid ${accent}`, alignSelf: 'stretch' },
      k.icon('info', 18, accent), k.col({ gap: '2px' }, k.text(title, 14, { fontWeight: 600 }), k.text(body, 13, { color: t.muted })), spacer(k), end));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.name('Banner', k.row({ height: '48px', paddingInline: '40px', gap: '12px', backgroundColor: '#4c1d95', alignSelf: 'stretch' },
        k.icon(I.zap, 16, '#ddd6fe'), k.text('Your trial ends in 3 days. Add a card to keep your projects.', 14, { color: '#ffffff' }), spacer(k),
        k.name('Button', k.is('button', pill(k, 'Upgrade', { bg: '#ffffff', fg: '#4c1d95', h: 30, px: 12, size: 13, weight: 600, r: 6 }))),
        k.is('maybe', iconBtn(k, 'x', { box: 28, color: '#ddd6fe' })))),
      k.col({ flexGrow: 1, padding: '28px 40px', gap: '16px', alignSelf: 'stretch' },
        k.col({ gap: '4px' }, k.text('Billing', 24, { fontWeight: 700 }), k.text('Plans, payment methods and invoices for Acme.', 14, { color: t.muted })),
        alert('#fffbeb', '#fde68a', '#d97706', 'Your card expires soon', 'Visa ending 4242 expires 01/27.', k.text('Update card', 13, { color: '#b45309', fontWeight: 600, textDecoration: 'underline' })),
        alert('#fef2f2', '#fecaca', '#dc2626', 'Last payment failed', "We couldn't charge $48.00 on Dec 1.", k.name('Button', k.is('button', k.outline('Retry payment', { h: 32, size: 13 })))),
        k.name('Frame', k.row({ padding: '12px 16px', gap: '10px', borderRadius: '10px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.icon('mail', 16, t.muted), k.text('Invoices are emailed to billing@acme.com', 13, { color: t.muted }), k.text('Change', 13, { color: t.primary, fontWeight: 500 }))),
        k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'stretch' },
          k.name('Card', k.col({ flexGrow: 1, flexBasis: '0px', padding: '20px', gap: '10px', borderRadius: '12px', border: `1px solid ${t.line}` },
            k.row({ gap: '10px' }, k.text('Team plan', 18, { fontWeight: 600 }), k.name('Badge', pill(k, 'Current', { bg: '#111827', fg: '#ffffff', h: 24, size: 12, weight: 600 }))),
            k.text('$48 / month · 6 of 10 seats', 14, { color: t.muted }),
            k.row({ gap: '16px' }, k.name('Button', k.is('button', k.outline('Change plan', { h: 36, size: 13 }))), k.text('Cancel subscription', 13, { color: '#dc2626', fontWeight: 500 })))),
          k.name('Card', k.col({ flexGrow: 1, flexBasis: '0px', padding: '20px', gap: '10px', borderRadius: '12px', border: `1px solid ${t.line}` },
            k.text('Payment method', 14, { color: t.muted, fontWeight: 500 }),
            k.row({ gap: '12px', alignSelf: 'stretch' },
              k.name('Rectangle', k.row({ width: '44px', height: '30px', borderRadius: '4px', backgroundColor: '#1a1f71', justifyContent: 'center', flexShrink: 0 }, k.text('VISA', 10, { color: '#ffffff', fontWeight: 800, lineHeight: '12px' }))),
              k.col({ gap: '1px' }, k.text('Visa ending 4242', 14, { fontWeight: 500 }), k.text('Expires 01/27', 12, { color: t.muted })), spacer(k),
              k.name('Tag', k.tag('Default', '#374151', '#f3f4f6', { radius: 4 })),
              k.name('Button', k.is('button', k.ghost('Edit', { h: 32, size: 13 }))))))),
        k.name('Table', k.col({ alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, overflow: 'hidden' },
          k.row({ height: '38px', paddingInline: '16px', gap: '12px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.text('Invoice', 12, { color: t.muted, fontWeight: 600, width: '140px' }), k.text('Date', 12, { color: t.muted, fontWeight: 600, width: '160px' }), k.text('Amount', 12, { color: t.muted, fontWeight: 600, width: '120px' }), k.text('Status', 12, { color: t.muted, fontWeight: 600 })),
          invoice('INV-2041', 'Dec 1, 2026', '$48.00', 'Due'), invoice('INV-1987', 'Nov 1, 2026', '$48.00', 'Paid'), invoice('INV-1932', 'Oct 1, 2026', '$48.00', 'Paid'), invoice('INV-1880', 'Sep 1, 2026', '$12.00', 'Refunded')))),
      k.name('Tooltip', k.col({ position: 'absolute', left: '40px', top: '562px', alignItems: 'center' },
        k.row({ height: '28px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('Copy invoice ID', 12, { color: '#ffffff' })),
        k.box({ width: '8px', height: '8px', backgroundColor: '#111827', transform: 'rotate(45deg)', marginTop: '-4px' }))),
      k.is('maybe', k.name('Tooltip', k.row({ position: 'absolute', left: '1086px', top: '570px', height: '24px', paddingInline: '8px', borderRadius: '4px', backgroundColor: '#111827' }, k.text('Download', 11, { color: '#ffffff', fontWeight: 500 })))),
      k.col({ position: 'absolute', right: '24px', bottom: '24px', width: '340px', gap: '10px' },
        k.name('Toast', k.row({ padding: '12px 14px', gap: '12px', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', alignSelf: 'stretch' },
          k.row({ width: '22px', height: '22px', borderRadius: '999px', backgroundColor: '#16a34a', justifyContent: 'center', flexShrink: 0 }, k.icon('check', 12, '#ffffff')),
          k.col({ gap: '1px' }, k.text('Invoice sent', 14, { fontWeight: 600 }), k.text('INV-2041 was emailed to Ana.', 12, { color: t.muted })), spacer(k),
          k.is('maybe', iconBtn(k, 'x', { box: 24, size: 14 })))),
        k.name('Toast', k.row({ height: '46px', paddingInline: '16px', gap: '16px', borderRadius: '10px', backgroundColor: '#111827', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', alignSelf: 'stretch' },
          k.text('Card removed', 14, { color: '#ffffff' }), spacer(k), k.is('maybe', k.text('Undo', 14, { color: '#93c5fd', fontWeight: 600 })))),
        k.name('Toast', k.row({ padding: '10px 10px 10px 14px', gap: '12px', borderRadius: '10px', backgroundColor: '#ffffff', border: '1px solid #fecaca', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', alignSelf: 'stretch' },
          k.icon('info', 18, '#dc2626'), k.text("Couldn't reach Stripe", 14, { fontWeight: 500 }), spacer(k),
          k.name('Button', k.is('button', k.outline('Retry', { h: 30, size: 13, radius: 6 })))))));
  });
}

// 23. Pricing: a billing segmented with a "Save 20%" tag, a gradient "Most
// popular" badge over a gradient button, outline and dark buttons, feature
// tags and accordion rows.
function pricing() {
  return frame('Pricing page, desktop', 1440, 1000, themes.light, (k) => {
    const t = k.t;
    const feature = (w: string, badge = '') => k.row({ gap: '10px', alignSelf: 'stretch' }, k.icon('check', 16, '#16a34a'), k.text(w, 14, { color: t.text }), badge);
    const plan = (o: { name: string, price: string, per: string, desc: string, cta: string, features: string[], hot?: boolean }) => k.col({ width: '368px', padding: '28px', gap: '18px', borderRadius: '16px', backgroundColor: '#ffffff', position: 'relative', flexShrink: 0,
      ...(o.hot ? { boxShadow: '0 0 0 2px #7c3aed, 0 24px 48px rgba(124,58,237,0.15)' } : { border: `1px solid ${t.line}` }) },
      o.hot ? pill(k, 'Most popular', { bg: 'linear-gradient(90deg, #7c3aed, #db2777)', fg: '#ffffff', h: 28, px: 12, size: 12, weight: 700, lead: I.zap, style: { position: 'absolute', top: '-14px', left: '124px' } }) : '',
      k.text(o.name, 18, { fontWeight: 600 }),
      k.row({ gap: '4px', alignItems: 'flex-end' }, k.text(o.price, 44, { fontWeight: 700, letterSpacing: '-0.02em', lineHeight: '48px' }), k.text(o.per, 14, { color: t.muted, paddingBottom: '8px' })),
      para(k, o.desc, 14, { width: '312px' }),
      o.cta,
      rule(k),
      ...o.features);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', backgroundImage: 'radial-gradient(ellipse at top, #f5f3ff 0%, #ffffff 60%)' },
      k.row({ height: '72px', paddingInline: '48px', gap: '28px', alignSelf: 'stretch' },
        k.row({ gap: '8px' }, k.box({ width: '24px', height: '24px', borderRadius: '999px', backgroundImage: 'linear-gradient(135deg, #7c3aed, #db2777)' }), k.text('Relay', 18, { fontWeight: 700 })),
        k.text('Product', 14, { color: t.muted }), k.text('Customers', 14, { color: t.muted }), k.text('Pricing', 14, { fontWeight: 600 }), k.text('Docs', 14, { color: t.muted }),
        k.row({ gap: '6px' }, k.text('Changelog', 14, { color: t.muted }), k.tag('New', '#6d28d9', '#ede9fe', { h: 18, size: 10 })),
        spacer(k),
        k.is('button', k.ghost('Log in', { h: 36 })),
        k.is('button', k.primary('Sign up', { h: 36, radius: 999 }))),
      k.col({ alignItems: 'center', gap: '14px', paddingTop: '40px', alignSelf: 'stretch' },
        k.text('Pricing that grows with you', 44, { fontWeight: 700, letterSpacing: '-0.02em' }),
        k.text('Start free. Upgrade when your team does.', 17, { color: t.muted }),
        k.row({ gap: '10px', marginTop: '8px' }, k.segmented(['Monthly', 'Yearly'], 1), k.tag('Save 20%', '#166534', '#dcfce7', { h: 24 }))),
      k.row({ gap: '24px', justifyContent: 'center', alignItems: 'flex-start', paddingTop: '44px', alignSelf: 'stretch' },
        plan({ name: 'Starter', price: '$0', per: '/ month', desc: 'For side projects and trying things out.', cta: k.is('button', k.outline('Get started', { h: 44, w: '100%', radius: 10 })),
          features: [feature('3 projects'), feature('1,000 events / month'), feature('Community support')] }),
        plan({ name: 'Pro', price: '$24', per: '/ seat / month', desc: 'For teams shipping every week.', hot: true,
          cta: k.is('button', pill(k, 'Start free trial', { bg: 'linear-gradient(90deg, #7c3aed, #db2777)', fg: '#ffffff', h: 44, size: 15, weight: 600, r: 10, w: '100%' })),
          features: [feature('Unlimited projects'), feature('100k events / month'), feature('Branching', k.tag('New', '#6d28d9', '#ede9fe', { h: 20, size: 11 })), feature('AI review', pill(k, 'Beta', { border: `1px solid ${t.line}`, fg: t.muted, h: 20, size: 11 }))] }),
        plan({ name: 'Enterprise', price: 'Custom', per: '', desc: 'For companies with security reviews.',
          cta: k.row({ gap: '8px', alignSelf: 'stretch' },
            k.is('button', pill(k, 'Contact sales', { bg: '#111827', fg: '#ffffff', h: 44, size: 15, weight: 600, r: 10, style: { flexGrow: 1 } })),
            k.is('button', k.ghost('Book a demo', { h: 44, radius: 10 }))),
          features: [feature('SAML SSO and SCIM'), feature('Audit logs'), feature('99.99% uptime SLA')] })),
      k.col({ gap: '10px', width: '760px', alignSelf: 'center', paddingTop: '48px' },
        k.text('Questions', 20, { fontWeight: 700, marginBottom: '6px' }),
        ...['Can I change plans later?', 'What counts as an event?', 'Do you offer discounts for non-profits?'].map((q) => k.row({ height: '56px', paddingInline: '18px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' }, k.text(q, 15, { fontWeight: 500 }), spacer(k), k.icon('plus', 18, t.muted)))));
  });
}

// 24. A product page: a size picker with the chosen size filled black like a
// button, a sold-out size, colour swatches, "New" and "−20%" badges on the
// photo, a quantity stepper and a full-width "Add to bag". Many Paper names.
function productPage() {
  return frame('Product page, mobile', 390, 900, themes.light, (k) => {
    const t = k.t;
    const size = (w: string, state: 'open' | 'sel' | 'out' = 'open') => k.name('Size', k.row({ width: '58px', height: '44px', justifyContent: 'center', borderRadius: '8px', flexShrink: 0,
      ...(state === 'sel' ? { backgroundColor: '#111111' } : state === 'out' ? { backgroundColor: '#f3f4f6' } : { border: '1px solid #d1d5db' }) },
      k.text(w, 14, { color: state === 'sel' ? '#ffffff' : state === 'out' ? '#9ca3af' : t.text, fontWeight: 500, ...(state === 'out' ? { textDecoration: 'line-through' } : {}) })));
    const swatch = (c: string, sel = false) => k.name('Swatch', k.row({ width: '34px', height: '34px', borderRadius: '999px', justifyContent: 'center', flexShrink: 0, ...(sel ? { boxShadow: 'inset 0 0 0 2px #111111' } : {}) },
      k.box({ width: '26px', height: '26px', borderRadius: '999px', backgroundColor: c, border: '1px solid rgba(0,0,0,0.08)' })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Frame', k.box({ position: 'relative', height: '320px', alignSelf: 'stretch', backgroundColor: '#ecebe6', flexShrink: 0 },
        k.name('Rectangle', k.box({ position: 'absolute', left: '95px', top: '40px', width: '200px', height: '240px', borderRadius: '40px 40px 12px 12px', backgroundImage: 'linear-gradient(180deg, #4d5b3a, #3a4529)' })),
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 36, r: 999, bg: '#ffffff', color: t.text, size: 18, style: { position: 'absolute', left: '16px', top: '16px' } })),
        k.is('maybe', iconBtn(k, I.bag, { box: 36, r: 999, bg: '#ffffff', color: t.text, size: 18, style: { position: 'absolute', right: '16px', top: '16px' } })),
        k.name('Badge', pill(k, 'New', { bg: '#111111', fg: '#ffffff', h: 22, px: 8, size: 11, weight: 700, r: 4, style: { position: 'absolute', left: '16px', top: '64px' } })),
        k.name('Badge', pill(k, '−20%', { bg: '#dc2626', fg: '#ffffff', h: 22, px: 8, size: 11, weight: 700, r: 4, style: { position: 'absolute', left: '62px', top: '64px' } })),
        k.row({ position: 'absolute', left: '171px', bottom: '14px', gap: '6px' }, k.box({ width: '18px', height: '6px', borderRadius: '999px', backgroundColor: '#111111' }), k.dot('#c4c4c4'), k.dot('#c4c4c4')))),
      k.col({ padding: '18px 20px 24px', gap: '12px', alignSelf: 'stretch', flexGrow: 1 },
        k.text('Women / Outerwear', 12, { color: t.muted }),
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Quilted liner jacket', 22, { fontWeight: 700 }), spacer(k), k.name('Chip', pill(k, '4.6', { bg: '#f3f4f6', lead: I.starFill, h: 24, weight: 600 }))),
        k.row({ gap: '10px' }, k.text('$89.00', 22, { fontWeight: 700 }), k.text('$112.00', 15, { color: t.muted, textDecoration: 'line-through' }), k.name('Tag', k.tag('Save $23', '#b91c1c', '#fee2e2'))),
        k.row({ gap: '6px' }, k.text('Colour:', 14, { color: t.muted }), k.text('Olive', 14, { fontWeight: 600 })),
        k.row({ gap: '6px' }, swatch('#4d5b3a', true), swatch('#111111'), swatch('#d6cfc2'), swatch('#7f1d1d')),
        k.row({ alignSelf: 'stretch' }, k.text('Size', 14, { fontWeight: 600 }), spacer(k), k.text('Size guide', 13, { color: t.text, textDecoration: 'underline' })),
        k.row({ gap: '8px' }, size('XS'), size('S'), size('M', 'sel'), size('L'), size('XL', 'out')),
        k.row({ alignSelf: 'stretch' }, k.text('Quantity', 14, { fontWeight: 600 }), spacer(k),
          k.name('Stepper', k.row({ height: '40px', borderRadius: '8px', border: '1px solid #d1d5db', paddingInline: '4px', gap: '4px' },
            k.is('maybe', iconBtn(k, I.minus, { box: 32, color: t.text })), k.text('1', 15, { fontWeight: 600, width: '24px', textAlign: 'center' }), k.is('maybe', iconBtn(k, 'plus', { box: 32, color: t.text }))))),
        k.row({ gap: '10px', alignSelf: 'stretch' },
          k.name('Button', k.is('button', k.row({ height: '52px', flexGrow: 1, justifyContent: 'center', gap: '8px', borderRadius: '10px', backgroundColor: '#111111' },
            k.icon(I.bag, 18, '#ffffff'), k.text('Add to bag · $89.00', 16, { color: '#ffffff', fontWeight: 600 })))),
          k.is('maybe', iconBtn(k, 'heart', { box: 52, r: 10, border: '1px solid #d1d5db', color: t.text, size: 20 }))),
        k.name('Callout', k.row({ padding: '12px 14px', gap: '12px', borderRadius: '10px', backgroundColor: '#f5f5f4', alignSelf: 'stretch' },
          k.icon(I.car, 20, t.text), k.col({ gap: '1px' }, k.text('Free delivery by Tue, 10 Dec', 14, { fontWeight: 600 }), k.text('Order within 4h 12m', 12, { color: t.muted })))),
        k.row({ gap: '8px' }, k.name('Tag', pill(k, 'Free returns', { border: `1px solid ${t.line}`, lead: 'check', fg: t.muted, h: 26 })), k.name('Tag', pill(k, 'Recycled nylon', { border: `1px solid ${t.line}`, fg: t.muted, h: 26 })))));
  });
}

// 25. A command palette over a dimmed docs site: the palette's own search with a
// typed query and an "esc" key, menu items with a filled highlight and shortcut
// keys, a ⌘K bar behind the overlay, and two real buttons under the dimming.
function commandPalette() {
  return frame('Command palette, desktop dark', 1200, 800, themes.dark, (k) => {
    const t = k.t;
    const item = (ic: string, w: string, keys: string[], sel = false, tag = '') => k.row({ height: '44px', paddingInline: '12px', gap: '12px', borderRadius: '8px', alignSelf: 'stretch', ...(sel ? { backgroundColor: '#1F2228' } : {}) },
      k.icon(ic, 16, sel ? t.text : t.muted), k.text(w, 14, { color: sel ? t.text : '#C9CCD1' }), tag ? pill(k, tag, { bg: t.soft, fg: t.muted, h: 20, size: 11, r: 4 }) : '', spacer(k),
      ...keys.map((x) => kbd(k, x, { bg: '#16181C', fg: t.muted, line: t.line })));
    const group = (w: string) => k.text(w, 12, { color: t.faint, fontWeight: 600, padding: '10px 12px 4px' });
    return k.box({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ position: 'absolute', left: '0px', top: '0px', width: '1200px', height: '800px', alignItems: 'stretch' },
        k.col({ width: '240px', padding: '16px 12px', gap: '4px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
          k.text('Acme Docs', 15, { fontWeight: 700, padding: '0 10px 12px' }),
          k.is('maybe', fieldBox(k, { h: 32, r: 8, bg: t.soft, border: '1px solid transparent', lead: 'search', ph: 'Search…', size: 13, extra: [kbd(k, '⌘K')] })),
          k.box({ height: '8px' }),
          nav(k, 'home', 'Introduction', { sel: true }), nav(k, I.file, 'Quickstart'), nav(k, I.key, 'Authentication'), nav(k, I.link, 'Webhooks'), nav(k, I.card, 'Payments')),
        k.col({ flexGrow: 1, padding: '56px 72px', gap: '18px' },
          k.text('Introduction', 34, { fontWeight: 700 }),
          para(k, 'Acme gives you one API for payments, payouts and billing. Start with the quickstart, then add webhooks when you go live.', 16, { width: '640px', lineHeight: '26px' }),
          k.row({ gap: '10px' }, k.is('button', k.primary('Get an API key', { h: 40 })), k.is('button', k.outline('Read the quickstart', { h: 40, trail: 'arrowRight' }))))),
      k.box({ position: 'absolute', left: '0px', top: '0px', width: '1200px', height: '800px', backgroundColor: 'rgba(0,0,0,0.62)' }),
      k.col({ position: 'absolute', left: '280px', top: '112px', width: '640px', borderRadius: '14px', backgroundColor: '#121417', border: `1px solid ${t.line}`, boxShadow: '0 24px 64px rgba(0,0,0,0.6)', overflow: 'hidden' },
        k.is('search', k.row({ height: '56px', paddingInline: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.icon('search', 18, t.muted), k.text('new pro', 16), k.box({ width: '1.5px', height: '20px', backgroundColor: '#5B8CFF', marginLeft: '-10px', flexShrink: 0 }), spacer(k), kbd(k, 'esc', { bg: '#16181C', line: t.line }))),
        k.col({ padding: '8px', gap: '2px', alignSelf: 'stretch' },
          group('Suggestions'),
          item('plus', 'New project', ['⌘', 'N'], true), item(I.file, 'New page', ['⌘', '⇧', 'N']), item('user', 'Invite people', ['⌘', 'I']),
          group('Projects'),
          item(I.layout, 'Website redesign', [], false, 'Project'), item(I.layout, 'Mobile app', [], false, 'Project'),
          group('Settings'),
          item('settings', 'Profile preferences', ['⌘', ',']), item(I.moon, 'Switch to light theme', ['⌘', '⇧', 'L'])),
        k.row({ height: '44px', paddingInline: '16px', gap: '16px', borderTop: `1px solid ${t.line}`, backgroundColor: '#0E1013', alignSelf: 'stretch' },
          k.row({ gap: '6px' }, kbd(k, '↑'), kbd(k, '↓'), k.text('Navigate', 12, { color: t.muted })),
          k.row({ gap: '6px' }, kbd(k, '↵'), k.text('Open', 12, { color: t.muted })),
          spacer(k), k.row({ gap: '6px' }, k.text('Powered by', 12, { color: t.faint }), k.text('Acme', 12, { color: t.muted, fontWeight: 600 })))));
  });
}

// 26. API keys: a dark command box with a copy icon and a "Copied!" tooltip,
// a read-only secret beside Copy and Reveal buttons (Reveal has an eye in it),
// key prefixes in code chips, a prefixed URL field and ghost Roll / Revoke
// buttons in table rows. Paper names on many layers.
function apiKeys() {
  return frame('API keys, desktop', 1280, 900, themes.light, (k) => {
    const t = k.t;
    const keyRow = (name: string, prefix: string, created: string, last: string, active: boolean) => k.name('Row', k.row({ height: '54px', paddingInline: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text(name, 14, { fontWeight: 500, width: '200px' }),
      k.row({ width: '220px', flexShrink: 0 }, k.name('Code', pill(k, prefix, { bg: t.soft, fg: t.text, h: 24, px: 8, r: 4, font: MONO, size: 12, weight: 400 }))),
      k.text(created, 13, { color: t.muted, width: '120px' }), k.text(last, 13, { color: t.muted, width: '120px' }),
      k.name('Status', active ? k.tag('Active', '#047857', '#d1fae5') : k.tag('Revoked', '#4b5563', '#f3f4f6')), spacer(k),
      active ? k.row({ gap: '4px' },
        k.name('Button', k.is('button', k.ghost('Roll', { h: 30, size: 13, lead: I.repeat }))),
        k.name('Button', k.is('button', pill(k, 'Revoke', { fg: '#dc2626', h: 30, px: 10, size: 13, r: 6 }))))
        : k.text('—', 13, { color: t.faint })));
    const stat = (label: string, value: string, end: string) => k.name('Card', k.col({ flexGrow: 1, flexBasis: '0px', padding: '16px', gap: '6px', borderRadius: '10px', border: `1px solid ${t.line}` },
      k.row({ alignSelf: 'stretch' }, k.text(label, 13, { color: t.muted }), spacer(k), end), k.text(value, 22, { fontWeight: 600 })));
    const section = (title: string, hint: string, ...kids: string[]) => k.col({ gap: '10px', alignSelf: 'stretch' }, k.col({ gap: '2px' }, k.text(title, 15, { fontWeight: 600 }), hint ? k.text(hint, 13, { color: t.muted }) : ''), ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 48px', gap: '22px' },
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Developers', 26, { fontWeight: 700 }), spacer(k), k.name('Segmented', k.segmented(['Test mode', 'Live'], 0))),
      k.tabs(['API keys', 'Webhooks', 'Logs', 'Events'], 0),
      section('Install the SDK', '',
        k.row({ gap: '4px' }, ...['npm', 'pnpm', 'yarn'].map((w, i) => pill(k, w, { bg: i === 0 ? '#1f2937' : undefined, fg: i === 0 ? '#ffffff' : t.muted, h: 26, px: 10, size: 12, r: 6, font: MONO }))),
        k.box({ position: 'relative', alignSelf: 'stretch', display: 'flex', flexDirection: 'column' },
          k.name('Code', k.row({ height: '46px', padding: '0 6px 0 16px', gap: '10px', borderRadius: '8px', backgroundColor: '#0b1020', alignSelf: 'stretch' },
            k.text('$', 14, { color: '#6b7280', fontFamily: MONO }), k.text('npm install @acme/sdk', 14, { color: '#e5e7eb', fontFamily: MONO }), spacer(k),
            k.is('maybe', k.name('Copy', iconBtn(k, 'copy', { box: 34, r: 6, color: '#9ca3af' }))))),
          k.name('Tooltip', k.col({ position: 'absolute', right: '-14px', top: '-36px', alignItems: 'center' },
            k.row({ height: '26px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('Copied!', 12, { color: '#ffffff' })),
            k.box({ width: '8px', height: '8px', backgroundColor: '#111827', transform: 'rotate(45deg)', marginTop: '-4px' }))))),
      section('Secret key', 'Keep it on your server. Anyone with it can move money.',
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('maybe', k.name('Input', fieldBox(k, { w: '440px', value: 'sk_live_••••••••••••••••••••3f9a', font: MONO, bg: '#f9fafb', lead: 'lock', size: 13 }))),
          k.name('Button', k.is('button', k.outline('Copy', { lead: 'copy', h: 40 }))),
          k.name('Button', k.is('button', k.ghost('Reveal', { lead: 'eye', h: 40 }))))),
      section('Publishable key', '',
        k.name('Frame', k.row({ height: '40px', width: '440px', paddingInline: '12px', gap: '8px', borderRadius: '8px', backgroundColor: t.soft },
          k.text('pk_live_51HxQ2eLkd9…', 13, { fontFamily: MONO }), spacer(k), k.icon('copy', 14, t.muted)))),
      section('Webhook endpoint', 'We send events here as they happen.',
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.name('Input', k.is('field', k.row({ height: '40px', width: '440px', borderRadius: '8px', border: `1px solid ${t.line}`, overflow: 'hidden', flexShrink: 0 },
            k.name('Rectangle', k.row({ height: '40px', paddingInline: '10px', backgroundColor: t.soft, borderRight: `1px solid ${t.line}` }, k.text('https://', 13, { color: t.muted, fontFamily: MONO }))),
            k.row({ paddingInline: '10px', height: '40px', flexGrow: 1 }, k.text('api.yourapp.com/webhooks', 13, { color: t.faint, fontFamily: MONO }))))),
          k.is('maybe', k.name('Select', fieldBox(k, { w: '200px', value: '3 events', trail: 'chevronDown', size: 13 }))),
          k.name('Button', k.is('button', k.primary('Add endpoint', { lead: 'plus', h: 40 }))))),
      k.name('Table', k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, overflow: 'hidden' },
        k.row({ height: '36px', paddingInline: '16px', gap: '12px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          ...[['Name', '200px'], ['Key', '220px'], ['Created', '120px'], ['Last used', '120px'], ['Status', '']].map(([w, width]) => k.text(w, 12, { color: t.muted, fontWeight: 600, ...(width ? { width } : {}) }))),
        keyRow('Production server', 'sk_live_…3f9a', 'Oct 2, 2026', '2 min ago', true),
        keyRow('Staging', 'sk_test_…a81c', 'Sep 14, 2026', 'Yesterday', true),
        keyRow('Old laptop', 'sk_live_…77de', 'Mar 3, 2025', '8 months ago', false))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        stat('Requests today', '12,840', k.name('Status', k.tag('Healthy', '#047857', '#d1fae5', { h: 20, size: 11 }))),
        stat('Error rate', '0.21%', ''),
        stat('p95 latency', '182 ms', k.row({ gap: '4px' }, kbd(k, '⌘'), kbd(k, 'L')))));
  });
}

// 27. A share dialog: an invite box holding an email chip, a role select, an
// Invite button, role selects drawn as ghost text, a "Pending" tag, and a
// copy-link composite: a read-only URL box joined to a "Copy link" button.
function shareDialog() {
  return frame('Share dialog, desktop', 1200, 800, themes.light, (k) => {
    const t = k.t;
    const person = (ini: string, hue: string, name: string, email: string, end: string) => k.name('Row', k.row({ height: '52px', gap: '12px', alignSelf: 'stretch' },
      av(k, ini, hue, '#ffffff', 36), k.col({ gap: '1px' }, k.text(name, 14, { fontWeight: 500 }), k.text(email, 12, { color: t.muted })), spacer(k), end));
    const role = (w: string) => k.is('maybe', pill(k, w, { fg: t.text, h: 30, px: 10, size: 13, r: 6, trail: 'chevronDown', ic: t.muted }));
    return k.box({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundColor: '#f8fafc' },
      k.col({ position: 'absolute', left: '0px', top: '0px', width: '1200px', height: '800px', padding: '32px 120px', gap: '16px' },
        k.text('Q4 Roadmap', 28, { fontWeight: 700 }),
        ...[560, 620, 480, 600, 540].map((w) => k.box({ width: `${w}px`, height: '14px', borderRadius: '4px', backgroundColor: '#e2e8f0' }))),
      k.box({ position: 'absolute', left: '0px', top: '0px', width: '1200px', height: '800px', backgroundColor: 'rgba(15,23,42,0.45)' }),
      k.name('Dialog', k.col({ position: 'absolute', left: '320px', top: '110px', width: '560px', padding: '24px', gap: '16px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 24px 64px rgba(15,23,42,0.3)' },
        k.row({ alignSelf: 'stretch' }, k.text('Share “Q4 Roadmap”', 18, { fontWeight: 600 }), spacer(k), k.is('maybe', iconBtn(k, 'x', { box: 32 }))),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('maybe', k.name('Input', k.row({ minHeight: '44px', padding: '6px 8px', gap: '6px', borderRadius: '8px', border: `2px solid ${t.primary}`, flexGrow: 1 },
            k.name('Chip', pill(k, 'ana@acme.com', { bg: '#eff6ff', fg: '#1e40af', h: 28, px: 8, size: 13, r: 6, trail: 'x', ic: '#1e40af' })),
            k.text('Add people or emails', 14, { color: t.faint })))),
          k.is('maybe', k.name('Select', fieldBox(k, { w: '112px', h: 44, value: 'Can edit', trail: 'chevronDown', size: 13 }))),
          k.name('Button', k.is('button', k.primary('Invite', { h: 44 })))),
        k.row({ gap: '16px' }, k.checkbox('Notify people', true), k.text('Add a message', 13, { color: t.primary, fontWeight: 500 })),
        k.text('People with access', 13, { color: t.muted, fontWeight: 600, marginTop: '4px' }),
        person('PS', '#0f172a', 'Pratik Singh (you)', 'pratik@acme.com', k.text('Owner', 13, { color: t.muted, paddingRight: '10px' })),
        person('LP', '#16a34a', 'Leo Park', 'leo@acme.com', role('Can edit')),
        person('?', '#cbd5e1', 'kim@lumen.ai', 'Invited 2 days ago', k.row({ gap: '8px' }, k.name('Tag', k.tag('Pending', '#b45309', '#fef3c7')), role('Can view'))),
        k.text('General access', 13, { color: t.muted, fontWeight: 600, marginTop: '4px' }),
        k.row({ gap: '12px', alignSelf: 'stretch' },
          k.row({ width: '36px', height: '36px', borderRadius: '999px', backgroundColor: '#dcfce7', justifyContent: 'center', flexShrink: 0 }, k.icon('globe', 18, '#166534')),
          k.col({ gap: '1px' }, k.is('maybe', k.row({ gap: '4px' }, k.text('Anyone with the link', 14, { fontWeight: 500 }), k.icon('chevronDown', 14, t.text))), k.text('Anyone on the internet with the link can view', 12, { color: t.muted }))),
        k.name('Frame', k.row({ alignSelf: 'stretch', marginTop: '4px' },
          k.name('URL', k.row({ height: '40px', paddingInline: '12px', gap: '8px', flexGrow: 1, borderRadius: '8px 0 0 8px', border: `1px solid ${t.line}`, borderRight: 'none', backgroundColor: '#f9fafb' },
            k.icon(I.link, 14, t.muted), k.text('paper.so/f/8Hk2pQ-q4-roadmap', 13, { color: t.muted }))),
          k.name('Button', k.is('button', k.row({ height: '40px', paddingInline: '14px', gap: '6px', borderRadius: '0 8px 8px 0', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', flexShrink: 0 },
            k.icon('copy', 14, t.text), k.text('Copy link', 13, { fontWeight: 500 })))))),
        k.row({ alignSelf: 'stretch', paddingTop: '4px' }, k.row({ gap: '6px' }, k.icon('info', 14, t.muted), k.text('Learn about sharing', 13, { color: t.muted })), spacer(k),
          k.name('Button', k.is('button', k.primary('Done', { h: 36 })))))));
  });
}

// 28. A brutalist newsletter page: thick black borders everywhere. The real
// buttons, the topic tags and the issue rows share the same border, and some
// tags even share the hard offset shadow of the Subscribe button.
function brutalist() {
  return frame('Newsletter landing, brutalist', 1280, 860, brutal, (k) => {
    const t = k.t;
    const ink = '#0A0A0A';
    const hard = `4px 4px 0 ${ink}`;
    const topic = (w: string, on = false) => k.row({ height: '40px', paddingInline: '16px', border: `2px solid ${ink}`, backgroundColor: on ? ink : '#FFFFFF', flexShrink: 0, ...(on ? {} : { boxShadow: hard }) },
      k.text(w, 15, { color: on ? '#F4EFE6' : ink, fontWeight: 700, letterSpacing: '0.04em' }));
    const issue = (n: string, title: string, date: string, mins: string) => k.row({ height: '62px', paddingInline: '20px', gap: '20px', border: `2px solid ${ink}`, backgroundColor: '#FFFFFF', alignSelf: 'stretch', marginTop: '-2px' },
      k.text(n, 15, { fontFamily: MONO, fontWeight: 700 }), k.text(title, 18, { fontWeight: 700 }), spacer(k), k.text(date, 14, { color: t.muted }),
      pill(k, mins, { bg: '#FFE14D', fg: ink, h: 26, r: 0, size: 12, weight: 700, border: `2px solid ${ink}` }), k.icon('arrowRight', 18, ink));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '76px', paddingInline: '48px', gap: '32px', borderBottom: `2px solid ${ink}`, alignSelf: 'stretch' },
        k.text('THE INDEX', 24, { fontWeight: 900, letterSpacing: '-0.02em' }), spacer(k),
        k.text('Archive', 16, { fontWeight: 600 }), k.text('About', 16, { fontWeight: 600 }), k.text('Sponsor', 16, { fontWeight: 600 }),
        k.is('button', k.row({ height: '42px', paddingInline: '18px', border: `2px solid ${ink}`, backgroundColor: '#FFFFFF' }, k.text('Sign in', 15, { fontWeight: 700 })))),
      k.row({ padding: '48px', gap: '48px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ gap: '22px', width: '760px', flexShrink: 0 },
          pill(k, 'ISSUE #42 · OUT NOW', { bg: ink, fg: '#F4EFE6', h: 28, px: 10, r: 0, size: 12, weight: 700, style: { alignSelf: 'flex-start' } }),
          k.text('A WEEKLY LETTER ON MAKING THINGS.', 68, { fontWeight: 900, whiteSpace: 'normal', width: '760px', lineHeight: '70px', letterSpacing: '-0.03em' }),
          para(k, 'Essays, tools and links for people who design and build. Read by 14,203 makers every Sunday.', 18, { color: t.muted, width: '560px', lineHeight: '28px' }),
          k.row({ gap: '12px' },
            k.is('email', fieldBox(k, { h: 56, r: 0, border: `2px solid ${ink}`, bg: '#FFFFFF', ph: 'you@domain.com', phColor: '#7A7A7A', size: 17, w: '360px', px: 16 })),
            k.is('button', k.row({ height: '56px', paddingInline: '24px', gap: '10px', border: `2px solid ${ink}`, backgroundColor: '#FF4F00', boxShadow: hard },
              k.text('SUBSCRIBE', 16, { fontWeight: 800, letterSpacing: '0.04em' }), k.icon('arrowRight', 18, ink)))),
          k.text('No spam. Unsubscribe in one click.', 13, { color: t.muted })),
        k.col({ flexGrow: 1, gap: '16px', alignItems: 'flex-start', paddingTop: '20px' },
          k.row({ width: '150px', height: '150px', borderRadius: '999px', backgroundColor: '#FFE14D', border: `2px solid ${ink}`, justifyContent: 'center', transform: 'rotate(12deg)' },
            k.col({ alignItems: 'center' }, k.text('FREE', 32, { fontWeight: 900 }), k.text('FOREVER', 12, { fontWeight: 700, letterSpacing: '0.1em' }))),
          k.text('TOPICS', 13, { fontWeight: 800, letterSpacing: '0.1em', marginTop: '12px' }),
          k.row({ gap: '10px', flexWrap: 'wrap', width: '360px' }, topic('DESIGN', true), topic('TYPE'), topic('AI'), topic('CRAFT'), topic('TOOLS'), topic('ESSAYS'), topic('JOBS')))),
      k.col({ paddingInline: '48px', gap: '0px', alignSelf: 'stretch' },
        k.text('LATEST', 13, { fontWeight: 800, letterSpacing: '0.1em', marginBottom: '12px' }),
        issue('#41', 'The grid is not dead', 'Nov 29', '6 MIN'), issue('#40', 'Tools we stopped using', 'Nov 22', '4 MIN'), issue('#39', 'On naming layers', 'Nov 15', '8 MIN')),
      spacer(k),
      k.row({ height: '48px', gap: '24px', backgroundColor: ink, alignSelf: 'stretch', overflow: 'hidden', paddingInline: '24px' },
        ...Array.from({ length: 6 }, () => k.text('SUBSCRIBE · READ · MAKE ·', 16, { color: '#F4EFE6', fontWeight: 800, letterSpacing: '0.06em' }))));
  });
}

// 29. A glassy smart-home screen on a gradient: a white selected room tab,
// glass tiles with toggles, round − / + controls, scene pills that run a
// scene when pressed, a glass "Add device" button and a notification with a
// small "Lock" button.
function smartHome() {
  return frame('Smart home, mobile glass', 390, 844, glassy, (k) => {
    const t = k.t;
    const glass = { backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(24px)' };
    const sw = (on: boolean) => k.row({ width: '40px', height: '24px', padding: '2px', borderRadius: '999px', backgroundColor: on ? '#6D28D9' : 'rgba(255,255,255,0.25)', justifyContent: on ? 'flex-end' : 'flex-start', flexShrink: 0 }, k.box({ width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#ffffff' }));
    const device = (ic: string, name: string, state: string, on: boolean) => k.col({ flexGrow: 1, flexBasis: '0px', padding: '14px', gap: '14px', borderRadius: '20px', ...glass, ...(on ? { backgroundColor: 'rgba(255,255,255,0.9)' } : {}) },
      k.row({ alignSelf: 'stretch' }, k.row({ width: '36px', height: '36px', borderRadius: '999px', backgroundColor: on ? '#FDE68A' : 'rgba(255,255,255,0.16)', justifyContent: 'center' }, k.icon(ic, 18, on ? '#92400E' : '#FFFFFF')), spacer(k), sw(on)),
      k.col({ gap: '1px' }, k.text(name, 14, { color: on ? '#1E1B4B' : '#FFFFFF', fontWeight: 600 }), k.text(state, 12, { color: on ? '#6B7280' : t.muted })));
    const room = (w: string, sel = false) => pill(k, w, { bg: sel ? '#FFFFFF' : undefined, fg: sel ? '#2A1B5C' : t.muted, h: 36, px: 16, size: 14, weight: sel ? 600 : 500 });
    const scene = (ic: string, w: string) => k.is('maybe', pill(k, w, { lead: ic, fg: '#FFFFFF', h: 36, px: 14, size: 13, style: glass }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px 16px 28px', gap: '16px', position: 'relative', backgroundImage: 'linear-gradient(160deg, #6D28D9 0%, #DB2777 55%, #F59E0B 100%)' },
      k.row({ alignSelf: 'stretch', gap: '10px', marginTop: '64px' },
        k.col({ gap: '2px' }, k.text('Hello, Pratik', 24, { fontWeight: 700 }), k.text('4 devices on · 21°C inside', 13, { color: t.muted })), spacer(k),
        av(k, 'PS', 'rgba(255,255,255,0.9)', '#2A1B5C', 40)),
      k.row({ gap: '8px' },
        pill(k, 'Online', { lead: '<circle cx="12" cy="12" r="6" fill="#4ADE80" stroke="none" />', fg: '#FFFFFF', h: 26, px: 10, size: 12, style: glass }),
        pill(k, 'Away mode off', { fg: t.muted, h: 26, px: 10, size: 12, style: glass })),
      k.row({ gap: '4px', alignSelf: 'stretch' }, room('Living room', true), room('Kitchen'), room('Bedroom'), room('Office')),
      k.col({ padding: '16px', gap: '12px', borderRadius: '24px', alignSelf: 'stretch', ...glass },
        k.row({ alignSelf: 'stretch' }, k.row({ gap: '8px' }, k.icon(I.thermo, 16, '#FFFFFF'), k.text('Climate', 14, { fontWeight: 600 })), spacer(k), k.text('Heating to 22°', 12, { color: t.muted })),
        k.row({ alignSelf: 'stretch' },
          k.is('maybe', iconBtn(k, I.minus, { box: 44, r: 999, color: '#FFFFFF', size: 18, style: glass })), spacer(k),
          k.text('21.5°', 44, { fontWeight: 300, letterSpacing: '-0.02em' }), spacer(k),
          k.is('maybe', iconBtn(k, 'plus', { box: 44, r: 999, color: '#FFFFFF', size: 18, style: glass }))),
        k.row({ padding: '3px', gap: '2px', borderRadius: '999px', backgroundColor: 'rgba(0,0,0,0.18)', alignSelf: 'stretch' },
          ...['Heat', 'Cool', 'Auto'].map((w, i) => k.row({ height: '30px', flexGrow: 1, justifyContent: 'center', borderRadius: '999px', ...(i === 0 ? { backgroundColor: 'rgba(255,255,255,0.9)' } : {}) }, k.text(w, 13, { color: i === 0 ? '#2A1B5C' : t.muted, fontWeight: 600 }))))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, device(I.bulb, 'Ceiling light', '80% · Warm', true), device(I.wifi, 'Router', 'Online', false)),
      k.row({ gap: '12px', alignSelf: 'stretch' }, device('play', 'TV', 'Off', false), device(I.thermo, 'Heater', 'Heating', true)),
      k.row({ gap: '8px', alignSelf: 'stretch' }, scene(I.sun, 'Good morning'), scene(I.moon, 'Movie night'), scene('lock', 'Away')),
      spacer(k),
      k.is('button', k.row({ height: '52px', gap: '8px', justifyContent: 'center', borderRadius: '999px', alignSelf: 'stretch', ...glass },
        k.icon('plus', 18, '#FFFFFF'), k.text('Add device', 15, { fontWeight: 600 }))),
      k.row({ position: 'absolute', left: '16px', right: '16px', top: '12px', padding: '10px 10px 10px 14px', gap: '12px', borderRadius: '18px', backgroundColor: 'rgba(30,27,75,0.55)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(30px)' },
        k.row({ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#F59E0B', justifyContent: 'center', flexShrink: 0 }, k.icon('lock', 16, '#FFFFFF')),
        k.col({ gap: '1px' }, k.text('Front door unlocked', 14, { fontWeight: 600 }), k.text('2 minutes ago · by Leo', 12, { color: t.muted })), spacer(k),
        k.is('button', pill(k, 'Lock', { bg: '#FFFFFF', fg: '#2A1B5C', h: 30, px: 14, size: 13, weight: 600 }))));
  });
}

// 30. iOS Settings: a grey search field with a mic, grouped rows with values and
// chevrons, coloured icon squares, a red count badge, switches and a red
// "Sign Out" row. Rows, icons and the badge carry Paper names.
function iosSettings() {
  return frame('Settings, mobile iOS', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const sq = (c: string, ic: string) => k.name('Rectangle', k.row({ width: '29px', height: '29px', borderRadius: '7px', backgroundColor: c, justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 17, '#ffffff')));
    const line = (c: string, ic: string, w: string, end: string, last = false) => k.name('Row', k.row({ height: '44px', paddingLeft: '16px', gap: '14px', alignSelf: 'stretch' },
      sq(c, ic), k.row({ flexGrow: 1, height: '44px', paddingRight: '16px', gap: '6px', ...(last ? {} : { borderBottom: '0.5px solid #c6c6c8' }) }, k.text(w, 17), spacer(k), end)));
    const val = (v = '') => k.row({ gap: '6px' }, v ? k.text(v, 17, { color: t.muted }) : '', k.icon('chevronRight', 14, t.faint));
    const sw = (on: boolean) => k.name('Switch', k.row({ width: '51px', height: '31px', padding: '2px', borderRadius: '999px', backgroundColor: on ? '#34C759' : '#E9E9EA', justifyContent: on ? 'flex-end' : 'flex-start', flexShrink: 0 }, k.box({ width: '27px', height: '27px', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 3px 8px rgba(0,0,0,0.15)' })));
    const group = (...rows: string[]) => k.name('Frame', k.col({ marginInline: '16px', borderRadius: '10px', backgroundColor: '#ffffff', overflow: 'hidden', alignSelf: 'stretch', flexShrink: 0 }, ...rows));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', gap: '0px' },
      k.row({ height: '44px', paddingInline: '24px', alignSelf: 'stretch' }, k.text('9:41', 16, { fontWeight: 600 }), spacer(k), k.icon(I.wifi, 16, '#000000')),
      k.text('Settings', 34, { fontWeight: 700, padding: '4px 16px 8px' }),
      k.name('Search', k.is('search', k.row({ height: '36px', margin: '0 16px 20px', paddingInline: '8px', gap: '6px', borderRadius: '10px', backgroundColor: '#E3E3E8', alignSelf: 'stretch' },
        k.icon('search', 16, t.muted), k.text('Search', 17, { color: t.muted }), spacer(k), k.icon(I.mic, 16, t.muted)))),
      group(k.name('Row', k.row({ height: '76px', paddingInline: '16px', gap: '14px', alignSelf: 'stretch' }, av(k, 'PS', '#8E8E93', '#ffffff', 60),
        k.col({ gap: '2px' }, k.text('Pratik Singh', 20), k.text('Apple Account, iCloud, and more', 13, { color: t.text })), spacer(k), k.icon('chevronRight', 14, t.faint)))),
      k.box({ height: '20px' }),
      group(k.name('Row', k.row({ height: '44px', paddingInline: '16px', gap: '8px', alignSelf: 'stretch' }, k.text('Finish setting up your iPhone', 17), spacer(k),
        k.name('Badge', k.row({ width: '22px', height: '22px', borderRadius: '999px', backgroundColor: '#FF3B30', justifyContent: 'center' }, k.text('2', 13, { color: '#ffffff', lineHeight: '16px' }))), k.icon('chevronRight', 14, t.faint)))),
      k.box({ height: '20px' }),
      group(line('#FF9500', I.plane, 'Airplane Mode', sw(false)), line('#007AFF', I.wifi, 'Wi-Fi', val('Home-5G')), line('#007AFF', I.bluetooth, 'Bluetooth', val('On')),
        line('#34C759', I.chat, 'Cellular', val()), line('#34C759', I.link, 'Personal Hotspot', val('Off'), true)),
      k.box({ height: '20px' }),
      group(line('#FF3B30', 'bell', 'Notifications', val()), line('#FF2D55', I.headphones, 'Sounds and Haptics', val()), line('#5856D6', I.moon, 'Focus', val()), line('#5856D6', I.clock, 'Screen Time', val(), true)),
      k.box({ height: '20px' }),
      group(k.is('maybe', k.name('Row', k.row({ height: '44px', justifyContent: 'center', alignSelf: 'stretch' }, k.text('Sign Out', 17, { color: '#FF3B30' }))))));
  });
}

// 31. A Japanese CMS editor (Material): a filled title field with a caret, an
// outlined field with a floating label and prefix, a select, a chip input, a
// textarea, date and time pickers, a dropzone, and three app-bar buttons.
function cmsJa() {
  return frame('記事エディター, desktop Material', 1280, 820, themes.material, (k) => {
    const t = k.t;
    const outlined = (label: string, ...kids: string[]) => k.row({ position: 'relative', height: '56px', paddingInline: '16px', gap: '4px', borderRadius: '4px', border: '1px solid #79747e', alignSelf: 'stretch' },
      k.text(label, 12, { position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: t.bg, color: t.muted, lineHeight: '16px' }), ...kids);
    const tab = (w: string, sel = false) => k.name('Tab', k.col({ height: '48px', paddingInline: '16px', justifyContent: 'center', ...(sel ? { boxShadow: `inset 0 -3px 0 ${t.primary}` } : {}) }, k.text(w, 14, { color: sel ? t.primary : t.muted, fontWeight: 500 })));
    const chip = (w: string) => k.name('Chip', pill(k, w, { border: '1px solid #79747e', h: 32, px: 12, size: 14, r: 8, trail: 'x', ic: t.muted, fg: t.text }));
    const radio = (w: string, on = false) => k.row({ gap: '12px' }, k.row({ width: '20px', height: '20px', borderRadius: '999px', border: `2px solid ${on ? t.primary : t.muted}`, justifyContent: 'center', flexShrink: 0 }, on ? k.box({ width: '10px', height: '10px', borderRadius: '999px', backgroundColor: t.primary }) : ''), k.text(w, 14));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '64px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', backgroundColor: '#f3edf7' },
        k.is('maybe', iconBtn(k, 'arrowLeft', { box: 40, r: 999, color: t.text, size: 20 })),
        k.text('記事を編集', 22), k.name('Status', k.tag('下書き', '#7d5260', '#ffd8e4', { h: 24, radius: 8 })), spacer(k),
        k.text('自動保存しました', 12, { color: t.muted }),
        k.name('Button', k.is('button', k.ghost('プレビュー', { lead: 'eye', h: 40, radius: 999 }))),
        k.name('Button', k.is('button', k.outline('下書き保存', { h: 40, radius: 999 }))),
        k.name('Button', k.is('button', k.primary('公開する', { h: 40, radius: 999, trail: 'send' })))),
      k.row({ paddingInline: '16px', borderBottom: '1px solid #cac4d0', alignSelf: 'stretch' }, tab('本文', true), tab('SEO'), tab('設定')),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.col({ flexGrow: 1, padding: '32px 40px', gap: '28px' },
          k.name('Input', k.is('field', k.col({ height: '56px', padding: '8px 16px', gap: '2px', borderRadius: '4px 4px 0 0', backgroundColor: '#e6e0e9', borderBottom: `2px solid ${t.primary}`, alignSelf: 'stretch', justifyContent: 'center' },
            k.text('タイトル', 12, { color: t.primary }),
            k.row({ gap: '1px' }, k.text('春の新作コレクション', 16), k.box({ width: '2px', height: '20px', backgroundColor: t.primary }))))),
          k.name('Input', k.is('field', outlined('スラッグ', k.text('/blog/', 16, { color: t.muted }), k.text('spring-collection-2027', 16)))),
          k.row({ gap: '16px', alignSelf: 'stretch' },
            k.col({ flexGrow: 1, flexBasis: '0px' }, k.name('Select', k.is('maybe', outlined('カテゴリー', k.text('ファッション', 16), spacer(k), k.icon('chevronDown', 18, t.muted))))),
            k.col({ flexGrow: 1, flexBasis: '0px' }, k.name('Input', k.is('maybe', outlined('タグ', chip('春'), chip('新作'), k.text('タグを追加', 16, { color: t.faint, paddingLeft: '6px' })))))),
          k.row({ gap: '8px' }, k.text('ジャンル', 13, { color: t.muted, marginRight: '4px' }), k.chip('レディース', { selected: true, radius: 8 }), k.chip('メンズ', { radius: 8 }), k.chip('キッズ', { radius: 8 })),
          k.col({ gap: '4px', alignSelf: 'stretch' },
            k.name('Textarea', k.is('maybe', k.col({ position: 'relative', height: '120px', padding: '16px', borderRadius: '4px', border: '1px solid #79747e', alignSelf: 'stretch' },
              k.text('概要', 12, { position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: t.bg, color: t.muted, lineHeight: '16px' }),
              para(k, '軽やかな素材と淡い色で、新しい季節を迎える春のコレクションをご紹介します。', 15, { color: t.text, width: '640px', lineHeight: '24px' })))),
            k.text('42 / 160', 12, { color: t.muted, alignSelf: 'flex-end' }))),
        k.col({ width: '340px', padding: '28px 24px', gap: '18px', backgroundColor: '#f7f2fa', flexShrink: 0 },
          k.text('公開設定', 16, { fontWeight: 500 }),
          radio('今すぐ公開'), radio('日時を指定', true),
          k.row({ gap: '10px', alignSelf: 'stretch' },
            k.is('maybe', fieldBox(k, { lead: 'calendar', value: '2026/12/05', h: 48, r: 4, border: '1px solid #79747e', bg: 'transparent', style: { flexGrow: 1, flexBasis: '0px' } })),
            k.is('maybe', fieldBox(k, { lead: I.clock, value: '10:00', h: 48, r: 4, border: '1px solid #79747e', bg: 'transparent', w: '110px' }))),
          k.row({ gap: '12px', alignSelf: 'stretch' }, av(k, '佐藤', '#e8def8', '#4a4458', 36), k.col({ gap: '1px' }, k.text('佐藤 花子', 14), k.text('著者', 12, { color: t.muted })), spacer(k), k.text('変更', 14, { color: t.primary, fontWeight: 500 })),
          k.is('maybe', k.col({ height: '140px', gap: '6px', justifyContent: 'center', alignItems: 'center', borderRadius: '12px', border: '1.5px dashed #79747e', alignSelf: 'stretch' },
            k.icon(I.image, 24, t.muted), k.text('画像をドロップ', 14, { fontWeight: 500 }), k.text('またはクリックして選択', 12, { color: t.muted }))),
          k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('コメントを許可', 14), spacer(k), k.toggle(true)))));
  });
}

// 32. A neon fitness dashboard: a filled orange streak badge, stat tiles with
// delta pills, workout chips with a neon selected one, a gradient pill button,
// leaderboard rank badges and a round add button in the tab bar.
function fitness() {
  return frame('Fitness today, mobile neon', 390, 844, neon, (k) => {
    const t = k.t;
    const tile = (ic: string, label: string, value: string, unit: string, d: string) => k.col({ flexGrow: 1, flexBasis: '0px', padding: '14px', gap: '8px', borderRadius: '16px', backgroundColor: '#141414' },
      k.row({ gap: '6px' }, k.icon(ic, 14, t.muted), k.text(label, 12, { color: t.muted })),
      k.row({ gap: '4px', alignItems: 'flex-end' }, k.text(value, 22, { fontWeight: 700 }), k.text(unit, 12, { color: t.muted, paddingBottom: '3px' })),
      pill(k, d, { bg: 'rgba(198,255,61,0.12)', fg: '#C6FF3D', h: 20, px: 6, size: 11, weight: 600, style: { alignSelf: 'flex-start' } }));
    const sport = (w: string, on = false) => pill(k, w, { bg: on ? '#C6FF3D' : undefined, fg: on ? '#0A0A0A' : t.text, border: on ? undefined : `1px solid ${t.line}`, h: 34, px: 14, size: 13, weight: 600 });
    const rank = (n: string, ini: string, hue: string, name: string, pts: string, me = false) => k.row({ height: '48px', paddingInline: '12px', gap: '12px', borderRadius: '12px', alignSelf: 'stretch', ...(me ? { border: '1px solid #C6FF3D', backgroundColor: 'rgba(198,255,61,0.06)' } : {}) },
      k.row({ width: '24px', height: '24px', borderRadius: '999px', backgroundColor: n === '1' ? '#FACC15' : '#262626', justifyContent: 'center', flexShrink: 0 }, k.text(n, 12, { color: n === '1' ? '#0A0A0A' : t.text, fontWeight: 700, lineHeight: '14px' })),
      av(k, ini, hue, '#ffffff', 30), k.text(name, 14, { fontWeight: 500 }), me ? pill(k, 'You', { bg: '#C6FF3D', fg: '#0A0A0A', h: 18, px: 6, size: 10, weight: 700 }) : '', spacer(k), k.text(pts, 13, { color: t.muted }));
    const ring = (size: number, color: string, off: number) => k.box({ position: 'absolute', left: `${off}px`, top: `${off}px`, width: `${size}px`, height: `${size}px`, borderRadius: '999px', border: `10px solid ${color}`, borderRightColor: 'rgba(255,255,255,0.08)' });
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ flexGrow: 1, padding: '20px', gap: '16px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.col({ gap: '2px' }, k.text('Today', 28, { fontWeight: 800 }), k.text('Saturday, 5 Dec', 13, { color: t.muted })), spacer(k),
          pill(k, '12-day streak', { bg: '#FF7A1A', fg: '#0A0A0A', h: 28, px: 12, size: 12, weight: 700, lead: I.flame })),
        k.row({ gap: '20px', alignSelf: 'stretch' },
          k.box({ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }, ring(120, '#FF2D55', 0), ring(92, '#C6FF3D', 14), ring(64, '#22D3EE', 28)),
          k.col({ gap: '10px' },
            k.row({ gap: '8px' }, k.dot('#FF2D55'), k.text('Move', 13, { color: t.muted }), k.text('412/600 kcal', 13, { fontWeight: 600 })),
            k.row({ gap: '8px' }, k.dot('#C6FF3D'), k.text('Exercise', 13, { color: t.muted }), k.text('24/30 min', 13, { fontWeight: 600 })),
            k.row({ gap: '8px' }, k.dot('#22D3EE'), k.text('Stand', 13, { color: t.muted }), k.text('9/12 h', 13, { fontWeight: 600 })),
            k.segmented(['Week', 'Month'], 0))),
        k.row({ gap: '10px', alignSelf: 'stretch' }, tile('heart', 'Steps', '8,412', '', '+8%'), tile(I.flame, 'Calories', '512', 'kcal', '+12%')),
        k.row({ gap: '8px' }, sport('Strength', true), sport('HIIT'), sport('Yoga'), sport('Run')),
        k.col({ padding: '16px', gap: '10px', borderRadius: '20px', backgroundColor: '#141414', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.row({ gap: '6px' }, pill(k, '30 min', { border: `1px solid ${t.line}`, fg: t.muted, h: 22, size: 11, lead: I.clock }), pill(k, 'Intermediate', { border: `1px solid ${t.line}`, fg: t.muted, h: 22, size: 11 })),
          k.text('Full body burn', 20, { fontWeight: 700 }), k.text('with Coach Maya · 8 moves', 13, { color: t.muted }),
          k.row({ gap: '8px' },
            k.is('button', pill(k, 'Start workout', { bg: 'linear-gradient(90deg, #C6FF3D, #3DFFB0)', fg: '#0A0A0A', h: 46, px: 22, size: 15, weight: 700, lead: 'play' })),
            k.is('button', k.ghost('Preview', { h: 46 })))),
        k.col({ gap: '4px', alignSelf: 'stretch' }, k.text('Friends this week', 14, { fontWeight: 700, marginBottom: '4px' }),
          rank('1', 'MD', '#be185d', 'Maya', '2,410 pts'), rank('2', 'PS', '#334155', 'Pratik', '2,180 pts', true))),
      k.row({ height: '76px', paddingInline: '28px', paddingBottom: '12px', alignSelf: 'stretch', justifyContent: 'space-between', borderTop: `1px solid ${t.line}`, backgroundColor: '#0A0A0A' },
        k.icon('home', 22, '#C6FF3D'), k.icon(I.dumbbell, 22, t.muted),
        k.is('maybe', k.row({ width: '52px', height: '52px', borderRadius: '999px', backgroundColor: '#C6FF3D', justifyContent: 'center', marginTop: '-20px', boxShadow: '0 8px 24px rgba(198,255,61,0.35)' }, k.icon('plus', 24, '#0A0A0A'))),
        k.icon(I.chat, 22, t.muted), k.icon('user', 22, t.muted)));
  });
}

// 33. A landing hero drawn by hand: every layer placed absolutely, buttons and
// the email box made of a Rectangle with words laid on top, tags made the same
// way, and an announcement pill that links to a post.
function handDrawn() {
  return frame('Landing hero, drawn with shapes', 1280, 800, themes.light, (k) => {
    const t = k.t;
    const at = (x: number, y: number, w?: number, h?: number) => ({ position: 'absolute', left: `${x}px`, top: `${y}px`, ...(w ? { width: `${w}px` } : {}), ...(h ? { height: `${h}px` } : {}) });
    const words = (w: string, x: number, y: number, size: number, style: object = {}) => k.text(w, size, { ...at(x, y), ...style });
    const shape = (x: number, y: number, w: number, h: number, look: object) => k.name('Rectangle', k.box({ ...at(x, y, w, h), ...look }));
    const group = (x: number, y: number, w: number, h: number, ...kids: string[]) => k.box({ ...at(x, y, w, h) }, ...kids);
    const tagShape = (w: string, x: number, y: number, width: number, bg: string, fg: string) => k.name('Tag', group(x, y, width, 24, shape(0, 0, width, 24, { borderRadius: '999px', backgroundColor: bg }), words(w, 10, 3, 12, { color: fg, fontWeight: 600 })));
    const featureCard = (x: number, title: string, body: string, extra: string) => k.name('Card', group(x, 600, 368, 160,
      shape(0, 0, 368, 160, { borderRadius: '16px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }),
      words(title, 24, 24, 17, { fontWeight: 600 }), k.text(body, 14, { ...at(24, 56, 320), whiteSpace: 'normal', color: t.muted, lineHeight: '22px' }), extra));
    return k.box({ position: 'relative', width: '1280px', height: '800px', flexShrink: 0, backgroundImage: 'radial-gradient(ellipse at 50% 0%, #eef2ff 0%, #ffffff 55%)' },
      shape(0, 0, 1280, 72, { borderBottom: `1px solid ${t.line}`, backgroundColor: 'rgba(255,255,255,0.7)' }),
      shape(48, 24, 24, 24, { borderRadius: '999px', backgroundImage: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }),
      words('Northstar', 80, 23, 18, { fontWeight: 700 }),
      words('Features', 488, 25, 15, { color: t.muted }), words('Pricing', 584, 25, 15, { color: t.muted }), words('Changelog', 670, 25, 15, { color: t.muted }),
      words('Log in', 1018, 25, 15, { fontWeight: 500 }),
      k.name('Button', k.is('button', group(1090, 16, 142, 40, shape(0, 0, 142, 40, { borderRadius: '999px', backgroundColor: '#111827' }), words('Get started', 29, 9, 15, { color: '#ffffff', fontWeight: 600 })))),
      k.is('maybe', k.name('Frame', group(468, 132, 344, 34,
        shape(0, 0, 344, 34, { borderRadius: '999px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }),
        shape(5, 5, 44, 24, { borderRadius: '999px', backgroundColor: '#4f46e5' }), words('New', 14, 7, 12, { color: '#ffffff', fontWeight: 600 }),
        words('Northstar 2.0 is here. Read the post', 60, 8, 13, { color: t.text }), k.icon('arrowRight', 14, t.muted, at(318, 10))))),
      k.text('Ship the design, not the handoff', 64, { ...at(190, 190, 900), whiteSpace: 'normal', textAlign: 'center', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: '72px' }),
      k.text('Northstar turns your frames into a live prototype your team can click, comment on and ship from.', 18, { ...at(340, 350, 600), whiteSpace: 'normal', textAlign: 'center', color: t.muted, lineHeight: '28px' }),
      k.name('Input', k.is('email', group(388, 436, 344, 52,
        shape(0, 0, 344, 52, { borderRadius: '12px', border: '1px solid #d1d5db', backgroundColor: '#ffffff' }),
        k.icon('mail', 18, t.faint, at(16, 17)), words('Work email', 46, 15, 16, { color: t.faint })))),
      k.name('Button', k.is('button', group(744, 436, 152, 52,
        shape(0, 0, 152, 52, { borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 8px 20px rgba(79,70,229,0.35)' }),
        words('Join waitlist', 28, 15, 16, { color: '#ffffff', fontWeight: 600 })))),
      k.name('Button', k.is('button', group(560, 508, 164, 40,
        shape(0, 0, 164, 40, { borderRadius: '999px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }),
        shape(8, 8, 24, 24, { borderRadius: '999px', backgroundColor: '#111827' }), k.icon('play', 10, '#ffffff', at(15, 15)),
        words('Watch the demo', 42, 10, 14, { fontWeight: 500 })))),
      group(512, 560, 256, 24, ...[['AM', '#2563eb'], ['LP', '#16a34a'], ['KW', '#7c3aed']].map(([i, c], n) => av(k, i, c, '#ffffff', 24, { ...at(n * 16, 0), border: '2px solid #ffffff' })),
        words('Join 4,200 designers', 64, 2, 14, { color: t.muted })),
      tagShape('Backed by Y Combinator', 1040, 100, 176, '#ffedd5', '#c2410c'),
      featureCard(48, 'Live prototypes', 'Every frame you draw becomes a page you can click through, right away.', tagShape('Live', 290, 22, 54, '#dcfce7', '#166534')),
      featureCard(456, 'Comments on the real thing', 'Pin feedback to the exact layer. Resolve it when the fix lands.',
        k.box({ ...at(24, 112, 320, 28) }, k.name('Chip', group(0, 0, 70, 28, shape(0, 0, 70, 28, { borderRadius: '999px', backgroundColor: '#111827' }), words('Design', 14, 5, 13, { color: '#ffffff' }))),
          k.name('Chip', group(78, 0, 60, 28, shape(0, 0, 60, 28, { borderRadius: '999px', border: `1px solid ${t.line}` }), words('Code', 15, 5, 13))))),
      featureCard(864, 'Handoff without the handoff', 'Engineers read the same frames you do, with real values.', tagShape('Coming soon', 24, 116, 98, '#fef3c7', '#92400e')));
  });
}
