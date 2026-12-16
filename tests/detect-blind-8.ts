// Blind set 8: other domains. Banking, health, travel, food delivery, a social
// feed, mail, calendar, maps, music, a product page, an admin table with row
// actions, a code editor's toolbar, an IDE settings panel and a kanban board,
// each with its headers, top bars, sidebars, toolbars and footers. Written
// without reading the detector. Only real buttons, fields, eyes and honest
// maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

const I = {
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  cart: '<circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 1.9-1.5L23 6H6" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" />',
  reply: '<path d="m9 17-5-5 5-5" /><path d="M20 18v-2a4 4 0 0 0-4-4H4" />',
  forward: '<path d="m15 17 5-5-5-5" /><path d="M4 18v-2a4 4 0 0 1 4-4h12" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  paperclip: '<path d="m21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />',
  pause: '<rect width="4" height="16" x="6" y="4" rx="1" /><rect width="4" height="16" x="14" y="4" rx="1" />',
  skipBack: '<path d="M19 20 9 12l10-8v16Z" /><path d="M5 19V5" />',
  skipFwd: '<path d="m5 4 10 8-10 8V4Z" /><path d="M19 5v14" />',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" /><path d="m18 2 4 4-4 4" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" /><path d="m18 14 4 4-4 4" />',
  repeat: '<path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" />',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" />',
  layers: '<path d="m12 2 10 5-10 5L2 7Z" /><path d="m2 17 10 5 10-5" /><path d="m2 12 10 5 10-5" />',
  nav: '<path d="m3 11 19-9-9 19-2-8Z" />',
  share: '<circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" />',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />',
  repost: '<path d="m17 2 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3-3a2 2 0 0 0-3 0l-9 9" />',
  branch: '<circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="6" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /><path d="M6 9v6" />',
  bug: '<rect width="8" height="14" x="8" y="6" rx="4" /><path d="m19 7-3 2" /><path d="m5 7 3 2" /><path d="M19 19l-3-2" /><path d="m5 19 3-2" /><path d="M20 13h-4" /><path d="M4 13h4" />',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.8 9.8 0 0 0-6.7 2.7L3 8" /><path d="M3 3v5h5" />',
  pill: '<path d="m10.5 20.5 10-10a4.9 4.9 0 1 0-7-7l-10 10a4.9 4.9 0 1 0 7 7Z" /><path d="m8.5 8.5 7 7" />',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2" />',
  video: '<path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" />',
  bed: '<path d="M2 4v16" /><path d="M2 8h18a2 2 0 0 1 2 2v10" /><path d="M2 17h20" /><path d="M6 8v9" />',
  wifi: '<path d="M12 20h.01" /><path d="M2 8.8a15 15 0 0 1 20 0" /><path d="M5 12.9a10 10 0 0 1 14 0" /><path d="M8.5 16.4a5 5 0 0 1 7 0" />',
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  arrowUpRight: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
  arrowDownLeft: '<path d="M17 7 7 17" /><path d="M17 17H7V7" />',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />',
};

// A box with words and icons: buttons, tags, badges and pills are all drawn with it.
type BO = { bg?: string, fg?: string, h?: number, px?: number, r?: number, size?: number, weight?: number, border?: string, shadow?: string, lead?: string, trail?: string, ic?: string, gap?: number, w?: string, style?: object, isz?: number, font?: string, upper?: boolean, track?: string };
function bx(k: K, words: string, o: BO = {}) {
  const fg = o.fg ?? k.t.text;
  const s = o.size ?? 14;
  const isz = o.isz ?? s + 2;
  return k.row({
    height: `${o.h ?? 36}px`, paddingInline: `${o.px ?? 14}px`, gap: `${o.gap ?? 6}px`, borderRadius: `${o.r ?? 8}px`, justifyContent: 'center', flexShrink: 0,
    ...(o.bg ? (o.bg.includes('gradient') ? { backgroundImage: o.bg } : { backgroundColor: o.bg }) : {}),
    ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.w ? { width: o.w } : {}), ...(o.style ?? {}),
  },
  o.lead ? k.icon(o.lead, isz, o.ic ?? fg) : '',
  words ? k.text(words, s, { color: fg, fontWeight: o.weight ?? 500, ...(o.track ? { letterSpacing: o.track } : {}), ...(o.upper ? { textTransform: 'uppercase' } : {}), ...(o.font ? { fontFamily: o.font } : {}) }) : '',
  o.trail ? k.icon(o.trail, isz, o.ic ?? fg) : '');
}

type FO = { h?: number, w?: string, r?: number, bg?: string, border?: string, value?: string, ph?: string, lead?: string, trail?: string, size?: number, color?: string, phColor?: string, px?: number, under?: string, pre?: string[], post?: string[], style?: object, font?: string, shadow?: string, ic?: string, caret?: boolean };
function fld(k: K, o: FO) {
  const t = k.t;
  const s = o.size ?? 14;
  const f = o.font ? { fontFamily: o.font } : {};
  const words = o.value ? k.text(o.value, s, { color: o.color ?? t.text, ...f }) : o.ph ? k.text(o.ph, s, { color: o.phColor ?? t.faint, ...f }) : '';
  const look = o.under ? { borderBottom: o.under } : { borderRadius: `${o.r ?? 8}px`, ...(o.border === 'none' ? {} : { border: o.border ?? `1px solid ${t.line}` }), backgroundColor: o.bg ?? t.field, ...(o.shadow ? { boxShadow: o.shadow } : {}) };
  return k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: `${o.px ?? (o.under ? 0 : 12)}px`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...look, ...(o.style ?? {}) },
    ...(o.pre ?? []), o.lead ? k.icon(o.lead, Math.round(s * 1.15), o.ic ?? t.muted) : '',
    o.caret ? k.box({ width: '1px', height: `${s + 4}px`, backgroundColor: t.text, flexShrink: 0 }) : '', words, k.box({ flexGrow: 1 }), ...(o.post ?? []), o.trail ? k.icon(o.trail, Math.round(s * 1.15), o.ic ?? t.muted) : '');
}
const sp = (k: K) => k.box({ flexGrow: 1 });
const ib = (k: K, ic: string, o: { size?: number, box?: number, r?: number, bg?: string, border?: string, color?: string, shadow?: string, style?: object } = {}) =>
  k.row({ width: `${o.box ?? 32}px`, height: `${o.box ?? 32}px`, justifyContent: 'center', borderRadius: `${o.r ?? 8}px`, flexShrink: 0, ...(o.bg ? { backgroundColor: o.bg } : {}), ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.style ?? {}) },
    k.icon(ic, o.size ?? 16, o.color ?? k.t.muted));
const av = (k: K, initials: string, bg = '#fde68a', fg = '#92400e', size = 32, extra: object = {}) =>
  k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0, ...extra }, k.text(initials, Math.round(size * 0.4), { color: fg, fontWeight: 600, lineHeight: `${Math.round(size * 0.6)}px` }));
const para = (k: K, words: string, size = 14, style: object = {}) => k.text(words, size, { whiteSpace: 'normal', color: k.t.muted, ...style });
const stars = (k: K, n: number, size = 14, color = '#f59e0b') => k.row({ gap: '2px' }, ...[0, 1, 2, 3, 4].map((i) => k.icon('star', size, i < n ? color : '#d1d5db')));

export const blind = () => [
  bank(), health(), travel(), food(), social(), mail(), calendar(), maps(), music(), product(), admin(), editor(), settings(), kanban(),
];

