// Blind set 3, written without reading the detector. Spec sheets that put every
// state of a control side by side (with tags, chips and toggles drawn at the
// same sizes), read-only pages that look editable, composite inputs, marketing
// pages, overlays, and frames named the way designers name layers in Paper.
import { frame, themes, makeKit, type Theme, type Want } from './detect-kit';

type K = ReturnType<typeof makeKit>;
const px = (n: number) => `${n}px`;
const RED = '#dc2626', GREEN = '#16a34a', AMBER = '#d97706';
const MONO = 'JetBrains Mono, Menlo, monospace';

const ink: Theme = { bg: '#f7f7f5', text: '#14161a', muted: '#5f6670', faint: '#9aa1ab', line: '#dcdfe3', field: '#ffffff', primary: '#e4572e', onPrimary: '#ffffff', soft: '#ecebe7', font: 'Söhne, Helvetica, Arial, sans-serif' };
const midnight: Theme = { bg: '#0b0a14', text: '#ecebf5', muted: '#9b98b3', faint: '#5f5c75', line: '#2a2740', field: '#13121f', primary: '#8b5cf6', onPrimary: '#ffffff', soft: '#1d1b2e', font: 'Satoshi, Inter, sans-serif' };
const sage: Theme = { bg: '#f3f5ef', text: '#1d261d', muted: '#5b6657', faint: '#94a08f', line: '#d7ddd0', field: '#ffffff', primary: '#2f6b3a', onPrimary: '#ffffff', soft: '#e6eadf', font: 'Fraunces, Georgia, serif' };
const paper: Theme = { bg: '#efece4', text: '#22201c', muted: '#6d685e', faint: '#a59f92', line: '#dcd7cb', field: '#ffffff', primary: '#1f4f46', onPrimary: '#ffffff', soft: '#f5f2ea', font: 'IBM Plex Sans, Arial, sans-serif' };
const mint: Theme = { bg: '#effaf5', text: '#0f2e22', muted: '#4d6b5e', faint: '#8aa598', line: '#cfe5da', field: '#ffffff', primary: '#0f766e', onPrimary: '#ffffff', soft: '#dcf1e7', font: 'DM Sans, Arial, sans-serif' };
const lavender: Theme = { bg: '#f6f4fe', text: '#211c3a', muted: '#6b6588', faint: '#a39fbb', line: '#dedaf0', field: '#ffffff', primary: '#5b4bdb', onPrimary: '#ffffff', soft: '#ebe7fb', font: 'Manrope, Arial, sans-serif' };
const kiosk: Theme = { bg: '#000000', text: '#ffffff', muted: '#b3b3b3', faint: '#6e6e6e', line: '#3a3a3a', field: '#111111', primary: '#ffd400', onPrimary: '#000000', soft: '#1f1f1f', font: 'Atkinson Hyperlegible, Arial, sans-serif' };
const graphite: Theme = { bg: '#16171a', text: '#e8e9ec', muted: '#9a9ca3', faint: '#62646b', line: '#2c2e33', field: '#1f2024', primary: '#22c55e', onPrimary: '#06210f', soft: '#25272c', font: 'Inter, Arial, sans-serif' };

// Extra icon drawings, passed to k.icon as raw paths.
const P = {
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />',
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  minus: '<path d="M5 12h14" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="m16 6-4-4-4 4" /><path d="M12 2v13" />',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" />',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />',
  grip: '<path d="M21 15 15 21" /><path d="M21 8 8 21" />',
  truck: '<path d="M10 17h4V5H2v12h3" /><path d="M20 17h2v-3.3a4 4 0 0 0-1.2-2.9L19 9h-5v8h1" /><circle cx="7.5" cy="17.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" />',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" />',
  clip: '<path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /><path d="M16 3.1a4 4 0 0 1 0 7.8" />',
  chart: '<path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" />',
  code: '<path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" />',
  layers: '<path d="m12 2 10 5-10 5L2 7z" /><path d="m2 17 10 5 10-5" /><path d="m2 12 10 5 10-5" />',
  external: '<path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
  help: '<circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" />',
  video: '<path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" />',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />',
  printer: '<path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect width="12" height="8" x="6" y="14" />',
  smile: '<circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" />',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />',
  hash: '<path d="M4 9h16" /><path d="M4 15h16" /><path d="M10 3 8 21" /><path d="M16 3l-2 18" />',
  arrowDown: '<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />',
  key: '<circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" />',
  laptop: '<rect width="18" height="12" x="3" y="4" rx="2" /><path d="M2 20h20" />',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2" /><path d="M12 18h.01" />',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" /><path d="M2 21c0-3 1.9-5.4 5.1-6" />',
};

// Shared drawing helpers. Each frame builds most of its own parts by hand.
const grow = (k: K) => k.box({ flexGrow: 1 });
const hr = (k: K, color?: string, style: object = {}) => k.box({ height: '1px', alignSelf: 'stretch', backgroundColor: color ?? k.t.line, flexShrink: 0, ...style });
const para = (k: K, words: string, size = 14, style: object = {}) => k.text(words, size, { whiteSpace: 'normal', color: k.t.muted, flexShrink: 1, ...style });

type Fld = { w?: string, h?: number, r?: number, line?: string, bg?: string, ring?: string, value?: string, ph?: string, lead?: string, trail?: string, trailColor?: string, caret?: boolean, color?: string, padX?: number, size?: number, start?: string, end?: string, style?: object, font?: string };
function fld(k: K, o: Fld = {}) {
  const t = k.t, size = o.size ?? 14;
  const caret = o.caret ? k.box({ width: '1.5px', height: px(Math.round(size * 1.3)), backgroundColor: t.primary, flexShrink: 0 }) : '';
  const font = o.font ? { fontFamily: o.font } : {};
  const words = o.value !== undefined ? k.text(o.value, size, { color: o.color ?? t.text, ...font }) : o.ph ? k.text(o.ph, size, { color: t.faint, ...font }) : '';
  return k.row({ height: px(o.h ?? 40), gap: '8px', paddingInline: px(o.padX ?? 12), borderRadius: px(o.r ?? 8), border: o.line === 'none' ? undefined : `1px solid ${o.line ?? t.line}`, backgroundColor: o.bg ?? t.field, boxShadow: o.ring, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...(o.style ?? {}) },
    o.start ?? '', o.lead ? k.icon(o.lead, 16, t.muted) : '', o.value !== undefined ? words + caret : caret + words, grow(k), o.end ?? '', o.trail ? k.icon(o.trail, 16, o.trailColor ?? t.muted) : '');
}

type Btn = { h?: number, padX?: number, r?: number, bg?: string, color?: string, line?: string, size?: number, weight?: number, lead?: string, trail?: string, w?: string, ring?: string, style?: object, gap?: number, spin?: boolean };
function btn(k: K, words: string, o: Btn = {}) {
  const t = k.t, color = o.color ?? t.onPrimary, size = o.size ?? 14;
  return k.row({ height: px(o.h ?? 40), paddingInline: px(o.padX ?? 16), gap: px(o.gap ?? 8), justifyContent: 'center', borderRadius: px(o.r ?? 8), backgroundColor: o.bg ?? t.primary, border: o.line ? `1px solid ${o.line}` : undefined, boxShadow: o.ring, flexShrink: 0, ...(o.w ? { width: o.w } : {}), ...(o.style ?? {}) },
    o.spin ? k.icon('spinner', size + 2, color) : '', o.lead ? k.icon(o.lead, size + 2, color) : '', words ? k.text(words, size, { color, fontWeight: o.weight ?? 600 }) : '', o.trail ? k.icon(o.trail, size + 2, color) : '');
}

type Pill = { h?: number, padX?: number, r?: number, bg?: string, color?: string, line?: string, size?: number, weight?: number, lead?: string, trail?: string, dot?: string, style?: object };
function pill(k: K, words: string, o: Pill = {}) {
  const color = o.color ?? k.t.text, size = o.size ?? 12;
  return k.row({ height: px(o.h ?? 24), paddingInline: px(o.padX ?? 10), gap: '6px', justifyContent: 'center', borderRadius: px(o.r ?? 999), backgroundColor: o.bg ?? k.t.soft, border: o.line ? `1px solid ${o.line}` : undefined, flexShrink: 0, ...(o.style ?? {}) },
    o.dot ? k.box({ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: o.dot, flexShrink: 0 }) : '',
    o.lead ? k.icon(o.lead, size + 2, color) : '', k.text(words, size, { color, fontWeight: o.weight ?? 500 }), o.trail ? k.icon(o.trail, size + 1, color) : '');
}

function iconBtn(k: K, shape: string, o: { s?: number, r?: number, bg?: string, line?: string, color?: string, i?: number, style?: object } = {}) {
  const s = o.s ?? 36;
  return k.row({ width: px(s), height: px(s), justifyContent: 'center', borderRadius: px(o.r ?? 8), backgroundColor: o.bg ?? 'transparent', border: o.line ? `1px solid ${o.line}` : undefined, flexShrink: 0, ...(o.style ?? {}) }, k.icon(shape, o.i ?? 16, o.color ?? k.t.muted));
}

function area(k: K, o: { w?: string, h?: number, ph?: string, value?: string, line?: string, ring?: string, bg?: string, color?: string, r?: number } = {}) {
  const t = k.t;
  return k.col({ height: px(o.h ?? 88), padding: '10px 12px', gap: '4px', border: `1px solid ${o.line ?? t.line}`, borderRadius: px(o.r ?? 8), backgroundColor: o.bg ?? t.field, boxShadow: o.ring, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }) },
    o.value ? k.text(o.value, 14, { color: o.color ?? t.text, whiteSpace: 'normal' }) : k.text(o.ph ?? 'Write something', 14, { color: t.faint, whiteSpace: 'normal' }),
    grow(k), k.row({ justifyContent: 'flex-end' }, k.icon(P.grip, 10, t.faint)));
}

