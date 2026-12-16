// Blind set 9: tricky lookalikes. Read-only tiles, key–value rows and stat
// cards; a breadcrumb, a stepper and a progress bar; a rating row, a quantity
// stepper and a coupon box; one-time code and PIN boxes; a split button, a
// dropdown trigger and an open menu; links drawn as buttons and buttons drawn
// as links; wholly clickable cards; toggle rows and a slider; inline editing;
// search results with highlighted words; search fields empty and filled, and
// boxes that are shaped like fields but aren't. Written without reading the
// detector. Only real buttons, fields, eyes and honest maybes are marked;
// everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

const I = {
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  minus: '<path d="M5 12h14" />',
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r=".5" />',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" />',
  trendUp: '<path d="m22 7-8.5 8.5-5-5L2 17" /><path d="M16 7h6v6" />',
  trendDown: '<path d="m22 17-8.5-8.5-5 5L2 7" /><path d="M16 17h6v-6" />',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z" />',
  slack: '<rect width="3" height="8" x="13" y="2" rx="1.5" /><rect width="3" height="8" x="8" y="14" rx="1.5" /><rect width="8" height="3" x="14" y="13" rx="1.5" /><rect width="8" height="3" x="2" y="8" rx="1.5" />',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" />',
  grip: '<circle cx="9" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="18" r="1" />',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" />',
  ext: '<path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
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
const line = (k: K) => k.box({ height: '1px', backgroundColor: k.t.line, alignSelf: 'stretch', flexShrink: 0 });
const mark = (k: K, w: string, size = 14) => k.text(w, size, { backgroundColor: '#fef08a', borderRadius: '2px', fontWeight: 600 });

export const blind = () => [
  summary(), progress(), cartLine(), codes(), menus(), linksVsButtons(), cards(), toggles(), inlineEdit(), searchResults(), searchFields(), boxes(),
];

// 1. Read-only: summary tiles, key–value rows (some in bordered boxes the size
// of a field), an API key shown in a grey mono box with a copy icon, stat cards
// with delta pills, a warning banner with its own button, and Manage plan.
function summary() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Account — read-only summary, key–value rows and stat cards', 1200, 820, T, (k) => {
    const t = k.t;
    const kv = (key: string, value: string, boxed = false) => k.name('Row', k.row({ height: boxed ? '40px' : '36px', paddingInline: boxed ? '12px' : '0px', gap: '12px', alignSelf: 'stretch', ...(boxed ? { border: `1px solid ${t.line}`, borderRadius: '8px' } : { borderBottom: `1px solid ${t.line}` }) },
      k.text(key, 14, { color: t.muted, width: '140px' }), k.text(value, 14, { fontWeight: 500 })));
    const stat = (label: string, value: string, delta: string, up: boolean) => k.name('Stat card', k.col({ flexGrow: 1, flexBasis: '0px', padding: '16px', gap: '8px', borderRadius: '12px', border: `1px solid ${t.line}` },
      k.text(label, 13, { color: t.muted }), k.row({ gap: '10px', alignItems: 'baseline' }, k.text(value, 28, { fontWeight: 700 }),
        k.name('Delta', bx(k, delta, { h: 22, px: 6, r: 6, size: 12, bg: up ? '#dcfce7' : '#fee2e2', fg: up ? '#166534' : '#991b1b', lead: up ? I.trendUp : I.trendDown, isz: 12, weight: 600 })))));
    const tile = (label: string, value: string, sub: string) => k.name('Summary tile', k.col({ flexGrow: 1, flexBasis: '0px', padding: '14px 16px', gap: '2px', borderRadius: '10px', backgroundColor: t.soft },
      k.text(label, 12, { color: t.muted, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }), k.text(value, 18, { fontWeight: 600 }), k.text(sub, 12, { color: t.muted })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '20px' },
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Billing overview', 24, { fontWeight: 700 }), sp(k),
        k.is('maybe', k.name('Link', k.text('View invoices', 14, { color: '#2563eb', fontWeight: 500 }))),
        k.is('button', k.name('Button', bx(k, 'Manage plan', { h: 38, bg: '#0f172a', fg: '#ffffff', weight: 600 })))),
      k.name('Banner', k.row({ padding: '12px 16px', gap: '12px', borderRadius: '10px', backgroundColor: '#fffbeb', border: '1px solid #fcd34d', alignSelf: 'stretch' },
        k.icon(I.alert, 18, '#b45309'), k.text('Your Visa ending 4242 expires next month.', 14, { color: '#92400e' }), sp(k),
        k.is('button', k.name('Button/Small', bx(k, 'Update card', { h: 32, px: 12, r: 6, size: 13, bg: '#ffffff', border: '1px solid #fcd34d', fg: '#92400e', weight: 600 }))))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, tile('Plan', 'Pro · annual', 'Renews Jan 4, 2027'), tile('Seats', '12 of 15', '3 available'), tile('Next invoice', '$1,440.00', 'Jan 4, 2027'), tile('Payment', 'Visa ••4242', 'Expires 01/27')),
      k.row({ gap: '12px', alignSelf: 'stretch' }, stat('API requests (30d)', '1.2M', '+12.4%', true), stat('Errors', '0.38%', '−0.1%', true), stat('Spend this month', '$318', '+22%', false)),
      k.row({ gap: '32px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ flexGrow: 1, flexBasis: '0px', gap: '0px' }, k.text('Company details', 16, { fontWeight: 600, paddingBottom: '8px' }),
          kv('Legal name', 'Northwind Trading Ltd'), kv('VAT number', 'GB 123 4567 89'), kv('Billing email', 'billing@northwind.co'), kv('Address', '14 Wharf Rd, London N1 7GR')),
        k.col({ flexGrow: 1, flexBasis: '0px', gap: '8px' }, k.text('Your workspace', 16, { fontWeight: 600, paddingBottom: '4px' }),
          kv('Workspace ID', 'ws_8f2k1m', true), kv('Region', 'eu-west-2 (London)', true),
          k.text('Secret key', 13, { color: t.muted, paddingTop: '4px' }),
          k.name('Key display', k.row({ height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'stretch' },
            k.text('sk_live_••••••••••••••••3f9a', 13, { fontFamily: MONO, color: t.text }), sp(k),
            k.is('maybe', k.name('Copy', ib(k, I.copy, { box: 28, r: 6, size: 14 }))))))));
  });
}

