// Blind set 6: real-world screens. Checkout, settings, onboarding, a dashboard
// with a filter bar, a mobile sign-up, an empty state, a confirm modal, a chat
// composer, a pricing table, a cookie banner, a notes app with a floating
// button and a booking form. Ghost and text buttons, icon-only buttons, a FAB,
// underline-only fields, fields with icons, a textarea, select-like dropdowns,
// date fields and search fields, each drawn the way people draw them in Paper.
// Written without reading the detector.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

const I = {
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  minus: '<path d="M5 12h14" />',
  paperclip: '<path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l8.6-8.6a4 4 0 0 1 5.7 5.7l-8.6 8.6a2 2 0 0 1-2.9-2.9l8-7.9" />',
  smile: '<circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" />',
  mic: '<rect width="6" height="12" x="9" y="2" rx="3" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v3" />',
  arrowUp: '<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />',
  chart: '<path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" />',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />',
  hash: '<path d="M4 9h16" /><path d="M4 15h16" /><path d="M10 3 8 21" /><path d="M16 3l-2 18" />',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" />',
  google: '<path d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5a4.7 4.7 0 0 1-2 3.1v2.5h3.3c1.9-1.8 3-4.4 3-7.5Z" fill="#4285F4" stroke="none" /><path d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3v2.6A10 10 0 0 0 12 22Z" fill="#34A853" stroke="none" /><path d="M6.4 14a6 6 0 0 1 0-3.9V7.5H3a10 10 0 0 0 0 9Z" fill="#FBBC05" stroke="none" /><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.5l3.4 2.6C7.2 7.8 9.4 6 12 6Z" fill="#EA4335" stroke="none" />',
  cookie: '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" /><path d="M8.5 8.5v.01" /><path d="M16 15.5v.01" /><path d="M12 12v.01" /><path d="M11 17v.01" /><path d="M7 14v.01" />',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /><path d="M16 3.1a4 4 0 0 1 0 7.8" />',
  pen: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />',
  briefcase: '<rect width="20" height="14" x="2" y="7" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />',
  code: '<path d="m16 18 6-6-6-6" /><path d="m8 6-6 6 6 6" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  note: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z" /><path d="M15 3v6h6" />',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z" />',
};

type P = { bg?: string, fg?: string, h?: number, px?: number, r?: number, size?: number, weight?: number, border?: string, shadow?: string, lead?: string, trail?: string, ic?: string, gap?: number, w?: string, style?: object, iconSize?: number };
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
  words ? k.text(words, s, { color: fg, fontWeight: o.weight ?? 500 }) : '',
  o.trail ? k.icon(o.trail, is, o.ic ?? fg) : '');
}

