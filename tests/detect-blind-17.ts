// Blind set 17: form or not a form? Edit-in-place settings with one section
// open, a checkout review step (Change, Update, Switch, a pencil) with Place
// order, a filled-in profile with Save, a "Confirm your details" step with
// locked boxes, read-only boxes beside editable ones, a wizard with
// Back / Continue, autosave settings with "Saved ✓" and no Save, a long form
// with Save in a sticky footer, Order confirmed, a Paid invoice, a Submitted
// expense with a comment box, and a form just saved. Written without reading
// the detector. Only real buttons, fields, eyes and honest maybes are marked;
// everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  editInPlace(), checkoutReview(), filledProfile(), confirmDetails(), workspaceGeneral(), wizardCompany(), autosaveNotifications(), stickyFooter(), orderConfirmed(), invoicePaid(), expenseSubmitted(), justSaved(),
];

const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' }, ...kids);
const card = (k: K, ...kids: string[]) => k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff' }, ...kids);
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const two = (k: K, a: string, b: string) => k.row({ gap: '16px', alignSelf: 'stretch' }, a, b);
const link = (k: K, w: string) => k.is('maybe', k.text(w, 13, { color: k.t.primary, fontWeight: 600 }));
const area = (k: K, o: { h?: number, ph?: string, value?: string }) => k.col({ height: `${o.h ?? 96}px`, padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff' },
  o.value ? k.text(o.value, 14, { whiteSpace: 'pre-wrap' }) : k.text(o.ph ?? '', 14, { color: k.t.faint, whiteSpace: 'pre-wrap' }));

// 1. Account settings, edit in place: "Personal info" and "Preferences"
// show saved values in boxes with an Edit button each; "Address" is open,
// with real fields and Cancel / Save.
function editInPlace() {
  const T: Theme = { ...themes.light, primary: '#2563eb', bg: '#f8fafc' };
  return frame('Account — Edit per section, Address open with Save', 900, 980, T, (k) => {
    const head = (w: string, right: string) => k.row({ alignSelf: 'stretch' }, k.text(w, 16, { fontWeight: 600 }), sp(k), right);
    const edit = () => k.is('button', k.name('Button', sec(k, 'Edit', { h: 32, size: 13, lead: I.edit, isz: 13 })));
    const ro = (label: string, value: string) => lab(k, label, k.name('Input', fld(k, { value, bg: '#f8fafc' })), '', true);
    return page(k,
      k.text('Account', 24, { fontWeight: 700 }),
      card(k, head('Personal info', edit()), two(k, ro('Full name', 'Maya Lindqvist'), ro('Email', 'maya@northwind.com')), two(k, ro('Phone', '+49 30 1234 5678'), ro('Date of birth', '14 March 1991'))),
      card(k, head('Address', k.text('Editing', 12, { color: k.t.muted })),
        lab(k, 'Street', k.is('field', k.name('Input', fld(k, { value: 'Torstraße 12' })))),
        two(k, lab(k, 'City', k.is('field', k.name('Input', fld(k, { value: 'Berlin' }))), '', true), lab(k, 'Postal code', k.is('field', k.name('Input', fld(k, { value: '10119' }))), '', true)),
        lab(k, 'Country', k.is('maybe', k.name('Select', fld(k, { value: 'Germany', trail: 'chevronDown' })))),
        k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save address'))))),
      card(k, head('Preferences', edit()), two(k, ro('Language', 'English (UK)'), ro('Time zone', 'Europe/Berlin (UTC+1)'))));
  });
}

// 2. Checkout, review step: contact, ship to, delivery, payment and
// billing in boxes with Update, Switch, a pencil, Change and nothing; a
// real courier note; a real promo code with Apply; Place order.
function checkoutReview() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Checkout — review step boxes with Update / Switch / pencil, Place order', 1040, 760, T, (k) => {
    const t = k.t;
    const item = (name: string, price: string) => k.row({ alignSelf: 'stretch' }, k.text(name, 14), sp(k), k.text(price, 14));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      page(k,
        k.row({ gap: '8px' }, ...['Cart', 'Shipping', 'Payment'].map((w) => k.text(`${w}  ›`, 13, { color: t.muted })), k.text('Review', 13, { fontWeight: 600 })),
        k.text('Review your order', 24, { fontWeight: 700 }),
        lab(k, 'Contact', fld(k, { value: 'jo.park@northwind.com' })),
        lab(k, 'Ship to', fld(k, { value: 'Jo Park, 22 Elm St, Portland OR 97201', post: [link(k, 'Update')] })),
        lab(k, 'Delivery', fld(k, { value: 'Standard · arrives Thu, Dec 10', post: [link(k, 'Switch')] })),
        lab(k, 'Payment', fld(k, { value: 'Visa •••• 4242 · exp 08/28', post: [k.is('maybe', k.name('Edit payment', ib(k, I.edit, { box: 28, size: 14 })))] })),
        lab(k, 'Billing address', fld(k, { value: 'Same as shipping', post: [link(k, 'Change')] })),
        lab(k, 'Note for the courier', k.is('field', k.name('Input', fld(k, { ph: 'Gate code, where to leave it (optional)' }))))),
      k.col({ width: '360px', padding: '28px', gap: '14px', backgroundColor: '#f9fafb', borderLeft: `1px solid ${t.line}` },
        k.text('Summary', 16, { fontWeight: 600 }),
        item('Linen shirt × 2', '$78.00'), item('Wool socks', '$14.00'), item('Shipping', '$6.00'), hr(k),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Promo code', ...grow }))), k.is('button', k.name('Button', sec(k, 'Apply')))),
        hr(k), k.row({ alignSelf: 'stretch' }, k.text('Total', 16, { fontWeight: 700 }), sp(k), k.text('$98.00', 16, { fontWeight: 700 })),
        k.is('button', k.name('Button', pri(k, 'Place order', { h: 48, w: '100%' }))),
        para(k, 'By placing your order you agree to our terms.', 12)));
  });
}