// 1. Bank: top bar with nav, a search field and a bell; account cards in a
// sidebar; a balance hero with three actions; transactions with category tags;
// quick transfer with an amount field; a footer of links.
function bank() {
  const T: Theme = { ...themes.light, bg: '#f8fafc', primary: '#0f766e' };
  return frame('Bank — accounts overview, desktop', 1280, 840, T, (k) => {
    const t = k.t;
    const cat = (w: string, hue: string, tint: string) => k.name('Tag', bx(k, w, { h: 22, px: 8, r: 999, size: 12, bg: tint, fg: hue }));
    const tx = (who: string, when: string, c: string, amt: string, inbound = false) => k.row({ height: '56px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: inbound ? '#dcfce7' : t.soft, flexShrink: 0 }, k.icon(inbound ? I.arrowDownLeft : I.arrowUpRight, 16, inbound ? '#15803d' : t.muted)),
      k.col({ gap: '2px', width: '260px' }, k.text(who, 14, { fontWeight: 500 }), k.text(when, 12, { color: t.muted })),
      c, sp(k), k.text(amt, 14, { fontWeight: 600, color: inbound ? '#15803d' : t.text, fontVariantNumeric: 'tabular-nums' }));
    const acct = (name: string, num: string, bal: string, sel = false) => k.name('Account card', k.col({ padding: '14px', gap: '6px', borderRadius: '12px', alignSelf: 'stretch', backgroundColor: sel ? '#f0fdfa' : '#ffffff', border: `1px solid ${sel ? '#5eead4' : t.line}` },
      k.row({ alignSelf: 'stretch' }, k.text(name, 13, { color: t.muted }), sp(k), k.text(num, 12, { color: t.faint, fontFamily: MONO })), k.text(bal, 20, { fontWeight: 700 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Header', k.row({ height: '64px', paddingInline: '24px', gap: '28px', borderBottom: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' },
        k.row({ gap: '8px' }, k.box({ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: t.primary, flexShrink: 0 }), k.text('Ledgerly', 18, { fontWeight: 700 })),
        k.row({ gap: '20px' }, ...['Accounts', 'Payments', 'Cards', 'Insights'].map((w, i) => k.name('Nav item', k.text(w, 14, { color: i === 0 ? t.text : t.muted, fontWeight: 500 })))),
        sp(k),
        k.is('search', k.name('Search', fld(k, { w: '280px', h: 36, ph: 'Search transactions', lead: 'search', bg: t.soft, border: 'none' }))),
        k.is('maybe', k.name('Bell', ib(k, 'bell', { box: 36 }))),
        av(k, 'MR', '#ccfbf1', '#115e59'))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', padding: '24px', gap: '24px' },
        k.name('Sidebar', k.col({ width: '240px', gap: '12px', flexShrink: 0 },
          k.text('Accounts', 13, { color: t.muted, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }),
          acct('Everyday checking', '••4821', '$12,480.22', true), acct('High-yield savings', '••0937', '$48,102.75'), acct('Joint', '••1150', '$2,019.40'),
          k.is('button', k.name('Button/Secondary', bx(k, 'Open an account', { w: '100%', h: 40, border: `1px dashed ${t.line}`, lead: 'plus', fg: t.text }))))),
        k.col({ flexGrow: 1, gap: '20px' },
          k.name('Balance', k.col({ padding: '24px', gap: '16px', borderRadius: '16px', backgroundColor: t.primary, alignSelf: 'stretch' },
            k.row({ gap: '8px' }, k.text('Everyday checking', 14, { color: '#ccfbf1' }), k.name('Badge', bx(k, 'Primary', { h: 20, px: 8, r: 999, size: 11, bg: 'rgba(255,255,255,0.18)', fg: '#ffffff' }))),
            k.text('$12,480.22', 36, { fontWeight: 700, color: '#ffffff' }),
            k.row({ gap: '10px' },
              k.is('button', k.name('Button', bx(k, 'Transfer', { h: 40, bg: '#ffffff', fg: t.primary, weight: 600, lead: I.arrowUpRight }))),
              k.is('button', k.name('Button', bx(k, 'Pay bills', { h: 40, bg: 'rgba(255,255,255,0.16)', fg: '#ffffff', weight: 600 }))),
              k.is('button', k.name('Button', bx(k, 'Add money', { h: 40, bg: 'rgba(255,255,255,0.16)', fg: '#ffffff', weight: 600, lead: 'plus' })))))),
          k.name('Transactions', k.col({ padding: '20px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.row({ alignSelf: 'stretch', paddingBottom: '8px', gap: '12px' }, k.text('Recent activity', 16, { fontWeight: 600 }), sp(k), k.segmented(['All', 'In', 'Out']),
              k.is('maybe', k.name('Link', k.text('View all', 13, { color: t.primary, fontWeight: 600 })))),
            tx('Blue Bottle Coffee', 'Today · Card ••4821', cat('Dining', '#9a3412', '#ffedd5'), '−$6.50'),
            tx('Payroll — Northwind', 'Yesterday · Direct deposit', cat('Income', '#166534', '#dcfce7'), '+$4,210.00', true),
            tx('Con Edison', 'Dec 4 · Autopay', cat('Utilities', '#1e40af', '#dbeafe'), '−$88.17'),
            tx('Zelle from Priya', 'Dec 3 · Transfer', cat('Transfer', '#5b21b6', '#ede9fe'), '+$40.00', true)))),
        k.name('Quick transfer', k.col({ width: '300px', padding: '20px', gap: '14px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, flexShrink: 0 },
          k.text('Quick transfer', 16, { fontWeight: 600 }),
          k.row({ gap: '10px' }, av(k, 'PS', '#ede9fe', '#5b21b6', 40), av(k, 'JK', '#fee2e2', '#991b1b', 40), av(k, 'AL', '#dbeafe', '#1e40af', 40), k.is('maybe', ib(k, 'plus', { box: 40, r: 999, border: `1px dashed ${t.line}` }))),
          k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Amount', 13, { fontWeight: 500 }),
            k.is('field', k.name('Input/Amount', fld(k, { h: 44, value: '250.00', size: 16, pre: [k.text('$', 16, { color: t.muted })] })))),
          k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Memo', 13, { fontWeight: 500 }),
            k.is('field', k.name('Input', fld(k, { h: 40, ph: 'What’s it for? (optional)' })))),
          k.is('button', k.name('Button/Primary', bx(k, 'Send $250.00', { w: '100%', h: 44, bg: t.primary, fg: '#ffffff', weight: 600 })))))),
      k.name('Footer', k.row({ height: '48px', paddingInline: '24px', gap: '20px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('© 2026 Ledgerly Bank, N.A. Member FDIC', 12, { color: t.faint }), sp(k),
        ...['Privacy', 'Security', 'Accessibility', 'Help'].map((w) => k.name('Footer link', k.text(w, 12, { color: t.muted }))))));
  });
}

// 2. Health: a patient portal on a phone. Next visit with two actions, vitals
// tiles with status tags, medications with small Refill buttons, a symptom
// note field and a bottom tab bar.
function health() {
  const T: Theme = { ...themes.ios, primary: '#0e7490' };
  return frame('Health — patient portal, mobile', 390, 844, T, (k) => {
    const t = k.t;
    const vital = (label: string, value: string, unit: string, tag: string, hue: string, tint: string) => k.name('Stat', k.col({ flexGrow: 1, flexBasis: '0px', padding: '12px', gap: '4px', borderRadius: '14px', backgroundColor: '#ffffff' },
      k.text(label, 12, { color: t.muted }), k.row({ gap: '4px', alignItems: 'baseline' }, k.text(value, 22, { fontWeight: 700 }), k.text(unit, 12, { color: t.muted })),
      k.name('Status', bx(k, tag, { h: 20, px: 8, r: 999, size: 11, bg: tint, fg: hue, style: { alignSelf: 'flex-start' } }))));
    const med = (name: string, dose: string, taken: boolean, refill: boolean) => k.row({ height: '60px', gap: '12px', paddingInline: '14px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.row({ width: '22px', height: '22px', justifyContent: 'center', borderRadius: '999px', backgroundColor: taken ? '#16a34a' : 'transparent', border: taken ? 'none' : `2px solid ${t.faint}`, flexShrink: 0 }, taken ? k.icon('check', 13, '#ffffff') : ''),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(name, 15, { fontWeight: 500 }), k.text(dose, 12, { color: t.muted })),
      refill ? k.is('button', k.name('Button/Small', bx(k, 'Refill', { h: 28, px: 12, r: 999, size: 13, bg: '#cffafe', fg: '#0e7490', weight: 600 }))) : k.name('Tag', bx(k, '23 left', { h: 22, px: 8, r: 999, size: 11, bg: t.soft, fg: t.muted })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '44px', paddingInline: '20px', alignSelf: 'stretch' }, k.text('9:41', 15, { fontWeight: 600 }), sp(k), k.icon(I.wifi, 16, t.text)),
      k.name('Nav bar', k.row({ height: '48px', paddingInline: '12px', alignSelf: 'stretch' }, k.is('maybe', ib(k, 'arrowLeft', { box: 36, color: t.primary, size: 20 })), sp(k), k.text('My health', 17, { fontWeight: 600 }), sp(k), k.is('maybe', ib(k, 'more', { box: 36, color: t.primary, size: 20 })))),
      k.col({ flexGrow: 1, alignSelf: 'stretch', paddingInline: '16px', gap: '14px', overflow: 'clip' },
        k.name('Appointment', k.col({ padding: '16px', gap: '12px', borderRadius: '16px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
          k.row({ gap: '12px', alignSelf: 'stretch' }, av(k, 'DR', '#cffafe', '#155e75', 44), k.col({ gap: '2px', flexGrow: 1 }, k.text('Dr. Rhea Okafor', 15, { fontWeight: 600 }), k.text('Cardiology · Video visit', 13, { color: t.muted })),
            k.name('Badge', bx(k, 'Tomorrow', { h: 22, px: 8, r: 6, size: 11, bg: '#fef3c7', fg: '#92400e', weight: 600 }))),
          k.row({ gap: '8px' }, k.icon(I.clock, 14, t.muted), k.text('Thu, Dec 10 · 9:30 AM', 13, { color: t.muted })),
          k.row({ gap: '10px', alignSelf: 'stretch' },
            k.is('button', k.name('Button/Outline', bx(k, 'Reschedule', { h: 40, r: 10, border: `1px solid ${t.line}`, bg: '#ffffff', style: { flexGrow: 1 } }))),
            k.is('button', k.name('Button/Primary', bx(k, 'Join visit', { h: 40, r: 10, bg: t.primary, fg: '#ffffff', weight: 600, lead: I.video, style: { flexGrow: 1 } })))))),
        k.row({ gap: '10px', alignSelf: 'stretch' }, vital('Heart rate', '72', 'bpm', 'Normal', '#166534', '#dcfce7'), vital('Blood pressure', '134/86', '', 'Elevated', '#9a3412', '#ffedd5')),
        k.text('Medications', 13, { color: t.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }),
        k.col({ borderRadius: '14px', backgroundColor: '#ffffff', alignSelf: 'stretch', overflow: 'clip' },
          med('Lisinopril', '10 mg · morning', true, false), med('Atorvastatin', '20 mg · night', false, true), med('Vitamin D3', '1000 IU · morning', true, false)),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('How are you feeling today?', 15, { fontWeight: 600 }),
          k.is('field', k.name('Text area', k.col({ height: '84px', padding: '12px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Describe any symptoms…', 15, { color: t.faint })))))),
      k.name('Tab bar', k.row({ height: '82px', paddingInline: '12px', paddingBottom: '24px', borderTop: `1px solid ${t.line}`, backgroundColor: '#f9f9f9', alignSelf: 'stretch', justifyContent: 'space-around' },
        ...[['home', 'Today'], [I.activity, 'Health'], [I.pill, 'Meds'], ['chat', 'Messages']].map(([ic, w], i) => k.name('Tab', k.col({ alignItems: 'center', gap: '2px', width: '64px' }, k.icon(ic, 22, i === 1 ? t.primary : t.muted), k.text(w, 10, { color: i === 1 ? t.primary : t.muted })))))));
  });
}

// 3. Travel: a hotel search with a destination field, date and guest pickers
// and a Search button; filters with checkboxes and star chips; results whose
// dark blue score squares look like icon buttons, and real "See availability".
function travel() {
  const T: Theme = { ...themes.light, primary: '#1d4ed8' };
  return frame('Travel — hotel results, desktop', 1280, 860, T, (k) => {
    const t = k.t;
    const hotel = (name: string, area: string, score: string, word: string, price: string, perk: string, tag = '') => k.name('Result', k.row({ padding: '14px', gap: '16px', borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch', alignItems: 'stretch' },
      k.box({ position: 'relative', width: '200px', height: '160px', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg, #93c5fd, #1e3a8a)', flexShrink: 0 },
        k.is('maybe', k.name('Save', ib(k, 'heart', { box: 32, r: 999, bg: 'rgba(255,255,255,0.9)', color: '#111827', style: { position: 'absolute', right: '8px', top: '8px' } })))),
      k.col({ flexGrow: 1, gap: '6px' },
        k.row({ gap: '8px' }, k.text(name, 18, { fontWeight: 700, color: t.primary }), stars(k, 4, 12), tag ? k.name('Badge', bx(k, tag, { h: 20, px: 6, r: 4, size: 11, bg: '#1e3a8a', fg: '#ffffff', weight: 600 })) : ''),
        k.row({ gap: '6px' }, k.icon(I.pin, 13, t.muted), k.text(area, 13, { color: t.muted, textDecoration: 'underline' })),
        k.text(perk, 13, { color: '#15803d', fontWeight: 600 }), k.text('Double room · 1 king bed', 13, { color: t.text })),
      k.col({ width: '200px', alignItems: 'flex-end', gap: '6px', flexShrink: 0 },
        k.row({ gap: '8px' }, k.col({ alignItems: 'flex-end' }, k.text(word, 14, { fontWeight: 600 }), k.text('1,204 reviews', 12, { color: t.muted })),
          k.name('Score', k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '8px 8px 8px 0', backgroundColor: '#1e3a8a', flexShrink: 0 }, k.text(score, 14, { color: '#ffffff', fontWeight: 700 })))),
        sp(k), k.text('3 nights, 2 adults', 12, { color: t.muted }), k.text(price, 22, { fontWeight: 700 }),
        k.is('button', k.name('Button/Primary', bx(k, 'See availability', { h: 40, bg: t.primary, fg: '#ffffff', weight: 600, trail: 'chevronRight' }))))));
    const box = (ic: string, label: string, value: string, w: string) => k.row({ width: w, height: '56px', gap: '10px', paddingInline: '14px', backgroundColor: '#ffffff', borderRadius: '8px', flexShrink: 0 },
      k.icon(ic, 18, t.muted), k.col({ gap: '0px' }, k.text(label, 11, { color: t.muted, fontWeight: 600 }), k.text(value, 15, { fontWeight: 500 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Top bar', k.col({ paddingInline: '40px', paddingTop: '16px', paddingBottom: '28px', gap: '16px', backgroundColor: '#1e3a8a', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch', gap: '24px' }, k.text('Staybird', 22, { fontWeight: 800, color: '#ffffff' }),
          k.row({ gap: '6px' }, ...[[I.bed, 'Stays', true], ['plane', 'Flights', false], ['globe', 'Attractions', false]].map(([ic, w, on]) =>
            k.name('Nav tab', bx(k, w as string, { h: 36, r: 999, px: 14, lead: ic as string, fg: '#ffffff', border: on ? '1px solid #ffffff' : undefined, bg: on ? 'rgba(255,255,255,0.12)' : undefined })))),
          sp(k), k.text('USD', 14, { color: '#ffffff', fontWeight: 600 }),
          k.is('button', k.name('Button', bx(k, 'Register', { h: 34, r: 4, bg: '#ffffff', fg: '#1d4ed8', size: 14, weight: 600 }))),
          k.is('button', k.name('Button', bx(k, 'Sign in', { h: 34, r: 4, bg: '#ffffff', fg: '#1d4ed8', size: 14, weight: 600 })))),
        k.name('Search bar', k.row({ gap: '4px', padding: '4px', borderRadius: '10px', backgroundColor: '#fbbf24', alignSelf: 'flex-start' },
          k.is('field', k.name('Input/Destination', box(I.pin, 'WHERE', 'Lisbon, Portugal', '340px'))),
          k.is('maybe', k.name('DatePicker', box('calendar', 'DATES', 'Fri, Dec 18 — Mon, Dec 21', '300px'))),
          k.is('maybe', k.name('Guests', box('user', 'GUESTS', '2 adults · 1 room', '220px'))),
          k.is('button', k.name('Button/Search', bx(k, 'Search', { h: 56, px: 28, r: 8, bg: '#1d4ed8', fg: '#ffffff', size: 16, weight: 700 }))))))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', padding: '24px 40px', gap: '24px' },
        k.name('Filters', k.col({ width: '240px', padding: '16px', gap: '14px', borderRadius: '12px', border: `1px solid ${t.line}`, flexShrink: 0 },
          k.text('Filter by', 15, { fontWeight: 700 }),
          k.text('Popular filters', 13, { fontWeight: 600 }),
          k.checkbox('Free cancellation', true), k.checkbox('Breakfast included'), k.checkbox('Pool'),
          k.text('Star rating', 13, { fontWeight: 600 }),
          k.row({ gap: '6px', flexWrap: 'wrap' }, ...['3★', '4★', '5★'].map((w, i) => k.name('Chip', bx(k, w, { h: 30, px: 10, r: 6, size: 13, border: `1px solid ${i === 1 ? t.primary : t.line}`, bg: i === 1 ? '#eff6ff' : '#ffffff', fg: i === 1 ? t.primary : t.text })))),
          k.text('Your budget (per night)', 13, { fontWeight: 600 }),
          k.name('Slider', k.box({ position: 'relative', height: '20px', alignSelf: 'stretch' }, k.box({ position: 'absolute', left: '0px', right: '0px', top: '9px', height: '2px', backgroundColor: t.line }),
            k.box({ position: 'absolute', left: '20%', right: '30%', top: '9px', height: '2px', backgroundColor: t.primary }),
            k.box({ position: 'absolute', left: '18%', top: '2px', width: '16px', height: '16px', borderRadius: '999px', backgroundColor: '#ffffff', border: `2px solid ${t.primary}` }),
            k.box({ position: 'absolute', left: '67%', top: '2px', width: '16px', height: '16px', borderRadius: '999px', backgroundColor: '#ffffff', border: `2px solid ${t.primary}` }))),
          k.text('$80 — $260', 13, { color: t.muted }))),
        k.col({ flexGrow: 1, gap: '14px' },
          k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Lisbon: 412 properties found', 20, { fontWeight: 700 }), sp(k),
            k.is('maybe', k.name('Sort', bx(k, 'Sort: Our top picks', { h: 34, r: 999, size: 13, border: `1px solid ${t.line}`, trail: 'chevronDown' })))),
          hotel('Casa do Rio', 'Alfama, Lisbon · 1.2 km from centre', '9.1', 'Superb', '$612', 'Free cancellation', 'Genius'),
          hotel('Hotel Miradouro', 'Chiado, Lisbon · 0.4 km from centre', '8.6', 'Excellent', '$498', 'Breakfast included'),
          hotel('LX Lofts', 'Príncipe Real · 1.8 km from centre', '8.2', 'Very good', '$355', 'Only 2 rooms left'))));
  });
}

