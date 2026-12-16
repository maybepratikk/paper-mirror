// Blind set 21: where the send button is. Save in a sticky footer, in a
// modal footer and in the page header; two forms side by side; a filter
// bar beside a table with row buttons; a search whose only button is an
// icon; a Save on every settings row beside rows whose button isn't a
// save; an autosaving page with no button; a wizard whose Continue is far
// below a read-only summary; an inline-edit row with ✓ and ✕; a chat whose
// send is a plain paper plane under message bubbles and a quoted reply; a
// comment thread with Resolve after each comment and an arrow-up send.
// Written without reading the detector. Only real fields, buttons, eyes and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  stickyFooter(), modalFooter(), headerSave(), twoForms(), filterTable(), iconSearch(), rowSaves(), autosave(), wizardFar(), inlineEdit(), chat(), comments(), checkoutSummary(), sendMoney(), invoiceTotals(),
];

const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const line = (k: K, ...kids: string[]) => k.row({ gap: '8px', alignSelf: 'stretch' }, ...kids);
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const card = (k: K, ...kids: string[]) => k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff' }, ...kids);
const section = (k: K, title: string, sub: string, ...kids: string[]) => k.col({ gap: '14px', alignSelf: 'stretch' }, k.col({ gap: '2px' }, k.text(title, 16, { fontWeight: 600 }), sub ? k.text(sub, 13, { color: k.t.muted }) : ''), ...kids);

// 1. Workspace settings with Save in a sticky footer. The section right
// above the footer is a danger zone with a workspace ID in a plain box
// and a Delete workspace button.
function stickyFooter() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Workspace settings — Save in a sticky footer, a workspace ID box just above it', 1000, 900, T, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch', position: 'relative' },
      k.col({ width: '200px', padding: '24px 12px', gap: '2px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        ...['General', 'Members', 'Billing', 'Integrations'].map((w, i) => k.is('maybe', k.row({ height: '32px', paddingInline: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: i ? 'transparent' : '#eef2ff' }, k.text(w, 14, { color: i ? t.muted : t.primary, fontWeight: 500 }))))),
      k.col({ flexGrow: 1, padding: '28px 40px 100px', gap: '24px' },
        k.text('General', 24, { fontWeight: 700 }),
        section(k, 'Workspace', 'How your workspace appears to members.',
          lab(k, 'Name', k.is('field', k.name('Input', fld(k, { value: 'Northwind' })))),
          lab(k, 'URL', k.is('field', k.name('Input', fld(k, { value: 'northwind', pre: [k.text('app.northwind.io/', 14, { color: t.muted })] })))),
          lab(k, 'Description', k.is('field', k.name('Textarea', k.row({ height: '88px', padding: '10px 12px', alignItems: 'flex-start', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, para(k, 'Wholesale linen and homeware, Bristol and Lisbon.', 14, { color: t.text })))))),
        hr(k),
        section(k, 'Danger zone', '',
          lab(k, 'Workspace ID', fld(k, { value: 'ws_7F3KQ9ZP2M', font: MONO, size: 13, w: '320px' }), k.text('Support may ask for this.', 12, { color: t.muted })),
          k.row({ gap: '12px', alignSelf: 'stretch', padding: '14px', borderRadius: '10px', border: '1px solid #fecaca' },
            k.col({ flexGrow: 1 }, k.text('Delete workspace', 14, { fontWeight: 600 }), k.text('This removes every project and member.', 13, { color: t.muted })),
            k.is('button', k.name('Button', bx(k, 'Delete workspace', { h: 36, px: 14, bg: '#dc2626', fg: '#ffffff', weight: 600 })))))),
      k.row({ ...abs(200, 828, 800, 72), paddingInline: '40px', gap: '10px', borderTop: `1px solid ${t.line}`, backgroundColor: '#ffffff', boxShadow: '0 -4px 12px rgba(0,0,0,.04)' },
        k.text('You have unsaved changes', 14, { color: t.muted }), sp(k),
        k.is('button', k.name('Button', sec(k, 'Discard'))), k.is('button', k.name('Button', pri(k, 'Save changes')))));
  });
}

