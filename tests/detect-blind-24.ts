// Blind set 24: lists and rows. A products table with one row in edit
// mode; account rows with a value and Edit beside rows with real inputs;
// API keys with a masked key in a box with an eye, a freshly made key and
// a create form; environment variables with masked values, eyes and a ⋯
// at the far end; saved cards and addresses with Default tags, a CVC in
// the chosen card and a new-address form; team members with role selects
// beside role words and a greyed select; variants with price and stock
// inputs per row and a locked price; a spreadsheet; a board with a
// quick-add card under real cards; a todo list drawn as bordered boxes; a
// thread with quoted replies above an open reply box; an inbox.
// Written without reading the detector. Only real fields, buttons, eyes and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  productsInline(), accountRows(), apiKeys(), envVars(), savedPayment(), team(), variants(), sheet(), boardQuickAdd(), todos(), replies(), inbox(), bankAccounts(), wifi(), issues(), review(),
];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' }, ...kids);
const cell = (k: K, w: string, width: number, o: object = {}) => k.text(w, 14, { width: `${width}px`, ...o });
const W = (n: number) => ({ width: `${n}px`, alignSelf: 'auto', flexShrink: 0 });

// 1. Products table: the second row is open for editing with Name, SKU,
// Price and Stock inputs and a solid ✓ and an outlined ✕; the other rows
// are words, one shaded as hovered; status tags; search and Add product.
function productsInline() {
  const T: Theme = { ...themes.light, primary: '#008060' };
  return frame('Products — one row in edit mode with inputs and ✓ / ✕, the rest words, a hovered row shaded', 1100, 560, T, (k) => {
    const t = k.t;
    const r = (name: string, sku: string, price: string, stock: string, st: [string, string, string], hover = false) => k.row({ height: '56px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: hover ? '#f6f6f7' : 'transparent' },
      k.row({ width: '40px', height: '40px', borderRadius: '6px', backgroundColor: '#e3e3e3', flexShrink: 0 }), cell(k, name, 260, { fontWeight: 500 }), cell(k, sku, 140, { fontFamily: MONO, color: t.muted }), cell(k, price, 120), cell(k, stock, 100), k.tag(...st), sp(k));
    return page(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Products', 22, { fontWeight: 700 }), sp(k), k.is('search', k.name('Search', fld(k, { ph: 'Search products', lead: 'search', w: '260px', h: 36 }))), k.is('button', k.name('Button', pri(k, 'Add product', { h: 36 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        k.row({ height: '40px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#f6f6f7', borderRadius: '10px 10px 0 0' }, k.box({ width: '40px' }), ...[['Product', 260], ['SKU', 140], ['Price', 120], ['Stock', 100], ['Status', 80]].map(([w, n]) => cell(k, w as string, n as number, { fontSize: '12px', color: t.muted, fontWeight: 600 }))),
        r('Linen shirt — Sand', 'LS-001', '$48.00', '24', ['Active', '#166534', '#dcfce7']),
        k.row({ height: '64px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: '#f1f8f5' },
          k.row({ width: '40px', height: '40px', borderRadius: '6px', backgroundColor: '#e3e3e3', flexShrink: 0 }),
          k.is('field', k.name('Input', fld(k, { value: 'Linen shirt — Olive', h: 36, style: W(260) }))),
          k.is('field', k.name('Input', fld(k, { value: 'LS-002', h: 36, font: MONO, style: W(140) }))),
          k.is('field', k.name('Input', fld(k, { value: '48.00', h: 36, pre: [k.text('$', 14, { color: t.muted })], style: W(120) }))),
          k.is('field', k.name('Input', fld(k, { value: '7', h: 36, style: W(100) }))),
          k.tag('Active', '#166534', '#dcfce7'), sp(k),
          k.is('button', k.name('Save', ib(k, 'check', { box: 32, bg: t.primary, color: '#ffffff' }))), k.is('maybe', k.name('Cancel', ib(k, 'x', { box: 32, border: `1px solid ${t.line}`, color: t.text })))),
        r('Wool overshirt', 'WO-114', '$120.00', '0', ['Sold out', '#92400e', '#fef3c7'], true),
        r('Canvas tote', 'CT-020', '$32.00', '58', ['Draft', '#374151', '#f3f4f6']),
        r('Cotton tee — White', 'CT-101', '$28.00', '140', ['Active', '#166534', '#dcfce7'])));
  });
}

// 2. Account: rows of a label, a value and Edit / Change / Add; Password
// shows dots in a shaded box with Change after it; Recovery email shows
// its value in a bordered box with Edit far at the row's end; Username is
// open with an input, Save and Cancel. A Public profile card below has a
// real Bio and Website with Save changes.
function accountRows() {
  const T: Theme = { ...themes.light, primary: '#0969da', line: '#d0d7de' };
  return frame('Account — value rows with Edit, a dots box with Change, a bordered value box, one row open, a real form below', 900, 900, T, (k) => {
    const t = k.t;
    const link = (w: string) => k.is('maybe', k.name('Link', k.text(w, 14, { color: t.primary, fontWeight: 500 })));
    const r = (l: string, value: string, act: string) => k.row({ minHeight: '56px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, paddingBlock: '8px' }, k.text(l, 14, { width: '180px', color: t.muted }), value, sp(k), act);
    return page(k,
      k.text('Account', 24, { fontWeight: 700 }),
      k.col({ alignSelf: 'stretch' },
        r('Name', k.text('Maya Chen', 14), link('Edit')),
        r('Email', k.row({ gap: '8px' }, k.text('maya@acme.com', 14), k.tag('Verified', '#1a7f37', '#dafbe1')), link('Edit')),
        r('Phone', k.text('Not set', 14, { color: t.muted }), link('Add')),
        r('Password', k.row({ height: '36px', paddingInline: '12px', borderRadius: '6px', backgroundColor: '#f6f8fa', width: '260px', flexShrink: 0 }, k.text('••••••••••••', 14)), k.is('maybe', k.name('Button', bx(k, 'Change', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}` })))),
        r('Recovery email', fld(k, { value: 'maya.chen@gmail.com', h: 36, style: W(320) }), link('Edit')),
        k.col({ gap: '10px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, paddingBlock: '14px' },
          k.row({ gap: '16px', alignSelf: 'stretch' }, k.text('Username', 14, { width: '180px', color: t.muted }),
            k.is('field', k.name('Input', fld(k, { value: 'maya_c', h: 36, border: `2px solid ${t.primary}`, style: W(320) }))), sp(k)),
          k.row({ gap: '8px', paddingLeft: '196px' }, k.is('button', k.name('Button', bx(k, 'Save', { h: 32, px: 14, size: 13, bg: '#1f883d', fg: '#ffffff', weight: 600 }))), k.is('button', k.name('Button', bx(k, 'Cancel', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}` }))))),
        r('Two-step login', k.tag('On', '#1a7f37', '#dafbe1'), link('Manage'))),
      k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
        k.text('Public profile', 16, { fontWeight: 600 }),
        lab(k, 'Bio', k.is('field', k.name('Textarea', k.col({ height: '80px', padding: '10px 12px', borderRadius: '6px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Designing tools for field teams.', 14))))),
        lab(k, 'Website', k.is('field', k.name('Input', fld(k, { ph: 'https://', h: 36 })))),
        k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Save changes', { h: 36, px: 14, bg: '#1f883d', fg: '#ffffff', weight: 600 }))))));
  });
}

// 3. API keys: a create form (Name, Permissions, Expires, Create key); a
// green banner with the new key in full, Copy and Done; a list whose keys
// show as a mono prefix pill, and one whose masked key sits in a bordered
// box with an eye inside it and Revoke at the row's end.
function apiKeys() {
  const T: Theme = { ...themes.light, primary: '#635bff' };
  return frame('API keys — create form, new key with Copy / Done, masked key in a box with an eye, Revoke', 1000, 760, T, (k) => {
    const t = k.t;
    const revoke = () => k.is('maybe', k.name('Button', bx(k, 'Revoke', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, fg: '#df1b41' })));
    const r = (n: string, key: string, made: string, used: string) => k.row({ height: '60px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.text(n, 14, { width: '160px', fontWeight: 500 }), key, k.text(made, 13, { color: t.muted, width: '110px' }), k.text(used, 13, { color: t.muted, width: '110px' }), sp(k), revoke());
    return page(k,
      k.text('API keys', 24, { fontWeight: 700 }),
      k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-end', padding: '16px', borderRadius: '10px', border: `1px solid ${t.line}` },
        lab(k, 'Name', k.is('field', k.name('Input', fld(k, { ph: 'e.g. Zapier sync' }))), '', true),
        k.col({ gap: '6px', width: '200px' }, k.label('Permissions'), k.is('maybe', k.name('Select', fld(k, { value: 'Read only', trail: 'chevronDown' })))),
        k.col({ gap: '6px', width: '160px' }, k.label('Expires'), k.is('maybe', k.name('Select', fld(k, { value: 'In 90 days', trail: 'chevronDown' })))),
        k.is('button', k.name('Button', pri(k, 'Create key')))),
      k.col({ padding: '16px', gap: '10px', alignSelf: 'stretch', borderRadius: '10px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0' },
        k.text('Copy your key now. You won’t see it again.', 14, { fontWeight: 600, color: '#065f46' }),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.row({ height: '40px', paddingInline: '12px', flexGrow: 1, borderRadius: '8px', backgroundColor: '#ffffff', border: '1px solid #a7f3d0' }, k.text('rk_demo_51Hq8sKJ2fTzA9xLmQwE3vR7', 13, { fontFamily: MONO })),
          k.is('button', k.name('Button', sec(k, 'Copy', { lead: 'copy', isz: 14 }))), k.is('button', k.name('Button', bx(k, 'Done', { h: 40, px: 16, bg: '#065f46', fg: '#ffffff', weight: 600 }))))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        k.row({ height: '40px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#f6f8fa', borderRadius: '10px 10px 0 0' }, ...[['Name', 160], ['Key', 300], ['Created', 110], ['Last used', 110]].map(([w, n]) => cell(k, w as string, n as number, { fontSize: '12px', color: t.muted, fontWeight: 600 }))),
        r('Zapier sync', k.row({ width: '300px' }, bx(k, 'rk_live_…3f9a', { h: 26, px: 8, r: 6, size: 12, bg: '#f3f4f6', font: MONO, fg: t.text, weight: 400 })), 'Mar 3', '2 h ago'),
        r('Billing worker', fld(k, { value: '••••••••••••••••••••', h: 36, size: 13, font: MONO, post: [k.is('maybe', k.name('Reveal', ib(k, 'eye', { box: 26, size: 14 })))], style: W(300) }), 'Jan 12', 'Yesterday'),
        r('Old export job', k.row({ width: '300px' }, bx(k, 'rk_live_…7c1d', { h: 26, px: 8, r: 6, size: 12, bg: '#f3f4f6', font: MONO, fg: t.muted, weight: 400 })), 'Aug 2', 'Never')));
  });
}