// 3. Profile: a filled-in form, every value typed by the person, a bio
// with text in it, and Cancel / Save changes.
function filledProfile() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Profile — filled-in form with real values and Save changes', 760, 780, T, (k) => {
    return page(k,
      k.col({ gap: '4px' }, k.text('Profile', 24, { fontWeight: 700 }), para(k, 'Update your photo and personal details here.')),
      k.row({ gap: '14px', alignSelf: 'stretch' }, k.avatar('ML', 56), k.is('button', k.name('Button', sec(k, 'Change photo', { h: 36, size: 13 }))), k.is('maybe', k.text('Remove', 13, { color: k.t.muted }))),
      two(k, lab(k, 'First name', k.is('field', k.name('Input', fld(k, { value: 'Maya' }))), '', true), lab(k, 'Last name', k.is('field', k.name('Input', fld(k, { value: 'Lindqvist' }))), '', true)),
      lab(k, 'Email', k.is('email', k.name('Input', fld(k, { value: 'maya@northwind.com', lead: 'mail' })))),
      lab(k, 'Job title', k.is('field', k.name('Input', fld(k, { value: 'Head of Operations' })))),
      lab(k, 'Bio', k.is('field', k.name('Textarea', area(k, { value: 'Ops lead at Northwind. I look after carriers, routes\nand the warehouse team in Berlin.' }))), k.text('240 characters left', 12, { color: k.t.muted })),
      lab(k, 'Time zone', k.is('maybe', k.name('Select', fld(k, { value: 'Europe/Berlin', trail: 'chevronDown' })))),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save changes')))));
  });
}

