// Blind set 15: buttons beside boxes, and counters. Boxes followed by
// buttons that send what's typed (Apply, Redeem, Send code, Go, →, Add,
// Invite, Generate) and by buttons that don't (Copy, Edit, Regenerate,
// Download, Share, Use, Verify on a record already added). "Step 3 / 5" and
// "12 / 50 seats used" near boxes, a character counter on a preview that
// can't be edited, chat and email composers, support and review textareas
// with and without counters. Written without reading the detector. Only real
// buttons, fields, eyes and honest maybes are marked; everything else must
// stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  referral(), checkoutCodes(), phoneVerify(), tokens(), fileShare(), pagination(), onboarding(), smsReview(), chat(), support(), reviews(), emailReply(), domains(),
];

const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '18px' }, ...kids);
const card = (k: K, ...kids: string[]) => k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff' }, ...kids);
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const line = (k: K, ...kids: string[]) => k.row({ gap: '8px', alignSelf: 'stretch' }, ...kids);
// A multi-line box: words at the top, and anything else (a counter) at the bottom.
const area = (k: K, o: { h?: number, ph?: string, value?: string, foot?: string, bg?: string, border?: string }) => k.col({ height: `${o.h ?? 110}px`, padding: '10px 12px', gap: '6px', alignSelf: 'stretch', borderRadius: '8px', border: o.border ?? `1px solid ${k.t.line}`, backgroundColor: o.bg ?? '#ffffff' },
  o.value ? k.text(o.value, 14, { whiteSpace: 'pre-wrap' }) : k.text(o.ph ?? '', 14, { color: k.t.faint, whiteSpace: 'pre-wrap' }), k.box({ flexGrow: 1 }), o.foot ? k.row({ alignSelf: 'stretch' }, sp(k), o.foot) : '');

// 1. Referral: the link and the code in boxes with Copy after them; Share
// icon buttons; "3 / 5 invites used"; a real invite-by-email field with
// Send invite.
function referral() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Referral — link and code boxes with Copy, a real invite field', 760, 700, T, (k) => {
    const t = k.t;
    return page(k,
      k.text('Give $20, get $20', 24, { fontWeight: 700 }),
      para(k, 'Share your link. When a friend makes their first order, you both get $20.'),
      lab(k, 'Your referral link', line(k, fld(k, { value: 'northwind.app/r/maya-7F3K', lead: I.link, ...grow }), k.is('button', k.name('Button', sec(k, 'Copy link', { lead: 'copy', isz: 14 }))))),
      lab(k, 'Your code', line(k, fld(k, { value: 'MAYA-7F3K', font: MONO, w: '220px' }), k.is('button', k.name('Button', sec(k, 'Copy'))), k.is('button', k.name('Button', sec(k, 'Share', { lead: 'send', isz: 14 }))))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('3 / 5 invites used', 13, { color: t.muted }), k.box({ width: '120px', height: '6px', borderRadius: '3px', backgroundImage: 'linear-gradient(90deg,#7c3aed 0 60%,#ede9fe 60% 100%)' })),
      hr(k),
      lab(k, 'Invite by email', line(k, k.is('email', k.name('Input', fld(k, { ph: 'friend@example.com', ...grow }))), k.is('button', k.name('Button', pri(k, 'Send invite'))))),
      k.row({ gap: '8px' }, k.text('Or share on', 13, { color: t.muted }), k.is('maybe', ib(k, 'mail', { box: 32, border: `1px solid ${t.line}` })), k.is('maybe', ib(k, I.link, { box: 32, border: `1px solid ${t.line}` }))));
  });
}

