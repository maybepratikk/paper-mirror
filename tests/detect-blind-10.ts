// Blind set 10: forms at scale and edge styling. A long three-column form;
// fields with error text, a helper and a counter; radio-like option cards; a
// phone field with a country code, a currency field, passwords with eyes and
// card fields; fields inside table cells; fields over a photo; neumorphic and
// brutalist styles; very low contrast; rotated, skewed and scaled layers;
// buttons with spinners; and a form dimmed behind a modal. Written without
// reading the detector. Only real buttons, fields, eyes and honest maybes are
// marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

const I = {
  alert: '<circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />',
  checkCircle: '<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" />',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />',
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />',
  sparkle: '<path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m6 6 2 2" /><path d="m16 16 2 2" /><path d="m6 18 2-2" /><path d="m16 8 2-2" />',
  minus: '<path d="M5 12h14" />',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" />',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.8 9.8 0 0 1 6.7 2.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.8 9.8 0 0 1-6.7-2.7L3 16" /><path d="M8 16H3v5" />',
  grip: '<circle cx="9" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="18" r="1" />',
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
const req = (k: K, words: string) => k.row({ gap: '2px' }, k.label(words), k.text('*', 13, { color: '#dc2626' }));
const labelled = (k: K, words: string, field: string, required = false, grow = true) => k.col({ gap: '6px', ...(grow ? { flexGrow: 1, flexBasis: '0px' } : { alignSelf: 'stretch' }) }, required ? req(k, words) : k.label(words), field);

export const blind = () => [
  longForm(), states(), optionCards(), payment(), tableCells(), overPhoto(), neumorphic(), brutalist(), lowContrast(), transformed(), spinners(), dimmed(),
];

// 1. A long three-column vendor form: text, email, phone, number and website
// fields, three selects, a textarea, section headings, an "Optional" tag in a
// label, and Cancel / Save draft / Submit in a sticky footer.
function longForm() {
  const T: Theme = { ...themes.light, primary: '#1d4ed8' };
  return frame('Vendor onboarding — long three-column form', 1280, 1000, T, (k) => {
    const t = k.t;
    const F = (o: FO) => fld(k, { h: 40, ...o });
    const S = (v: string) => k.is('maybe', k.name('Select', F({ value: v, trail: 'chevronDown' })));
    const section = (title: string, sub: string, ...rows: string[]) => k.col({ gap: '16px', alignSelf: 'stretch', paddingBottom: '20px', borderBottom: `1px solid ${t.line}` },
      k.col({ gap: '2px' }, k.text(title, 16, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted })), ...rows);
    const row3 = (...kids: string[]) => k.row({ gap: '20px', alignSelf: 'stretch', alignItems: 'flex-start' }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '20px', overflow: 'clip' },
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('New vendor', 24, { fontWeight: 700 }), k.name('Badge', bx(k, 'Draft', { h: 22, px: 8, r: 999, size: 12, bg: t.soft, fg: t.muted }))),
        section('Company', 'Legal details as they appear on your registration.',
          row3(labelled(k, 'Legal name', k.is('field', k.name('Input', F({ value: 'Halden Logistics GmbH' }))), true),
            labelled(k, 'Trading name', k.is('field', k.name('Input', F({ ph: 'If different' })))),
            labelled(k, 'Registration number', k.is('field', k.name('Input', F({ value: 'HRB 214 877', font: MONO }))), true)),
          row3(labelled(k, 'VAT ID', k.is('field', k.name('Input', F({ ph: 'DE123456789', font: MONO })))),
            labelled(k, 'Website', k.is('field', k.name('Input', F({ value: 'halden.de', pre: [k.text('https://', 14, { color: t.muted })] })))),
            labelled(k, 'Industry', S('Freight & logistics'), true)),
          row3(labelled(k, 'Employees', S('51–200')), labelled(k, 'Founded', k.is('field', k.name('Input/Number', F({ value: '2011' })))), k.col({ flexGrow: 1, flexBasis: '0px', gap: '6px' },
            k.row({ gap: '6px' }, k.label('Company size band'), k.name('Tag', bx(k, 'Optional', { h: 18, px: 6, r: 4, size: 11, bg: t.soft, fg: t.muted }))), S('Mid-market')))),
        section('Address', 'Where invoices should be sent.',
          row3(labelled(k, 'Street', k.is('field', k.name('Input', F({ value: 'Am Sandtorkai 41' }))), true), labelled(k, 'Address line 2', k.is('field', k.name('Input', F({ ph: 'Floor, suite' })))), labelled(k, 'City', k.is('field', k.name('Input', F({ value: 'Hamburg' }))), true)),
          row3(labelled(k, 'Postcode', k.is('field', k.name('Input', F({ value: '20457' }))), true), labelled(k, 'Country', S('Germany'), true), labelled(k, 'Region', k.is('field', k.name('Input', F({ ph: 'State or region' })))))),
        section('Contact', 'Who we should talk to about orders.',
          row3(labelled(k, 'First name', k.is('field', k.name('Input', F({ value: 'Jonas' }))), true), labelled(k, 'Last name', k.is('field', k.name('Input', F({ value: 'Brandt' }))), true), labelled(k, 'Job title', k.is('field', k.name('Input', F({ ph: 'e.g. Head of Sales' }))))),
          row3(labelled(k, 'Work email', k.is('email', k.name('Input/Email', F({ value: 'j.brandt@halden.de', lead: 'mail' }))), true),
            labelled(k, 'Phone', k.is('field', k.name('Input/Phone', F({ value: '+49 40 1234 5678', lead: I.phone })))),
            labelled(k, 'Preferred language', S('English')))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('What do you supply?'),
          k.is('field', k.name('Textarea', k.col({ height: '96px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Pallet freight between Hamburg, Rotterdam and Gdańsk…', 14, { color: t.text })))),
          k.text('Shown to buyers on your vendor profile.', 12, { color: t.muted }))),
      k.name('Footer', k.row({ height: '72px', paddingInline: '40px', gap: '12px', borderTop: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch', boxShadow: '0 -4px 12px rgba(0,0,0,0.04)' },
        k.text('All changes saved', 13, { color: t.muted }), sp(k),
        k.is('maybe', k.name('Button/Ghost', k.text('Cancel', 14, { color: t.muted, fontWeight: 600 }))),
        k.is('button', k.name('Button/Secondary', bx(k, 'Save draft', { h: 40, px: 16, border: `1px solid ${t.line}`, weight: 600 }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Submit for review', { h: 40, px: 18, bg: t.primary, fg: '#ffffff', weight: 600 }))))));
  });
}

// 2. Field states: an error field with red text under it, a textarea with a
// helper line and a 48/160 counter, an email with a green check, a warning,
// and a username with an "@" prefix.
function states() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Profile — error, helper and counter states', 640, 860, T, (k) => {
    const t = k.t;
    const red = '#dc2626';
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 40px', gap: '22px' },
      k.text('Create your profile', 24, { fontWeight: 700 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Username'),
        k.is('field', k.name('Input/Error', fld(k, { h: 42, value: 'mira', border: `1px solid ${red}`, shadow: '0 0 0 3px rgba(220,38,38,0.12)', pre: [k.text('@', 14, { color: t.muted })], trail: I.alert, ic: red }))),
        k.row({ gap: '6px' }, k.icon(I.alert, 14, red), k.text('That username is taken. Try mira.design?', 13, { color: red }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Email'),
        k.is('email', k.name('Input/Success', fld(k, { h: 42, value: 'mira@studio.io', border: '1px solid #16a34a', trail: I.checkCircle, ic: '#16a34a' }))),
        k.text('We’ll send a confirmation link.', 13, { color: t.muted })),
      k.col({ gap: '6px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.label('Bio'), sp(k), k.text('48/160', 12, { color: t.muted, fontVariantNumeric: 'tabular-nums' })),
        k.is('field', k.name('Textarea', k.col({ height: '110px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Product designer in Lisbon. I draw maps.', 14)))),
        k.text('Markdown supported. Links are shown on your profile.', 12, { color: t.muted })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Website'),
        k.is('field', k.name('Input/Warning', fld(k, { h: 42, value: 'http://mira.studio', border: '1px solid #f59e0b' }))),
        k.row({ gap: '6px' }, k.icon(I.alert, 14, '#b45309'), k.text('This site isn’t secure. Use https:// if you can.', 13, { color: '#b45309' }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Pronouns'),
        k.is('field', k.name('Input', fld(k, { h: 42, ph: 'she/her' }))),
        k.text('Optional', 12, { color: t.faint })),
      sp(k),
      k.is('button', k.name('Button/Primary', bx(k, 'Create profile', { w: '100%', h: 46, bg: '#111827', fg: '#ffffff', weight: 600, size: 15 }))));
  });
}

// 3. Option cards: shipping methods as bordered rows with radio circles and
// prices, plan cards with a "Save 20%" badge, payment methods as tiles, and
// one Continue.
function optionCards() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Checkout — radio-like option cards', 760, 900, T, (k) => {
    const t = k.t;
    const radio = (on: boolean) => k.row({ width: '20px', height: '20px', justifyContent: 'center', borderRadius: '999px', border: on ? `6px solid ${t.primary}` : `2px solid ${t.line}`, flexShrink: 0 });
    const ship = (ic: string, title: string, sub: string, price: string, on = false) => k.name('Option card', k.row({ height: '72px', paddingInline: '16px', gap: '14px', borderRadius: '12px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: on ? '#faf5ff' : '#ffffff', alignSelf: 'stretch' },
      radio(on), k.icon(ic, 20, on ? t.primary : t.muted), k.col({ flexGrow: 1 }, k.text(title, 15, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted })), k.text(price, 15, { fontWeight: 600 })));
    const plan = (title: string, price: string, sub: string, on = false, badge = '') => k.name('Plan option', k.col({ flexGrow: 1, flexBasis: '0px', padding: '16px', gap: '6px', borderRadius: '12px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}`, position: 'relative' },
      k.row({ gap: '8px', alignSelf: 'stretch' }, radio(on), k.text(title, 15, { fontWeight: 600 }), sp(k), badge ? k.name('Badge', bx(k, badge, { h: 22, px: 8, r: 999, size: 11, bg: '#dcfce7', fg: '#166534', weight: 700 })) : ''),
      k.text(price, 22, { fontWeight: 700 }), k.text(sub, 12, { color: t.muted })));
    const pay = (label: string, on = false) => k.name('Payment tile', k.col({ width: '150px', height: '76px', padding: '12px', gap: '8px', borderRadius: '10px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}`, flexShrink: 0 },
      k.icon(I.card, 20, on ? t.primary : t.muted), k.text(label, 13, { fontWeight: 600 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '16px' },
      k.text('Delivery method', 20, { fontWeight: 700 }),
      ship(I.truck, 'Standard', '4–6 business days', 'Free', true), ship(I.truck, 'Express', '1–2 business days', '$12.00'), ship(I.zap, 'Same day', 'Order by 2 PM', '$24.00'),
      k.text('Billing', 20, { fontWeight: 700, paddingTop: '8px' }),
      k.row({ gap: '12px', alignSelf: 'stretch' }, plan('Monthly', '$24', 'per month, cancel anytime'), plan('Yearly', '$230', 'per year, billed once', true, 'Save 20%')),
      k.text('Pay with', 20, { fontWeight: 700, paddingTop: '8px' }),
      k.row({ gap: '12px' }, pay('Card', true), pay('PayPal'), pay('Bank transfer'), pay('Apple Pay')),
      sp(k),
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.is('maybe', k.row({ gap: '6px' }, k.icon('arrowLeft', 16, t.muted), k.text('Back', 14, { color: t.muted, fontWeight: 600 }))), sp(k),
        k.is('button', k.name('Button/Primary', bx(k, 'Continue', { h: 46, px: 28, r: 10, bg: t.primary, fg: '#ffffff', weight: 600, size: 15 })))));
  });
}

// 4. Payment details: a phone field with a country code segment, a currency
// field with a $ prefix and a USD suffix, card number / expiry / CVC, a
// password and its confirmation each with an eye, and Pay.
function payment() {
  const T: Theme = { ...themes.material };
  return frame('Payment — phone, currency, card and password fields', 520, 940, T, (k) => {
    const t = k.t;
    const outlined = (o: FO) => fld(k, { h: 52, r: 4, border: `1px solid ${t.line}`, size: 16, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '18px' },
      k.text('Top up and secure', 24, { fontWeight: 500 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Mobile number'),
        k.row({ alignSelf: 'stretch', gap: '0px' },
          k.is('maybe', k.name('Country code', k.row({ height: '52px', gap: '6px', paddingInline: '12px', borderRadius: '4px 0 0 4px', border: `1px solid ${t.line}`, borderRight: 'none', backgroundColor: t.soft, flexShrink: 0 }, k.text('PT', 13, { fontWeight: 700, color: t.muted }), k.text('+351', 16), k.icon('chevronDown', 14, t.muted)))),
          k.is('field', k.name('Input/Phone', outlined({ value: '912 345 678', w: '10px', style: { flexGrow: 1, borderRadius: '0 4px 4px 0' } }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Amount'),
        k.is('field', k.name('Input/Currency', outlined({ value: '1,250.00', pre: [k.text('$', 16, { color: t.muted })], post: [k.is('maybe', k.name('Currency', bx(k, 'USD', { h: 30, px: 8, r: 4, size: 13, bg: t.soft, trail: 'chevronDown', isz: 12, weight: 600 })))] })))),
      k.row({ gap: '8px' }, ...['+$50', '+$100', '+$500'].map((w) => k.name('Chip/Quick amount', bx(k, w, { h: 30, px: 12, r: 8, size: 13, border: `1px solid ${t.line}` })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Card number'),
        k.is('field', k.name('Input/Card', outlined({ value: '4242 4242 4242 4242', font: MONO, size: 15, post: [k.name('Brand', bx(k, 'VISA', { h: 22, px: 6, r: 3, size: 11, bg: '#1a1f71', fg: '#ffffff', weight: 800 }))] })))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        labelled(k, 'Expiry', k.is('field', k.name('Input', outlined({ ph: 'MM / YY' })))),
        labelled(k, 'CVC', k.is('field', k.name('Input', outlined({ ph: '123', trail: 'info' }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('New password'),
        k.is('password', k.name('Input/Password', outlined({ value: '••••••••••', post: [k.is('eye', k.name('Eye', ib(k, 'eye', { box: 32, r: 999, size: 18 })))] }))),
        k.name('Strength', k.row({ gap: '4px', alignSelf: 'stretch' }, ...[0, 1, 2, 3].map((i) => k.box({ flexGrow: 1, height: '4px', borderRadius: '2px', backgroundColor: i < 3 ? '#16a34a' : t.line })))),
        k.text('Strong', 12, { color: '#16a34a' })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Confirm password'),
        k.is('password', k.name('Input/Password', outlined({ ph: 'Type it again', post: [k.is('eye', k.icon('eyeOff', 18, t.muted))] })))),
      sp(k),
      k.is('button', k.name('Button/Filled', bx(k, 'Pay $1,250.00', { w: '100%', h: 48, r: 999, bg: t.primary, fg: '#ffffff', weight: 500, size: 15, lead: 'lock' }))));
  });
}

// 5. Fields in table cells: an editable price list where price and stock are
// bordered inputs inside cells, SKU is plain text, status is a toggle, a row
// is in a focused state, plus a dirty-changes bar with Discard and Save.
function tableCells() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Price list — fields inside table cells', 1180, 640, T, (k) => {
    const t = k.t;
    const cellIn = (v: string, w: string, o: { focus?: boolean, pre?: string, err?: boolean } = {}) => k.row({ width: w, height: '52px', paddingInline: '10px', flexShrink: 0 },
      k.is('field', k.name('Cell input', fld(k, { h: 32, r: 6, value: v, size: 13, px: 8, pre: o.pre ? [k.text(o.pre, 13, { color: t.muted })] : [], border: o.err ? '1px solid #dc2626' : o.focus ? `1px solid ${t.primary}` : `1px solid ${t.line}`, shadow: o.focus ? '0 0 0 3px rgba(15,118,110,0.18)' : undefined, style: { flexGrow: 1, textAlign: 'right' }, w: '10px' }))));
    const plain = (v: string, w: string, style: object = {}) => k.row({ width: w, height: '52px', paddingInline: '12px', flexShrink: 0 }, k.text(v, 13, style));
    const r = (sku: string, name: string, price: string, stock: string, on: boolean, o: { focus?: boolean, err?: boolean } = {}) => k.name('Row', k.row({ borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', backgroundColor: o.focus ? '#f0fdfa' : '#ffffff' },
      k.row({ width: '36px', justifyContent: 'center', flexShrink: 0 }, k.icon(I.grip, 14, t.faint)),
      plain(sku, '140px', { fontFamily: MONO, color: t.muted }), plain(name, '320px', { fontWeight: 500 }),
      cellIn(price, '160px', { pre: '€', focus: o.focus }), cellIn(stock, '120px', { err: o.err }),
      k.row({ width: '120px', paddingInline: '12px', flexShrink: 0 }, k.toggle(on)), sp(k),
      k.is('maybe', k.name('Row menu', ib(k, 'more', { box: 28, r: 6 })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 32px', gap: '16px' },
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Spring price list', 22, { fontWeight: 700 }), k.name('Badge', bx(k, '3 unsaved', { h: 22, px: 8, r: 999, size: 12, bg: '#fef3c7', fg: '#92400e', weight: 600 })), sp(k),
        k.is('button', k.name('Button/Secondary', bx(k, 'Import CSV', { h: 36, border: `1px solid ${t.line}`, lead: I.upload, isz: 14 })))),
      k.name('Table', k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, overflow: 'clip' },
        k.row({ height: '40px', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.box({ width: '36px', flexShrink: 0 }),
          ...[['SKU', '140px'], ['Product', '320px'], ['Price', '160px'], ['Stock', '120px'], ['Listed', '120px']].map(([w, wd]) => k.row({ width: wd, paddingInline: '12px', flexShrink: 0 }, k.text(w, 12, { color: t.muted, fontWeight: 600 })))),
        r('TBL-OAK-180', 'Oak dining table, 180 cm', '1,240.00', '12', true),
        r('CHR-ASH-01', 'Ash chair, natural', '189.00', '64', true, { focus: true }),
        r('LMP-BRS-02', 'Brass floor lamp', '320.00', '−3', false, { err: true }),
        r('RUG-WOL-23', 'Wool rug, 200 × 300', '640.00', '8', true))),
      k.row({ gap: '6px' }, k.icon(I.alert, 14, '#dc2626'), k.text('Stock can’t be negative (LMP-BRS-02).', 13, { color: '#dc2626' })),
      sp(k),
      k.name('Save bar', k.row({ height: '60px', paddingInline: '20px', gap: '12px', borderRadius: '12px', backgroundColor: '#111827', alignSelf: 'stretch' },
        k.text('You have unsaved changes', 14, { color: '#ffffff' }), sp(k),
        k.is('button', k.name('Button/Ghost', bx(k, 'Discard', { h: 36, px: 14, border: '1px solid #374151', fg: '#ffffff' }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Save changes', { h: 36, px: 16, bg: '#14b8a6', fg: '#042f2e', weight: 700 }))))));
  });
}

// 6. Over a photo: a dark-washed image, a headline, rating pills, a search
// panel with a destination field, a guests picker and Search, a white-bordered
// "Explore" button on the photo, and carousel dots.
function overPhoto() {
  const T: Theme = { ...themes.dark, primary: '#f97316' };
  return frame('Hero — fields and buttons over a photo', 1280, 720, T, (k) => {
    const t = k.t;
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch', backgroundImage: 'linear-gradient(200deg, #0ea5e9 0%, #0c4a6e 40%, #1e293b 70%, #78350f 100%)', overflow: 'clip' },
      k.box({ position: 'absolute', left: '0px', top: '0px', right: '0px', bottom: '0px', backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.65) 100%)' }),
      k.box({ position: 'absolute', left: '700px', top: '80px', width: '500px', height: '500px', borderRadius: '999px', backgroundColor: '#fbbf24', opacity: 0.25, filter: 'blur(60px)' }),
      k.name('Nav', k.row({ position: 'absolute', left: '48px', right: '48px', top: '28px', gap: '28px' },
        k.text('Wayfarer', 22, { fontWeight: 800, color: '#ffffff' }), sp(k),
        ...['Destinations', 'Journal', 'About'].map((w) => k.name('Nav link', k.text(w, 15, { color: 'rgba(255,255,255,0.85)', fontWeight: 500 }))),
        k.is('button', k.name('Button/Ghost', bx(k, 'Sign in', { h: 38, px: 16, r: 999, border: '1px solid rgba(255,255,255,0.6)', fg: '#ffffff', weight: 600 }))))),
      k.col({ position: 'absolute', left: '48px', top: '200px', gap: '18px', width: '720px' },
        k.row({ gap: '8px' }, k.name('Pill', bx(k, '★ 4.9 · 2,000 reviews', { h: 30, px: 12, r: 999, size: 13, bg: 'rgba(255,255,255,0.18)', fg: '#ffffff', style: { backdropFilter: 'blur(8px)' } })),
          k.name('Pill', bx(k, 'Azores · Portugal', { h: 30, px: 12, r: 999, size: 13, bg: 'rgba(255,255,255,0.18)', fg: '#ffffff', lead: I.pin, isz: 13 }))),
        k.text('Find the quiet side of the Atlantic', 52, { fontWeight: 800, color: '#ffffff', whiteSpace: 'normal', lineHeight: '58px', width: '700px' }),
        k.is('button', k.name('Button/Outline', bx(k, 'Explore islands', { h: 44, px: 20, r: 999, border: '2px solid #ffffff', fg: '#ffffff', weight: 600, trail: 'arrowRight', style: { alignSelf: 'flex-start' } })))),
      k.name('Search panel', k.row({ position: 'absolute', left: '48px', bottom: '64px', width: '860px', height: '72px', padding: '8px', gap: '8px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.95)', boxShadow: '0 20px 40px rgba(0,0,0,0.35)' },
        k.is('field', k.name('Input/Where', fld(k, { h: 56, r: 10, ph: 'Where to?', lead: I.pin, ic: '#6b7280', bg: '#ffffff', border: 'none', size: 16, phColor: '#9ca3af', w: '10px', style: { flexGrow: 1 } }))),
        k.box({ width: '1px', height: '36px', backgroundColor: '#e5e7eb' }),
        k.is('maybe', k.name('Guests', k.row({ width: '200px', height: '56px', gap: '10px', paddingInline: '12px', flexShrink: 0 }, k.icon('user', 18, '#6b7280'), k.col({}, k.text('Guests', 11, { color: '#6b7280', fontWeight: 600 }), k.text('2 adults', 15, { color: '#111827' })), sp(k), k.icon('chevronDown', 16, '#6b7280')))),
        k.is('button', k.name('Button/Search', bx(k, 'Search', { h: 56, px: 28, r: 10, bg: t.primary, fg: '#ffffff', weight: 700, size: 16, lead: 'search' }))))),
      k.row({ position: 'absolute', right: '48px', bottom: '96px', gap: '8px' }, ...[0, 1, 2, 3].map((i) => k.box({ width: i === 0 ? '24px' : '8px', height: '8px', borderRadius: '999px', backgroundColor: i === 0 ? '#ffffff' : 'rgba(255,255,255,0.5)' }))),
      k.name('Photo credit', k.text('Photo: Lagoa do Fogo', 11, { color: 'rgba(255,255,255,0.6)', position: 'absolute', right: '48px', bottom: '24px' })));
  });
}

// 7. Neumorphic: one grey surface, fields pressed in with inset shadows and no
// border, buttons raised with two soft shadows, round raised icon buttons, a
// soft toggle and raised soft "tags" that look like buttons.
function neumorphic() {
  const T: Theme = { ...themes.light, bg: '#e0e5ec', text: '#3d4852', muted: '#7b8794', faint: '#a0aab4', line: '#cbd2d9', field: '#e0e5ec', primary: '#6c63ff', soft: '#e0e5ec', font: 'Nunito, Inter, Arial, sans-serif' };
  return frame('Neumorphic — soft sign up', 460, 880, T, (k) => {
    const t = k.t;
    const raised = '9px 9px 16px rgba(163,177,198,0.6), -9px -9px 16px rgba(255,255,255,0.5)';
    const small = '4px 4px 8px rgba(163,177,198,0.6), -4px -4px 8px rgba(255,255,255,0.6)';
    const inset = 'inset 6px 6px 10px rgba(163,177,198,0.6), inset -6px -6px 10px rgba(255,255,255,0.6)';
    const soft = (o: FO) => fld(k, { h: 52, r: 16, bg: t.bg, border: 'none', shadow: inset, px: 18, size: 15, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '48px 36px', gap: '22px' },
      k.row({ alignSelf: 'stretch' }, k.is('button', k.name('Back', ib(k, 'arrowLeft', { box: 44, r: 999, bg: t.bg, shadow: small, color: t.text, size: 18 }))), sp(k),
        k.is('maybe', k.name('Theme', ib(k, 'settings', { box: 44, r: 999, bg: t.bg, shadow: small, color: t.muted, size: 18 })))),
      k.text('Create account', 30, { fontWeight: 800 }),
      k.row({ gap: '10px' }, ...['Designer', 'Developer', 'Founder'].map((w, i) => k.name('Tag', bx(k, w, { h: 32, px: 14, r: 999, size: 13, bg: t.bg, fg: i === 0 ? t.primary : t.muted, shadow: i === 0 ? inset : small, weight: 700 })))),
      k.is('field', k.name('Input', soft({ ph: 'Full name', lead: 'user', ic: t.faint, phColor: t.faint }))),
      k.is('email', k.name('Input', soft({ value: 'noor@pebble.app', lead: 'mail', ic: t.faint }))),
      k.is('password', k.name('Input', soft({ value: '••••••••', lead: 'lock', ic: t.faint, post: [k.is('eye', k.icon('eye', 18, t.faint))] }))),
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.name('Switch', k.row({ width: '52px', height: '28px', padding: '4px', borderRadius: '999px', backgroundColor: t.bg, boxShadow: inset, justifyContent: 'flex-end', flexShrink: 0 }, k.box({ width: '20px', height: '20px', borderRadius: '999px', backgroundColor: t.primary, boxShadow: small }))),
        k.text('Send me product updates', 14, { color: t.muted })),
      k.is('button', k.name('Button/Raised', bx(k, 'Sign up', { w: '100%', h: 56, r: 16, bg: t.bg, fg: t.primary, shadow: raised, weight: 800, size: 16 }))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), k.text('or', 13, { color: t.faint }), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })),
      k.row({ gap: '20px', alignSelf: 'center' }, ...['globe', 'star', 'heart'].map((ic) => k.is('button', k.name('Social', ib(k, ic, { box: 56, r: 999, bg: t.bg, shadow: raised, color: t.text, size: 20 }))))),
      sp(k),
      k.row({ gap: '4px', alignSelf: 'center' }, k.text('Have an account?', 14, { color: t.muted }), k.is('maybe', k.text('Log in', 14, { color: t.primary, fontWeight: 700 }))));
  });
}

// 8. Brutalist: thick black borders and hard offset shadows on everything —
// fields, buttons and also tags, a sticker and a price box — in mono caps.
function brutalist() {
  const T: Theme = { ...themes.light, bg: '#fffdf2', text: '#000000', muted: '#333333', faint: '#777777', line: '#000000', field: '#ffffff', primary: '#ffde59', font: 'Space Grotesk, Arial, sans-serif' };
  return frame('Brutalist — zine shop contact form', 1100, 800, T, (k) => {
    const t = k.t;
    const hard = (n = 4) => `${n}px ${n}px 0 #000000`;
    const tag = (w: string, bg: string) => k.name('Tag', bx(k, w, { h: 30, px: 10, r: 0, size: 12, bg, border: '2px solid #000000', shadow: hard(3), weight: 700, upper: true, font: MONO }));
    const box = (o: FO) => fld(k, { h: 50, r: 0, border: '3px solid #000000', shadow: hard(4), size: 15, font: MONO, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Marquee', k.row({ height: '40px', gap: '32px', paddingInline: '16px', backgroundColor: '#000000', alignSelf: 'stretch', overflow: 'clip' }, ...['NEW ISSUE OUT NOW', '✶', 'FREE SHIPPING EU', '✶', 'NO ALGORITHMS', '✶', 'NEW ISSUE OUT NOW'].map((w) => k.text(w, 14, { color: '#ffde59', fontFamily: MONO, fontWeight: 700 })))),
      k.name('Header', k.row({ height: '76px', paddingInline: '32px', gap: '20px', borderBottom: '3px solid #000000', alignSelf: 'stretch' },
        k.text('PULP/ZINE', 30, { fontWeight: 900, letterSpacing: '-0.04em' }), sp(k),
        ...['SHOP', 'ISSUES', 'STOCKISTS'].map((w) => k.name('Nav link', k.text(w, 14, { fontFamily: MONO, fontWeight: 700 }))),
        k.is('button', k.name('Button/Cart', bx(k, 'CART [2]', { h: 42, px: 16, r: 0, bg: '#ffffff', border: '3px solid #000000', shadow: hard(4), weight: 800, font: MONO }))))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 32px', gap: '40px', alignItems: 'flex-start' },
        k.col({ width: '420px', gap: '18px', flexShrink: 0 },
          k.text('WRITE TO US.', 56, { fontWeight: 900, letterSpacing: '-0.04em', lineHeight: '56px' }),
          k.row({ gap: '10px', flexWrap: 'wrap' }, tag('Wholesale', '#ff8fab'), tag('Submissions', '#8ecae6'), tag('Press', '#ffffff')),
          k.name('Price box', k.row({ height: '56px', paddingInline: '16px', gap: '10px', border: '3px solid #000000', boxShadow: hard(6), backgroundColor: '#8ecae6', alignSelf: 'flex-start' }, k.text('ISSUE #12', 14, { fontFamily: MONO, fontWeight: 700 }), k.text('€14', 26, { fontWeight: 900 }))),
          k.name('Sticker', k.row({ width: '120px', height: '120px', justifyContent: 'center', borderRadius: '999px', border: '3px solid #000000', backgroundColor: '#ff5757', transform: 'rotate(-14deg)', boxShadow: hard(4), flexShrink: 0 }, k.text('SOLD\nOUT', 20, { fontWeight: 900, color: '#ffffff', textAlign: 'center', lineHeight: '22px' })))),
        k.col({ flexGrow: 1, gap: '18px' },
          k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('NAME', 13, { fontFamily: MONO, fontWeight: 700 }), k.is('field', k.name('Input', box({ ph: 'YOUR NAME', phColor: '#777777' })))),
          k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('EMAIL', 13, { fontFamily: MONO, fontWeight: 700 }), k.is('email', k.name('Input', box({ value: 'ZOE@HOTMAIL.FR' })))),
          k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('MESSAGE', 13, { fontFamily: MONO, fontWeight: 700 }),
            k.is('field', k.name('Textarea', k.col({ height: '150px', padding: '12px', border: '3px solid #000000', boxShadow: hard(4), backgroundColor: '#ffffff', alignSelf: 'stretch' }, k.text('TELL US EVERYTHING', 15, { color: '#777777', fontFamily: MONO }))))),
          k.row({ gap: '16px', alignSelf: 'stretch' },
            k.is('button', k.name('Button/Primary', bx(k, 'SEND IT →', { h: 56, px: 28, r: 0, bg: '#ffde59', border: '3px solid #000000', shadow: hard(6), weight: 900, size: 18, font: MONO }))),
            k.is('maybe', k.name('Button/Reset', k.text('CLEAR', 14, { fontFamily: MONO, fontWeight: 700, textDecoration: 'underline' })))))));
  });
}

// 9. Very low contrast: borders barely off-white, placeholders barely visible,
// a near-white secondary button and a pale primary, plus a faint tag row.
function lowContrast() {
  const T: Theme = { ...themes.light, bg: '#ffffff', text: '#737373', muted: '#a3a3a3', faint: '#d4d4d4', line: '#f0f0f0', field: '#ffffff', primary: '#e5e5e5', soft: '#fafafa', font: 'Inter, Arial, sans-serif' };
  return frame('Low contrast — faint borders and buttons', 560, 720, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '48px 44px', gap: '20px' },
      k.text('Join the waitlist', 26, { fontWeight: 300, color: '#8a8a8a' }),
      k.text('We’ll write when there’s a spot.', 14, { color: t.faint }),
      k.row({ gap: '8px' }, ...['Beta', 'Invite only', 'EU'].map((w) => k.name('Tag', bx(k, w, { h: 24, px: 10, r: 999, size: 12, bg: '#fafafa', fg: '#b5b5b5' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Name', 13, { color: t.muted }), k.is('field', k.name('Input', fld(k, { h: 44, ph: 'Your name', border: '1px solid #f0f0f0', phColor: '#e0e0e0' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Email', 13, { color: t.muted }), k.is('email', k.name('Input', fld(k, { h: 44, value: 'kai@fog.studio', border: '1px solid #f0f0f0', color: '#9a9a9a' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Company', 13, { color: t.muted }), k.is('field', k.name('Input', fld(k, { h: 44, ph: 'Optional', bg: '#fcfcfc', border: 'none', phColor: '#e3e3e3' })))),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('button', k.name('Button/Secondary', bx(k, 'Maybe later', { h: 44, px: 18, border: '1px solid #f3f3f3', fg: '#b0b0b0', style: { flexGrow: 1 } }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Join', { h: 44, px: 18, bg: '#f4f4f4', fg: '#9e9e9e', weight: 600, style: { flexGrow: 1 } })))),
      sp(k),
      k.name('Footer', k.row({ gap: '16px', alignSelf: 'center' }, ...['Privacy', 'Terms', '© Fog'].map((w) => k.text(w, 12, { color: '#dedede' })))));
  });
}

// 10. Transformed layers: a playful card rotated a few degrees with a rotated
// field and button inside, a skewed sale ribbon, a rotated sticker, a scaled
// preview card, and an upright control row for comparison.
function transformed() {
  const T: Theme = { ...themes.warm, font: 'Inter, Arial, sans-serif', primary: '#db2777', bg: '#fff7ed' };
  return frame('Transformed — rotated, skewed and scaled layers', 1100, 760, T, (k) => {
    const t = k.t;
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch', overflow: 'clip' },
      k.text('Summer drop', 48, { fontWeight: 900, position: 'absolute', left: '48px', top: '40px', color: '#9d174d' }),
      k.name('Ribbon', k.row({ position: 'absolute', left: '420px', top: '52px', height: '36px', paddingInline: '18px', backgroundColor: '#facc15', transform: 'skewX(-14deg)' }, k.text('SALE −30%', 15, { fontWeight: 900, color: '#422006' }))),
      k.name('Sticker', k.row({ position: 'absolute', right: '80px', top: '40px', width: '110px', height: '110px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#db2777', transform: 'rotate(18deg)' }, k.text('NEW!', 24, { fontWeight: 900, color: '#ffffff' }))),
      k.name('Card/Tilted', k.col({ position: 'absolute', left: '60px', top: '170px', width: '400px', padding: '24px', gap: '14px', borderRadius: '18px', backgroundColor: '#ffffff', boxShadow: '0 20px 40px rgba(157,23,77,0.15)', transform: 'rotate(-3deg)' },
        k.text('Get early access', 22, { fontWeight: 800 }),
        k.is('email', k.name('Input', fld(k, { h: 46, r: 12, ph: 'you@example.com', lead: 'mail' }))),
        k.is('button', k.name('Button/Tilted', bx(k, 'Count me in', { w: '100%', h: 46, r: 12, bg: t.primary, fg: '#ffffff', weight: 700, style: { transform: 'rotate(2deg)' } }))),
        k.name('Tag/Rotated', bx(k, 'Only 200 spots', { h: 26, px: 10, r: 999, size: 12, bg: '#fce7f3', fg: '#9d174d', weight: 600, style: { alignSelf: 'flex-start', transform: 'rotate(-4deg)' } })))),
      k.name('Card/Scaled', k.col({ position: 'absolute', left: '560px', top: '190px', width: '420px', padding: '20px', gap: '12px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, transform: 'scale(0.9)', transformOrigin: 'top left' },
        k.box({ height: '160px', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #fde68a, #f472b6)', alignSelf: 'stretch' }),
        k.text('Linen shirt — Coral', 17, { fontWeight: 700 }),
        k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('€59', 18, { fontWeight: 800, color: t.primary }), k.text('€84', 14, { color: t.muted, textDecoration: 'line-through' }), sp(k),
          k.is('button', k.name('Button/Add', bx(k, 'Add to bag', { h: 40, px: 16, r: 10, bg: '#111827', fg: '#ffffff', weight: 600 })))))),
      k.name('Upright row', k.row({ position: 'absolute', left: '60px', bottom: '60px', gap: '12px', alignItems: 'center' },
        k.is('search', k.name('Search', fld(k, { w: '320px', h: 44, r: 999, ph: 'Search the drop', lead: 'search', bg: '#ffffff' }))),
        k.is('button', k.name('Button', bx(k, 'Browse all', { h: 44, px: 18, r: 999, border: `1px solid ${t.line}`, bg: '#ffffff', weight: 600 }))),
        k.is('maybe', k.name('Button/Upside down', k.row({ height: '44px', paddingInline: '14px', borderRadius: '999px', backgroundColor: '#fde68a', transform: 'rotate(180deg)', flexShrink: 0 }, k.text('Shop the flip side', 14, { fontWeight: 700, color: '#422006' })))))));
  });
}

// 11. Spinners: a primary "Saving…" with a spinner, an icon button that is
// only a spinner, an "Uploading 40%" button with a fill, a field with a
// spinner while it checks, a toast with a spinner, and normal buttons beside.
function spinners() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Loading — buttons and fields with spinners', 900, 680, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 44px', gap: '22px' },
      k.text('Publish settings', 22, { fontWeight: 700 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Custom domain'),
        k.is('field', k.name('Input/Validating', fld(k, { h: 42, value: 'docs.halden.de', trail: 'spinner', ic: t.primary }))),
        k.text('Checking DNS records…', 12, { color: t.muted })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Site title'), k.is('field', k.name('Input', fld(k, { h: 42, value: 'Halden Docs' })))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('maybe', k.name('Button/Loading', bx(k, 'Saving…', { h: 42, px: 18, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'spinner', style: { opacity: 0.8 } }))),
        k.is('maybe', k.name('Icon button/Loading', ib(k, 'spinner', { box: 42, r: 8, border: `1px solid ${t.line}`, color: t.primary, size: 18 }))),
        k.is('maybe', k.name('Button/Progress', k.box({ position: 'relative', width: '200px', height: '42px', borderRadius: '8px', border: `1px solid ${t.line}`, overflow: 'clip', flexShrink: 0 },
          k.box({ position: 'absolute', left: '0px', top: '0px', bottom: '0px', width: '40%', backgroundColor: '#dbeafe' }),
          k.row({ position: 'absolute', left: '0px', top: '0px', right: '0px', bottom: '0px', justifyContent: 'center', gap: '8px' }, k.icon(I.upload, 16, t.primary), k.text('Uploading 40%', 14, { color: t.primary, fontWeight: 600 }))))),
        sp(k),
        k.is('button', k.name('Button/Secondary', bx(k, 'Preview', { h: 42, px: 16, border: `1px solid ${t.line}` }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Publish', { h: 42, px: 18, bg: '#111827', fg: '#ffffff', weight: 600 })))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('button', k.name('Button/Retry', bx(k, 'Retry build', { h: 36, px: 14, r: 999, bg: '#fef2f2', fg: '#b91c1c', border: '1px solid #fecaca', lead: I.refresh, isz: 14, weight: 600 }))),
        k.name('Status', bx(k, 'Building', { h: 28, px: 10, r: 999, size: 12, bg: '#eff6ff', fg: t.primary, lead: 'spinner', isz: 12, weight: 600 }))),
      sp(k),
      k.name('Toast', k.row({ height: '52px', paddingInline: '16px', gap: '12px', borderRadius: '12px', backgroundColor: '#111827', alignSelf: 'flex-end', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' },
        k.icon('spinner', 18, '#93c5fd'), k.text('Deploying to production…', 14, { color: '#ffffff' }), k.text('2/5', 13, { color: '#9ca3af' }))));
  });
}

// 12. Dimmed: a settings form with fields, a disabled field and buttons sits
// under a dark overlay; a modal on top has its own field and two buttons.
function dimmed() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Modal over a form — dimmed background', 1100, 760, T, (k) => {
    const t = k.t;
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch', overflow: 'clip' },
      k.name('Page', k.col({ position: 'absolute', left: '0px', top: '0px', right: '0px', bottom: '0px', padding: '32px 48px', gap: '18px' },
        k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Project settings', 24, { fontWeight: 700 }), sp(k),
          k.name('Button/Secondary', bx(k, 'Archive', { h: 38, border: `1px solid ${t.line}` })),
          k.name('Button/Primary', bx(k, 'Save', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600 }))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Project name'), k.name('Input', fld(k, { h: 42, value: 'Mirror website' }))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Slug'), k.name('Input/Disabled', fld(k, { h: 42, value: 'mirror-website', bg: '#f3f4f6', color: t.faint, trail: 'lock', style: { opacity: 0.6 } }))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Contact email'), k.name('Input', fld(k, { h: 42, ph: 'team@example.com', lead: 'mail' }))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Description'), k.name('Textarea', k.col({ height: '90px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Marketing site and docs.', 14)))),
        k.name('Danger zone', k.row({ padding: '16px', gap: '12px', borderRadius: '10px', border: '1px solid #fecaca', alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Delete project', 15, { fontWeight: 600 }), k.text('This can’t be undone.', 13, { color: t.muted })),
          k.name('Button/Danger', bx(k, 'Delete', { h: 36, bg: '#dc2626', fg: '#ffffff', weight: 600 })))))),
      k.name('Overlay', k.box({ position: 'absolute', left: '0px', top: '0px', right: '0px', bottom: '0px', backgroundColor: 'rgba(15,23,42,0.55)' })),
      k.name('Modal', k.col({ position: 'absolute', left: '330px', top: '200px', width: '440px', padding: '24px', gap: '16px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' },
        k.row({ alignSelf: 'stretch' }, k.text('Rename project', 18, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Close', ib(k, 'x', { box: 30, r: 8 })))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('New name'), k.is('field', k.name('Input', fld(k, { h: 42, value: 'Mirror website v2', border: `1px solid ${t.primary}`, shadow: '0 0 0 3px rgba(79,70,229,0.18)', caret: false })))),
        k.text('The URL slug stays the same.', 13, { color: t.muted }),
        k.row({ gap: '10px', alignSelf: 'flex-end' },
          k.is('button', k.name('Button/Secondary', bx(k, 'Cancel', { h: 38, border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Button/Primary', bx(k, 'Rename', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600 })))))));
  });
}