// 4. Identity check, "Confirm your details": values read from a passport in
// grey locked boxes (named Input/Locked), one real phone field, a checkbox,
// Back and Confirm and continue.
function confirmDetails() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Verify — Confirm your details: locked boxes, one real phone field', 640, 860, T, (k) => {
    const t = k.t;
    const locked = (label: string, value: string, g = true) => lab(k, label, k.name('Input/Locked', fld(k, { value, bg: '#f3f4f6', border: 'none', color: '#374151', trail: 'lock' })), '', g);
    return page(k,
      k.text('Step 3 of 4', 13, { color: t.muted }),
      k.col({ gap: '6px' }, k.text('Confirm your details', 24, { fontWeight: 700 }), para(k, 'We read these from your passport. Check that they match.')),
      locked('Full name', 'MAYA ELIN LINDQVIST', false),
      two(k, locked('Date of birth', '14.03.1991'), locked('Nationality', 'Swedish')),
      two(k, locked('Passport number', '93847261'), locked('Expires', '2031-05-02')),
      lab(k, 'Phone number', k.is('field', k.name('Input', fld(k, { ph: '+46 70 123 45 67' }))), k.text('We text you a code to finish.', 12, { color: t.muted })),
      k.checkbox('These details are correct', true),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Back', { lead: 'arrowLeft', isz: 14 }))), sp(k), k.is('button', k.name('Button', pri(k, 'Confirm and continue')))));
  });
}

// 5. Workspace › General: the name and URL are editable; the workspace ID
// (with Copy), the created date and the plan (with Change) are read-only
// boxes in the same group; Save; a danger zone.
function workspaceGeneral() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Workspace — read-only ID, Created and Plan boxes beside editable name and URL', 820, 840, T, (k) => {
    const t = k.t;
    return page(k,
      k.text('General', 22, { fontWeight: 700 }),
      lab(k, 'Workspace name', k.is('field', k.name('Input', fld(k, { value: 'Northwind' })))),
      lab(k, 'Workspace URL', k.is('field', k.name('Input', fld(k, { value: 'northwind', pre: [k.text('app.fieldnote.io/', 14, { color: t.muted })] })))),
      two(k,
        lab(k, 'Workspace ID', k.name('Input', fld(k, { value: 'ws_8F2K1Q9ZP', font: MONO, size: 13, bg: '#f9fafb', post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, size: 14 })))] })), '', true),
        lab(k, 'Created', k.name('Input', fld(k, { value: 'Mar 3, 2024 by Maya', bg: '#f9fafb' })), '', true)),
      lab(k, 'Plan', fld(k, { value: 'Pro · 12 of 15 seats', bg: '#f9fafb', post: [link(k, 'Change')] })),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Save')))),
      hr(k),
      k.col({ gap: '10px', padding: '16px', alignSelf: 'stretch', borderRadius: '10px', border: '1px solid #fecaca' },
        k.text('Danger zone', 15, { fontWeight: 600, color: '#b91c1c' }),
        k.row({ alignSelf: 'stretch', gap: '12px' }, para(k, 'Delete the workspace and everything in it.'), sp(k), k.is('button', k.name('Button', bx(k, 'Delete workspace', { h: 36, bg: '#dc2626', fg: '#ffffff', weight: 600 }))))));
  });
}