// 4. Environment variables: an add form (Key, Value, environments as
// checkboxes, Import .env and Save); rows with a mono key, a masked value
// in a box with an eye inside, the environments as words, an update time
// and a ⋯ at the far end; one row revealed.
function envVars() {
  const T: Theme = { ...themes.dark, bg: '#0a0a0a', field: '#0a0a0a', line: '#2e2e2e', text: '#ededed', muted: '#a1a1a1', faint: '#6b6b6b', primary: '#ededed' };
  return frame('Environment variables — add form, masked values with an eye inside, words then ⋯ far away', 1100, 680, T, (k) => {
    const t = k.t;
    const r = (key: string, value: string, eye: string, envs: string, when: string) => k.row({ height: '64px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.text(key, 13, { fontFamily: MONO, width: '220px' }),
      fld(k, { value, h: 36, size: 13, font: MONO, post: [k.is('maybe', k.name('Reveal', ib(k, eye, { box: 26, size: 14 })))], style: W(340) }),
      k.text(envs, 13, { color: t.muted, width: '200px' }), k.text(when, 13, { color: t.muted }), sp(k), k.is('maybe', k.name('More', ib(k, 'more', { box: 32, size: 16, color: t.text }))));
    return page(k,
      k.text('Environment Variables', 24, { fontWeight: 700 }),
      k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
        k.row({ gap: '12px', alignSelf: 'stretch' },
          lab(k, 'Key', k.is('field', k.name('Input', fld(k, { ph: 'e.g. CLIENT_KEY', font: MONO }))), '', true),
          lab(k, 'Value', k.is('field', k.name('Input', fld(k, { ph: 'Paste a value', font: MONO }))), '', true)),
        k.row({ gap: '20px' }, k.checkbox('Production', true), k.checkbox('Preview', true), k.checkbox('Development')),
        k.row({ gap: '8px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, paddingTop: '14px' },
          k.is('button', k.name('Button', bx(k, 'Import .env', { h: 36, px: 12, border: `1px solid ${t.line}`, lead: 'upload', isz: 14 }))), sp(k),
          k.is('button', k.name('Button', bx(k, 'Save', { h: 36, px: 16, bg: '#ededed', fg: '#0a0a0a', weight: 600 }))))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        r('DATABASE_URL', '••••••••••••••••••••••••', 'eye', 'Production, Preview', 'Updated 2d ago'),
        r('STRIPE_SECRET_KEY', '••••••••••••••••••••••••', 'eye', 'Production', 'Updated 5d ago'),
        r('NEXT_PUBLIC_SITE', 'https://acme.com', 'eyeOff', 'All environments', 'Updated Mar 3')));
  });
}

// 5. Checkout payment: saved cards as bordered radio cards ("Visa •••• 4242
// · Default", an expired Mastercard) with a CVC field inside the chosen
// one; saved addresses as bordered cards with Default and Edit; a new
// address form open with Save address; Pay.
function savedPayment() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Checkout — saved cards with Default, CVC inside the chosen card, address cards, new address form, Pay', 900, 960, T, (k) => {
    const t = k.t;
    const radio = (on: boolean) => k.row({ width: '18px', height: '18px', borderRadius: '999px', border: on ? `5px solid ${t.primary}` : `1px solid ${t.faint}`, flexShrink: 0 });
    const card = (on: boolean, ...kids: string[]) => k.col({ padding: '14px 16px', gap: '12px', alignSelf: 'stretch', borderRadius: '10px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}` }, ...kids);
    const addr = (n: string, lines: string, def = false) => k.col({ padding: '14px 16px', gap: '6px', flexGrow: 1, flexBasis: '0px', borderRadius: '10px', border: `1px solid ${t.line}` },
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(n, 14, { fontWeight: 600 }), def ? k.tag('Default', '#1e40af', '#dbeafe') : '', sp(k), k.is('maybe', k.name('Link', k.text('Edit', 13, { color: '#2563eb', fontWeight: 500 })))),
      para(k, lines, 13, { color: t.text }));
    return page(k,
      k.text('Payment', 20, { fontWeight: 700 }),
      card(true, k.row({ gap: '12px', alignSelf: 'stretch' }, radio(true), k.row({ width: '40px', height: '26px', borderRadius: '4px', backgroundColor: '#1a1f71', flexShrink: 0 }), k.text('Visa •••• 4242', 14, { fontWeight: 600 }), k.text('Expires 08/27', 13, { color: t.muted }), k.tag('Default', '#1e40af', '#dbeafe'), sp(k)),
        k.row({ gap: '10px', paddingLeft: '30px' }, k.text('Security code for this card', 13, { color: t.muted }), k.is('field', k.name('Input/CVC', fld(k, { ph: 'CVC', h: 36, style: W(100) }))))),
      card(false, k.row({ gap: '12px', alignSelf: 'stretch' }, radio(false), k.row({ width: '40px', height: '26px', borderRadius: '4px', backgroundColor: '#eb001b', flexShrink: 0 }), k.text('Mastercard •••• 8210', 14, { fontWeight: 600 }), k.text('Expired 01/26', 13, { color: '#dc2626' }), sp(k), k.is('maybe', k.name('Link', k.text('Update', 13, { color: '#2563eb', fontWeight: 500 }))))),
      k.is('maybe', k.name('Button', bx(k, 'Add a new card', { h: 36, px: 12, lead: 'plus', isz: 14, style: { alignSelf: 'flex-start' } }))),
      hr(k),
      k.text('Ship to', 20, { fontWeight: 700 }),
      k.row({ gap: '12px', alignSelf: 'stretch' }, addr('Home', '12 Elm Street, Apt 4\nPortland, OR 97205', true), addr('Office', '400 Pine Street, Floor 3\nPortland, OR 97204')),
      k.col({ padding: '16px', gap: '12px', alignSelf: 'stretch', borderRadius: '10px', backgroundColor: '#f9fafb' },
        k.text('New address', 14, { fontWeight: 600 }),
        lab(k, 'Street', k.is('field', k.name('Input', fld(k, { ph: 'Street and number' })))),
        k.row({ gap: '12px', alignSelf: 'stretch' }, lab(k, 'City', k.is('field', k.name('Input', fld(k, { value: 'Portland' }))), '', true), lab(k, 'ZIP', k.is('field', k.name('Input', fld(k, { ph: '97205' }))), '', true)),
        k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Save address', { h: 36 }))))),
      k.is('button', k.name('Button', pri(k, 'Pay $84.00', { h: 48, style: { alignSelf: 'stretch' } }))));
  });
}