type FO = { h?: number, w?: string, r?: number, bg?: string, border?: string, value?: string, ph?: string, lead?: string, trail?: string, size?: number, color?: string, px?: number, under?: string, extra?: string[], pre?: string[], style?: object, font?: string, shadow?: string };
function fieldBox(k: K, o: FO) {
  const t = k.t;
  const s = o.size ?? 14;
  const f = o.font ? { fontFamily: o.font } : {};
  const words = o.value ? k.text(o.value, s, { color: o.color ?? t.text, ...f }) : o.ph ? k.text(o.ph, s, { color: t.faint, ...f }) : '';
  const look = o.under ? { borderBottom: o.under } : { borderRadius: `${o.r ?? 8}px`, border: o.border ?? `1px solid ${t.line}`, backgroundColor: o.bg ?? t.field, ...(o.shadow ? { boxShadow: o.shadow } : {}) };
  return k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: `${o.px ?? (o.under ? 0 : 12)}px`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...look, ...(o.style ?? {}) },
    ...(o.pre ?? []), o.lead ? k.icon(o.lead, 16, t.muted) : '', words, k.box({ flexGrow: 1 }), ...(o.extra ?? []), o.trail ? k.icon(o.trail, 16, t.muted) : '');
}
// A textarea: words at the top, a grip or counter at the bottom.
function area(k: K, o: { h?: number, ph?: string, value?: string, r?: number, border?: string, bg?: string, counter?: string, grip?: boolean }) {
  const t = k.t;
  return k.col({ height: `${o.h ?? 96}px`, padding: '10px 12px', gap: '6px', borderRadius: `${o.r ?? 8}px`, border: o.border ?? `1px solid ${t.line}`, backgroundColor: o.bg ?? t.field, alignSelf: 'stretch', flexShrink: 0 },
    o.value ? k.text(o.value, 14, { whiteSpace: 'normal', lineHeight: '20px' }) : k.text(o.ph ?? '', 14, { color: t.faint, whiteSpace: 'normal' }),
    k.box({ flexGrow: 1 }),
    k.row({ alignSelf: 'stretch', justifyContent: 'flex-end', gap: '6px' }, o.counter ? k.text(o.counter, 12, { color: t.faint }) : '',
      o.grip ? k.icon('<path d="M21 3 3 21" /><path d="M21 12l-9 9" />', 10, t.faint) : ''));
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
const lab = (k: K, words: string, field: string, hint = '') => k.col({ gap: '6px', alignSelf: 'stretch', flexGrow: 1, flexBasis: '0px' }, k.text(words, 13, { fontWeight: 500 }), field, hint ? k.text(hint, 12, { color: k.t.muted }) : '');

export const blind = () => [
  checkout(), settings(), onboarding(), dashboard(), signUp(), emptyState(), confirmModal(), chat(), pricing(), cookies(), notes(), booking(),
];

// 1. Checkout: contact email, card number with a brand mark, expiry and CVC,
// a country select, a promo field with an Apply ghost button, "Back to cart"
// as a text link and the Pay button.
function checkout() {
  return frame('Checkout — card details and order summary', 1200, 860, themes.light, (k) => {
    const t = k.t;
    const line = (name: string, qty: string, price: string) => k.row({ gap: '12px', alignSelf: 'stretch' },
      k.box({ position: 'relative', width: '56px', height: '56px', borderRadius: '8px', backgroundColor: '#f3f4f6', border: `1px solid ${t.line}`, flexShrink: 0 },
        k.name('Badge', pill(k, qty, { bg: '#6b7280', fg: '#ffffff', h: 20, px: 6, size: 11, weight: 700, style: { position: 'absolute', right: '-8px', top: '-8px' } }))),
      k.text(name, 14, { fontWeight: 500 }), spacer(k), k.text(price, 14, { fontWeight: 500 }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ flexGrow: 1, padding: '40px 56px', gap: '18px' },
        k.row({ gap: '8px' }, k.text('Ember & Oak', 20, { fontWeight: 700 })),
        k.row({ gap: '6px' }, ...['Cart', '›', 'Information', '›', 'Payment'].map((w, i) => k.text(w, 12, { color: i === 4 ? t.text : t.muted, fontWeight: i === 4 ? 600 : 400 }))),
        k.is('button', k.name('Button/Express', k.row({ height: '48px', alignSelf: 'stretch', justifyContent: 'center', gap: '6px', borderRadius: '8px', backgroundColor: '#000000' }, k.icon('lock', 16, '#ffffff'), k.text('Express checkout', 16, { color: '#ffffff', fontWeight: 600 })))),
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), k.text('OR', 12, { color: t.muted }), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })),
        k.row({ alignSelf: 'stretch' }, k.text('Contact', 18, { fontWeight: 600 }), spacer(k), k.is('maybe', k.text('Log in', 13, { color: t.primary, textDecoration: 'underline' }))),
        k.is('email', k.name('Input/Email', fieldBox(k, { h: 46, ph: 'Email', size: 15 }))),
        k.checkbox('Email me with news and offers', true),
        k.text('Payment', 18, { fontWeight: 600 }),
        k.text('All transactions are secure and encrypted.', 13, { color: t.muted }),
        k.col({ padding: '16px', gap: '12px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#fafafa', alignSelf: 'stretch' },
          k.is('field', k.name('Input/Card number', fieldBox(k, { h: 46, ph: 'Card number', size: 15, extra: [
            k.row({ width: '34px', height: '22px', borderRadius: '4px', backgroundColor: '#1a1f71', justifyContent: 'center' }, k.text('VISA', 9, { color: '#fff', fontWeight: 800, lineHeight: '12px' })),
            k.row({ width: '34px', height: '22px', borderRadius: '4px', backgroundColor: '#f3f4f6', justifyContent: 'center' }, k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#eb001b' }), k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#f79e1b', marginLeft: '-5px' }))] }))),
          k.row({ gap: '12px', alignSelf: 'stretch' },
            k.is('field', k.name('Input/Expiry', fieldBox(k, { h: 46, ph: 'Expiration date (MM / YY)', size: 15, style: { flexGrow: 1, flexBasis: '0px' } }))),
            k.is('field', k.name('Input/CVC', fieldBox(k, { h: 46, ph: 'Security code', size: 15, trail: 'info', style: { flexGrow: 1, flexBasis: '0px' } })))),
          k.is('field', k.name('Input/Name', fieldBox(k, { h: 46, ph: 'Name on card', size: 15 })))),
        k.is('maybe', k.name('Select/Country', k.col({ height: '52px', paddingInline: '12px', justifyContent: 'center', gap: '1px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch', position: 'relative' },
          k.text('Country/Region', 11, { color: t.muted }), k.text('United Kingdom', 15),
          k.icon('chevronDown', 16, t.muted, { position: 'absolute', right: '12px', top: '18px' })))),
        k.row({ gap: '16px', alignSelf: 'stretch', paddingTop: '6px' },
          k.is('maybe', k.row({ gap: '6px' }, k.icon('chevronRight', 14, t.primary, { transform: 'rotate(180deg)' }), k.text('Return to information', 14, { color: t.primary }))),
          spacer(k),
          k.is('button', k.name('Button/Primary', k.primary('Pay now', { h: 52, w: '200px', size: 16, weight: 600, lead: 'lock' }))))),
      k.col({ width: '460px', padding: '40px 40px', gap: '16px', backgroundColor: '#f5f5f5', borderLeft: `1px solid ${t.line}` },
        line('Ceramic pour-over', '1', '£38.00'), line('Single origin, 250g', '2', '£24.00'), line('Gooseneck kettle', '1', '£64.00'),
        k.row({ gap: '10px', alignSelf: 'stretch', paddingTop: '6px' },
          k.is('field', k.name('Input', fieldBox(k, { h: 46, ph: 'Discount code or gift card', style: { flexGrow: 1 } }))),
          k.is('button', k.name('Button/Secondary', pill(k, 'Apply', { h: 46, px: 18, r: 8, size: 14, weight: 600, bg: '#e5e5e5', fg: '#737373' })))),
        ...[['Subtotal', '£126.00'], ['Shipping', 'Free']].map(([a, b]) => k.row({ alignSelf: 'stretch' }, k.text(a, 14), spacer(k), k.text(b, 14))),
        k.row({ alignSelf: 'stretch', paddingTop: '6px' }, k.text('Total', 18, { fontWeight: 700 }), spacer(k), k.text('GBP', 12, { color: t.muted, marginRight: '6px' }), k.text('£126.00', 20, { fontWeight: 700 }))));
  });
}

// 2. Settings: name and username fields (one with a prefix), a bio textarea
// with a counter, a timezone select, a photo with Upload and Remove buttons,
// a danger zone, and Save / Cancel in a sticky footer.
function settings() {
  return frame('Settings — profile form and danger zone', 1100, 860, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '32px', gap: '24px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Acme', 16, { fontWeight: 800 }), k.tabs(['Profile', 'Account', 'Billing', 'Team'], 0), spacer(k)),
      k.col({ padding: '28px 32px', gap: '20px', width: '720px' },
        k.col({ gap: '4px' }, k.text('Profile', 20, { fontWeight: 700 }), k.text('This is how others see you on the site.', 14, { color: t.muted })),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          av(k, 'PS', '#c7d2fe', '#3730a3', 64),
          k.is('button', k.name('Button/Secondary/Small', k.outline('Upload new photo', { h: 34, lead: I.download }))),
          k.is('button', k.name('Button/Ghost/Small', k.ghost('Remove', { h: 34 })))),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          lab(k, 'First name', k.is('field', k.name('Input', fieldBox(k, { value: 'Pratik' })))),
          lab(k, 'Last name', k.is('field', k.name('Input', fieldBox(k, { value: 'Singh' }))))),
        lab(k, 'Username', k.is('field', k.name('Input/Prefix', k.row({ height: '40px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch', overflow: 'clip' },
          k.row({ height: '40px', paddingInline: '12px', backgroundColor: '#f9fafb', borderRight: `1px solid ${t.line}` }, k.text('acme.com/', 14, { color: t.muted })),
          k.row({ paddingInline: '12px', flexGrow: 1 }, k.text('pratik', 14))))), 'You can change this once every 30 days.'),
        lab(k, 'Bio', k.is('field', k.name('Textarea', area(k, { h: 104, value: 'Designer at Acme. I make the tools people use to make things.', counter: '62 / 160', grip: true })))),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          lab(k, 'Timezone', k.is('maybe', k.name('Select', fieldBox(k, { value: '(GMT+00:00) London', trail: 'chevronsUpDown' })))),
          lab(k, 'Language', k.is('maybe', k.name('Select', fieldBox(k, { lead: 'globe', value: 'English (UK)', trail: 'chevronDown' }))))),
        k.col({ padding: '16px', gap: '12px', borderRadius: '10px', border: '1px solid #fecaca', alignSelf: 'stretch' },
          k.row({ gap: '16px', alignSelf: 'stretch' },
            k.col({ gap: '2px', flexGrow: 1 }, k.text('Delete account', 14, { fontWeight: 600 }), k.text('This removes your profile and every file you own.', 13, { color: t.muted })),
            k.is('button', k.name('Button/Destructive/Outline', pill(k, 'Delete account', { h: 36, px: 14, r: 8, size: 14, weight: 500, fg: '#dc2626', border: '1px solid #fca5a5', bg: '#ffffff' })))))),
      spacer(k),
      k.row({ height: '64px', paddingInline: '32px', gap: '10px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch', backgroundColor: '#ffffff' },
        k.text('You have unsaved changes', 13, { color: t.muted }), spacer(k),
        k.is('button', k.name('Button/Ghost', k.ghost('Cancel', { h: 36 }))),
        k.is('button', k.name('Button/Primary', k.primary('Save changes', { h: 36 })))));
  });
}