// 6. Onboarding step 2 of 4: a stepper of boxes, a summary box from step 1
// ("Signed up as …"), a company name with a placeholder, a typed website,
// an industry select, team size, Back and Continue.
function wizardCompany() {
  const T: Theme = { ...themes.light, primary: '#ea580c' };
  return frame('Onboarding — stepper boxes, step-1 summary box, Back / Continue', 720, 760, T, (k) => {
    const t = k.t;
    const step = (n: string, w: string, state: 'done' | 'now' | 'next') => k.row({ gap: '8px', height: '36px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${state === 'now' ? t.primary : t.line}`, backgroundColor: state === 'done' ? '#fff7ed' : '#ffffff', flexShrink: 0 },
      state === 'done' ? k.icon('check', 14, t.primary) : k.text(n, 13, { color: state === 'now' ? t.primary : t.muted, fontWeight: 600 }), k.text(w, 13, { color: state === 'next' ? t.muted : t.text }));
    return page(k,
      k.row({ gap: '8px' }, step('1', 'Account', 'done'), step('2', 'Company', 'now'), step('3', 'Team', 'next'), step('4', 'Done', 'next')),
      k.name('Summary', fld(k, { value: 'Signed up as jo@northwind.com', lead: 'check', bg: '#f0fdf4', border: '1px solid #bbf7d0', ic: '#16a34a' })),
      k.text('Tell us about your company', 22, { fontWeight: 700 }),
      lab(k, 'Company name', k.is('field', k.name('Input', fld(k, { ph: 'Acme Inc.' })))),
      lab(k, 'Website', k.is('field', k.name('Input', fld(k, { value: 'northwind.com', pre: [k.text('https://', 14, { color: t.muted })] })))),
      lab(k, 'Industry', k.is('maybe', k.name('Select', fld(k, { value: 'Logistics', trail: 'chevronDown' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Team size'), k.segmented(['1–10', '11–50', '51–200', '200+'], 1)),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Back'))), sp(k), k.is('button', k.name('Button', pri(k, 'Continue', { trail: 'arrowRight', isz: 14 })))));
  });
}

// 7. Notifications, saved as you go: "Saved ✓" at the top, toggles, a
// "Signed in as" box with a Verified tag, a digest address that is a real
// field, an empty forward-to field, quiet hours, and Send test email.
function autosaveNotifications() {
  const T: Theme = { ...themes.light, primary: '#0284c7' };
  return frame('Notifications — autosave, Saved ✓, Signed in as box, Send test email', 820, 820, T, (k) => {
    const t = k.t;
    const sw = (w: string, sub: string, on: boolean) => k.row({ gap: '12px', alignSelf: 'stretch' }, k.col({ gap: '2px', flexGrow: 1 }, k.text(w, 14, { fontWeight: 500 }), k.text(sub, 13, { color: t.muted })), k.is('maybe', k.name('Toggle', k.toggle(on))));
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Notifications', 22, { fontWeight: 700 }), sp(k), k.icon('check', 14, '#16a34a'), k.text('Saved', 13, { color: '#16a34a' })),
      para(k, 'Changes save as you make them.'),
      sw('Mentions', 'When someone @mentions you', true), sw('Assigned to me', 'When a task is assigned to you', true), sw('Weekly digest', 'A summary every Monday', false),
      hr(k),
      lab(k, 'Signed in as', fld(k, { value: 'maya@northwind.com', bg: '#f9fafb', post: [k.tag('Verified')] })),
      lab(k, 'Send digests to', k.is('email', k.name('Input', fld(k, { value: 'ops@northwind.com' })))),
      lab(k, 'Also forward to', k.is('email', k.name('Input', fld(k, { ph: 'name@company.com' }))), k.text('Optional. One address.', 12, { color: t.muted })),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        lab(k, 'Quiet hours from', k.is('maybe', k.name('Time', fld(k, { value: '22:00', lead: I.clock }))), '', true),
        lab(k, 'to', k.is('maybe', k.name('Time', fld(k, { value: '07:00', lead: I.clock }))), '', true)),
      k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Send test email', { lead: 'send', isz: 14 })))));
  });
}

// 8. Company profile: a long filled-in form with read-only "Member since"
// and "Account manager" boxes in it; Save sits in a sticky footer at the
// bottom, far from the top fields.
function stickyFooter() {
  const T: Theme = { ...themes.light, primary: '#1d4ed8' };
  return frame('Company profile — long form, read-only boxes inside, Save in a sticky footer', 900, 1120, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      page(k,
        k.text('Company profile', 24, { fontWeight: 700 }),
        two(k, lab(k, 'Legal name', k.is('field', k.name('Input', fld(k, { value: 'Northwind Logistics GmbH' }))), '', true), lab(k, 'Trading name', k.is('field', k.name('Input', fld(k, { value: 'Northwind' }))), '', true)),
        two(k, lab(k, 'VAT number', k.is('field', k.name('Input', fld(k, { value: 'DE 812 345 678', font: MONO, size: 13 }))), '', true),
          lab(k, 'Member since', fld(k, { value: 'January 2021', bg: '#f9fafb', border: 'none' }), '', true)),
        lab(k, 'Address line 1', k.is('field', k.name('Input', fld(k, { value: 'Friedrichstraße 68' })))),
        lab(k, 'Address line 2', k.is('field', k.name('Input', fld(k, { ph: 'Floor, suite (optional)' })))),
        two(k, lab(k, 'City', k.is('field', k.name('Input', fld(k, { value: 'Berlin' }))), '', true), lab(k, 'Postal code', k.is('field', k.name('Input', fld(k, { value: '10117' }))), '', true)),
        lab(k, 'Country', k.is('maybe', k.name('Select', fld(k, { value: 'Germany', trail: 'chevronDown' })))),
        lab(k, 'Support email', k.is('email', k.name('Input', fld(k, { value: 'help@northwind.com' })))),
        lab(k, 'Account manager', fld(k, { value: 'Rafael Ortiz · rafael@fieldnote.io', bg: '#f9fafb', pre: [k.avatar('RO', 24)] }), k.text('Your contact at Fieldnote. Reach out any time.', 12, { color: t.muted }))),
      k.row({ position: 'absolute', left: '0px', right: '0px', bottom: '0px', height: '68px', paddingInline: '36px', gap: '10px', borderTop: `1px solid ${t.line}`, backgroundColor: '#ffffff', boxShadow: '0 -4px 12px rgba(0,0,0,.05)' },
        k.dot('#f59e0b'), k.text('Unsaved changes', 14, { color: t.muted }), sp(k), k.is('button', k.name('Button', sec(k, 'Discard'))), k.is('button', k.name('Button', pri(k, 'Save')))));
  });
}

