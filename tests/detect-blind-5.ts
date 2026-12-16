// Blind set 5: hard negatives. Screens full of things that are shaped like
// buttons and fields but aren't: filter pills, status badges drawn as solid
// buttons, pill tabs, segmented controls, toggles, pagination numbers, cards with
// a hover look, selected list rows, toast bodies, a results bar shaped like a
// search field, tooltips, stepper dots, avatar stacks and price tags. A few real
// buttons and fields sit among them. Written without reading the detector.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

const I = {
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z" /><circle cx="7.5" cy="7.5" r="1.5" />',
  sliders: '<path d="M4 21v-7" /><path d="M4 10V3" /><path d="M12 21v-9" /><path d="M12 8V3" /><path d="M20 21v-5" /><path d="M20 12V3" /><path d="M2 14h4" /><path d="M10 8h4" /><path d="M18 16h4" />',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />',
  list: '<path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  minus: '<path d="M5 12h14" />',
  chevronLeft: '<path d="m15 18-6-6 6-6" />',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />',
  italic: '<path d="M19 4h-9" /><path d="M14 20H5" /><path d="M15 4 9 20" />',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />',
  alert: '<circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />',
  sun: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="M2 12h2" /><path d="M20 12h2" />',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" />',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.7a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" />',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.8 9.8 0 0 1 6.7 2.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.8 9.8 0 0 1-6.7-2.7L3 16" /><path d="M8 16H3v5" />',
  scissors: '<circle cx="6" cy="6" r="3" /><path d="M8.1 8.1 12 12" /><path d="M20 4 8.1 15.9" /><circle cx="6" cy="18" r="3" /><path d="M14.8 14.8 20 20" />',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />',
  help: '<circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" />',
  at: '<circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />',
};

// A box with one line of words: buttons, tags, badges and chips are all drawn with it.
type P = { bg?: string, fg?: string, h?: number, px?: number, r?: number, size?: number, weight?: number, border?: string, shadow?: string, lead?: string, trail?: string, ic?: string, gap?: number, w?: string, style?: object, iconSize?: number, track?: string };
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
  words ? k.text(words, s, { color: fg, fontWeight: o.weight ?? 500, ...(o.track ? { letterSpacing: o.track } : {}) }) : '',
  o.trail ? k.icon(o.trail, is, o.ic ?? fg) : '');
}

// A one-line box with words: fields, and boxes that only look like them.
type FO = { h?: number, w?: string, r?: number, bg?: string, border?: string, value?: string, ph?: string, lead?: string, trail?: string, size?: number, color?: string, px?: number, under?: string, extra?: string[], style?: object, font?: string };
function fieldBox(k: K, o: FO) {
  const t = k.t;
  const s = o.size ?? 14;
  const f = o.font ? { fontFamily: o.font } : {};
  const words = o.value ? k.text(o.value, s, { color: o.color ?? t.text, ...f }) : o.ph ? k.text(o.ph, s, { color: t.faint, ...f }) : '';
  const look = o.under ? { borderBottom: o.under } : { borderRadius: `${o.r ?? 8}px`, border: o.border ?? `1px solid ${t.line}`, backgroundColor: o.bg ?? t.field };
  return k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: `${o.px ?? 12}px`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...look, ...(o.style ?? {}) },
    o.lead ? k.icon(o.lead, 16, t.muted) : '', words, k.box({ flexGrow: 1 }), ...(o.extra ?? []), o.trail ? k.icon(o.trail, 16, t.muted) : '');
}

const spacer = (k: K) => k.box({ flexGrow: 1 });
const rule = (k: K, color?: string) => k.box({ height: '1px', alignSelf: 'stretch', backgroundColor: color ?? k.t.line, flexShrink: 0 });
const iconBtn = (k: K, ic: string, o: { size?: number, box?: number, r?: number, bg?: string, border?: string, color?: string, shadow?: string, style?: object } = {}) =>
  k.row({ width: `${o.box ?? 32}px`, height: `${o.box ?? 32}px`, justifyContent: 'center', borderRadius: `${o.r ?? 8}px`, flexShrink: 0, ...(o.bg ? { backgroundColor: o.bg } : {}), ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.style ?? {}) },
    k.icon(ic, o.size ?? 16, o.color ?? k.t.muted));
function av(k: K, initials: string, bg = '#fde68a', fg = '#92400e', size = 32, extra: object = {}) {
  return k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0, ...extra }, k.text(initials, Math.round(size * 0.38), { color: fg, fontWeight: 600, lineHeight: `${Math.round(size * 0.5)}px` }));
}
const para = (k: K, words: string, size = 14, style: object = {}) => k.text(words, size, { whiteSpace: 'normal', color: k.t.muted, ...style });

export const blind = () => [
  shopFilters(), campaigns(), preferences(), toasts(), readOnly(), tooltips(), team(), productPrice(), projects(), notifications(), stepper(),
];