// 2. Edit member in a modal with Cancel / Save in its footer. Behind the
// scrim, a members table and a search. In the modal, a Last active box.
function modalFooter() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Edit member modal — Save in the footer, a Last active box in the modal, a table behind', 1000, 720, T, (k) => {
    const t = k.t;
    const bgRow = (n: string, e: string, r: string) => k.row({ height: '48px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` }, k.text(n, 14, { width: '200px' }), k.text(e, 14, { width: '260px', color: t.muted }), k.text(r, 14, { color: t.muted }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '16px' },
        k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Members', 22, { fontWeight: 700 }), sp(k), k.is('maybe', fld(k, { w: '240px', h: 36, ph: 'Search members', lead: 'search' })), k.is('maybe', pri(k, 'Invite', { h: 36 }))),
        k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' }, bgRow('Maya Chen', 'maya@northwind.com', 'Admin'), bgRow('Jo Park', 'jo@northwind.com', 'Member'), bgRow('Ana Lucía', 'ana@northwind.com', 'Member'))),
      k.box({ ...abs(0, 0, 1000, 720), backgroundColor: 'rgba(15,23,42,0.5)' }),
      k.col({ ...abs(300, 90, 440), gap: '0px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 20px 50px rgba(0,0,0,.3)' },
        k.row({ padding: '18px 20px', alignSelf: 'stretch' }, k.text('Edit member', 17, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Close', ib(k, 'x', { box: 32 })))),
        k.col({ padding: '4px 20px 20px', gap: '14px', alignSelf: 'stretch' },
          k.row({ gap: '10px' }, av(k, 'JP', '#ccfbf1', '#115e59', 40), k.col({}, k.text('Jo Park', 15, { fontWeight: 600 }), k.text('Joined Mar 2025', 13, { color: t.muted }))),
          lab(k, 'Last active', fld(k, { value: 'Today, 10:42 · Lisbon', bg: '#f8fafc' })),
          lab(k, 'Display name', k.is('field', k.name('Input', fld(k, { value: 'Jo Park' })))),
          lab(k, 'Email', k.is('email', k.name('Input', fld(k, { value: 'jo@northwind.com' })))),
          lab(k, 'Role', k.is('maybe', k.name('Select', fld(k, { value: 'Member', trail: 'chevronDown' })))),
          lab(k, 'Note', k.is('field', k.name('Input', fld(k, { ph: 'Only admins see this' }))))),
        k.row({ padding: '14px 20px', gap: '8px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: '#f8fafc', borderRadius: '0 0 14px 14px' },
          sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save'))))));
  });
}

// 3. New product with Save in the page header. The main column is the
// form; the side column has a Status select and an Insights card whose
// numbers sit in bordered boxes like the inputs (In stock may be editable,
// so it is a maybe).
function headerSave() {
  const T: Theme = { ...themes.light, bg: '#f6f6f7', primary: '#008060' };
  return frame('New product — Save in the header, an Insights card of bordered number boxes beside the form', 1100, 900, T, (k) => {
    const t = k.t;
    const stat = (a: string, b: string) => k.col({ gap: '4px', flexGrow: 1, flexBasis: '0px' }, k.text(a, 12, { color: t.muted }), fld(k, { value: b, h: 36 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '32px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#1a1a1a' },
        k.is('maybe', ib(k, 'arrowLeft', { box: 32, color: '#ffffff' })), k.text('Add product', 16, { color: '#ffffff', fontWeight: 600 }), sp(k),
        k.is('button', k.name('Button', bx(k, 'Discard', { h: 32, px: 12, size: 13, bg: '#303030', fg: '#ffffff' }))),
        k.is('button', k.name('Button', bx(k, 'Save', { h: 32, px: 14, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.row({ padding: '24px 32px', gap: '20px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ flexGrow: 1, gap: '16px' },
          card(k, lab(k, 'Title', k.is('field', k.name('Input', fld(k, { value: 'Linen shirt, sand' })))),
            lab(k, 'Description', k.is('field', k.name('Textarea', k.row({ height: '120px', padding: '10px 12px', alignItems: 'flex-start', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, para(k, 'Cut loose through the body, washed soft. Breathable European linen.', 14, { color: t.text })))))),
          card(k, k.text('Media', 14, { fontWeight: 600 }),
            k.col({ height: '120px', alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', gap: '8px', borderRadius: '8px', border: `1px dashed ${t.line}` },
              k.is('button', k.name('Button', sec(k, 'Upload new', { h: 32, size: 13 }))), k.text('Accepts images, videos or 3D models', 12, { color: t.muted }))),
          card(k, k.text('Pricing', 14, { fontWeight: 600 }),
            k.row({ gap: '12px', alignSelf: 'stretch' },
              lab(k, 'Price', k.is('field', k.name('Input', fld(k, { value: '68.00', pre: [k.text('$', 14, { color: t.muted })] }))), '', true),
              lab(k, 'Compare-at price', k.is('field', k.name('Input', fld(k, { ph: '0.00', pre: [k.text('$', 14, { color: t.muted })] }))), '', true)),
            lab(k, 'SKU', k.is('field', k.name('Input', fld(k, { value: 'LS-SAND-M' })))))),
        k.col({ width: '320px', gap: '16px', flexShrink: 0 },
          card(k, lab(k, 'Status', k.is('maybe', k.name('Select', fld(k, { value: 'Draft', trail: 'chevronsUpDown' }))))),
          card(k, k.text('Insights', 14, { fontWeight: 600 }),
            k.row({ gap: '10px', alignSelf: 'stretch' }, stat('Sessions', '128'), stat('Sales', '0')),
            k.row({ gap: '10px', alignSelf: 'stretch' }, stat('Conversion', '0.0%'), k.col({ gap: '4px', flexGrow: 1, flexBasis: '0px' }, k.text('In stock', 12, { color: t.muted }), k.is('maybe', fld(k, { value: '24', h: 36 }))))))));
  });
}

// 4. Two forms side by side, each with its own button: change email (a
// current-email box, a new-email field, Update email) and change password.
function twoForms() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Security — two forms side by side, a current-email box in the left one', 1000, 560, T, (k) => {
    const t = k.t;
    const half = (...kids: string[]) => k.col({ padding: '24px', gap: '14px', flexGrow: 1, flexBasis: '0px', borderRadius: '12px', border: `1px solid ${t.line}` }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '20px' },
      k.text('Sign-in and security', 24, { fontWeight: 700 }),
      k.row({ gap: '20px', alignSelf: 'stretch', alignItems: 'stretch' },
        half(k.text('Email address', 16, { fontWeight: 600 }),
          lab(k, 'Current email', fld(k, { value: 'maya@northwind.com', bg: '#f9fafb', color: t.muted })),
          lab(k, 'New email', k.is('email', k.name('Input', fld(k, { ph: 'name@company.com' })))),
          sp(k), k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Update email'))))),
        half(k.text('Password', 16, { fontWeight: 600 }),
          lab(k, 'Current password', k.is('password', k.name('Input', fld(k, { ph: 'Current password', post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
          lab(k, 'New password', k.is('password', k.name('Input', fld(k, { ph: 'At least 12 characters', post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
          k.text('Last changed 3 months ago', 12, { color: t.muted }),
          k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Update password')))))));
  });
}

// 5. Orders: a filter panel with Apply beside a table whose rows show the
// order ID in a grey code box, followed by View and Refund buttons.
function filterTable() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Orders — filter panel with Apply, table rows with ID boxes then View / Refund', 1200, 600, T, (k) => {
    const t = k.t;
    const orow = (id: string, who: string, amt: string, st: string) => k.row({ height: '56px', paddingInline: '16px', gap: '14px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      fld(k, { value: id, w: '120px', h: 30, size: 12, font: MONO, bg: '#f3f4f6', border: 'none', r: 6 }),
      k.text(who, 14, { width: '180px' }), k.text(amt, 14, { width: '100px', fontFamily: MONO }), k.tag(st, st === 'Paid' ? '#166534' : '#92400e', st === 'Paid' ? '#dcfce7' : '#fef3c7'), sp(k),
      k.is('button', k.name('Button', bx(k, 'View', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}` }))),
      k.is('button', k.name('Button', bx(k, 'Refund', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}` }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '280px', padding: '24px 20px', gap: '14px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        k.text('Filters', 15, { fontWeight: 600 }),
        k.is('search', k.name('Search', fld(k, { ph: 'Search orders', lead: 'search', h: 36 }))),
        lab(k, 'Status', k.is('maybe', k.name('Select', fld(k, { value: 'Any status', h: 36, trail: 'chevronDown' })))),
        lab(k, 'Date', k.is('maybe', k.name('Date range', fld(k, { value: 'Dec 1 – Dec 9', h: 36, lead: 'calendar' })))),
        lab(k, 'Minimum amount', k.is('field', k.name('Input', fld(k, { ph: '0.00', h: 36, pre: [k.text('$', 14, { color: t.muted })] })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('button', k.name('Button', bx(k, 'Reset', { h: 36, px: 12 }))), sp(k), k.is('button', k.name('Button', pri(k, 'Apply', { h: 36 }))))),
      k.col({ flexGrow: 1, padding: '24px', gap: '14px' },
        k.row({ alignSelf: 'stretch' }, k.text('Orders', 22, { fontWeight: 700 }), sp(k), k.text('Showing 3 of 128', 13, { color: t.muted })),
        k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
          orow('#20481', 'Maya Chen', '$84.00', 'Paid'), orow('#20480', 'Rafael Ortiz', '$212.50', 'Pending'), orow('#20476', 'Ana Lucía', '$96.00', 'Paid'))));
  });
}

// 6. Help center: a header search whose only button is a magnifier inside
// it, a big search with a square arrow button, and a "You searched for"
// box with ✕ above results.
function iconSearch() {
  const T: Theme = { ...themes.light, primary: '#0284c7' };
  return frame('Help center — searches whose only button is an icon, a "You searched for" box', 1000, 680, T, (k) => {
    const t = k.t;
    const art = (h: string, p: string) => k.is('maybe', k.col({ padding: '16px', gap: '6px', flexGrow: 1, flexBasis: '0px', borderRadius: '10px', border: `1px solid ${t.line}` }, k.text(h, 15, { fontWeight: 600 }), para(k, p, 13)));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '32px', gap: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Northwind Help', 16, { fontWeight: 700 }), sp(k),
        k.is('search', k.name('Search', fld(k, { w: '280px', h: 36, ph: 'Search help', r: 18, post: [k.is('button', k.name('Search button', ib(k, 'search', { box: 32, r: 16, color: t.text })))] }))),
        k.is('maybe', k.text('Contact us', 14, { color: t.primary }))),
      k.col({ padding: '40px 32px', gap: '18px', alignSelf: 'stretch', alignItems: 'center', backgroundColor: '#f0f9ff' },
        k.text('How can we help?', 30, { fontWeight: 700 }),
        k.row({ gap: '8px', width: '560px' },
          k.is('search', k.name('Search', fld(k, { h: 48, ph: 'Describe your question', lead: 'search', ...grow }))),
          k.is('button', k.name('Go', ib(k, 'arrowRight', { box: 48, bg: t.primary, color: '#ffffff', size: 20 }))))),
      k.col({ padding: '24px 32px', gap: '14px', alignSelf: 'stretch' },
        k.row({ gap: '10px' }, k.text('You searched for', 14, { color: t.muted }),
          k.row({ height: '32px', gap: '8px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }, k.text('refund a payment', 14), k.is('maybe', k.name('Clear', ib(k, 'x', { box: 20, size: 12 })))),
          k.text('· 12 results', 14, { color: t.muted })),
        k.row({ gap: '14px', alignSelf: 'stretch' }, art('Refund a payment', 'Full or partial refunds go back to the card in 5–10 days.'), art('Cancel a refund', 'You can cancel a pending refund before it settles.'))));
  });
}

// 7. Profile settings where each row has its own button: Save on three
// editable rows, but Upgrade, Request change and Copy on the read-only
// Plan, Region and User ID rows.
function rowSaves() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Profile — a Save on each editable row; Upgrade, Request change and Copy on read-only rows', 900, 640, T, (k) => {
    const t = k.t;
    const r = (label: string, field: string, btn: string) => k.row({ gap: '16px', alignSelf: 'stretch', paddingBlock: '14px', borderTop: `1px solid ${t.line}` },
      k.text(label, 14, { width: '160px', fontWeight: 500 }), field, btn);
    const save = () => k.is('button', k.name('Button', sec(k, 'Save', { h: 40 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '8px' },
      k.text('Profile', 24, { fontWeight: 700 }), k.box({ height: '8px' }),
      r('Display name', k.is('field', k.name('Input', fld(k, { value: 'Maya Chen', ...grow }))), save()),
      r('Username', k.is('field', k.name('Input', fld(k, { value: 'maya', pre: [k.text('@', 14, { color: t.muted })], ...grow }))), save()),
      r('Email', k.is('email', k.name('Input', fld(k, { value: 'maya@northwind.com', ...grow }))), save()),
      r('Plan', fld(k, { value: 'Pro · billed yearly', ...grow }), k.is('button', k.name('Button', pri(k, 'Upgrade')))),
      r('Data region', fld(k, { value: 'EU (Frankfurt)', ...grow }), k.is('button', k.name('Button', sec(k, 'Request change')))),
      r('User ID', fld(k, { value: 'usr_2Hk9QzP4', font: MONO, size: 13, ...grow }), k.is('button', k.name('Button', sec(k, 'Copy', { lead: 'copy', isz: 14 })))));
  });
}

// 8. A doc that saves as you type: properties in boxes (some read-only,
// some pickers), a summary box with a placeholder, "Saved" and a Share.
function autosave() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Doc properties that save as you type — no Save, read-only Created / Edited boxes', 900, 640, T, (k) => {
    const t = k.t;
    const prop = (icon: string, label: string, value: string, muted = false) => k.row({ gap: '12px', alignSelf: 'stretch', height: '36px' },
      k.row({ width: '140px', gap: '8px', flexShrink: 0 }, k.icon(icon, 14, t.muted), k.text(label, 14, { color: t.muted })),
      value);
    const vbox = (w: string, o: object = {}) => fld(k, { value: w, h: 32, border: 'none', bg: '#f7f7f5', r: 4, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 56px', gap: '12px' },
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Projects / Spring catalogue', 13, { color: t.muted }), sp(k),
        k.row({ gap: '4px' }, k.icon('check', 14, '#16a34a'), k.text('Saved', 13, { color: t.muted })),
        k.is('button', k.name('Button', bx(k, 'Share', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}` }))), k.is('maybe', ib(k, 'more', { box: 32 }))),
      k.text('Spring catalogue', 34, { fontWeight: 700 }),
      prop(I.layers, 'Status', k.is('maybe', k.name('Select', vbox('In progress', { w: '200px', trail: 'chevronDown' })))),
      prop('user', 'Owner', k.is('maybe', k.name('Person', vbox('Maya Chen', { w: '200px', pre: [av(k, 'MC', '#fde68a', '#92400e', 20)] })))),
      prop('calendar', 'Due', k.is('maybe', k.name('Date', vbox('Mar 4, 2027', { w: '200px' })))),
      prop(I.clock, 'Created', vbox('Dec 1, 2026 · Maya Chen', { w: '260px', color: t.muted })),
      prop(I.history, 'Last edited', vbox('2 minutes ago', { w: '200px', color: t.muted })),
      prop(I.tag, 'Budget', vbox('$12,000', { w: '200px' })),
      hr(k),
      lab(k, 'Summary', k.is('field', k.name('Text', k.row({ height: '72px', padding: '10px 12px', alignItems: 'flex-start', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: '#f7f7f5' }, k.text('Add a summary…', 14, { color: t.faint }))))));
  });
}

// 9. Onboarding step 2 of 3: step circles at the top, company fields, then
// a "Your plan" card of grey value boxes, a long note, and Back / Continue
// far below.
function wizardFar() {
  const T: Theme = { ...themes.light, primary: '#ea580c' };
  return frame('Wizard — step circles, fields, a plan summary of value boxes, Continue far below', 720, 1300, T, (k) => {
    const t = k.t;
    const step = (n: string, w: string, state: 'done' | 'now' | 'next') => k.row({ gap: '8px' },
      k.row({ width: '32px', height: '32px', borderRadius: '999px', justifyContent: 'center', flexShrink: 0, backgroundColor: state === 'next' ? '#ffffff' : t.primary, border: state === 'next' ? `1px solid ${t.line}` : 'none' },
        state === 'done' ? k.icon('check', 16, '#ffffff') : k.text(n, 14, { color: state === 'now' ? '#ffffff' : t.muted, fontWeight: 600 })),
      k.text(w, 14, { color: state === 'next' ? t.muted : t.text, fontWeight: 500 }));
    const pv = (a: string, b: string) => k.row({ gap: '12px', alignSelf: 'stretch' }, k.text(a, 14, { width: '120px', color: t.muted }), fld(k, { value: b, bg: '#f9fafb', ...grow }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 56px', gap: '22px' },
      k.row({ gap: '14px', alignSelf: 'stretch' }, step('1', 'Account', 'done'), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), step('2', 'Company', 'now'), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), step('3', 'Invite', 'next')),
      k.text('Tell us about your company', 26, { fontWeight: 700 }),
      lab(k, 'Company name', k.is('field', k.name('Input', fld(k, { value: 'Northwind Trading' })))),
      lab(k, 'Company size', k.is('maybe', k.name('Select', fld(k, { value: '11–50 people', trail: 'chevronDown' })))),
      lab(k, 'Website', k.is('field', k.name('Input', fld(k, { ph: 'northwind.com', pre: [k.text('https://', 14, { color: t.muted })] })))),
      k.col({ padding: '18px', gap: '10px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
        k.text('Your plan', 15, { fontWeight: 600 }),
        pv('Plan', 'Team'), pv('Seats', '5'), pv('Price', '$60 / month after trial'), pv('Trial ends', 'Dec 23, 2026')),
      para(k, 'We use your company details to set up invoices and to suggest templates for your industry. You can change them later in Settings → Company. Nothing is charged until your trial ends, and we’ll email you three days before.'),
      k.box({ alignSelf: 'stretch', height: '420px', borderRadius: '12px', backgroundImage: 'linear-gradient(180deg,#fff7ed,#ffffff)', border: `1px solid ${t.line}` }),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Back'))), sp(k), k.is('button', k.name('Button', pri(k, 'Continue')))));
  });
}

// 10. Team table edited in place: one row turned into inputs with ✓ and ✕
// buttons; other rows read-only with a pencil.
function inlineEdit() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Team — one row edited in place with ✓ / ✕, other rows with a pencil', 1000, 460, T, (k) => {
    const t = k.t;
    const W = ['240px', '300px', '180px'];
    const ro = (n: string, e: string, r: string) => k.row({ height: '56px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.text(n, 14, { width: W[0], flexShrink: 0 }), k.text(e, 14, { width: W[1], color: t.muted, flexShrink: 0 }), k.text(r, 14, { width: W[2], flexShrink: 0 }), sp(k),
      k.is('maybe', k.name('Edit', ib(k, I.edit, { box: 32, size: 14 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 32px', gap: '16px' },
      k.row({ alignSelf: 'stretch' }, k.text('Team', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', pri(k, 'Invite member', { lead: 'plus', isz: 14 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        k.row({ height: '40px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', backgroundColor: '#f9fafb' }, ...['Name', 'Email', 'Role'].map((h, i) => k.text(h, 12, { width: W[i], color: t.muted, fontWeight: 600 }))),
        ro('Maya Chen', 'maya@northwind.com', 'Admin'),
        k.row({ height: '60px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: '#f0fdf4' },
          k.is('field', k.name('Input', fld(k, { value: 'Jo Park', w: W[0], h: 36 }))),
          k.is('email', k.name('Input', fld(k, { value: 'jo@northwind.com', w: W[1], h: 36 }))),
          k.is('maybe', k.name('Select', fld(k, { value: 'Member', w: W[2], h: 36, trail: 'chevronDown' }))), sp(k),
          k.is('button', k.name('Save', ib(k, 'check', { box: 32, bg: t.primary, color: '#ffffff' }))),
          k.is('button', k.name('Cancel', ib(k, 'x', { box: 32, border: `1px solid ${t.line}`, color: t.text })))),
        ro('Ana Lucía', 'ana@northwind.com', 'Member')));
  });
}

// 11. Chat: bubbles (theirs grey, mine blue), a quoted reply box above the
// composer with ✕, and a composer whose send is a plain paper plane.
function chat() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Chat — bubbles above a composer, a quoted reply box, send as a plain paper plane', 560, 760, T, (k) => {
    const t = k.t;
    const theirs = (w: string) => k.row({ maxWidth: '360px', padding: '10px 14px', borderRadius: '16px 16px 16px 4px', backgroundColor: '#f1f5f9', alignSelf: 'flex-start' }, para(k, w, 14, { color: t.text }));
    const mine = (w: string) => k.row({ maxWidth: '360px', padding: '10px 14px', borderRadius: '16px 16px 4px 16px', backgroundColor: t.primary, alignSelf: 'flex-end' }, para(k, w, 14, { color: '#ffffff' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '16px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', ib(k, 'arrowLeft', { box: 32, color: t.text })), av(k, 'JP', '#dbeafe', '#1e40af', 36),
        k.col({}, k.text('Jo Park', 15, { fontWeight: 600 }), k.text('Active now', 12, { color: '#16a34a' })), sp(k),
        k.is('maybe', k.name('Call', ib(k, I.phone, { box: 36, color: t.text })))),
      k.col({ flexGrow: 1, padding: '16px', gap: '8px', alignSelf: 'stretch' },
        k.text('Today', 12, { color: t.faint, alignSelf: 'center' }),
        theirs('Trucks for Thursday are booked.'),
        theirs('Can you send the pallet count by noon?'),
        mine('Sure, 14 pallets. I’ll confirm the bay too.'),
        theirs('Perfect, thanks!'),
        k.text('Seen 10:44', 11, { color: t.faint, alignSelf: 'flex-end' })),
      k.col({ padding: '10px 16px 16px', gap: '8px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.row({ gap: '10px', padding: '8px 10px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f8fafc', borderLeft: `3px solid ${t.primary}` },
          k.col({ flexGrow: 1 }, k.text('Replying to Jo Park', 12, { color: t.primary, fontWeight: 600 }), k.text('Can you send the pallet count by noon?', 13, { color: t.muted })),
          k.is('maybe', k.name('Cancel reply', ib(k, 'x', { box: 24, size: 14 })))),
        k.is('field', k.name('Composer', fld(k, { h: 44, r: 22, ph: 'Write a message…', lead: I.paperclip, post: [k.is('maybe', ib(k, I.smile, { box: 28, size: 18 })), k.is('button', k.name('Send', ib(k, 'send', { box: 32, size: 18, color: t.primary })))] })))));
  });
}

// 12. Comments on a doc: each comment in a bordered box followed by
// Resolve; one comment open for editing with Cancel / Save; a reply box
// with a round arrow-up send.
function comments() {
  const T: Theme = { ...themes.light, primary: '#9333ea' };
  const UP = '<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />';
  return frame('Comments — Resolve after each comment box, one comment in edit, arrow-up send', 480, 860, T, (k) => {
    const t = k.t;
    const head = (i: string, n: string, when: string) => k.row({ gap: '8px', alignSelf: 'stretch' }, av(k, i, '#f3e8ff', '#6b21a8', 24), k.text(n, 13, { fontWeight: 600 }), k.text(when, 12, { color: t.faint }));
    const comment = (i: string, n: string, when: string, body: string) => k.col({ gap: '8px', alignSelf: 'stretch' },
      head(i, n, when),
      k.row({ padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, para(k, body, 14, { color: t.text })),
      k.row({ gap: '8px' }, k.is('button', k.name('Button', bx(k, 'Resolve', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, lead: 'check', isz: 13 }))), k.is('maybe', k.text('Reply', 13, { color: t.muted, fontWeight: 500 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '18px', backgroundColor: '#fcfcfd', borderLeft: `1px solid ${t.line}` },
      k.row({ alignSelf: 'stretch' }, k.text('Comments', 16, { fontWeight: 700 }), sp(k), k.tag('3 open', '#6b21a8', '#f3e8ff')),
      comment('MC', 'Maya Chen', '2 h ago', 'Can we move the hero shot above the fold? It gets lost under the intro.'),
      comment('JP', 'Jo Park', '1 h ago', 'Prices on page 4 still show last season.'),
      k.col({ gap: '8px', alignSelf: 'stretch' },
        head('AL', 'Ana Lucía (you)', 'editing'),
        k.is('field', k.name('Input', k.row({ minHeight: '64px', padding: '10px 12px', alignItems: 'flex-start', alignSelf: 'stretch', borderRadius: '8px', border: `2px solid ${t.primary}`, backgroundColor: '#ffffff' }, para(k, 'I’ll swap the lookbook photos tonight', 14, { color: t.text }), k.box({ width: '1px', height: '18px', backgroundColor: t.text, flexShrink: 0 })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Cancel', { h: 32, px: 12, size: 13 }))), k.is('button', k.name('Button', bx(k, 'Save', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }))))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('field', k.name('Input', fld(k, { h: 44, r: 22, ph: 'Reply or add others with @', ...grow }))),
        k.is('button', k.name('Send', ib(k, UP, { box: 36, r: 18, bg: t.primary, color: '#ffffff', size: 18 })))));
  });
}

// 13. Checkout payment step: a bordered summary box with Contact and Ship
// to rows (no Change links), a shipping method box, then card fields and
// Pay now, all in one column.
function checkoutSummary() {
  const T: Theme = { ...themes.light, primary: '#1773b0', line: '#dedede' };
  return frame('Checkout — bordered Contact / Ship to summary above card fields and Pay now', 640, 900, T, (k) => {
    const t = k.t;
    const srow = (a: string, b: string, top = false) => k.row({ paddingBlock: '12px', paddingInline: '14px', gap: '16px', alignSelf: 'stretch', borderTop: top ? `1px solid ${t.line}` : 'none' }, k.text(a, 14, { color: t.muted, width: '80px' }), k.text(b, 14));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '16px' },
      k.row({ gap: '6px' }, k.is('maybe', k.text('Cart', 12, { color: t.primary })), k.icon('chevronRight', 12, t.faint), k.is('maybe', k.text('Information', 12, { color: t.primary })), k.icon('chevronRight', 12, t.faint), k.is('maybe', k.text('Shipping', 12, { color: t.primary })), k.icon('chevronRight', 12, t.faint), k.text('Payment', 12, { fontWeight: 600 })),
      k.col({ alignSelf: 'stretch', borderRadius: '6px', border: `1px solid ${t.line}` }, srow('Contact', 'maya@northwind.com'), srow('Ship to', '14 Market St, Bristol BS1 4DJ, UK', true), srow('Method', 'Standard · Free', true)),
      k.text('Payment', 20, { fontWeight: 600 }),
      k.text('All transactions are secure and encrypted.', 13, { color: t.muted }),
      k.col({ padding: '16px', gap: '12px', alignSelf: 'stretch', borderRadius: '6px', border: `1px solid ${t.line}`, backgroundColor: '#f5f5f5' },
        k.is('field', k.name('Input', fld(k, { ph: 'Card number', h: 46, r: 5, trail: 'lock' }))),
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Expiration date (MM / YY)', h: 46, r: 5, ...grow }))), k.is('field', k.name('Input', fld(k, { ph: 'Security code', h: 46, r: 5, ...grow })))),
        k.is('field', k.name('Input', fld(k, { value: 'Maya Chen', h: 46, r: 5 })))),
      k.checkbox('Use shipping address as billing address', true),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('maybe', k.text('‹ Return to shipping', 14, { color: t.primary })), sp(k), k.is('button', k.name('Button', bx(k, 'Pay now', { h: 52, px: 28, r: 5, bg: t.primary, fg: '#ffffff', weight: 600 })))));
  });
}

// 14. Send money on a phone: a From card (bank logo, two lines, no
// chevron) drawn with the inputs' border, then To, Amount, Note, Review.
function sendMoney() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Send money — a From account card drawn like the inputs above To / Amount and Review', 390, 760, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '16px' },
      k.row({ alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 36, color: t.text }))), k.text('Send money', 18, { fontWeight: 700, paddingLeft: '6px' })),
      lab(k, 'From', k.row({ gap: '12px', padding: '12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` },
        k.row({ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#ccfbf1', justifyContent: 'center', flexShrink: 0 }, k.text('NB', 12, { color: '#115e59', fontWeight: 700 })),
        k.col({ flexGrow: 1 }, k.text('Everyday checking ••4821', 14, { fontWeight: 500 }), k.text('Available $1,204.33', 12, { color: t.muted })))),
      lab(k, 'To', k.is('field', k.name('Input', fld(k, { ph: 'Name, email or phone' })))),
      lab(k, 'Amount', k.is('field', k.name('Input', fld(k, { value: '25.00', pre: [k.text('$', 14, { color: t.muted })] })))),
      lab(k, 'Note', k.is('field', k.name('Input', fld(k, { ph: 'Optional' })))),
      k.row({ gap: '8px', padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f0fdfa' }, k.icon('info', 14, '#0f766e'), k.text('Arrives today if sent before 5 pm.', 13, { color: '#115e59' })),
      sp(k),
      k.is('button', k.name('Button', pri(k, 'Review', { h: 48, style: { alignSelf: 'stretch' } }))));
  });
}

// 15. Edit invoice: an auto-made invoice number in an input-style box (a
// maybe: some tools let you change it),
// real customer, item and quantity fields, then Subtotal, Tax and Total in
// the same boxes (worked out, not typed), right above Save invoice.
function invoiceTotals() {
  const T: Theme = { ...themes.light, primary: '#4338ca' };
  return frame('Edit invoice — computed Subtotal / Tax / Total in input boxes right above Save', 760, 860, T, (k) => {
    const t = k.t;
    const tot = (a: string, b: string, bold = false) => k.row({ gap: '12px', alignSelf: 'stretch' }, sp(k), k.text(a, 14, { color: t.muted, width: '100px' }), fld(k, { value: b, w: '160px', size: 14, style: { fontWeight: bold ? 700 : 400 } }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '16px' },
      k.text('Edit invoice', 24, { fontWeight: 700 }),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Invoice number', k.is('maybe', fld(k, { value: 'INV-2042', font: MONO, size: 13 })), '', true),
        lab(k, 'Customer', k.is('field', k.name('Input', fld(k, { value: 'Atelier Lyon' }))), '', true)),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        lab(k, 'Item', k.is('field', k.name('Input', fld(k, { value: 'Linen shirts, sand' }))), '', true),
        k.col({ width: '100px', gap: '6px' }, k.label('Qty'), k.is('field', k.name('Input', fld(k, { value: '40' })))),
        k.col({ width: '140px', gap: '6px' }, k.label('Unit price'), k.is('field', k.name('Input', fld(k, { value: '32.00', pre: [k.text('€', 14, { color: t.muted })] }))))),
      k.is('button', k.name('Button', bx(k, 'Add line', { h: 36, px: 12, lead: 'plus', isz: 14, border: `1px dashed ${t.line}`, style: { alignSelf: 'flex-start' } }))),
      lab(k, 'Notes', k.is('field', k.name('Input', fld(k, { ph: 'Thanks for your order' })))),
      hr(k),
      tot('Subtotal', '€1,280.00'), tot('VAT 20%', '€256.00'), tot('Total', '€1,536.00', true),
      k.row({ gap: '8px', alignSelf: 'stretch', paddingTop: '8px' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save invoice')))));
  });
}