// 9. Order confirmed: order number (with Copy), email, ship-to and
// delivery in boxes; Track order and Continue shopping; then "Save your
// details" with the email prefilled and a real password with an eye.
function orderConfirmed() {
  const T: Theme = { ...themes.light, primary: '#15803d' };
  return frame('Order confirmed — value boxes, Continue shopping, then a create-account password', 640, 960, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ width: '48px', height: '48px', borderRadius: '999px', backgroundColor: '#dcfce7', justifyContent: 'center' }, k.icon('check', 24, '#15803d')),
      k.col({ gap: '6px' }, k.text('Order confirmed', 26, { fontWeight: 700 }), para(k, 'Thanks, Jo. We emailed your receipt.')),
      two(k, lab(k, 'Order number', fld(k, { value: '#A-10482', font: MONO, post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, size: 14 })))] }), '', true), lab(k, 'Email', fld(k, { value: 'jo.park@northwind.com' }), '', true)),
      lab(k, 'Ship to', fld(k, { value: 'Jo Park, 22 Elm St, Portland OR 97201' })),
      lab(k, 'Estimated delivery', fld(k, { value: 'Thu, Dec 10 – Fri, Dec 11', lead: 'calendar' })),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', pri(k, 'Track order'))), k.is('button', k.name('Button', sec(k, 'Continue shopping')))),
      hr(k),
      card(k,
        k.text('Save your details for next time', 16, { fontWeight: 600 }),
        lab(k, 'Email', k.is('maybe', k.name('Input', fld(k, { value: 'jo.park@northwind.com', bg: '#f9fafb' })))),
        lab(k, 'Password', k.is('password', k.name('Input', fld(k, { ph: 'Create a password', post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
        k.is('button', k.name('Button', pri(k, 'Create account', { w: '100%' })))));
  });
}

// 10. Invoice: a Paid tag; bill-to, amount, dates and card in boxes named
// Field; a "Send receipt to" box with Send receipt; Download PDF.
function invoicePaid() {
  const T: Theme = { ...themes.light, primary: '#4338ca' };
  return frame('Invoice — Paid tag, value boxes named Field, Send receipt', 820, 760, T, (k) => {
    const t = k.t;
    const ro = (label: string, value: string) => lab(k, label, k.name('Field', fld(k, { value })), '', true);
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Invoice INV-2041', 24, { fontWeight: 700 }), k.tag('Paid'), sp(k), k.is('button', k.name('Button', sec(k, 'Download PDF', { lead: I.download, isz: 14 })))),
      two(k, ro('Bill to', 'Halden Logistics GmbH'), ro('Amount', '$1,240.00')),
      two(k, ro('Issued', 'Dec 1, 2026'), ro('Paid on', 'Dec 6, 2026')),
      two(k, ro('Payment method', 'Visa •••• 4242'), ro('Reference', 'PO-7731')),
      hr(k),
      lab(k, 'Send receipt to', k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('maybe', k.name('Field', fld(k, { value: 'billing@halden.de', ...grow }))), k.is('button', k.name('Button', pri(k, 'Send receipt', { lead: 'send', isz: 14 }))))),
      para(k, 'Paid in full. Thank you.', 13, { color: t.muted }));
  });
}