// 1. A shop listing: a row of filter pills (one filled), dropdown filters,
// removable chips, sale and "New" badges on photos, price tags, a "Sold out"
// pill over a photo and one card showing its hover state with a real button.
function shopFilters() {
  return frame('Shop — filter pills, sort and price tags', 1280, 860, themes.light, (k) => {
    const t = k.t;
    const filter = (words: string, sel = false) => k.name('Chip', pill(k, words, { h: 36, px: 16, size: 14, bg: sel ? '#111827' : '#ffffff', fg: sel ? '#ffffff' : t.text, border: sel ? undefined : `1px solid ${t.line}` }));
    const drop = (words: string) => k.is('maybe', k.name('Filter', pill(k, words, { h: 36, px: 14, r: 8, size: 14, border: `1px solid ${t.line}`, bg: '#ffffff', trail: 'chevronDown', ic: t.muted })));
    const removable = (words: string) => k.name('Chip/Removable', pill(k, words, { h: 28, px: 10, size: 13, bg: t.soft, trail: 'x', ic: t.muted, iconSize: 12 }));
    const card = (name: string, colours: string, price: string, was: string, badge: string, badgeBg: string, extra: { soldOut?: boolean, hover?: boolean } = {}) =>
      k.name('Card', k.col({ width: '284px', gap: '10px', padding: extra.hover ? '10px' : '0px', borderRadius: '14px', flexShrink: 0, ...(extra.hover ? { boxShadow: '0 12px 32px rgba(17,24,39,0.14)', backgroundColor: '#ffffff' } : {}) },
        k.box({ position: 'relative', height: '240px', alignSelf: 'stretch', borderRadius: '12px', backgroundColor: '#eef0f3', flexShrink: 0 },
          badge ? k.name('Badge', pill(k, badge, { bg: badgeBg, fg: '#ffffff', h: 24, r: 4, size: 12, weight: 700, style: { position: 'absolute', left: '12px', top: '12px' } })) : '',
          k.is('maybe', iconBtn(k, 'heart', { box: 36, r: 999, bg: '#ffffff', color: t.text, style: { position: 'absolute', right: '12px', top: '12px' } })),
          extra.soldOut ? k.name('Badge/Overlay', pill(k, 'Sold out', { bg: 'rgba(17,24,39,0.78)', fg: '#ffffff', h: 36, px: 18, size: 14, weight: 600, style: { position: 'absolute', left: '86px', top: '102px' } })) : ''),
        k.text(name, 15, { fontWeight: 600 }),
        k.text(colours, 13, { color: t.muted }),
        k.row({ gap: '8px' },
          k.name('Price', pill(k, price, { bg: '#fef3c7', fg: '#92400e', h: 26, r: 4, size: 14, weight: 700 })),
          was ? k.text(was, 13, { color: t.faint, textDecoration: 'line-through' }) : '',
          spacer(k), k.icon('star', 13, '#f59e0b'), k.text('4.8 (212)', 12, { color: t.muted })),
        extra.hover ? k.is('button', k.name('Button/Primary', k.primary('Add to cart', { h: 40, w: '100%', lead: I.bag }))) : ''));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '64px', paddingInline: '32px', gap: '28px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Northwind', 20, { fontWeight: 800, letterSpacing: '-0.02em' }),
        ...['Men', 'Women', 'Kids'].map((w) => k.text(w, 14, { fontWeight: 500 })), k.text('Sale', 14, { fontWeight: 600, color: '#dc2626' }),
        spacer(k),
        k.is('search', k.name('Search', fieldBox(k, { w: '320px', r: 999, lead: 'search', ph: 'Search products', bg: t.soft, border: '1px solid transparent' }))),
        k.is('maybe', k.box({ position: 'relative', display: 'flex', width: '36px', height: '36px', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, k.icon(I.bag, 20, t.text),
          k.name('Badge/Count', pill(k, '2', { bg: '#dc2626', fg: '#ffffff', h: 16, px: 4, size: 10, weight: 700, style: { position: 'absolute', right: '0px', top: '0px' } })))),
        av(k, 'PS', '#dbeafe', '#1e40af', 32)),
      k.col({ padding: '24px 32px', gap: '18px', alignSelf: 'stretch' },
        k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Running shoes', 28, { fontWeight: 700 }), k.text('248 results', 14, { color: t.muted })),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          filter('All', true), filter('Road'), filter('Trail'), filter('Track'), filter('Waterproof'),
          k.box({ width: '1px', height: '24px', backgroundColor: t.line, marginInline: '6px' }),
          drop('Size'), drop('Colour'), drop('Price'),
          spacer(k),
          k.is('maybe', k.name('Sort', pill(k, 'Sort: Popular', { h: 36, px: 14, r: 8, size: 14, border: `1px solid ${t.line}`, bg: '#ffffff', trail: 'chevronsUpDown', ic: t.muted }))),
          k.name('Segmented', k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: t.soft },
            k.row({ width: '30px', height: '30px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,.12)' }, k.icon(I.grid, 16, t.text)),
            k.row({ width: '30px', height: '30px', justifyContent: 'center', borderRadius: '6px' }, k.icon(I.list, 16, t.muted))))),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          removable('Brand: Nike'), removable('Under $150'), removable('Size 10'),
          k.is('maybe', k.text('Clear all', 13, { color: t.primary, fontWeight: 600 }))),
        k.row({ gap: '20px', alignItems: 'flex-start', alignSelf: 'stretch' },
          card('Pegasus 41', '3 colours', '$129', '$160', '−20%', '#dc2626'),
          card('Cloudmonster', '5 colours', '$170', '', 'New', '#111827', { hover: true }),
          card('Speedgoat 6', '2 colours', '$155', '', '', '', { soldOut: true }),
          card('Gel-Nimbus 26', '4 colours', '$119', '$165', 'Member price', '#2563eb')),
        k.row({ justifyContent: 'center', alignSelf: 'stretch', paddingTop: '8px' },
          k.is('button', k.name('Button/Secondary', k.outline('Load more', { h: 44, w: '200px' }))))));
  });
}