// 3. Mobile onboarding: role cards with icons (one selected), a back arrow
// with no box, a "Skip" text button, a progress bar and Continue.
function onboarding() {
  return frame('Onboarding — what describes you, mobile', 390, 844, themes.light, (k) => {
    const t = k.t;
    const role = (ic: string, words: string, sub: string, sel = false) => k.name('Option card', k.row({ height: '72px', paddingInline: '16px', gap: '14px', borderRadius: '14px', alignSelf: 'stretch', border: sel ? `2px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: sel ? '#eff6ff' : '#ffffff' },
      k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '10px', backgroundColor: sel ? '#dbeafe' : t.soft, flexShrink: 0 }, k.icon(ic, 20, sel ? t.primary : t.text)),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(words, 15, { fontWeight: 600 }), k.text(sub, 12, { color: t.muted })),
      k.box({ width: '20px', height: '20px', borderRadius: '999px', border: sel ? `6px solid ${t.primary}` : `1.5px solid ${t.faint}`, flexShrink: 0 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '56px 20px 34px', gap: '20px' },
      k.row({ alignSelf: 'stretch', gap: '12px' },
        k.is('maybe', k.icon('arrowLeft', 22, t.text)),
        k.box({ flexGrow: 1, height: '6px', borderRadius: '999px', backgroundColor: t.soft }, k.box({ width: '50%', height: '6px', borderRadius: '999px', backgroundColor: t.primary })),
        k.is('maybe', k.text('Skip', 15, { color: t.muted, fontWeight: 500 }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('What describes you best?', 26, { fontWeight: 700, whiteSpace: 'normal' }), k.text('We’ll tailor your templates to it.', 15, { color: t.muted })),
      role(I.pen, 'Designer', 'Product, brand or UX'), role(I.code, 'Engineer', 'Front end, back end or mobile', true), role(I.briefcase, 'Founder', 'Running a company'), role(I.users, 'Team lead', 'Managing a group'),
      spacer(k),
      k.is('button', k.name('Button/Primary/Block', k.primary('Continue', { h: 54, radius: 14, w: '100%', size: 16, weight: 600 }))),
      k.row({ alignSelf: 'stretch', justifyContent: 'center', gap: '4px' }, k.text('Already have an account?', 14, { color: t.muted }), k.is('maybe', k.text('Sign in', 14, { color: t.primary, fontWeight: 600 }))));
  });
}

// 4. A dashboard with a filter bar: a search with a ⌘K hint, a date range
// trigger, status filter chips, a "More filters" button, Export and New report,
// stat cards with trend tags and icon-only buttons in a table.
function dashboard() {
  const slate: Theme = { ...themes.light, bg: '#f8fafc', primary: '#4f46e5' };
  return frame('Dashboard — filter bar and table', 1280, 820, slate, (k) => {
    const t = k.t;
    const stat = (label: string, value: string, delta: string, up: boolean) => k.name('Card', k.col({ flexGrow: 1, flexBasis: '0px', padding: '16px', gap: '8px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
      k.text(label, 13, { color: t.muted }), k.row({ gap: '10px' }, k.text(value, 26, { fontWeight: 700 }),
        k.name('Tag', pill(k, delta, { bg: up ? '#dcfce7' : '#fee2e2', fg: up ? '#15803d' : '#b91c1c', h: 22, size: 12, weight: 600 })))));
    const nav = (ic: string, words: string, sel = false) => k.row({ height: '36px', paddingInline: '10px', gap: '10px', borderRadius: '8px', alignSelf: 'stretch', ...(sel ? { backgroundColor: '#eef2ff' } : {}) },
      k.icon(ic, 16, sel ? t.primary : t.muted), k.text(words, 14, { color: sel ? t.primary : t.text, fontWeight: sel ? 600 : 500 }));
    const tr = (name: string, owner: string, st: string, stc: [string, string], date: string) => k.row({ height: '52px', paddingInline: '16px', gap: '16px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text(name, 14, { fontWeight: 500, width: '280px' }), k.text(owner, 14, { color: t.muted, width: '180px' }),
      k.row({ width: '140px' }, k.name('Status', pill(k, st, { bg: stc[1], fg: stc[0], h: 22, size: 12, weight: 600 }))), k.text(date, 14, { color: t.muted, width: '140px' }), spacer(k),
      k.is('maybe', iconBtn(k, I.download, { box: 30 })), k.is('maybe', iconBtn(k, 'more', { box: 30 })));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '232px', padding: '20px 12px', gap: '2px', backgroundColor: '#ffffff', borderRight: `1px solid ${t.line}` },
        k.text('Northstar', 16, { fontWeight: 800, padding: '0 10px 16px' }),
        nav('home', 'Overview'), nav(I.chart, 'Reports', true), nav(I.folder, 'Projects'), nav(I.users, 'Customers'), nav('settings', 'Settings')),
      k.col({ flexGrow: 1, padding: '24px 28px', gap: '18px' },
        k.row({ gap: '10px', alignSelf: 'stretch' },
          k.text('Reports', 22, { fontWeight: 700 }), spacer(k),
          k.is('button', k.name('Button/Secondary', k.outline('Export', { h: 36, lead: I.download }))),
          k.is('button', k.name('Button/Primary', k.primary('New report', { h: 36, lead: 'plus' })))),
        k.row({ gap: '16px', alignSelf: 'stretch' }, stat('Revenue', '$84.2k', '+12.4%', true), stat('Active users', '12,408', '+3.1%', true), stat('Churn', '2.4%', '−0.6%', false), stat('NPS', '48', '+4', true)),
        k.name('Filter bar', k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('search', k.name('Search', fieldBox(k, { w: '300px', h: 36, lead: 'search', ph: 'Search reports…', bg: '#ffffff', extra: [
            k.row({ height: '20px', paddingInline: '5px', borderRadius: '4px', border: `1px solid ${t.line}`, backgroundColor: t.soft }, k.text('⌘K', 11, { color: t.muted, fontFamily: MONO, lineHeight: '14px' }))] }))),
          k.is('maybe', k.name('Date range', pill(k, 'Dec 1 – Dec 7, 2026', { h: 36, px: 12, r: 8, size: 14, border: `1px solid ${t.line}`, bg: '#ffffff', lead: 'calendar', trail: 'chevronDown', ic: t.muted }))),
          k.box({ width: '1px', height: '24px', backgroundColor: t.line, marginInline: '4px' }),
          ...[['All', true], ['Draft', false], ['Shared', false], ['Archived', false]].map(([w, sel]) => k.name('Chip', pill(k, w as string, { h: 30, px: 12, size: 13, bg: sel ? '#eef2ff' : '#ffffff', fg: sel ? t.primary : t.text, border: sel ? `1px solid #c7d2fe` : `1px solid ${t.line}` }))),
          spacer(k),
          k.is('button', k.name('Button/Ghost', pill(k, 'More filters', { h: 36, px: 12, r: 8, size: 14, lead: 'filter', ic: t.muted }))))),
        k.col({ borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' },
          k.row({ height: '40px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch' }, ...[['Report', '280px'], ['Owner', '180px'], ['Status', '140px'], ['Updated', '140px']].map(([w, width]) => k.text(w, 12, { width, color: t.muted, fontWeight: 600 }))),
          tr('Weekly revenue', 'Ana Martins', 'Shared', ['#4338ca', '#e0e7ff'], 'Today'),
          tr('Cohort retention', 'Leo Park', 'Draft', ['#475569', '#f1f5f9'], 'Yesterday'),
          tr('Q4 board metrics', 'Sara Ito', 'Shared', ['#4338ca', '#e0e7ff'], 'Dec 2'),
          tr('Support SLA', 'Omar Haddad', 'Archived', ['#92400e', '#fef3c7'], 'Nov 18'))));
  });
}