// 11. Expense: a Submitted tag and an approval trail; merchant, amount,
// category, date and project in boxes; Withdraw; a comment thread with a
// real comment box and Send.
function expenseSubmitted() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Expense — Submitted tag, read-only boxes, comment box with Send', 880, 860, T, (k) => {
    const t = k.t;
    const ro = (label: string, value: string, o: object = {}) => lab(k, label, fld(k, { value, ...o }), '', true);
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Team offsite dinner', 22, { fontWeight: 700 }), k.tag('Submitted', '#92400e', '#fef3c7'), sp(k), k.is('button', k.name('Button', sec(k, 'Withdraw', { h: 36 })))),
      k.row({ gap: '8px' }, k.text('Submitted', 13, { color: t.muted }), k.icon('arrowRight', 12, t.faint), k.text('Manager review', 13, { fontWeight: 600 }), k.icon('arrowRight', 12, t.faint), k.text('Finance', 13, { color: t.muted })),
      two(k, ro('Merchant', 'Café Nord'), ro('Amount', '€ 412.50')),
      two(k, ro('Category', 'Meals & entertainment', { trail: 'chevronDown' }), ro('Date', 'Dec 4, 2026', { lead: 'calendar' })),
      lab(k, 'Project', fld(k, { value: 'Q4 Offsite · OPS-114' })),
      hr(k),
      k.text('Comments', 15, { fontWeight: 600 }),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.avatar('ML', 28), k.col({ gap: '2px' }, k.row({ gap: '6px' }, k.text('Maya', 13, { fontWeight: 600 }), k.text('2 h ago', 12, { color: t.muted })), k.text('Can you add the itemised receipt?', 14))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Add a comment…', ...grow }))), k.is('button', k.name('Button', pri(k, 'Send')))));
  });
}

// 12. Profile just saved: a green "Your changes have been saved" banner
// with a ×, the same fields still editable, and Save with "Saved ✓" next
// to it.
function justSaved() {
  const T: Theme = { ...themes.light, primary: '#be123c' };
  return frame('Profile — just saved: green banner, fields still editable, Saved ✓', 720, 700, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ gap: '10px', height: '44px', paddingInline: '14px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' },
        k.icon('check', 16, '#15803d'), k.text('Your changes have been saved.', 14, { color: '#166534' }), sp(k), k.is('maybe', ib(k, 'x', { box: 24, size: 14, color: '#166534' }))),
      k.text('Public profile', 22, { fontWeight: 700 }),
      lab(k, 'Display name', k.is('field', k.name('Input', fld(k, { value: 'Maya L.' })))),
      lab(k, 'Username', k.is('field', k.name('Input', fld(k, { value: 'mayal', pre: [k.text('@', 14, { color: t.muted })] })))),
      lab(k, 'Email', k.is('email', k.name('Input', fld(k, { value: 'maya@northwind.com' })))),
      lab(k, 'Website', k.is('field', k.name('Input', fld(k, { value: 'maya.design' })))),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.icon('check', 14, '#16a34a'), k.text('Saved', 13, { color: '#16a34a' }), k.is('button', k.name('Button', pri(k, 'Save')))));
  });
}