// 1. A design-system page: one text input in every state, then sizes and tokens.
const inputStates = () => frame('Text input / States', 1440, 900, themes.light, (k) => {
  const t = k.t, W = '150px';
  const ring = (c: string) => `0 0 0 3px ${c}`;
  const blue = ring('rgba(37,99,235,0.22)'), redRing = ring('rgba(220,38,38,0.15)');
  const mark = (n: string, kind: Want, html: string) => k.name(n, k.is(kind, html));
  const msg = (words: string, color: string) => k.row({ gap: '4px' }, k.icon('info', 12, color), k.text(words, 12, { color }));
  const cell = (...kids: string[]) => k.col({ width: W, gap: '6px', flexShrink: 0 }, ...kids);
  const none = () => cell(k.row({ height: '40px' }, k.text('—', 14, { color: t.faint })));
  const line = (label: string, ...cells: string[]) => k.row({ gap: '10px', alignItems: 'flex-start' }, k.box({ width: '96px', flexShrink: 0, paddingTop: '10px' }, k.text(label, 13, { fontWeight: 600 })), ...cells);
  const cols = ['Default', 'Hover', 'Focus', 'Filled', 'Error', 'Success', 'Disabled', 'Read-only'];
  const header = k.row({ gap: '10px' }, k.box({ width: '96px', flexShrink: 0 }), ...cols.map((c) => k.box({ width: W, flexShrink: 0 }, k.text(c.toUpperCase(), 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.06em' }))));
  const e = { w: W, lead: 'mail' };
  const email = line('Email',
    cell(mark('Input/Email/Default', 'email', fld(k, { ...e, ph: 'you@work.com' }))),
    cell(mark('Input/Email/Hover', 'email', fld(k, { ...e, ph: 'you@work.com', line: '#9ca3af' }))),
    cell(mark('Input/Email/Focus', 'email', fld(k, { ...e, ph: 'you@work.com', caret: true, line: t.primary, ring: blue }))),
    cell(mark('Input/Email/Filled', 'email', fld(k, { ...e, value: 'ada@lovelace.io' }))),
    cell(mark('Input/Email/Error', 'email', fld(k, { ...e, value: 'ada@lovelace', line: RED, ring: redRing })), msg('Enter a valid email', RED)),
    cell(mark('Input/Email/Success', 'email', fld(k, { ...e, value: 'ada@lovelace.io', line: GREEN, trail: 'check', trailColor: GREEN })), msg('Looks good', GREEN)),
    cell(mark('Input/Email/Disabled', 'maybe', fld(k, { ...e, value: 'ada@lovelace.io', color: t.faint, bg: t.soft }))),
    cell(mark('Input/Email/Read-only', 'maybe', fld(k, { w: W, lead: 'lock', value: 'ada@lovelace.io', bg: '#f9fafb', line: 'none' }))),
  );
  const eye = (s = 'eye') => k.is('eye', k.icon(s, 16, t.muted));
  const p = { w: W, lead: 'lock' };
  const password = line('Password',
    cell(mark('Input/Password/Default', 'password', fld(k, { ...p, ph: 'Password', end: eye() }))),
    cell(mark('Input/Password/Hover', 'password', fld(k, { ...p, ph: 'Password', line: '#9ca3af', end: eye() }))),
    cell(mark('Input/Password/Focus', 'password', fld(k, { ...p, caret: true, line: t.primary, ring: blue, end: eye() }))),
    cell(mark('Input/Password/Filled', 'password', fld(k, { ...p, value: '••••••••••', end: eye('eyeOff') }))),
    cell(mark('Input/Password/Error', 'password', fld(k, { ...p, value: '•••••', line: RED, ring: redRing, end: eye() })), msg('At least 8 characters', RED)),
    cell(mark('Input/Password/Success', 'password', fld(k, { ...p, value: '•••••••••', line: GREEN, end: eye() })), msg('Strong password', GREEN)),
    cell(mark('Input/Password/Disabled', 'maybe', fld(k, { ...p, value: '••••••••', color: t.faint, bg: t.soft }))),
    none(),
  );
  const s = { w: W, lead: 'search', r: 999 };
  const search = line('Search',
    cell(mark('Input/Search/Default', 'search', fld(k, { ...s, ph: 'Search' }))),
    cell(mark('Input/Search/Hover', 'search', fld(k, { ...s, ph: 'Search', line: '#9ca3af', bg: '#f9fafb' }))),
    cell(mark('Input/Search/Focus', 'search', fld(k, { ...s, value: 'inv', caret: true, line: t.primary, ring: blue, trail: 'x' }))),
    cell(mark('Input/Search/Filled', 'search', fld(k, { ...s, value: 'INV-2041', trail: 'x' }))),
    cell(mark('Input/Search/Loading', 'search', fld(k, { ...s, value: 'INV-20', end: k.icon('spinner', 16, t.primary) })), k.text('Searching…', 12, { color: t.muted })),
    none(),
    cell(mark('Input/Search/Disabled', 'maybe', fld(k, { ...s, ph: 'Search', bg: t.soft }))),
    none(),
  );
  const a = { w: W };
  const textarea = line('Textarea',
    cell(mark('Textarea/Default', 'maybe', area(k, { ...a, ph: 'Add a note for the courier' }))),
    cell(mark('Textarea/Hover', 'maybe', area(k, { ...a, ph: 'Add a note for the courier', line: '#9ca3af' }))),
    cell(mark('Textarea/Focus', 'maybe', area(k, { ...a, value: 'Leave it with', line: t.primary, ring: blue }))),
    cell(mark('Textarea/Filled', 'maybe', area(k, { ...a, value: 'Leave it with the concierge, please.' }))),
    cell(mark('Textarea/Error', 'maybe', area(k, { ...a, value: 'Ring twice', line: RED, ring: redRing })), msg('Too short', RED)),
    none(),
    cell(mark('Textarea/Disabled', 'maybe', area(k, { ...a, ph: 'Add a note for the courier', bg: t.soft }))),
    none(),
  );
  const sizes = k.row({ gap: '24px', alignItems: 'flex-end' },
    ...([['Small', 32, 13], ['Medium', 40, 14], ['Large', 48, 16]] as const).map(([n, h, z]) => k.col({ gap: '6px', width: '220px' }, k.text(`${n} · ${h}`, 12, { color: t.muted }), mark(`Input/Size/${n}`, 'field', fld(k, { h, size: z, ph: 'Company name', w: '220px' })))));
  const token = (name: string, hex: string) => k.name('Token/Chip', k.row({ height: '32px', gap: '8px', paddingInline: '8px', borderRadius: '6px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', flexShrink: 0 }, k.box({ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: hex, border: '1px solid rgba(0,0,0,0.08)' }), k.text(name, 12, { fontFamily: MONO }), k.text(hex, 12, { fontFamily: MONO, color: t.muted })));
  return k.col({ padding: '32px', gap: '22px', flexGrow: 1 },
    k.row({ alignSelf: 'stretch', gap: '12px' },
      k.col({ gap: '4px' }, k.text('Text input', 28, { fontWeight: 700 }), k.text('Single-line field for short answers. Three sizes, eight states.', 14, { color: t.muted })),
      grow(k),
      k.name('Tag/Version', pill(k, 'v2.3', { h: 24, r: 6, bg: '#ffffff', line: t.line, color: t.muted })),
      k.name('Tag/Success', pill(k, 'Stable', { h: 24, r: 6, bg: '#dcfce7', color: '#15803d', dot: GREEN })),
      k.row({ gap: '4px' }, k.text('Open in Storybook', 14, { color: t.primary, fontWeight: 500 }), k.icon(P.external, 14, t.primary))),
    hr(k), header, email, password, search, textarea, hr(k),
    k.text('Sizes', 15, { fontWeight: 600 }), sizes,
    k.text('Tokens', 15, { fontWeight: 600 }),
    k.row({ gap: '10px' }, token('border/default', '#E5E7EB'), token('border/hover', '#9CA3AF'), token('border/focus', '#2563EB'), token('border/error', '#DC2626'), token('surface/disabled', '#F3F4F6')));
});

// 2. Buttons in every state, plus links and icon buttons drawn in the same grid.
const buttonStates = () => frame('Button / States', 1280, 780, themes.dark, (k) => {
  const t = k.t, W = '170px';
  const cols = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'];
  const cell = (...kids: string[]) => k.row({ width: W, height: '48px', flexShrink: 0 }, ...kids);
  const line = (label: string, ...cells: string[]) => k.row({ gap: '12px' }, k.box({ width: '110px', flexShrink: 0 }, k.text(label, 13, { color: t.muted, fontWeight: 500 })), ...cells);
  const focus = `0 0 0 2px ${t.bg}, 0 0 0 4px #6d94ff`;
  type V = { name: string, words: string, bg: string, hover: string, press: string, color: string, line?: string, dis: string };
  const vs: V[] = [
    { name: 'Primary', words: 'Save changes', bg: t.primary, hover: '#2b5cf2', press: '#0e37b3', color: '#ffffff', dis: '#1c2233' },
    { name: 'Secondary', words: 'Export', bg: t.field, hover: '#1a1d21', press: '#0c0d0f', color: t.text, line: t.line, dis: t.field },
    { name: 'Tertiary', words: 'Cancel', bg: 'transparent', hover: t.soft, press: '#2a2d31', color: t.text, dis: 'transparent' },
    { name: 'Destructive', words: 'Delete', bg: '#dc2626', hover: '#ef4444', press: '#b91c1c', color: '#ffffff', dis: '#2a1414' },
  ];
  const rows = vs.map((v) => {
    const b = { color: v.color, line: v.line, padX: 18 };
    const m = (state: string, kind: Want, html: string) => k.name(`Button/${v.name}/${state}`, k.is(kind, html));
    return line(v.name,
      cell(m('Default', 'button', btn(k, v.words, { ...b, bg: v.bg }))),
      cell(m('Hover', 'button', btn(k, v.words, { ...b, bg: v.hover }))),
      cell(m('Pressed', 'button', btn(k, v.words, { ...b, bg: v.press, style: { transform: 'scale(0.98)' } }))),
      cell(m('Focus', 'button', btn(k, v.words, { ...b, bg: v.bg, ring: focus }))),
      cell(m('Disabled', 'maybe', btn(k, v.words, { ...b, bg: v.dis, color: t.faint, line: v.line ? '#1f2226' : undefined }))),
      cell(m('Loading', 'maybe', btn(k, v.name === 'Destructive' ? 'Deleting…' : 'Saving…', { ...b, bg: v.bg, spin: true, style: { opacity: 0.75 } }))));
  });
  const link = (color: string, under = false, box: object = {}) => k.row({ gap: '6px', ...box }, k.text('View details', 14, { color, fontWeight: 500, textDecoration: under ? 'underline' : 'none' }), k.icon('arrowRight', 14, color));
  const links = line('Link',
    cell(k.name('Link/Default', link('#7da2ff'))),
    cell(k.name('Link/Hover', link('#a5bfff', true))),
    cell(k.name('Link/Pressed', link('#5b84f0', true))),
    cell(k.name('Link/Focus', link('#7da2ff', false, { borderRadius: '4px', boxShadow: '0 0 0 2px #6d94ff', paddingInline: '2px' }))),
    cell(k.name('Link/Disabled', link(t.faint))),
    cell(k.text('—', 14, { color: t.faint })));
  const ib = (state: string, o: object) => k.name(`IconButton/${state}`, k.is('maybe', iconBtn(k, 'plus', { s: 40, color: t.text, line: t.line, bg: t.field, ...o })));
  const icons = line('Icon only',
    cell(ib('Default', {})), cell(ib('Hover', { bg: t.soft })), cell(ib('Pressed', { bg: '#2a2d31' })),
    cell(ib('Focus', { style: { boxShadow: focus } })), cell(ib('Disabled', { color: t.faint })), cell(k.text('—', 14, { color: t.faint })));
  const split = k.name('Button/Split', k.row({ flexShrink: 0 },
    k.is('button', btn(k, 'Merge pull request', { bg: '#15803d', color: '#ffffff', style: { borderRadius: '8px 0 0 8px' } })),
    k.box({ width: '1px', height: '40px', backgroundColor: '#0f5c2c' }),
    k.is('maybe', iconBtn(k, 'chevronDown', { s: 40, bg: '#15803d', color: '#ffffff', style: { borderRadius: '0 8px 8px 0' } }))));
  return k.col({ padding: '36px 40px', gap: '18px', flexGrow: 1 },
    k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('Button', 28, { fontWeight: 700 }), k.name('Tag/Version', pill(k, '4 variants · 6 states', { h: 24, r: 6, bg: t.soft, color: t.muted })), grow(k), k.text('Last updated Nov 28', 13, { color: t.faint })),
    hr(k),
    k.row({ gap: '12px' }, k.box({ width: '110px', flexShrink: 0 }), ...cols.map((c) => k.box({ width: W, flexShrink: 0 }, k.text(c, 12, { color: t.faint, fontWeight: 600 })))),
    ...rows, links, icons, hr(k),
    k.text('Sizes and shapes', 15, { fontWeight: 600 }),
    k.row({ gap: '16px' },
      k.name('Button/Primary/Small', k.is('button', btn(k, 'Button', { h: 32, padX: 12, size: 13 }))),
      k.name('Button/Primary/Medium', k.is('button', btn(k, 'Button'))),
      k.name('Button/Primary/Large', k.is('button', btn(k, 'New project', { h: 48, padX: 20, size: 15, lead: 'plus' }))),
      k.name('Button/Primary/Block', k.is('button', btn(k, 'Continue', { h: 44, w: '300px' }))),
      split));
});

// 3. The same grid for things that only look like buttons: same heights, same radii.
const lookalikeStates = () => frame('Tags, chips and toggles / States', 1280, 860, themes.light, (k) => {
  const t = k.t, W = '150px';
  const cell = (...kids: string[]) => k.row({ width: W, height: '40px', flexShrink: 0 }, ...kids);
  const line = (label: string, ...cells: string[]) => k.row({ gap: '12px' }, k.box({ width: '130px', flexShrink: 0 }, k.text(label, 13, { fontWeight: 600 })), ...cells);
  const head = (cols: string[]) => k.row({ gap: '12px', paddingTop: '6px' }, k.box({ width: '130px', flexShrink: 0 }), ...cols.map((c) => k.box({ width: W, flexShrink: 0 }, k.text(c, 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.04em' }))));
  const sm = { h: 32, r: 6, padX: 12, size: 13 };
  const reference = line('Button / Small',
    cell(k.name('Button/Primary/Small', k.is('button', btn(k, 'Approve', sm)))),
    cell(k.name('Button/Primary/Small/Hover', k.is('button', btn(k, 'Approve', { ...sm, bg: '#1d4ed8' })))),
    cell(k.name('Button/Primary/Small/Pressed', k.is('button', btn(k, 'Approve', { ...sm, bg: '#1e40af', style: { boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)' } })))),
    cell(k.name('Button/Primary/Small/Focus', k.is('button', btn(k, 'Approve', { ...sm, ring: '0 0 0 2px #ffffff, 0 0 0 4px #93c5fd' })))),
    cell(k.name('Button/Primary/Small/Disabled', k.is('maybe', btn(k, 'Approve', { ...sm, bg: '#e5e7eb', color: '#9ca3af' })))),
    cell(k.name('Button/Primary/Small/Loading', k.is('maybe', btn(k, 'Approving', { ...sm, spin: true, style: { opacity: 0.8 } })))));
  const status = line('Tag / Status',
    cell(k.name('Tag/Success/Solid', pill(k, 'Approved', { ...sm, bg: GREEN, color: '#ffffff', weight: 600 }))),
    cell(k.name('Tag/Warning/Solid', pill(k, 'Pending', { ...sm, bg: '#f59e0b', color: '#ffffff', weight: 600 }))),
    cell(k.name('Tag/Error/Solid', pill(k, 'Rejected', { ...sm, bg: RED, color: '#ffffff', weight: 600 }))),
    cell(k.name('Tag/Neutral/Outline', pill(k, 'Draft', { ...sm, bg: '#ffffff', line: t.line, color: t.text }))),
    cell(k.name('Tag/Info/Soft', pill(k, 'In review', { ...sm, bg: '#dbeafe', color: '#1d4ed8', dot: '#2563eb' }))),
    cell(k.name('Tag/Primary/Solid', pill(k, 'Featured', { ...sm, bg: t.primary, color: '#ffffff', weight: 600, lead: 'star' }))));
  const ch = (o: Pill = {}) => ({ h: 32, r: 999, padX: 12, size: 13, line: t.line, bg: '#ffffff', color: t.text, ...o });
  const chips = line('Chip / Filter',
    cell(k.name('Chip/Default', pill(k, 'Remote', ch()))),
    cell(k.name('Chip/Hover', pill(k, 'Remote', ch({ bg: '#f3f4f6', line: '#d1d5db' })))),
    cell(k.name('Chip/Selected', pill(k, 'Remote', ch({ bg: '#111827', color: '#ffffff', line: undefined, lead: 'check' })))),
    cell(k.name('Chip/Focus', pill(k, 'Remote', ch({ style: { boxShadow: '0 0 0 2px #ffffff, 0 0 0 4px #93c5fd' } })))),
    cell(k.name('Chip/Disabled', pill(k, 'Remote', ch({ color: '#9ca3af', bg: '#f9fafb' })))),
    cell(k.name('Chip/Removable', pill(k, 'Remote', ch({ bg: '#eef2ff', line: '#c7d2fe', color: '#3730a3', trail: 'x' })))));
  const sw = (on: boolean, o: { ring?: string, off?: boolean } = {}) => k.name(on ? 'Toggle/On' : 'Toggle/Off', k.row({ gap: '8px' },
    k.row({ width: '40px', height: '24px', padding: '2px', borderRadius: '999px', backgroundColor: o.off ? (on ? '#bfdbfe' : '#f3f4f6') : on ? t.primary : '#d1d5db', justifyContent: on ? 'flex-end' : 'flex-start', boxShadow: o.ring, flexShrink: 0 },
      k.box({ width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' })),
    k.text('Auto-save', 13, { color: o.off ? t.faint : t.text })));
  const toggles = line('Toggle',
    cell(sw(false)), cell(sw(true)), cell(sw(true, { ring: '0 0 0 4px rgba(37,99,235,0.15)' })), cell(sw(true, { ring: '0 0 0 2px #ffffff, 0 0 0 4px #93c5fd' })), cell(sw(false, { off: true })), cell(sw(true, { off: true })));
  const seg = (sel: number, off = false) => k.name('Segmented', k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: '#f3f4f6', flexShrink: 0 },
    ...['List', 'Board'].map((w, i) => k.row({ height: '28px', paddingInline: '14px', justifyContent: 'center', borderRadius: '6px', backgroundColor: i === sel ? '#ffffff' : 'transparent', boxShadow: i === sel ? '0 1px 2px rgba(0,0,0,0.12)' : undefined }, k.text(w, 13, { color: off ? t.faint : i === sel ? t.text : t.muted, fontWeight: 500 })))));
  const segs = line('Segmented', cell(seg(0)), cell(seg(1)), cell(seg(-1)), cell(k.name('Segmented/Focus', k.box({ borderRadius: '10px', boxShadow: '0 0 0 2px #93c5fd' }, seg(0)))), cell(seg(0, true)), cell(k.text('—', 14, { color: t.faint })));
  const badges = line('Badge',
    cell(k.name('Badge/Count', pill(k, '3', { h: 20, padX: 6, size: 11, bg: RED, color: '#ffffff', weight: 700 }))),
    cell(k.name('Badge/Count', pill(k, '99+', { h: 20, padX: 6, size: 11, bg: t.primary, color: '#ffffff', weight: 700 }))),
    cell(k.name('Badge/New', pill(k, 'New', { h: 20, padX: 7, r: 4, size: 11, bg: '#dcfce7', color: '#15803d', weight: 600 }))),
    cell(k.name('Badge/Beta', pill(k, 'Beta', { h: 20, padX: 7, r: 4, size: 11, bg: '#ffffff', line: '#c4b5fd', color: '#6d28d9', weight: 600 }))),
    cell(k.name('Badge/Pro', pill(k, 'PRO', { h: 20, padX: 7, r: 4, size: 10, bg: '#111827', color: '#ffffff', weight: 700 }))),
    cell(k.name('Badge/Dot', k.row({ gap: '6px' }, k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: GREEN }), k.text('Online', 13)))));
  const pair = line('Same size',
    cell(k.name('Button/Soft/Small', k.is('button', btn(k, 'Assign', { ...sm, bg: '#dbeafe', color: '#1d4ed8', lead: 'user' })))),
    cell(k.name('Tag/Info/Soft', pill(k, 'Assigned', { ...sm, bg: '#dbeafe', color: '#1d4ed8', lead: 'user' }))),
    cell(k.name('Button/Outline/Small', k.is('button', btn(k, 'Share', { ...sm, bg: '#ffffff', color: t.text, line: t.line, lead: P.share })))),
    cell(k.name('Tag/Neutral/Outline', pill(k, 'Shared', { ...sm, bg: '#ffffff', color: t.text, line: t.line, lead: P.users }))),
    cell(k.name('Button/Danger/Small', k.is('button', btn(k, 'Revoke', { ...sm, bg: RED })))),
    cell(k.name('Tag/Error/Solid', pill(k, 'Revoked', { ...sm, bg: RED, color: '#ffffff', weight: 600 }))));
  return k.col({ padding: '36px 40px', gap: '14px', flexGrow: 1 },
    k.col({ gap: '4px' }, k.text('Status and selection', 26, { fontWeight: 700 }), k.text('Tags, chips and toggles share the button’s 32px height and 6px radius so rows line up.', 14, { color: t.muted })),
    hr(k),
    head(['DEFAULT', 'HOVER', 'PRESSED', 'FOCUS', 'DISABLED', 'LOADING']), reference,
    head(['SUCCESS', 'WARNING', 'ERROR', 'NEUTRAL', 'INFO', 'PRIMARY']), status,
    head(['DEFAULT', 'HOVER', 'SELECTED', 'FOCUS', 'DISABLED', 'REMOVABLE']), chips,
    head(['OFF', 'ON', 'ON · HOVER', 'ON · FOCUS', 'DISABLED OFF', 'DISABLED ON']), toggles,
    head(['FIRST', 'SECOND', 'NONE', 'FOCUS', 'DISABLED', '']), segs,
    head(['COUNT', 'COUNT', 'NEW', 'BETA', 'PRO', 'DOT']), badges,
    head(['BUTTON', 'TAG', 'BUTTON', 'TAG', 'BUTTON', 'TAG']), pair);
});

// 4. Anatomy page: callouts, redlines and do/don't cards drawn over real fields.
const anatomy = () => frame('Text input / Anatomy and sizes', 1440, 840, themes.warm, (k) => {
  const t = k.t, pink = '#ff3d7f';
  const note = (words: string, style: object) => k.row({ position: 'absolute', height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: pink, ...style }, k.text(words, 11, { color: '#ffffff', fontWeight: 600, fontFamily: 'Inter, Arial, sans-serif' }));
  const rule = (style: object) => k.box({ position: 'absolute', backgroundColor: pink, ...style });
  const big = k.box({ position: 'relative', width: '640px', height: '360px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, flexShrink: 0 },
    k.col({ position: 'absolute', left: '110px', top: '110px', width: '440px', gap: '8px' },
      k.text('Company name', 15, { fontWeight: 600 }),
      k.name('Input/Large', k.is('field', fld(k, { h: 56, size: 16, r: 10, padX: 16, ph: 'e.g. Acme Inc.', trail: 'info' }))),
      k.text('Shown on every invoice you send.', 13, { color: t.muted })),
    rule({ left: '110px', top: '140px', width: '16px', height: '56px', backgroundColor: 'rgba(255,61,127,0.18)' }),
    note('16', { left: '76px', top: '158px' }),
    rule({ left: '64px', top: '121px', width: '42px', height: '1px' }), note('Label', { left: '18px', top: '111px' }),
    rule({ left: '200px', top: '64px', width: '1px', height: '88px' }), note('Placeholder', { left: '164px', top: '44px' }),
    rule({ left: '540px', top: '168px', width: '50px', height: '1px' }), note('Icon', { left: '592px', top: '158px' }),
    rule({ left: '300px', top: '220px', width: '1px', height: '60px' }), note('Helper text', { left: '262px', top: '282px' }),
    rule({ left: '560px', top: '140px', width: '1px', height: '56px' }), note('56', { left: '566px', top: '200px' }));
  const sizeRow = (n: string, h: number, z: number) => k.row({ gap: '12px', alignSelf: 'stretch' },
    k.row({ width: '36px', height: '20px', justifyContent: 'center', borderRadius: '4px', backgroundColor: pink, flexShrink: 0 }, k.text(String(h), 11, { color: '#ffffff', fontWeight: 600, fontFamily: 'Inter, Arial, sans-serif' })),
    k.name(`Input/${n}`, k.is('field', fld(k, { h, size: z, ph: `${n} input`, w: '240px' }))));
  const sizes = k.col({ width: '320px', gap: '18px', padding: '24px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, flexShrink: 0 },
    k.text('Sizes', 16, { fontWeight: 600 }), sizeRow('Small', 32, 13), sizeRow('Medium', 40, 14), sizeRow('Large', 48, 16),
    para(k, 'Use Medium in forms. Small only in dense tables and toolbars.', 13, { width: '272px' }));
  const verdict = (ok: boolean) => k.name(ok ? 'Tag/Do' : 'Tag/Dont', pill(k, ok ? 'Do' : 'Don’t', { h: 24, r: 6, padX: 10, size: 12, bg: ok ? '#dcfce7' : '#fee2e2', color: ok ? '#15803d' : '#b91c1c', lead: ok ? 'check' : 'x', weight: 600, style: { alignSelf: 'flex-start' } }));
  const doCard = k.col({ width: '340px', padding: '20px', gap: '14px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, borderTop: `4px solid ${GREEN}`, flexShrink: 0 },
    verdict(true), k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Work email', 13, { fontWeight: 600 }), k.is('email', fld(k, { ph: 'name@company.com' }))),
    para(k, 'Keep the label visible above the field.', 13, { width: '300px' }));
  const dontCard = k.col({ width: '340px', padding: '20px', gap: '14px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, borderTop: `4px solid ${RED}`, flexShrink: 0 },
    verdict(false), k.is('email', fld(k, { ph: 'Work email' })),
    para(k, 'Don’t use the placeholder as the label. It disappears as soon as you type.', 13, { width: '300px' }));
  const pos = (title: string, body: string) => k.col({ width: '420px', padding: '20px', gap: '14px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, flexShrink: 0 }, k.text(title, 13, { color: t.muted, fontWeight: 600, letterSpacing: '0.05em' }), body);
  const floating = k.box({ position: 'relative', height: '52px', display: 'flex', alignItems: 'flex-end', paddingInline: '14px', paddingBottom: '8px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' },
    k.text('Jane Cooper', 15),
    k.box({ position: 'absolute', left: '14px', top: '7px' }, k.text('Full name', 11, { color: t.muted })));
  return k.col({ padding: '40px', gap: '28px', flexGrow: 1 },
    k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('Anatomy', 30, { fontWeight: 700 }), k.name('Tag/Neutral', pill(k, 'Guideline', { h: 24, r: 6, bg: t.soft, color: t.muted })), grow(k), k.text('Text input · 3 of 7', 13, { color: t.muted })),
    k.row({ gap: '28px', alignItems: 'flex-start' }, big, sizes, k.col({ gap: '16px' }, doCard, dontCard)),
    k.row({ gap: '28px', alignItems: 'flex-start' },
      pos('LABEL ON TOP', k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Full name', 13, { fontWeight: 600 }), k.name('Input/Medium', k.is('field', fld(k, { value: 'Jane Cooper' }))))),
      pos('LABEL ON THE LEFT', k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ width: '90px', flexShrink: 0 }, k.text('Full name', 13, { fontWeight: 600 })), k.name('Input/Medium', k.is('field', fld(k, { value: 'Jane Cooper', w: '276px' }))))),
      pos('FLOATING LABEL', k.name('Input/Floating', k.is('field', floating)))));
});

// 5. Order detail: everything read-only except a few actions.
const orderDetail = () => frame('Order #10482', 1280, 980, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const card = (title: string, ...kids: string[]) => k.col({ padding: '20px', gap: '14px', borderRadius: '12px', border, backgroundColor: '#ffffff', alignSelf: 'stretch' }, k.text(title, 15, { fontWeight: 600 }), ...kids);
  const kv = (key: string, value: string, strong = false) => k.row({ alignSelf: 'stretch' }, k.text(key, 14, { color: strong ? t.text : t.muted, fontWeight: strong ? 600 : 400 }), grow(k), k.text(value, 14, { fontWeight: strong ? 600 : 400 }));
  const item = (name: string, variant: string, qty: string, price: string) => k.row({ gap: '16px', paddingBlock: '14px', borderBottom: border, alignSelf: 'stretch' },
    k.row({ width: '64px', height: '64px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#f3f4f6', flexShrink: 0 }, k.icon(P.image, 20, t.faint)),
    k.col({ gap: '4px' }, k.text(name, 14, { fontWeight: 500 }), k.text(variant, 13, { color: t.muted })),
    grow(k), k.text(qty, 14, { color: t.muted }),
    k.row({ width: '90px', justifyContent: 'flex-end', flexShrink: 0 }, k.text(price, 14, { fontWeight: 500 })));
  const event = (title: string, when: string, done: boolean, last = false) => k.row({ gap: '12px', alignItems: 'flex-start', alignSelf: 'stretch' },
    k.col({ alignItems: 'center', width: '16px', alignSelf: 'stretch', flexShrink: 0 },
      k.box({ width: '12px', height: '12px', marginTop: '4px', borderRadius: '999px', backgroundColor: done ? t.primary : '#ffffff', border: done ? undefined : `2px solid ${t.line}`, flexShrink: 0 }),
      last ? '' : k.box({ width: '2px', flexGrow: 1, minHeight: '26px', backgroundColor: done ? '#bfdbfe' : t.line })),
    k.col({ gap: '2px', paddingBottom: '12px' }, k.text(title, 14, { fontWeight: 500, color: done ? t.text : t.muted }), k.text(when, 13, { color: t.muted })));
  const top = k.col({ gap: '8px', alignSelf: 'stretch' },
    k.row({ gap: '6px' }, k.text('Orders', 13, { color: t.muted }), k.icon('chevronRight', 14, t.faint), k.text('#10482', 13, { color: t.muted })),
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.text('Order #10482', 26, { fontWeight: 700 }),
      pill(k, 'Shipped', { h: 24, r: 6, padX: 8, size: 12, bg: '#dbeafe', color: '#1d4ed8', lead: P.truck }),
      grow(k),
      k.is('button', btn(k, 'Download invoice', { bg: '#ffffff', color: t.text, line: t.line, lead: P.download })),
      k.is('button', btn(k, 'Track package', { lead: P.truck }))),
    k.text('Placed on March 2, 2026 at 4:12 PM · 3 items', 14, { color: t.muted }));
  const left = k.col({ gap: '20px', flexGrow: 1 },
    card('Items', item('Linen overshirt', 'Size M · Navy', '× 1', '$89.00'), item('Merino socks', 'One size · Oat', '× 2', '$64.00'), item('Canvas tote', 'Natural', '× 1', '$38.00')),
    card('Delivery', event('Order placed', 'Mar 2, 4:12 PM', true), event('Packed', 'Mar 3, 9:40 AM', true), event('Shipped with UPS', 'Mar 4, 2:05 PM', true), event('Out for delivery', 'Expected Mar 6', false, true)),
    k.row({ gap: '16px', alignSelf: 'stretch' },
      k.is('button', btn(k, 'Return items', { bg: '#ffffff', color: t.text, line: t.line, lead: P.refresh })),
      k.text('Cancel order', 14, { color: t.faint }),
      grow(k),
      k.row({ gap: '4px' }, k.text('Need help?', 14, { color: t.muted }), k.text('Contact support', 14, { color: t.primary, fontWeight: 500 }))));
  const visa = k.row({ width: '44px', height: '28px', justifyContent: 'center', borderRadius: '6px', border, flexShrink: 0 }, k.text('VISA', 11, { color: '#1a1f71', fontWeight: 800 }));
  const right = k.col({ width: '380px', gap: '20px', flexShrink: 0 },
    card('Summary', kv('Subtotal', '$191.00'), kv('Shipping', '$12.00'), kv('Tax', '$11.00'), hr(k), kv('Total', '$214.00', true),
      k.row({ gap: '8px' }, pill(k, 'Paid', { h: 22, r: 6, padX: 8, bg: '#dcfce7', color: '#15803d', lead: 'check' }), k.text('on Mar 2', 13, { color: t.muted }))),
    card('Payment', k.row({ gap: '12px' }, visa, k.col({ gap: '2px' }, k.text('Visa ending in 4242', 14, { fontWeight: 500 }), k.text('Expires 08/28', 13, { color: t.muted })))),
    card('Shipping address', k.col({ gap: '2px' }, ...['Ada Lovelace', '12 St James’s Square', 'London SW1Y 4LB', 'United Kingdom'].map((l) => k.text(l, 14, { color: l === 'Ada Lovelace' ? t.text : t.muted }))), k.row({ gap: '6px' }, k.icon(P.phone, 14, t.muted), k.text('+44 20 7946 0958', 14, { color: t.muted }))),
    card('Tracking',
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Tracking number', 13, { color: t.muted }),
        k.is('maybe', k.row({ height: '40px', paddingLeft: '12px', paddingRight: '6px', gap: '8px', borderRadius: '8px', border, backgroundColor: '#f9fafb', alignSelf: 'stretch' },
          k.text('1Z 999 AA1 01 2345 6784', 13, { fontFamily: MONO }), grow(k),
          k.is('maybe', iconBtn(k, 'copy', { s: 28, r: 6 })))))));
  return k.col({ padding: '36px 48px', gap: '24px', flexGrow: 1, backgroundColor: '#f9fafb' }, top, k.row({ gap: '24px', alignItems: 'flex-start', alignSelf: 'stretch' }, left, right));
});

// 6. Settings in view mode: the Edit button is the only control.
const profileView = () => frame('Settings / Profile (view)', 1280, 840, themes.dark, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const nav = (words: string, icon: string, on = false, count = '') => k.row({ height: '36px', gap: '10px', paddingInline: '10px', borderRadius: '6px', backgroundColor: on ? t.soft : 'transparent', alignSelf: 'stretch' },
    k.icon(icon, 16, on ? t.text : t.muted), k.text(words, 14, { color: on ? t.text : t.muted, fontWeight: on ? 500 : 400 }), grow(k), count ? pill(k, count, { h: 20, padX: 7, size: 11, bg: t.soft, color: t.muted }) : '');
  const side = k.col({ width: '240px', padding: '24px 16px', gap: '4px', borderRight: border, alignSelf: 'stretch', flexShrink: 0 },
    k.text('Settings', 13, { color: t.faint, fontWeight: 600, paddingInline: '10px', paddingBottom: '8px' }),
    nav('Profile', 'user', true), nav('Account', 'settings'), nav('Security', 'lock'), nav('Billing', P.card), nav('Notifications', 'bell'), nav('Integrations', P.layers, false, '3'));
  const dl = (key: string, ...value: string[]) => k.row({ height: '56px', gap: '24px', paddingInline: '20px', borderBottom: border, alignSelf: 'stretch' }, k.box({ width: '180px', flexShrink: 0 }, k.text(key, 14, { color: t.muted })), k.row({ gap: '10px' }, ...value));
  const main = k.col({ flexGrow: 1, padding: '32px 48px', gap: '28px' },
    k.row({ alignSelf: 'stretch', alignItems: 'flex-start' },
      k.col({ gap: '6px' }, k.text('Profile', 24, { fontWeight: 600 }), k.text('How you appear to people in your workspace.', 14, { color: t.muted })),
      grow(k),
      k.is('button', btn(k, 'Edit profile', { bg: t.field, color: t.text, line: t.line, lead: P.pencil }))),
    k.row({ gap: '16px' },
      k.row({ width: '64px', height: '64px', justifyContent: 'center', borderRadius: '999px', backgroundImage: 'linear-gradient(135deg, #f97316, #db2777)', flexShrink: 0 }, k.text('AL', 22, { color: '#ffffff', fontWeight: 600 })),
      k.col({ gap: '4px' }, k.row({ gap: '8px' }, k.text('Ada Lovelace', 18, { fontWeight: 600 }), pill(k, 'Admin', { h: 20, padX: 8, size: 11, bg: '#1e2a4a', color: '#8fb0ff' })), k.text('Joined March 2024', 13, { color: t.muted }))),
    k.col({ borderRadius: '12px', border, alignSelf: 'stretch', overflow: 'hidden' },
      dl('Full name', k.text('Ada Lovelace', 14)),
      dl('Email', k.text('ada@analytical.io', 14), pill(k, 'Verified', { h: 20, padX: 8, size: 11, bg: '#0f2a1a', color: '#4ade80', lead: 'check' })),
      dl('Phone', k.text('+44 20 7946 0958', 14)),
      dl('Time zone', k.icon(P.clock, 14, t.muted), k.text('London (GMT+1)', 14)),
      dl('Language', k.text('English (UK)', 14))),
    k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-start' },
      k.col({ gap: '8px', width: '320px', flexShrink: 0 }, k.text('Username', 13, { color: t.muted, fontWeight: 500 }),
        k.is('maybe', k.row({ height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'stretch' }, k.text('@ada', 14)))),
      k.col({ gap: '8px', flexGrow: 1 }, k.text('Bio', 13, { color: t.muted, fontWeight: 500 }),
        k.box({ padding: '12px', borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'stretch' }, para(k, 'First programmer. Writes notes longer than the paper they annotate. Currently thinking about engines that weave patterns.', 14, { color: t.text })))));
  return k.row({ flexGrow: 1, alignItems: 'stretch' }, side, main);
});

// 7. Checkout wizard, last step: a filled-in summary of everything typed earlier.
const reviewStep = () => frame('Checkout / Review your details', 1280, 900, ink, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const step = (n: string, label: string, state: 'done' | 'current' | 'todo') => k.name('Stepper/Step', k.row({ gap: '10px', flexShrink: 0 },
    k.row({ width: '28px', height: '28px', borderRadius: '999px', justifyContent: 'center', backgroundColor: state === 'done' ? t.primary : state === 'current' ? t.text : 'transparent', border: state === 'todo' ? `1.5px solid ${t.line}` : undefined, flexShrink: 0 },
      state === 'done' ? k.icon('check', 14, '#ffffff') : k.text(n, 13, { color: state === 'current' ? t.bg : t.muted, fontWeight: 600 })),
    k.text(label, 14, { fontWeight: state === 'current' ? 600 : 400, color: state === 'todo' ? t.muted : t.text })));
  const bar = () => k.box({ flexGrow: 1, height: '2px', marginInline: '14px', backgroundColor: t.primary, opacity: 0.4 });
  const section = (title: string, ...rows: string[]) => k.name('Summary/Section', k.col({ padding: '20px 24px', gap: '12px', borderRadius: '12px', border, backgroundColor: t.field, alignSelf: 'stretch' },
    k.row({ alignSelf: 'stretch' }, k.text(title, 15, { fontWeight: 600 }), grow(k), k.text('Edit', 14, { color: t.primary, fontWeight: 500, textDecoration: 'underline' })), ...rows));
  const kv = (key: string, value: string) => k.row({ gap: '16px', alignSelf: 'stretch' }, k.box({ width: '160px', flexShrink: 0 }, k.text(key, 14, { color: t.muted })), k.text(value, 14));
  const delivery = k.name('RadioCard/Selected', k.row({ height: '56px', gap: '12px', paddingInline: '16px', borderRadius: '10px', border: `1.5px solid ${t.primary}`, backgroundColor: '#fdf1ec', alignSelf: 'stretch' },
    k.box({ width: '18px', height: '18px', borderRadius: '999px', border: `5px solid ${t.primary}`, backgroundColor: '#ffffff', flexShrink: 0 }),
    k.col({ gap: '1px' }, k.text('Express', 14, { fontWeight: 600 }), k.text('1–2 business days', 13, { color: t.muted })), grow(k), k.text('$12.00', 14, { fontWeight: 600 })));
  const line = (name: string, price: string) => k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ width: '44px', height: '44px', borderRadius: '8px', backgroundColor: t.soft, flexShrink: 0 }), k.text(name, 14), grow(k), k.text(price, 14));
  const total = (key: string, value: string, strong = false) => k.row({ alignSelf: 'stretch' }, k.text(key, strong ? 16 : 14, { color: strong ? t.text : t.muted, fontWeight: strong ? 700 : 400 }), grow(k), k.text(value, strong ? 16 : 14, { fontWeight: strong ? 700 : 400 }));
  const summary = k.col({ width: '400px', padding: '24px', gap: '16px', borderRadius: '16px', backgroundColor: t.field, border, flexShrink: 0 },
    k.text('Order summary', 16, { fontWeight: 600 }),
    line('Ceramic pour-over', '$64.00'), line('Burr grinder', '$129.00'), line('Filter papers × 2', '$18.00'),
    hr(k),
    k.row({ gap: '8px', alignSelf: 'stretch' }, k.name('Tag/Promo', pill(k, 'SPRING20', { h: 26, r: 6, padX: 8, bg: t.soft, color: t.text, lead: P.ticket, trail: 'x', weight: 600 })), grow(k), k.text('−$27.00', 14, { color: GREEN })),
    total('Subtotal', '$184.00'), total('Shipping', '$12.00'), total('Tax', '$18.00'), hr(k), total('Total', '$214.00', true),
    k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-start' },
      k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '4px', backgroundColor: t.primary, flexShrink: 0 }, k.icon('check', 12, '#ffffff')),
      para(k, 'I agree to the Terms of Sale and the return policy.', 13, { width: '320px' })),
    k.name('Button/Primary/Large', k.is('button', btn(k, 'Place order · $214.00', { h: 48, w: '100%', r: 10, size: 15 }))),
    k.name('Button/Secondary/Large', k.is('button', btn(k, 'Back to payment', { h: 48, w: '100%', r: 10, size: 15, bg: 'transparent', color: t.text, line: t.line }))),
    k.row({ gap: '6px', alignSelf: 'center' }, k.icon('lock', 13, t.muted), k.text('Payments are encrypted end to end', 12, { color: t.muted })));
  return k.col({ padding: '36px 56px', gap: '28px', flexGrow: 1 },
    k.row({ alignSelf: 'stretch' }, step('1', 'Account', 'done'), bar(), step('2', 'Shipping', 'done'), bar(), step('3', 'Payment', 'done'), bar(), step('4', 'Review', 'current')),
    k.row({ gap: '32px', alignItems: 'flex-start', alignSelf: 'stretch' },
      k.col({ gap: '16px', flexGrow: 1 },
        k.col({ gap: '4px' }, k.text('Review your details', 28, { fontWeight: 700 }), k.text('Check everything before you place the order. You can still change it.', 14, { color: t.muted })),
        section('Contact', kv('Email', 'ada@lovelace.io'), kv('Phone', '+1 (415) 555-0132')),
        section('Shipping address', kv('Name', 'Ada Lovelace'), kv('Address', '2200 Mission St, Apt 4'), kv('City', 'San Francisco, CA 94110'), kv('Country', 'United States')),
        section('Delivery', delivery),
        section('Payment', kv('Card', 'Mastercard ending in 8812'), kv('Billing address', 'Same as shipping'))),
      summary));
});

// 8. An invoice: meta tiles that look like floating-label fields, a PAID stamp.
const invoice = () => frame('Invoice INV-2041', 1280, 1000, paper, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const appBar = k.row({ height: '64px', paddingInline: '32px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#ffffff', borderBottom: border },
    k.row({ gap: '6px' }, k.icon('arrowLeft', 16, t.muted), k.text('Invoices', 14, { color: t.muted })),
    k.text('/', 14, { color: t.faint }), k.text('INV-2041', 14, { fontWeight: 600 }),
    pill(k, 'Paid', { h: 22, r: 6, padX: 8, bg: '#dcf2e6', color: '#1b6b44', dot: '#22a06b' }),
    grow(k),
    k.is('button', btn(k, 'Download PDF', { h: 36, padX: 14, bg: '#ffffff', color: t.text, line: t.line, lead: P.download, size: 13 })),
    k.is('button', btn(k, 'Duplicate', { h: 36, padX: 14, bg: '#ffffff', color: t.text, line: t.line, lead: 'copy', size: 13 })),
    k.is('button', btn(k, 'Send to client', { h: 36, padX: 14, lead: 'send', size: 13 })),
    k.is('maybe', iconBtn(k, 'more', { s: 36, line: t.line, bg: '#ffffff' })));
  const meta = (label: string, value: string) => k.col({ flexGrow: 1, height: '58px', justifyContent: 'center', gap: '2px', paddingInline: '14px', borderRadius: '8px', border, backgroundColor: t.soft }, k.text(label, 11, { color: t.muted, fontWeight: 500 }), k.text(value, 15, { fontWeight: 600 }));
  const cell = (w: string, words: string, o: object = {}) => k.box({ width: w, flexShrink: 0, display: 'flex', ...o }, k.text(words, 14, (o as { text?: object }).text ?? {}));
  const rowLine = (d: string, q: string, r: string, a: string) => k.row({ height: '48px', borderBottom: border, alignSelf: 'stretch' }, k.box({ flexGrow: 1 }, k.text(d, 14)), cell('80px', q, { justifyContent: 'flex-end' }), cell('120px', r, { justifyContent: 'flex-end' }), cell('120px', a, { justifyContent: 'flex-end' }));
  const sum = (key: string, value: string, strong = false) => k.row({ height: strong ? '44px' : '32px', paddingInline: strong ? '12px' : '0px', borderRadius: '6px', backgroundColor: strong ? t.primary : 'transparent', alignSelf: 'stretch' }, k.text(key, 14, { color: strong ? '#ffffff' : t.muted, fontWeight: strong ? 600 : 400 }), grow(k), k.text(value, 14, { color: strong ? '#ffffff' : t.text, fontWeight: strong ? 700 : 500 }));
  const sheet = k.col({ position: 'relative', width: '840px', padding: '56px', gap: '32px', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 12px 40px rgba(0,0,0,0.06)', alignSelf: 'center', flexShrink: 0 },
    k.row({ alignSelf: 'stretch', alignItems: 'flex-start' },
      k.col({ gap: '4px' }, k.row({ gap: '8px' }, k.box({ width: '22px', height: '22px', borderRadius: '999px', backgroundColor: t.primary }), k.text('Northwind Studio', 18, { fontWeight: 700 })), k.text('48 Marsh Lane, Bristol BS1 4QA', 13, { color: t.muted }), k.text('VAT GB 284 1192 07', 13, { color: t.muted })),
      grow(k),
      k.col({ gap: '4px', alignItems: 'flex-end' }, k.text('INVOICE', 26, { fontWeight: 700, letterSpacing: '0.12em' }), k.text('INV-2041', 14, { color: t.muted, fontFamily: MONO }))),
    k.row({ gap: '12px', alignSelf: 'stretch' }, meta('Issued', '1 Nov 2026'), meta('Due', '15 Nov 2026'), meta('Amount due', '£0.00')),
    k.row({ gap: '48px', alignSelf: 'stretch', alignItems: 'flex-start' },
      k.col({ gap: '4px' }, k.text('BILL TO', 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.08em' }), k.text('Paper Mirror Ltd', 14, { fontWeight: 600 }), k.text('3 Harbourside, Cardiff CF10 5AL', 14, { color: t.muted })),
      k.col({ gap: '4px' }, k.text('PROJECT', 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.08em' }), k.text('Brand refresh, phase 2', 14, { fontWeight: 600 }), k.text('PO 7781', 14, { color: t.muted }))),
    k.col({ alignSelf: 'stretch' },
      k.row({ height: '36px', paddingInline: '0px', borderBottom: `2px solid ${t.text}`, alignSelf: 'stretch' }, k.box({ flexGrow: 1 }, k.text('Description', 12, { fontWeight: 600 })), cell('80px', 'Qty', { justifyContent: 'flex-end', text: { fontSize: '12px', fontWeight: 600 } }), cell('120px', 'Rate', { justifyContent: 'flex-end' }), cell('120px', 'Amount', { justifyContent: 'flex-end' })),
      rowLine('Logo refinement', '1', '£1,200.00', '£1,200.00'), rowLine('Type system and guidelines', '1', '£2,400.00', '£2,400.00'), rowLine('Website components', '12 h', '£95.00', '£1,140.00'), rowLine('Revisions', '4 h', '£95.00', '£380.00')),
    k.row({ alignSelf: 'stretch', alignItems: 'flex-start', gap: '32px' },
      k.col({ gap: '8px', flexGrow: 1 }, k.text('Bank transfer', 13, { fontWeight: 600 }),
        k.row({ height: '40px', paddingInline: '12px', borderRadius: '6px', border, alignSelf: 'stretch' }, k.text('GB33 BUKB 2020 1555 5555 55', 13, { fontFamily: MONO })),
        k.text('Reference INV-2041', 12, { color: t.muted })),
      k.col({ width: '300px', gap: '4px', flexShrink: 0 }, sum('Subtotal', '£5,120.00'), sum('VAT 20%', '£1,024.00'), sum('Total paid', '£6,144.00', true))),
    k.text('Thank you for your business.', 14, { color: t.muted, fontStyle: 'italic' }),
    k.row({ position: 'absolute', left: '600px', top: '270px', paddingInline: '16px', height: '48px', border: '3px solid #22a06b', borderRadius: '8px', transform: 'rotate(-12deg)', opacity: 0.85 }, k.text('PAID', 28, { color: '#22a06b', fontWeight: 800, letterSpacing: '0.2em' })));
  return k.col({ flexGrow: 1, gap: '32px' }, appBar, sheet);
});

// 9. Billing: a "Your plan" box, meters, a seat stepper, an invoice table.
const billing = () => frame('Settings / Billing', 1440, 960, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const card = (...kids: string[]) => k.col({ padding: '24px', gap: '18px', borderRadius: '12px', border, backgroundColor: '#ffffff', alignSelf: 'stretch' }, ...kids);
  const meter = (label: string, value: string, pct: number, color = t.primary) => k.col({ gap: '8px', flexGrow: 1 },
    k.row({ alignSelf: 'stretch' }, k.text(label, 13, { color: t.muted }), grow(k), k.text(value, 13, { fontWeight: 500 })),
    k.box({ height: '8px', borderRadius: '999px', backgroundColor: '#f3f4f6', alignSelf: 'stretch', overflow: 'hidden' }, k.box({ width: `${pct}%`, height: '100%', backgroundColor: color, borderRadius: '999px' })));
  const outline = { bg: '#ffffff', color: t.text, line: t.line };
  const navItem = (words: string, on = false) => k.row({ height: '34px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? '#eff6ff' : 'transparent', alignSelf: 'stretch' }, k.text(words, 14, { color: on ? '#1d4ed8' : t.muted, fontWeight: on ? 600 : 400 }));
  const side = k.col({ width: '220px', padding: '32px 16px', gap: '2px', borderRight: border, alignSelf: 'stretch', flexShrink: 0, backgroundColor: '#ffffff' }, navItem('General'), navItem('Members'), navItem('Billing', true), navItem('Security'), navItem('API keys'));
  const plan = k.name('Card/Plan', card(
    k.row({ alignSelf: 'stretch', alignItems: 'flex-start' },
      k.col({ gap: '6px' }, k.text('Your plan', 13, { color: t.muted }), k.row({ gap: '10px' }, k.text('Pro', 26, { fontWeight: 700 }), k.name('Tag/Neutral', pill(k, 'Annual', { h: 22, r: 6, size: 12, bg: '#f3f4f6', color: t.muted }))), k.text('$24 per seat / month · Renews on Jan 14, 2027', 14, { color: t.muted })),
      grow(k),
      k.row({ gap: '10px' }, k.name('Button/Secondary', k.is('button', btn(k, 'Change plan', outline))), k.name('Button/Primary', k.is('button', btn(k, 'Upgrade to Business', { lead: P.zap }))))),
    k.row({ gap: '32px', alignSelf: 'stretch' }, meter('Seats', '8 of 10', 80), meter('Storage', '41 GB of 100 GB', 41), meter('AI credits', '9,400 of 10,000', 94, AMBER))));
  const key = (shape: string) => k.name('Stepper/Key', k.is('maybe', k.row({ width: '36px', height: '36px', justifyContent: 'center', flexShrink: 0 }, k.icon(shape, 16, t.text))));
  const seats = card(k.row({ alignSelf: 'stretch', gap: '16px' },
    k.col({ gap: '4px' }, k.text('Seats', 15, { fontWeight: 600 }), k.text('You’ll be charged $48 today, prorated to your renewal date.', 13, { color: t.muted })),
    grow(k),
    k.name('Stepper', k.is('maybe', k.row({ height: '38px', borderRadius: '8px', border, flexShrink: 0 }, key(P.minus), k.row({ width: '48px', height: '36px', justifyContent: 'center', borderLeft: border, borderRight: border }, k.text('10', 14, { fontWeight: 600 })), key('plus')))),
    k.name('Button/Soft', k.is('button', btn(k, 'Update seats', { bg: '#eff6ff', color: '#1d4ed8', h: 38 })))));
  const visa = k.row({ width: '44px', height: '30px', justifyContent: 'center', borderRadius: '6px', border, flexShrink: 0 }, k.text('VISA', 11, { color: '#1a1f71', fontWeight: 800, letterSpacing: '0.04em' }));
  const method = card(k.text('Payment method', 15, { fontWeight: 600 }),
    k.row({ gap: '14px', alignSelf: 'stretch', padding: '14px 16px', borderRadius: '10px', border },
      visa, k.col({ gap: '2px' }, k.text('Visa ending in 4242', 14, { fontWeight: 500 }), k.text('Expires 08/28', 13, { color: t.muted })),
      k.name('Tag/Neutral', pill(k, 'Default', { h: 22, r: 6, size: 12, bg: '#f3f4f6', color: t.muted })),
      grow(k),
      k.name('Button/Secondary/Small', k.is('button', btn(k, 'Update', { ...outline, h: 32, padX: 12, size: 13 })))),
    k.row({ gap: '8px' }, k.text('Billing email', 14, { color: t.muted }), k.text('billing@acme.co', 14, { fontWeight: 500 }), k.text('Edit', 14, { color: t.primary, fontWeight: 500 })));
  const th = (w: string, words: string) => k.box({ width: w, flexShrink: 0 }, k.text(words, 12, { color: t.muted, fontWeight: 600 }));
  const inv = (date: string, no: string, amount: string, ok: boolean) => k.row({ height: '56px', paddingInline: '16px', gap: '8px', borderTop: border, alignSelf: 'stretch' },
    k.box({ width: '180px', flexShrink: 0 }, k.text(date, 14)),
    k.box({ width: '160px', flexShrink: 0 }, k.text(no, 14, { color: t.muted, fontFamily: MONO })),
    k.box({ width: '140px', flexShrink: 0 }, k.text(amount, 14, { fontWeight: 500 })),
    k.row({ width: '140px', flexShrink: 0 }, k.name(ok ? 'Tag/Success' : 'Tag/Error', pill(k, ok ? 'Paid' : 'Failed', { h: 22, r: 6, size: 12, bg: ok ? '#dcfce7' : '#fee2e2', color: ok ? '#15803d' : '#b91c1c', dot: ok ? GREEN : RED }))),
    grow(k),
    ok ? '' : k.name('Button/Soft/Small', k.is('button', btn(k, 'Retry payment', { h: 30, padX: 10, size: 13, bg: '#fef2f2', color: '#b91c1c' }))),
    k.name('IconButton/Ghost', k.is('maybe', iconBtn(k, P.download, { s: 32 }))));
  const invoices = k.col({ borderRadius: '12px', border, backgroundColor: '#ffffff', alignSelf: 'stretch', overflow: 'hidden' },
    k.row({ height: '52px', paddingInline: '16px', alignSelf: 'stretch' }, k.text('Invoices', 15, { fontWeight: 600 })),
    k.row({ height: '36px', paddingInline: '16px', gap: '8px', backgroundColor: '#f9fafb', borderTop: border, alignSelf: 'stretch' }, th('180px', 'Date'), th('160px', 'Invoice'), th('140px', 'Amount'), th('140px', 'Status')),
    inv('Dec 14, 2026', 'INV-0012', '$240.00', true), inv('Nov 14, 2026', 'INV-0011', '$240.00', false), inv('Oct 14, 2026', 'INV-0010', '$192.00', true));
  return k.row({ flexGrow: 1, alignItems: 'stretch' }, side,
    k.col({ flexGrow: 1, padding: '32px 48px', gap: '18px', backgroundColor: '#f9fafb' },
      k.text('Billing', 24, { fontWeight: 600 }), plan, seats, method, invoices,
      k.text('Cancel subscription', 14, { color: RED, fontWeight: 500 })));
});

// 10. A receipt on a phone.
const receipt = () => frame('Receipt', 390, 844, themes.ios, (k) => {
  const t = k.t;
  const line = (left: string, right: string, o: { strong?: boolean, muted?: boolean } = {}) => k.row({ alignSelf: 'stretch' }, k.text(left, 15, { color: o.muted ? t.muted : t.text, fontWeight: o.strong ? 600 : 400 }), grow(k), k.text(right, 15, { fontWeight: o.strong ? 600 : 400, color: o.muted ? t.muted : t.text }));
  const listRow = (words: string, color = t.text, last = false) => k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch', borderBottom: last ? undefined : `0.5px solid ${t.line}` }, k.text(words, 17, { color }), grow(k), k.icon('chevronRight', 16, t.faint));
  return k.col({ flexGrow: 1 },
    k.box({ height: '44px', flexShrink: 0 }),
    k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch' }, k.text('Done', 17, { color: t.primary, fontWeight: 600 }), grow(k), k.text('Receipt', 17, { fontWeight: 600 }), grow(k), k.icon(P.share, 22, t.primary)),
    k.col({ margin: '8px 16px 0px', padding: '18px 20px', gap: '12px', borderRadius: '16px', backgroundColor: '#ffffff', alignItems: 'center' },
      k.row({ width: '48px', height: '48px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#1f4e79' }, k.text('BB', 16, { color: '#ffffff', fontWeight: 700 })),
      k.col({ gap: '2px', alignItems: 'center' }, k.text('Blue Bottle Coffee', 17, { fontWeight: 600 }), k.text('Today at 9:41 AM', 13, { color: t.muted })),
      k.text('$14.75', 36, { fontWeight: 700, letterSpacing: '-0.02em' }),
      pill(k, 'Completed', { h: 26, padX: 10, size: 13, bg: '#e3f8e8', color: '#1a7f37', lead: 'check' }),
      k.box({ alignSelf: 'stretch', borderTop: `1.5px dashed ${t.faint}`, marginBlock: '4px' }),
      line('Oat latte × 2', '$9.00'), line('Almond croissant', '$4.50'), line('Tax', '$1.25', { muted: true }), hr(k), line('Total', '$14.75', { strong: true }),
      k.row({ gap: '10px', alignSelf: 'stretch', padding: '12px', borderRadius: '12px', backgroundColor: t.bg },
        k.box({ width: '34px', height: '22px', borderRadius: '4px', backgroundImage: 'linear-gradient(135deg, #e5e5ea, #ffffff)', border: `1px solid ${t.line}`, flexShrink: 0 }),
        k.col({ gap: '1px' }, k.text('Paid with Apple Card', 14, { fontWeight: 500 }), k.text('•••• 1004', 13, { color: t.muted }))),
      k.row({ alignSelf: 'stretch', gap: '6px' }, k.text('Transaction ID', 13, { color: t.muted }), grow(k), k.text('8F2C-11A9-04', 13, { fontFamily: MONO, color: t.muted }), k.icon('copy', 14, t.primary))),
    k.col({ margin: '16px 16px 0px', borderRadius: '12px', backgroundColor: '#ffffff', overflow: 'hidden' }, listRow('Split with friends'), listRow('Report a problem', '#ff3b30', true)),
    grow(k),
    k.col({ padding: '12px 16px 34px', gap: '10px', alignItems: 'center' },
      k.is('button', btn(k, 'Download PDF', { h: 50, r: 12, bg: '#e5e5ea', color: t.primary, size: 17, w: '358px', lead: P.download })),
      k.text('Questions? Contact Blue Bottle', 13, { color: t.muted })));
});

// 11. Composite inputs, light.
const inputGroups = () => frame('Input groups', 1280, 960, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`, bg = '#ffffff';
  const block = (label: string, comp: string, hint = '') => k.col({ gap: '8px', alignSelf: 'stretch' }, k.text(label, 13, { fontWeight: 600 }), comp, hint ? k.text(hint, 12, { color: t.muted }) : '');
  const phone = k.name('Input/Phone', k.is('field', k.row({ height: '40px', borderRadius: '8px', border, backgroundColor: bg, alignSelf: 'stretch' },
    k.is('maybe', k.row({ gap: '6px', paddingInline: '12px', height: '38px', borderRight: border, flexShrink: 0 }, k.text('US +1', 14), k.icon('chevronDown', 14, t.muted))),
    k.is('maybe', k.row({ paddingInline: '12px', flexGrow: 1, height: '38px' }, k.text('(415) 555-0132', 14))))));
  const weight = k.name('Input/Addon', k.is('field', k.row({ height: '40px', borderRadius: '8px', border, backgroundColor: bg, alignSelf: 'stretch', overflow: 'hidden' },
    k.row({ paddingInline: '12px', flexGrow: 1 }, k.text('72.5', 14)),
    k.name('Input/Addon/Suffix', k.row({ paddingInline: '14px', height: '38px', backgroundColor: '#f3f4f6', borderLeft: border, flexShrink: 0 }, k.text('kg', 14, { color: t.muted }))))));
  const discount = k.name('Input/Suffix', k.is('field', fld(k, { value: '15', end: k.text('%', 14, { color: t.muted }) })));
  const site = k.row({ alignSelf: 'stretch' },
    k.name('Input/Addon/Prefix', k.row({ height: '40px', paddingInline: '12px', backgroundColor: '#f3f4f6', border, borderRadius: '8px 0px 0px 8px', flexShrink: 0 }, k.text('https://', 14, { color: t.muted }))),
    k.name('Input/Default', k.is('field', k.row({ height: '40px', paddingInline: '12px', border, borderLeft: 'none', borderRadius: '0px 8px 8px 0px', backgroundColor: bg, flexGrow: 1 }, k.text('acme.com', 14)))));
  const key = (shape: string) => k.name('Stepper/Key', k.is('maybe', k.row({ width: '40px', height: '38px', justifyContent: 'center', flexShrink: 0 }, k.icon(shape, 16, t.text))));
  const stepper = k.name('Stepper', k.is('maybe', k.row({ height: '40px', width: '136px', borderRadius: '8px', border, backgroundColor: bg },
    key(P.minus), k.row({ flexGrow: 1, height: '38px', justifyContent: 'center', borderLeft: border, borderRight: border }, k.text('3', 14, { fontWeight: 500 })), key('plus'))));
  const searchFilter = k.row({ alignSelf: 'stretch' },
    k.name('Input/Search', k.is('search', k.row({ height: '40px', flexGrow: 1, gap: '8px', paddingInline: '12px', border, borderRadius: '8px 0px 0px 8px', backgroundColor: bg }, k.icon('search', 16, t.muted), k.text('Search candidates', 14, { color: t.faint })))),
    k.name('Button/Secondary/Attached', k.is('button', k.row({ height: '40px', gap: '6px', paddingInline: '14px', border, borderLeft: 'none', borderRadius: '0px 8px 8px 0px', backgroundColor: '#f9fafb', flexShrink: 0 },
      k.icon('filter', 14, t.text), k.text('Filters', 14, { fontWeight: 500 }), pill(k, '2', { h: 18, padX: 6, size: 11, bg: t.primary, color: '#ffffff', weight: 600 })))));
  const range = k.name('DatePicker/Range', k.is('maybe', fld(k, { lead: 'calendar', value: 'Mar 3, 2026  →  Mar 9, 2026', trail: 'chevronDown' })));
  const tagInput = k.name('Input/Tags', k.is('maybe', k.row({ minHeight: '40px', padding: '6px 8px', gap: '6px', flexWrap: 'wrap', border, borderRadius: '8px', backgroundColor: bg, alignSelf: 'stretch' },
    ...['design', 'figma', 'paper'].map((w) => k.name('Tag/Removable', pill(k, w, { h: 26, r: 6, padX: 8, size: 13, bg: '#f3f4f6', color: t.text, trail: 'x' }))),
    k.text('pro', 14), k.box({ width: '1.5px', height: '18px', backgroundColor: t.primary }))));
  const coupon = k.row({ alignSelf: 'stretch' },
    k.name('Input/Default', k.is('field', k.row({ height: '44px', flexGrow: 1, paddingInline: '14px', border, borderRight: 'none', borderRadius: '10px 0px 0px 10px', backgroundColor: bg }, k.text('SPRING20', 14, { letterSpacing: '0.06em', fontWeight: 500 })))),
    k.name('Button/Primary/Attached', k.is('button', k.row({ height: '44px', paddingInline: '20px', backgroundColor: '#111827', borderRadius: '0px 10px 10px 0px', justifyContent: 'center', flexShrink: 0 }, k.text('Apply', 14, { color: '#ffffff', fontWeight: 600 })))));
  const news = k.name('Input/Newsletter', k.is('email', k.row({ height: '48px', padding: '4px 4px 4px 18px', gap: '8px', borderRadius: '999px', border, backgroundColor: bg, alignSelf: 'stretch' },
    k.text('Your email address', 14, { color: t.faint }), grow(k),
    k.name('Button/Primary/Pill', k.is('button', btn(k, 'Subscribe', { h: 40, r: 999, padX: 18 }))))));
  const counter = k.name('Input/Counter', k.is('field', fld(k, { value: 'Quarterly review', end: k.text('16 / 40', 12, { color: t.faint }) })));
  const opt = (words: string, on = false) => k.row({ height: '34px', gap: '8px', paddingInline: '10px', borderRadius: '6px', backgroundColor: on ? '#eff6ff' : 'transparent', alignSelf: 'stretch' }, k.icon(P.pin, 14, on ? t.primary : t.faint), k.text(words, 14, { color: on ? '#1d4ed8' : t.text }), grow(k), on ? k.icon('check', 14, t.primary) : '');
  const combo = k.box({ position: 'relative', alignSelf: 'stretch', height: '40px' },
    k.name('Combobox', k.is('field', fld(k, { value: 'San', caret: true, line: t.primary, ring: '0 0 0 3px rgba(37,99,235,0.2)', trail: 'chevronsUpDown', style: { position: 'absolute', left: '0px', top: '0px', width: '100%' } }))),
    k.name('Menu', k.col({ position: 'absolute', left: '0px', top: '46px', width: '100%', padding: '4px', gap: '2px', borderRadius: '10px', border, backgroundColor: bg, boxShadow: '0 12px 32px rgba(0,0,0,0.12)' },
      opt('San Francisco, CA', true), opt('San Diego, CA'), opt('San Jose, CA'), hr(k, t.line, { marginBlock: '4px' }),
      k.row({ height: '34px', gap: '8px', paddingInline: '10px', alignSelf: 'stretch' }, k.icon('plus', 14, t.primary), k.text('Add “San” as a new city', 14, { color: t.primary })))));
  const column = (...kids: string[]) => k.col({ width: '360px', gap: '28px', flexShrink: 0 }, ...kids);
  return k.col({ padding: '40px 56px', gap: '28px', flexGrow: 1 },
    k.col({ gap: '6px' }, k.text('Input groups', 28, { fontWeight: 700 }), k.text('Fields joined to selects, units, buttons and menus.', 14, { color: t.muted })),
    k.row({ gap: '48px', alignItems: 'flex-start' },
      column(block('Phone number', phone), block('Weight', weight), block('Discount', discount, 'Applied before tax.'), block('Website', site)),
      column(block('Guests', stepper), block('Search with filters', searchFilter), block('Stay', range), block('Skills', tagInput, 'Press Enter to add a skill.')),
      column(block('Promo code', coupon), block('Newsletter', news), block('Meeting title', counter), block('City', combo))));
});

// 12. Composite inputs, dark: currency, card, codes, colour, time, sliders.
const darkGroups = () => frame('Input groups / Dark', 1280, 820, graphite, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const block = (label: string, ...comp: string[]) => k.col({ gap: '8px', alignSelf: 'stretch' }, k.text(label, 13, { color: t.muted, fontWeight: 500 }), ...comp);
  const amount = k.is('field', k.row({ height: '44px', borderRadius: '8px', border, backgroundColor: t.field, alignSelf: 'stretch' },
    k.row({ paddingLeft: '12px', gap: '6px', flexGrow: 1 }, k.text('$', 15, { color: t.muted }), k.text('1,200.00', 15, { fontFamily: MONO })),
    k.is('maybe', k.row({ height: '42px', gap: '6px', paddingInline: '12px', borderLeft: border, flexShrink: 0 }, k.text('USD', 14, { fontWeight: 500 }), k.icon('chevronDown', 14, t.muted)))));
  const cardNo = k.is('field', fld(k, { h: 44, lead: P.card, value: '4242 4242 4242 4242', font: MONO, end: pill(k, 'VISA', { h: 20, r: 4, padX: 6, size: 10, bg: '#1a1f71', color: '#ffffff', weight: 700 }) }));
  const expiry = k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('field', fld(k, { h: 44, ph: 'MM / YY', w: '170px' })), k.is('field', fld(k, { h: 44, ph: 'CVC', w: '170px', trail: 'info' })));
  const otp = k.row({ gap: '10px' }, ...['4', '8', '1', '', '', ''].map((d, i) => k.is('maybe', k.row({ width: '48px', height: '56px', justifyContent: 'center', borderRadius: '10px', border: `1px solid ${i === 3 ? t.primary : t.line}`, boxShadow: i === 3 ? '0 0 0 3px rgba(34,197,94,0.25)' : undefined, backgroundColor: t.field, flexShrink: 0 },
    d ? k.text(d, 22, { fontWeight: 600 }) : i === 3 ? k.box({ width: '2px', height: '24px', backgroundColor: t.primary }) : ''))));
  const hex = k.is('field', k.row({ height: '36px', borderRadius: '6px', border, backgroundColor: t.field, alignSelf: 'stretch' },
    k.row({ gap: '8px', paddingInline: '8px', flexGrow: 1 }, k.box({ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: '#1447E6', flexShrink: 0 }), k.text('1447E6', 13, { fontFamily: MONO })),
    k.is('maybe', k.row({ height: '34px', paddingInline: '10px', borderLeft: border, gap: '2px', flexShrink: 0 }, k.text('100', 13, { fontFamily: MONO }), k.text('%', 13, { color: t.muted })))));
  const time = k.is('maybe', k.row({ height: '44px', gap: '4px', paddingLeft: '12px', paddingRight: '4px', borderRadius: '8px', border, backgroundColor: t.field, width: '220px' },
    k.icon(P.clock, 16, t.muted), k.text('09', 15, { fontFamily: MONO, paddingLeft: '4px' }), k.text(':', 15, { color: t.muted }), k.text('30', 15, { fontFamily: MONO }), grow(k),
    k.row({ padding: '3px', gap: '2px', borderRadius: '6px', backgroundColor: t.soft }, k.row({ height: '28px', paddingInline: '8px', borderRadius: '4px', backgroundColor: t.field }, k.text('AM', 12, { fontWeight: 600 })), k.row({ height: '28px', paddingInline: '8px' }, k.text('PM', 12, { color: t.muted })))));
  const slider = k.row({ gap: '14px', alignSelf: 'stretch' },
    k.box({ position: 'relative', flexGrow: 1, height: '20px' },
      k.box({ position: 'absolute', left: '0px', right: '0px', top: '8px', height: '4px', borderRadius: '999px', backgroundColor: t.soft }),
      k.box({ position: 'absolute', left: '0px', width: '64%', top: '8px', height: '4px', borderRadius: '999px', backgroundColor: t.primary }),
      k.box({ position: 'absolute', left: '60%', top: '0px', width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,0.5)' })),
    k.is('maybe', k.row({ width: '56px', height: '32px', justifyContent: 'center', borderRadius: '6px', border, backgroundColor: t.field, flexShrink: 0 }, k.text('64', 13, { fontFamily: MONO }))));
  const share = k.row({ gap: '8px', alignSelf: 'stretch' },
    k.is('maybe', k.row({ height: '40px', flexGrow: 1, gap: '8px', paddingInline: '12px', borderRadius: '8px', backgroundColor: t.soft }, k.icon('globe', 14, t.muted), k.text('mirror.so/s/8fd2-q4', 14, { color: t.muted }))),
    k.is('button', btn(k, 'Copy link', { lead: 'copy', bg: t.text, color: t.bg })));
  const rename = k.row({ gap: '8px', alignSelf: 'stretch' },
    k.is('field', fld(k, { value: 'Q4 roadmap', caret: true, line: t.primary, ring: '0 0 0 3px rgba(34,197,94,0.2)', style: { flexGrow: 1 } })),
    k.is('button', btn(k, 'Save', { h: 40, padX: 14 })),
    k.is('button', btn(k, 'Cancel', { h: 40, padX: 14, bg: t.soft, color: t.text })));
  const docs = k.is('search', fld(k, { lead: 'search', ph: 'Search docs', bg: t.soft, line: 'none', end: k.row({ gap: '4px' }, ...['⌘', 'K'].map((c) => k.row({ width: '22px', height: '22px', justifyContent: 'center', borderRadius: '4px', border, backgroundColor: t.field }, k.text(c, 11, { color: t.muted, fontWeight: 600 })))) }));
  const column = (...kids: string[]) => k.col({ width: '360px', gap: '30px', flexShrink: 0 }, ...kids);
  return k.col({ padding: '40px 56px', gap: '32px', flexGrow: 1 },
    k.row({ gap: '12px' }, k.text('Inputs that carry a second part', 24, { fontWeight: 600 }), pill(k, 'Dark', { h: 22, r: 6, bg: t.soft, color: t.muted })),
    k.row({ gap: '48px', alignItems: 'flex-start' },
      column(block('Amount', amount), block('Card', cardNo, expiry), block('Brand colour', hex)),
      column(block('Verification code', otp, k.text('Code expires in 4:59', 12, { color: t.faint })), block('Start time', time), block('Opacity', slider)),
      column(block('Share link', share), block('Rename project', rename), block('Docs', docs))));
});

// 13. Mobile cart with steppers and a promo code.
const cart = () => frame('Cart', 390, 844, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const key = (shape: string) => k.name('Stepper/Key', k.is('maybe', k.row({ width: '32px', height: '30px', justifyContent: 'center' }, k.icon(shape, 14, t.text))));
  const qty = (n: string) => k.name('Stepper/Compact', k.is('maybe', k.row({ height: '32px', borderRadius: '999px', border, flexShrink: 0 }, key(P.minus), k.row({ width: '22px', justifyContent: 'center' }, k.text(n, 14, { fontWeight: 600 })), key('plus'))));
  const line = (name: string, meta: string, price: string, n: string, sale = '') => k.row({ gap: '12px', paddingBlock: '14px', borderBottom: border, alignSelf: 'stretch', alignItems: 'flex-start' },
    k.box({ width: '72px', height: '72px', borderRadius: '10px', backgroundColor: '#f3f4f6', flexShrink: 0 }),
    k.col({ gap: '4px', flexGrow: 1 },
      k.row({ gap: '6px' }, k.text(name, 15, { fontWeight: 600 }), sale ? k.name('Tag/Sale', pill(k, sale, { h: 20, r: 4, padX: 6, size: 11, bg: '#fee2e2', color: '#b91c1c', weight: 600 })) : ''),
      k.text(meta, 13, { color: t.muted }),
      k.row({ gap: '12px', alignSelf: 'stretch', paddingTop: '4px' }, qty(n), k.text('Remove', 13, { color: t.muted, textDecoration: 'underline' }), grow(k), k.text(price, 15, { fontWeight: 600 }))));
  const sum = (a: string, b: string, strong = false) => k.row({ alignSelf: 'stretch' }, k.text(a, strong ? 16 : 14, { color: strong ? t.text : t.muted, fontWeight: strong ? 700 : 400 }), grow(k), k.text(b, strong ? 16 : 14, { fontWeight: strong ? 700 : 500 }));
  return k.col({ flexGrow: 1 },
    k.box({ height: '44px', flexShrink: 0 }),
    k.row({ height: '48px', paddingInline: '16px', alignSelf: 'stretch' }, k.icon('arrowLeft', 22, t.text), grow(k), k.text('Cart (3)', 17, { fontWeight: 600 }), grow(k), k.text('Edit', 16, { color: t.primary })),
    k.col({ paddingInline: '16px', flexGrow: 1 },
      k.name('Banner/Shipping', k.col({ padding: '12px', gap: '8px', borderRadius: '10px', backgroundColor: '#ecfdf5', alignSelf: 'stretch' },
        k.row({ gap: '8px' }, k.icon(P.truck, 16, '#047857'), k.text('You’re $12 away from free shipping', 13, { color: '#065f46', fontWeight: 500 })),
        k.box({ height: '6px', borderRadius: '999px', backgroundColor: '#d1fae5', alignSelf: 'stretch' }, k.box({ width: '82%', height: '6px', borderRadius: '999px', backgroundColor: '#10b981' })))),
      line('Linen shirt', 'Sand · M', '$68.00', '1', '−20%'), line('Wool beanie', 'Charcoal', '$32.00', '1'), line('Trail socks', 'Pack of 3', '$48.00', '2'),
      k.row({ gap: '8px', paddingTop: '14px', alignSelf: 'stretch' },
        k.name('Input/Default', k.is('field', fld(k, { h: 44, ph: 'Promo code', lead: P.ticket, style: { flexGrow: 1 } }))),
        k.name('Button/Soft', k.is('button', btn(k, 'Apply', { h: 44, bg: '#f3f4f6', color: t.text })))),
      k.col({ gap: '8px', paddingTop: '14px', alignSelf: 'stretch' }, sum('Subtotal', '$148.00'), sum('Shipping', 'Calculated at checkout'), sum('Total', '$148.00', true))),
    k.col({ padding: '12px 16px 30px', gap: '10px', borderTop: border, backgroundColor: '#ffffff' },
      k.name('Button/Primary/Block', k.is('button', btn(k, 'Checkout · $148.00', { h: 52, r: 12, w: '100%', size: 16 }))),
      k.name('Button/Express', k.is('button', btn(k, 'Express checkout', { h: 48, r: 12, w: '100%', bg: '#000000', color: '#ffffff', lead: 'zap' })))));
});

// 14. Landing hero with an announcement bar and a product screenshot drawn in layers.
const hero = () => frame('Landing / Hero', 1440, 900, ink, (k) => {
  const t = k.t;
  const bar = k.row({ position: 'relative', height: '40px', justifyContent: 'center', gap: '10px', backgroundColor: '#14161a', alignSelf: 'stretch', flexShrink: 0 },
    pill(k, 'New', { h: 20, padX: 7, size: 11, bg: t.primary, color: '#ffffff', weight: 700 }),
    k.text('AI assistant is here: ask Lumen why any number moved', 13, { color: '#e5e7eb' }),
    k.row({ gap: '4px' }, k.text('Learn more', 13, { color: '#ffffff', fontWeight: 600, textDecoration: 'underline' }), k.icon('arrowRight', 14, '#ffffff')),
    k.icon('x', 16, '#9ca3af', { position: 'absolute', right: '20px', top: '12px' }));
  const navLink = (w: string, chev = false) => k.row({ gap: '4px' }, k.text(w, 15), chev ? k.icon('chevronDown', 14, t.muted) : '');
  const nav = k.row({ height: '72px', paddingInline: '64px', gap: '32px', alignSelf: 'stretch', flexShrink: 0 },
    k.row({ gap: '8px' }, k.box({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: t.primary }), k.text('Lumen', 18, { fontWeight: 700 })),
    k.row({ gap: '28px', paddingLeft: '24px' }, navLink('Product', true), navLink('Solutions', true), navLink('Pricing'), navLink('Customers'), navLink('Docs')),
    grow(k),
    k.text('Sign in', 15, { fontWeight: 500 }),
    k.is('button', btn(k, 'Get started', { h: 38, padX: 16, r: 999, bg: t.text, color: '#ffffff' })));
  const copy = k.col({ alignItems: 'center', gap: '22px', paddingTop: '48px', alignSelf: 'stretch' },
    k.row({ height: '30px', gap: '8px', paddingInline: '12px', borderRadius: '999px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }, k.box({ width: '14px', height: '14px', borderRadius: '3px', backgroundColor: '#f26522' }), k.text('Backed by Y Combinator', 13, { color: t.muted, fontWeight: 500 })),
    k.text('Your metrics, explained.', 64, { fontWeight: 700, letterSpacing: '-0.03em' }),
    k.text('Lumen watches every number your team cares about and tells you why it moved.', 19, { color: t.muted }),
    k.row({ gap: '12px', paddingTop: '6px' },
      k.is('button', btn(k, 'Start free trial', { h: 48, padX: 22, r: 999, size: 16, trail: 'arrowRight' })),
      k.is('button', btn(k, 'Book a demo', { h: 48, padX: 22, r: 999, size: 16, bg: '#ffffff', color: t.text, line: t.line, lead: 'play' }))),
    k.text('Free for 14 days · No credit card needed', 13, { color: t.faint }));
  const stat = (a: string, b: string, c: string) => k.col({ flexGrow: 1, padding: '12px', gap: '4px', borderRadius: '8px', border: `1px solid ${t.line}` }, k.text(a, 11, { color: t.muted }), k.row({ gap: '6px' }, k.text(b, 20, { fontWeight: 700 }), pill(k, c, { h: 18, padX: 6, size: 10, bg: '#e8f5ec', color: '#1a7f37' })));
  const shot = k.col({ width: '1040px', height: '360px', marginTop: '40px', alignSelf: 'center', borderRadius: '14px 14px 0px 0px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', boxShadow: '0 30px 80px rgba(20,22,26,0.12)', overflow: 'hidden', flexShrink: 0 },
    k.row({ height: '40px', gap: '8px', paddingInline: '14px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', backgroundColor: '#fafaf9' },
      ...['#ff5f57', '#febc2e', '#28c840'].map((c) => k.box({ width: '10px', height: '10px', borderRadius: '999px', backgroundColor: c })),
      grow(k),
      k.row({ height: '24px', width: '320px', gap: '6px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#f0efec' }, k.icon('lock', 10, t.faint), k.text('app.lumen.so/metrics', 11, { color: t.muted })),
      grow(k), k.box({ width: '46px' })),
    k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '180px', padding: '14px 10px', gap: '4px', borderRight: `1px solid ${t.line}` }, ...['Overview', 'Metrics', 'Alerts', 'Reports'].map((w, i) => k.row({ height: '26px', paddingInline: '8px', borderRadius: '5px', backgroundColor: i === 1 ? '#f0efec' : 'transparent' }, k.text(w, 11, { color: i === 1 ? t.text : t.muted })))),
      k.col({ flexGrow: 1, padding: '16px 20px', gap: '14px' },
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Metrics', 15, { fontWeight: 600 }), grow(k),
          k.row({ height: '28px', width: '200px', gap: '6px', paddingInline: '8px', borderRadius: '6px', border: `1px solid ${t.line}` }, k.icon('search', 11, t.faint), k.text('Search metrics…', 11, { color: t.faint })),
          k.row({ height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: t.primary }, k.text('New metric', 11, { color: '#ffffff', fontWeight: 600 }))),
        k.row({ gap: '12px', alignSelf: 'stretch' }, stat('Revenue', '$84.2k', '+12%'), stat('Active users', '9,214', '+4%'), stat('Churn', '2.1%', '−0.3%')),
        k.box({ flexGrow: 1, alignSelf: 'stretch', borderRadius: '8px', backgroundImage: 'linear-gradient(180deg, rgba(228,87,46,0.14), rgba(228,87,46,0))', borderTop: `2px solid ${t.primary}` }))));
  return k.col({ flexGrow: 1 }, bar, nav, copy, shot);
});

// 15. Pricing with a "Most popular" ribbon and a current-plan button.
const pricing = () => frame('Pricing', 1440, 1000, midnight, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const feature = (words: string, badge = '') => k.row({ gap: '10px' }, k.icon('check', 16, '#a78bfa'), k.text(words, 14, { color: t.muted }),
    badge === 'New' ? k.name('Tag/New', pill(k, 'New', { h: 18, padX: 6, r: 4, size: 10, bg: t.primary, color: '#ffffff', weight: 700 }))
      : badge ? k.name('Tag/Beta', pill(k, badge, { h: 18, padX: 6, r: 4, size: 10, bg: 'transparent', line: '#6d5bd0', color: '#c4b5fd', weight: 600 })) : '');
  const card = (popular: boolean, ...kids: string[]) => k.col({ position: 'relative', width: '380px', padding: '32px', gap: '24px', borderRadius: '20px', border: popular ? `1.5px solid ${t.primary}` : border, backgroundColor: popular ? '#151329' : t.field, boxShadow: popular ? '0 0 0 6px rgba(139,92,246,0.12)' : undefined, flexShrink: 0 }, ...kids);
  const head = (name: string, desc: string, price: string, per: string) => k.col({ gap: '10px' }, k.text(name, 18, { fontWeight: 600 }), k.text(desc, 14, { color: t.muted }),
    k.row({ gap: '6px', alignItems: 'flex-end', paddingTop: '8px' }, k.text(price, 48, { fontWeight: 700, letterSpacing: '-0.02em' }), per ? k.text(per, 14, { color: t.muted, paddingBottom: '10px' }) : ''));
  const ribbon = k.name('Badge/Popular', k.row({ position: 'absolute', top: '-14px', left: '124px', height: '28px', paddingInline: '14px', gap: '6px', borderRadius: '999px', backgroundColor: t.primary, boxShadow: '0 4px 14px rgba(139,92,246,0.45)' }, k.icon(P.sparkles, 12, '#ffffff'), k.text('Most popular', 12, { color: '#ffffff', fontWeight: 700 })));
  const full = { h: 44, w: '100%', r: 10 };
  const toggle = k.row({ gap: '12px' },
    k.name('Segmented/Billing', k.row({ padding: '4px', gap: '4px', borderRadius: '999px', backgroundColor: t.soft, border },
      k.row({ height: '32px', paddingInline: '16px', borderRadius: '999px' }, k.text('Monthly', 14, { color: t.muted, fontWeight: 500 })),
      k.row({ height: '32px', paddingInline: '16px', borderRadius: '999px', backgroundColor: t.text }, k.text('Yearly', 14, { color: t.bg, fontWeight: 600 })))),
    k.name('Tag/Save', pill(k, 'Save 20%', { h: 24, padX: 10, size: 12, bg: '#123524', color: '#4ade80', weight: 600 })));
  return k.col({ padding: '64px 80px', gap: '40px', alignItems: 'center', flexGrow: 1 },
    k.col({ gap: '16px', alignItems: 'center' },
      k.name('Tag/Eyebrow', pill(k, 'Pricing', { h: 26, padX: 12, size: 13, bg: '#1f1a3d', color: '#c4b5fd', weight: 600 })),
      k.text('Simple pricing that grows with you', 44, { fontWeight: 700, letterSpacing: '-0.02em' }),
      k.text('Start free. Upgrade when your team does.', 17, { color: t.muted }),
      toggle),
    k.row({ gap: '24px', alignItems: 'flex-start', paddingTop: '8px' },
      card(false, head('Starter', 'For trying things out on your own.', '$0', '/ month'),
        k.name('Button/Disabled', k.is('maybe', btn(k, 'Current plan', { ...full, bg: t.soft, color: t.faint }))),
        k.col({ gap: '12px' }, feature('3 projects'), feature('Community support'), feature('7-day history'))),
      card(true, ribbon, head('Pro', 'For small teams shipping every week.', '$24', '/ seat / month'),
        k.col({ gap: '8px', alignSelf: 'stretch' }, k.name('Button/Primary/Large', k.is('button', btn(k, 'Start 14-day trial', full))), k.text('Billed $288 yearly', 12, { color: t.faint, alignSelf: 'center' })),
        k.col({ gap: '12px' }, feature('Unlimited projects'), feature('AI summaries', 'New'), feature('Custom domains'), feature('Branching', 'Beta'), feature('Priority support'))),
      card(false, head('Enterprise', 'For companies with security reviews.', 'Custom', ''),
        k.name('Button/Secondary/Large', k.is('button', btn(k, 'Contact sales', { ...full, bg: 'transparent', color: t.text, line: t.line }))),
        k.col({ gap: '12px' }, feature('SSO and SCIM'), feature('Audit log'), feature('Data residency', 'Beta'), feature('99.99% uptime SLA')))),
    k.row({ gap: '16px', paddingTop: '8px' },
      k.text('Not sure which plan fits?', 15, { color: t.muted }),
      k.name('Button/Secondary/Small', k.is('button', btn(k, 'Compare plans', { h: 36, padX: 14, r: 999, bg: 'transparent', color: t.text, line: t.line, size: 13 }))),
      k.row({ gap: '4px' }, k.text('Talk to us', 15, { color: '#c4b5fd', fontWeight: 500 }), k.icon('arrowRight', 14, '#c4b5fd'))));
});

// 16. Feature grid with New and Beta pills and "Learn more" links.
const featureGrid = () => frame('Landing / Features', 1280, 920, sage, (k) => {
  const t = k.t;
  const tile = (icon: string, title: string, body: string, badge = '', extra = '') => k.col({ width: '373px', padding: '28px', gap: '14px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, flexShrink: 0 },
    k.row({ width: '44px', height: '44px', justifyContent: 'center', borderRadius: '12px', backgroundColor: '#e3ecdf' }, k.icon(icon, 20, t.primary)),
    k.row({ gap: '8px' }, k.text(title, 18, { fontWeight: 600 }),
      badge === 'New' ? pill(k, 'New', { h: 22, padX: 8, size: 11, bg: t.primary, color: '#ffffff', weight: 700 }) : badge ? pill(k, badge, { h: 22, padX: 8, size: 11, bg: 'transparent', line: t.faint, color: t.muted }) : ''),
    para(k, body, 15, { width: '317px' }),
    extra || k.row({ gap: '6px' }, k.text('Learn more', 14, { color: t.primary, fontWeight: 600 }), k.icon('arrowRight', 14, t.primary)));
  return k.col({ padding: '64px 60px', gap: '40px', flexGrow: 1 },
    k.col({ gap: '12px', width: '720px' },
      k.text('FEATURES', 12, { color: t.primary, fontWeight: 700, letterSpacing: '0.14em', fontFamily: 'Inter, Arial, sans-serif' }),
      k.text('Everything a small farm shop needs', 44, { fontWeight: 600, letterSpacing: '-0.01em' }),
      para(k, 'Take orders, plan harvests and send the weekly box list without a spreadsheet in sight.', 17, { width: '620px' })),
    k.col({ gap: '20px' },
      k.row({ gap: '20px', alignItems: 'stretch' },
        tile(P.leaf, 'Harvest planner', 'See what’s ready this week and what needs picking before Friday’s boxes go out.', 'New'),
        tile(P.users, 'Subscriber list', 'Pause, skip and swap boxes without an email back and forth.'),
        tile(P.truck, 'Delivery routes', 'Routes ordered by postcode, printed or on the driver’s phone.', 'Beta')),
      k.row({ gap: '20px', alignItems: 'stretch' },
        tile(P.chart, 'Weekly takings', 'Know what sold, what spoiled and what to grow more of next season.'),
        tile(P.sparkles, 'Recipe cards', 'Every box ships with a card written from what’s inside it.', 'New',
          k.row({ gap: '12px' }, k.is('button', btn(k, 'Try it now', { h: 34, padX: 14, r: 999, bg: '#e3ecdf', color: t.primary, size: 13 })), k.text('Free on every plan', 13, { color: t.muted }))),
        tile('mail', 'Box reminders', 'A friendly note the night before, with the option to skip.'))),
    k.row({ gap: '20px' },
      k.is('button', btn(k, 'See all 40+ features', { h: 44, padX: 20, r: 999, bg: 'transparent', color: t.text, line: t.text })),
      k.text('Read the changelog', 15, { color: t.text, textDecoration: 'underline' })));
});

// 17. Testimonials and an FAQ accordion.
const testimonialsFaq = () => frame('Landing / Testimonials and FAQ', 1280, 1120, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const quote = (words: string, name: string, role: string, co: string, ini: string, color: string) => k.name('Card/Testimonial', k.col({ width: '373px', padding: '24px', gap: '18px', borderRadius: '16px', border, backgroundColor: '#ffffff', flexShrink: 0 },
    k.row({ gap: '2px' }, ...[0, 1, 2, 3, 4].map(() => k.icon('star', 16, '#f59e0b'))),
    para(k, words, 15, { color: t.text, width: '325px' }),
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundColor: color, flexShrink: 0 }, k.text(ini, 14, { color: '#ffffff', fontWeight: 600 })),
      k.col({ gap: '2px' }, k.text(name, 14, { fontWeight: 600 }), k.text(role, 13, { color: t.muted })),
      grow(k),
      k.name('Tag/Company', pill(k, co, { h: 26, r: 6, padX: 10, size: 12, bg: '#ffffff', line: t.line, color: t.muted, weight: 600 })))));
  const faq = (q: string, open = false, a = '') => k.name('Accordion/Item', k.col({ paddingInline: '20px', borderRadius: '12px', border, backgroundColor: open ? '#f9fafb' : '#ffffff', alignSelf: 'stretch' },
    k.row({ height: '60px', gap: '12px', alignSelf: 'stretch' }, k.text(q, 16, { fontWeight: 500 }), grow(k),
      k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '999px', backgroundColor: open ? t.text : '#f3f4f6', flexShrink: 0 }, k.icon(open ? P.minus : 'plus', 14, open ? '#ffffff' : t.text))),
    open ? k.box({ paddingBottom: '20px' }, para(k, a, 15, { width: '760px' })) : ''));
  return k.col({ padding: '64px 60px', gap: '28px', alignItems: 'center', flexGrow: 1 },
    k.text('Teams that switched never looked back', 36, { fontWeight: 700, letterSpacing: '-0.02em' }),
    k.row({ gap: '20px', alignItems: 'stretch' },
      quote('We closed the books in two days instead of nine. Finance finally gets weekends.', 'Priya Natarajan', 'Controller', 'Globex', 'PN', '#7c3aed'),
      quote('The approval flow is the first one our managers have used without being chased.', 'Tom Becker', 'Head of Ops', 'Initech', 'TB', '#0891b2'),
      quote('Setup took an afternoon. We moved 4,000 vendors and nobody noticed.', 'Lina Okafor', 'CFO', 'Hooli', 'LO', '#db2777')),
    k.row({ gap: '4px' }, k.text('Read all 1,200 reviews on G2', 14, { color: t.primary, fontWeight: 500 }), k.icon('arrowRight', 14, t.primary)),
    k.text('Frequently asked questions', 28, { fontWeight: 700, paddingTop: '24px' }),
    k.col({ width: '840px', gap: '10px' },
      faq('How long does setup take?'),
      faq('Can I import from my current tool?', true, 'Yes. We import vendors, bills and approval rules from the five most common tools, and our team checks the result with you before you go live.'),
      faq('Do you support multiple currencies?'),
      faq('Is there a limit on approvers?'),
      faq('How is my data protected?'),
      faq('Can I cancel at any time?')),
    k.name('Card/CTA', k.row({ width: '840px', padding: '24px 28px', gap: '16px', borderRadius: '16px', backgroundColor: '#f3f4f6', marginTop: '12px' },
      k.col({ gap: '4px' }, k.text('Still have questions?', 18, { fontWeight: 600 }), k.text('Our team answers in under an hour on weekdays.', 14, { color: t.muted })),
      grow(k),
      k.name('Button/Secondary', k.is('button', btn(k, 'Join the community', { bg: '#ffffff', color: t.text, line: t.line }))),
      k.name('Button/Primary', k.is('button', btn(k, 'Contact support', {}))))));
});

// 18. Footer with a newsletter field, link columns and a status pill.
const footer = () => frame('Landing / Footer', 1440, 600, themes.dark, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const column = (title: string, links: [string, string?][]) => k.col({ gap: '12px', width: '160px', flexShrink: 0 }, k.text(title, 13, { color: t.text, fontWeight: 600 }),
    ...links.map(([w, tag]) => k.row({ gap: '8px' }, k.text(w, 14, { color: t.muted }), tag ? k.name('Tag/Hiring', pill(k, tag, { h: 20, padX: 7, size: 11, bg: '#0f2a1a', color: '#4ade80', weight: 600 })) : '')));
  const social = (shape: string) => k.name('IconButton/Social', k.is('maybe', iconBtn(k, shape, { s: 36, r: 999, line: t.line, color: t.muted })));
  return k.col({ padding: '56px 80px 32px', gap: '40px', flexGrow: 1, borderTop: border },
    k.row({ gap: '80px', alignItems: 'flex-start', alignSelf: 'stretch' },
      k.col({ gap: '14px', width: '400px', flexShrink: 0 },
        k.row({ gap: '8px' }, k.box({ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: t.primary }), k.text('Lumen', 18, { fontWeight: 700 })),
        k.text('Stay in the loop', 15, { fontWeight: 600, paddingTop: '8px' }),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.name('Input/Email', k.is('email', fld(k, { h: 44, ph: 'you@company.com', bg: t.field, style: { flexGrow: 1 } }))),
          k.name('Button/Primary', k.is('button', btn(k, 'Subscribe', { h: 44 })))),
        k.text('Monthly product notes. No spam, unsubscribe anytime.', 12, { color: t.faint })),
      grow(k),
      column('Product', [['Features'], ['Pricing'], ['Changelog'], ['Roadmap']]),
      column('Company', [['About'], ['Careers', 'Hiring'], ['Press'], ['Contact']]),
      column('Resources', [['Docs'], ['API reference'], ['Guides'], ['Status']])),
    grow(k),
    hr(k),
    k.row({ gap: '16px', alignSelf: 'stretch' },
      k.text('© 2026 Lumen Labs, Inc.', 13, { color: t.faint }),
      k.text('Privacy', 13, { color: t.faint }), k.text('Terms', 13, { color: t.faint }),
      k.name('Status/Pill', pill(k, 'All systems operational', { h: 28, padX: 12, size: 12, bg: 'transparent', line: t.line, color: t.muted, dot: '#22c55e' })),
      grow(k),
      k.name('Select/Language', k.is('maybe', k.row({ height: '32px', gap: '6px', paddingInline: '10px', borderRadius: '8px', border }, k.icon('globe', 14, t.muted), k.text('English', 13, { color: t.muted }), k.icon('chevronDown', 12, t.muted)))),
      social(P.hash), social('globe'), social(P.code)));
});

// 19. An article page under a cookie banner, toasts and a tooltip.
const cookieBanner = () => frame('Article with cookie banner', 1280, 800, themes.light, (k) => {
  const t = k.t;
  const page = k.col({ flexGrow: 1 },
    k.row({ height: '64px', paddingInline: '40px', gap: '28px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text('The Margin', 20, { fontWeight: 800, fontFamily: 'Georgia, serif' }), k.text('Essays', 14, { color: t.muted }), k.text('Interviews', 14, { color: t.muted }), k.text('Archive', 14, { color: t.muted }),
      grow(k), k.name('Button/Primary/Small', k.is('button', btn(k, 'Subscribe', { h: 34, padX: 14, size: 13, bg: '#111827' })))),
    k.col({ width: '720px', paddingTop: '48px', gap: '18px', marginLeft: '120px' },
      k.name('Tag/Category', pill(k, 'Essay', { h: 24, r: 4, padX: 8, size: 12, bg: '#fef3c7', color: '#92400e', weight: 600, style: { alignSelf: 'flex-start' } })),
      k.text('The quiet return of the paper notebook', 40, { fontWeight: 700, fontFamily: 'Georgia, serif', letterSpacing: '-0.01em', whiteSpace: 'normal' }),
      k.row({ position: 'relative', gap: '12px', alignSelf: 'stretch' },
        k.text('By Mira Chen · 6 min read', 14, { color: t.muted }), grow(k),
        k.name('IconButton/Share', k.is('maybe', iconBtn(k, 'copy', { s: 32, line: t.line }))),
        k.name('Tooltip', k.row({ position: 'absolute', right: '-22px', top: '-38px', height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('Copy link', 12, { color: '#ffffff' })))),
      k.box({ height: '240px', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #e7e5e4, #d6d3d1)', alignSelf: 'stretch' }),
      para(k, 'Somewhere between the third productivity app and the fourth, a lot of us went back to paper. Not out of nostalgia, but because a page doesn’t ping.', 17, { color: t.text, width: '720px', fontFamily: 'Georgia, serif', lineHeight: '28px' })));
  const banner = k.name('Banner/Cookie', k.row({ position: 'absolute', left: '24px', right: '24px', bottom: '24px', padding: '20px 24px', gap: '16px', borderRadius: '14px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 20px 50px rgba(0,0,0,0.15)' },
    k.col({ gap: '6px', flexGrow: 1 }, k.text('We use cookies', 16, { fontWeight: 600 }),
      k.row({ gap: '4px' }, k.text('We use cookies to keep you signed in and to see how the site is used. Read our', 14, { color: t.muted }), k.text('cookie policy', 14, { color: t.primary, textDecoration: 'underline' }))),
    k.name('Button/Ghost', k.is('button', btn(k, 'Customize', { bg: 'transparent', color: t.text, padX: 16 }))),
    k.name('Button/Secondary', k.is('button', btn(k, 'Reject all', { bg: '#ffffff', color: t.text, line: t.line }))),
    k.name('Button/Primary', k.is('button', btn(k, 'Accept all', {})))));
  const toasts = k.col({ position: 'absolute', right: '24px', top: '84px', width: '360px', gap: '10px' },
    k.name('Toast/Success', k.row({ height: '48px', gap: '10px', paddingInline: '14px', borderRadius: '10px', backgroundColor: '#111827', alignSelf: 'stretch' }, k.icon('check', 16, '#4ade80'), k.text('Saved to your reading list', 14, { color: '#ffffff' }), grow(k), k.text('Undo', 14, { color: '#93c5fd', fontWeight: 600 }))),
    k.name('Toast/Error', k.row({ padding: '12px 14px', gap: '10px', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 8px 24px rgba(0,0,0,0.10)', alignSelf: 'stretch', alignItems: 'flex-start' },
      k.icon(P.alert, 16, RED, { marginTop: '2px' }),
      k.col({ gap: '8px', flexGrow: 1 }, k.text('Couldn’t save your highlight', 14, { fontWeight: 600 }), k.text('Check your connection and try again.', 13, { color: t.muted }),
        k.row({ gap: '10px' }, k.name('Button/Secondary/Small', k.is('button', btn(k, 'Retry', { h: 28, padX: 10, size: 13, bg: '#ffffff', color: t.text, line: t.line }))), k.text('Dismiss', 13, { color: t.muted }))),
      k.icon('x', 14, t.faint))));
  return k.col({ position: 'relative', flexGrow: 1 }, page, toasts, banner);
});

// 20. A blog post with category tags, inline code, related posts and a comment box.
const blogPost = () => frame('Blog / Post', 1280, 1240, themes.warm, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const code = (w: string) => k.row({ height: '22px', paddingInline: '6px', borderRadius: '4px', backgroundColor: t.soft, border }, k.text(w, 13, { fontFamily: MONO }));
  const toc = (w: string, on = false) => k.row({ gap: '10px', height: '28px' }, k.box({ width: '2px', height: '20px', backgroundColor: on ? t.primary : 'transparent' }), k.text(w, 14, { color: on ? t.text : t.muted, fontWeight: on ? 600 : 400, fontFamily: 'Inter, Arial, sans-serif' }));
  const related = (cat: string, title: string) => k.col({ width: '330px', gap: '12px', flexShrink: 0 },
    k.box({ height: '150px', borderRadius: '10px', backgroundColor: '#e7e0d6', alignSelf: 'stretch' }),
    pill(k, cat, { h: 22, r: 4, padX: 8, size: 11, bg: '#ffffff', line: t.line, color: t.muted, weight: 600, style: { alignSelf: 'flex-start' } }),
    k.text(title, 18, { fontWeight: 600 }),
    k.row({ gap: '4px' }, k.text('Read more', 14, { color: t.primary, fontWeight: 600 }), k.icon('arrowRight', 14, t.primary)));
  const share = (shape: string) => k.is('maybe', iconBtn(k, shape, { s: 36, r: 999, line: t.line, color: t.text }));
  return k.col({ flexGrow: 1 },
    k.row({ height: '64px', paddingInline: '48px', gap: '24px', borderBottom: border, alignSelf: 'stretch' },
      k.text('Fieldnotes', 20, { fontWeight: 700 }), grow(k), k.text('Design', 14, { color: t.muted }), k.text('Engineering', 14, { color: t.muted }), k.text('Culture', 14, { color: t.muted }),
      k.is('button', btn(k, 'Subscribe', { h: 36, padX: 14, size: 13, bg: 'transparent', color: t.text, line: t.text, r: 999 }))),
    k.row({ gap: '64px', padding: '48px', alignItems: 'flex-start' },
      k.col({ width: '200px', gap: '4px', flexShrink: 0 }, k.text('On this page', 12, { color: t.faint, fontWeight: 600, paddingBottom: '6px' }), toc('Why it breaks', true), toc('The box model'), toc('A safer default'), toc('What we shipped')),
      k.col({ width: '700px', gap: '20px', flexShrink: 0 },
        k.row({ gap: '8px' }, pill(k, 'Engineering', { h: 24, r: 4, padX: 8, size: 12, bg: '#dbeafe', color: '#1e40af', weight: 600 }), pill(k, 'CSS', { h: 24, r: 4, padX: 8, size: 12, bg: '#ede9fe', color: '#5b21b6', weight: 600 })),
        k.text('Why our cards kept overflowing', 40, { fontWeight: 700, letterSpacing: '-0.01em' }),
        k.row({ gap: '12px' }, k.avatar('MC', 36), k.col({ gap: '2px' }, k.text('Mira Chen', 14, { fontWeight: 600 }), k.text('Nov 21, 2026 · 8 min read', 13, { color: t.muted }))),
        k.box({ height: '260px', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #d6cfc4, #efe9e0)', alignSelf: 'stretch' }),
        para(k, 'Every few months a card in our dashboard would grow past its column. The fix was always the same one-liner, and it was always forgotten again.', 18, { color: t.text, width: '700px', lineHeight: '30px' }),
        k.row({ gap: '6px' }, k.text('The culprit was', 18, { color: t.text }), code('box-sizing'), k.text('left at its default of', 18, { color: t.text }), code('content-box'), k.text('.', 18, { color: t.text })),
        k.box({ paddingLeft: '20px', borderLeft: `3px solid ${t.primary}` }, k.text('“Padding should never make a box bigger than you asked for.”', 22, { fontStyle: 'italic', whiteSpace: 'normal' })),
        k.row({ gap: '8px', paddingTop: '8px' }, ...['#css', '#layout', '#debugging'].map((w) => pill(k, w, { h: 28, padX: 12, size: 13, bg: 'transparent', line: t.line, color: t.muted }))),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingBlock: '8px', borderTop: border, borderBottom: border }, k.text('Share', 14, { color: t.muted }), grow(k), share(P.share), share('copy'), share('mail')),
        k.col({ gap: '10px', alignSelf: 'stretch' }, k.text('Leave a comment', 16, { fontWeight: 600 }),
          k.is('maybe', area(k, { h: 96, ph: 'What did you think?', r: 10 })),
          k.row({ alignSelf: 'stretch' }, k.text('Be kind. Comments are moderated.', 12, { color: t.faint }), grow(k), k.is('button', btn(k, 'Post comment', { h: 36, padX: 14, size: 13 })))))),
    k.col({ paddingInline: '48px', gap: '20px' }, k.text('Keep reading', 22, { fontWeight: 700 }),
      k.row({ gap: '24px' }, related('Design', 'Designing for the 3 AM on-call'), related('Engineering', 'A year of server components'), related('Culture', 'Writing docs nobody skims'))));
});

// 21. Mobile shipping form with floating and filled labels.
const shippingMobile = () => frame('Checkout / Shipping (mobile)', 390, 844, themes.material, (k) => {
  const t = k.t, error = '#b3261e';
  const outlined = (label: string, value: string, o: { err?: boolean, ph?: boolean, w?: string, focus?: boolean, trail?: string } = {}) => {
    const c = o.err ? error : o.focus ? t.primary : t.line;
    return k.box({ position: 'relative', height: '56px', display: 'flex', alignItems: 'center', gap: '8px', paddingInline: '16px', borderRadius: '4px', border: `${o.focus || o.err ? 2 : 1}px solid ${c}`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }) },
      o.ph ? k.text(label, 16, { color: t.muted }) : k.text(value, 16),
      o.focus ? k.box({ width: '1.5px', height: '20px', backgroundColor: t.primary }) : '',
      grow(k), o.trail ? k.icon(o.trail, 20, t.muted) : '',
      o.ph ? '' : k.box({ position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: t.bg }, k.text(label, 12, { color: o.err ? error : o.focus ? t.primary : t.muted })));
  };
  const filled = (label: string, value: string) => k.col({ height: '56px', justifyContent: 'center', gap: '2px', paddingInline: '16px', borderRadius: '4px 4px 0px 0px', backgroundColor: '#e7e0ec', borderBottom: `1px solid ${t.muted}`, alignSelf: 'stretch', flexShrink: 0 }, k.text(label, 12, { color: t.muted }), k.text(value, 16));
  const f = (n: string, kind: Want, html: string) => k.name(n, k.is(kind, html));
  return k.col({ flexGrow: 1 },
    k.box({ height: '36px', flexShrink: 0 }),
    k.row({ height: '64px', paddingInline: '8px', gap: '8px', alignSelf: 'stretch' }, k.is('maybe', iconBtn(k, 'arrowLeft', { s: 48, r: 999, color: t.text, i: 22 })), k.text('Shipping', 22)),
    k.col({ paddingInline: '16px', gap: '16px', flexGrow: 1 },
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Step 2 of 3', 12, { color: t.muted }), k.box({ height: '4px', borderRadius: '999px', backgroundColor: t.soft, alignSelf: 'stretch' }, k.box({ width: '66%', height: '4px', borderRadius: '999px', backgroundColor: t.primary }))),
      f('TextField/Filled', 'field', filled('Phone', '+1 415 555 0132')),
      f('TextField/Outlined', 'field', outlined('Full name', 'Ada Lovelace')),
      f('TextField/Outlined/Focused', 'field', outlined('Street address', '2200 Mission St', { focus: true })),
      f('TextField/Outlined/Empty', 'field', outlined('Apt, suite (optional)', '', { ph: true })),
      k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' },
        f('TextField/Outlined', 'field', outlined('City', 'San Francisco', { w: '200px' })),
        k.col({ gap: '4px', flexGrow: 1 }, f('TextField/Outlined/Error', 'field', outlined('ZIP', '9410', { err: true })), k.text('Enter 5 digits', 12, { color: error, paddingLeft: '16px' }))),
      f('Select/Outlined', 'maybe', outlined('Country', 'United States', { trail: 'chevronDown' })),
      k.row({ gap: '12px' }, k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '2px', backgroundColor: t.primary }, k.icon('check', 14, '#ffffff')), k.text('Save this address for next time', 14))),
    k.row({ padding: '12px 16px 30px', gap: '8px', alignSelf: 'stretch' },
      k.name('Button/Text', k.is('button', btn(k, 'Back', { h: 40, padX: 12, r: 999, bg: 'transparent', color: t.primary, weight: 500 }))),
      grow(k),
      k.name('Button/Filled', k.is('button', btn(k, 'Continue to payment', { h: 40, padX: 24, r: 999, weight: 500 })))));
});

// 22. Address book: cards with text links, a "Default" tag and a dashed add tile.
const addressBook = () => frame('Account / Addresses', 1280, 780, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const link = (w: string, color = t.primary) => k.text(w, 14, { color, fontWeight: 500 });
  const addr = (name: string, lines: string[], phone: string, isDefault = false) => k.col({ width: '360px', height: '220px', padding: '20px', gap: '10px', borderRadius: '12px', border: isDefault ? `1.5px solid ${t.text}` : border, backgroundColor: '#ffffff', flexShrink: 0 },
    k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(name, 15, { fontWeight: 600 }), isDefault ? pill(k, 'Default', { h: 22, r: 6, padX: 8, bg: '#111827', color: '#ffffff', weight: 600 }) : '', grow(k), k.icon('home', 16, t.faint)),
    k.col({ gap: '2px' }, ...lines.map((l) => k.text(l, 14, { color: t.muted }))),
    k.row({ gap: '6px' }, k.icon(P.phone, 13, t.faint), k.text(phone, 13, { color: t.muted })),
    grow(k),
    k.row({ gap: '16px' }, link('Edit'), link('Remove', t.muted), isDefault ? '' : link('Set as default')));
  return k.col({ padding: '40px 56px', gap: '28px', flexGrow: 1, backgroundColor: '#fafafa' },
    k.row({ alignSelf: 'stretch' }, k.col({ gap: '4px' }, k.text('Addresses', 26, { fontWeight: 700 }), k.text('Where we send your orders.', 14, { color: t.muted })), grow(k), k.is('button', btn(k, 'Add address', { lead: 'plus' }))),
    k.row({ gap: '24px', flexWrap: 'wrap', alignSelf: 'stretch' },
      addr('Home', ['2200 Mission St, Apt 4', 'San Francisco, CA 94110', 'United States'], '+1 415 555 0132', true),
      addr('Office', ['500 Howard St, Floor 3', 'San Francisco, CA 94105', 'United States'], '+1 415 555 0177'),
      addr('Mum’s place', ['18 Rue des Martyrs', '75009 Paris', 'France'], '+33 1 42 68 53 00'),
      addr('Studio', ['Unit 7, 41 Wharf Rd', 'London N1 7GR', 'United Kingdom'], '+44 20 7946 0123'),
      k.is('maybe', k.col({ width: '360px', height: '220px', justifyContent: 'center', alignItems: 'center', gap: '10px', borderRadius: '12px', border: `1.5px dashed ${t.faint}`, flexShrink: 0 },
        k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#f3f4f6' }, k.icon('plus', 18, t.text)),
        k.text('Add a new address', 14, { fontWeight: 500 })))));
});

// 23. Booking on a phone: day chips, time slots and one real field.
const booking = () => frame('Book an appointment', 390, 844, themes.dark, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const day = (d: string, n: string, on = false, off = false) => k.col({ width: '46px', height: '64px', justifyContent: 'center', alignItems: 'center', gap: '2px', borderRadius: '12px', backgroundColor: on ? t.primary : t.field, border: on ? undefined : border, flexShrink: 0 },
    k.text(d, 11, { color: on ? '#c7d6ff' : t.faint }), k.text(n, 17, { fontWeight: 600, color: off ? t.faint : t.text }));
  const slot = (w: string, state: 'on' | 'off' | '' = '') => k.row({ height: '44px', flexGrow: 1, flexBasis: '0px', justifyContent: 'center', borderRadius: '10px', border: state === 'on' ? `1.5px solid ${t.primary}` : border, backgroundColor: state === 'on' ? 'rgba(20,71,230,0.18)' : 'transparent' },
    k.text(w, 15, { color: state === 'off' ? t.faint : t.text, fontWeight: state === 'on' ? 600 : 400, textDecoration: state === 'off' ? 'line-through' : 'none' }));
  return k.col({ flexGrow: 1 },
    k.box({ height: '44px', flexShrink: 0 }),
    k.row({ height: '56px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch' }, k.icon('arrowLeft', 22, t.text), k.avatar('DR', 36), k.col({ gap: '1px' }, k.text('Dr. Rivera', 16, { fontWeight: 600 }), k.text('Physiotherapist', 12, { color: t.muted }))),
    k.col({ padding: '16px', gap: '18px', flexGrow: 1 },
      k.row({ alignSelf: 'stretch' }, k.text('December 2026', 17, { fontWeight: 600 }), grow(k), k.icon('chevronRight', 18, t.muted)),
      k.row({ gap: '8px' }, day('Mon', '12', false, true), day('Tue', '13', true), day('Wed', '14'), day('Thu', '15'), day('Fri', '16'), day('Sat', '17', false, true), day('Sun', '18', false, true)),
      k.text('Available times', 14, { color: t.muted }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, slot('09:00', 'off'), slot('09:30'), slot('10:00')),
      k.row({ gap: '8px', alignSelf: 'stretch' }, slot('10:30', 'on'), slot('11:00'), slot('11:30', 'off')),
      k.row({ gap: '8px', alignSelf: 'stretch' }, slot('14:00'), slot('14:30'), slot('15:00')),
      k.text('Visit type', 14, { color: t.muted }),
      k.row({ padding: '4px', gap: '4px', borderRadius: '10px', backgroundColor: t.soft, alignSelf: 'stretch' },
        k.row({ flexGrow: 1, height: '34px', justifyContent: 'center', gap: '6px', borderRadius: '7px', backgroundColor: t.field }, k.icon('user', 14, t.text), k.text('In person', 14, { fontWeight: 600 })),
        k.row({ flexGrow: 1, height: '34px', justifyContent: 'center', gap: '6px' }, k.icon(P.video, 14, t.muted), k.text('Video', 14, { color: t.muted }))),
      k.is('field', fld(k, { h: 44, ph: 'Reason for visit (optional)', r: 10 }))),
    k.col({ padding: '14px 16px 30px', gap: '10px', borderTop: border },
      k.row({ gap: '8px' }, k.icon('calendar', 14, t.muted), k.text('Tue, Dec 13 · 10:30 AM · 45 min', 13, { color: t.muted })),
      k.is('button', btn(k, 'Confirm booking', { h: 50, r: 12, w: '100%', size: 16 }))));
});

// 24. Onboarding: big selectable chips and option rows.
const onboarding = () => frame('Onboarding / Interests', 390, 844, lavender, (k) => {
  const t = k.t;
  const chip = (w: string, icon: string, on = false) => k.name(on ? 'Chip/Large/Selected' : 'Chip/Large', k.row({ height: '44px', gap: '8px', paddingInline: '16px', borderRadius: '999px', backgroundColor: on ? t.primary : '#ffffff', border: on ? undefined : `1.5px solid ${t.line}`, flexShrink: 0 },
    k.icon(on ? 'check' : icon, 16, on ? '#ffffff' : t.muted), k.text(w, 15, { color: on ? '#ffffff' : t.text, fontWeight: 600 })));
  const option = (w: string, sub: string, on = false) => k.name('OptionCard', k.row({ height: '64px', gap: '12px', paddingInline: '16px', borderRadius: '14px', backgroundColor: '#ffffff', border: on ? `2px solid ${t.primary}` : `1.5px solid ${t.line}`, alignSelf: 'stretch' },
    k.col({ gap: '2px', flexGrow: 1 }, k.text(w, 15, { fontWeight: 600 }), k.text(sub, 12, { color: t.muted })),
    k.box({ width: '20px', height: '20px', borderRadius: '999px', border: on ? `6px solid ${t.primary}` : `1.5px solid ${t.faint}`, flexShrink: 0 })));
  return k.col({ flexGrow: 1 },
    k.box({ height: '44px', flexShrink: 0 }),
    k.row({ height: '48px', paddingInline: '20px', gap: '6px', alignSelf: 'stretch' }, ...[1, 2, 3, 4].map((i) => k.box({ width: i === 2 ? '24px' : '8px', height: '8px', borderRadius: '999px', backgroundColor: i <= 2 ? t.primary : t.line })), grow(k), k.text('Skip', 15, { color: t.muted, fontWeight: 600 })),
    k.col({ paddingInline: '20px', gap: '16px', flexGrow: 1 },
      k.text('What are you into?', 28, { fontWeight: 800, letterSpacing: '-0.02em' }),
      k.text('Pick at least 3. We’ll tune your feed.', 15, { color: t.muted }),
      k.name('Input/Search', k.is('search', fld(k, { h: 44, r: 999, lead: 'search', ph: 'Search topics', bg: '#ffffff' }))),
      k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' },
        chip('Design', P.layers, true), chip('Running', P.zap), chip('Cooking', P.leaf, true), chip('Photography', P.image), chip('Jazz', 'play'), chip('Startups', P.chart, true), chip('Travel', 'globe')),
      k.text('How often do you read?', 15, { fontWeight: 700, paddingTop: '6px' }),
      option('Every day', 'A few minutes each morning', true), option('A few times a week', 'When something catches my eye')),
    k.col({ padding: '16px 20px 30px', gap: '10px' },
      k.name('Button/Primary/Block', k.is('button', btn(k, 'Continue · 3 selected', { h: 52, r: 999, w: '100%', size: 16 })))));
});

// 25. A survey: NPS keys, radio rows with an inline "Other" field, a textarea.
const survey = () => frame('Survey / Feedback', 1280, 900, ink, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const nps = k.row({ gap: '8px' }, ...Array.from({ length: 11 }, (_, i) => k.row({ width: '52px', height: '48px', justifyContent: 'center', borderRadius: '10px', border: i === 9 ? `2px solid ${t.text}` : border, backgroundColor: i === 9 ? t.text : '#ffffff', flexShrink: 0 }, k.text(String(i), 16, { color: i === 9 ? '#ffffff' : t.text, fontWeight: 600 }))));
  const radio = (on: boolean) => k.box({ width: '18px', height: '18px', borderRadius: '999px', border: on ? `5px solid ${t.primary}` : `1.5px solid ${t.faint}`, backgroundColor: '#ffffff', flexShrink: 0 });
  const option = (w: string, on = false, extra = '') => k.row({ height: '52px', gap: '12px', paddingInline: '16px', borderRadius: '10px', border: on ? `1.5px solid ${t.primary}` : border, backgroundColor: on ? '#fdf1ec' : '#ffffff', alignSelf: 'stretch' }, radio(on), k.text(w, 15), extra);
  const q = (n: string, title: string, ...kids: string[]) => k.col({ gap: '14px', alignSelf: 'stretch' }, k.row({ gap: '10px' }, k.text(n, 13, { color: t.primary, fontWeight: 700 }), k.text(title, 18, { fontWeight: 600 })), ...kids);
  return k.col({ padding: '48px 0px', alignItems: 'center', flexGrow: 1 },
    k.col({ width: '760px', gap: '36px' },
      k.col({ gap: '10px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Question 3 of 5', 13, { color: t.muted }), grow(k), k.text('Save and finish later', 13, { color: t.muted, textDecoration: 'underline' })),
        k.box({ height: '4px', borderRadius: '999px', backgroundColor: t.soft, alignSelf: 'stretch' }, k.box({ width: '60%', height: '4px', borderRadius: '999px', backgroundColor: t.primary }))),
      q('1', 'How likely are you to recommend Lumen to a colleague?', nps, k.row({ alignSelf: 'stretch' }, k.text('Not at all likely', 12, { color: t.muted }), grow(k), k.text('Extremely likely', 12, { color: t.muted }))),
      q('2', 'What made you choose us?',
        option('Price'), option('The AI summaries', true), option('Our team already used it'),
        option('Other:', false, k.is('field', fld(k, { h: 34, w: '420px', ph: 'Tell us', r: 6 })))),
      q('3', 'Anything else we should know?', k.is('maybe', area(k, { h: 110, ph: 'Optional', r: 10 }))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('button', btn(k, 'Previous', { h: 44, bg: '#ffffff', color: t.text, line: t.line, lead: 'arrowLeft' })),
        grow(k),
        k.is('button', btn(k, 'Next question', { h: 44, trail: 'arrowRight' })))));
});

// 26. Alerts, banners, an error summary, an empty state and a snackbar.
const alerts = () => frame('Feedback / Alerts', 1280, 940, themes.light, (k) => {
  const t = k.t;
  const alert = (o: { bg: string, line: string, icon: string, color: string }, ...kids: string[]) => k.row({ padding: '14px 16px', gap: '12px', borderRadius: '10px', backgroundColor: o.bg, border: `1px solid ${o.line}`, alignSelf: 'stretch', alignItems: 'flex-start' }, k.icon(o.icon, 18, o.color, { marginTop: '1px' }), ...kids);
  const left = k.col({ width: '600px', gap: '16px', flexShrink: 0 },
    k.text('Alerts', 13, { color: t.muted, fontWeight: 600 }),
    k.name('Alert/Error', alert({ bg: '#fef2f2', line: '#fecaca', icon: P.alert, color: RED },
      k.col({ gap: '6px' }, k.text('There are 2 problems with your application', 14, { fontWeight: 600, color: '#991b1b' }),
        k.text('• Enter your date of birth', 14, { color: '#b91c1c', textDecoration: 'underline' }), k.text('• Upload a photo ID', 14, { color: '#b91c1c', textDecoration: 'underline' })))),
    k.name('Alert/Warning', alert({ bg: '#fffbeb', line: '#fde68a', icon: 'clock', color: AMBER },
      k.col({ gap: '4px', flexGrow: 1 }, k.text('Your trial ends in 3 days', 14, { fontWeight: 600, color: '#92400e' }), k.text('Upgrade to keep your projects and history.', 14, { color: '#92400e' })),
      k.name('Button/Primary/Small', k.is('button', btn(k, 'Upgrade now', { h: 32, padX: 12, size: 13, bg: '#b45309' }))),
      k.icon('x', 16, '#b45309', { marginTop: '8px' }))),
    k.name('Alert/Info', alert({ bg: '#eff6ff', line: '#bfdbfe', icon: 'info', color: '#2563eb' },
      k.text('Scheduled maintenance on Sunday, 2–4 AM UTC.', 14, { color: '#1e3a8a' }), grow(k), k.text('View status', 14, { color: '#1d4ed8', fontWeight: 600 }))),
    k.name('Alert/Success', alert({ bg: '#f0fdf4', line: '#bbf7d0', icon: 'check', color: GREEN }, k.text('Your changes were saved.', 14, { color: '#14532d' }))),
    k.name('Banner/Verify', k.row({ height: '52px', paddingInline: '16px', gap: '12px', borderRadius: '10px', backgroundColor: '#1e293b', alignSelf: 'stretch' },
      k.icon('mail', 16, '#cbd5e1'), k.text('Verify your email to unlock sharing.', 14, { color: '#ffffff' }), grow(k),
      k.name('Button/Secondary/Small', k.is('button', btn(k, 'Resend email', { h: 32, padX: 12, size: 13, bg: 'transparent', color: '#ffffff', line: '#64748b' }))))));
  const right = k.col({ flexGrow: 1, gap: '16px' },
    k.text('Form errors', 13, { color: t.muted, fontWeight: 600 }),
    k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Date of birth', 13, { fontWeight: 600 }),
      k.name('Input/Error', k.is('field', fld(k, { value: '31 / 02 / 1990', line: RED, ring: '0 0 0 3px rgba(220,38,38,0.12)', trail: P.alert, trailColor: RED }))),
      k.text('That date doesn’t exist.', 12, { color: RED })),
    k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Photo ID', 13, { fontWeight: 600 }),
      k.name('Dropzone', k.is('maybe', k.col({ height: '120px', justifyContent: 'center', alignItems: 'center', gap: '6px', borderRadius: '10px', border: `1.5px dashed ${RED}`, backgroundColor: '#fffafa', alignSelf: 'stretch' },
        k.icon('upload', 20, t.muted), k.row({ gap: '4px' }, k.text('Drag a file here or', 14, { color: t.muted }), k.text('browse', 14, { color: t.primary, fontWeight: 600 })), k.text('PNG or JPG, up to 10 MB', 12, { color: t.faint })))),
      k.text('Upload a photo ID to continue.', 12, { color: RED })),
    k.text('Empty state', 13, { color: t.muted, fontWeight: 600, paddingTop: '8px' }),
    k.name('EmptyState', k.col({ padding: '32px', gap: '12px', alignItems: 'center', borderRadius: '12px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.row({ width: '48px', height: '48px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#f3f4f6' }, k.icon(P.card, 22, t.muted)),
      k.text('No invoices yet', 16, { fontWeight: 600 }), k.text('Create your first invoice to get paid faster.', 14, { color: t.muted }),
      k.row({ gap: '10px', paddingTop: '6px' },
        k.name('Button/Secondary', k.is('button', btn(k, 'Import CSV', { bg: '#ffffff', color: t.text, line: t.line, lead: 'upload' }))),
        k.name('Button/Primary', k.is('button', btn(k, 'Create invoice', { lead: 'plus' })))))));
  const snackbar = k.name('Snackbar', k.row({ position: 'absolute', left: '440px', bottom: '28px', width: '400px', height: '48px', paddingInline: '16px', gap: '12px', borderRadius: '8px', backgroundColor: '#323232', boxShadow: '0 6px 20px rgba(0,0,0,0.25)' },
    k.text('Conversation archived', 14, { color: '#ffffff' }), grow(k), k.text('UNDO', 14, { color: '#bb86fc', fontWeight: 600, letterSpacing: '0.04em' })));
  return k.col({ position: 'relative', padding: '40px 56px', gap: '24px', flexGrow: 1 },
    k.text('Feedback patterns', 26, { fontWeight: 700 }),
    k.row({ gap: '40px', alignItems: 'flex-start', alignSelf: 'stretch' }, left, right),
    snackbar);
});

// 27. Overlays shown open, each anchored under its trigger.
const overlays = () => frame('Overlays / Menus and popovers', 1280, 820, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const panel = (title: string, ...kids: string[]) => k.col({ position: 'relative', width: '380px', height: '640px', padding: '24px', gap: '12px', borderRadius: '16px', backgroundColor: '#f6f7f9', flexShrink: 0 }, k.text(title, 12, { color: t.muted, fontWeight: 600, letterSpacing: '0.06em' }), ...kids);
  const pop = (style: object, ...kids: string[]) => k.col({ position: 'absolute', padding: '6px', gap: '2px', borderRadius: '12px', border, backgroundColor: '#ffffff', boxShadow: '0 16px 40px rgba(16,24,40,0.14)', ...style }, ...kids);
  const kbd = (w: string) => k.row({ height: '20px', paddingInline: '5px', borderRadius: '4px', border, backgroundColor: '#f9fafb' }, k.text(w, 11, { color: t.muted, fontFamily: MONO }));
  const item = (icon: string, w: string, short = '', o: { on?: boolean, red?: boolean } = {}) => k.name('Menu/Item', k.row({ height: '34px', gap: '10px', paddingInline: '10px', borderRadius: '6px', backgroundColor: o.on ? '#f3f4f6' : 'transparent', alignSelf: 'stretch' },
    k.icon(icon, 15, o.red ? RED : t.muted), k.text(w, 14, { color: o.red ? RED : t.text }), grow(k), short ? kbd(short) : ''));
  const menuPanel = panel('DROPDOWN MENU',
    k.name('Dropdown/Trigger', k.is('maybe', btn(k, 'Actions', { bg: '#ffffff', color: t.text, line: t.line, trail: 'chevronDown', style: { alignSelf: 'flex-start' } }))),
    pop({ left: '24px', top: '104px', width: '240px' },
      item(P.pencil, 'Rename', 'R', { on: true }), item('copy', 'Duplicate', '⌘D'), item(P.share, 'Move to…'), item(P.download, 'Export'), hr(k, t.line, { marginBlock: '4px' }), item('trash', 'Delete', '⌫', { red: true })));
  const dayCell = (n: number) => {
    const inRange = n >= 3 && n <= 9, edge = n === 3 || n === 9;
    return k.row({ width: '40px', height: '34px', justifyContent: 'center', borderRadius: edge ? '8px' : '0px', backgroundColor: edge ? t.primary : inRange ? '#dbeafe' : 'transparent', flexShrink: 0 },
      k.text(n > 31 ? String(n - 31) : String(n), 13, { color: edge ? '#ffffff' : n > 31 ? t.faint : t.text, fontWeight: edge ? 600 : 400 }));
  };
  const weeks = [0, 1, 2, 3, 4].map((w) => k.row({ gap: '2px' }, ...[1, 2, 3, 4, 5, 6, 7].map((d) => dayCell(w * 7 + d))));
  const datePanel = panel('DATE RANGE POPOVER',
    k.name('DatePicker/Trigger', k.is('maybe', fld(k, { lead: 'calendar', value: 'Dec 3 – Dec 9, 2026', trail: 'chevronDown', line: t.primary, ring: '0 0 0 3px rgba(37,99,235,0.18)' }))),
    pop({ left: '24px', top: '104px', width: '320px', padding: '14px', gap: '6px' },
      k.row({ alignSelf: 'stretch', paddingBottom: '6px' },
        k.is('maybe', iconBtn(k, 'arrowLeft', { s: 28, line: t.line, i: 14 })), grow(k), k.text('December 2026', 14, { fontWeight: 600 }), grow(k), k.is('maybe', iconBtn(k, 'arrowRight', { s: 28, line: t.line, i: 14 }))),
      k.row({ gap: '2px' }, ...['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => k.row({ width: '40px', height: '24px', justifyContent: 'center' }, k.text(d, 11, { color: t.faint, fontWeight: 600 })))),
      ...weeks,
      hr(k, t.line, { marginBlock: '8px' }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('7 nights', 13, { color: t.muted }), grow(k),
        k.name('Button/Secondary/Small', k.is('button', btn(k, 'Cancel', { h: 32, padX: 12, size: 13, bg: '#ffffff', color: t.text, line: t.line }))),
        k.name('Button/Primary/Small', k.is('button', btn(k, 'Apply', { h: 32, padX: 12, size: 13 }))))));
  const person = (ini: string, name: string, mail: string, role: string) => k.row({ gap: '10px', height: '44px', alignSelf: 'stretch' }, k.avatar(ini, 28), k.col({ gap: '1px', flexGrow: 1 }, k.text(name, 13, { fontWeight: 500 }), k.text(mail, 12, { color: t.muted })),
    role === 'Owner' ? k.text('Owner', 13, { color: t.muted }) : k.name('Select/Role', k.is('maybe', k.row({ height: '28px', gap: '4px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#f3f4f6' }, k.text(role, 13), k.icon('chevronDown', 12, t.muted)))));
  const sharePanel = panel('SHARE POPOVER',
    k.row({ gap: '8px' }, k.name('Button/Primary', k.is('button', btn(k, 'Share', { lead: P.users })))),
    pop({ left: '24px', top: '104px', width: '332px', padding: '16px', gap: '12px' },
      k.text('Share “Q4 roadmap”', 15, { fontWeight: 600 }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.name('Input/Email', k.is('email', fld(k, { h: 36, ph: 'Add people by email', size: 13, style: { flexGrow: 1 } }))), k.name('Button/Primary/Small', k.is('button', btn(k, 'Invite', { h: 36, padX: 12, size: 13 })))),
      person('AL', 'Ada Lovelace', 'ada@lumen.so', 'Owner'), person('GH', 'Grace Hopper', 'grace@lumen.so', 'Can edit'), person('KJ', 'Katherine J.', 'kj@lumen.so', 'Can view'),
      hr(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.toggle(true), k.text('Anyone with the link can view', 13), grow(k)),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('maybe', k.row({ height: '34px', flexGrow: 1, paddingInline: '10px', borderRadius: '8px', border, backgroundColor: '#f9fafb' }, k.text('lumen.so/s/q4-8fd2', 13, { color: t.muted }))),
        k.name('Button/Secondary/Small', k.is('button', btn(k, 'Copy link', { h: 34, padX: 12, size: 13, bg: '#ffffff', color: t.text, line: t.line, lead: 'copy' }))))));
  return k.col({ padding: '40px', gap: '24px', flexGrow: 1 },
    k.row({ gap: '12px' }, k.text('Overlays', 26, { fontWeight: 700 }), pill(k, 'Open states', { h: 24, r: 6, bg: '#f3f4f6', color: t.muted })),
    k.row({ gap: '20px', alignItems: 'flex-start' }, menuPanel, datePanel, sharePanel));
});

// 28. Sign-in where every layer kept Paper's default name.
const paperDefaults = () => frame('Sign in', 1280, 800, mint, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const left = k.name('Frame 2', k.col({ position: 'relative', width: '560px', alignSelf: 'stretch', backgroundImage: 'linear-gradient(160deg, #0f766e, #134e4a)', flexShrink: 0 },
    k.name('Text', k.text('Grove', 22, { color: '#ffffff', fontWeight: 700, position: 'absolute', left: '48px', top: '40px' })),
    k.name('Frame 3', k.col({ position: 'absolute', left: '48px', bottom: '56px', width: '440px', padding: '24px', gap: '14px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' },
      k.name('Frame 9', pill(k, 'Featured', { h: 24, padX: 10, size: 12, bg: 'rgba(255,255,255,0.18)', color: '#ffffff', weight: 600, style: { alignSelf: 'flex-start' } })),
      k.name('Text', para(k, '“Grove replaced three tools for our nursery. The stock counts finally match what’s in the greenhouse.”', 17, { color: '#ffffff', width: '392px', lineHeight: '26px' })),
      k.name('Frame 10', k.row({ gap: '10px' }, k.name('Rectangle 4', k.box({ width: '36px', height: '36px', borderRadius: '999px', backgroundColor: '#99f6e4' })), k.col({ gap: '1px' }, k.name('Text', k.text('Imogen Hart', 14, { color: '#ffffff', fontWeight: 600 })), k.name('Text', k.text('Hart’s Nursery, Devon', 12, { color: '#ccfbf1' })))))))));
  const field = (n: string, kind: Want, label: string, html: string) => k.name('Frame 6', k.col({ gap: '6px', alignSelf: 'stretch' }, k.name('Text', k.text(label, 13, { fontWeight: 600 })), k.name(n, k.is(kind, html))));
  const right = k.name('Frame 4', k.col({ flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
    k.name('Frame 5', k.col({ width: '380px', gap: '18px' },
      k.name('Text', k.text('Welcome back', 28, { fontWeight: 700 })),
      k.name('Text', k.text('Sign in to your nursery dashboard.', 15, { color: t.muted })),
      k.name('Frame 11', k.is('button', btn(k, 'Continue with Google', { h: 44, w: '100%', bg: '#ffffff', color: t.text, line: t.line, lead: 'globe', r: 10 }))),
      k.name('Frame 12', k.row({ gap: '12px', alignSelf: 'stretch' }, k.name('Rectangle 2', k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })), k.name('Text', k.text('or', 13, { color: t.faint })), k.name('Rectangle 3', k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })))),
      field('Frame 7', 'email', 'Email', fld(k, { h: 44, r: 10, ph: 'you@nursery.co.uk' })),
      field('Frame 8', 'password', 'Password', fld(k, { h: 44, r: 10, value: '••••••••••', end: k.is('eye', k.row({ width: '28px', height: '28px', justifyContent: 'center', flexShrink: 0 }, k.icon('eyeOff', 16, t.muted))) })),
      k.name('Frame 13', k.row({ alignSelf: 'stretch' },
        k.name('Frame 14', k.row({ gap: '8px' }, k.name('Rectangle 5', k.box({ width: '16px', height: '16px', borderRadius: '4px', border })), k.name('Text', k.text('Keep me signed in', 14)))),
        grow(k),
        k.name('Text', k.text('Forgot password?', 14, { color: t.primary, fontWeight: 600 })))),
      k.name('Frame 15', k.is('button', btn(k, 'Sign in', { h: 44, w: '100%', r: 10 }))),
      k.name('Frame 16', k.row({ gap: '4px', alignSelf: 'center' }, k.name('Text', k.text('New to Grove?', 14, { color: t.muted })), k.name('Text', k.text('Start a free trial', 14, { color: t.primary, fontWeight: 600 }))))))));
  return k.name('Frame', k.row({ flexGrow: 1, alignItems: 'stretch' }, left, right));
});

// 29. Product page: size options, swatches, a stepper and a postcode check.
const productPage = () => frame('Shop / Product', 1440, 980, themes.warm, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const size = (w: string, state: 'on' | 'off' | '' = '') => k.row({ width: '56px', height: '44px', justifyContent: 'center', borderRadius: '8px', border: state === 'on' ? `2px solid ${t.text}` : border, backgroundColor: state === 'off' ? t.soft : '#ffffff', flexShrink: 0 },
    k.text(w, 14, { fontWeight: state === 'on' ? 700 : 500, color: state === 'off' ? t.faint : t.text, textDecoration: state === 'off' ? 'line-through' : 'none' }));
  const swatch = (c: string, on = false) => k.box({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: c, boxShadow: on ? `0 0 0 2px ${t.bg}, 0 0 0 4px ${t.text}` : 'inset 0 0 0 1px rgba(0,0,0,0.1)', flexShrink: 0 });
  const key = (shape: string) => k.is('maybe', k.row({ width: '44px', height: '46px', justifyContent: 'center', flexShrink: 0 }, k.icon(shape, 16, t.text)));
  const acc = (w: string) => k.row({ height: '56px', borderTop: border, alignSelf: 'stretch' }, k.text(w, 15, { fontWeight: 600 }), grow(k), k.icon('plus', 18, t.text));
  const trust = (icon: string, w: string) => k.row({ height: '32px', gap: '6px', paddingInline: '10px', borderRadius: '999px', backgroundColor: t.soft }, k.icon(icon, 14, t.muted), k.text(w, 12, { color: t.muted }));
  const gallery = k.row({ gap: '16px', alignItems: 'flex-start', flexShrink: 0 },
    k.col({ gap: '10px' }, ...[0, 1, 2, 3].map((i) => k.box({ width: '72px', height: '90px', borderRadius: '8px', backgroundColor: '#e7e0d6', border: i === 0 ? `2px solid ${t.text}` : border }))),
    k.box({ width: '600px', height: '760px', borderRadius: '12px', backgroundImage: 'linear-gradient(160deg, #e7e0d6, #cfc4b4)' }));
  const info = k.col({ width: '520px', gap: '20px', flexShrink: 0 },
    k.row({ gap: '8px' }, pill(k, 'New arrival', { h: 24, r: 4, padX: 8, size: 12, bg: t.text, color: '#ffffff', weight: 600 }), pill(k, 'In stock', { h: 24, r: 4, padX: 8, size: 12, bg: '#dcfce7', color: '#15803d', dot: GREEN })),
    k.text('Waxed field jacket', 34, { fontWeight: 700 }),
    k.row({ gap: '8px' }, ...[0, 1, 2, 3, 4].map((i) => k.icon('star', 16, i < 4 ? '#c2410c' : t.faint)), k.text('4.6 · 212 reviews', 13, { color: t.muted, textDecoration: 'underline' })),
    k.row({ gap: '10px' }, k.text('$128', 26, { fontWeight: 700 }), k.text('$160', 18, { color: t.faint, textDecoration: 'line-through' }), pill(k, '−20%', { h: 22, r: 4, padX: 6, size: 12, bg: '#fee2e2', color: '#b91c1c', weight: 700 })),
    k.col({ gap: '10px' }, k.text('Colour: Olive', 14, { fontWeight: 600 }), k.row({ gap: '12px' }, swatch('#556b2f', true), swatch('#3f3a33'), swatch('#c2a36b'), swatch('#1f2937'))),
    k.col({ gap: '10px', alignSelf: 'stretch' }, k.row({ alignSelf: 'stretch' }, k.text('Size', 14, { fontWeight: 600 }), grow(k), k.text('Size guide', 13, { color: t.muted, textDecoration: 'underline' })), k.row({ gap: '8px' }, size('XS', 'off'), size('S'), size('M', 'on'), size('L'), size('XL'), size('XXL', 'off'))),
    k.row({ gap: '12px', alignSelf: 'stretch' },
      k.is('maybe', k.row({ height: '48px', borderRadius: '8px', border, backgroundColor: '#ffffff', flexShrink: 0 }, key(P.minus), k.row({ width: '36px', justifyContent: 'center' }, k.text('1', 15, { fontWeight: 600 })), key('plus'))),
      k.is('button', btn(k, 'Add to cart', { h: 48, w: '300px', size: 15, bg: t.text, color: '#ffffff' })),
      k.is('maybe', iconBtn(k, 'heart', { s: 48, line: t.line, bg: '#ffffff', color: t.text, i: 20 }))),
    k.is('button', btn(k, 'Buy it now', { h: 48, w: '100%', size: 15, bg: '#ffffff', color: t.text, line: t.text })),
    k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('Check delivery', 14, { fontWeight: 600 }),
      k.row({ alignSelf: 'stretch' },
        k.is('field', k.row({ height: '44px', flexGrow: 1, gap: '8px', paddingInline: '12px', border, borderRadius: '8px 0px 0px 8px', backgroundColor: '#ffffff' }, k.icon(P.pin, 16, t.muted), k.text('Postcode', 14, { color: t.faint }))),
        k.is('button', k.row({ height: '44px', paddingInline: '18px', borderRadius: '0px 8px 8px 0px', border: `1px solid ${t.text}`, backgroundColor: t.text }, k.text('Check', 14, { color: '#ffffff', fontWeight: 600 }))))),
    k.row({ gap: '8px' }, trust(P.truck, 'Free delivery over $100'), trust(P.refresh, '30-day returns'), trust(P.shield, '2-year warranty')),
    k.col({ alignSelf: 'stretch' }, acc('Details and fit'), acc('Materials and care'), acc('Shipping and returns')));
  return k.col({ padding: '32px 64px', gap: '20px', flexGrow: 1 },
    k.row({ gap: '6px' }, k.text('Shop', 13, { color: t.muted }), k.icon('chevronRight', 12, t.faint), k.text('Outerwear', 13, { color: t.muted }), k.icon('chevronRight', 12, t.faint), k.text('Waxed field jacket', 13)),
    k.row({ gap: '56px', alignItems: 'flex-start' }, gallery, info));
});

// 30. Chat composer states beside a thread with reactions and a jump button.
const composer = () => frame('Composer / States', 1280, 820, graphite, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const send = (on: boolean) => k.name(on ? 'IconButton/Send' : 'IconButton/Send/Disabled', k.is('maybe', iconBtn(k, 'send', { s: 32, r: 8, bg: on ? t.primary : t.soft, color: on ? t.onPrimary : t.faint, i: 15 })));
  const attach = () => k.name('IconButton/Attach', k.is('maybe', iconBtn(k, 'plus', { s: 32, r: 999, bg: t.soft, color: t.muted, i: 15 })));
  const state = (label: string, html: string) => k.col({ gap: '8px', alignSelf: 'stretch' }, k.text(label, 12, { color: t.faint, fontWeight: 600, letterSpacing: '0.06em' }), html);
  const box = { h: 52, r: 12, padX: 10, bg: t.field };
  const states = k.col({ width: '520px', gap: '22px', padding: '32px', borderRight: border, alignSelf: 'stretch', flexShrink: 0 },
    k.text('Composer', 22, { fontWeight: 600 }),
    state('EMPTY', k.name('Composer/Empty', k.is('field', fld(k, { ...box, ph: 'Message #design', start: attach(), end: send(false) })))),
    state('TYPING', k.name('Composer/Typing', k.is('field', fld(k, { ...box, value: 'Shipping the new nav on Thursday', caret: true, line: '#3f4249', start: attach(), end: send(true) })))),
    state('WITH ATTACHMENT', k.name('Composer/Attachment', k.is('maybe', k.col({ padding: '10px', gap: '10px', borderRadius: '12px', border, backgroundColor: t.field, alignSelf: 'stretch' },
      k.name('Chip/File', pill(k, 'brief.pdf · 2.1 MB', { h: 30, r: 8, padX: 10, size: 12, bg: t.soft, color: t.text, lead: P.clip, trail: 'x', style: { alignSelf: 'flex-start' } })),
      k.row({ gap: '8px', alignSelf: 'stretch' }, attach(), k.text('Here’s the brief', 14), grow(k), send(true)))))),
    state('EDITING', k.name('Composer/Editing', k.is('maybe', k.col({ padding: '10px', gap: '10px', borderRadius: '12px', border: `1px solid ${t.primary}`, backgroundColor: t.field, alignSelf: 'stretch' },
      k.is('field', fld(k, { h: 36, value: 'Shipping the new nav on Friday', caret: true, line: 'none', bg: 'transparent', padX: 4 })),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Esc to cancel · Enter to save', 12, { color: t.faint }), grow(k),
        k.name('Button/Ghost/Small', k.is('button', btn(k, 'Cancel', { h: 30, padX: 12, size: 13, bg: t.soft, color: t.text }))),
        k.name('Button/Primary/Small', k.is('button', btn(k, 'Save', { h: 30, padX: 12, size: 13 })))))))),
    state('DISABLED', k.name('Composer/Disabled', k.is('maybe', fld(k, { ...box, bg: t.soft, line: 'none', ph: 'You can’t post in this channel', start: k.icon('lock', 16, t.faint) })))));
  const msg = (ini: string, name: string, time: string, body: string, reacts = '') => k.row({ gap: '12px', alignItems: 'flex-start', alignSelf: 'stretch' }, k.avatar(ini, 36),
    k.col({ gap: '4px', flexGrow: 1 }, k.row({ gap: '8px' }, k.text(name, 14, { fontWeight: 600 }), k.text(time, 12, { color: t.faint })), para(k, body, 14, { color: t.text, width: '560px' }), reacts));
  const react = (w: string, n: string, on = false) => k.name('Reaction', pill(k, `${w} ${n}`, { h: 26, r: 999, padX: 8, size: 12, bg: on ? 'rgba(34,197,94,0.15)' : t.soft, line: on ? t.primary : undefined, color: t.text }));
  const thread = k.col({ position: 'relative', flexGrow: 1, padding: '28px 32px', gap: '20px' },
    k.row({ gap: '8px', alignSelf: 'stretch' }, k.icon(P.hash, 18, t.muted), k.text('design', 17, { fontWeight: 600 }), grow(k), k.name('Tag/Members', pill(k, '24 members', { h: 24, r: 6, bg: t.soft, color: t.muted, lead: P.users }))),
    hr(k),
    msg('MO', 'Maya Ortiz', '10:02', 'New nav is in staging. The collapsed state still clips the workspace name on small screens.', k.row({ gap: '6px' }, react('+1', '3', true), react('eyes', '1'))),
    msg('JS', 'Jun Sato', '10:14', 'Fixed the clipping. Can someone check it on a 13-inch screen?'),
    k.row({ gap: '10px', alignSelf: 'stretch' }, hr(k, '#ef4444', { flexGrow: 1, alignSelf: 'center' }), k.name('Divider/New', pill(k, 'New messages', { h: 20, padX: 8, size: 11, bg: '#ef4444', color: '#ffffff', weight: 600 }))),
    msg('AL', 'Ada Lovelace', '10:31', 'Looks right on mine. Shipping Thursday unless anyone objects.', k.text('2 replies', 13, { color: '#4ade80', fontWeight: 600 })),
    k.row({ alignSelf: 'center' }, k.name('Divider/Date', pill(k, 'Today', { h: 24, padX: 10, size: 12, bg: t.field, line: t.line, color: t.muted }))),
    k.name('Button/Floating', k.is('button', k.row({ position: 'absolute', left: '300px', bottom: '28px', height: '36px', gap: '6px', paddingInline: '14px', borderRadius: '999px', backgroundColor: t.text, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' },
      k.icon(P.arrowDown, 14, t.bg), k.text('Jump to latest', 13, { color: t.bg, fontWeight: 600 })))));
  return k.row({ flexGrow: 1, alignItems: 'stretch' }, states, thread);
});

// 31. Email preferences: toggles, a frequency switch, a save and an unsubscribe.
const emailPrefs = () => frame('Email preferences', 1280, 820, lavender, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const toggle = (on: boolean, off = false) => k.row({ width: '44px', height: '26px', padding: '3px', borderRadius: '999px', backgroundColor: off ? (on ? '#c9c2f3' : t.soft) : on ? t.primary : '#d4d0e6', justifyContent: on ? 'flex-end' : 'flex-start', flexShrink: 0 }, k.box({ width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#ffffff' }));
  const pref = (title: string, body: string, on: boolean, tag = '', off = false) => k.row({ minHeight: '76px', gap: '16px', paddingInline: '24px', borderBottom: border, alignSelf: 'stretch' },
    k.col({ gap: '4px', flexGrow: 1 }, k.row({ gap: '8px' }, k.text(title, 15, { fontWeight: 600 }), tag ? pill(k, tag, { h: 20, padX: 7, r: 4, size: 11, bg: t.soft, color: t.muted, weight: 600 }) : ''), k.text(body, 13, { color: t.muted })),
    toggle(on, off));
  return k.col({ padding: '48px 0px', alignItems: 'center', flexGrow: 1 },
    k.col({ width: '720px', gap: '24px' },
      k.col({ gap: '6px' }, k.text('Email preferences', 30, { fontWeight: 800, letterSpacing: '-0.02em' }), k.row({ gap: '4px' }, k.text('Choose what lands in', 15, { color: t.muted }), k.text('ada@lovelace.io', 15, { fontWeight: 600 }))),
      k.row({ height: '44px', gap: '8px', paddingInline: '14px', borderRadius: '10px', backgroundColor: '#e6f7ee', alignSelf: 'stretch' }, k.icon('check', 16, '#15803d'), k.text('Preferences saved just now', 14, { color: '#166534', fontWeight: 500 })),
      k.col({ borderRadius: '16px', border, backgroundColor: '#ffffff', alignSelf: 'stretch', overflow: 'hidden' },
        pref('Product updates', 'New features and improvements, about once a month.', true),
        pref('Weekly digest', 'A Monday summary of activity in your workspaces.', false),
        pref('Comments and mentions', 'When someone replies to you or mentions you.', true),
        pref('Security alerts', 'Sign-ins from new devices and password changes.', true, 'Required', true)),
      k.col({ gap: '10px', alignSelf: 'stretch' }, k.text('Digest frequency', 14, { fontWeight: 600 }),
        k.row({ padding: '4px', gap: '4px', borderRadius: '12px', backgroundColor: t.soft, alignSelf: 'flex-start' },
          ...['Instantly', 'Daily', 'Weekly'].map((w, i) => k.row({ height: '36px', paddingInline: '18px', borderRadius: '9px', backgroundColor: i === 1 ? '#ffffff' : 'transparent', boxShadow: i === 1 ? '0 1px 3px rgba(33,28,58,0.12)' : undefined }, k.text(w, 14, { color: i === 1 ? t.text : t.muted, fontWeight: 600 }))))),
      k.row({ gap: '12px', alignSelf: 'stretch', paddingTop: '8px' },
        k.is('button', btn(k, 'Unsubscribe from all', { h: 44, bg: '#ffffff', color: '#b42318', line: '#f3b8b2' })),
        grow(k),
        k.is('button', btn(k, 'Save preferences', { h: 44, r: 10 })))));
});

// 32. Phone verification: joined select and field, code boxes, a loading button.
const phoneVerify = () => frame('Verify your number', 390, 844, themes.dark, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const digit = (d: string, focus = false) => k.name('Input/Code/Digit', k.is('maybe', k.row({ width: '48px', height: '58px', justifyContent: 'center', borderRadius: '12px', border: focus ? `2px solid ${t.primary}` : border, backgroundColor: t.field, flexShrink: 0 },
    d ? k.text(d, 24, { fontWeight: 600 }) : focus ? k.box({ width: '2px', height: '26px', backgroundColor: t.primary }) : '')));
  return k.col({ flexGrow: 1 },
    k.box({ height: '44px', flexShrink: 0 }),
    k.row({ height: '52px', paddingInline: '12px', alignSelf: 'stretch' }, k.name('IconButton/Back', k.is('maybe', iconBtn(k, 'arrowLeft', { s: 40, r: 999, color: t.text, i: 22 })))),
    k.col({ paddingInline: '20px', gap: '18px', flexGrow: 1 },
      k.text('Verify your number', 28, { fontWeight: 700 }),
      k.text('We’ll text you a 6-digit code.', 15, { color: t.muted }),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.name('Select/Country', k.is('maybe', k.row({ height: '50px', gap: '6px', paddingInline: '12px', borderRadius: '12px', border, backgroundColor: t.field, flexShrink: 0 }, k.text('GB', 13, { color: t.muted, fontWeight: 700 }), k.text('+44', 16), k.icon('chevronDown', 14, t.muted)))),
        k.name('Input/Phone', k.is('field', fld(k, { h: 50, r: 12, size: 16, value: '7700 900461', bg: t.field, style: { flexGrow: 1 } })))),
      k.name('Button/Primary/Loading', k.is('maybe', btn(k, 'Sending code…', { h: 50, r: 12, w: '100%', size: 16, spin: true, style: { opacity: 0.7 } }))),
      k.text('Enter the code', 14, { color: t.muted, fontWeight: 500, paddingTop: '10px' }),
      k.row({ gap: '8px' }, digit('3'), digit('9'), digit(''), digit('', true), digit(''), digit('')),
      k.row({ gap: '6px' }, k.icon(P.clock, 14, t.faint), k.text('Resend code in 0:42', 14, { color: t.faint }))),
    k.col({ padding: '16px 20px 30px', gap: '14px', alignItems: 'center' },
      k.name('Button/Primary/Block', k.is('button', btn(k, 'Verify', { h: 52, r: 12, w: '100%', size: 16 }))),
      k.text('Use email instead', 15, { color: '#7da2ff', fontWeight: 600 })));
});

// 33. A ticket kiosk: big selectable tiles, a read-out box and huge buttons.
const ticketKiosk = () => frame('Ticket machine', 1280, 800, kiosk, (k) => {
  const t = k.t;
  const tile = (title: string, sub: string, price: string, on = false) => k.col({ width: '300px', height: '180px', padding: '24px', gap: '8px', borderRadius: '16px', border: on ? `4px solid ${t.primary}` : `2px solid ${t.line}`, backgroundColor: on ? '#1a1700' : t.field, flexShrink: 0 },
    k.row({ gap: '10px', alignSelf: 'stretch' }, k.icon(P.ticket, 28, on ? t.primary : t.text), grow(k), on ? k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary }, k.icon('check', 18, '#000000')) : ''),
    k.text(title, 26, { fontWeight: 700 }), k.text(sub, 16, { color: t.muted }), grow(k), k.text(price, 28, { fontWeight: 700, color: on ? t.primary : t.text }));
  const zone = (w: string) => pill(k, w, { h: 32, r: 6, padX: 12, size: 15, bg: 'transparent', line: t.muted, color: t.text, weight: 700 });
  const bigKey = (shape: string) => k.is('maybe', k.row({ width: '72px', height: '72px', justifyContent: 'center', borderRadius: '14px', border: `2px solid ${t.text}`, flexShrink: 0 }, k.icon(shape, 30, t.text)));
  return k.col({ padding: '40px 56px', gap: '28px', flexGrow: 1 },
    k.row({ alignSelf: 'stretch', gap: '12px' },
      k.text('Buy a ticket', 40, { fontWeight: 700 }), grow(k),
      k.row({ padding: '4px', gap: '4px', borderRadius: '12px', border: `2px solid ${t.line}` }, ...['EN', 'DE', 'FR', 'TR'].map((w, i) => k.row({ width: '56px', height: '44px', justifyContent: 'center', borderRadius: '8px', backgroundColor: i === 0 ? t.text : 'transparent' }, k.text(w, 16, { color: i === 0 ? '#000000' : t.text, fontWeight: 700 })))),
      k.is('button', btn(k, 'Help', { h: 52, padX: 20, r: 12, bg: 'transparent', color: t.text, line: t.text, size: 18, lead: P.help }))),
    k.row({ gap: '10px' }, k.text('Valid in', 16, { color: t.muted }), zone('Zone A'), zone('Zone B')),
    k.row({ gap: '20px' }, tile('Single', '2 hours', '€3.20'), tile('Day pass', 'Until 3 AM', '€8.40', true), tile('Short trip', '3 stops', '€2.00'), tile('Group day', 'Up to 5 people', '€16.00')),
    k.row({ gap: '24px', alignSelf: 'stretch', paddingTop: '12px' },
      k.col({ gap: '10px' }, k.text('How many?', 18, { color: t.muted }), k.row({ gap: '16px' }, bigKey(P.minus), k.text('1', 40, { fontWeight: 700, width: '40px', textAlign: 'center' }), bigKey('plus'))),
      grow(k),
      k.row({ height: '96px', width: '420px', paddingInline: '28px', borderRadius: '16px', border: `2px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0 }, k.text('Total', 22, { color: t.muted }), grow(k), k.text('€8.40', 44, { fontWeight: 700 }))),
    grow(k),
    k.row({ gap: '20px', alignSelf: 'stretch' },
      k.is('button', btn(k, 'Cancel', { h: 80, w: '300px', r: 16, bg: 'transparent', color: t.text, line: t.text, size: 24 })),
      grow(k),
      k.is('button', btn(k, 'Pay by card', { h: 80, w: '520px', r: 16, size: 26, lead: P.card, weight: 800 }))));
});

// 34. Security settings: the same section in view mode and in edit mode, side by side.
const securityModes = () => frame('Settings / Security (view and edit)', 1440, 960, themes.light, (k) => {
  const t = k.t, border = `1px solid ${t.line}`;
  const outline = { bg: '#ffffff', color: t.text, line: t.line };
  const card = (title: string, mode: string, ...kids: string[]) => k.col({ width: '640px', padding: '28px', gap: '20px', borderRadius: '14px', border, backgroundColor: '#ffffff', flexShrink: 0 },
    k.row({ gap: '10px', alignSelf: 'stretch' }, k.text(title, 18, { fontWeight: 600 }), k.name('Tag/Mode', pill(k, mode, { h: 22, r: 6, bg: '#f3f4f6', color: t.muted }))), ...kids);
  const viewRow = (key: string, value: string, action: string) => k.row({ height: '56px', gap: '16px', borderBottom: border, alignSelf: 'stretch' }, k.box({ width: '180px', flexShrink: 0 }, k.text(key, 14, { color: t.muted })), k.text(value, 14), grow(k), k.text(action, 14, { color: t.primary, fontWeight: 600 }));
  const eye = (s = 'eye') => k.is('eye', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '6px', flexShrink: 0 }, k.icon(s, 16, t.muted)));
  const pw = (label: string, o: Fld, extra = '') => k.col({ gap: '6px', alignSelf: 'stretch' }, k.text(label, 13, { fontWeight: 600 }), k.name('Input/Password', k.is('password', fld(k, { padX: 12, ...o }))), extra);
  const strength = k.row({ gap: '6px', alignSelf: 'stretch' }, ...[0, 1, 2, 3].map((i) => k.box({ flexGrow: 1, height: '4px', borderRadius: '999px', backgroundColor: i < 3 ? GREEN : '#e5e7eb' })), k.text('Strong', 12, { color: '#15803d', fontWeight: 600, paddingLeft: '6px' }));
  const session = (icon: string, device: string, where: string, current = false) => k.row({ height: '60px', gap: '12px', borderTop: border, alignSelf: 'stretch' },
    k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#f3f4f6', flexShrink: 0 }, k.icon(icon, 18, t.muted)),
    k.col({ gap: '2px' }, k.row({ gap: '8px' }, k.text(device, 14, { fontWeight: 500 }), current ? k.name('Tag/Success', pill(k, 'This device', { h: 20, r: 6, padX: 7, size: 11, bg: '#dcfce7', color: '#15803d' })) : ''), k.text(where, 13, { color: t.muted })),
    grow(k),
    current ? '' : k.name('Button/Danger/Outline/Small', k.is('button', btn(k, 'Revoke', { h: 30, padX: 12, size: 13, bg: '#ffffff', color: '#b91c1c', line: '#fecaca' }))));
  const view = card('Password and sign-in', 'View',
    k.col({ alignSelf: 'stretch' }, viewRow('Password', 'Last changed 3 months ago', 'Change'), viewRow('Email', 'ada@lovelace.io', 'Change'), viewRow('Recovery codes', '8 of 10 left', 'View')),
    k.row({ gap: '12px', alignSelf: 'stretch', padding: '16px', borderRadius: '10px', border },
      k.icon(P.shield, 20, GREEN), k.col({ gap: '2px' }, k.text('Two-factor authentication', 14, { fontWeight: 600 }), k.text('Authenticator app', 13, { color: t.muted })),
      k.name('Tag/Success', pill(k, 'Enabled', { h: 22, r: 6, padX: 8, bg: '#dcfce7', color: '#15803d', dot: GREEN })),
      grow(k), k.name('Button/Secondary/Small', k.is('button', btn(k, 'Manage', { ...outline, h: 32, padX: 12, size: 13 })))),
    k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('API key', 13, { fontWeight: 600 }),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.name('Input/ReadOnly', k.is('maybe', k.row({ height: '40px', flexGrow: 1, paddingInline: '12px', gap: '8px', borderRadius: '8px', border, backgroundColor: '#f9fafb' }, k.icon(P.key, 14, t.muted), k.text('sk_live_••••••••••••3f9a', 13, { fontFamily: MONO })))),
        k.name('Button/Soft/Small', k.is('button', btn(k, 'Reveal', { h: 40, padX: 14, size: 13, bg: '#f3f4f6', color: t.text }))),
        k.name('IconButton/Copy', k.is('maybe', iconBtn(k, 'copy', { s: 40, line: t.line, bg: '#ffffff' }))))),
    k.col({ alignSelf: 'stretch' }, k.text('Active sessions', 13, { fontWeight: 600, paddingBottom: '8px' }), session(P.laptop, 'MacBook Pro', 'London · Chrome · now', true), session(P.phone, 'iPhone 16', 'London · Safari · 2 hours ago'), session(P.laptop, 'Windows PC', 'Berlin · Edge · 5 days ago')));
  const edit = card('Password and sign-in', 'Editing',
    pw('Current password', { value: '••••••••••', end: eye('eyeOff') }),
    pw('New password', { value: '••••••••••••••', caret: true, line: t.primary, ring: '0 0 0 3px rgba(37,99,235,0.2)', end: eye() }, strength),
    pw('Confirm new password', { value: '•••••••••••••', line: RED, ring: '0 0 0 3px rgba(220,38,38,0.12)', end: eye() }, k.text('Passwords don’t match', 12, { color: RED })),
    k.col({ gap: '8px', alignSelf: 'stretch', padding: '14px 16px', borderRadius: '10px', backgroundColor: '#f9fafb' },
      ...[['At least 12 characters', true], ['One number', true], ['One symbol', false]].map(([w, ok]) => k.row({ gap: '8px' }, k.icon(ok ? 'check' : 'x', 14, ok ? GREEN : t.faint), k.text(w as string, 13, { color: ok ? t.text : t.muted })))),
    k.row({ gap: '10px', alignSelf: 'stretch' }, k.checkbox('Sign out of other devices', true), grow(k),
      k.name('Button/Secondary', k.is('button', btn(k, 'Cancel', outline))),
      k.name('Button/Primary', k.is('button', btn(k, 'Update password', {})))));
  return k.col({ padding: '40px 56px', gap: '28px', flexGrow: 1, backgroundColor: '#f9fafb' },
    k.col({ gap: '4px' }, k.text('Security', 26, { fontWeight: 700 }), k.text('The same section before and after you press Change.', 14, { color: t.muted })),
    k.row({ gap: '32px', alignItems: 'flex-start' }, view, edit));
});

export const blind = () => [
  inputStates(), buttonStates(), lookalikeStates(), anatomy(),
  orderDetail(), profileView(), reviewStep(), invoice(), billing(), receipt(),
  inputGroups(), darkGroups(), cart(),
  hero(), pricing(), featureGrid(), testimonialsFaq(), footer(), cookieBanner(), blogPost(),
  shippingMobile(), addressBook(), booking(), onboarding(), survey(), alerts(), overlays(),
  paperDefaults(), productPage(), composer(), emailPrefs(), phoneVerify(), ticketKiosk(), securityModes(),
];