// 5. A mobile sign-up with underline-only fields: name, email, a password with
// an eye, a terms checkbox, Create account, a Google button and a text link.
function signUp() {
  const sand: Theme = { ...themes.warm, font: 'Inter, Arial, sans-serif', primary: '#1c1917' };
  return frame('Sign up — underline fields, mobile', 390, 844, sand, (k) => {
    const t = k.t;
    const under = `1.5px solid ${t.line}`;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '64px 28px 34px', gap: '22px' },
      k.text('Create your account', 30, { fontWeight: 700, whiteSpace: 'normal' }),
      k.text('Start your 14-day trial. No card needed.', 15, { color: t.muted }),
      k.col({ gap: '4px', alignSelf: 'stretch' }, k.text('FULL NAME', 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.08em' }),
        k.is('field', k.name('Input/Underline', fieldBox(k, { h: 40, under, value: 'Ana Martins', size: 16 })))),
      k.col({ gap: '4px', alignSelf: 'stretch' }, k.text('EMAIL', 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.08em' }),
        k.is('email', k.name('Input/Underline', fieldBox(k, { h: 40, under: `2px solid ${t.text}`, ph: 'you@company.com', size: 16 })))),
      k.col({ gap: '4px', alignSelf: 'stretch' }, k.text('PASSWORD', 11, { color: t.muted, fontWeight: 600, letterSpacing: '0.08em' }),
        k.is('password', k.name('Input/Underline', fieldBox(k, { h: 40, under, value: '••••••••••', size: 16, extra: [k.is('eye', k.icon('eye', 18, t.muted))] }))),
        k.text('At least 8 characters, one number.', 12, { color: t.muted })),
      k.checkbox('I agree to the Terms and Privacy Policy', false),
      k.is('button', k.name('Button/Primary/Block', k.primary('Create account', { h: 52, radius: 999, w: '100%', size: 16, weight: 600 }))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), k.text('or', 13, { color: t.muted }), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })),
      k.is('button', k.name('Button/Social', pill(k, 'Continue with Google', { h: 52, r: 999, w: '100%', size: 16, weight: 500, border: `1px solid ${t.line}`, bg: '#ffffff', lead: I.google, iconSize: 18, gap: 10 }))),
      spacer(k),
      k.row({ alignSelf: 'stretch', justifyContent: 'center', gap: '4px' }, k.text('Have an account?', 14, { color: t.muted }), k.is('maybe', k.text('Log in', 14, { fontWeight: 600, textDecoration: 'underline' }))));
  });
}