// 6. Members: an invite row (email, role select, Send invite); members
// with "Owner" as words, role selects, your own row with a greyed select,
// and a pending invite with Resend and Revoke as words.
function team() {
  const T: Theme = { ...themes.light, primary: '#5e6ad2' };
  return frame('Members — role selects beside role words, a greyed select on your own row, pending Resend / Revoke', 960, 640, T, (k) => {
    const t = k.t;
    const sel = (w: string) => k.is('maybe', k.name('Select', fld(k, { value: w, h: 32, size: 13, trail: 'chevronDown', style: W(130) })));
    const m = (i: string, bg: string, n: string, e: string, role: string, extra = '') => k.row({ height: '60px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      av(k, i, bg, '#1f2937', 32), k.col({ flexGrow: 1 }, k.row({ gap: '6px' }, k.text(n, 14, { fontWeight: 500 }), extra), k.text(e, 12, { color: t.muted })), k.row({ width: '130px' }, role),
      k.is('maybe', k.name('More', ib(k, 'more', { box: 28, size: 16 }))));
    return page(k,
      k.text('Members', 22, { fontWeight: 700 }),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('field', k.name('Input', fld(k, { ph: 'Email addresses, comma separated', lead: 'mail', style: { flexGrow: 1, alignSelf: 'auto' } }))),
        k.is('maybe', k.name('Select', fld(k, { value: 'Member', trail: 'chevronDown', style: W(140) }))),
        k.is('button', k.name('Button', pri(k, 'Send invite')))),
      k.col({ alignSelf: 'stretch' },
        m('MC', '#fde68a', 'Maya Chen', 'maya@acme.com', k.text('Owner', 13, { color: t.muted })),
        m('JP', '#bfdbfe', 'Jo Park', 'jo@acme.com', sel('Admin')),
        m('AL', '#fecdd3', 'Ana Lucía', 'ana@acme.com', sel('Member')),
        m('RO', '#bbf7d0', 'Rafael Ortiz', 'rafael@acme.com', fld(k, { value: 'Member', h: 32, size: 13, color: t.faint, bg: '#f3f4f6', border: 'none', trail: 'chevronDown', style: { ...W(130), opacity: 0.7 } }), k.tag('You', '#374151', '#f3f4f6', { h: 18, size: 11 })),
        k.row({ height: '60px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
          k.row({ width: '32px', height: '32px', borderRadius: '999px', border: `1px dashed ${t.faint}`, justifyContent: 'center', flexShrink: 0 }, k.icon('mail', 14, t.faint)),
          k.col({ flexGrow: 1 }, k.row({ gap: '6px' }, k.text('sam@ledgerco.com', 14, { fontWeight: 500 }), k.tag('Pending', '#92400e', '#fef3c7', { h: 18, size: 11 })), k.text('Invited 2 days ago as Member', 12, { color: t.muted })),
          k.is('maybe', k.name('Link', k.text('Resend', 13, { color: t.primary, fontWeight: 500 }))), k.is('maybe', k.name('Link', k.text('Revoke', 13, { color: '#dc2626', fontWeight: 500 }))))));
  });
}

// 7. Variants: an "Apply a price to all" row with its own Apply; rows with
// a price input and a stock input each; one row whose price is a grey box
// with a lock ("Set by Wholesale list"); one whose stock is "Not tracked";
// a "Total stock 64" line; Discard and Save.
function variants() {
  const T: Theme = { ...themes.light, primary: '#303030', line: '#e3e3e3' };
  return frame('Variants — price and stock inputs per row, a locked grey price, Not tracked, Apply to all, Save', 980, 640, T, (k) => {
    const t = k.t;
    const swatch = (c: string) => k.row({ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: c, border: `1px solid ${t.line}`, flexShrink: 0 });
    const price = (v: string) => k.is('field', k.name('Input', fld(k, { value: v, h: 36, pre: [k.text('$', 14, { color: t.muted })], style: W(140) })));
    const stock = (v: string) => k.is('field', k.name('Input', fld(k, { value: v, h: 36, style: W(100) })));
    const r = (c: string, n: string, p: string, s: string, sku: string) => k.row({ height: '60px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      swatch(c), k.text(n, 14, { width: '200px', fontWeight: 500 }), p, s, k.text(sku, 13, { fontFamily: MONO, color: t.muted }));
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Merino crew — variants', 20, { fontWeight: 700 }), sp(k), k.text('Total stock 64', 14, { color: t.muted })),
      k.row({ gap: '10px', alignSelf: 'stretch', padding: '12px 16px', borderRadius: '10px', backgroundColor: '#f7f7f7' },
        k.text('Apply a price to all variants', 14), sp(k), k.is('field', k.name('Input', fld(k, { ph: '0.00', h: 36, pre: [k.text('$', 14, { color: t.muted })], style: W(140) }))),
        k.is('button', k.name('Button', bx(k, 'Apply', { h: 36, px: 14, border: `1px solid ${t.line}`, bg: '#ffffff' })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        k.row({ height: '40px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#f7f7f7', borderRadius: '10px 10px 0 0' }, k.box({ width: '36px' }), ...[['Variant', 200], ['Price', 140], ['Stock', 100], ['SKU', 120]].map(([w, n]) => cell(k, w as string, n as number, { fontSize: '12px', color: t.muted, fontWeight: 600 }))),
        r('#1f2937', 'S / Charcoal', price('64.00'), stock('18'), 'MC-S-CH'),
        r('#1f2937', 'M / Charcoal', k.row({ height: '36px', gap: '6px', paddingInline: '10px', borderRadius: '8px', backgroundColor: '#f1f1f1', width: '140px', flexShrink: 0 }, k.icon('lock', 13, t.muted), k.text('$58.00', 14, { color: t.muted })), stock('22'), 'MC-M-CH'),
        r('#d6c7a1', 'S / Oat', price('64.00'), k.text('Not tracked', 13, { color: t.muted, width: '100px' }), 'MC-S-OT'),
        r('#d6c7a1', 'M / Oat', price('64.00'), stock('24'), 'MC-M-OT')),
      k.text('M / Charcoal is set by the Wholesale price list.', 12, { color: t.muted }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Discard', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Save', { h: 36 })))));
  });
}

// 8. Spreadsheet: a cell-reference box "B7", a formula bar with
// "=SUM(B2:B6)", grey column letters and row numbers, bordered cells with
// values, the active cell ringed blue, a sum in the status bar, sheet tabs.
function sheet() {
  const T: Theme = { ...themes.light, primary: '#188038', line: '#e1e1e1' };
  return frame('Spreadsheet — name box, formula bar, grey headers, bordered cells, active cell, status sum, sheet tabs', 1000, 560, T, (k) => {
    const t = k.t;
    const head = (w: string, width: number) => k.row({ width: `${width}px`, height: '24px', justifyContent: 'center', backgroundColor: '#f8f9fa', borderRight: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}`, flexShrink: 0 }, k.text(w, 11, { color: t.muted }));
    const c = (w: string, width: number, o: { active?: boolean, bold?: boolean, right?: boolean } = {}) => k.is('maybe', k.row({ width: `${width}px`, height: '28px', paddingInline: '6px', borderRight: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}`, justifyContent: o.right ? 'flex-end' : 'flex-start', flexShrink: 0, ...(o.active ? { boxShadow: 'inset 0 0 0 2px #1a73e8' } : {}) }, w ? k.text(w, 13, { fontWeight: o.bold ? 700 : 400 }) : ''));
    const rows: [string, string, string][] = [['Item', 'Cost', 'Owner'], ['Venue', '1,800', 'Jo'], ['Catering', '1,240', 'Ana'], ['AV hire', '620', 'Jo'], ['Prints', '310', 'Maya'], ['Travel', '240', 'Rafael'], ['Total', '4,210', '']];
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '44px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Offsite budget', 15, { fontWeight: 600 }), sp(k), k.is('button', k.name('Button', bx(k, 'Share', { h: 32, px: 16, r: 16, bg: '#c2e7ff', fg: '#001d35', weight: 600, lead: 'lock', isz: 13 })))),
      k.row({ height: '36px', paddingInline: '8px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Name box', fld(k, { value: 'B7', h: 26, size: 13, r: 4, style: W(80) }))),
        k.icon(I.fx, 16, t.muted),
        k.is('field', k.name('Formula bar', fld(k, { value: '=SUM(B2:B6)', h: 26, size: 13, r: 0, border: 'none', font: MONO, style: { flexGrow: 1, alignSelf: 'auto' } })))),
      k.row({ alignSelf: 'stretch' }, head('', 40), head('A', 200), head('B', 140), head('C', 140), head('D', 140)),
      ...rows.map((r, i) => k.row({ alignSelf: 'stretch' }, head(String(i + 1), 40), c(r[0], 200, { bold: i === 0 || i === 6 }), c(r[1], 140, { right: i > 0, bold: i === 0 || i === 6, active: i === 6 }), c(r[2], 140, { bold: i === 0 }), c('', 140))),
      sp(k),
      k.row({ height: '36px', paddingInline: '8px', gap: '4px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: '#f8f9fa' },
        k.is('maybe', k.name('Add sheet', ib(k, 'plus', { box: 28, size: 14 }))),
        k.is('maybe', bx(k, 'Budget', { h: 28, px: 12, r: 4, size: 13, bg: '#e1f0e6', fg: t.primary, weight: 600 })), k.is('maybe', bx(k, 'Vendors', { h: 28, px: 12, r: 4, size: 13, fg: t.muted })), sp(k),
        k.row({ height: '28px', paddingInline: '10px', borderRadius: '4px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }, k.text('Sum: 4,210', 12))));
  });
}

// 9. Board: columns of white cards with dark words; the first column ends
// in an open quick-add card (a textarea with a ring) with Add card and ×;
// the others end in "+ Add a card".
function boardQuickAdd() {
  const T: Theme = { ...themes.light, bg: '#0079bf', primary: '#0c66e4' };
  return frame('Board — white cards with words above an open quick-add with Add card / ×', 960, 620, T, (k) => {
    const card = (w: string, label = '') => k.col({ padding: '8px 10px', gap: '6px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 1px rgba(9,30,66,.25)' },
      label ? k.box({ width: '40px', height: '8px', borderRadius: '4px', backgroundColor: label, flexShrink: 0 }) : '', k.text(w, 14, { whiteSpace: 'normal', color: '#172b4d' }));
    const addLink = () => k.is('maybe', k.name('Button', bx(k, 'Add a card', { h: 36, px: 8, r: 8, fg: '#44546f', lead: 'plus', isz: 14, style: { justifyContent: 'flex-start', alignSelf: 'stretch' } })));
    const col = (name: string, ...kids: string[]) => k.col({ width: '272px', padding: '10px', gap: '8px', borderRadius: '12px', backgroundColor: '#f1f2f4', alignSelf: 'flex-start', flexShrink: 0 },
      k.row({ alignSelf: 'stretch', paddingInline: '6px', height: '28px' }, k.text(name, 14, { fontWeight: 600, color: '#172b4d' }), sp(k), k.is('maybe', k.name('More', ib(k, 'more', { box: 28, size: 16, color: '#44546f' })))), ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '16px' },
      k.text('Website refresh', 18, { fontWeight: 700, color: '#ffffff' }),
      k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' },
        col('To do', card('Audit the pricing page copy', '#4bce97'), card('Collect logos from partners'),
          k.is('field', k.name('Textarea', k.col({ height: '72px', padding: '8px 10px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: 'inset 0 0 0 2px #388bff' }, k.text('Enter a title for this card…', 14, { color: '#626f86' })))),
          k.row({ gap: '6px', alignSelf: 'stretch' }, k.is('button', k.name('Button', bx(k, 'Add card', { h: 32, px: 12, size: 14, bg: '#0c66e4', fg: '#ffffff', weight: 500 }))), k.is('maybe', k.name('Close', ib(k, 'x', { box: 32, size: 18, color: '#44546f' }))))),
        col('Doing', card('Rewrite the onboarding emails', '#f5cd47'), card('New hero illustration', '#9f8fef'), addLink()),
        col('Done', card('Pick the new type scale'), addLink())));
  });
}

// 10. Todos: an "Add a task" field with Add; each task a bordered 48 px
// box with a round check, words and a due pill; one task open for editing
// with Save; finished ones struck through; Clear completed.
function todos() {
  const T: Theme = { ...themes.light, primary: '#db4c3f' };
  return frame('Todos — tasks as bordered boxes with words, one open for editing, Add a task with Add', 560, 760, T, (k) => {
    const t = k.t;
    const circle = (done: boolean) => k.row({ width: '20px', height: '20px', borderRadius: '999px', border: done ? 'none' : `2px solid ${t.faint}`, backgroundColor: done ? '#9ca3af' : 'transparent', justifyContent: 'center', flexShrink: 0 }, done ? k.icon('check', 12, '#ffffff') : '');
    const task = (w: string, due = '', done = false) => k.row({ height: '48px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
      k.is('maybe', circle(done)), k.text(w, 14, { color: done ? t.faint : t.text, textDecoration: done ? 'line-through' : 'none' }), sp(k),
      due ? k.row({ height: '24px', gap: '4px', paddingInline: '8px', borderRadius: '6px', backgroundColor: due === 'Today' ? '#fee2e2' : '#f3f4f6' }, k.icon('calendar', 12, due === 'Today' ? '#b91c1c' : t.muted), k.text(due, 12, { color: due === 'Today' ? '#b91c1c' : t.muted })) : '');
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px', gap: '10px' },
      k.text('Today', 24, { fontWeight: 700 }), k.text('Tuesday 9 Dec · 4 tasks', 13, { color: t.muted, paddingBottom: '8px' }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Add a task', lead: 'plus', h: 44, style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', pri(k, 'Add', { h: 44 })))),
      task('Call the landlord about the boiler', 'Today'),
      task('Send invoice to Northwind', 'Today'),
      k.col({ padding: '10px 12px', gap: '10px', alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.faint}` },
        k.is('field', k.name('Input', fld(k, { value: 'Book flights for the offsite', h: 36, border: 'none', px: 0 }))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.row({ height: '28px', gap: '4px', paddingInline: '8px', borderRadius: '6px', border: `1px solid ${t.line}` }, k.icon('calendar', 12, t.muted), k.text('Friday', 12, { color: t.muted })), sp(k),
          k.is('button', k.name('Button', bx(k, 'Cancel', { h: 32, px: 12, size: 13, bg: '#f3f4f6' }))), k.is('button', k.name('Button', bx(k, 'Save', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }))))),
      task('Renew passport photos', 'Dec 14'),
      k.text('Completed', 13, { color: t.muted, fontWeight: 600, paddingTop: '10px' }),
      task('Pay the electricity bill', '', true), task('Order printer ink', '', true),
      k.row({ alignSelf: 'stretch' }, sp(k), k.is('maybe', k.name('Link', k.text('Clear completed', 13, { color: t.muted, fontWeight: 500 })))));
  });
}

// 11. Discussion: replies quote the comment they answer in a shaded box
// with a bar on its left; each comment has Reply as words; one reply box
// is open under the last quote with Cancel and Reply.
function replies() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Discussion — quoted replies in shaded boxes, Reply links, an open reply box with Cancel / Reply', 720, 820, T, (k) => {
    const t = k.t;
    const quote = (who: string, w: string) => k.col({ padding: '8px 12px', gap: '2px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: '#f4f4f5', borderLeft: '3px solid #a1a1aa' }, k.text(who, 12, { color: t.muted, fontWeight: 600 }), k.text(w, 14, { whiteSpace: 'normal' }));
    const post = (i: string, bg: string, who: string, when: string, body: string, q = '') => k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' },
      av(k, i, bg, '#1f2937', 36), k.col({ gap: '8px', flexGrow: 1, flexBasis: '0px' }, k.row({ gap: '8px' }, k.text(who, 14, { fontWeight: 600 }), k.text(when, 12, { color: t.muted })), q, para(k, body, 14, { color: t.text }),
        k.row({ gap: '14px' }, k.is('maybe', k.name('Link', k.text('Reply', 13, { color: t.muted, fontWeight: 600 }))), k.row({ gap: '4px' }, k.icon('heart', 13, t.muted), k.text('4', 13, { color: t.muted })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px', gap: '22px' },
      k.text('Should we drop the free plan?', 22, { fontWeight: 700 }),
      post('MC', '#fde68a', 'Maya Chen', '2 h', 'Free users are 70% of support load and 3% of upgrades. I think we cap it at one project instead of dropping it.'),
      post('JP', '#bfdbfe', 'Jo Park', '1 h', 'Agree on the cap. Can we try it on new sign-ups first?', quote('Maya Chen', 'I think we cap it at one project instead of dropping it.')),
      post('AL', '#fecdd3', 'Ana Lucía', '20 min', 'Yes, and let’s email current free users a month ahead.', quote('Jo Park', 'Can we try it on new sign-ups first?')),
      k.col({ gap: '10px', alignSelf: 'stretch', paddingLeft: '48px' },
        quote('Ana Lucía', 'Yes, and let’s email current free users a month ahead.'),
        k.is('field', k.name('Textarea', k.col({ height: '90px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.primary}`, alignSelf: 'stretch' }, k.text('Write a reply…', 14, { color: t.faint })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Cancel', { h: 36, px: 12, size: 14 }))), k.is('button', k.name('Button', pri(k, 'Reply', { h: 36 }))))));
  });
}

// 12. Inbox: a sidebar with unread counts, a search, rows with a check, a
// star, sender, subject and preview, a date; the hovered row shows
// archive / delete / snooze icons instead of its date; a selected row
// shaded blue; "Draft" in red.
function inbox() {
  const T: Theme = { ...themes.light, primary: '#0b57d0', bg: '#f6f8fc' };
  return frame('Inbox — unread counts, search, star icons, hover-row actions, a selected row shaded, Draft', 1100, 600, T, (k) => {
    const t = k.t;
    const nav = (w: string, n = '', on = false) => k.row({ height: '32px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderRadius: '16px', backgroundColor: on ? '#d3e3fd' : 'transparent' }, k.text(w, 14, { fontWeight: on ? 700 : 400 }), sp(k), n ? k.text(n, 12, { fontWeight: 700 }) : '');
    const star = (on: boolean) => k.is('maybe', k.name('Star', k.icon('star', 18, on ? '#f4b400' : t.faint, on ? { fill: '#f4b400' } : {})));
    const r = (from: string, subj: string, prev: string, end: string, o: { on?: boolean, sel?: boolean, unread?: boolean, draft?: boolean } = {}) => k.row({ height: '40px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch', borderBottom: '1px solid #eceff1', backgroundColor: o.sel ? '#c2dbff' : o.unread ? '#ffffff' : '#f2f6fc', ...(o.on ? { boxShadow: 'inset 1px 0 0 #dadce0, 0 1px 3px rgba(60,64,67,.3)' } : {}) },
      k.is('maybe', k.row({ width: '18px', height: '18px', borderRadius: '3px', border: `2px solid ${t.muted}`, flexShrink: 0 })), star(Boolean(o.sel)),
      k.row({ width: '170px', gap: '4px' }, o.draft ? k.text('Draft', 14, { color: '#d93025' }) : '', k.text(from, 14, { fontWeight: o.unread ? 700 : 400 })),
      k.row({ gap: '4px', flexGrow: 1, flexBasis: '0px', overflow: 'hidden' }, k.text(subj, 14, { fontWeight: o.unread ? 700 : 400 }), k.text(`– ${prev}`, 14, { color: t.muted })), end);
    const hoverActs = k.row({ gap: '2px' }, ...[['Archive', I.download], ['Delete', 'trash'], ['Snooze', I.clock]].map(([n, ic]) => k.is('maybe', k.name(n, ib(k, ic, { box: 32, r: 16, size: 16, color: '#444746' })))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '240px', padding: '12px', gap: '4px' },
        k.is('button', k.name('Button', bx(k, 'Compose', { h: 56, px: 20, r: 16, bg: '#c2e7ff', fg: '#001d35', weight: 600, lead: I.edit, isz: 18, style: { alignSelf: 'flex-start', marginBottom: '12px' } }))),
        nav('Inbox', '3', true), nav('Starred'), nav('Snoozed'), nav('Sent'), nav('Drafts', '1')),
      k.col({ flexGrow: 1, padding: '8px 16px 0 0', gap: '8px' },
        k.is('search', k.name('Search', fld(k, { ph: 'Search mail', lead: 'search', h: 48, r: 24, bg: '#e9eef6', border: 'none', px: 16, style: { width: '720px', alignSelf: 'auto' } }))),
        k.col({ alignSelf: 'stretch', borderRadius: '16px', backgroundColor: '#ffffff', overflow: 'hidden', marginTop: '8px' },
          r('Jo Park', 'Trucks for Thursday', 'Can we move the pickup to 9?', k.text('10:42', 12, { fontWeight: 700 }), { unread: true }),
          r('Stripe', 'Your payout is on the way', '$4,210.00 will arrive Friday', hoverActs, { unread: true, on: true }),
          r('Atelier Lyon', 'Samples for spring', 'Attached are the swatches', k.text('Dec 8', 12), { sel: true }),
          r('me', 'Quote for the offsite', 'Hi Ana, here’s the venue', k.text('Dec 7', 12), { draft: true }),
          r('Northwind', 'Invoice INV-1041', 'Thanks, paid in full', k.text('Dec 5', 12)))));
  });
}

// 13. Linked bank accounts: each account card shows its account number
// masked in a bordered box with an eye inside and its routing number in a
// box with a copy icon; one card is open for a transfer with an Amount
// field and Send; Add account at the top.
function bankAccounts() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Bank accounts — masked account numbers with an eye in labelled boxes, routing with copy, a transfer form', 900, 820, T, (k) => {
    const t = k.t;
    const acct = (bank: string, kind: string, masked: string, routing: string, ...more: string[]) => k.col({ padding: '18px', gap: '12px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#ccfbf1', justifyContent: 'center', flexShrink: 0 }, k.icon(I.database, 18, '#0f766e')),
        k.col({ flexGrow: 1 }, k.text(bank, 15, { fontWeight: 600 }), k.text(kind, 12, { color: t.muted })), k.text('$12,480.22', 16, { fontWeight: 700 })),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        lab(k, 'Account number', fld(k, { value: masked, font: MONO, size: 13, post: [k.is('maybe', k.name('Reveal', ib(k, 'eye', { box: 26, size: 14 })))] }), '', true),
        lab(k, 'Routing number', fld(k, { value: routing, font: MONO, size: 13, post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 26, size: 14 })))] }), '', true)),
      ...more);
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Bank accounts', 24, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', sec(k, 'Add account', { h: 36, lead: 'plus', isz: 14 })))),
      acct('Chase Business', 'Checking · Primary', '••••••••4521', '021000021'),
      acct('Mercury', 'Savings', '••••••••9087', '084106768',
        hr(k),
        k.text('Move money', 14, { fontWeight: 600 }),
        k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-end' },
          lab(k, 'Amount', k.is('field', k.name('Input', fld(k, { ph: '0.00', pre: [k.text('$', 14, { color: t.muted })] }))), '', true),
          lab(k, 'To', k.is('maybe', k.name('Select', fld(k, { value: 'Chase Business ••4521', trail: 'chevronDown' }))), '', true),
          k.is('button', k.name('Button', pri(k, 'Send'))))));
  });
}

