// Blind set 20: dark mode and unusual shading. Dark forms whose inputs are
// lighter than the page, and dark forms whose inputs are darker than the
// card; info callouts shaded like inputs; Material filled fields beside
// tonal read-only cards; underline fields above a receipt whose rows are
// underlined too; a borderless grid with one cell being edited; glassy
// boxes over a picture; a high-contrast form with a dashed read-only box;
// grey inputs in white cards beside grey plan boxes; masked env values with
// an eye; saved cards drawn like inputs. Written without reading the
// detector. Only real fields, buttons, eyes and honest maybes are marked;
// everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  darkSignup(), darkApiKeys(), materialFilled(), underlineCheckout(), gridEdit(), glassSearch(), highContrast(), greyCards(), darkInputsDarker(), promoCard(), darkSavedCards(), envVars(), darkCardDetails(),
];

const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const line = (k: K, ...kids: string[]) => k.row({ gap: '8px', alignSelf: 'stretch' }, ...kids);

// 1. Dark sign-up: inputs lighter than the card. Above them, an invite
// callout drawn with the very same fill and border as the inputs.
function darkSignup() {
  const T: Theme = { ...themes.dark, bg: '#0b0f19', field: '#1f2937', line: '#374151', text: '#f9fafb', muted: '#9ca3af', faint: '#6b7280', primary: '#6366f1' };
  return frame('Dark sign-up — inputs lighter than the card, a callout shaded like them', 720, 760, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
      k.col({ width: '420px', padding: '32px', gap: '16px', borderRadius: '16px', backgroundColor: '#111827', border: '1px solid #1f2937' },
        k.text('Create your account', 22, { fontWeight: 700 }),
        k.row({ gap: '10px', padding: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: t.field, border: `1px solid ${t.line}` },
          k.icon('info', 16, '#818cf8'), k.text('You’re joining Northwind as a Member.', 14)),
        lab(k, 'Full name', k.is('field', k.name('Input', fld(k, { ph: 'Maya Chen', bg: t.field })))),
        lab(k, 'Work email', k.is('email', k.name('Input', fld(k, { ph: 'you@company.com', bg: t.field })))),
        lab(k, 'Password', k.is('password', k.name('Input', fld(k, { ph: 'At least 8 characters', bg: t.field, post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
        k.checkbox('I agree to the Terms and Privacy Policy'),
        k.is('button', k.name('Button', bx(k, 'Create account', { h: 44, bg: t.primary, fg: '#ffffff', weight: 600, style: { alignSelf: 'stretch' } }))),
        k.row({ gap: '4px', alignSelf: 'center' }, k.text('Already have an account?', 13, { color: t.muted }), k.is('maybe', k.text('Sign in', 13, { color: '#818cf8', fontWeight: 600 })))));
  });
}

// 2. Dark API keys: a key-name field with Create key; a fresh key in a
// darker box; a table whose masked keys sit in boxes followed by Revoke.
function darkApiKeys() {
  const T: Theme = { ...themes.dark, bg: '#0a0a0a', field: '#171717', line: '#2e2e2e', text: '#ededed', muted: '#a1a1a1', faint: '#6e6e6e', primary: '#ededed', onPrimary: '#0a0a0a' };
  return frame('Dark API keys — new key in a darker box, masked keys in boxes before Revoke', 960, 700, T, (k) => {
    const t = k.t;
    const keyRow = (name: string, masked: string, made: string) => k.row({ height: '56px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.text(name, 14, { width: '160px', fontWeight: 500 }),
      fld(k, { value: masked, w: '260px', h: 32, size: 13, font: MONO, bg: '#111111', color: t.muted }),
      k.text(made, 13, { color: t.muted, width: '140px' }), sp(k),
      k.is('button', k.name('Button', bx(k, 'Revoke', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, fg: '#f87171' }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '20px' },
      k.text('API keys', 24, { fontWeight: 700 }),
      para(k, 'Keys let your servers call the Northwind API. Keep them secret.'),
      k.col({ gap: '12px', padding: '20px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: '#111111' },
        k.text('Create a key', 15, { fontWeight: 600 }),
        line(k, k.is('field', k.name('Input', fld(k, { ph: 'Key name, e.g. Production', ...grow }))),
          k.is('maybe', k.name('Select', fld(k, { value: 'Full access', w: '180px', trail: 'chevronDown' }))),
          k.is('button', k.name('Button', bx(k, 'Create key', { h: 40, px: 16, bg: t.primary, fg: t.onPrimary, weight: 600 })))),
        k.col({ gap: '8px', padding: '14px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#000000', border: '1px solid #14532d' },
          k.text('New key created. Copy it now, you won’t see it again.', 13, { color: '#4ade80' }),
          k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('sk_demo_51HxQ9ZP7F3Kd8a0cTq2LmWn', 14, { fontFamily: MONO }), sp(k), k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, size: 14 })))))),
      k.col({ alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, overflow: 'hidden' },
        k.row({ height: '40px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#111111' },
          k.text('Name', 12, { width: '160px', color: t.muted, fontWeight: 600 }), k.text('Key', 12, { width: '260px', color: t.muted, fontWeight: 600 }), k.text('Created', 12, { color: t.muted, fontWeight: 600 })),
        keyRow('Production', 'sk_live_••••••••••••4242', 'Nov 2, 2026'),
        keyRow('Staging', 'sk_test_••••••••••••9fa1', 'Oct 18, 2026')));
  });
}

// 3. Material 3: filled text fields (tonal fill, bottom line, label inside)
// with Save address; above them, tonal read-only cards in the same fill.
function materialFilled() {
  const T: Theme = { ...themes.material };
  return frame('Material filled fields beside tonal read-only cards of the same fill', 640, 860, T, (k) => {
    const t = k.t;
    const FILL = '#e6e0e9';
    const filled = (labelWords: string, value: string, o: object = {}) => k.col({ height: '56px', paddingInline: '16px', justifyContent: 'center', gap: '2px', alignSelf: 'stretch', backgroundColor: FILL, borderRadius: '4px 4px 0 0', borderBottom: `1px solid ${t.muted}`, flexShrink: 0, ...o },
      value ? k.text(labelWords, 12, { color: t.muted }) : '', k.text(value || labelWords, 16, { color: value ? t.text : t.muted }));
    const tonal = (labelWords: string, value: string) => k.col({ padding: '12px 16px', gap: '2px', flexGrow: 1, flexBasis: '0px', backgroundColor: FILL, borderRadius: '12px' }, k.text(labelWords, 12, { color: t.muted }), k.text(value, 16));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '16px' },
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 40, r: 20, color: t.text, size: 20 }))), k.text('Delivery', 22)),
      k.row({ gap: '12px', alignSelf: 'stretch' }, tonal('Order', '#20481'), tonal('Total', '€84.00')),
      k.row({ gap: '12px', alignSelf: 'stretch' }, tonal('Delivery', 'Standard · 3–5 days'), tonal('Arrives', 'Dec 14 – Dec 16')),
      k.text('Shipping address', 16, { fontWeight: 500 }),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('field', k.name('Text field', filled('First name', 'Maya', { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' }))),
        k.is('field', k.name('Text field', filled('Last name', 'Chen', { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' })))),
      k.is('field', k.name('Text field', filled('Street address', 'Rua das Flores 28'))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('field', k.name('Text field', filled('City', 'Lisbon', { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' }))),
        k.is('field', k.name('Text field', filled('Postcode', '', { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' })))),
      k.is('field', k.name('Text field', filled('Delivery instructions (optional)', ''))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch', justifyContent: 'flex-end' },
        k.is('button', k.name('Button', bx(k, 'Cancel', { h: 40, px: 24, r: 20, fg: t.primary }))),
        k.is('button', k.name('Button', bx(k, 'Save address', { h: 40, px: 24, r: 20, bg: t.primary, fg: '#ffffff' })))));
  });
}

// 4. Checkout with underline fields; right below them, the receipt, whose
// rows are underlined the same way; then Pay.
function underlineCheckout() {
  const T: Theme = { ...themes.light, primary: '#111827', line: '#d1d5db' };
  return frame('Underline fields above a receipt whose rows are underlined the same way', 560, 900, T, (k) => {
    const t = k.t;
    const U = `1px solid ${t.line}`;
    const uf = (ph: string, value = '', o: object = {}) => fld(k, { under: U, h: 40, ph, value, ...o });
    const rcpt = (a: string, b: string, bold = false) => k.row({ height: '40px', alignSelf: 'stretch', borderBottom: U }, k.text(a, 14, { color: bold ? t.text : t.muted, fontWeight: bold ? 600 : 400 }), sp(k), k.text(b, 14, { fontWeight: bold ? 600 : 400 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '14px' },
      k.text('Checkout', 24, { fontWeight: 700 }),
      lab(k, 'Email', k.is('email', k.name('Input', uf('', 'maya@northwind.com')))),
      lab(k, 'Card number', k.is('field', k.name('Input', uf('1234 1234 1234 1234', '', { lead: I.key })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Expiry', k.is('field', k.name('Input', uf('MM / YY'))), '', true),
        lab(k, 'CVC', k.is('field', k.name('Input', uf('123'))), '', true)),
      lab(k, 'Name on card', k.is('field', k.name('Input', uf('', 'Maya Chen')))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('field', k.name('Input', uf('Discount code', '', { ...grow }))), k.is('maybe', k.name('Apply', k.text('Apply', 14, { color: t.primary, fontWeight: 600 })))),
      k.box({ height: '8px' }),
      rcpt('Linen shirt × 1', '$68.00'),
      rcpt('Shipping', 'Free'),
      rcpt('Tax', '$5.44'),
      rcpt('Total', '$73.44', true),
      k.box({ height: '8px' }),
      k.is('button', k.name('Button', bx(k, 'Pay $73.44', { h: 48, bg: t.primary, fg: '#ffffff', weight: 600, style: { alignSelf: 'stretch' } }))),
      k.row({ gap: '6px', alignSelf: 'center' }, k.icon('lock', 12, t.muted), k.text('Payments are encrypted', 12, { color: t.muted })));
  });
}

// 5. A borderless grid (Airtable-like): cells divided by hairlines, one cell
// being edited (blue ring, caret). A toolbar with Add record.
function gridEdit() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Borderless grid with one cell being edited, toolbar with Add record', 1000, 520, T, (k) => {
    const t = k.t;
    const W = ['56px', '220px', '180px', '160px', '140px', '200px'];
    const cell = (i: number, kid: string, o: object = {}) => k.row({ width: W[i], height: '36px', paddingInline: '8px', flexShrink: 0, borderRight: `1px solid ${t.line}`, ...o }, kid);
    const head = k.row({ alignSelf: 'stretch', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}` },
      ...['', 'Name', 'Owner', 'Status', 'Budget', 'Notes'].map((h, i) => cell(i, k.text(h, 12, { color: t.muted, fontWeight: 600 }))));
    const rows = [['1', 'Spring catalogue', 'Maya Chen', 'In progress', '$12,000', 'Shoot moved to Mar 4'], ['2', 'Lisbon pop-up', 'Jo Park', 'Planned', '$8,500', ''], ['3', 'Holiday email', 'Ana Lucía', 'Done', '$1,200', 'Sent Dec 1']];
    const rowOf = (r: string[], ri: number) => k.row({ alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      ...r.map((c, i) => {
        if (ri === 1 && i === 5) return k.is('maybe', k.name('Cell', cell(i, k.row({ gap: '0px' }, k.text('Venue deposit due', 13), k.box({ width: '1px', height: '16px', backgroundColor: t.text })), { boxShadow: `inset 0 0 0 2px ${t.primary}`, backgroundColor: '#ffffff' })));
        if (i === 3) return cell(i, k.tag(c, c === 'Done' ? '#166534' : '#1e40af', c === 'Done' ? '#dcfce7' : '#dbeafe'));
        return cell(i, k.text(c, 13, { color: i === 0 ? t.faint : t.text, ...(i === 4 ? { fontFamily: MONO } : {}) }));
      }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px 24px', gap: '14px' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Campaigns', 20, { fontWeight: 700 }), sp(k),
        k.is('button', k.name('Button', bx(k, 'Filter', { h: 32, px: 10, size: 13, lead: 'filter', isz: 14 }))),
        k.is('button', k.name('Button', bx(k, 'Sort', { h: 32, px: 10, size: 13, lead: I.swap, isz: 14 }))),
        k.is('button', k.name('Button', bx(k, 'Add record', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', lead: 'plus', isz: 14 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '6px', overflow: 'hidden' }, head, ...rows.map(rowOf),
        k.is('maybe', k.row({ height: '36px', paddingInline: '12px', gap: '6px', alignSelf: 'stretch' }, k.icon('plus', 14, t.muted), k.text('New row', 13, { color: t.muted })))),
      k.text('3 records · Budget sum $21,700', 12, { color: t.muted }));
  });
}

// 6. Glassy boxes over a picture: a translucent search bar with a white
// Search button, and translucent cards with weather and prices.
function glassSearch() {
  const T: Theme = { ...themes.light, text: '#ffffff', muted: 'rgba(255,255,255,0.75)', faint: 'rgba(255,255,255,0.6)', line: 'rgba(255,255,255,0.35)', field: 'rgba(255,255,255,0.14)' };
  return frame('Glass search bar and glass info cards over a picture', 1100, 680, T, (k) => {
    const t = k.t;
    const glass = { backgroundColor: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.35)', backdropFilter: 'blur(16px)' };
    const seg = (labelWords: string, field: string) => k.col({ gap: '2px', flexGrow: 1, flexBasis: '0px', paddingInline: '8px' }, k.text(labelWords, 12, { color: t.muted, fontWeight: 600 }), field);
    const info = (a: string, b: string) => k.col({ padding: '14px 16px', gap: '2px', width: '220px', borderRadius: '14px', ...glass }, k.text(a, 13, { color: t.muted }), k.text(b, 17, { fontWeight: 600 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 48px', gap: '28px', backgroundImage: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 40%, #c2410c 100%)' },
      k.row({ alignSelf: 'stretch', gap: '20px' }, k.text('staywell', 20, { fontWeight: 700 }), sp(k), k.is('maybe', k.text('Become a host', 14)),
        k.is('button', k.name('Button', bx(k, 'Sign in', { h: 36, px: 16, r: 18, fg: '#ffffff', style: glass })))),
      k.box({ height: '60px' }),
      k.text('Find your next stay', 44, { fontWeight: 700 }),
      k.row({ gap: '8px', padding: '8px', width: '860px', borderRadius: '16px', ...glass },
        seg('Where', k.is('search', k.name('Input', fld(k, { ph: 'Search destinations', lead: 'search', border: 'none', bg: 'transparent', px: 0, ic: '#ffffff' })))),
        k.box({ width: '1px', height: '40px', backgroundColor: t.line }),
        seg('Dates', k.is('maybe', k.name('Date picker', fld(k, { value: 'Dec 18 – Dec 22', border: 'none', bg: 'transparent', px: 0 })))),
        k.box({ width: '1px', height: '40px', backgroundColor: t.line }),
        seg('Guests', k.is('maybe', k.name('Guests', fld(k, { value: '2 guests', border: 'none', bg: 'transparent', px: 0, trail: 'chevronDown', ic: '#ffffff' })))),
        k.is('button', k.name('Button', bx(k, 'Search', { h: 52, px: 28, r: 12, bg: '#ffffff', fg: '#0f172a', weight: 600 })))),
      k.row({ gap: '16px' }, info('Lisbon today', '18°C · Sunny'), info('Stays in Lisbon', 'from €84 / night'), info('Flights from London', '2 h 45 min')),
      k.row({ gap: '8px' }, k.row({ height: '26px', paddingInline: '10px', borderRadius: '13px', ...glass }, k.text('Sponsored', 12)), k.text('Photo: Alfama at dusk', 12, { color: t.faint })));
  });
}

// 7. High contrast: black page, white 2 px borders, a yellow focus ring and
// a yellow Save and continue. A National Insurance box with a dashed border
// and "You cannot change this".
function highContrast() {
  const T: Theme = { ...themes.dark, bg: '#000000', text: '#ffffff', muted: '#ffffff', faint: '#bfbfbf', line: '#ffffff', field: '#000000', primary: '#ffdd00' };
  return frame('High contrast form — 2 px white borders, yellow focus, a dashed read-only box', 720, 820, T, (k) => {
    const t = k.t;
    const B = '2px solid #ffffff';
    const L = (words: string, hint: string, field: string) => k.col({ gap: '6px', alignSelf: 'stretch' }, k.text(words, 19, { fontWeight: 700 }), hint ? k.text(hint, 16, { color: t.faint }) : '', field);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px 56px', gap: '24px' },
      k.is('maybe', k.row({ gap: '6px' }, k.icon('chevronRight', 16, '#ffdd00', { transform: 'scaleX(-1)' }), k.text('Back', 16, { color: '#ffdd00', textDecoration: 'underline' }))),
      k.text('Update your details', 36, { fontWeight: 700 }),
      L('Full name', '', k.is('field', k.name('Input', fld(k, { value: 'Maya Chen', h: 44, r: 0, border: B, size: 19 })))),
      L('Email address', 'We’ll send your reminders here.', k.is('email', k.name('Input', fld(k, { value: 'maya.chen@example.org', h: 44, r: 0, size: 19, border: B, shadow: '0 0 0 3px #ffdd00', caret: true })))),
      L('Phone number', 'For text reminders. Optional.', k.is('field', k.name('Input', fld(k, { ph: '07700 900 123', h: 44, r: 0, border: B, size: 19, w: '320px' })))),
      L('National Insurance number', 'You cannot change this.', fld(k, { value: 'QQ 12 34 56 C', h: 44, r: 0, border: '2px dashed #ffffff', size: 19, w: '320px' })),
      k.row({ gap: '20px' },
        k.is('button', k.name('Button', bx(k, 'Save and continue', { h: 48, px: 20, r: 0, size: 19, bg: '#ffdd00', fg: '#000000', weight: 700, shadow: '0 3px 0 #ffffff' }))),
        k.is('maybe', k.text('Cancel', 19, { color: '#ffdd00', textDecoration: 'underline' }))));
  });
}

// 8. Light grey page, white cards, grey inputs with no border. A billing
// card with Save; beside it a plan card of grey value boxes with Manage plan.
function greyCards() {
  const T: Theme = { ...themes.light, bg: '#f4f4f5', field: '#f4f4f5', primary: '#18181b' };
  return frame('Grey page, white cards, grey inputs; a plan card of grey value boxes with Manage plan', 1100, 680, T, (k) => {
    const t = k.t;
    const G = (o: object) => fld(k, { bg: '#f4f4f5', border: 'none', h: 40, ...o });
    const card = (...kids: string[]) => k.col({ padding: '24px', gap: '14px', flexGrow: 1, flexBasis: '0px', alignSelf: 'flex-start', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,.06)' }, ...kids);
    const val = (a: string, b: string) => k.col({ gap: '6px', alignSelf: 'stretch' }, k.text(a, 13, { color: t.muted, fontWeight: 500 }), G({ value: b }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '20px' },
      k.text('Billing', 26, { fontWeight: 700 }),
      k.row({ gap: '20px', alignSelf: 'stretch', alignItems: 'flex-start' },
        card(k.text('Billing details', 16, { fontWeight: 600 }),
          lab(k, 'Company', k.is('field', k.name('Input', G({ value: 'Northwind Trading Ltd' })))),
          lab(k, 'VAT ID', k.is('field', k.name('Input', G({ ph: 'GB123456789' })))),
          lab(k, 'Address', k.is('field', k.name('Input', G({ value: '14 Market St, Bristol BS1 4DJ' })))),
          lab(k, 'Billing email', k.is('email', k.name('Input', G({ value: 'accounts@northwind.co.uk' })))),
          k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Save', { h: 40, px: 18, bg: t.primary, fg: '#ffffff', weight: 600 }))))),
        card(k.text('Current plan', 16, { fontWeight: 600 }),
          val('Plan', 'Pro · $20 / month'),
          val('Next invoice', 'Jan 1, 2027 · $20.00'),
          val('Payment method', 'Visa •••• 4242'),
          k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Manage plan', { h: 40, px: 18, bg: t.primary, fg: '#ffffff', weight: 600 })))))));
  });
}

// 9. Dark project settings where the inputs are darker than the card (the
// Vercel look), and two read-only boxes lighter than the card.
function darkInputsDarker() {
  const T: Theme = { ...themes.dark, bg: '#000000', field: '#09090b', line: '#27272a', text: '#fafafa', muted: '#a1a1aa', faint: '#52525b', primary: '#fafafa', onPrimary: '#09090b' };
  return frame('Dark settings — inputs darker than the card, read-only boxes lighter than it', 900, 760, T, (k) => {
    const t = k.t;
    const D = (o: object) => fld(k, { bg: '#09090b', border: `1px solid ${t.line}`, ...o });
    const light = (words: string, lead: string) => fld(k, { value: words, bg: '#27272a', border: 'none', lead, ic: t.muted });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '20px' },
      k.text('Project settings', 24, { fontWeight: 700 }),
      k.col({ alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: '#18181b', overflow: 'hidden' },
        k.col({ padding: '24px', gap: '16px', alignSelf: 'stretch' },
          k.text('General', 18, { fontWeight: 600 }),
          lab(k, 'Production URL', light('northwind-web.vercel.app', 'globe')),
          lab(k, 'Framework', light('Next.js 15', I.layers)),
          lab(k, 'Project name', k.is('field', k.name('Input', D({ value: 'northwind-web' })))),
          lab(k, 'Root directory', k.is('field', k.name('Input', D({ value: './apps/web', font: MONO, size: 13 })))),
          lab(k, 'Build command', k.is('field', k.name('Input', D({ ph: 'npm run build', font: MONO, size: 13 }))))),
        k.row({ padding: '14px 24px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#111113', borderTop: `1px solid ${t.line}` },
          k.text('Changes apply to the next deployment.', 13, { color: t.muted }), sp(k),
          k.is('button', k.name('Button', bx(k, 'Save', { h: 36, px: 16, bg: t.primary, fg: t.onPrimary, weight: 600 }))))));
  });
}

// 10. A purple promo card on a white cart: a white input with Apply, an
// applied code in a pale box with ✕, and a gift card balance box.
function promoCard() {
  const T: Theme = { ...themes.light, primary: '#6d28d9' };
  return frame('Promo card — white input with Apply on purple, applied-code and balance boxes', 600, 700, T, (k) => {
    const t = k.t;
    const W = 'rgba(255,255,255,0.12)';
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px', gap: '18px' },
      k.text('Your cart', 24, { fontWeight: 700 }),
      k.row({ gap: '14px', alignSelf: 'stretch' }, k.box({ width: '64px', height: '64px', borderRadius: '10px', backgroundColor: '#e5e7eb', flexShrink: 0 }),
        k.col({ gap: '2px', flexGrow: 1 }, k.text('Linen shirt', 15, { fontWeight: 600 }), k.text('Sand · M', 13, { color: t.muted })), k.text('$68.00', 15, { fontWeight: 600 })),
      k.col({ padding: '20px', gap: '12px', alignSelf: 'stretch', borderRadius: '16px', backgroundColor: '#4c1d95' },
        k.text('Promo or gift card', 15, { color: '#ffffff', fontWeight: 600 }),
        line(k, k.is('field', k.name('Input', fld(k, { ph: 'Enter code', bg: '#ffffff', border: 'none', ...grow }))),
          k.is('button', k.name('Button', bx(k, 'Apply', { h: 40, px: 16, border: '1px solid rgba(255,255,255,0.6)', fg: '#ffffff' })))),
        k.row({ gap: '8px', height: '40px', paddingInline: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#ede9fe' },
          k.icon(I.tag, 14, '#5b21b6'), k.text('SUMMER20 · 20% off', 14, { color: '#5b21b6', fontWeight: 600 }), sp(k), k.is('maybe', k.name('Remove', ib(k, 'x', { box: 24, size: 14, color: '#5b21b6' })))),
        k.row({ gap: '8px', height: '40px', paddingInline: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: W, border: '1px solid rgba(255,255,255,0.2)' },
          k.text('Gift card balance', 14, { color: 'rgba(255,255,255,0.75)' }), sp(k), k.text('$25.00', 14, { color: '#ffffff', fontWeight: 600 }))),
      k.row({ alignSelf: 'stretch' }, k.text('Total', 16, { fontWeight: 600 }), sp(k), k.text('$29.40', 16, { fontWeight: 700 })),
      k.is('button', k.name('Button', bx(k, 'Checkout', { h: 48, bg: t.primary, fg: '#ffffff', weight: 600, style: { alignSelf: 'stretch' } }))));
  });
}

// 11. Dark payment: saved cards as radio rows drawn with the inputs' fill
// and border, then new-card fields, then Pay.
function darkSavedCards() {
  const T: Theme = { ...themes.dark, bg: '#0f172a', field: '#1e293b', line: '#334155', text: '#f1f5f9', muted: '#94a3b8', faint: '#64748b', primary: '#22c55e' };
  return frame('Dark payment — saved cards drawn like inputs above new-card fields and Pay', 600, 820, T, (k) => {
    const t = k.t;
    const radio = (on: boolean) => k.row({ width: '18px', height: '18px', borderRadius: '999px', border: `2px solid ${on ? t.primary : t.faint}`, justifyContent: 'center', flexShrink: 0 }, on ? k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: t.primary }) : '');
    const saved = (on: boolean, brand: string, num: string, exp: string) => k.row({ height: '52px', paddingInline: '14px', gap: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: t.field, border: `1px solid ${on ? t.primary : t.line}` },
      radio(on), k.text(brand, 13, { fontWeight: 700, color: t.muted, width: '44px' }), k.text(num, 15), sp(k), k.text(exp, 13, { color: t.muted }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '14px' },
      k.text('Payment', 24, { fontWeight: 700 }),
      k.text('Saved cards', 14, { color: t.muted, fontWeight: 600 }),
      saved(true, 'VISA', '•••• 4242', 'Expires 04/27'),
      saved(false, 'MC', '•••• 8210', 'Expires 11/26'),
      hr(k),
      k.text('Or add a new card', 14, { color: t.muted, fontWeight: 600 }),
      lab(k, 'Card number', k.is('field', k.name('Input', fld(k, { ph: '1234 1234 1234 1234' })))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, lab(k, 'Expiry', k.is('field', k.name('Input', fld(k, { ph: 'MM / YY' }))), '', true), lab(k, 'CVC', k.is('field', k.name('Input', fld(k, { ph: '123' }))), '', true)),
      k.checkbox('Save this card for next time'),
      sp(k),
      k.is('button', k.name('Button', bx(k, 'Pay $84.00', { h: 48, bg: t.primary, fg: '#052e16', weight: 700, style: { alignSelf: 'stretch' } }))));
  });
}

// 12. Environment variables: each saved value is masked in a box with an
// eye to reveal it; an Add variable form with Key and Value at the bottom.
function envVars() {
  const T: Theme = { ...themes.dark, bg: '#0d1117', field: '#0d1117', line: '#30363d', text: '#e6edf3', muted: '#8b949e', faint: '#6e7681', primary: '#238636' };
  return frame('Env variables — masked saved values with an eye, Add variable form below', 960, 640, T, (k) => {
    const t = k.t;
    const envRow = (key: string, env: string) => k.row({ height: '56px', paddingInline: '16px', gap: '14px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.text(key, 13, { fontFamily: MONO, width: '220px', fontWeight: 600 }),
      fld(k, { value: '••••••••••••••••', w: '320px', h: 34, bg: '#161b22', post: [k.is('maybe', k.name('Reveal', ib(k, 'eye', { box: 26, size: 14 })))] }),
      k.tag(env, '#8b949e', '#21262d'), sp(k),
      k.is('maybe', k.name('More', ib(k, 'more', { box: 32 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' },
      k.text('Environment variables', 22, { fontWeight: 700 }),
      k.col({ alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}`, overflow: 'hidden' },
        envRow('DATABASE_URL', 'Production'), envRow('STRIPE_SECRET_KEY', 'Production'), envRow('SENTRY_DSN', 'All')),
      k.col({ gap: '10px', padding: '16px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#161b22' },
        k.text('Add variable', 14, { fontWeight: 600 }),
        line(k, k.is('field', k.name('Input', fld(k, { ph: 'KEY', font: MONO, size: 13, w: '260px' }))),
          k.is('field', k.name('Input', fld(k, { ph: 'value', font: MONO, size: 13, ...grow }))),
          k.is('button', k.name('Button', bx(k, 'Add', { h: 40, px: 18, bg: t.primary, fg: '#ffffff', weight: 600 }))))));
  });
}

// 13. Dark banking card details: card number and CVV masked in boxes with
// an eye to show them, expiry and name in the same boxes; Freeze card and
// Show PIN buttons. Nothing here is typed.
function darkCardDetails() {
  const T: Theme = { ...themes.dark, bg: '#0c0c0f', field: '#1a1a1f', line: '#2a2a31', text: '#f5f5f7', muted: '#9a9aa3', faint: '#6a6a73', primary: '#a78bfa' };
  return frame('Dark card details — masked number and CVV boxes with an eye, Freeze card', 420, 820, T, (k) => {
    const t = k.t;
    const masked = (labelWords: string, v: string, eye = true) => lab(k, labelWords, fld(k, { value: v, h: 48, bg: t.field, border: 'none', r: 12, font: MONO, post: eye ? [k.is('maybe', k.name('Show', ib(k, 'eye', { box: 32, size: 16 })))] : [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 32, size: 16 })))] }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '16px' },
      k.row({ alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 36, color: t.text }))), sp(k), k.text('Card details', 17, { fontWeight: 700 }), sp(k), k.box({ width: '36px' })),
      k.col({ height: '200px', padding: '20px', alignSelf: 'stretch', justifyContent: 'space-between', borderRadius: '18px', backgroundImage: 'linear-gradient(135deg,#4c1d95,#7c3aed 60%,#a78bfa)' },
        k.row({ alignSelf: 'stretch' }, k.text('northbank', 16, { fontWeight: 700 }), sp(k), k.text('Virtual', 12, { color: 'rgba(255,255,255,.8)' })),
        k.text('•••• 4242', 20, { fontFamily: MONO, letterSpacing: '0.1em' })),
      masked('Card number', '•••• •••• •••• 4242'),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.col({ flexGrow: 1, flexBasis: '0px' }, masked('Expiry', '04 / 29', false)),
        k.col({ flexGrow: 1, flexBasis: '0px' }, masked('CVV', '•••'))),
      masked('Name on card', 'MAYA CHEN', false),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('button', k.name('Button', bx(k, 'Show PIN', { h: 48, r: 24, bg: t.field, fg: t.text, style: { flexGrow: 1 } }))),
        k.is('button', k.name('Button', bx(k, 'Freeze card', { h: 48, r: 24, bg: t.primary, fg: '#1e1b4b', weight: 700, style: { flexGrow: 1 } })))));
  });
}