// 6. An empty state: an illustration made of shapes, a headline, a primary
// call to action, a secondary ghost one and a "Learn more" link.
function emptyState() {
  return frame('Empty state — no projects yet', 1000, 660, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '24px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Projects', 16, { fontWeight: 600 }), spacer(k),
        k.is('search', k.name('Search', fieldBox(k, { w: '220px', h: 34, lead: 'search', ph: 'Search', bg: t.soft, border: '1px solid transparent' })))),
      k.col({ flexGrow: 1, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', gap: '14px' },
        k.name('Illustration', k.box({ position: 'relative', width: '160px', height: '120px' },
          k.box({ position: 'absolute', left: '20px', top: '24px', width: '120px', height: '84px', borderRadius: '12px', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe' }),
          k.box({ position: 'absolute', left: '36px', top: '8px', width: '88px', height: '24px', borderRadius: '8px 8px 0 0', backgroundColor: '#c7d2fe' }),
          k.row({ position: 'absolute', left: '62px', top: '48px', width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#4f46e5' }, k.icon('plus', 18, '#ffffff')))),
        k.text('No projects yet', 20, { fontWeight: 700 }),
        k.text('Projects keep your files, people and tasks in one place.', 15, { color: t.muted }),
        k.row({ gap: '10px', paddingTop: '6px' },
          k.is('button', k.name('Button/Primary', k.primary('Create project', { h: 40, lead: 'plus' }))),
          k.is('button', k.name('Button/Secondary', k.soft('Import from CSV', { h: 40, lead: 'upload' })))),
        k.is('maybe', k.row({ gap: '4px' }, k.text('Learn more about projects', 13, { color: t.primary }), k.icon('arrowRight', 13, t.primary)))));
  });
}

// 7. A confirm modal over a dimmed page: a close X, a warning icon in a circle,
// a "type the name" field, Cancel and Delete.
function confirmModal() {
  return frame('Modal — delete with confirmation', 1000, 700, themes.light, (k) => {
    const t = k.t;
    const bgRow = (w: string) => k.row({ height: '48px', paddingInline: '16px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text(w, 14), spacer(k),
      k.is('maybe', k.name('Button', pill(k, 'Open', { h: 30, px: 12, r: 6, size: 13, border: `1px solid ${t.line}` }))));
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch' },
      k.col({ padding: '24px', gap: '0px' }, k.text('Repositories', 20, { fontWeight: 700, paddingBottom: '16px' }), bgRow('acme/web'), bgRow('acme/api'), bgRow('acme/mobile'), bgRow('acme/infra')),
      k.name('Overlay', k.box({ position: 'absolute', left: '0px', top: '0px', width: '1000px', height: '700px', backgroundColor: 'rgba(15,23,42,0.5)' })),
      k.name('Dialog', k.col({ position: 'absolute', left: '280px', top: '170px', width: '440px', padding: '24px', gap: '16px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' },
        k.row({ alignSelf: 'stretch', alignItems: 'flex-start' },
          k.row({ width: '44px', height: '44px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#fee2e2' }, k.icon(I.alert, 22, '#dc2626')),
          spacer(k),
          k.is('maybe', k.name('Close', iconBtn(k, 'x', { box: 28, size: 18 })))),
        k.text('Delete acme/web?', 18, { fontWeight: 700 }),
        para(k, 'This deletes the repository, its 1,204 commits and 18 open pull requests. You can’t undo this.', 14),
        k.col({ gap: '6px', alignSelf: 'stretch' },
          k.row({ gap: '4px' }, k.text('Type', 13), k.text('acme/web', 13, { fontFamily: MONO, fontWeight: 600 }), k.text('to confirm', 13)),
          k.is('field', k.name('Input', fieldBox(k, { value: 'acme/w', font: MONO, border: `1px solid ${t.primary}`, shadow: '0 0 0 3px rgba(37,99,235,0.2)', extra: [] })))),
        k.row({ gap: '10px', alignSelf: 'stretch', justifyContent: 'flex-end', paddingTop: '4px' },
          k.is('button', k.name('Button/Secondary', k.outline('Cancel', { h: 40 }))),
          k.is('button', k.name('Button/Destructive', k.danger('Delete repository', { h: 40 })))))));
  });
}

// 8. A chat with a composer: bubbles, reactions, and a composer box (the field)
// holding a plus button, emoji and mic icons and a round send button.
function chat() {
  const ink: Theme = { ...themes.dark, bg: '#0f1115', field: '#171a21', soft: '#1d2129', line: '#2a2f39', primary: '#5865f2' };
  return frame('Chat — composer with send button', 900, 740, ink, (k) => {
    const t = k.t;
    const msg = (i: string, c: string, who: string, when: string, words: string, react = '') => k.row({ gap: '12px', alignItems: 'flex-start', alignSelf: 'stretch' },
      av(k, i, c, '#ffffff', 38),
      k.col({ gap: '4px', flexGrow: 1, flexShrink: 1 },
        k.row({ gap: '8px' }, k.text(who, 15, { fontWeight: 600 }), k.text(when, 12, { color: t.faint })),
        k.text(words, 15, { color: t.muted, whiteSpace: 'normal' }),
        react ? k.row({ gap: '6px', paddingTop: '2px' },
          k.name('Reaction', pill(k, react, { h: 24, px: 8, size: 12, bg: 'rgba(88,101,242,0.18)', border: '1px solid #5865f2', fg: '#c9cdfb' })),
          k.name('Reaction', pill(k, '👀 2', { h: 24, px: 8, size: 12, bg: t.soft, fg: t.muted }))) : ''));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '52px', paddingInline: '20px', gap: '10px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.icon(I.hash, 18, t.faint), k.text('design', 16, { fontWeight: 600 }), k.text('Critiques and reviews', 13, { color: t.faint }), spacer(k),
        k.is('maybe', iconBtn(k, I.phone, { box: 32, color: t.muted })), k.is('maybe', iconBtn(k, I.users, { box: 32, color: t.muted })),
        k.is('search', k.name('Search', fieldBox(k, { w: '180px', h: 28, r: 6, lead: 'search', ph: 'Search', bg: '#0b0c10', border: '1px solid transparent', size: 13 })))),
      k.col({ flexGrow: 1, padding: '20px', gap: '20px', justifyContent: 'flex-end', alignSelf: 'stretch' },
        msg('AM', '#b45309', 'Ana', 'Today at 10:02', 'Pushed the new nav. Can someone check the hover states on dark?', '🔥 4'),
        msg('LP', '#1d4ed8', 'Leo', 'Today at 10:05', 'Looks good. The selected item is a bit low contrast against the sidebar though.'),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: '#f23f43' }), k.name('Badge', pill(k, 'NEW', { bg: '#f23f43', fg: '#ffffff', h: 16, px: 4, r: 4, size: 10, weight: 700 })))),
      k.row({ padding: '0 20px 20px', alignSelf: 'stretch' },
        k.is('field', k.name('Composer', k.row({ minHeight: '52px', paddingInline: '8px', gap: '6px', borderRadius: '12px', backgroundColor: '#1d2129', alignSelf: 'stretch', flexGrow: 1 },
          k.is('button', k.name('Icon button', iconBtn(k, 'plus', { box: 32, r: 999, bg: '#4e5058', color: '#1d2129', size: 18 }))),
          k.is('maybe', k.name('Message input', k.row({ height: '52px', flexGrow: 1, paddingInline: '6px' }, k.text('Message #design', 15, { color: t.faint })))),
          k.is('maybe', iconBtn(k, I.smile, { box: 32, color: t.muted, size: 20 })),
          k.is('maybe', iconBtn(k, I.mic, { box: 32, color: t.muted, size: 20 })),
          k.is('button', k.name('Send', iconBtn(k, I.arrowUp, { box: 36, r: 999, bg: t.primary, color: '#ffffff', size: 18 })))))),
      ));
  });
}