// 2. A campaigns table: status badges drawn as solid, button-sized pills,
// tabs with count badges, channel tags and pagination with a filled page number.
function campaigns() {
  return frame('Campaigns — status badges and pagination', 1200, 780, themes.light, (k) => {
    const t = k.t;
    const status = (words: string, bg: string, fg = '#ffffff', o: P = {}) => k.name('Status', pill(k, words, { bg, fg, h: 28, px: 12, r: 6, size: 13, weight: 600, ...o }));
    const channel = (words: string) => k.name('Tag', pill(k, words, { bg: t.soft, fg: t.muted, h: 22, r: 4, size: 12 }));
    const row = (name: string, id: string, st: string, ch: string[], budget: string, who: string, init: string) => k.row({ height: '60px', paddingInline: '20px', gap: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.col({ width: '300px', gap: '2px' }, k.text(name, 14, { fontWeight: 600 }), k.text(id, 12, { color: t.faint, fontFamily: MONO })),
      k.row({ width: '140px' }, st),
      k.row({ width: '160px', gap: '6px' }, ...ch.map(channel)),
      k.text(budget, 14, { width: '120px', fontVariantNumeric: 'tabular-nums' }),
      k.row({ gap: '8px', width: '200px' }, av(k, init, '#e0e7ff', '#3730a3', 26), k.text(who, 13)),
      spacer(k), k.is('maybe', iconBtn(k, 'more', { box: 28 })));
    const tab = (words: string, count: string, sel = false) => k.name('Tab', k.row({ height: '36px', paddingInline: '12px', gap: '8px', borderRadius: '8px', ...(sel ? { backgroundColor: t.soft } : {}) },
      k.text(words, 14, { fontWeight: sel ? 600 : 500, color: sel ? t.text : t.muted }),
      count ? k.name('Badge/Count', pill(k, count, { bg: sel ? '#111827' : '#e5e7eb', fg: sel ? '#ffffff' : t.muted, h: 20, px: 7, size: 11, weight: 600 })) : ''));
    const page = (n: string, sel = false) => k.name('Pagination/Item', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px', flexShrink: 0, ...(sel ? { backgroundColor: t.primary } : { border: `1px solid ${t.line}` }) },
      k.text(n, 13, { color: sel ? '#ffffff' : t.text, fontWeight: 600 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 32px', gap: '18px' },
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.col({ gap: '4px' }, k.text('Campaigns', 24, { fontWeight: 700 }), k.text('24 campaigns across 3 channels', 13, { color: t.muted })),
        spacer(k),
        k.is('button', k.name('Button/Secondary', k.outline('Export', { h: 36, lead: I.download }))),
        k.is('button', k.name('Button/Primary', k.primary('New campaign', { h: 36, lead: 'plus' })))),
      k.row({ gap: '4px', alignSelf: 'stretch' }, tab('All', '24', true), tab('Active', '8'), tab('Drafts', '5'), tab('Archived', '')),
      k.col({ borderRadius: '12px', border: `1px solid ${t.line}`, alignSelf: 'stretch', overflow: 'clip' },
        k.row({ height: '40px', paddingInline: '20px', gap: '16px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          ...[['Name', '300px'], ['Status', '140px'], ['Channel', '160px'], ['Budget', '120px'], ['Owner', '200px']].map(([w, width]) =>
            k.row({ width, gap: '4px' }, k.text(w, 12, { color: t.muted, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }), w === 'Budget' ? k.icon('chevronsUpDown', 12, t.faint) : ''))),
        row('Black Friday early access', 'CMP-2041', status('Active', '#16a34a'), ['Email', 'SMS'], '$12,400', 'Ana Martins', 'AM'),
        row('Winter re-engagement', 'CMP-2038', status('Paused', '#f59e0b', '#ffffff'), ['Email'], '$3,200', 'Leo Park', 'LP'),
        row('App onboarding drip', 'CMP-2031', status('Failed', '#dc2626', '#ffffff', { lead: I.alert, iconSize: 13 }), ['Push'], '$800', 'Sara Ito', 'SI'),
        row('Holiday gift guide', 'CMP-2029', status('Draft', '#ffffff', t.muted, { border: `1px solid ${t.line}` }), ['Email', 'Web'], '$5,000', 'Ana Martins', 'AM'),
        row('Loyalty points reminder', 'CMP-2022', status('Scheduled', '#2563eb', '#ffffff', { lead: I.clock, iconSize: 13 }), ['SMS'], '$1,150', 'Omar Haddad', 'OH'),
        row('Year in review', 'CMP-2019', status('Completed', '#dcfce7', '#166534'), ['Email'], '$9,870', 'Leo Park', 'LP')),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.text('Showing 1–6 of 24', 13, { color: t.muted }), spacer(k),
        k.is('maybe', k.name('Select', pill(k, '6 / page', { h: 32, px: 10, r: 6, size: 13, border: `1px solid ${t.line}`, trail: 'chevronDown', ic: t.muted }))),
        k.box({ width: '16px' }),
        k.is('maybe', k.name('Pagination/Prev', pill(k, 'Previous', { h: 32, px: 10, r: 6, size: 13, border: `1px solid ${t.line}`, lead: I.chevronLeft, ic: t.muted }))),
        page('1', true), page('2'), page('3'), k.text('…', 13, { color: t.muted }), page('4'),
        k.is('maybe', k.name('Pagination/Next', pill(k, 'Next', { h: 32, px: 10, r: 6, size: 13, border: `1px solid ${t.line}`, trail: 'chevronRight', ic: t.muted })))));
  });
}

// 3. Preferences: underline tabs, pill tabs whose selected tab is filled like a
// primary button, segmented controls (one with a primary-filled segment),
// toggles (one with ON written in it), radio cards and two real buttons.
function preferences() {
  return frame('Preferences — segmented, pill tabs and toggles', 1000, 760, themes.light, (k) => {
    const t = k.t;
    const side = (ic: string, words: string, sel = false) => k.name('Nav item', k.row({ height: '36px', paddingInline: '10px', gap: '10px', borderRadius: '8px', alignSelf: 'stretch', ...(sel ? { backgroundColor: '#eef2ff' } : {}) },
      k.icon(ic, 16, sel ? '#3730a3' : t.muted), k.text(words, 14, { color: sel ? '#3730a3' : t.text, fontWeight: sel ? 600 : 500 })));
    const pillTab = (words: string, sel = false) => k.name('Tab', pill(k, words, { h: 36, px: 16, size: 14, weight: 600, bg: sel ? t.primary : undefined, fg: sel ? '#ffffff' : t.muted }));
    const seg = (items: [string, string][], selected: number, fill = false) => k.name('Segmented', k.row({ padding: '4px', gap: '4px', borderRadius: '10px', backgroundColor: t.soft },
      ...items.map(([ic, w], i) => k.name('Segment', k.row({ height: '32px', paddingInline: '14px', gap: '6px', justifyContent: 'center', borderRadius: '7px',
        ...(i === selected ? (fill ? { backgroundColor: t.primary } : { backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }) : {}) },
      ic ? k.icon(ic, 15, i === selected ? (fill ? '#ffffff' : t.text) : t.muted) : '',
      k.text(w, 13, { fontWeight: 600, color: i === selected ? (fill ? '#ffffff' : t.text) : t.muted }))))));
    const setting = (title: string, sub: string, control: string) => k.row({ gap: '16px', paddingBlock: '14px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.col({ gap: '2px', flexGrow: 1 }, k.text(title, 14, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted })), control);
    const onToggle = k.name('Toggle', k.row({ width: '52px', height: '26px', padding: '3px', gap: '6px', borderRadius: '999px', backgroundColor: '#16a34a', justifyContent: 'flex-end', flexShrink: 0 },
      k.text('ON', 10, { color: '#ffffff', fontWeight: 700, lineHeight: '12px' }), k.box({ width: '20px', height: '20px', borderRadius: '999px', backgroundColor: '#ffffff' })));
    const lang = (words: string, sub: string, sel = false) => k.name('Radio card', k.row({ width: '200px', height: '64px', paddingInline: '14px', gap: '12px', borderRadius: '10px', border: sel ? `2px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: sel ? '#eff6ff' : '#ffffff', flexShrink: 0 },
      k.box({ width: '16px', height: '16px', borderRadius: '999px', border: sel ? `5px solid ${t.primary}` : `1px solid ${t.faint}`, flexShrink: 0 }),
      k.col({ gap: '2px' }, k.text(words, 14, { fontWeight: 600 }), k.text(sub, 12, { color: t.muted }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '220px', padding: '20px 12px', gap: '2px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        k.text('Settings', 12, { color: t.faint, fontWeight: 600, paddingInline: '10px', paddingBottom: '8px', textTransform: 'uppercase' }),
        side('user', 'Account'), side('settings', 'Preferences', true), side('bell', 'Notifications'), side('lock', 'Security'), side(I.monitor, 'Devices')),
      k.col({ flexGrow: 1, padding: '28px 36px', gap: '18px' },
        k.text('Preferences', 22, { fontWeight: 700 }),
        k.tabs(['General', 'Editor', 'Accessibility'], 0),
        k.row({ gap: '6px' }, pillTab('Everyone', true), pillTab('Only me'), pillTab('Team')),
        setting('Theme', 'Pick how the app looks on this device', seg([[I.sun, 'Light'], [I.moon, 'Dark'], [I.monitor, 'System']], 2)),
        setting('Density', 'Space between rows in lists', seg([['', 'Compact'], ['', 'Default'], ['', 'Roomy']], 1, true)),
        setting('Weekly digest', 'A summary of your projects every Monday', onToggle),
        setting('Desktop notifications', 'Show alerts when the app is in the background', k.name('Toggle', k.toggle(false))),
        setting('Sound effects', 'Play a sound when a task is done', k.name('Toggle', k.toggle(true))),
        k.text('Language', 14, { fontWeight: 600 }),
        k.row({ gap: '10px' }, lang('English', 'United Kingdom', true), lang('Deutsch', 'Deutschland'), lang('Español', 'México')),
        spacer(k),
        k.row({ gap: '10px', alignSelf: 'stretch', justifyContent: 'flex-end' },
          k.is('button', k.name('Button/Ghost', k.ghost('Reset to defaults', { h: 38 }))),
          k.is('button', k.name('Button/Primary', k.primary('Save preferences', { h: 38 }))))));
  });
}

// 4. Toasts: a dark pill toast that looks like a button, toast cards whose body
// must stay as drawn while their actions are real, a Material snackbar, an
// inline success banner and a "Saving…" status chip.
function toasts() {
  return frame('Toasts — bodies, actions and status chips', 1040, 720, themes.light, (k) => {
    const t = k.t;
    const doc = (name: string, when: string) => k.row({ height: '52px', gap: '12px', paddingInline: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.icon(I.file, 18, t.muted), k.text(name, 14, { fontWeight: 500 }), spacer(k), k.text(when, 13, { color: t.muted }));
    const toastCard = (ic: string, hue: string, title: string, body: string, action: string, bg = '#ffffff') => k.name('Toast', k.row({ width: '380px', padding: '14px 14px 14px 16px', gap: '12px', alignItems: 'flex-start', borderRadius: '12px', backgroundColor: bg, border: `1px solid ${t.line}`, boxShadow: '0 10px 30px rgba(17,24,39,0.12)' },
      k.icon(ic, 18, hue, { marginTop: '1px' }),
      k.col({ gap: '4px', flexGrow: 1, flexShrink: 1 }, k.text(title, 14, { fontWeight: 600 }), para(k, body, 13)),
      action, k.is('maybe', iconBtn(k, 'x', { box: 24, size: 14 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '60px', paddingInline: '24px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Q4 board pack', 16, { fontWeight: 600 }),
        k.name('Status', pill(k, 'Saving…', { bg: t.soft, fg: t.muted, h: 24, lead: I.refresh, iconSize: 12 })),
        spacer(k),
        k.name('Status', pill(k, 'All changes saved', { fg: '#166534', h: 24, lead: 'check', iconSize: 12 })),
        k.is('button', k.name('Button/Primary', k.primary('Share', { h: 34 })))),
      k.name('Banner', k.row({ margin: '16px 24px 0', height: '44px', paddingInline: '14px', gap: '10px', borderRadius: '8px', backgroundColor: '#dcfce7', alignSelf: 'stretch' },
        k.icon('check', 16, '#166534'), k.text('Your changes were published to 4 people.', 13, { color: '#166534', fontWeight: 500 }), spacer(k),
        k.is('maybe', k.text('Dismiss', 13, { color: '#166534', fontWeight: 600, textDecoration: 'underline' })))),
      k.col({ margin: '16px 24px', borderRadius: '10px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        doc('Revenue bridge.xlsx', '2 min ago'), doc('Headcount plan.pdf', 'Yesterday'), doc('Board memo.docx', 'Mon')),
      // Floating feedback.
      k.name('Toast/Pill', pill(k, 'Link copied', { bg: '#111827', fg: '#ffffff', h: 40, px: 18, size: 14, weight: 500, lead: 'check', ic: '#4ade80', iconSize: 16, shadow: '0 8px 24px rgba(0,0,0,0.25)', style: { position: 'absolute', left: '456px', top: '76px' } })),
      k.col({ position: 'absolute', left: '24px', bottom: '24px', gap: '10px' },
        toastCard('trash', '#6b7280', 'File deleted', 'report-q4.pdf was moved to the trash.',
          k.is('button', k.name('Button/Small', pill(k, 'Undo', { h: 28, px: 12, r: 6, size: 13, weight: 600, border: `1px solid ${t.line}` })))),
        toastCard(I.alert, '#dc2626', 'Upload failed', 'Headcount plan.pdf is larger than 25 MB.',
          k.is('maybe', k.text('Retry', 13, { color: '#dc2626', fontWeight: 600 })), '#fef2f2')),
      k.name('Snackbar', k.row({ position: 'absolute', right: '24px', bottom: '24px', width: '340px', height: '48px', paddingInline: '16px', gap: '12px', borderRadius: '4px', backgroundColor: '#322f35', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' },
        k.text('Conversation archived', 14, { color: '#f5eff7' }), spacer(k),
        k.is('maybe', k.text('UNDO', 14, { color: '#d0bcff', fontWeight: 600, letterSpacing: '0.06em' })))));
  });
}

// 5. Boxes shaped like fields that only show things: a results bar with a
// search icon and the query in it, a delivery address box, a code snippet,
// a read-only address card. One real search field and one real promo field.
function readOnly() {
  return frame('Search results — boxes shaped like fields', 1100, 760, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 32px', gap: '18px' },
      k.row({ gap: '16px', alignSelf: 'stretch' },
        k.text('Northwind', 20, { fontWeight: 800 }),
        k.is('search', k.name('Search', fieldBox(k, { w: '480px', h: 44, r: 10, lead: 'search', value: 'running shoes', extra: [k.is('maybe', iconBtn(k, 'x', { box: 24, size: 14, r: 999, bg: t.soft }))] }))),
        spacer(k), k.is('maybe', iconBtn(k, I.bag, { box: 40, color: t.text, size: 20 }))),
      k.row({ gap: '6px' }, ...['Home', '/', 'Sport', '/', 'Running'].map((w, i) => k.text(w, 13, { color: i === 4 ? t.text : t.muted }))),
      k.name('Results summary', k.row({ height: '44px', paddingInline: '14px', gap: '10px', borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'stretch' },
        k.icon('search', 16, t.muted), k.text('Results for “running shoes” in Sport', 14, { color: t.text }), spacer(k), k.text('248 items', 13, { color: t.muted }))),
      k.row({ gap: '20px', alignItems: 'flex-start', alignSelf: 'stretch' },
        k.col({ gap: '14px', flexGrow: 1, flexBasis: '0px' },
          k.text('Delivery', 16, { fontWeight: 700 }),
          k.name('Location', k.row({ height: '44px', paddingInline: '12px', gap: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.icon(I.pin, 16, t.muted), k.text('Delivering to 221B Baker Street, London NW1', 14), spacer(k),
            k.is('maybe', k.text('Change', 13, { color: t.primary, fontWeight: 600 })))),
          k.name('Card', k.col({ padding: '14px 16px', gap: '4px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#fafafa', alignSelf: 'stretch' },
            k.text('Ana Martins', 14, { fontWeight: 600 }), k.text('221B Baker Street', 14, { color: t.muted }), k.text('London NW1 6XE', 14, { color: t.muted }), k.text('+44 20 7946 0958', 14, { color: t.muted }))),
          k.row({ gap: '10px', alignSelf: 'stretch' }, k.icon(I.truck, 16, t.muted), k.text('Arrives Thu 10 Dec · Free', 13, { color: t.muted }))),
        k.col({ gap: '14px', flexGrow: 1, flexBasis: '0px' },
          k.text('Developers', 16, { fontWeight: 700 }),
          k.name('Code', k.row({ height: '44px', paddingInline: '14px', gap: '10px', borderRadius: '8px', backgroundColor: '#0f172a', alignSelf: 'stretch' },
            k.text('$', 13, { color: '#64748b', fontFamily: MONO }), k.text('npm install @northwind/sdk', 13, { color: '#e2e8f0', fontFamily: MONO }), spacer(k),
            k.is('maybe', iconBtn(k, 'copy', { box: 28, size: 14, color: '#94a3b8' })))),
          k.name('Quote', k.col({ paddingLeft: '14px', borderLeft: `3px solid ${t.line}`, alignSelf: 'stretch' },
            para(k, '“Lightest shoe I’ve run a marathon in. Sizing runs half a size small.”', 14, { fontStyle: 'italic' }))),
          k.text('Have a code?', 14, { fontWeight: 600 }),
          k.row({ gap: '8px', alignSelf: 'stretch' },
            k.is('field', k.name('Input', fieldBox(k, { ph: 'Promo code', style: { flexGrow: 1 } }))),
            k.is('button', k.name('Button/Secondary', k.outline('Apply', { h: 40 })))))));
  });
}

// 6. Tooltips and a coachmark: a formatting toolbar with one tooltip, an info
// tooltip, a red validation bubble beside a field, and a coachmark with dots.
function tooltips() {
  return frame('Editor — tooltips, coachmark and dots', 1100, 720, themes.light, (k) => {
    const t = k.t;
    const tool = (ic: string, sel = false) => k.is('maybe', iconBtn(k, ic, { box: 32, r: 6, color: sel ? t.text : t.muted, ...(sel ? { bg: '#e5e7eb' } : {}) }));
    const tip = (words: string, style: object) => k.name('Tooltip', k.col({ position: 'absolute', alignItems: 'center', ...style },
      k.box({ width: '8px', height: '8px', backgroundColor: '#111827', transform: 'rotate(45deg)', marginBottom: '-4px' }),
      k.row({ height: '28px', paddingInline: '10px', gap: '8px', borderRadius: '6px', backgroundColor: '#111827' }, k.text(words, 12, { color: '#ffffff' }),
        k.text('⌘K', 11, { color: '#9ca3af', fontFamily: MONO }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '56px', paddingInline: '20px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Untitled brief', 15, { fontWeight: 600 }), spacer(k),
        k.name('Toolbar', k.row({ padding: '3px', gap: '2px', borderRadius: '8px', border: `1px solid ${t.line}` }, tool(I.bold, true), tool(I.italic), tool(I.link), tool(I.chat))),
        spacer(k),
        k.is('button', k.name('Button/Primary', k.primary('Publish', { h: 34 })))),
      tip('Insert link', { left: '541px', top: '50px' }),
      k.col({ padding: '40px 120px', gap: '18px', alignSelf: 'stretch' },
        k.text('Spring launch brief', 30, { fontWeight: 700 }),
        k.col({ gap: '6px', alignSelf: 'stretch', position: 'relative' },
          k.row({ gap: '6px' }, k.label('Project name'), k.is('maybe', k.icon(I.help, 14, t.faint))),
          k.is('field', k.name('Input', fieldBox(k, { ph: 'e.g. Spring launch', border: '1px solid #dc2626', w: '420px' }))),
          k.name('Tooltip/Error', k.row({ position: 'absolute', left: '432px', top: '29px', height: '30px', paddingInline: '10px', gap: '6px', borderRadius: '6px', backgroundColor: '#dc2626' },
            k.icon(I.alert, 13, '#ffffff'), k.text('Required', 12, { color: '#ffffff', fontWeight: 600 })))),
        para(k, 'Goals, audience and the message we want people to remember. Keep it to one page so the team can read it before Monday’s kickoff.', 15),
        k.row({ gap: '8px', position: 'relative' }, k.text('Budget owner', 14, { fontWeight: 600 }), k.icon('info', 14, t.faint),
          k.name('Tooltip', k.box({ position: 'absolute', left: '130px', top: '-6px', width: '220px', padding: '8px 10px', borderRadius: '6px', backgroundColor: '#111827' },
            k.text('The person who signs off spend over $5,000.', 12, { color: '#ffffff', whiteSpace: 'normal' }))))),
      k.name('Coachmark', k.col({ position: 'absolute', right: '40px', top: '70px', width: '300px', padding: '16px', gap: '10px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 16px 40px rgba(17,24,39,0.16)' },
        k.name('Badge', pill(k, 'New', { bg: '#ede9fe', fg: '#6d28d9', h: 20, size: 11, weight: 700, style: { alignSelf: 'flex-start' } })),
        k.text('Comment on any line', 15, { fontWeight: 600 }),
        para(k, 'Select text and press C to start a thread. Everyone on the brief gets a note.', 13),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingTop: '4px' },
          k.name('Dots', k.row({ gap: '4px' }, k.box({ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: t.line }), k.box({ width: '18px', height: '6px', borderRadius: '999px', backgroundColor: t.primary }), k.box({ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: t.line }))),
          k.text('2 of 3', 12, { color: t.muted }), spacer(k),
          k.is('button', k.name('Button/Ghost', k.ghost('Back', { h: 30, size: 13 }))),
          k.is('button', k.name('Button/Primary', k.primary('Next', { h: 30, size: 13 })))))));
  });
}

// 7. A team screen: an avatar stack with a "+12" circle, role tags in three
// styles, mention and hashtag chips, a "Pending" badge, presence dots.
function team() {
  return frame('Team — avatar stacks, roles and mentions', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const stackAv = (i: string, bg: string, fg: string) => av(k, i, bg, fg, 36, { border: '2px solid #ffffff', marginLeft: '-10px' });
    const role = (words: string, kind: 'solid' | 'soft' | 'outline') => k.name('Tag', pill(k, words, kind === 'solid' ? { bg: '#7c3aed', fg: '#ffffff', h: 22, size: 11, weight: 600 }
      : kind === 'soft' ? { bg: '#e0f2fe', fg: '#0369a1', h: 22, size: 11, weight: 600 } : { border: `1px solid ${t.faint}`, fg: t.muted, h: 22, size: 11 }));
    const member = (i: string, bg: string, fg: string, name: string, mail: string, r: string, online: boolean) => k.row({ gap: '12px', height: '60px', paddingInline: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', backgroundColor: '#ffffff' },
      k.box({ position: 'relative', width: '40px', height: '40px', flexShrink: 0 }, av(k, i, bg, fg, 40),
        k.box({ position: 'absolute', right: '0px', bottom: '0px', width: '12px', height: '12px', borderRadius: '999px', border: '2px solid #ffffff', backgroundColor: online ? '#22c55e' : '#d1d5db' })),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(name, 15, { fontWeight: 600 }), k.text(mail, 12, { color: t.muted })), r,
      k.is('maybe', iconBtn(k, 'more', { box: 28 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch' }, k.text('9:41', 15, { fontWeight: 600 })),
      k.row({ paddingInline: '16px', gap: '8px', alignSelf: 'stretch' }, k.icon(I.chevronLeft, 22, t.primary), k.text('Teams', 17, { color: t.primary })),
      k.col({ padding: '12px 16px 16px', gap: '12px', alignSelf: 'stretch' },
        k.text('Design team', 30, { fontWeight: 700 }),
        k.row({ gap: '12px', alignSelf: 'stretch' },
          k.name('Avatar stack', k.row({ paddingLeft: '10px' }, stackAv('AM', '#fde68a', '#92400e'), stackAv('LP', '#bfdbfe', '#1e40af'), stackAv('SI', '#fbcfe8', '#9d174d'), stackAv('OH', '#bbf7d0', '#166534'),
            k.row({ width: '36px', height: '36px', marginLeft: '-10px', justifyContent: 'center', borderRadius: '999px', border: '2px solid #ffffff', backgroundColor: '#e5e7eb', flexShrink: 0 }, k.text('+12', 12, { color: t.muted, fontWeight: 600 })))),
          k.text('16 members', 13, { color: t.muted }), spacer(k),
          k.is('button', k.name('Button/Primary/Small', k.primary('Invite', { h: 32, radius: 999, lead: 'plus', size: 13 }))))),
      k.text('MEMBERS', 12, { color: t.muted, paddingInline: '16px', paddingBottom: '6px' }),
      member('AM', '#fde68a', '#92400e', 'Ana Martins', 'ana@northwind.co', role('Admin', 'solid'), true),
      member('LP', '#bfdbfe', '#1e40af', 'Leo Park', 'leo@northwind.co', role('Editor', 'soft'), true),
      member('SI', '#fbcfe8', '#9d174d', 'Sara Ito', 'sara@northwind.co', role('Viewer', 'outline'), false),
      k.text('PENDING', 12, { color: t.muted, padding: '16px 16px 6px' }),
      k.row({ gap: '10px', padding: '12px 16px', alignSelf: 'stretch', backgroundColor: '#ffffff' },
        k.col({ gap: '4px', flexGrow: 1 }, k.text('noah@studio.io', 15, { fontWeight: 500 }), k.row({ gap: '6px' }, k.name('Badge', pill(k, 'Pending', { bg: '#fef3c7', fg: '#92400e', h: 20, size: 11, lead: I.clock, iconSize: 11 })), k.text('Sent 2 days ago', 12, { color: t.muted }))),
        k.is('button', k.name('Button/Secondary/Small', pill(k, 'Resend', { h: 30, px: 12, r: 8, size: 13, weight: 600, border: `1px solid ${t.line}`, bg: '#ffffff' }))),
        k.is('maybe', k.text('Revoke', 13, { color: '#dc2626', fontWeight: 600 }))),
      k.col({ margin: '16px', padding: '12px 14px', gap: '8px', borderRadius: '12px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
        k.row({ gap: '8px' }, av(k, 'LP', '#bfdbfe', '#1e40af', 24), k.text('Leo Park', 13, { fontWeight: 600 }), k.text('· 2h', 12, { color: t.muted })),
        k.row({ gap: '4px', flexWrap: 'wrap' }, k.name('Mention', pill(k, '@Ana Martins', { bg: '#dbeafe', fg: '#1d4ed8', h: 22, r: 4, px: 4, size: 13 })), k.text('can you check the new icons for', 13),
          k.name('Hashtag', pill(k, '#launch', { bg: '#f3e8ff', fg: '#7e22ce', h: 22, r: 4, px: 4, size: 13 })))),
      spacer(k),
      k.row({ padding: '0 16px 34px', alignSelf: 'stretch' },
        k.is('button', k.name('Button/Destructive', pill(k, 'Leave team', { h: 48, r: 12, size: 16, weight: 600, fg: '#dc2626', bg: '#ffffff', w: '100%' })))));
  });
}

// 8. A product page: a sale badge, a "Save $38" tag, a notched price tag,
// a ribbon on the photo, colour swatches, size boxes (one filled black), a
// quantity stepper, a dashed coupon, and the real buttons.
function productPrice() {
  return frame('Product — price tags, sizes and quantity', 1100, 760, themes.light, (k) => {
    const t = k.t;
    const size = (s: string, sel = false, off = false) => k.name('Size', k.row({ width: '52px', height: '44px', justifyContent: 'center', borderRadius: '8px', flexShrink: 0, ...(sel ? { backgroundColor: '#111827' } : { border: `1px solid ${t.line}` }) },
      k.text(s, 14, { fontWeight: 600, color: sel ? '#ffffff' : off ? t.faint : t.text, ...(off ? { textDecoration: 'line-through' } : {}) })));
    const swatch = (c: string, sel = false) => k.name('Swatch', k.box({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: c, flexShrink: 0, boxShadow: sel ? `0 0 0 2px #ffffff, 0 0 0 4px #111827` : 'inset 0 0 0 1px rgba(0,0,0,0.1)' }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '40px', alignItems: 'flex-start' },
      k.box({ position: 'relative', width: '500px', height: '600px', borderRadius: '16px', backgroundColor: '#f1f1ef', flexShrink: 0, overflow: 'clip' },
        k.name('Ribbon', k.row({ position: 'absolute', left: '-44px', top: '28px', width: '180px', height: '30px', justifyContent: 'center', backgroundColor: '#f59e0b', transform: 'rotate(-45deg)' },
          k.text('BEST SELLER', 11, { color: '#111827', fontWeight: 800, letterSpacing: '0.08em' }))),
        k.name('Price tag', k.row({ position: 'absolute', right: '20px', bottom: '20px', height: '36px', paddingLeft: '22px', paddingRight: '14px', gap: '6px', backgroundColor: '#111827', clipPath: 'polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%)' },
          k.box({ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: '#ffffff' }), k.text('$89', 15, { color: '#ffffff', fontWeight: 700 })))),
      k.col({ gap: '16px', flexGrow: 1 },
        k.text('NORTHWIND RUN', 12, { color: t.muted, fontWeight: 700, letterSpacing: '0.12em' }),
        k.text('Tempo Knit Tee', 32, { fontWeight: 700 }),
        k.row({ gap: '10px' },
          k.text('$89.00', 26, { fontWeight: 700 }), k.text('$127.00', 16, { color: t.faint, textDecoration: 'line-through' }),
          k.name('Badge/Sale', pill(k, '−30%', { bg: '#dc2626', fg: '#ffffff', h: 28, px: 10, r: 6, size: 14, weight: 700 })),
          k.name('Tag', pill(k, 'Save $38', { bg: '#dcfce7', fg: '#166534', h: 24, size: 12, weight: 600 }))),
        k.row({ gap: '6px' }, ...[1, 2, 3, 4].map(() => k.icon('star', 14, '#f59e0b')), k.text('4.6 · 1,204 reviews', 13, { color: t.muted })),
        k.text('Colour — Ocean', 14, { fontWeight: 600 }),
        k.row({ gap: '12px', paddingLeft: '4px' }, swatch('#1e3a8a', true), swatch('#e5e7eb'), swatch('#111827'), swatch('#be123c')),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Size', 14, { fontWeight: 600 }), spacer(k), k.is('maybe', k.text('Size guide', 13, { color: t.muted, textDecoration: 'underline' }))),
        k.row({ gap: '8px' }, size('XS'), size('S'), size('M', true), size('L'), size('XL'), size('XXL', false, true)),
        k.row({ gap: '12px', alignSelf: 'stretch' },
          k.name('Stepper', k.row({ height: '52px', borderRadius: '10px', border: `1px solid ${t.line}`, flexShrink: 0 },
            k.is('maybe', iconBtn(k, I.minus, { box: 44, color: t.text })), k.text('1', 16, { width: '28px', textAlign: 'center', fontWeight: 600 }), k.is('maybe', iconBtn(k, 'plus', { box: 44, color: t.text })))),
          k.is('button', k.name('Button/Primary/Large', k.row({ height: '52px', flexGrow: 1, gap: '8px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#111827' }, k.icon(I.bag, 18, '#ffffff'), k.text('Add to bag', 16, { color: '#ffffff', fontWeight: 600 })))),
          k.is('button', k.name('Icon button', iconBtn(k, 'heart', { box: 52, r: 10, border: `1px solid ${t.line}`, color: t.text, size: 20 })))),
        k.is('button', k.name('Button/Pay', k.row({ height: '48px', alignSelf: 'stretch', gap: '6px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#5a31f4' }, k.text('Buy with', 15, { color: '#ffffff' }), k.text('shop', 18, { color: '#ffffff', fontWeight: 800 })))),
        k.name('Coupon', k.row({ height: '48px', paddingInline: '14px', gap: '10px', borderRadius: '10px', border: '1.5px dashed #a8a29e', backgroundColor: '#fafaf9', alignSelf: 'stretch' },
          k.icon(I.scissors, 16, t.muted), k.text('Extra 10% off with', 13, { color: t.muted }), k.text('RUN10', 14, { fontFamily: MONO, fontWeight: 700 }), spacer(k),
          k.is('maybe', k.text('Copy code', 13, { color: t.primary, fontWeight: 600 })))),
        k.row({ gap: '8px' }, k.icon(I.truck, 16, t.muted), k.text('Free delivery over $50', 13, { color: t.muted }), k.name('Tag', pill(k, 'Free returns', { border: `1px solid ${t.line}`, fg: t.muted, h: 22, size: 11 })))));
  });
}

// 9. Projects: cards (one drawn in its hover state with a primary border), a
// dashed "New project" card, and a file list whose selected row is filled with
// the primary colour like a big button.
function projects() {
  return frame('Projects — hover card and selected rows', 1200, 780, themes.light, (k) => {
    const t = k.t;
    const card = (name: string, desc: string, tags: [string, string, string][], hover = false) => k.name('Card', k.col({ width: '268px', height: '176px', padding: '16px', gap: '10px', borderRadius: '12px', backgroundColor: '#ffffff', flexShrink: 0,
      border: hover ? `2px solid ${t.primary}` : `1px solid ${t.line}`, boxShadow: hover ? '0 12px 28px rgba(37,99,235,0.18)' : '0 1px 2px rgba(0,0,0,0.04)', transform: hover ? 'translateY(-2px)' : 'none' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#eef2ff', flexShrink: 0 }, k.icon(I.folder, 16, '#4f46e5')),
        k.text(name, 15, { fontWeight: 600 }), spacer(k), hover ? k.is('maybe', iconBtn(k, 'more', { box: 24 })) : ''),
      para(k, desc, 13),
      spacer(k),
      k.row({ gap: '6px', alignSelf: 'stretch' }, ...tags.map(([w, fg, bg]) => k.name('Tag', pill(k, w, { bg, fg, h: 22, r: 6, size: 11, weight: 600 }))), spacer(k),
        k.row({}, av(k, 'AM', '#fde68a', '#92400e', 22, { border: '2px solid #fff' }), av(k, 'LP', '#bfdbfe', '#1e40af', 22, { border: '2px solid #fff', marginLeft: '-6px' })))));
    const file = (ic: string, name: string, meta: string, state: '' | 'hover' | 'sel' = '') => k.name('Row', k.row({ height: '40px', paddingInline: '12px', gap: '10px', borderRadius: '8px', alignSelf: 'stretch',
      ...(state === 'sel' ? { backgroundColor: t.primary } : state === 'hover' ? { backgroundColor: t.soft } : {}) },
      k.icon(ic, 16, state === 'sel' ? '#ffffff' : t.muted), k.text(name, 14, { color: state === 'sel' ? '#ffffff' : t.text, fontWeight: 500 }), spacer(k),
      k.text(meta, 12, { color: state === 'sel' ? 'rgba(255,255,255,0.8)' : t.faint })));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ flexGrow: 1, padding: '28px 32px', gap: '20px' },
        k.row({ gap: '10px', alignSelf: 'stretch' },
          k.text('Projects', 24, { fontWeight: 700 }), spacer(k),
          k.is('search', k.name('Search', fieldBox(k, { w: '240px', h: 36, lead: 'search', ph: 'Find a project' }))),
          k.is('button', k.name('Button/Secondary', k.outline('Filter', { h: 36, lead: 'filter' }))),
          k.is('button', k.name('Button/Primary', k.primary('Create project', { h: 36, lead: 'plus' })))),
        k.row({ gap: '16px', flexWrap: 'wrap', alignSelf: 'stretch' },
          card('Website refresh', 'New marketing site and docs, shipping in two phases.', [['Design', '#9d174d', '#fce7f3'], ['Q1', '#374151', '#f3f4f6']]),
          card('Mobile app v3', 'Offline mode, new onboarding and a widget.', [['iOS', '#1e40af', '#dbeafe'], ['Android', '#166534', '#dcfce7']], true),
          card('Billing migration', 'Move every plan to usage-based pricing.', [['Risk', '#991b1b', '#fee2e2']]),
          card('Brand guidelines', 'Logo, colour and voice for partners.', [['Brand', '#6d28d9', '#ede9fe']]),
          card('Support macros', 'Rewrite the top 40 replies in plain English.', [['Ops', '#92400e', '#fef3c7']]),
          k.is('maybe', k.name('Card/New', k.col({ width: '268px', height: '176px', gap: '8px', justifyContent: 'center', alignItems: 'center', borderRadius: '12px', border: `1.5px dashed ${t.faint}`, flexShrink: 0 },
            k.icon('plus', 20, t.muted), k.text('New project', 14, { color: t.muted, fontWeight: 600 })))))),
      k.col({ width: '300px', padding: '24px 16px', gap: '4px', borderLeft: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        k.text('Recent files', 13, { color: t.muted, fontWeight: 600, paddingInline: '12px', paddingBottom: '8px' }),
        file(I.file, 'Sitemap.fig', '2m'), file(I.file, 'Onboarding flow.fig', '1h', 'sel'), file(I.file, 'Pricing copy.doc', '3h', 'hover'),
        file(I.folder, 'Exports', 'Mon'), file(I.file, 'Roadmap.pdf', 'Nov 28')));
  });
}

// 10. Notifications, dark: count badges, a "99+" badge, NEW tags, unread dots,
// a segmented filter with counts, and an invite with two real buttons.
function notifications() {
  const dark: Theme = { ...themes.dark };
  return frame('Notifications — counts, dots and invite', 390, 844, dark, (k) => {
    const t = k.t;
    const item = (i: string, bg: string, fg: string, who: string, what: string, when: string, unread: boolean, extra = '') => k.row({ gap: '12px', padding: '14px 16px', alignItems: 'flex-start', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}`, ...(unread ? { backgroundColor: 'rgba(20,71,230,0.08)' } : {}) },
      av(k, i, bg, fg, 40),
      k.col({ gap: '6px', flexGrow: 1, flexShrink: 1 },
        k.row({ gap: '4px', flexWrap: 'wrap' }, k.text(who, 14, { fontWeight: 600 }), k.text(what, 14, { color: t.muted, whiteSpace: 'normal' })),
        k.row({ gap: '8px' }, k.text(when, 12, { color: t.faint }), extra)),
      unread ? k.dot('#3b82f6') : '');
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch' }, k.text('9:41', 15, { fontWeight: 600 })),
      k.row({ padding: '8px 16px', gap: '10px', alignSelf: 'stretch' },
        k.text('Notifications', 24, { fontWeight: 700 }),
        k.name('Badge/Count', pill(k, '99+', { bg: '#ef4444', fg: '#ffffff', h: 20, px: 6, size: 11, weight: 700 })),
        spacer(k),
        k.is('maybe', k.text('Mark all read', 13, { color: '#7aa2ff', fontWeight: 600 })),
        k.is('maybe', iconBtn(k, 'settings', { box: 32, color: t.muted, size: 18 }))),
      k.row({ paddingInline: '16px', paddingBottom: '12px', alignSelf: 'stretch' },
        k.name('Segmented', k.row({ padding: '3px', gap: '2px', borderRadius: '10px', backgroundColor: t.soft, flexGrow: 1 },
          ...[['All', '', true], ['Mentions', '4', false], ['Follows', '12', false]].map(([w, c, sel]) => k.row({ flexGrow: 1, height: '32px', gap: '6px', justifyContent: 'center', borderRadius: '8px', ...(sel ? { backgroundColor: '#2a2d33' } : {}) },
            k.text(w as string, 13, { fontWeight: 600, color: sel ? t.text : t.muted }), c ? pill(k, c as string, { bg: '#3a3d44', fg: t.text, h: 18, px: 6, size: 10, weight: 700 }) : ''))))),
      item('NK', '#4c1d95', '#ddd6fe', 'Nadia Khan', 'invited you to Acme Design', '2m', true,
        k.row({ gap: '8px' },
          k.is('button', k.name('Button/Primary/Small', pill(k, 'Accept', { bg: t.primary, fg: '#ffffff', h: 30, px: 14, r: 8, size: 13, weight: 600 }))),
          k.is('button', k.name('Button/Secondary/Small', pill(k, 'Decline', { border: `1px solid ${t.line}`, fg: t.text, h: 30, px: 14, r: 8, size: 13, weight: 600 }))))),
      item('JB', '#064e3b', '#a7f3d0', 'Jonas Berg', 'mentioned you in Q4 roadmap', '14m', true, k.name('Tag', pill(k, 'NEW', { bg: '#3b82f6', fg: '#ffffff', h: 16, px: 5, r: 4, size: 9, weight: 800, track: '0.06em' }))),
      item('MR', '#7c2d12', '#fed7aa', 'Mia Rossi', 'started following you', '1h', false,
        k.is('button', k.name('Button/Secondary/Small', pill(k, 'Follow back', { border: `1px solid ${t.line}`, fg: t.text, h: 26, px: 10, r: 999, size: 12, weight: 600 })))),
      item('DS', '#1e3a8a', '#bfdbfe', 'Deploy bot', 'production build #482 passed', '3h', false, k.name('Tag', pill(k, 'CI', { bg: '#14532d', fg: '#86efac', h: 18, px: 6, r: 4, size: 10, weight: 700 }))),
      spacer(k),
      k.row({ padding: '8px 12px 28px', justifyContent: 'space-around', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch', backgroundColor: '#0d0e12' },
        ...[['home', 'Home', false, ''], ['search', 'Explore', false, ''], ['bell', 'Activity', true, '8'], ['user', 'Profile', false, '']].map(([ic, w, sel, n]) =>
          k.col({ gap: '3px', alignItems: 'center', width: '72px', position: 'relative' },
            k.row({ width: '56px', height: '30px', justifyContent: 'center', borderRadius: '999px', ...(sel ? { backgroundColor: 'rgba(20,71,230,0.35)' } : {}) }, k.icon(ic as string, 20, sel ? t.text : t.muted)),
            k.text(w as string, 11, { color: sel ? t.text : t.muted }),
            n ? k.name('Badge/Count', pill(k, n as string, { bg: '#ef4444', fg: '#ffffff', h: 16, px: 5, size: 10, weight: 700, style: { position: 'absolute', right: '12px', top: '-2px' } })) : ''))));
  });
}

// 11. An onboarding step: a numbered stepper with check, filled and outlined
// circles, a progress bar, team-size tiles that work like chips, one field and
// the real Back and Continue buttons.
function stepper() {
  return frame('Onboarding — numbered stepper and tiles', 1000, 660, themes.material, (k) => {
    const t = k.t;
    const step = (n: string, words: string, state: 'done' | 'now' | 'next') => k.row({ gap: '10px' },
      k.name('Step', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', flexShrink: 0,
        ...(state === 'done' ? { backgroundColor: '#e8def8' } : state === 'now' ? { backgroundColor: t.primary } : { border: `1.5px solid ${t.line}` }) },
        state === 'done' ? k.icon('check', 16, t.primary) : k.text(n, 14, { color: state === 'now' ? '#ffffff' : t.muted, fontWeight: 600 }))),
      k.text(words, 14, { fontWeight: state === 'now' ? 600 : 500, color: state === 'next' ? t.muted : t.text }));
    const tile = (words: string, sub: string, sel = false) => k.name('Option', k.col({ width: '150px', height: '76px', justifyContent: 'center', alignItems: 'center', gap: '2px', borderRadius: '12px', flexShrink: 0,
      ...(sel ? { backgroundColor: t.primary } : { border: `1px solid ${t.line}` }) },
      k.text(words, 16, { fontWeight: 600, color: sel ? '#ffffff' : t.text }), k.text(sub, 12, { color: sel ? 'rgba(255,255,255,0.8)' : t.muted })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 56px', gap: '28px' },
      k.row({ gap: '14px', alignSelf: 'stretch' },
        step('1', 'Account', 'done'), k.box({ width: '48px', height: '2px', backgroundColor: t.primary }),
        step('2', 'Workspace', 'now'), k.box({ width: '48px', height: '2px', backgroundColor: t.line }),
        step('3', 'Invite', 'next'), k.box({ width: '48px', height: '2px', backgroundColor: t.line }),
        step('4', 'Done', 'next'), spacer(k),
        k.is('maybe', k.text('Skip setup', 14, { color: t.primary, fontWeight: 600 }))),
      k.box({ height: '4px', alignSelf: 'stretch', borderRadius: '999px', backgroundColor: '#e8def8' }, k.box({ width: '40%', height: '4px', borderRadius: '999px', backgroundColor: t.primary })),
      k.col({ gap: '8px' }, k.text('Set up your workspace', 28, { fontWeight: 600 }), k.text('You can change all of this later in Settings.', 15, { color: t.muted })),
      k.col({ gap: '6px', width: '480px' }, k.label('Company name'),
        k.is('field', k.name('Text field/Outlined', fieldBox(k, { h: 56, r: 4, value: 'Northwind Traders', border: `1px solid ${t.faint}`, bg: t.bg, size: 16 })))),
      k.col({ gap: '10px' }, k.text('How big is your team?', 14, { fontWeight: 600 }),
        k.row({ gap: '10px' }, tile('Just me', '1'), tile('Small', '2–10', true), tile('Medium', '11–50'), tile('Large', '51+'))),
      spacer(k),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.text('Step 2 of 4', 13, { color: t.muted }), spacer(k),
        k.is('button', k.name('Button/Outlined', k.outline('Back', { h: 40, radius: 999 }))),
        k.is('button', k.name('Button/Filled', k.primary('Continue', { h: 40, radius: 999, trail: 'arrowRight' })))));
  });
}