// 4. Food delivery: an address picker, a dish search, a cart icon with a count,
// category pills, menu rows with round "+" add buttons, and a cart with qty
// steppers, a promo code field with Apply and a Checkout button.
function food() {
  const T: Theme = { ...themes.warm, font: 'Inter, Arial, sans-serif', primary: '#e11d48', bg: '#ffffff' };
  return frame('Food delivery — restaurant menu and cart, desktop', 1240, 820, T, (k) => {
    const t = k.t;
    const dish = (name: string, desc: string, price: string, tag = '') => k.name('Menu item', k.row({ padding: '14px', gap: '14px', borderRadius: '14px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.col({ gap: '4px', flexGrow: 1 }, k.row({ gap: '8px' }, k.text(name, 15, { fontWeight: 600 }), tag ? k.name('Tag', bx(k, tag, { h: 20, px: 6, r: 4, size: 11, bg: '#fee2e2', fg: '#be123c', weight: 600, lead: 'star', isz: 10 })) : ''),
        para(k, desc, 13, { width: '360px' }), k.text(price, 14, { fontWeight: 600 })),
      k.box({ position: 'relative', width: '96px', height: '96px', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #fed7aa, #fb7185)', flexShrink: 0 },
        k.is('button', k.name('Add', ib(k, 'plus', { box: 32, r: 999, bg: '#ffffff', color: '#111827', size: 18, shadow: '0 2px 6px rgba(0,0,0,0.2)', style: { position: 'absolute', right: '6px', bottom: '6px' } }))))));
    const qty = (n: string) => k.is('maybe', k.name('Stepper', k.row({ height: '28px', gap: '10px', paddingInline: '6px', borderRadius: '999px', backgroundColor: t.soft, flexShrink: 0 }, k.icon('<path d="M5 12h14" />', 14, t.text), k.text(n, 13, { fontWeight: 600 }), k.icon('plus', 14, t.text))));
    const line = (n: string, name: string, price: string) => k.row({ gap: '10px', alignSelf: 'stretch' }, qty(n), k.text(name, 14, { flexGrow: 1 }), k.text(price, 14, { fontWeight: 500 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Header', k.row({ height: '68px', paddingInline: '32px', gap: '20px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('forkful', 24, { fontWeight: 800, color: t.primary, letterSpacing: '-0.02em' }),
        k.is('maybe', k.name('Address', bx(k, 'Deliver to 22 Baker St', { h: 36, r: 999, size: 14, lead: I.pin, trail: 'chevronDown', bg: t.soft }))),
        k.is('search', k.name('Search', fld(k, { w: '420px', h: 40, r: 999, ph: 'Search dishes, restaurants', lead: 'search', bg: t.soft, border: 'none' }))),
        sp(k),
        k.is('button', k.name('Cart', k.box({ position: 'relative', width: '40px', height: '40px', flexShrink: 0 }, ib(k, I.cart, { box: 40, r: 999, border: `1px solid ${t.line}`, color: t.text, size: 18 }),
          k.row({ position: 'absolute', right: '-4px', top: '-4px', width: '18px', height: '18px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary }, k.text('3', 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' }))))),
        av(k, 'SL'))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ flexGrow: 1, padding: '24px 32px', gap: '16px' },
          k.row({ gap: '12px' }, k.text('Nonna’s Kitchen', 28, { fontWeight: 800 }), k.name('Badge', bx(k, '4.8 ★', { h: 24, px: 8, r: 6, size: 12, bg: '#16a34a', fg: '#ffffff', weight: 700 })), k.name('Tag', bx(k, '25–35 min', { h: 24, px: 8, r: 6, size: 12, bg: t.soft, fg: t.muted }))),
          k.row({ gap: '8px' }, ...['Popular', 'Pizza', 'Pasta', 'Salads', 'Desserts', 'Drinks'].map((w, i) => k.name('Category pill', bx(k, w, { h: 34, r: 999, size: 13, bg: i === 0 ? '#111827' : t.soft, fg: i === 0 ? '#ffffff' : t.text })))),
          k.name('Promo', k.row({ padding: '12px 16px', gap: '10px', borderRadius: '12px', backgroundColor: '#fff1f2', alignSelf: 'stretch' }, k.icon('star', 16, t.primary), k.text('Free delivery on orders over $30', 14, { color: '#9f1239', fontWeight: 600 }))),
          dish('Margherita', 'San Marzano tomato, fior di latte, basil, olive oil.', '$14.00', 'Popular'),
          dish('Cacio e pepe', 'Tonnarelli, pecorino romano, black pepper.', '$17.50'),
          dish('Tiramisù', 'Mascarpone, espresso-soaked savoiardi, cocoa.', '$8.00')),
        k.name('Cart panel', k.col({ width: '340px', alignSelf: 'stretch', padding: '24px', gap: '14px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
          k.text('Your order', 18, { fontWeight: 700 }),
          k.segmented(['Delivery', 'Pickup']),
          line('1', 'Margherita', '$14.00'), line('2', 'Cacio e pepe', '$35.00'), line('1', 'Tiramisù', '$8.00'),
          k.box({ height: '1px', backgroundColor: t.line, alignSelf: 'stretch' }),
          k.row({ gap: '8px', alignSelf: 'stretch' },
            k.is('field', k.name('Input/Promo', fld(k, { h: 38, ph: 'Promo code', style: { flexGrow: 1 }, w: '10px' }))),
            k.is('button', k.name('Button/Apply', bx(k, 'Apply', { h: 38, bg: '#111827', fg: '#ffffff', weight: 600 })))),
          k.row({ alignSelf: 'stretch' }, k.text('Subtotal', 14, { color: t.muted }), sp(k), k.text('$57.00', 14)),
          k.row({ alignSelf: 'stretch' }, k.text('Delivery', 14, { color: t.muted }), sp(k), k.name('Tag', bx(k, 'FREE', { h: 20, px: 6, r: 4, size: 11, bg: '#dcfce7', fg: '#166534', weight: 700 }))),
          sp(k),
          k.is('button', k.name('Button/Checkout', bx(k, 'Checkout · $57.00', { w: '100%', h: 48, r: 12, bg: t.primary, fg: '#ffffff', size: 15, weight: 700 })))))));
  });
}