// 9. A pricing table: a monthly / yearly segmented with a "Save 20%" tag, three
// plans with a "Most popular" badge, Get started / Start trial / Contact sales,
// and feature lists with checks.
function pricing() {
  return frame('Pricing — three plans', 1200, 820, themes.light, (k) => {
    const t = k.t;
    const feat = (w: string, on = true) => k.row({ gap: '10px' }, k.icon(on ? 'check' : 'x', 16, on ? '#16a34a' : t.faint), k.text(w, 14, { color: on ? t.text : t.faint }));
    const plan = (name: string, price: string, blurb: string, cta: string, feats: [string, boolean][], hot = false) => k.name('Card/Plan', k.col({ width: '340px', padding: '28px', gap: '16px', borderRadius: '16px', flexShrink: 0, position: 'relative',
      ...(hot ? { border: `2px solid ${t.primary}`, boxShadow: '0 20px 40px rgba(37,99,235,0.15)' } : { border: `1px solid ${t.line}` }) },
      hot ? k.name('Badge', pill(k, 'Most popular', { bg: t.primary, fg: '#ffffff', h: 28, px: 12, size: 12, weight: 600, style: { position: 'absolute', left: '112px', top: '-14px' } })) : '',
      k.text(name, 16, { fontWeight: 600 }),
      k.row({ gap: '4px', alignItems: 'flex-end' }, k.text(price, 40, { fontWeight: 800, lineHeight: '44px' }), k.text('/ month', 14, { color: t.muted, paddingBottom: '6px' })),
      para(k, blurb, 14),
      cta,
      rule(k),
      ...feats.map(([w, on]) => feat(w, on))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', padding: '48px 0', gap: '20px' },
      k.text('Simple pricing that scales', 36, { fontWeight: 800, letterSpacing: '-0.02em' }),
      k.text('Every plan includes unlimited viewers.', 16, { color: t.muted }),
      k.row({ gap: '10px' },
        k.name('Segmented', k.row({ padding: '4px', borderRadius: '999px', backgroundColor: t.soft },
          k.row({ height: '34px', paddingInline: '18px', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }, k.text('Monthly', 14, { fontWeight: 600 })),
          k.row({ height: '34px', paddingInline: '18px', borderRadius: '999px' }, k.text('Yearly', 14, { fontWeight: 600, color: t.muted })))),
        k.name('Tag', pill(k, 'Save 20%', { bg: '#dcfce7', fg: '#15803d', h: 24, size: 12, weight: 600 }))),
      k.row({ gap: '24px', alignItems: 'flex-start', paddingTop: '16px' },
        plan('Starter', '$0', 'For trying it out on a side project.', k.is('button', k.name('Button/Secondary/Block', k.outline('Get started', { h: 44, w: '100%' }))),
          [['3 projects', true], ['1 GB storage', true], ['Community support', true], ['Custom domains', false]]),
        plan('Pro', '$24', 'For small teams shipping every week.', k.is('button', k.name('Button/Primary/Block', k.primary('Start free trial', { h: 44, w: '100%' }))),
          [['Unlimited projects', true], ['100 GB storage', true], ['Email support', true], ['Custom domains', true]], true),
        plan('Enterprise', 'Custom', 'For companies with security reviews.', k.is('button', k.name('Button/Ghost/Block', pill(k, 'Contact sales', { h: 44, w: '100%', r: 8, size: 14, weight: 500, trail: 'arrowRight' }))),
          [['SSO and SCIM', true], ['Audit log', true], ['99.99% uptime SLA', true], ['Dedicated manager', true]])));
  });
}

// 10. A cookie banner over an article: Accept all, Reject all, Customize as a
// text button, a "Cookie policy" link and a close X.
function cookies() {
  return frame('Article — cookie banner', 1200, 760, themes.light, (k) => {
    const t = k.t;
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch' },
      k.col({ alignSelf: 'stretch' },
        k.row({ height: '64px', paddingInline: '40px', gap: '28px', borderBottom: `1px solid ${t.line}` },
          k.text('The Ledger', 22, { fontWeight: 800, fontFamily: 'Georgia, serif' }), ...['World', 'Business', 'Tech', 'Culture'].map((w) => k.text(w, 14)), spacer(k),
          k.is('maybe', iconBtn(k, 'search', { box: 36, color: t.text, size: 18 })),
          k.is('button', k.name('Button/Primary', pill(k, 'Subscribe', { h: 36, px: 16, r: 4, size: 14, weight: 600, bg: '#b91c1c', fg: '#ffffff' })))),
        k.col({ width: '720px', padding: '40px 0', gap: '16px', alignSelf: 'center' },
          k.name('Tag', pill(k, 'TECHNOLOGY', { bg: '#fee2e2', fg: '#b91c1c', h: 22, r: 2, size: 11, weight: 700, style: { alignSelf: 'flex-start' } })),
          k.text('The quiet return of the paper notebook', 40, { fontWeight: 700, fontFamily: 'Georgia, serif', whiteSpace: 'normal', lineHeight: '48px' }),
          k.row({ gap: '10px' }, av(k, 'JW', '#e5e7eb', '#374151', 32), k.text('By Jo Whitfield · 6 min read', 14, { color: t.muted })),
          para(k, 'Sales of paper notebooks have grown for the fourth year running, and the people buying them are the ones you would least expect: software engineers, product managers and designers who spend all day on screens.', 18, { color: t.text, lineHeight: '30px', fontFamily: 'Georgia, serif' }))),
      k.name('Cookie banner', k.row({ position: 'absolute', left: '24px', right: '24px', bottom: '24px', padding: '20px 24px', gap: '24px', borderRadius: '14px', backgroundColor: '#111827', boxShadow: '0 16px 48px rgba(0,0,0,0.3)' },
        k.icon(I.cookie, 28, '#fbbf24'),
        k.col({ gap: '4px', flexGrow: 1, flexShrink: 1 },
          k.text('We use cookies', 15, { color: '#ffffff', fontWeight: 600 }),
          k.row({ gap: '4px', flexWrap: 'wrap' }, k.text('We use them to measure traffic and show relevant ads. Read our', 13, { color: '#9ca3af' }), k.is('maybe', k.text('Cookie policy', 13, { color: '#ffffff', textDecoration: 'underline' })))),
        k.is('maybe', k.text('Customize', 14, { color: '#ffffff', fontWeight: 600 })),
        k.is('button', k.name('Button/Secondary', pill(k, 'Reject all', { h: 40, px: 16, r: 8, size: 14, weight: 600, fg: '#ffffff', border: '1px solid #4b5563' }))),
        k.is('button', k.name('Button/Primary', pill(k, 'Accept all', { h: 40, px: 16, r: 8, size: 14, weight: 600, fg: '#111827', bg: '#ffffff' }))),
        k.is('maybe', iconBtn(k, 'x', { box: 28, color: '#9ca3af', size: 16 })))));
  });
}