// 2. Checkout codes: "Step 3 / 5" up top; a discount field with Apply, a
// gift card field with Redeem; an applied code box with ×; store credit
// "$12.50 available" with Use after it; Pay.
function checkoutCodes() {
  const T: Theme = { ...themes.light, primary: '#0f172a', bg: '#f8fafc' };
  return frame('Checkout codes — Apply, Redeem, an applied code and "Use" store credit', 520, 820, T, (k) => {
    const t = k.t;
    const item = (name: string, price: string) => k.row({ alignSelf: 'stretch' }, k.text(name, 14), sp(k), k.text(price, 14));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '16px' },
      k.row({ alignSelf: 'stretch' }, k.text('Payment', 20, { fontWeight: 700 }), sp(k), k.name('Step', bx(k, 'Step 3 / 5', { h: 24, px: 10, r: 999, size: 12, bg: '#e2e8f0', fg: t.muted }))),
      card(k, item('Linen shirt × 2', '$78.00'), item('Shipping', '$6.00'), hr(k),
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.name('Applied code', fld(k, { value: 'WELCOME10  ·  −$5.00', h: 32, size: 13, bg: '#f1f5f9', border: 'none', lead: I.tag, w: '240px', post: [k.is('maybe', k.name('Remove code', ib(k, 'x', { box: 20, r: 4, size: 12 })))] })), sp(k), k.text('−$5.00', 14, { color: '#16a34a' })),
        hr(k), k.row({ alignSelf: 'stretch' }, k.text('Total', 15, { fontWeight: 600 }), sp(k), k.text('$79.00', 15, { fontWeight: 600 }))),
      lab(k, 'Discount code', line(k, k.is('field', k.name('Input', fld(k, { ph: 'Enter code', ...grow }))), k.is('button', k.name('Button', sec(k, 'Apply'))))),
      lab(k, 'Gift card', line(k, k.is('field', k.name('Input', fld(k, { ph: 'XXXX-XXXX-XXXX-XXXX', font: MONO, size: 13, ...grow }))), k.is('button', k.name('Button', sec(k, 'Redeem'))))),
      lab(k, 'Store credit', line(k, fld(k, { value: '$12.50 available', bg: '#f1f5f9', border: 'none', ...grow }), k.is('button', k.name('Button', sec(k, 'Use'))))),
      sp(k),
      k.is('button', k.name('Button/Primary', pri(k, 'Pay $79.00', { h: 48, w: '100%', lead: 'lock', isz: 16 }))));
  });
}

// 3. Phone verification: a phone field with a made-up placeholder and Send
// code; then "Code sent to +1 555 0100" shown in a box with Change; six code
// boxes; Verify; "Resend code in 0:42".
function phoneVerify() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Phone verification — Send code, a sent-to box, six code boxes', 480, 720, T, (k) => {
    const t = k.t;
    const digit = (v: string) => k.is('maybe', k.name('Digit', k.row({ width: '48px', height: '56px', justifyContent: 'center', borderRadius: '10px', border: `1px solid ${v ? t.text : t.line}`, flexShrink: 0 }, v ? k.text(v, 22, { fontWeight: 600 }) : '')));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 28px', gap: '18px' },
      k.text('Secure your account', 22, { fontWeight: 700 }),
      lab(k, 'Mobile number', line(k, k.is('field', k.name('Input', fld(k, { ph: '+1 (555) 000-0000', lead: I.phone, ...grow }))), k.is('button', k.name('Button', sec(k, 'Send code'))))),
      hr(k),
      lab(k, 'Code sent to', line(k, fld(k, { value: '+1 555 0100', bg: '#f9fafb', ...grow }), k.is('maybe', k.name('Link', k.text('Change', 14, { color: t.primary, fontWeight: 500 }))))),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.label('Enter the 6-digit code'), k.row({ gap: '8px' }, digit('4'), digit('8'), digit('2'), digit(''), digit(''), digit(''))),
      k.text('Resend code in 0:42', 13, { color: t.muted }),
      k.is('button', k.name('Button', pri(k, 'Verify', { h: 44, w: '100%' }))));
  });
}