// 5. Social feed: a left nav with a big Post pill, a composer field and its
// Post button, posts whose comment/repost/like counts are icon + number,
// "Follow" pills in the right rail, and a search field there.
function social() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Social — home feed, desktop', 1240, 880, T, (k) => {
    const t = k.t;
    const act = (ic: string, n: string) => k.is('maybe', k.row({ gap: '6px' }, k.icon(ic, 16, t.muted), k.text(n, 13, { color: t.muted })));
    const post = (who: string, handle: string, when: string, body: string, img = false) => k.name('Post', k.row({ padding: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' },
      av(k, who.split(' ').map((w) => w[0]).join(''), '#e0e7ff', '#3730a3', 40),
      k.col({ gap: '6px', flexGrow: 1 },
        k.row({ gap: '6px' }, k.text(who, 15, { fontWeight: 700 }), k.text(`${handle} · ${when}`, 14, { color: t.muted }), sp(k), k.is('maybe', k.icon('more', 16, t.muted))),
        k.text(body, 15, { whiteSpace: 'normal', width: '520px' }),
        img ? k.box({ width: '520px', height: '220px', borderRadius: '16px', border: `1px solid ${t.line}`, backgroundImage: 'linear-gradient(160deg, #fde68a, #f472b6 60%, #6366f1)' }) : '',
        k.row({ gap: '48px', paddingTop: '4px' }, act(I.chat, '24'), act(I.repost, '8'), act('heart', '312'), act(I.bookmark, '')))));
    const follow = (name: string, handle: string) => k.row({ gap: '10px', alignSelf: 'stretch' }, av(k, name[0], '#fce7f3', '#9d174d', 36),
      k.col({ flexGrow: 1 }, k.text(name, 14, { fontWeight: 700 }), k.text(handle, 13, { color: t.muted })),
      k.is('button', k.name('Button/Follow', bx(k, 'Follow', { h: 32, r: 999, bg: '#0f172a', fg: '#ffffff', size: 13, weight: 700 }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch', justifyContent: 'center' },
      k.name('Left nav', k.col({ width: '240px', padding: '12px', gap: '4px', flexShrink: 0 },
        k.box({ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#0f172a', marginBottom: '8px', marginLeft: '12px' }),
        ...[['home', 'Home', true], ['search', 'Explore', false], ['bell', 'Notifications', false], ['mail', 'Messages', false], [I.bookmark, 'Bookmarks', false], ['user', 'Profile', false]].map(([ic, w, on]) =>
          k.name('Nav item', k.row({ height: '48px', gap: '16px', paddingInline: '12px', borderRadius: '999px' }, k.icon(ic as string, 22, t.text), k.text(w as string, 18, { fontWeight: on ? 700 : 400 })))),
        k.is('button', k.name('Button/Post', bx(k, 'Post', { w: '100%', h: 50, r: 999, bg: '#0f172a', fg: '#ffffff', size: 16, weight: 700, style: { marginTop: '12px' } }))))),
      k.name('Timeline', k.col({ width: '600px', borderLeft: `1px solid ${t.line}`, borderRight: `1px solid ${t.line}`, flexShrink: 0 },
        k.row({ height: '52px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
          ...['For you', 'Following'].map((w, i) => k.row({ flexGrow: 1, height: '52px', justifyContent: 'center' }, k.col({ alignItems: 'center', gap: '10px' }, k.text(w, 15, { fontWeight: i === 0 ? 700 : 500, color: i === 0 ? t.text : t.muted }), k.box({ width: '56px', height: '4px', borderRadius: '2px', backgroundColor: i === 0 ? '#1d9bf0' : 'transparent' }))))),
        k.name('Composer', k.row({ padding: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' }, av(k, 'ME', '#dcfce7', '#166534', 40),
          k.col({ flexGrow: 1, gap: '12px' },
            k.is('field', k.name('Input/Compose', k.row({ height: '44px', alignSelf: 'stretch' }, k.text('What’s happening?', 20, { color: t.faint })))),
            k.row({ alignSelf: 'stretch', gap: '4px', borderTop: `1px solid ${t.line}`, paddingTop: '10px' },
              k.is('maybe', ib(k, I.image, { box: 32, r: 999, color: '#1d9bf0', size: 18 })), k.is('maybe', ib(k, 'star', { box: 32, r: 999, color: '#1d9bf0', size: 18 })), k.is('maybe', ib(k, I.pin, { box: 32, r: 999, color: '#1d9bf0', size: 18 })), sp(k),
              k.is('maybe', k.name('Button/Post/Disabled', bx(k, 'Post', { h: 36, r: 999, bg: '#8ecdf8', fg: '#ffffff', size: 15, weight: 700 }))))))),
        post('Ines Duarte', '@ines', '2h', 'Shipped the new onboarding today. Cut it from 7 screens to 3 and sign-ups went up. #buildinpublic', true),
        post('Kwame Asante', '@kwame', '5h', 'Hot take: most “AI features” are just a search box with better marketing. @ines agree?'))),
      k.name('Right rail', k.col({ width: '320px', padding: '12px 20px', gap: '16px', flexShrink: 0 },
        k.is('search', k.name('Search', fld(k, { h: 44, r: 999, ph: 'Search', lead: 'search', bg: '#eff3f4', border: 'none', size: 15 }))),
        k.col({ padding: '16px', gap: '14px', borderRadius: '16px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.text('Who to follow', 20, { fontWeight: 800 }), follow('Maya Lin', '@mayalin'), follow('Devtools Weekly', '@devweekly'), follow('Omar F.', '@omarf'),
          k.is('maybe', k.text('Show more', 14, { color: '#1d9bf0' }))),
        k.col({ padding: '16px', gap: '12px', borderRadius: '16px', backgroundColor: '#f7f9f9', alignSelf: 'stretch' },
          k.text('Trends for you', 20, { fontWeight: 800 }),
          ...[['Technology · Trending', '#WWDC27', '41.2K posts'], ['Sports · Trending', 'Arsenal', '88K posts'], ['Trending in Portugal', 'Benfica', '12K posts']].map(([a, b, c]) =>
            k.col({ gap: '2px' }, k.text(a, 13, { color: t.muted }), k.text(b, 15, { fontWeight: 700 }), k.text(c, 13, { color: t.muted })))),
        k.row({ gap: '10px', flexWrap: 'wrap', alignSelf: 'stretch' }, ...['Terms', 'Privacy', 'Cookies', 'Ads info', '© 2026 Chirp'].map((w) => k.text(w, 12, { color: t.muted }))))));
  });
}

// 6. Mail: a Compose button over folders with counts, a toolbar of bordered
// icon buttons, message rows with label tags, a reading pane with Reply and
// Forward, an attachment chip and a quick-reply field with Send.
function mail() {
  const T: Theme = { ...themes.light, bg: '#f6f8fc', primary: '#0b57d0' };
  return frame('Mail — inbox and reading pane, desktop', 1280, 800, T, (k) => {
    const t = k.t;
    const folder = (ic: string, w: string, n = '', on = false) => k.name('Folder', k.row({ height: '32px', gap: '14px', paddingInline: '16px', borderRadius: '0 16px 16px 0', backgroundColor: on ? '#d3e3fd' : 'transparent', alignSelf: 'stretch' },
      k.icon(ic, 18, t.text), k.text(w, 14, { fontWeight: on ? 700 : 400, flexGrow: 1 }), n ? k.text(n, 12, { fontWeight: 700 }) : ''));
    const tool = (ic: string) => k.is('button', k.name('Toolbar button', ib(k, ic, { box: 32, r: 6, border: `1px solid ${t.line}`, bg: '#ffffff', color: t.text, size: 16 })));
    const msg = (from: string, subj: string, snip: string, when: string, unread: boolean, label = '', sel = false) => k.name('Message row', k.row({ height: '64px', gap: '10px', paddingInline: '16px', borderBottom: `1px solid ${t.line}`, backgroundColor: sel ? '#c2e7ff' : unread ? '#ffffff' : '#f2f6fc', alignSelf: 'stretch' },
      k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: unread ? t.primary : 'transparent', flexShrink: 0 }),
      k.col({ gap: '2px', flexGrow: 1 },
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(from, 14, { fontWeight: unread ? 700 : 400 }), sp(k), k.text(when, 12, { color: t.muted })),
        k.row({ gap: '6px' }, label ? k.name('Label', bx(k, label, { h: 18, px: 6, r: 4, size: 11, bg: '#e8f0fe', fg: '#1a73e8', weight: 500 })) : '', k.text(subj, 13, { fontWeight: unread ? 600 : 400 })),
        k.text(snip, 12, { color: t.muted }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.name('Sidebar', k.col({ width: '232px', paddingTop: '12px', paddingRight: '12px', gap: '2px', flexShrink: 0 },
        k.row({ height: '48px', paddingInline: '16px', gap: '10px' }, k.icon('menu', 20, t.muted), k.text('Postbox', 20, { color: t.muted })),
        k.is('button', k.name('Button/Compose', bx(k, 'Compose', { h: 56, px: 20, r: 16, bg: '#c2e7ff', fg: '#001d35', size: 14, weight: 500, lead: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />', style: { alignSelf: 'flex-start', marginLeft: '8px', marginBottom: '12px' } }))),
        folder('mail', 'Inbox', '12', true), folder('star', 'Starred'), folder(I.clock, 'Snoozed'), folder('send', 'Sent'), folder(I.file, 'Drafts', '3'), folder('trash', 'Trash'),
        k.text('Labels', 14, { fontWeight: 500, paddingLeft: '16px', paddingTop: '16px' }),
        ...[['Work', '#1a73e8'], ['Receipts', '#16a34a'], ['Travel', '#f59e0b']].map(([w, c]) => k.row({ height: '32px', gap: '14px', paddingInline: '16px' }, k.box({ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: c, flexShrink: 0 }), k.text(w, 14))))),
      k.col({ flexGrow: 1, padding: '8px 16px 16px 0', gap: '8px' },
        k.is('search', k.name('Search', fld(k, { w: '720px', h: 48, r: 999, ph: 'Search mail', lead: 'search', trail: 'filter', bg: '#e9eef6', border: 'none', size: 16 }))),
        k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch', borderRadius: '16px', backgroundColor: '#ffffff', overflow: 'clip' },
          k.name('List', k.col({ width: '400px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
            k.name('Toolbar', k.row({ height: '48px', gap: '6px', paddingInline: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
              k.checkbox(''), tool(I.archive), tool('trash'), tool(I.clock), sp(k), k.text('1–50 of 2,318', 12, { color: t.muted }))),
            msg('Dana Whitfield', 'Q4 board deck — final', 'Attached the final version with the updated…', '9:12 AM', true, 'Work', true),
            msg('Stripe', 'Your receipt from Acme Inc.', 'Receipt #2203-1189 · $49.00 paid with Visa…', '8:40 AM', true, 'Receipts'),
            msg('TAP Air Portugal', 'Check-in is open', 'Your flight TP 1351 to Lisbon departs…', 'Dec 7', false, 'Travel'),
            msg('GitHub', '[paper-mirror] PR #412 merged', 'Merged #412 into main.', 'Dec 7', false))),
          k.name('Reading pane', k.col({ flexGrow: 1, padding: '24px', gap: '16px' },
            k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Q4 board deck — final', 22, { fontWeight: 400 }), k.name('Label', bx(k, 'Inbox ×', { h: 20, px: 6, r: 4, size: 12, bg: '#dddddd', fg: '#444444' })), sp(k),
              k.is('maybe', ib(k, 'more', { box: 32, r: 999 }))),
            k.row({ gap: '12px', alignSelf: 'stretch' }, av(k, 'DW', '#fde68a', '#92400e', 40), k.col({ flexGrow: 1 }, k.text('Dana Whitfield', 14, { fontWeight: 700 }), k.text('to me, board@northwind.co', 12, { color: t.muted })), k.text('9:12 AM (2 hours ago)', 12, { color: t.muted })),
            para(k, 'Hi all — attached is the final deck for Thursday. The only change since Friday is slide 14 (revised hiring plan). Shout if anything looks off before I send it to the board.', 14, { color: t.text, width: '560px' }),
            k.name('Attachment', k.row({ width: '220px', height: '52px', gap: '10px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${t.line}` }, k.icon(I.paperclip, 18, '#d93025'), k.col({}, k.text('Q4-board-final.pdf', 13, { fontWeight: 500 }), k.text('4.2 MB', 11, { color: t.muted })))),
            k.row({ gap: '10px' },
              k.is('button', k.name('Button/Reply', bx(k, 'Reply', { h: 40, px: 20, r: 999, border: `1px solid ${t.line}`, lead: I.reply }))),
              k.is('button', k.name('Button/Forward', bx(k, 'Forward', { h: 40, px: 20, r: 999, border: `1px solid ${t.line}`, lead: I.forward })))),
            sp(k),
            k.row({ gap: '10px', alignSelf: 'stretch' },
              k.is('field', k.name('Input/Quick reply', fld(k, { h: 44, r: 999, ph: 'Reply to Dana…', bg: '#f2f6fc', border: 'none', w: '10px', style: { flexGrow: 1 } }))),
              k.is('button', k.name('Button/Send', bx(k, 'Send', { h: 44, px: 20, r: 999, bg: t.primary, fg: '#ffffff', weight: 600, trail: 'send' })))))))));
  });
}

// 7. Calendar: Today, prev/next and Create in a toolbar, a Day/Week/Month
// switch, a mini month whose selected day is a filled circle, coloured event
// blocks and an open event popover with Join and a close cross.
function calendar() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Calendar — week view with event popover, desktop', 1280, 820, T, (k) => {
    const t = k.t;
    const days = ['Mon 7', 'Tue 8', 'Wed 9', 'Thu 10', 'Fri 11'];
    const hour = 56;
    const ev = (day: number, start: number, len: number, title: string, color: string, tint: string) => k.name('Event', k.col({ position: 'absolute', left: `${64 + day * 220 + 4}px`, top: `${(start - 8) * hour + 2}px`, width: '210px', height: `${len * hour - 4}px`, padding: '6px 8px', borderRadius: '6px', backgroundColor: tint, borderLeft: `3px solid ${color}` },
      k.text(title, 12, { fontWeight: 600, color }), k.text(`${start}:00 – ${start + len}:00`, 11, { color })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Toolbar', k.row({ height: '64px', paddingInline: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.is('maybe', ib(k, 'menu', { box: 40, r: 999, size: 20 })), k.text('Calendar', 22),
        k.is('button', k.name('Button/Today', bx(k, 'Today', { h: 36, px: 16, r: 6, border: `1px solid ${t.line}` }))),
        k.is('button', k.name('Prev', ib(k, 'arrowLeft', { box: 36, r: 999, border: `1px solid ${t.line}`, color: t.text }))),
        k.is('button', k.name('Next', ib(k, 'arrowRight', { box: 36, r: 999, border: `1px solid ${t.line}`, color: t.text }))),
        k.text('December 2026', 22), sp(k),
        k.is('maybe', ib(k, 'search', { box: 40, r: 999, size: 20 })),
        k.segmented(['Day', 'Week', 'Month'], 1),
        k.is('button', k.name('Button/Create', bx(k, 'Create', { h: 40, px: 18, r: 999, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'plus', shadow: '0 1px 3px rgba(0,0,0,0.2)' }))))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.name('Side', k.col({ width: '240px', padding: '16px', gap: '16px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
          k.text('December 2026', 14, { fontWeight: 600 }),
          k.name('Mini month', k.col({ gap: '4px' }, k.row({ gap: '4px' }, ...'MTWTFSS'.split('').map((d) => k.row({ width: '26px', justifyContent: 'center' }, k.text(d, 11, { color: t.muted })))),
            ...[0, 1, 2, 3, 4].map((w) => k.row({ gap: '4px' }, ...[1, 2, 3, 4, 5, 6, 7].map((d) => { const n = w * 7 + d - 1; const on = n === 9; return k.row({ width: '26px', height: '26px', justifyContent: 'center', borderRadius: '999px', backgroundColor: on ? t.primary : 'transparent' }, k.text(n > 0 && n <= 31 ? String(n) : '', 11, { color: on ? '#ffffff' : t.text })); }))))),
          k.text('My calendars', 14, { fontWeight: 600 }), k.checkbox('Personal', true), k.checkbox('Work', true), k.checkbox('Birthdays'))),
        k.col({ flexGrow: 1 },
          k.row({ height: '48px', paddingLeft: '64px', borderBottom: `1px solid ${t.line}` }, ...days.map((d, i) => k.row({ width: '220px', justifyContent: 'center' }, k.text(d, 13, { color: i === 2 ? t.primary : t.muted, fontWeight: i === 2 ? 700 : 500 })))),
          k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch', overflow: 'clip' },
            ...[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((h, i) => k.row({ position: 'absolute', left: '0px', right: '0px', top: `${i * hour}px`, height: '1px', backgroundColor: t.line }, k.text(`${h}:00`, 11, { color: t.muted, position: 'absolute', left: '12px', top: '-8px' }))),
            ev(0, 9, 1, 'Standup', '#7c3aed', '#ede9fe'), ev(1, 10, 2, 'Design review', '#0369a1', '#e0f2fe'), ev(2, 9, 1, 'Standup', '#7c3aed', '#ede9fe'), ev(2, 13, 1, 'Lunch with Sam', '#15803d', '#dcfce7'),
            ev(3, 11, 1, '1:1 Priya', '#b45309', '#fef3c7'), ev(4, 14, 2, 'Sprint demo', '#be123c', '#ffe4e6'),
            k.box({ position: 'absolute', left: `${64 + 2 * 220}px`, width: '220px', top: `${2.4 * hour}px`, height: '2px', backgroundColor: '#ef4444' }),
            k.name('Popover', k.col({ position: 'absolute', left: `${64 + 3 * 220 - 80}px`, top: '160px', width: '340px', padding: '16px', gap: '10px', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 12px 32px rgba(0,0,0,0.18)' },
              k.row({ alignSelf: 'stretch', gap: '4px' }, sp(k), k.is('maybe', ib(k, '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />', { box: 32, r: 999 })), k.is('maybe', ib(k, 'trash', { box: 32, r: 999 })), k.is('maybe', k.name('Close', ib(k, 'x', { box: 32, r: 999 })))),
              k.row({ gap: '10px' }, k.box({ width: '14px', height: '14px', borderRadius: '4px', backgroundColor: '#b45309', flexShrink: 0 }), k.text('1:1 Priya', 20)),
              k.text('Thursday, December 10 · 11:00 – 12:00', 13, { color: t.muted }),
              k.is('button', k.name('Button/Join', bx(k, 'Join video call', { h: 36, px: 16, r: 6, bg: '#1a73e8', fg: '#ffffff', weight: 600, lead: I.video, style: { alignSelf: 'flex-start' } }))),
              k.row({ gap: '8px' }, k.icon('user', 14, t.muted), k.text('2 guests · 1 yes, 1 awaiting', 13, { color: t.muted }))))))));
  });
}

// 8. Maps: a floating search pill with an avatar inside, category chips over
// the map, round pins, a my-location button, zoom +/−, and a place sheet with
// Directions, Start, Save and Share.
function maps() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Maps — place sheet over a map, mobile', 390, 844, T, (k) => {
    const t = k.t;
    const road = (s: object) => k.box({ position: 'absolute', backgroundColor: '#ffffff', ...s });
    const pinAt = (x: number, y: number, c: string, ic: string) => k.name('Pin', k.row({ position: 'absolute', left: `${x}px`, top: `${y}px`, width: '30px', height: '30px', justifyContent: 'center', borderRadius: '999px', backgroundColor: c, border: '2px solid #ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }, k.icon(ic, 14, '#ffffff')));
    const action = (ic: string, w: string, primary = false) => k.is('button', k.name('Button/Action', bx(k, w, { h: 36, px: 14, r: 999, size: 14, weight: 600, lead: ic, bg: primary ? t.primary : '#ffffff', fg: primary ? '#ffffff' : t.primary, border: primary ? undefined : `1px solid ${t.line}` })));
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch', backgroundColor: '#e8eaed', overflow: 'clip' },
      k.box({ position: 'absolute', left: '200px', top: '120px', width: '160px', height: '120px', borderRadius: '12px', backgroundColor: '#c8e6c9' }),
      k.box({ position: 'absolute', left: '-20px', top: '330px', width: '180px', height: '90px', borderRadius: '30px', backgroundColor: '#aadaff' }),
      road({ left: '0px', right: '0px', top: '280px', height: '10px' }), road({ left: '120px', top: '0px', bottom: '0px', width: '10px' }), road({ left: '0px', right: '0px', top: '470px', height: '6px', transform: 'rotate(-8deg)' }),
      road({ left: '260px', top: '0px', bottom: '0px', width: '14px', backgroundColor: '#fde68a' }),
      pinAt(150, 200, '#ea4335', 'star'), pinAt(300, 330, '#f29900', '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" />'), pinAt(60, 240, '#1e8e3e', 'heart'),
      k.box({ position: 'absolute', left: '186px', top: '380px', width: '18px', height: '18px', borderRadius: '999px', backgroundColor: t.primary, border: '3px solid #ffffff', boxShadow: '0 0 0 10px rgba(26,115,232,0.2)' }),
      k.is('search', k.name('Search', fld(k, { h: 48, r: 999, ph: 'Search here', lead: I.pin, bg: '#ffffff', border: 'none', shadow: '0 1px 4px rgba(0,0,0,0.25)', size: 16, post: [av(k, 'A', '#ede9fe', '#5b21b6', 30)], style: { position: 'absolute', left: '16px', right: '16px', top: '52px', width: 'auto' } }))),
      k.row({ position: 'absolute', left: '16px', top: '112px', gap: '8px' }, ...[['<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" />', 'Restaurants'], ['<path d="M3 22h12" /><path d="M4 9h10" /><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18" />', 'Gas'], [I.clock, 'Open now']].map(([ic, w]) =>
        k.name('Chip', bx(k, w, { h: 32, px: 12, r: 999, size: 13, lead: ic, bg: '#ffffff', shadow: '0 1px 3px rgba(0,0,0,0.2)', isz: 14 })))),
      k.is('maybe', k.name('Layers', ib(k, I.layers, { box: 40, r: 999, bg: '#ffffff', color: t.text, shadow: '0 1px 4px rgba(0,0,0,0.25)', size: 18, style: { position: 'absolute', right: '16px', top: '160px' } }))),
      k.name('Zoom', k.col({ position: 'absolute', right: '16px', top: '300px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,0.25)' },
        k.is('maybe', ib(k, 'plus', { box: 40, color: t.text, size: 18 })), k.box({ height: '1px', backgroundColor: t.line, alignSelf: 'stretch' }), k.is('maybe', ib(k, '<path d="M5 12h14" />', { box: 40, color: t.text, size: 18 })))),
      k.is('button', k.name('My location', ib(k, I.nav, { box: 52, r: 999, bg: '#ffffff', color: t.primary, shadow: '0 2px 6px rgba(0,0,0,0.3)', size: 20, style: { position: 'absolute', right: '16px', top: '470px' } }))),
      k.name('Sheet', k.col({ position: 'absolute', left: '0px', right: '0px', bottom: '0px', height: '300px', padding: '10px 16px 24px', gap: '10px', borderRadius: '24px 24px 0 0', backgroundColor: '#ffffff', boxShadow: '0 -2px 10px rgba(0,0,0,0.15)' },
        k.box({ width: '36px', height: '4px', borderRadius: '2px', backgroundColor: '#dadce0', alignSelf: 'center' }),
        k.text('Café Lua Cheia', 22, { fontWeight: 500 }),
        k.row({ gap: '6px' }, k.text('4.6', 14), stars(k, 5, 12, '#fbbc04'), k.text('(812) · Café · 0.4 mi', 14, { color: t.muted })),
        k.row({ gap: '6px' }, k.text('Open', 14, { color: '#188038', fontWeight: 500 }), k.text('· Closes 10 PM', 14, { color: t.muted })),
        k.row({ gap: '8px' }, action(I.nav, 'Directions', true), action('<path d="M6 3 20 12 6 21Z" />', 'Start'), action(I.bookmark, 'Save'), action(I.share, 'Share')),
        k.row({ gap: '8px', paddingTop: '4px' }, ...[0, 1, 2].map((i) => k.box({ width: '112px', height: '90px', borderRadius: '10px', backgroundImage: `linear-gradient(${i * 60}deg, #fcd34d, #b45309)`, flexShrink: 0 }))))));
  });
}

// 9. Music: a dark app with a sidebar of playlists, a big green play button,
// heart and more icons, a track table with a hovered row, and a player bar
// with transport icons around a white play circle, a scrubber and volume.
function music() {
  const T: Theme = { ...themes.dark, bg: '#000000', primary: '#1db954' };
  return frame('Music — playlist and player bar, desktop dark', 1280, 800, T, (k) => {
    const t = k.t;
    const track = (n: string, title: string, artist: string, album: string, dur: string, hover = false, playing = false) => k.name('Track row', k.row({ height: '56px', gap: '16px', paddingInline: '16px', borderRadius: '6px', backgroundColor: hover ? 'rgba(255,255,255,0.1)' : 'transparent', alignSelf: 'stretch' },
      k.row({ width: '20px', justifyContent: 'center' }, hover ? k.icon('play', 14, '#ffffff') : k.text(n, 14, { color: playing ? t.primary : t.muted })),
      k.box({ width: '40px', height: '40px', borderRadius: '4px', backgroundImage: 'linear-gradient(135deg, #f472b6, #7c3aed)', flexShrink: 0 }),
      k.col({ width: '360px' }, k.text(title, 15, { color: playing ? t.primary : '#ffffff' }), k.text(artist, 13, { color: t.muted })),
      k.text(album, 13, { color: t.muted, width: '300px' }), sp(k), hover ? k.is('maybe', k.icon('heart', 16, t.muted)) : '', k.text(dur, 13, { color: t.muted, width: '40px', textAlign: 'right' })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '8px', gap: '8px' },
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch', gap: '8px' },
        k.name('Sidebar', k.col({ width: '280px', gap: '8px', flexShrink: 0 },
          k.col({ padding: '12px 20px', gap: '18px', borderRadius: '8px', backgroundColor: '#121212' },
            ...[['home', 'Home', true], ['search', 'Search', false]].map(([ic, w, on]) => k.name('Nav item', k.row({ gap: '16px' }, k.icon(ic as string, 22, on ? '#ffffff' : t.muted), k.text(w as string, 15, { fontWeight: 700, color: on ? '#ffffff' : t.muted }))))),
          k.col({ flexGrow: 1, padding: '12px', gap: '8px', borderRadius: '8px', backgroundColor: '#121212' },
            k.row({ gap: '10px', paddingInline: '8px', alignSelf: 'stretch' }, k.icon(I.grid, 20, t.muted), k.text('Your Library', 15, { fontWeight: 700, color: t.muted }), sp(k), k.is('maybe', ib(k, 'plus', { box: 32, r: 999, color: t.muted }))),
            k.row({ gap: '8px', paddingInline: '8px' }, ...['Playlists', 'Artists', 'Albums'].map((w) => k.name('Chip', bx(k, w, { h: 32, px: 12, r: 999, size: 13, bg: '#232323', fg: '#ffffff' })))),
            ...[['Liked Songs', 'Playlist · 412 songs'], ['Late night drive', 'Playlist · you'], ['Discover Weekly', 'Playlist · Spotify'], ['Fred again..', 'Artist']].map(([a, b], i) =>
              k.name('Library item', k.row({ height: '64px', gap: '12px', paddingInline: '8px', borderRadius: '6px', backgroundColor: i === 1 ? '#232323' : 'transparent', alignSelf: 'stretch' },
                k.box({ width: '48px', height: '48px', borderRadius: i === 3 ? '999px' : '4px', backgroundImage: `linear-gradient(${i * 70}deg, #4f46e5, #22d3ee)`, flexShrink: 0 }),
                k.col({}, k.text(a, 15, { color: i === 1 ? t.primary : '#ffffff' }), k.text(b, 13, { color: t.muted })))))))),
        k.name('Main', k.col({ flexGrow: 1, borderRadius: '8px', backgroundImage: 'linear-gradient(180deg, #5b21b6 0%, #121212 45%)', overflow: 'clip' },
          k.row({ padding: '24px', gap: '24px', alignItems: 'flex-end', alignSelf: 'stretch' },
            k.box({ width: '200px', height: '200px', borderRadius: '6px', backgroundImage: 'linear-gradient(135deg, #f472b6, #7c3aed)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)', flexShrink: 0 }),
            k.col({ gap: '8px' }, k.text('Playlist', 13, { color: '#ffffff' }), k.text('Late night drive', 64, { fontWeight: 800, color: '#ffffff', letterSpacing: '-0.03em' }), k.text('you · 38 songs, 2 hr 14 min', 13, { color: '#ffffff' }))),
          k.row({ paddingInline: '24px', gap: '24px', height: '88px', alignSelf: 'stretch' },
            k.is('button', k.name('Play', ib(k, 'play', { box: 56, r: 999, bg: t.primary, color: '#000000', size: 22, style: {} }))),
            k.is('maybe', k.icon(I.shuffle, 28, t.muted)), k.is('maybe', k.icon('heart', 28, t.muted)), k.is('maybe', k.icon('more', 28, t.muted)), sp(k),
            k.name('List view', bx(k, 'List', { h: 32, px: 8, size: 13, fg: t.muted, trail: 'menu' }))),
          k.col({ paddingInline: '24px', gap: '2px', alignSelf: 'stretch' },
            k.row({ height: '36px', gap: '16px', paddingInline: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', alignSelf: 'stretch' }, k.text('#', 13, { color: t.muted, width: '20px' }), k.text('Title', 13, { color: t.muted, width: '416px' }), k.text('Album', 13, { color: t.muted })),
            track('1', 'Midnight City', 'M83', 'Hurry Up, We’re Dreaming', '4:03', false, true), track('2', 'Nightcall', 'Kavinsky', 'OutRun', '4:18', true),
            track('3', 'Blinding Lights', 'The Weeknd', 'After Hours', '3:20'), track('4', 'Ocean Drive', 'Duke Dumont', 'Blase Boys Club', '3:26'))))),
      k.name('Player bar', k.row({ height: '72px', paddingInline: '8px', gap: '16px', alignSelf: 'stretch' },
        k.row({ width: '300px', gap: '12px' }, k.box({ width: '56px', height: '56px', borderRadius: '4px', backgroundImage: 'linear-gradient(135deg, #f472b6, #7c3aed)', flexShrink: 0 }), k.col({}, k.text('Midnight City', 14, { color: '#ffffff' }), k.text('M83', 12, { color: t.muted }))),
        k.col({ flexGrow: 1, alignItems: 'center', gap: '8px' },
          k.row({ gap: '20px' }, k.is('maybe', k.icon(I.shuffle, 16, t.primary)), k.is('maybe', k.icon(I.skipBack, 18, t.muted)),
            k.is('button', k.name('Play/Pause', ib(k, I.pause, { box: 32, r: 999, bg: '#ffffff', color: '#000000', size: 16 }))),
            k.is('maybe', k.icon(I.skipFwd, 18, t.muted)), k.is('maybe', k.icon(I.repeat, 16, t.muted))),
          k.row({ gap: '8px', width: '560px' }, k.text('1:12', 11, { color: t.muted }),
            k.name('Progress', k.box({ position: 'relative', flexGrow: 1, height: '4px', borderRadius: '2px', backgroundColor: '#4d4d4d' }, k.box({ position: 'absolute', left: '0px', top: '0px', bottom: '0px', width: '30%', borderRadius: '2px', backgroundColor: '#ffffff' }))),
            k.text('4:03', 11, { color: t.muted }))),
        k.row({ width: '300px', gap: '8px', justifyContent: 'flex-end' }, k.icon(I.volume, 16, t.muted),
          k.name('Volume', k.box({ position: 'relative', width: '96px', height: '4px', borderRadius: '2px', backgroundColor: '#4d4d4d' }, k.box({ position: 'absolute', left: '0px', top: '0px', bottom: '0px', width: '70%', borderRadius: '2px', backgroundColor: '#ffffff' })))))));
  });
}

// 10. Product page: a promo strip, a header with search, account and a cart
// with a count, a breadcrumb, thumbnails, colour swatches, size boxes, a
// quantity stepper, Add to cart and Buy now, accordions and a newsletter footer.
function product() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Shop — product page with footer, desktop', 1280, 960, T, (k) => {
    const t = k.t;
    const size = (w: string, state: 'on' | 'off' | 'none' = 'none') => k.is('maybe', k.name('Size', k.row({ width: '52px', height: '44px', justifyContent: 'center', borderRadius: '6px', border: `1px solid ${state === 'on' ? '#111827' : t.line}`, backgroundColor: state === 'on' ? '#111827' : '#ffffff', flexShrink: 0 },
      k.text(w, 14, { color: state === 'on' ? '#ffffff' : state === 'off' ? t.faint : t.text, textDecoration: state === 'off' ? 'line-through' : 'none' }))));
    const swatch = (c: string, on = false) => k.name('Swatch', k.box({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: c, border: on ? '2px solid #ffffff' : '1px solid rgba(0,0,0,0.1)', boxShadow: on ? '0 0 0 2px #111827' : 'none', flexShrink: 0 }));
    const acc = (w: string) => k.name('Accordion', k.row({ height: '52px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text(w, 15, { fontWeight: 500 }), sp(k), k.icon('plus', 16, t.text)));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Promo strip', k.row({ height: '36px', justifyContent: 'center', gap: '8px', backgroundColor: '#111827', alignSelf: 'stretch' }, k.text('Free shipping on orders over $75.', 13, { color: '#ffffff' }), k.is('maybe', k.text('Shop now', 13, { color: '#ffffff', fontWeight: 600, textDecoration: 'underline' })))),
      k.name('Header', k.row({ height: '72px', paddingInline: '40px', gap: '32px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('NORTHFIELD', 20, { fontWeight: 800, letterSpacing: '0.12em' }),
        k.row({ gap: '24px' }, ...['New', 'Women', 'Men', 'Outerwear', 'Sale'].map((w) => k.name('Nav link', k.text(w, 14, { fontWeight: 500, color: w === 'Sale' ? '#dc2626' : t.text })))),
        sp(k),
        k.is('search', k.name('Search', fld(k, { w: '240px', h: 38, r: 999, ph: 'Search', lead: 'search' }))),
        k.is('maybe', k.icon('user', 20, t.text)),
        k.is('maybe', k.name('Cart', k.box({ position: 'relative', width: '24px', height: '24px', flexShrink: 0 }, k.icon(I.cart, 22, t.text),
          k.row({ position: 'absolute', right: '-8px', top: '-6px', width: '16px', height: '16px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#dc2626' }, k.text('2', 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' }))))))),
      k.row({ paddingInline: '40px', paddingTop: '16px', gap: '6px', alignSelf: 'stretch' }, ...['Home', '/', 'Men', '/', 'Outerwear', '/', 'Ridge Parka'].map((w, i) => k.text(w, 13, { color: i === 6 ? t.text : t.muted }))),
      k.row({ padding: '24px 40px', gap: '48px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.row({ gap: '12px', flexShrink: 0 },
          k.col({ gap: '10px' }, ...[0, 1, 2, 3].map((i) => k.name('Thumb', k.box({ width: '72px', height: '90px', borderRadius: '6px', backgroundImage: `linear-gradient(${i * 40}deg, #d6d3d1, #57534e)`, border: i === 0 ? '2px solid #111827' : 'none' })))),
          k.box({ position: 'relative', width: '520px', height: '640px', borderRadius: '8px', backgroundImage: 'linear-gradient(160deg, #e7e5e4, #78716c)' },
            k.name('Badge', bx(k, 'NEW', { h: 24, px: 10, r: 4, size: 11, bg: '#ffffff', fg: '#111827', weight: 700, track: '0.08em', style: { position: 'absolute', left: '16px', top: '16px' } })))),
        k.col({ flexGrow: 1, gap: '16px' },
          k.text('Ridge Insulated Parka', 30, { fontWeight: 600 }),
          k.row({ gap: '8px' }, stars(k, 4, 14, '#111827'), k.is('maybe', k.text('4.4 (214 reviews)', 13, { color: t.muted, textDecoration: 'underline' }))),
          k.row({ gap: '10px' }, k.text('$248.00', 22, { fontWeight: 700, color: '#dc2626' }), k.text('$310.00', 16, { color: t.muted, textDecoration: 'line-through' }), k.name('Tag', bx(k, '−20%', { h: 22, px: 8, r: 4, size: 12, bg: '#fee2e2', fg: '#b91c1c', weight: 700 }))),
          k.text('Colour: Slate', 14, { fontWeight: 500 }), k.row({ gap: '10px' }, swatch('#475569', true), swatch('#14532d'), swatch('#7c2d12'), swatch('#e7e5e4')),
          k.row({ alignSelf: 'stretch' }, k.text('Size', 14, { fontWeight: 500 }), sp(k), k.is('maybe', k.text('Size guide', 13, { color: t.muted, textDecoration: 'underline' }))),
          k.row({ gap: '8px' }, size('XS', 'off'), size('S'), size('M', 'on'), size('L'), size('XL'), size('XXL', 'off')),
          k.row({ gap: '12px', alignSelf: 'stretch' },
            k.is('maybe', k.name('Quantity', k.row({ height: '52px', gap: '18px', paddingInline: '16px', borderRadius: '6px', border: `1px solid ${t.line}`, flexShrink: 0 }, k.icon('<path d="M5 12h14" />', 16, t.text), k.text('1', 15, { fontWeight: 600 }), k.icon('plus', 16, t.text)))),
            k.is('button', k.name('Button/Add to cart', bx(k, 'Add to cart', { h: 52, r: 6, bg: '#111827', fg: '#ffffff', size: 15, weight: 600, style: { flexGrow: 1 } }))),
            k.is('button', k.name('Wishlist', ib(k, 'heart', { box: 52, r: 6, border: `1px solid ${t.line}`, color: t.text, size: 20 })))),
          k.is('button', k.name('Button/Buy now', bx(k, 'Buy now with Pay', { w: '100%', h: 52, r: 6, border: '1px solid #111827', size: 15, weight: 600 }))),
          k.row({ gap: '8px' }, k.icon(I.clock, 16, '#15803d'), k.text('Order in 3h 12m for delivery Thursday', 13, { color: '#15803d' })),
          acc('Details & fit'), acc('Materials & care'), acc('Shipping & returns'))),
      k.name('Footer', k.row({ padding: '40px', gap: '64px', backgroundColor: '#f5f5f4', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ gap: '12px', width: '380px' }, k.text('Get 10% off your first order', 18, { fontWeight: 600 }),
          k.row({ gap: '8px', alignSelf: 'stretch' },
            k.is('email', k.name('Input/Email', fld(k, { h: 44, r: 6, ph: 'Email address', w: '10px', style: { flexGrow: 1 } }))),
            k.is('button', k.name('Button/Subscribe', bx(k, 'Subscribe', { h: 44, r: 6, bg: '#111827', fg: '#ffffff', weight: 600 }))))),
        ...[['Help', 'Orders', 'Returns', 'Contact'], ['About', 'Stores', 'Careers', 'Sustainability']].map((list) => k.col({ gap: '8px' }, ...list.map((w, i) => k.text(w, 13, { color: i === 0 ? t.text : t.muted, fontWeight: i === 0 ? 600 : 400 })))))));
  });
}

// 11. Admin users table: a nav sidebar, Invite and Export, a search field with
// two filter dropdowns and an active-filter chip, a bulk action bar, rows with
// role tags, status badges, an Edit button and a kebab, and pagination.
function admin() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Admin — users table with row actions, desktop', 1280, 820, T, (k) => {
    const t = k.t;
    const role = (w: string) => k.name('Role', bx(k, w, { h: 22, px: 8, r: 6, size: 12, bg: w === 'Admin' ? '#eef2ff' : t.soft, fg: w === 'Admin' ? '#4338ca' : t.muted }));
    const status = (w: string) => k.name('Status', bx(k, w, { h: 22, px: 8, r: 999, size: 12, bg: w === 'Active' ? '#ecfdf5' : w === 'Invited' ? '#fffbeb' : '#fef2f2', fg: w === 'Active' ? '#047857' : w === 'Invited' ? '#b45309' : '#b91c1c', lead: '<circle cx="12" cy="12" r="5" fill="currentColor" />', isz: 8 }));
    const r = (n: string, e: string, ro: string, st: string, seen: string, sel = false) => k.name('Row', k.row({ height: '56px', paddingInline: '16px', gap: '16px', borderBottom: `1px solid ${t.line}`, backgroundColor: sel ? '#f5f3ff' : '#ffffff', alignSelf: 'stretch' },
      k.checkbox('', sel), av(k, n.split(' ').map((w) => w[0]).join(''), '#e0e7ff', '#3730a3', 32),
      k.col({ width: '260px' }, k.text(n, 14, { fontWeight: 500 }), k.text(e, 13, { color: t.muted })),
      k.row({ width: '120px' }, role(ro)), k.row({ width: '120px' }, status(st)), k.text(seen, 13, { color: t.muted, width: '140px' }), sp(k),
      k.is('button', k.name('Row action/Edit', bx(k, 'Edit', { h: 30, px: 12, r: 6, size: 13, border: `1px solid ${t.line}`, bg: '#ffffff' }))),
      k.is('maybe', k.name('Row action/More', ib(k, 'more', { box: 30, r: 6 })))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.name('Sidebar', k.col({ width: '232px', padding: '16px 12px', gap: '2px', backgroundColor: '#0f172a', flexShrink: 0 },
        k.row({ gap: '10px', paddingInline: '8px', paddingBottom: '16px' }, k.box({ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: t.primary, flexShrink: 0 }), k.text('Console', 16, { fontWeight: 700, color: '#ffffff' })),
        k.text('WORKSPACE', 11, { color: '#64748b', fontWeight: 600, paddingInline: '8px', paddingBlock: '8px', letterSpacing: '0.06em' }),
        ...[['home', 'Overview'], ['user', 'Users'], [I.card, 'Billing'], ['settings', 'Settings']].map(([ic, w]) =>
          k.name('Nav item', k.row({ height: '36px', gap: '10px', paddingInline: '8px', borderRadius: '6px', backgroundColor: w === 'Users' ? '#1e293b' : 'transparent', alignSelf: 'stretch' }, k.icon(ic, 16, w === 'Users' ? '#ffffff' : '#94a3b8'), k.text(w, 14, { color: w === 'Users' ? '#ffffff' : '#cbd5e1', fontWeight: 500 }),
            w === 'Users' ? k.name('Count', bx(k, '48', { h: 18, px: 6, r: 999, size: 11, bg: '#334155', fg: '#e2e8f0', style: { marginLeft: 'auto' } })) : ''))))),
      k.col({ flexGrow: 1, padding: '28px 32px', gap: '16px' },
        k.row({ alignSelf: 'stretch', gap: '10px' }, k.col({ gap: '4px' }, k.text('Users', 24, { fontWeight: 700 }), k.text('Manage who has access to this workspace.', 14, { color: t.muted })), sp(k),
          k.is('button', k.name('Button/Secondary', bx(k, 'Export CSV', { h: 38, border: `1px solid ${t.line}`, lead: I.download }))),
          k.is('button', k.name('Button/Primary', bx(k, 'Invite user', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'plus' })))),
        k.row({ alignSelf: 'stretch', gap: '10px' },
          k.is('search', k.name('Search', fld(k, { w: '320px', h: 38, ph: 'Search by name or email', lead: 'search' }))),
          k.is('maybe', k.name('Filter/Role', bx(k, 'Role: All', { h: 38, border: `1px solid ${t.line}`, trail: 'chevronDown', size: 13 }))),
          k.is('maybe', k.name('Filter/Status', bx(k, 'Status', { h: 38, border: `1px solid ${t.line}`, trail: 'chevronDown', size: 13 }))),
          k.name('Filter chip', bx(k, 'Last seen: 30 days', { h: 28, px: 10, r: 999, size: 12, bg: '#eef2ff', fg: '#4338ca', trail: 'x', isz: 12 }))),
        k.name('Table', k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, overflow: 'clip' },
          k.name('Bulk bar', k.row({ height: '48px', paddingInline: '16px', gap: '12px', backgroundColor: '#eef2ff', alignSelf: 'stretch' },
            k.text('2 selected', 13, { fontWeight: 600, color: '#3730a3' }),
            k.is('button', k.name('Button/Small', bx(k, 'Change role', { h: 30, px: 12, r: 6, size: 13, border: '1px solid #c7d2fe', bg: '#ffffff' }))),
            k.is('button', k.name('Button/Danger', bx(k, 'Deactivate', { h: 30, px: 12, r: 6, size: 13, bg: '#fee2e2', fg: '#b91c1c', weight: 600 }))), sp(k),
            k.is('maybe', k.text('Clear selection', 13, { color: '#4338ca' })))),
          k.row({ height: '40px', paddingInline: '16px', gap: '16px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.checkbox(''), k.text('Name', 12, { color: t.muted, fontWeight: 600, width: '308px' }), k.row({ width: '120px', gap: '4px' }, k.text('Role', 12, { color: t.muted, fontWeight: 600 }), k.icon('chevronsUpDown', 12, t.muted)),
            k.text('Status', 12, { color: t.muted, fontWeight: 600, width: '120px' }), k.row({ width: '140px', gap: '4px' }, k.text('Last seen', 12, { color: t.muted, fontWeight: 600 }), k.icon('chevronDown', 12, t.text))),
          r('Aisha Bello', 'aisha@northwind.co', 'Admin', 'Active', '2 minutes ago', true), r('Tomás Ortega', 'tomas@northwind.co', 'Member', 'Active', 'Yesterday', true),
          r('Lena Fischer', 'lena@northwind.co', 'Member', 'Invited', '—'), r('Raj Patel', 'raj@northwind.co', 'Billing', 'Suspended', 'Oct 12'), r('Mei Chen', 'mei@northwind.co', 'Member', 'Active', '3 days ago'))),
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Showing 1–5 of 48', 13, { color: t.muted }), sp(k),
          k.is('button', k.name('Pagination/Prev', bx(k, 'Previous', { h: 34, px: 12, r: 6, size: 13, border: `1px solid ${t.line}` }))),
          ...['1', '2', '3', '…', '10'].map((w, i) => k.is('maybe', k.name('Page', bx(k, w, { h: 34, w: '34px', px: 0, r: 6, size: 13, bg: i === 0 ? '#eef2ff' : undefined, fg: i === 0 ? '#4338ca' : t.text })))),
          k.is('button', k.name('Pagination/Next', bx(k, 'Next', { h: 34, px: 12, r: 6, size: 13, border: `1px solid ${t.line}` }))))));
  });
}

// 12. Code editor: traffic lights, a toolbar with Run and a branch dropdown,
// file tabs, code with coloured tokens and a highlighted current line, a
// problems badge, and a status bar of small coloured items.
function editor() {
  const T: Theme = { ...themes.dark, bg: '#1e1e1e', text: '#d4d4d4', muted: '#858585', line: '#333333', field: '#3c3c3c', primary: '#0e639c', font: 'Inter, Arial, sans-serif' };
  return frame('Code editor — toolbar, tabs and status bar', 1280, 760, T, (k) => {
    const t = k.t;
    const tok = (w: string, c: string) => k.text(w, 13, { color: c, fontFamily: MONO, lineHeight: '20px' });
    const ln = (n: number, cur: boolean, ...parts: string[]) => k.row({ height: '20px', alignSelf: 'stretch', backgroundColor: cur ? '#2a2d2e' : 'transparent' }, k.text(String(n), 13, { color: cur ? '#c6c6c6' : '#6e7681', fontFamily: MONO, width: '48px', textAlign: 'right', paddingRight: '16px', lineHeight: '20px' }), ...parts);
    const kw = '#569cd6', fn = '#dcdcaa', str = '#ce9178', ty = '#4ec9b0', vr = '#9cdcfe', cm = '#6a9955';
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Title bar', k.row({ height: '38px', paddingInline: '12px', gap: '8px', backgroundColor: '#323233', alignSelf: 'stretch' },
        ...['#ff5f57', '#febc2e', '#28c840'].map((c) => k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: c, flexShrink: 0 })),
        sp(k), k.is('search', k.name('Command center', fld(k, { w: '420px', h: 24, r: 6, ph: 'paper-mirror', lead: 'search', size: 12, bg: '#3c3c3c', border: '1px solid #4a4a4a', phColor: '#cccccc' }))), sp(k))),
      k.name('Toolbar', k.row({ height: '40px', paddingInline: '12px', gap: '8px', backgroundColor: '#252526', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.is('button', k.name('Button/Run', bx(k, 'Run', { h: 26, px: 10, r: 4, size: 12, bg: '#16825d', fg: '#ffffff', lead: 'play', isz: 12, weight: 600 }))),
        k.is('maybe', k.name('Debug', ib(k, I.bug, { box: 26, r: 4, size: 14 }))),
        k.box({ width: '1px', height: '18px', backgroundColor: t.line }),
        k.is('maybe', k.name('Branch picker', bx(k, 'main', { h: 26, px: 8, r: 4, size: 12, fg: t.text, lead: I.branch, trail: 'chevronDown', isz: 12, border: '1px solid #3c3c3c' }))),
        k.name('Sync badge', bx(k, '↓2 ↑1', { h: 18, px: 6, r: 999, size: 11, bg: '#4d4d4d', fg: '#ffffff', font: MONO })),
        sp(k),
        k.is('button', k.name('Button/Commit', bx(k, 'Commit', { h: 26, px: 12, r: 4, size: 12, bg: t.primary, fg: '#ffffff', weight: 600 }))),
        k.is('maybe', ib(k, 'settings', { box: 26, r: 4, size: 14 })))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.name('Activity bar', k.col({ width: '48px', paddingTop: '8px', gap: '4px', alignItems: 'center', backgroundColor: '#333333', flexShrink: 0 },
          ...[I.file, 'search', I.branch, I.bug].map((ic, i) => k.name('Activity item', k.row({ width: '48px', height: '48px', justifyContent: 'center', borderLeft: i === 0 ? '2px solid #ffffff' : '2px solid transparent' }, k.icon(ic, 22, i === 0 ? '#ffffff' : '#858585')))))),
        k.name('Explorer', k.col({ width: '240px', paddingTop: '8px', backgroundColor: '#252526', flexShrink: 0 },
          k.text('EXPLORER', 11, { color: t.muted, paddingInline: '16px', paddingBottom: '8px' }),
          ...[['folder', 'bridge', 0], [I.file, 'frame-detect.mjs', 1], [I.file, 'render.mjs', 1], ['folder', 'tests', 0], [I.file, 'detect-kit.ts', 1]].map(([ic, w, d], i) =>
            k.row({ height: '22px', gap: '6px', paddingLeft: `${16 + (d as number) * 16}px`, backgroundColor: i === 1 ? '#37373d' : 'transparent', alignSelf: 'stretch' }, k.icon(ic as string, 14, '#c5c5c5'), k.text(w as string, 13, { color: '#cccccc' }))))),
        k.col({ flexGrow: 1 },
          k.name('Tabs', k.row({ height: '35px', backgroundColor: '#252526', alignSelf: 'stretch' },
            ...[['frame-detect.mjs', true, true], ['render.mjs', false, false], ['detect-kit.ts', false, false]].map(([w, on, dirty]) => k.name('Tab', k.row({ height: '35px', gap: '8px', paddingInline: '12px', backgroundColor: on ? '#1e1e1e' : '#2d2d2d', borderTop: on ? '1px solid #0078d4' : 'none', borderRight: '1px solid #252526' },
              k.icon(I.file, 14, '#e8c07d'), k.text(w as string, 13, { color: on ? '#ffffff' : '#969696' }), dirty ? k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: '#ffffff' }) : k.is('maybe', k.icon('x', 12, '#969696'))))))),
          k.row({ height: '22px', paddingInline: '16px', gap: '6px', alignSelf: 'stretch' }, ...['bridge', '›', 'frame-detect.mjs', '›', 'detect'].map((w) => k.text(w, 12, { color: '#a9a9a9' }))),
          k.col({ paddingTop: '4px', alignSelf: 'stretch' },
            ln(1, false, tok('// Picks the layers that are fields and buttons.', cm)),
            ln(2, false, tok('export ', kw), tok('function ', kw), tok('frameDetect', fn), tok("() {'{'}", t.text)),
            ln(3, false, tok('  const ', kw), tok('seen ', vr), tok('= new ', t.text), tok('Set', ty), tok('();', t.text)),
            ln(4, true, tok('  return ', kw), tok("{'{ '}", t.text), tok('detect', fn), tok("(root, names) {'{ '}", t.text), tok('/* … */', cm), tok("{' } };'}", t.text)),
            ln(5, false, tok("{'}'}", t.text)),
            ln(6, false),
            ln(7, false, tok('const ', kw), tok('label ', vr), tok('= ', t.text), tok('\'Sign in\'', str), tok(';', t.text)))),
        k.name('Minimap', k.col({ width: '80px', padding: '4px', gap: '3px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 }, ...[60, 40, 70, 30, 55, 20, 65].map((w) => k.box({ width: `${w}%`, height: '2px', backgroundColor: '#555555' }))))),
      k.name('Status bar', k.row({ height: '22px', paddingInline: '8px', gap: '14px', backgroundColor: '#007acc', alignSelf: 'stretch' },
        k.row({ gap: '4px' }, k.icon(I.branch, 12, '#ffffff'), k.text('main*', 12, { color: '#ffffff' })),
        k.row({ gap: '4px' }, k.icon('x', 12, '#ffffff'), k.text('0', 12, { color: '#ffffff' }), k.icon('info', 12, '#ffffff'), k.text('2', 12, { color: '#ffffff' })),
        sp(k), ...['Ln 4, Col 18', 'Spaces: 2', 'UTF-8', 'LF', 'JavaScript'].map((w) => k.name('Status item', k.text(w, 12, { color: '#ffffff' }))),
        k.name('Badge', bx(k, 'Prettier', { h: 18, px: 6, r: 3, size: 11, bg: 'rgba(255,255,255,0.18)', fg: '#ffffff', lead: 'check', isz: 10 })))));
  });
}

// 13. IDE settings: a search field, User/Workspace tabs, a category tree, a
// number field and a text field, two selects, checkboxes, a "modified" bar,
// an "Edit in settings.json" link and a reset icon.
function settings() {
  const T: Theme = { ...themes.dark, bg: '#1e1e1e', text: '#cccccc', muted: '#9d9d9d', faint: '#6b6b6b', line: '#3c3c3c', field: '#313131', primary: '#0078d4', font: 'Inter, Arial, sans-serif' };
  return frame('IDE — settings editor', 1100, 760, T, (k) => {
    const t = k.t;
    const entry = (cat: string, name: string, desc: string, control: string, modified = false) => k.name('Setting', k.row({ padding: '12px 16px', gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start', borderLeft: modified ? '2px solid #0078d4' : '2px solid transparent' },
      k.col({ gap: '6px', flexGrow: 1 },
        k.row({ gap: '4px' }, k.text(`${cat}: `, 13, { color: t.muted }), k.text(name, 13, { fontWeight: 600, color: '#e7e7e7' }), modified ? k.is('maybe', k.name('Reset', ib(k, I.reset, { box: 20, r: 3, size: 12 }))) : ''),
        k.text(desc, 13, { color: t.muted, whiteSpace: 'normal', width: '600px' }), control)));
    const sel = (v: string) => k.is('maybe', k.name('Select', fld(k, { w: '240px', h: 26, r: 2, value: v, trail: 'chevronDown', size: 13, bg: '#313131', border: '1px solid #3c3c3c' })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '16px 24px', gap: '12px' },
      k.is('search', k.name('Search settings', fld(k, { h: 30, r: 2, ph: 'Search settings', size: 13, bg: '#313131', border: '1px solid #0078d4', post: [k.name('Filter', ib(k, 'filter', { box: 22, r: 3, size: 13 })), k.name('Clear', ib(k, 'x', { box: 22, r: 3, size: 13 }))] }))),
      k.row({ alignSelf: 'stretch', gap: '20px', borderBottom: `1px solid ${t.line}` },
        ...['User', 'Workspace'].map((w, i) => k.name('Tab', k.row({ height: '32px', borderBottom: i === 0 ? '1px solid #e7e7e7' : 'none' }, k.text(w, 13, { color: i === 0 ? '#e7e7e7' : t.muted })))), sp(k),
        k.text('Last synced: 2 minutes ago', 12, { color: t.faint })),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', gap: '16px' },
        k.name('Tree', k.col({ width: '200px', gap: '2px', flexShrink: 0 },
          ...[['Commonly Used', 0, false], ['Text Editor', 0, true], ['Cursor', 1, false], ['Font', 1, true], ['Formatting', 1, false], ['Workbench', 0, false], ['Window', 0, false], ['Extensions', 0, false]].map(([w, d, on]) =>
            k.row({ height: '24px', paddingLeft: `${8 + (d as number) * 12}px`, backgroundColor: on && d ? '#37373d' : 'transparent', alignSelf: 'stretch' }, k.text(w as string, 13, { color: on ? '#e7e7e7' : t.muted, fontWeight: d ? 400 : 600 }))))),
        k.col({ flexGrow: 1, gap: '4px' },
          k.text('Font', 20, { fontWeight: 600, color: '#e7e7e7', paddingLeft: '16px' }),
          entry('Editor', 'Font Size', 'Controls the font size in pixels.', k.is('field', k.name('Input/Number', fld(k, { w: '80px', h: 26, r: 2, value: '14', size: 13, bg: '#313131', border: '1px solid #3c3c3c' }))), true),
          entry('Editor', 'Font Family', 'Controls the font family.', k.is('field', k.name('Input', fld(k, { w: '480px', h: 26, r: 2, value: '\'JetBrains Mono\', Menlo, monospace', size: 13, bg: '#313131', border: '1px solid #3c3c3c', font: MONO })))),
          entry('Editor', 'Font Weight', 'Controls the font weight. Accepts "normal" and "bold" keywords or numbers between 1 and 1000.', sel('normal')),
          entry('Editor', 'Font Ligatures', 'Configures font ligatures or font features.', k.row({ gap: '8px' }, k.checkbox('Enable ligatures', true))),
          entry('Editor', 'Word Wrap', 'Controls how lines should wrap.', sel('off')),
          entry('Editor', 'Format On Save', 'Format a file on save.', k.row({ gap: '16px' }, k.checkbox('Format on save'), k.is('maybe', k.text('Edit in settings.json', 13, { color: '#3794ff', textDecoration: 'underline' })))))));
  });
}

// 14. Kanban: a board header with a star, view tabs, an avatar stack, Share and
// New issue; a filter field and a group-by dropdown; columns with counts and
// icon actions; cards with ids, label tags, priority, avatars and due chips;
// dashed "Add card" rows.
function kanban() {
  const T: Theme = { ...themes.light, bg: '#f4f5f7', primary: '#2563eb' };
  return frame('Kanban — sprint board, desktop', 1280, 820, T, (k) => {
    const t = k.t;
    const label = (w: string, hue: string, tint: string) => k.name('Label', bx(k, w, { h: 20, px: 6, r: 4, size: 11, bg: tint, fg: hue, weight: 600 }));
    const card = (id: string, title: string, labels: string[], who: string, due = '', blocked = false) => k.name('Card', k.col({ padding: '12px', gap: '10px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(9,30,66,0.2)', alignSelf: 'stretch', borderLeft: blocked ? '3px solid #dc2626' : 'none' },
      k.text(title, 14, { whiteSpace: 'normal', width: '240px' }),
      k.row({ gap: '6px', flexWrap: 'wrap' }, ...labels.map((l) => l === 'Bug' ? label(l, '#b91c1c', '#fee2e2') : l === 'Frontend' ? label(l, '#1d4ed8', '#dbeafe') : label(l, '#7c3aed', '#ede9fe'))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(id, 12, { color: t.muted, fontFamily: MONO }), due ? k.name('Due', bx(k, due, { h: 20, px: 6, r: 4, size: 11, bg: due === 'Overdue' ? '#fee2e2' : t.soft, fg: due === 'Overdue' ? '#b91c1c' : t.muted, lead: I.clock, isz: 11 })) : '', sp(k), av(k, who, '#dbeafe', '#1e40af', 24))));
    const column = (name: string, n: string, cards: string[]) => k.name('Column', k.col({ width: '290px', padding: '10px', gap: '8px', borderRadius: '10px', backgroundColor: '#ebecf0', flexShrink: 0 },
      k.row({ alignSelf: 'stretch', gap: '6px', paddingInline: '4px', height: '28px' }, k.text(name, 13, { fontWeight: 700, textTransform: 'uppercase', color: t.muted }), k.name('Count', bx(k, n, { h: 18, px: 6, r: 999, size: 11, bg: '#dfe1e6', fg: t.muted })), sp(k),
        k.is('maybe', ib(k, 'plus', { box: 24, r: 4, size: 14 })), k.is('maybe', ib(k, 'more', { box: 24, r: 4, size: 14 }))),
      ...cards,
      k.is('maybe', k.name('Add card', k.row({ height: '36px', gap: '6px', paddingInline: '8px', borderRadius: '6px', border: '1px dashed #c1c7d0', alignSelf: 'stretch' }, k.icon('plus', 14, t.muted), k.text('Add card', 13, { color: t.muted }))))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Board header', k.row({ height: '60px', paddingInline: '24px', gap: '12px', backgroundColor: '#ffffff', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Sprint 42 — Mirror', 20, { fontWeight: 700 }), k.is('maybe', k.icon('star', 18, '#f59e0b')),
        k.row({ gap: '4px', paddingLeft: '12px' }, ...['Board', 'List', 'Timeline'].map((w, i) => k.name('View tab', bx(k, w, { h: 32, px: 12, r: 6, size: 13, bg: i === 0 ? '#e9f2ff' : undefined, fg: i === 0 ? '#1d4ed8' : t.muted, lead: i === 0 ? I.grid : i === 1 ? 'menu' : 'calendar', isz: 14 })))),
        sp(k),
        k.row({}, ...[['AB', '#fde68a'], ['TO', '#bbf7d0'], ['LF', '#fecaca']].map(([w, c], i) => av(k, w, c, '#1f2937', 30, { marginLeft: i ? '-8px' : '0px', border: '2px solid #ffffff' })), k.name('More people', av(k, '+4', '#e5e7eb', '#374151', 30, { marginLeft: '-8px', border: '2px solid #ffffff' }))),
        k.is('button', k.name('Button/Share', bx(k, 'Share', { h: 34, border: `1px solid ${t.line}`, bg: '#ffffff', lead: I.share, isz: 14 }))),
        k.is('button', k.name('Button/Primary', bx(k, 'New issue', { h: 34, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'plus' }))))),
      k.row({ height: '56px', paddingInline: '24px', gap: '10px', alignSelf: 'stretch' },
        k.is('search', k.name('Filter cards', fld(k, { w: '240px', h: 34, r: 6, ph: 'Filter cards', lead: 'search', size: 13 }))),
        k.name('Avatar filter', k.row({ gap: '4px' }, av(k, 'AB', '#fde68a', '#92400e', 30), av(k, 'TO', '#bbf7d0', '#166534', 30))),
        k.is('maybe', k.name('Group by', bx(k, 'Group by: Status', { h: 34, size: 13, border: `1px solid ${t.line}`, bg: '#ffffff', trail: 'chevronDown' }))),
        k.name('Chip', bx(k, 'Only my issues', { h: 30, px: 10, r: 999, size: 12, bg: '#e9f2ff', fg: '#1d4ed8', lead: 'check', isz: 12 })), sp(k),
        k.text('6 days remaining', 13, { color: t.muted }),
        k.is('button', k.name('Button/Complete sprint', bx(k, 'Complete sprint', { h: 34, size: 13, bg: '#ebecf0', fg: t.text, weight: 600 })))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', paddingInline: '24px', gap: '12px' },
        column('To do', '4', [card('MIR-301', 'Keep the comment box on its pin when zooming', ['Frontend'], 'AB', 'Dec 12'), card('MIR-305', 'Field detector: skip disabled controls', ['Detector'], 'TO')]),
        column('In progress', '3', [card('MIR-288', 'Frames flash on narrow windows', ['Bug', 'Frontend'], 'LF', 'Overdue', true), card('MIR-296', 'Password eye toggles in preview', ['Detector'], 'AB', 'Dec 10')]),
        column('In review', '2', [card('MIR-279', 'Docs for prototypes and links', ['Docs'], 'TO')]),
        column('Done', '9', [card('MIR-270', 'Release 0.7.4', ['Release'], 'AB')])));
  });
}