// 11. A notes app on a phone: a pill search field, folder chips, note cards,
// a floating action button and a bottom tab bar.
function notes() {
  return frame('Notes — search and floating button, mobile', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const note = (title: string, body: string, when: string, tag: string) => k.name('Note', k.col({ padding: '14px', gap: '6px', borderRadius: '14px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
      k.text(title, 16, { fontWeight: 600 }), para(k, body, 14),
      k.row({ gap: '8px' }, k.text(when, 12, { color: t.faint }), k.name('Tag', pill(k, tag, { bg: t.soft, fg: t.muted, h: 20, size: 11 })))));
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch' },
      k.col({ padding: '54px 16px 0', gap: '14px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Notes', 34, { fontWeight: 700 }), spacer(k), k.is('maybe', k.text('Edit', 17, { color: t.primary }))),
        k.is('search', k.name('Search bar', fieldBox(k, { h: 36, r: 10, lead: 'search', ph: 'Search', bg: '#e3e3e8', border: '1px solid transparent', size: 17, extra: [k.icon(I.mic, 16, t.muted)] }))),
        k.row({ gap: '8px' }, ...['All', 'Work', 'Ideas', 'Recipes'].map((w, i) => k.name('Chip', pill(k, w, { h: 30, px: 14, size: 14, bg: i === 0 ? '#000000' : '#ffffff', fg: i === 0 ? '#ffffff' : t.text })))),
        note('Launch checklist', 'Press kit, changelog, update the pricing page, email the beta list…', '9:12', 'Work'),
        note('Sourdough, take 3', 'Feed at 8pm. 78% hydration this time, longer cold proof.', 'Yesterday', 'Recipes'),
        note('Gift ideas', 'Mum: the blue scarf. Leo: the Japanese knife set.', 'Mon', 'Ideas')),
      k.is('button', k.name('FAB', k.row({ position: 'absolute', right: '20px', bottom: '104px', width: '60px', height: '60px', justifyContent: 'center', borderRadius: '18px', backgroundColor: '#ffcc00', boxShadow: '0 8px 20px rgba(0,0,0,0.2)' },
        k.icon(I.pen, 24, '#000000')))),
      k.row({ position: 'absolute', left: '0px', bottom: '0px', width: '390px', height: '84px', paddingTop: '8px', alignItems: 'flex-start', justifyContent: 'space-around', backgroundColor: 'rgba(249,249,249,0.94)', borderTop: `1px solid ${t.line}` },
        ...[[I.note, 'Notes', true], [I.folder, 'Folders', false], ['settings', 'Settings', false]].map(([ic, w, sel]) => k.col({ gap: '2px', alignItems: 'center', width: '80px' }, k.icon(ic as string, 24, sel ? t.primary : t.muted), k.text(w as string, 10, { color: sel ? t.primary : t.muted })))));
  });
}