// 14. Wi-Fi: the network you're on, open, shows its saved password as dots
// with an eye, plus Share password and Forget this network; another network is open
// to join, with a real password field, its eye and Join; other networks
// as rows with lock and signal icons.
function wifi() {
  const T: Theme = { ...themes.ios, primary: '#007aff' };
  return frame('Wi-Fi — saved network password shown as dots with an eye, a join form with a real password and Join', 390, 844, T, (k) => {
    const t = k.t;
    const net = (n: string, lock = true, ...below: string[]) => k.col({ alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.row({ height: '48px', paddingInline: '16px', gap: '10px', alignSelf: 'stretch' }, k.text(n, 17), sp(k), lock ? k.icon('lock', 14, t.text) : '', k.icon(I.layers, 16, t.text), k.is('maybe', k.name('Info', ib(k, 'info', { box: 28, size: 20, color: t.primary })))), ...below);
    const group = (...kids: string[]) => k.col({ alignSelf: 'stretch', borderRadius: '10px', backgroundColor: '#ffffff', overflow: 'hidden' }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '12px 16px', gap: '10px' },
      k.row({ alignSelf: 'stretch', height: '44px' }, k.is('maybe', k.name('Back', k.row({ gap: '2px' }, k.icon('arrowLeft', 18, t.primary), k.text('Settings', 17, { color: t.primary })))), sp(k), k.text('Wi-Fi', 17, { fontWeight: 600 }), sp(k), k.box({ width: '80px' })),
      group(
        k.row({ height: '48px', paddingInline: '16px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.icon('check', 16, t.primary), k.text('Home-5G', 17), sp(k), k.icon('lock', 14, t.text), k.icon(I.layers, 16, t.text)),
        k.col({ padding: '12px 16px', gap: '10px', alignSelf: 'stretch' },
          k.text('Password', 13, { color: t.muted }),
          k.row({ height: '40px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f2f2f7' }, k.text('••••••••••', 17), sp(k), k.is('maybe', k.name('Reveal', k.icon('eye', 18, t.muted)))),
          k.is('button', k.name('Button', bx(k, 'Share password', { h: 36, r: 8, bg: '#e5e5ea', fg: t.primary, style: { alignSelf: 'stretch' } }))), k.is('button', k.name('Button', bx(k, 'Forget this network', { h: 36, r: 8, bg: '#e5e5ea', fg: '#ff3b30', style: { alignSelf: 'stretch' } }))))),
      k.text('OTHER NETWORKS', 13, { color: t.muted, paddingLeft: '16px', paddingTop: '8px' }),
      group(
        net('Café Lune', true,
          k.col({ padding: '0 16px 14px', gap: '10px', alignSelf: 'stretch' },
            k.is('password', k.name('Input/Password', fld(k, { ph: 'Password', bg: '#ffffff', post: [k.is('eye', k.icon('eyeOff', 18, t.muted))] }))),
            k.is('button', k.name('Button', bx(k, 'Join', { h: 40, r: 8, bg: t.primary, fg: '#ffffff', weight: 600, style: { alignSelf: 'stretch' } }))))),
        net('Lune Guest', false), net('DIRECT-roku-339', true)));
  });
}

// 15. Issues: a bordered stats bar ("Open 12 | Closed 40 | Merged 7")
// split by thin upright lines; a table whose underlined header row has
// thin upright resize handles between its column names; a filter field
// and New issue.
function issues() {
  const T: Theme = { ...themes.light, primary: '#5e6ad2' };
  return frame('Issues — a stats bar split by thin upright lines, a header row with thin resize handles, a filter field', 1000, 560, T, (k) => {
    const t = k.t;
    const bar = () => k.box({ width: '1px', height: '18px', backgroundColor: '#9ca3af', flexShrink: 0 });
    const stat = (n: string, w: string) => k.row({ gap: '6px', paddingInline: '14px' }, k.text(n, 15, { fontWeight: 700 }), k.text(w, 13, { color: t.muted }));
    const h = (w: string, width: number) => k.row({ width: `${width}px`, gap: '8px', flexShrink: 0 }, k.text(w, 12, { color: t.muted, fontWeight: 600 }), sp(k), bar());
    const r = (id: string, title: string, who: string, st: [string, string, string]) => k.row({ height: '48px', paddingInline: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.text(id, 13, { width: '100px', color: t.muted, fontFamily: MONO }), k.text(title, 14, { width: '420px' }), k.row({ width: '160px' }, k.tag(...st)), k.text(who, 13, { width: '160px', color: t.muted }));
    return page(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Issues', 22, { fontWeight: 700 }), sp(k),
        k.is('search', k.name('Search', fld(k, { ph: 'Filter issues', lead: 'filter', w: '240px', h: 36 }))), k.is('button', k.name('Button', pri(k, 'New issue', { h: 36 })))),
      k.row({ height: '44px', alignSelf: 'flex-start', borderRadius: '8px', border: `1px solid ${t.line}` }, stat('12', 'Open'), bar(), stat('40', 'Closed'), bar(), stat('7', 'Merged')),
      k.col({ alignSelf: 'stretch' },
        k.row({ height: '36px', paddingInline: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, h('ID', 100), h('Title', 420), h('Status', 160), h('Assignee', 160)),
        r('ACM-212', 'Webhook retries stop after one failure', 'Maya Chen', ['In progress', '#92400e', '#fef3c7']),
        r('ACM-209', 'Invoice totals round the wrong way', 'Jo Park', ['Todo', '#374151', '#f3f4f6']),
        r('ACM-201', 'CSV export drops the last row', 'Ana Lucía', ['Done', '#166534', '#dcfce7'])));
  });
}

// 16. Review your order: sections with "Edit" in their heading row and
// the saved value in a bordered box below (contact, address, delivery,
// payment); an empty Notes box with grey words and Add note under it;
// Place order.
function review() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Review order — saved values in bordered boxes with Edit in each heading, an empty notes box, Place order', 720, 860, T, (k) => {
    const t = k.t;
    const section = (title: string, ...value: string[]) => k.col({ gap: '8px', alignSelf: 'stretch' },
      k.row({ alignSelf: 'stretch' }, k.text(title, 14, { fontWeight: 600 }), sp(k), k.is('maybe', k.name('Link', k.text('Edit', 13, { color: '#2563eb', fontWeight: 500 })))),
      k.col({ padding: '12px 14px', gap: '2px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, ...value));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '18px' },
      k.text('Review your order', 24, { fontWeight: 700 }),
      section('Contact', k.text('maya@acme.com', 14)),
      section('Ship to', k.text('Maya Chen', 14), k.text('12 Elm Street, Apt 4, Portland, OR 97205', 14)),
      section('Delivery', k.text('Standard · 3–5 business days · Free', 14)),
      section('Payment', k.row({ gap: '8px' }, k.row({ width: '34px', height: '22px', borderRadius: '4px', backgroundColor: '#1a1f71' }), k.text('Visa ending 4242', 14))),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('Notes for the courier', 14, { fontWeight: 600 }),
        k.col({ height: '72px', padding: '12px 14px', alignSelf: 'stretch', borderRadius: '8px', border: `1px dashed ${t.line}`, justifyContent: 'center' }, k.text('No notes yet. Notes you add show here.', 14, { color: t.faint })),
        k.is('maybe', k.name('Button', bx(k, 'Add note', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, lead: 'plus', isz: 13, style: { alignSelf: 'flex-start' } })))),
      sp(k),
      k.row({ alignSelf: 'stretch' }, k.text('Total', 16, { fontWeight: 600 }), sp(k), k.text('$84.00', 16, { fontWeight: 700 })),
      k.is('button', k.name('Button', pri(k, 'Place order', { h: 48, style: { alignSelf: 'stretch' } }))));
  });
}