// 4. Personal access tokens: a new token shown once with Copy and
// Regenerate after it; "Expires 14 Jan 2027"; scopes as chips in a box; a
// real "Token name" field with Generate token.
function tokens() {
  const T: Theme = { ...themes.dark };
  return frame('Access tokens — token box with Copy / Regenerate, dark', 880, 720, T, (k) => {
    const t = k.t;
    const dk = { bg: t.field, border: `1px solid ${t.line}` };
    return page(k,
      k.text('Personal access tokens', 22, { fontWeight: 700 }),
      k.row({ padding: '10px 12px', gap: '8px', borderRadius: '8px', backgroundColor: '#0f2a1a', alignSelf: 'stretch' }, k.icon('check', 16, '#4ade80'), k.text('Make sure to copy your token now. You won’t see it again.', 13, { color: '#bbf7d0' })),
      lab(k, 'ci-deploy', line(k, fld(k, { value: 'ghp_8fK2Lq0Zt7Wb1Xc9Vn3Ma91F', font: MONO, size: 13, ...dk, ...grow }), k.is('button', k.name('Button', sec(k, 'Copy', { bg: t.field, border: `1px solid ${t.line}`, fg: t.text, lead: 'copy', isz: 14 }))),
        k.is('button', k.name('Button', sec(k, 'Regenerate', { bg: t.field, border: `1px solid ${t.line}`, fg: t.text }))))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Expires', fld(k, { value: '14 Jan 2027', lead: 'calendar', ...dk }), '', true),
        lab(k, 'Scopes', fld(k, { ...dk, pre: [k.tag('repo', '#93c5fd', '#1e3a5f'), k.tag('read:org', '#93c5fd', '#1e3a5f')] }), '', true)),
      hr(k),
      k.text('Generate new token', 16, { fontWeight: 600 }),
      k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-end' },
        lab(k, 'Token name', k.is('field', k.name('Input', fld(k, { ph: 'e.g. CI deploy', ...dk }))), '', true),
        lab(k, 'Expiration', k.is('maybe', k.name('Select', fld(k, { value: '30 days', trail: 'chevronDown', ...dk, w: '160px' })))),
        k.is('button', k.name('Button', pri(k, 'Generate token')))));
  });
}