// 12. A table booking form: a date field with a calendar icon, a time select,
// a guests stepper, a phone field with a country code, a notes textarea with
// a placeholder only, and Book table.
function booking() {
  return frame('Booking — date, time, guests and notes', 480, 860, themes.warm, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '18px' },
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('button', k.name('Icon button', iconBtn(k, 'arrowLeft', { box: 36, r: 999, border: `1px solid ${t.line}`, color: t.text, size: 18 }))),
        k.text('Reserve a table', 20, { fontWeight: 700 })),
      k.col({ gap: '2px' }, k.text('Osteria Lupa', 26, { fontWeight: 700 }), k.text('Italian · £££ · Soho', 14, { color: t.muted })),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        lab(k, 'Date', k.is('field', k.name('Input/Date', fieldBox(k, { value: '24/12/2026', trail: 'calendar', h: 44, r: 10 })))),
        lab(k, 'Time', k.is('maybe', k.name('Select', fieldBox(k, { value: '19:30', lead: I.clock, trail: 'chevronDown', h: 44, r: 10 }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Guests', 13, { fontWeight: 500 }),
        k.row({ height: '44px', paddingInline: '6px', gap: '8px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' },
          k.is('maybe', iconBtn(k, I.minus, { box: 32, r: 8, bg: t.soft, color: t.text })), spacer(k), k.text('2 people', 15, { fontWeight: 600 }), spacer(k),
          k.is('maybe', iconBtn(k, 'plus', { box: 32, r: 8, bg: t.soft, color: t.text })))),
      k.row({ gap: '8px', flexWrap: 'wrap' }, ...['18:30', '19:00', '19:30', '20:00', '20:30'].map((w, i) => k.name('Slot', pill(k, w, { h: 32, px: 12, r: 8, size: 13, weight: 600, bg: i === 2 ? t.primary : '#ffffff', fg: i === 2 ? '#ffffff' : t.text, border: i === 2 ? undefined : `1px solid ${t.line}` })))),
      lab(k, 'Phone', k.is('field', k.name('Input/Phone', fieldBox(k, { h: 44, r: 10, ph: '7700 900123', pre: [k.row({ gap: '4px', paddingRight: '8px', borderRight: `1px solid ${t.line}`, height: '24px' }, k.text('🇬🇧 +44', 14), k.icon('chevronDown', 12, t.muted))] })))),
      lab(k, 'Special requests', k.is('field', k.name('Textarea', area(k, { h: 110, ph: 'Allergies, a high chair, a birthday…', r: 10 })))),
      spacer(k),
      k.row({ gap: '6px', alignSelf: 'stretch' }, k.icon('info', 14, t.muted), k.text('Free cancellation until 24 hours before.', 12, { color: t.muted })),
      k.is('button', k.name('Button/Primary/Block', k.primary('Book table', { h: 52, radius: 12, w: '100%', size: 16, weight: 600 }))));
  });
}