// 2. Progress: a breadcrumb whose last item sits in a pill, a numbered
// stepper with a filled current step, a progress bar with a percentage, a
// "Step 2 of 4" pill, one real field, and Back / Continue.
function progress() {
  const T: Theme = { ...themes.light, primary: '#059669' };
  return frame('Checkout — breadcrumb, stepper and progress bar', 1100, 760, T, (k) => {
    const t = k.t;
    const step = (n: string, label: string, state: 'done' | 'now' | 'next') => k.name('Step', k.row({ gap: '10px' },
      k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', flexShrink: 0, backgroundColor: state === 'next' ? '#ffffff' : t.primary, border: state === 'next' ? `2px solid ${t.line}` : 'none', boxShadow: state === 'now' ? '0 0 0 4px rgba(5,150,105,0.2)' : 'none' },
        state === 'done' ? k.icon('check', 16, '#ffffff') : k.text(n, 14, { color: state === 'now' ? '#ffffff' : t.muted, fontWeight: 700 })),
      k.col({}, k.text(label, 14, { fontWeight: 600, color: state === 'next' ? t.muted : t.text }), k.text(state === 'done' ? 'Completed' : state === 'now' ? 'In progress' : 'Pending', 12, { color: t.muted }))));
    const bar = (w: string) => k.box({ width: '80px', height: '2px', backgroundColor: w, flexShrink: 0 });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 48px', gap: '24px' },
      k.name('Breadcrumb', k.row({ gap: '8px' }, k.text('Store', 13, { color: t.muted }), k.icon('chevronRight', 14, t.faint), k.text('Cart', 13, { color: t.muted }), k.icon('chevronRight', 14, t.faint),
        k.name('Breadcrumb/Current', bx(k, 'Checkout', { h: 26, px: 10, r: 6, size: 13, bg: t.soft, fg: t.text, weight: 600 })))),
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Checkout', 28, { fontWeight: 700 }), sp(k), k.name('Pill', bx(k, 'Step 2 of 4', { h: 28, px: 12, r: 999, size: 13, border: `1px solid ${t.line}`, fg: t.muted }))),
      k.name('Stepper', k.row({ gap: '16px', alignSelf: 'stretch' }, step('1', 'Cart', 'done'), bar(t.primary), step('2', 'Shipping', 'now'), bar(t.line), step('3', 'Payment', 'next'), bar(t.line), step('4', 'Review', 'next'))),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.row({ alignSelf: 'stretch' }, k.text('Profile completeness', 13, { fontWeight: 500 }), sp(k), k.text('62%', 13, { fontWeight: 600 })),
        k.name('Progress', k.box({ position: 'relative', height: '8px', borderRadius: '999px', backgroundColor: t.soft, alignSelf: 'stretch' }, k.box({ position: 'absolute', left: '0px', top: '0px', bottom: '0px', width: '62%', borderRadius: '999px', backgroundColor: t.primary })))),
      k.name('Upload progress', k.row({ height: '44px', paddingInline: '12px', gap: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.icon(I.file, 16, t.muted), k.text('proof-of-address.pdf', 14), k.box({ position: 'relative', width: '240px', height: '4px', borderRadius: '2px', backgroundColor: t.soft }, k.box({ position: 'absolute', left: '0px', top: '0px', bottom: '0px', width: '40%', backgroundColor: t.primary, borderRadius: '2px' })),
        k.text('40%', 12, { color: t.muted }), sp(k), k.is('maybe', k.name('Cancel upload', ib(k, 'x', { box: 24, r: 6, size: 14 }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Street address'), k.is('field', k.name('Input', fld(k, { h: 42, value: '14 Wharf Road' })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        k.col({ gap: '6px', flexGrow: 1 }, k.label('City'), k.is('field', k.name('Input', fld(k, { h: 42, value: 'London' })))),
        k.col({ gap: '6px', width: '200px' }, k.label('Postcode'), k.is('field', k.name('Input', fld(k, { h: 42, ph: 'N1 7GR' }))))),
      sp(k),
      k.row({ alignSelf: 'stretch', gap: '12px', paddingTop: '16px', borderTop: `1px solid ${t.line}` },
        k.is('button', k.name('Button/Back', bx(k, 'Back to cart', { h: 44, px: 18, border: `1px solid ${t.line}`, lead: 'arrowLeft' }))), sp(k),
        k.is('button', k.name('Button/Continue', bx(k, 'Continue to payment', { h: 44, px: 20, bg: t.primary, fg: '#ffffff', weight: 600, trail: 'arrowRight' })))));
  });
}

// 3. Cart line: a rating row with a review-count link, a quantity stepper made
// of three bordered squares, a coupon field joined to its Apply button, an
// applied-coupon chip with a cross, a "Remove" text link, and checkout.
function cartLine() {
  const T: Theme = { ...themes.warm, font: 'Inter, Arial, sans-serif', primary: '#9a3412', bg: '#ffffff' };
  return frame('Cart — rating, quantity stepper and coupon box', 1000, 720, T, (k) => {
    const t = k.t;
    const qtyBox = (n: string) => k.name('Quantity', k.row({ height: '36px', flexShrink: 0 },
      k.is('maybe', k.name('Decrement', k.row({ width: '36px', height: '36px', justifyContent: 'center', border: `1px solid ${t.line}`, borderRadius: '8px 0 0 8px' }, k.icon(I.minus, 14, t.text)))),
      k.is('maybe', k.name('Value', k.row({ width: '44px', height: '36px', justifyContent: 'center', borderTop: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}` }, k.text(n, 14, { fontWeight: 600 })))),
      k.is('maybe', k.name('Increment', k.row({ width: '36px', height: '36px', justifyContent: 'center', border: `1px solid ${t.line}`, borderRadius: '0 8px 8px 0' }, k.icon('plus', 14, t.text))))));
    const item = (name: string, meta: string, rating: number, reviews: string, price: string, n: string) => k.name('Line item', k.row({ paddingBlock: '16px', gap: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.box({ width: '88px', height: '88px', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #fed7aa, #9a3412)', flexShrink: 0 }),
      k.col({ gap: '6px', flexGrow: 1 }, k.text(name, 16, { fontWeight: 600 }), k.text(meta, 13, { color: t.muted }),
        k.name('Rating', k.row({ gap: '6px' }, stars(k, rating, 14), k.text(`${rating}.0`, 13, { fontWeight: 600 }), k.is('maybe', k.text(reviews, 13, { color: t.muted, textDecoration: 'underline' })))),
        k.is('maybe', k.name('Remove', k.text('Remove', 13, { color: t.muted, textDecoration: 'underline' })))),
      qtyBox(n), k.text(price, 16, { fontWeight: 600, width: '90px', textAlign: 'right' })));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '32px', alignItems: 'flex-start' },
      k.col({ flexGrow: 1 }, k.text('Your bag (3)', 24, { fontWeight: 700, paddingBottom: '8px' }),
        item('Stoneware mug', 'Glaze: Rust · 350 ml', 5, '(1,204 reviews)', '$28.00', '2'),
        item('Linen tea towel', 'Natural · 50 × 70 cm', 4, '(86 reviews)', '$18.00', '1')),
      k.name('Summary', k.col({ width: '340px', padding: '20px', gap: '14px', borderRadius: '14px', backgroundColor: t.soft, flexShrink: 0 },
        k.text('Order summary', 18, { fontWeight: 700 }),
        k.text('Promo code', 13, { fontWeight: 500 }),
        k.name('Coupon', k.row({ alignSelf: 'stretch' },
          k.is('field', k.name('Input/Coupon', fld(k, { h: 42, ph: 'Enter code', r: 0, w: '10px', bg: '#ffffff', style: { flexGrow: 1, borderRadius: '8px 0 0 8px', borderRight: 'none' } }))),
          k.is('button', k.name('Button/Apply', bx(k, 'Apply', { h: 42, r: 0, bg: '#1c1917', fg: '#ffffff', weight: 600, style: { borderRadius: '0 8px 8px 0' } }))))),
        k.row({ gap: '8px' }, k.name('Applied coupon', bx(k, 'WELCOME10', { h: 28, px: 10, r: 6, size: 12, bg: '#ffffff', border: `1px dashed ${t.primary}`, fg: t.primary, lead: I.tag, trail: 'x', isz: 12, font: MONO, weight: 600 })), k.text('−$7.40', 13, { color: '#15803d' })),
        line(k),
        k.row({ alignSelf: 'stretch' }, k.text('Subtotal', 14, { color: t.muted }), sp(k), k.text('$74.00', 14)),
        k.row({ alignSelf: 'stretch' }, k.text('Shipping', 14, { color: t.muted }), sp(k), k.text('Calculated next', 14, { color: t.muted })),
        k.row({ alignSelf: 'stretch' }, k.text('Total', 16, { fontWeight: 700 }), sp(k), k.text('$66.60', 16, { fontWeight: 700 })),
        k.is('button', k.name('Button/Checkout', bx(k, 'Proceed to checkout', { w: '100%', h: 48, r: 10, bg: t.primary, fg: '#ffffff', weight: 600, size: 15 }))),
        k.row({ gap: '6px', alignSelf: 'center' }, k.icon('lock', 12, t.muted), k.text('Secure checkout', 12, { color: t.muted })))));
  });
}

// 4. Codes: a six-box one-time code with three digits in, one focused with a
// caret and two empty; a four-box PIN of dots; Verify; a countdown; a link.
function codes() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Verify — one-time code and PIN boxes', 420, 820, T, (k) => {
    const t = k.t;
    const cell = (v: string, focus = false) => k.is('maybe', k.name('Code digit', k.row({ width: '48px', height: '56px', justifyContent: 'center', borderRadius: '10px', border: focus ? `2px solid ${t.primary}` : `1px solid ${t.line}`, boxShadow: focus ? '0 0 0 4px rgba(79,70,229,0.15)' : 'none', flexShrink: 0 },
      v ? k.text(v, 24, { fontWeight: 600 }) : focus ? k.box({ width: '2px', height: '26px', backgroundColor: t.primary }) : '')));
    const pin = (on: boolean) => k.is('maybe', k.name('PIN cell', k.row({ width: '56px', height: '56px', justifyContent: 'center', borderRadius: '12px', backgroundColor: t.soft, flexShrink: 0 },
      on ? k.box({ width: '14px', height: '14px', borderRadius: '999px', backgroundColor: t.text }) : '')));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '56px 28px 32px', gap: '18px' },
      k.is('maybe', ib(k, 'arrowLeft', { box: 36, r: 999, border: `1px solid ${t.line}`, color: t.text })),
      k.text('Check your phone', 26, { fontWeight: 700 }),
      para(k, 'We sent a 6-digit code to +44 7700 900 123.', 15, { width: '340px' }),
      k.name('OTP', k.row({ gap: '8px', alignSelf: 'stretch' }, cell('4'), cell('9'), cell('1'), cell('', true), cell(''), cell(''))),
      k.row({ gap: '6px' }, k.icon(I.clock, 14, t.muted), k.text('Resend code in 0:42', 13, { color: t.muted })),
      k.is('button', k.name('Button/Primary', bx(k, 'Verify', { w: '100%', h: 50, r: 12, bg: t.primary, fg: '#ffffff', size: 16, weight: 600 }))),
      k.is('maybe', k.text('Use a different method', 14, { color: t.primary, fontWeight: 500, alignSelf: 'center' })),
      line(k),
      k.text('Then enter your app PIN', 17, { fontWeight: 600 }),
      k.name('PIN', k.row({ gap: '14px', alignSelf: 'center' }, pin(true), pin(true), pin(false), pin(false))),
      k.row({ gap: '8px', alignSelf: 'center' }, ...[0, 1, 2, 3].map((i) => k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: i < 2 ? t.primary : t.line }))),
      sp(k),
      k.name('Footer note', k.text('Never share this code with anyone.', 12, { color: t.faint, alignSelf: 'center' })));
  });
}

// 5. Menus: a split button (Save + chevron), a "Sort: Newest" dropdown trigger,
// a select-looking trigger, a kebab, and an open menu with items, shortcuts,
// a checked item, a divider and a red Delete item.
function menus() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Menus — split button, dropdown trigger and open menu', 1100, 720, T, (k) => {
    const t = k.t;
    const kbd = (w: string) => k.name('Kbd', k.row({ height: '20px', paddingInline: '5px', borderRadius: '4px', border: `1px solid ${t.line}`, backgroundColor: t.soft, flexShrink: 0 }, k.text(w, 11, { color: t.muted, fontFamily: MONO })));
    const item = (ic: string, w: string, sc = '', o: { hover?: boolean, danger?: boolean, checked?: boolean } = {}) => k.name('Menu item', k.row({ height: '34px', gap: '10px', paddingInline: '10px', borderRadius: '6px', backgroundColor: o.hover ? t.soft : 'transparent', alignSelf: 'stretch' },
      o.checked !== undefined ? k.row({ width: '16px', justifyContent: 'center' }, o.checked ? k.icon('check', 14, t.text) : '') : k.icon(ic, 16, o.danger ? '#dc2626' : t.muted),
      k.text(w, 14, { color: o.danger ? '#dc2626' : t.text, flexGrow: 1 }), sc ? kbd(sc) : ''));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '20px' },
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Documents', 24, { fontWeight: 700 }), sp(k),
        k.is('maybe', k.name('Dropdown/Sort', bx(k, 'Sort: Newest', { h: 36, border: `1px solid ${t.line}`, trail: 'chevronDown', size: 13 }))),
        k.name('Split button', k.row({ height: '36px', borderRadius: '8px', backgroundColor: t.primary, flexShrink: 0 },
          k.is('button', k.name('Split button/Main', bx(k, 'Save', { h: 36, px: 14, r: 0, fg: '#ffffff', weight: 600, style: { borderRadius: '8px 0 0 8px' } }))),
          k.box({ width: '1px', height: '20px', backgroundColor: 'rgba(255,255,255,0.4)' }),
          k.is('maybe', k.name('Split button/Menu', ib(k, 'chevronDown', { box: 36, r: 0, color: '#ffffff', style: { borderRadius: '0 8px 8px 0' } })))))),
      k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ gap: '6px', width: '300px' }, k.label('Country'), k.is('maybe', k.name('Select', fld(k, { h: 40, ph: 'Choose a country', trail: 'chevronDown' })))),
        k.col({ gap: '6px', width: '300px' }, k.label('Visibility'), k.is('maybe', k.name('Select', fld(k, { h: 40, value: 'Team only', lead: 'lock', trail: 'chevronsUpDown' }))))),
      k.box({ position: 'relative', alignSelf: 'stretch', flexGrow: 1 },
        k.name('Table', k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
          ...[['Q4 planning.doc', 'Edited 2h ago'], ['Brand guidelines.pdf', 'Edited yesterday'], ['Hiring plan.sheet', 'Edited Dec 2']].map(([a, b], i) =>
            k.row({ height: '52px', paddingInline: '16px', gap: '12px', borderBottom: i < 2 ? `1px solid ${t.line}` : 'none', alignSelf: 'stretch', backgroundColor: i === 0 ? '#f8fafc' : 'transparent' },
              k.icon(I.file, 16, t.muted), k.text(a, 14, { fontWeight: 500, width: '300px' }), k.text(b, 13, { color: t.muted }), sp(k),
              k.is('maybe', k.name('Kebab', ib(k, 'more', { box: 30, r: 6, bg: i === 0 ? t.soft : undefined }))))))),
        k.name('Menu', k.col({ position: 'absolute', right: '8px', top: '48px', width: '240px', padding: '6px', gap: '2px', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 10px 30px rgba(0,0,0,0.12)' },
          item(I.pencil, 'Rename', 'R', { hover: true }), item(I.copy, 'Duplicate', '⌘D'), item(I.ext, 'Open in new tab'),
          line(k),
          k.text('Show as', 11, { color: t.muted, fontWeight: 600, paddingInline: '10px', paddingTop: '4px' }),
          item('', 'List', '', { checked: true }), item('', 'Grid', '', { checked: false }),
          line(k),
          item('trash', 'Delete', '⌫', { danger: true }))),
        k.name('Tooltip', k.row({ position: 'absolute', left: '360px', top: '-6px', height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('Saved 2 minutes ago', 12, { color: '#ffffff' })))));
  });
}

// 6. Links and buttons: a filled "Read the docs" pill that is a link but drawn
// as a button, "Talk to sales →" text, a paragraph with an inline underlined
// link, a dialog with a text "Cancel" and a red Delete, and outlined status
// pills the same height as outlined buttons.
function linksVsButtons() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Links and buttons — each drawn as the other', 1100, 760, T, (k) => {
    const t = k.t;
    const status = (w: string, c: string) => k.name('Status', bx(k, w, { h: 32, px: 12, r: 8, size: 13, border: `1px solid ${c}`, fg: c, lead: '<circle cx="12" cy="12" r="4" fill="currentColor" />', isz: 10 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px', gap: '28px' },
      k.name('Hero', k.col({ gap: '16px', padding: '32px', borderRadius: '16px', backgroundColor: '#faf5ff', alignSelf: 'stretch' },
        k.text('Ship docs your users actually read', 32, { fontWeight: 800 }),
        k.row({ gap: '4px', flexWrap: 'wrap', width: '620px' }, k.text('Write in Markdown, preview live, and publish in one click. See the', 16, { color: t.muted }),
          k.name('Inline link', k.text('changelog', 16, { color: t.primary, textDecoration: 'underline' })), k.text('for what’s new.', 16, { color: t.muted })),
        k.row({ gap: '16px' },
          k.is('button', k.name('Link/Button', bx(k, 'Read the docs', { h: 44, px: 20, r: 999, bg: t.primary, fg: '#ffffff', weight: 600, trail: 'arrowRight' }))),
          k.is('button', k.name('Link/Outline', bx(k, 'Learn more', { h: 44, px: 20, r: 999, border: `1px solid ${t.primary}`, fg: t.primary, weight: 600 }))),
          k.is('maybe', k.name('Button/Link', k.row({ gap: '6px' }, k.text('Talk to sales', 15, { color: t.text, fontWeight: 600 }), k.icon('arrowRight', 16, t.text))))))),
      k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.name('Dialog', k.col({ width: '440px', padding: '24px', gap: '14px', borderRadius: '14px', border: `1px solid ${t.line}`, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
          k.text('Delete “Getting started”?', 18, { fontWeight: 700 }),
          para(k, 'This page and its 3 sub-pages will be moved to the trash.', 14, { width: '380px' }),
          k.row({ gap: '20px', alignSelf: 'flex-end' },
            k.is('maybe', k.name('Button/Text', k.text('Cancel', 14, { color: t.muted, fontWeight: 600 }))),
            k.is('button', k.name('Button/Danger', bx(k, 'Delete page', { h: 40, bg: '#dc2626', fg: '#ffffff', weight: 600 })))))),
        k.col({ gap: '14px', flexGrow: 1 },
          k.text('Pages', 16, { fontWeight: 600 }),
          ...[['Getting started', 'Published', '#16a34a'], ['API reference', 'In review', '#d97706'], ['Migration guide', 'Draft', '#6b7280']].map(([a, b, c]) =>
            k.row({ height: '52px', gap: '12px', paddingInline: '14px', borderRadius: '10px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
              k.icon(I.file, 16, t.muted), k.text(a, 14, { fontWeight: 500, flexGrow: 1 }), status(b, c),
              k.is('button', k.name('Button/Outline', bx(k, 'Open', { h: 32, px: 12, r: 8, size: 13, border: `1px solid ${t.line}`, trail: I.ext, isz: 12 }))))))),
      k.name('Footer', k.row({ alignSelf: 'stretch', gap: '20px', paddingTop: '16px', borderTop: `1px solid ${t.line}` },
        ...['Docs', 'Pricing', 'Changelog', 'Status'].map((w) => k.name('Footer link', k.text(w, 13, { color: t.muted }))), sp(k),
        k.name('Status pill', bx(k, 'All systems normal', { h: 28, px: 10, r: 999, size: 12, border: '1px solid #bbf7d0', fg: '#15803d', bg: '#f0fdf4', lead: '<circle cx="12" cy="12" r="5" fill="currentColor" />', isz: 8 })))));
  });
}

// 7. Cards: template cards that are clickable as a whole (no button inside), a
// selected card with a check badge, integration cards with "Connect" buttons
// and "Connected" status, and a dashed "New from scratch" card.
function cards() {
  const T: Theme = { ...themes.light, primary: '#0ea5e9' };
  return frame('Cards — wholly clickable cards and cards with a button', 1200, 820, T, (k) => {
    const t = k.t;
    const tpl = (name: string, meta: string, g: string, sel = false) => k.name('Card/Template', k.col({ position: 'relative', width: '264px', padding: '10px', gap: '8px', borderRadius: '14px', border: sel ? `2px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: '#ffffff', flexShrink: 0, boxShadow: sel ? '0 0 0 4px rgba(14,165,233,0.15)' : 'none' },
      k.box({ height: '140px', borderRadius: '8px', backgroundImage: g, alignSelf: 'stretch' }),
      k.text(name, 15, { fontWeight: 600 }), k.text(meta, 12, { color: t.muted }),
      sel ? k.row({ position: 'absolute', right: '16px', top: '16px', width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary }, k.icon('check', 14, '#ffffff')) : ''));
    const integ = (ic: string, name: string, desc: string, on: boolean) => k.name('Card/Integration', k.col({ flexGrow: 1, flexBasis: '0px', padding: '18px', gap: '12px', borderRadius: '14px', border: `1px solid ${t.line}` },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '10px', backgroundColor: t.soft, flexShrink: 0 }, k.icon(ic, 20, t.text)), k.text(name, 16, { fontWeight: 600 }), sp(k),
        on ? k.name('Status', bx(k, 'Connected', { h: 26, px: 10, r: 999, size: 12, bg: '#dcfce7', fg: '#166534', lead: 'check', isz: 12, weight: 600 })) : ''),
      para(k, desc, 13, { width: '300px' }),
      on ? k.is('maybe', k.name('Link', k.text('Manage', 13, { color: t.primary, fontWeight: 600 }))) : k.is('button', k.name('Button/Connect', bx(k, 'Connect', { h: 34, px: 14, r: 8, size: 13, border: `1px solid ${t.line}`, weight: 600, style: { alignSelf: 'flex-start' } })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '18px' },
      k.text('Start from a template', 22, { fontWeight: 700 }),
      k.row({ gap: '16px' },
        k.name('Card/New', k.col({ width: '264px', height: '214px', gap: '8px', justifyContent: 'center', alignItems: 'center', borderRadius: '14px', border: `2px dashed ${t.line}`, flexShrink: 0 }, k.icon('plus', 24, t.muted), k.text('New from scratch', 14, { color: t.muted, fontWeight: 500 }))),
        tpl('Weekly report', 'Docs · 4 sections', 'linear-gradient(135deg, #bae6fd, #0369a1)', true), tpl('Launch plan', 'Board · 6 columns', 'linear-gradient(135deg, #fde68a, #d97706)'), tpl('1:1 notes', 'Docs · recurring', 'linear-gradient(135deg, #ddd6fe, #6d28d9)')),
      k.text('Integrations', 22, { fontWeight: 700, paddingTop: '12px' }),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        integ(I.slack, 'Slack', 'Post updates to a channel when a page is published.', true),
        integ(I.cloud, 'Google Drive', 'Import Docs and Sheets and keep them in sync.', false),
        integ(I.db, 'Postgres', 'Query a database and embed live tables.', false)));
  });
}

// 8. Toggles: settings rows with switches, a slider with a value bubble, a
// segmented control, radio rows, a number field with a unit, Save and a
// text-only Discard.
function toggles() {
  const T: Theme = { ...themes.ios, primary: '#34c759' };
  return frame('Settings — toggle rows, slider and segmented control', 760, 820, T, (k) => {
    const t = k.t;
    const row = (title: string, sub: string, ctrl: string) => k.name('Setting row', k.row({ minHeight: '60px', paddingInline: '16px', paddingBlock: '10px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.col({ gap: '2px', flexGrow: 1 }, k.text(title, 16), k.text(sub, 13, { color: t.muted })), ctrl));
    const radio = (w: string, on: boolean) => k.name('Radio row', k.row({ height: '48px', paddingInline: '16px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.row({ width: '20px', height: '20px', justifyContent: 'center', borderRadius: '999px', border: on ? `6px solid #007aff` : `2px solid ${t.faint}`, flexShrink: 0 }), k.text(w, 16)));
    const group = (...kids: string[]) => k.col({ borderRadius: '12px', backgroundColor: '#ffffff', alignSelf: 'stretch', overflow: 'clip' }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 32px', gap: '14px' },
      k.text('Notifications', 28, { fontWeight: 700 }),
      group(row('Push notifications', 'On this device', k.toggle(true)), row('Email digest', 'Every Monday at 9 AM', k.toggle(false)), row('Mentions only', 'Mute everything else', k.toggle(true))),
      k.text('QUIET HOURS', 12, { color: t.muted, paddingLeft: '16px', paddingTop: '6px' }),
      group(k.col({ padding: '16px', gap: '14px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Snooze length', 16), sp(k), k.segmented(['15m', '1h', '8h', 'Custom'], 1)),
        k.name('Slider', k.box({ position: 'relative', height: '44px', alignSelf: 'stretch' },
          k.box({ position: 'absolute', left: '0px', right: '0px', top: '30px', height: '4px', borderRadius: '2px', backgroundColor: t.soft }),
          k.box({ position: 'absolute', left: '0px', width: '40%', top: '30px', height: '4px', borderRadius: '2px', backgroundColor: '#007aff' }),
          k.box({ position: 'absolute', left: 'calc(40% - 12px)', top: '20px', width: '24px', height: '24px', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }),
          k.name('Value bubble', k.row({ position: 'absolute', left: 'calc(40% - 20px)', top: '-6px', width: '40px', height: '22px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#111827' }, k.text('40', 12, { color: '#ffffff', fontWeight: 600 }))))),
        k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Repeat every', 16), sp(k),
          k.is('field', k.name('Input/Number', fld(k, { w: '72px', h: 36, value: '2', bg: t.soft, border: 'none' }))), k.text('days', 16, { color: t.muted })))),
      k.text('SOUND', 12, { color: t.muted, paddingLeft: '16px', paddingTop: '6px' }),
      group(radio('Chime', true), radio('Ping', false), radio('None', false)),
      sp(k),
      k.row({ alignSelf: 'stretch', gap: '20px', justifyContent: 'flex-end' },
        k.is('maybe', k.name('Button/Text', k.text('Discard', 16, { color: '#007aff' }))),
        k.is('button', k.name('Button/Filled', bx(k, 'Save', { h: 44, px: 28, r: 12, bg: '#007aff', fg: '#ffffff', size: 16, weight: 600 })))));
  });
}

// 9. Inline editing: a plain title, a title in its hover state (dashed outline
// and a pencil), a title being edited (ring and caret), a table cell being
// edited next to plain cells, and a tag field holding chips.
function inlineEdit() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Inline editing — titles, a table cell and a tag field', 1100, 780, T, (k) => {
    const t = k.t;
    const cell = (w: string, width: string, style: object = {}) => k.row({ width, height: '44px', paddingInline: '12px', borderRight: `1px solid ${t.line}`, flexShrink: 0, ...style }, k.text(w, 14));
    const chip = (w: string) => k.name('Tag', bx(k, w, { h: 24, px: 8, r: 6, size: 12, bg: '#e0e7ff', fg: '#3730a3', trail: 'x', isz: 11 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '22px' },
      k.col({ gap: '4px' }, k.text('Plain', 12, { color: t.faint }), k.name('Title', k.text('Q1 hiring plan', 28, { fontWeight: 700 }))),
      k.col({ gap: '4px' }, k.text('Hover', 12, { color: t.faint }),
        k.is('maybe', k.name('Title/Hover', k.row({ gap: '10px', paddingInline: '6px', marginLeft: '-6px', borderRadius: '6px', border: '1px dashed #93c5fd', alignSelf: 'flex-start' }, k.text('Untitled board', 28, { fontWeight: 700 }), k.icon(I.pencil, 18, t.muted))))),
      k.col({ gap: '4px' }, k.text('Editing', 12, { color: t.faint }),
        k.is('field', k.name('Title/Editing', k.row({ height: '48px', paddingInline: '6px', marginLeft: '-6px', gap: '0px', borderRadius: '6px', border: `1px solid ${t.primary}`, boxShadow: '0 0 0 3px rgba(37,99,235,0.2)', width: '420px' }, k.text('Roadmap 2027', 28, { fontWeight: 700 }), k.box({ width: '2px', height: '30px', backgroundColor: t.text }))))),
      k.name('Table', k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, overflow: 'clip' },
        k.row({ height: '40px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, ...[['Role', '280px'], ['Team', '200px'], ['Level', '120px'], ['Start', '160px']].map(([w, wd]) => k.row({ width: wd, paddingInline: '12px', flexShrink: 0 }, k.text(w, 12, { color: t.muted, fontWeight: 600 })))),
        k.row({ borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, cell('Senior designer', '280px'), cell('Design', '200px'), cell('L5', '120px'), cell('Feb 2027', '160px')),
        k.row({ borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, cell('Staff engineer', '280px'),
          k.is('field', k.name('Cell/Editing', k.row({ width: '200px', height: '44px', paddingInline: '12px', gap: '0px', border: `2px solid ${t.primary}`, backgroundColor: '#ffffff', flexShrink: 0 }, k.text('Platfo', 14), k.box({ width: '1px', height: '18px', backgroundColor: t.text })))),
          cell('L6', '120px'), cell('Mar 2027', '160px')),
        k.row({ alignSelf: 'stretch' }, cell('Recruiter', '280px'), cell('People', '200px', { color: t.faint }), cell('—', '120px'), cell('Jan 2027', '160px')))),
      k.col({ gap: '6px', width: '520px' }, k.label('Tags'),
        k.is('field', k.name('Input/Tags', k.row({ minHeight: '44px', paddingInline: '8px', paddingBlock: '8px', gap: '6px', flexWrap: 'wrap', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, chip('remote'), chip('urgent'), chip('backfill'), k.text('Add tag…', 14, { color: t.faint }))))),
      k.row({ gap: '10px' },
        k.is('button', k.name('Button', bx(k, 'Rename', { h: 38, border: `1px solid ${t.line}`, lead: I.pencil, isz: 14 }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Save plan', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600 })))));
  });
}

// 10. Search results: a filled search field with a clear cross, filter chips,
// result rows whose matched words are highlighted in yellow, a callout that
// looks like an empty field, and "Load more results".
function searchResults() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Search — results with highlighted matches', 1000, 820, T, (k) => {
    const t = k.t;
    const result = (ic: string, path: string, parts: string[], snippet: string[]) => k.name('Result', k.row({ paddingBlock: '14px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' },
      k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '8px', backgroundColor: t.soft, flexShrink: 0 }, k.icon(ic, 16, t.muted)),
      k.col({ gap: '4px' }, k.row({ gap: '0px' }, ...parts.map((p, i) => i % 2 ? mark(k, p, 15) : k.text(p, 15, { fontWeight: 600 }))),
        k.text(path, 12, { color: t.muted, fontFamily: MONO }),
        k.row({ gap: '0px' }, ...snippet.map((p, i) => i % 2 ? mark(k, p, 13) : k.text(p, 13, { color: t.muted }))))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '16px' },
      k.is('search', k.name('Search', fld(k, { h: 48, r: 12, value: 'refund policy', lead: 'search', size: 16, border: `1px solid ${t.text}`, post: [k.is('maybe', k.name('Clear', ib(k, 'x', { box: 26, r: 999, bg: t.soft, size: 12 })))] }))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, ...['All', 'Docs', 'Tickets', 'People'].map((w, i) => k.name('Filter chip', bx(k, w, { h: 30, px: 12, r: 999, size: 13, bg: i === 0 ? t.text : t.soft, fg: i === 0 ? '#ffffff' : t.text }))), sp(k),
        k.text('24 results in 0.08s', 13, { color: t.muted })),
      result(I.file, 'help/billing/refunds.md', ['', 'Refund policy', ' for annual plans'], ['Annual plans can be ', 'refunded', ' within 30 days. See the full ', 'policy', ' for exceptions.']),
      result(I.file, 'help/billing/cancel.md', ['How to cancel and get a ', 'refund', ''], ['Cancel from Settings → Billing. Your ', 'refund', ' arrives in 5–10 days.']),
      result('mail', 'tickets/#48213', ['Re: ', 'refund', ' not received'], ['Customer asks about ', 'refund', ' status after 14 days.']),
      k.name('Callout', k.row({ height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.icon('info', 16, t.faint), k.text('No matches in Archived docs', 14, { color: t.faint }))),
      k.is('button', k.name('Button/Load more', bx(k, 'Load more results', { h: 40, px: 18, r: 10, border: `1px solid ${t.line}`, style: { alignSelf: 'center' } }))));
  });
}

// 11. Search fields: empty ones in four styles (outlined pill, iOS grey with a
// text Cancel, a command bar with a ⌘K key, an underline), a filled one, and
// next to them a search icon button, a "Search" tab, recent searches and a
// code snippet with a copy icon.
function searchFields() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Search fields — empty, filled and things beside them', 1100, 760, T, (k) => {
    const t = k.t;
    const kbd = (w: string) => k.name('Kbd', k.row({ height: '22px', paddingInline: '6px', borderRadius: '5px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', flexShrink: 0 }, k.text(w, 12, { color: t.muted, fontFamily: MONO })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '22px' },
      k.name('Top bar', k.row({ height: '56px', gap: '16px', paddingInline: '16px', borderRadius: '12px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Atlas', 18, { fontWeight: 800 }),
        k.row({ gap: '4px' }, ...['Home', 'Search', 'Saved'].map((w, i) => k.name('Nav tab', bx(k, w, { h: 32, px: 12, r: 8, size: 14, bg: i === 1 ? t.soft : undefined, lead: i === 1 ? 'search' : undefined, isz: 14 })))), sp(k),
        k.is('button', k.name('Search button', ib(k, 'search', { box: 36, r: 8, border: `1px solid ${t.line}`, color: t.text }))),
        av(k, 'KM'))),
      k.row({ gap: '24px', alignSelf: 'stretch' },
        k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.text('Outlined pill', 12, { color: t.faint }), k.is('search', k.name('Search', fld(k, { h: 40, r: 999, ph: 'Search articles', lead: 'search' })))),
        k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.text('iOS', 12, { color: t.faint }),
          k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('search', k.name('Search', fld(k, { h: 36, r: 10, ph: 'Search', lead: 'search', bg: '#eeeef0', border: 'none', size: 16, w: '10px', style: { flexGrow: 1 } }))),
            k.is('maybe', k.text('Cancel', 16, { color: '#007aff' }))))),
      k.row({ gap: '24px', alignSelf: 'stretch' },
        k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.text('Command bar', 12, { color: t.faint }), k.is('search', k.name('Command', fld(k, { h: 40, r: 8, ph: 'Search or jump to…', lead: 'search', bg: t.soft, border: 'none', post: [kbd('⌘K')] })))),
        k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.text('Underline', 12, { color: t.faint }), k.is('search', k.name('Search', fld(k, { h: 40, ph: 'Find a city', lead: 'search', under: `1px solid ${t.faint}` }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Filled', 12, { color: t.faint }), k.is('search', k.name('Search', fld(k, { h: 44, r: 10, value: 'lisbon coworking', lead: 'search', border: `2px solid ${t.primary}`, post: [k.is('maybe', ib(k, 'x', { box: 24, r: 999, size: 14 }))] })))),
      k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.name('Recent', k.col({ flexGrow: 1, flexBasis: '0px', gap: '2px' }, k.text('Recent searches', 13, { fontWeight: 600, paddingBottom: '6px' }),
          ...['lisbon coworking', 'standing desk', 'visa for portugal'].map((w) => k.name('Recent item', k.row({ height: '36px', gap: '10px', paddingInline: '8px', borderRadius: '8px', alignSelf: 'stretch' }, k.icon(I.clock, 14, t.muted), k.text(w, 14), sp(k), k.icon('x', 12, t.faint)))))),
        k.col({ flexGrow: 1, flexBasis: '0px', gap: '8px' }, k.text('Install the CLI', 13, { fontWeight: 600 }),
          k.name('Code snippet', k.row({ height: '44px', paddingInline: '14px', gap: '8px', borderRadius: '8px', backgroundColor: '#0f172a', alignSelf: 'stretch' }, k.text('$', 13, { color: '#64748b', fontFamily: MONO }), k.text('npm i -g atlas-cli', 13, { color: '#e2e8f0', fontFamily: MONO }), sp(k),
            k.is('maybe', k.name('Copy', ib(k, I.copy, { box: 28, r: 6, color: '#94a3b8', size: 14 }))))),
          k.row({ gap: '6px' }, kbd('↑'), kbd('↓'), k.text('to navigate', 12, { color: t.muted }), kbd('↵'), k.text('to open', 12, { color: t.muted })))));
  });
}

// 12. Boxes: things the size and shape of fields and buttons that aren't — an
// info box, a disabled field, a price box, a big status pill, a file chip, a
// share-link box with Copy, a dashed upload zone with a "browse" link and a
// greyed-out button.
function boxes() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Boxes — shaped like fields and buttons, but not', 1100, 780, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '20px' },
      k.text('Share “Q4 board deck”', 22, { fontWeight: 700 }),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('maybe', k.name('Share link', fld(k, { h: 40, value: 'https://deck.to/s/8f2k1m', lead: I.link, bg: t.soft, border: 'none', color: t.muted, w: '10px', style: { flexGrow: 1 } }))),
        k.is('button', k.name('Button/Copy', bx(k, 'Copy link', { h: 40, border: `1px solid ${t.line}`, lead: I.copy, isz: 14 })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Invite by email'),
        k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('email', k.name('Input', fld(k, { h: 40, ph: 'name@company.com', w: '10px', style: { flexGrow: 1 } }))),
          k.is('button', k.name('Button/Primary', bx(k, 'Invite', { h: 40, bg: t.primary, fg: '#ffffff', weight: 600 }))))),
      k.name('Info box', k.row({ height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' }, k.text('Anyone with the link can view', 14, { color: t.faint }), sp(k), k.icon('info', 16, t.faint))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.label('Workspace URL'),
          k.name('Input/Disabled', fld(k, { h: 40, value: 'northwind.deck.to', bg: '#f3f4f6', color: t.faint, trail: 'lock', style: { opacity: 0.6, cursor: 'not-allowed' } }))),
        k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.label('Price per seat'),
          k.name('Price', k.row({ height: '40px', paddingInline: '12px', gap: '6px', borderRadius: '8px', backgroundColor: '#eff6ff', alignSelf: 'stretch' }, k.text('$12', 16, { fontWeight: 700, color: '#1d4ed8' }), k.text('/ month', 13, { color: '#1d4ed8' }))))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.name('Status', bx(k, 'Awaiting approval', { h: 40, px: 16, r: 8, size: 14, border: '1px solid #fcd34d', bg: '#fffbeb', fg: '#92400e', lead: I.clock, weight: 600 })),
        k.name('File chip', bx(k, 'board-deck-v3.key  ·  18 MB', { h: 40, px: 14, r: 8, size: 13, border: `1px solid ${t.line}`, lead: I.file })),
        k.name('Button/Disabled', bx(k, 'Request access', { h: 40, px: 16, r: 8, bg: '#e5e7eb', fg: '#9ca3af', weight: 600, style: { cursor: 'not-allowed' } })),
        sp(k),
        k.is('button', k.name('Button/Secondary', bx(k, 'Done', { h: 40, px: 18, border: `1px solid ${t.line}`, weight: 600 })))),
      k.name('Dropzone', k.col({ height: '150px', gap: '8px', justifyContent: 'center', alignItems: 'center', borderRadius: '12px', border: `2px dashed ${t.line}`, backgroundColor: '#fafafa', alignSelf: 'stretch' },
        k.icon(I.upload, 24, t.muted),
        k.row({ gap: '4px' }, k.text('Drop a new version here, or', 14, { color: t.muted }), k.is('maybe', k.text('browse', 14, { color: t.primary, fontWeight: 600 }))),
        k.text('KEY, PDF or PPTX up to 200 MB', 12, { color: t.faint }))),
      k.name('Access list', k.col({ alignSelf: 'stretch', gap: '0px' },
        ...[['Ana Ruiz', 'ana@northwind.co', 'Owner'], ['Ben Ito', 'ben@northwind.co', 'Can edit']].map(([n, e, r]) => k.row({ height: '52px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
          av(k, n.split(' ').map((w) => w[0]).join(''), '#e0e7ff', '#3730a3', 32), k.col({ flexGrow: 1 }, k.text(n, 14, { fontWeight: 500 }), k.text(e, 12, { color: t.muted })),
          r === 'Owner' ? k.text('Owner', 13, { color: t.muted }) : k.is('maybe', k.name('Select/Role', bx(k, r, { h: 30, px: 10, r: 6, size: 13, trail: 'chevronDown', isz: 12 }))))))));
  });
}