// 5. File sharing: the file in a box with Download after it, a share link
// with Copy link and Share; a real "Add people" field with Invite; people
// with role selects.
function fileShare() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Share file — file box with Download, link with Share, Add people', 620, 680, T, (k) => {
    const t = k.t;
    const person = (ini: string, name: string, mail: string, role: string) => k.row({ gap: '10px', alignSelf: 'stretch' }, k.avatar(ini, 32), k.col({ flexGrow: 1 }, k.text(name, 14), k.text(mail, 12, { color: t.muted })),
      role === 'Owner' ? k.text('Owner', 13, { color: t.muted }) : k.is('maybe', k.name('Role', bx(k, role, { h: 32, px: 10, size: 13, trail: 'chevronDown', isz: 14 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '16px' },
      k.row({ alignSelf: 'stretch' }, k.text('Share “Q3 report”', 20, { fontWeight: 600 }), sp(k), k.is('maybe', ib(k, 'x', { box: 32 }))),
      line(k, fld(k, { value: 'Q3-report.pdf  ·  2.4 MB', lead: I.file, ...grow }), k.is('button', k.name('Button', sec(k, 'Download', { lead: I.download, isz: 14 })))),
      line(k, k.is('field', k.name('Input', fld(k, { ph: 'Add people, groups or emails', ...grow }))), k.is('button', k.name('Button', pri(k, 'Invite')))),
      k.text('People with access', 14, { fontWeight: 600 }),
      person('NK', 'Nina Kowalski (you)', 'nina@northwind.com', 'Owner'), person('JH', 'Jonas Halden', 'jonas@halden.de', 'Editor'), person('AL', 'Ana Lucía', 'ana@lucia.mx', 'Viewer'),
      hr(k),
      k.text('General access', 14, { fontWeight: 600 }),
      line(k, fld(k, { value: 'https://drive.northwind.com/s/8fK2Lq', color: t.muted, ...grow }), k.is('button', k.name('Button', sec(k, 'Copy link', { lead: I.link, isz: 14 }))), k.is('button', k.name('Button', pri(k, 'Share')))),
      k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Done')))));
  });
}

// 6. Table footer: "Rows per page 25", "Showing 51–75 of 290", a page box
// with Go, a "Page 3 / 12" pill between arrows.
function pagination() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Pagination — Go to page box with Go, a Page 3 / 12 pill', 1000, 420, T, (k) => {
    const t = k.t;
    const rows = [['INV-0142', 'Halden Logistics', '$1,240.00', 'Paid'], ['INV-0141', 'Atelier Nord', '$880.00', 'Paid'], ['INV-0140', 'Lantern Freight', '$2,015.50', 'Overdue']];
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '0px' },
      k.row({ height: '40px', paddingInline: '12px', alignSelf: 'stretch', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}` }, ...['Invoice', 'Customer', 'Amount', 'Status'].map((h) => k.text(h, 12, { color: t.muted, fontWeight: 600, width: '220px' }))),
      ...rows.map((r) => k.row({ height: '48px', paddingInline: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, ...r.map((v, i) => i === 3 ? k.box({ width: '220px' }, k.tag(v, v === 'Paid' ? '#15803d' : '#b91c1c', v === 'Paid' ? '#dcfce7' : '#fee2e2')) : k.text(v, 14, { width: '220px' })))),
      k.row({ height: '64px', gap: '12px', alignSelf: 'stretch' },
        k.text('Rows per page', 13, { color: t.muted }), k.is('maybe', k.name('Select', fld(k, { value: '25', trail: 'chevronDown', h: 32, w: '72px', size: 13 }))),
        k.text('Showing 51–75 of 290', 13, { color: t.muted }), sp(k),
        k.is('maybe', k.name('Prev', ib(k, I.arrowLeft ?? 'chevronRight', { box: 32, border: `1px solid ${t.line}`, style: { transform: 'rotate(180deg)' } }))),
        k.name('Page', bx(k, 'Page 3 / 12', { h: 32, px: 12, size: 13, bg: '#f3f4f6', fg: t.text })),
        k.is('maybe', k.name('Next', ib(k, 'chevronRight', { box: 32, border: `1px solid ${t.line}` }))),
        k.box({ width: '12px' }),
        k.text('Go to page', 13, { color: t.muted }),
        k.is('field', k.name('Input', fld(k, { ph: '1', h: 32, w: '56px', size: 13 }))),
        k.is('button', k.name('Button', sec(k, 'Go', { h: 32, px: 12, size: 13 })))));
  });
}

// 7. Onboarding: "Step 3 / 5" and a progress bar; company name with an
// example placeholder; team size; an invite field with Add and "12 / 50
// seats used" under it; Back and Continue →.
function onboarding() {
  const T: Theme = { ...themes.light, primary: '#db2777' };
  return frame('Onboarding — Step 3 / 5, invite field with Add and a seats meter', 640, 780, T, (k) => {
    const t = k.t;
    const invited = (mail: string) => k.row({ gap: '8px', alignSelf: 'stretch', height: '36px', paddingInline: '10px', borderRadius: '8px', backgroundColor: '#fdf2f8' }, k.icon('mail', 14, t.muted), k.text(mail, 13), sp(k), k.text('Invited', 12, { color: t.muted }), k.is('maybe', ib(k, 'x', { box: 20, r: 4, size: 12 })));
    return page(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Step 3 / 5', 13, { color: t.muted, fontWeight: 600 }), k.box({ flexGrow: 1, height: '4px', borderRadius: '2px', backgroundImage: 'linear-gradient(90deg,#db2777 0 60%,#fce7f3 60% 100%)' })),
      k.text('Set up your team', 24, { fontWeight: 700 }),
      lab(k, 'Company name', k.is('field', k.name('Input', fld(k, { ph: 'Acme Inc.' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Team size'), k.segmented(['1–10', '11–50', '51–200', '200+'], 1)),
      lab(k, 'Invite teammates', line(k, k.is('email', k.name('Input', fld(k, { ph: 'name@company.com', ...grow }))), k.is('button', k.name('Button', sec(k, 'Add', { lead: 'plus', isz: 14 })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('12 / 50 seats used', 12, { color: t.muted }), k.box({ width: '100px', height: '4px', borderRadius: '2px', backgroundImage: 'linear-gradient(90deg,#db2777 0 24%,#fce7f3 24% 100%)' }))),
      invited('jonas@halden.de'), invited('ana@lucia.mx'),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Back'))), sp(k), k.is('maybe', k.text('Skip for now', 14, { color: t.muted })), k.is('button', k.name('Button', pri(k, 'Continue', { trail: 'arrowRight', isz: 16 })))));
  });
}

// 8. SMS campaign review: the message shown in a box with "84 / 160" and
// "1 segment" (a preview; editing is behind Back to edit), recipients with
// Change, a real "Send a test to" phone field with Send test, and Send.
function smsReview() {
  const T: Theme = { ...themes.light, primary: '#0891b2' };
  return frame('SMS review — preview box with 84 / 160, Back to edit, Send', 680, 760, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Review & send', 22, { fontWeight: 700 }), sp(k), k.text('Step 4 / 4', 13, { color: t.muted })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Message'),
        area(k, { h: 120, value: 'Hi Sam, our autumn sale starts Friday: 30% off everything for 48 hours. Reply STOP to opt out.', foot: k.text('84 / 160 · 1 segment', 12, { color: t.muted }) })),
      lab(k, 'Recipients', line(k, fld(k, { value: '1,204 contacts  ·  Newsletter list', lead: 'user', ...grow }), k.is('maybe', k.name('Link', k.text('Change', 14, { color: t.primary, fontWeight: 500 }))))),
      lab(k, 'Sending', k.is('maybe', fld(k, { value: 'Now', lead: I.clock }))),
      hr(k),
      lab(k, 'Send a test to', line(k, k.is('field', k.name('Input', fld(k, { ph: '+1 555 000 0000', lead: I.phone, ...grow }))), k.is('button', k.name('Button', sec(k, 'Send test'))))),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Back to edit', { lead: 'arrowLeft', isz: 16 }))), sp(k), k.is('button', k.name('Button', pri(k, 'Send to 1,204 contacts', { lead: 'send', isz: 16 })))));
  });
}

// 9. Team chat: messages, a pinned message in a box, a "Replying to" box
// above the composer with ×, and the composer (multi-line) with a toolbar
// and Send.
function chat() {
  const T: Theme = { ...themes.light, primary: '#007a5a', font: 'Lato, Arial, sans-serif' };
  return frame('Team chat — pinned box, "Replying to" box, multi-line composer', 760, 760, T, (k) => {
    const t = k.t;
    const msg = (ini: string, name: string, time: string, words: string) => k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-start' }, k.avatar(ini, 36),
      k.col({ gap: '2px', flexGrow: 1 }, k.row({ gap: '8px' }, k.text(name, 14, { fontWeight: 700 }), k.text(time, 12, { color: t.muted })), k.text(words, 14, { whiteSpace: 'normal' })));
    const tb = (ic: string) => k.is('maybe', ib(k, ic, { box: 28, r: 4, size: 15 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '52px', paddingInline: '20px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('# design', 17, { fontWeight: 700 }), sp(k), k.is('maybe', ib(k, 'user', { box: 32 })), k.is('maybe', ib(k, 'more', { box: 32 }))),
      k.name('Pinned', k.row({ margin: '12px 20px 0', padding: '10px 12px', gap: '8px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#fffbeb', alignSelf: 'stretch' }, k.icon(I.pin, 14, '#b45309'), k.text('Pinned: Launch checklist lives in the #launch canvas', 13), sp(k), k.is('maybe', k.text('View', 13, { color: t.primary, fontWeight: 600 })))),
      k.col({ flexGrow: 1, padding: '16px 20px', gap: '16px', alignSelf: 'stretch' },
        msg('AL', 'Ana Lucía', '10:12', 'Can we ship the new onboarding on Friday?'),
        msg('JH', 'Jonas Halden', '10:15', 'Copy is final. Waiting on the empty states.'),
        msg('NK', 'Nina Kowalski', '10:21', 'I’ll have them by Thursday noon.')),
      k.col({ margin: '0 20px 20px', gap: '0px', alignSelf: 'stretch' },
        k.name('Replying to', k.row({ padding: '8px 12px', gap: '8px', borderRadius: '8px 8px 0 0', border: `1px solid ${t.line}`, borderBottom: 'none', backgroundColor: '#f8f8f8', alignSelf: 'stretch' },
          k.box({ width: '3px', height: '28px', backgroundColor: t.primary, borderRadius: '2px' }), k.col({}, k.text('Replying to Ana Lucía', 12, { fontWeight: 700 }), k.text('Can we ship the new onboarding on Friday?', 12, { color: t.muted })), sp(k), k.is('maybe', ib(k, 'x', { box: 24, r: 4, size: 13 })))),
        k.is('field', k.name('Composer', k.col({ height: '92px', padding: '10px 12px', gap: '8px', alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '0 0 8px 8px' },
          k.text('Reply to Ana…', 14, { color: t.faint }), sp(k),
          k.row({ gap: '2px', alignSelf: 'stretch' }, tb(I.bold), tb(I.italic), tb(I.link), tb(I.paperclip), tb(I.smile), sp(k), k.is('button', k.name('Send', ib(k, 'send', { box: 30, r: 6, bg: t.primary, color: '#ffffff', size: 15 })))))))));
  });
}

// 10. Support: "How can we help?" textarea with "0 / 500", subject and an
// order number with an example placeholder, Submit request; above, the
// customer's open ticket in a box with its text, "Submitted 2 days ago" and
// View; a footer newsletter field with →.
function support() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Support — How can we help? with 0 / 500, an open ticket box, newsletter →', 760, 1000, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      page(k,
        k.text('Contact support', 24, { fontWeight: 700 }),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Your open request'),
          k.name('Ticket', area(k, { h: 96, bg: '#f9fafb', value: 'Ticket #4821 — My card was charged twice for order 10482.\nSubmitted 2 days ago · Waiting on us', foot: k.is('button', k.name('Button', bx(k, 'View', { h: 28, px: 10, size: 13, border: `1px solid ${t.line}`, bg: '#ffffff' }))) }))),
        hr(k),
        lab(k, 'Subject', k.is('field', k.name('Input', fld(k, { ph: 'A short summary' })))),
        lab(k, 'Order number', k.is('field', k.name('Input', fld(k, { ph: 'e.g. 10482', w: '200px' }))), k.text('Optional', 12, { color: t.muted })),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('How can we help?'),
          k.is('field', k.name('Textarea', area(k, { h: 150, ph: 'Tell us what happened and what you expected.', foot: k.text('0 / 500', 12, { color: t.faint }) })))),
        k.row({ alignSelf: 'stretch', gap: '10px' }, k.is('maybe', k.name('Attach', bx(k, 'Attach a file', { h: 36, px: 10, size: 13, fg: t.muted, lead: I.paperclip, isz: 14 }))), sp(k), k.is('button', k.name('Button', pri(k, 'Submit request'))))),
      k.row({ padding: '20px 40px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#0f172a' },
        k.col({ flexGrow: 1 }, k.text('Product news, monthly', 14, { color: '#ffffff', fontWeight: 600 }), k.text('No spam. Unsubscribe any time.', 12, { color: '#94a3b8' })),
        k.row({ gap: '0px' }, k.is('email', k.name('Newsletter', fld(k, { ph: 'Email address', w: '240px', bg: '#1e293b', border: '1px solid #334155', r: 0, style: { borderRadius: '8px 0 0 8px' } }))),
          k.is('button', k.name('Subscribe', bx(k, '→', { h: 40, px: 14, r: 0, bg: t.primary, fg: '#ffffff', size: 16, style: { borderRadius: '0 8px 8px 0' } }))))));
  });
}

// 11. Reviews: a customer review, the shop's earlier public reply shown in
// a box with "212 / 500" and Edit after it; another review with a real reply
// textarea, "0 / 500" and Post reply.
function reviews() {
  const T: Theme = { ...themes.warm, primary: '#b45309' };
  return frame('Reviews — a posted reply box with 212 / 500 and Edit, a real reply box', 760, 880, T, (k) => {
    const t = k.t;
    const stars = (n: number) => k.row({ gap: '2px' }, ...[1, 2, 3, 4, 5].map((i) => k.icon('star', 14, i <= n ? '#f59e0b' : '#d6d3d1')));
    const review = (ini: string, name: string, when: string, n: number, words: string, ...after: string[]) => card(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.avatar(ini, 36), k.col({}, k.text(name, 14, { fontWeight: 600 }), k.row({ gap: '8px' }, stars(n), k.text(when, 12, { color: t.muted })))),
      k.text(words, 14, { whiteSpace: 'normal' }), ...after);
    return page(k,
      k.text('Reviews', 22, { fontWeight: 700 }),
      review('LB', 'Lena Bauer', 'Posted 3 days ago', 5, 'The linen shirt fits perfectly and the colour is exactly as pictured. Shipping took four days.',
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Your public reply', 12, { color: t.muted, fontWeight: 600 }),
          k.row({ gap: '8px', alignSelf: 'stretch', alignItems: 'flex-start' },
            k.name('Posted reply', k.col({ flexGrow: 1, height: '96px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
              k.text('Thank you, Lena! We’re so glad it fits. We’re working on faster shipping to Germany.', 14, { whiteSpace: 'normal' }), sp(k), k.row({ alignSelf: 'stretch' }, k.text('Replied 2 days ago', 12, { color: t.muted }), sp(k), k.text('212 / 500', 12, { color: t.muted })))),
            k.is('button', k.name('Button', bx(k, 'Edit', { h: 36, px: 12, border: `1px solid ${t.line}`, bg: '#ffffff', lead: I.edit, isz: 13 })))))),
      review('MT', 'Marco Tessari', 'Posted 1 hour ago', 3, 'Nice fabric, but the sleeves are long. Is there a petite fit?',
        k.is('field', k.name('Reply', area(k, { h: 96, ph: 'Write a public reply…', foot: k.text('0 / 500', 12, { color: t.faint }) }))),
        k.row({ alignSelf: 'stretch', gap: '8px' }, sp(k), k.is('button', k.name('Button', bx(k, 'Post reply', { h: 36, px: 14, bg: t.primary, fg: '#ffffff', weight: 600 }))))));
  });
}

// 12. Email: an open message with the earlier one quoted in a box, then the
// reply box (To row, multi-line body) with Send and Discard.
function emailReply() {
  const T: Theme = { ...themes.light, primary: '#0b57d0', font: 'Arial, sans-serif' };
  return frame('Email — quoted earlier message, reply box, Send', 820, 860, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 32px', gap: '16px' },
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Re: Q3 invoice — duplicate charge', 20), k.tag('Inbox', '#444746', '#e8eaed', { radius: 4 }), sp(k), k.is('maybe', ib(k, I.download, { box: 32 })), k.is('maybe', ib(k, 'trash', { box: 32 }))),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.avatar('RO', 40), k.col({ flexGrow: 1 }, k.text('Rafael Ortiz', 14, { fontWeight: 700 }), k.text('to me', 12, { color: t.muted })), k.text('14 Oct 2026, 09:12', 12, { color: t.muted })),
      k.text('Hi Nina,\n\nThanks for the quick fix. Can you confirm the refund went to the same card?\n\nBest,\nRafael', 14, { whiteSpace: 'pre-wrap' }),
      k.name('Quoted', k.col({ padding: '8px 12px', gap: '4px', alignSelf: 'stretch', borderLeft: `3px solid ${t.line}` },
        k.text('On 13 Oct 2026, Nina Kowalski wrote:', 12, { color: t.muted }), k.text('We found the duplicate and reversed it. You’ll see it in 3–5 days.', 13, { color: t.muted, whiteSpace: 'normal' }))),
      k.col({ alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, boxShadow: '0 1px 3px rgba(0,0,0,.12)' },
        k.row({ height: '40px', paddingInline: '14px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.icon(I.corner, 14, t.muted), k.text('Rafael Ortiz', 14), k.text('rafael@lanternfreight.com', 13, { color: t.muted })),
        k.is('field', k.name('Body', k.col({ height: '160px', padding: '12px 14px', alignSelf: 'stretch' }, k.box({ width: '1px', height: '18px', backgroundColor: t.text })))),
        k.row({ height: '56px', paddingInline: '14px', gap: '6px', alignSelf: 'stretch' },
          k.is('button', k.name('Send', bx(k, 'Send', { h: 36, px: 22, r: 18, bg: t.primary, fg: '#ffffff', weight: 600 }))),
          k.is('maybe', ib(k, I.paperclip, { box: 32 })), k.is('maybe', ib(k, I.smile, { box: 32 })), sp(k), k.is('maybe', k.name('Discard', ib(k, 'trash', { box: 32 }))))));
  });
}

// 13. Domains: an added domain in a box with a "Pending" tag and Verify
// after it; DNS records (type, host, value) in boxes with Copy; a real "Add
// domain" field with Add.
function domains() {
  const T: Theme = { ...themes.light, primary: '#000000' };
  return frame('Domains — added domain with Verify, DNS values with Copy, Add domain', 900, 720, T, (k) => {
    const t = k.t;
    const copy = () => k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, r: 6, size: 14 })));
    const rec = (label: string, value: string, w?: string) => k.col({ gap: '6px', ...(w ? { width: w } : { flexGrow: 1, flexBasis: '0px' }) }, k.text(label, 12, { color: t.muted, fontWeight: 500 }), fld(k, { value, font: MONO, size: 13, bg: '#fafafa', post: [copy()] }));
    return page(k,
      k.text('Domains', 22, { fontWeight: 700 }),
      card(k,
        line(k, fld(k, { value: 'northwind.com', lead: 'globe', post: [k.tag('Pending', '#a16207', '#fef9c3')], ...grow }), k.is('button', k.name('Button', pri(k, 'Verify'))), k.is('maybe', ib(k, 'more', { box: 40, border: `1px solid ${t.line}` }))),
        k.text('Add this record at your DNS provider, then press Verify. Last checked 3 minutes ago.', 13, { color: t.muted }),
        k.row({ gap: '10px', alignSelf: 'stretch' }, rec('Type', 'TXT', '120px'), rec('Host', '@', '140px'), rec('Value', 'nw-verify=7f3k9q2Lx8')),
      ),
      card(k,
        k.text('Add a domain', 14, { fontWeight: 600 }),
        line(k, k.is('field', k.name('Input', fld(k, { ph: 'yourdomain.com', lead: 'globe', ...grow }))), k.is('button', k.name('Button', sec(k, 'Add'))))));
  });
}
