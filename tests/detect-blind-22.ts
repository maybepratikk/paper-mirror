// Blind set 22: buttons. Filter chips with verbs ("Open", "Closed") drawn
// like 32 px outlined buttons beside a real one; a rating pill and an
// "Open now" pill beside Reserve; tabs drawn as boxes with the selected one
// filled; links drawn as buttons beside text links and an announcement
// pill; status badges with verbs ("Approve pending", "Retry failed")
// beside real Approve and Retry; toasts, some with an action; disabled and
// loading buttons and a "Sent" state; product and pricing cards with
// "Most popular" and "Current plan"; pagination; steppers and stars; a
// kanban board with handles, avatar stacks and "+3"; a doc toolbar with
// small icon buttons, dropdown triggers, shortcut hints and a version
// badge. Written without reading the detector. Only real buttons, fields
// and honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  prFilters(), placeCard(), tabBoxes(), landingLinks(), approvals(), toasts(), states(), shopCards(), pricing(), pagination(), cartSteppers(), kanban(), docToolbar(), callBar(), payRequest(), canvas(),
];

const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' }, ...kids);
// An outlined 32 px box with words, the way chips, badges and small buttons are drawn alike.
const o32 = (k: K, w: string, o: object = {}) => bx(k, w, { h: 32, px: 12, size: 13, r: 8, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });

// 1. Pull requests: filter chips "Open 12", "Closed 40", "Draft" and a
// selected "Review requested", all 32 px outlined with radius 8, right
// beside a real New pull request; dropdown triggers; status pills in rows.
function prFilters() {
  const T: Theme = { ...themes.light, primary: '#1f883d', line: '#d0d7de' };
  return frame('Pull requests — Open / Closed filter chips drawn like buttons beside New pull request', 1000, 560, T, (k) => {
    const t = k.t;
    const pr = (title: string, meta: string, st: string) => k.row({ height: '60px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.icon(I.corner, 16, st === 'Open' ? '#1f883d' : '#8250df'),
      k.col({ flexGrow: 1 }, k.is('maybe', k.text(title, 15, { fontWeight: 600 })), k.text(meta, 12, { color: t.muted })),
      k.tag(st, st === 'Open' ? '#1a7f37' : '#8250df', st === 'Open' ? '#dafbe1' : '#fbefff', { h: 24 }));
    return page(k,
      k.row({ gap: '8px', alignSelf: 'stretch' },
        o32(k, 'Open 12', { lead: I.corner, isz: 14 }), o32(k, 'Closed 40', { lead: 'check', isz: 14 }), o32(k, 'Draft'),
        bx(k, 'Review requested', { h: 32, px: 12, size: 13, r: 8, bg: '#24292f', fg: '#ffffff' }),
        sp(k),
        k.is('maybe', k.name('Dropdown', o32(k, 'Labels', { trail: 'chevronDown', isz: 14 }))),
        k.is('maybe', k.name('Dropdown', o32(k, 'Sort: Newest', { trail: 'chevronDown', isz: 14 }))),
        k.is('button', k.name('Button', bx(k, 'New pull request', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '8px' },
        k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch', backgroundColor: '#f6f8fa', borderRadius: '8px 8px 0 0' }, k.text('12 open · 40 closed', 13, { color: t.muted })),
        pr('Add retry to webhook sender', '#482 opened 2 h ago by maya', 'Open'),
        pr('Fix rounding in invoice totals', '#479 opened yesterday by jo', 'Open'),
        pr('Drop the legacy CSV export', '#470 merged 3 days ago', 'Merged')));
  });
}

// 2. Place card: a solid amber "★ 4.6" pill and a green "Open now" pill
// (32 px) beside a real Reserve a table; Material assist chips
// (Directions, Call, Save, Share) and category chips.
function placeCard() {
  const T: Theme = { ...themes.material, primary: '#0b57d0', line: '#c4c7c5' };
  return frame('Place card — ★ 4.6 and Open now pills beside Reserve, assist and category chips', 480, 720, T, (k) => {
    const t = k.t;
    const chip = (w: string, lead?: string) => bx(k, w, { h: 32, px: 12, r: 8, size: 14, border: `1px solid ${t.line}`, lead, isz: 16, ic: t.primary, fg: t.text });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', gap: '14px' },
      k.box({ alignSelf: 'stretch', height: '200px', backgroundImage: 'linear-gradient(135deg,#fde68a,#f97316)', flexShrink: 0 }),
      k.col({ paddingInline: '20px', gap: '12px', alignSelf: 'stretch' },
        k.text('Taberna da Rua', 24),
        k.row({ gap: '8px' },
          bx(k, '★ 4.6', { h: 32, px: 10, r: 8, size: 14, bg: '#fbbc04', fg: '#202124', weight: 600 }),
          bx(k, 'Open now', { h: 32, px: 10, r: 8, size: 14, bg: '#e6f4ea', fg: '#137333', weight: 600 }),
          k.text('· Portuguese · €€', 14, { color: t.muted })),
        k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' },
          k.is('maybe', chip('Directions', I.pin)), k.is('maybe', chip('Call', I.phone)), k.is('maybe', chip('Save', 'heart')), k.is('maybe', chip('Share', 'send'))),
        k.is('button', k.name('Button', bx(k, 'Reserve a table', { h: 40, px: 24, r: 20, bg: t.primary, fg: '#ffffff', style: { alignSelf: 'flex-start' } }))),
        hr(k),
        k.text('Known for', 14, { fontWeight: 600 }),
        k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' }, chip('Seafood'), chip('Outdoor seating'), chip('Good for groups'), chip('Late night')),
        k.row({ gap: '6px' }, k.icon(I.clock, 14, t.muted), k.text('Closes 23:30', 13, { color: t.muted }))));
  });
}

// 3. Add data dialog with tabs drawn as boxes: "Upload file" (selected,
// filled), "Import from URL", "Connect database"; a dropzone with Browse
// files; Cancel and Import.
function tabBoxes() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Add data — tabs drawn as button boxes with the selected one filled, Cancel / Import', 720, 600, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', backgroundColor: '#e5e7eb' },
      k.col({ width: '600px', padding: '24px', gap: '18px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 10px 30px rgba(0,0,0,.15)' },
        k.row({ alignSelf: 'stretch' }, k.text('Add data', 18, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Close', ib(k, 'x', { box: 32 })))),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          bx(k, 'Upload file', { h: 40, px: 14, bg: t.primary, fg: '#ffffff', lead: 'upload', isz: 15, weight: 600 }),
          k.is('maybe', bx(k, 'Import from URL', { h: 40, px: 14, border: `1px solid ${t.line}`, lead: I.link, isz: 15 })),
          k.is('maybe', bx(k, 'Connect database', { h: 40, px: 14, border: `1px solid ${t.line}`, lead: I.database, isz: 15 }))),
        k.col({ height: '180px', alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', gap: '10px', borderRadius: '10px', border: `2px dashed ${t.line}`, backgroundColor: '#f9fafb' },
          k.icon('upload', 28, t.muted), k.text('Drop a CSV or Excel file here', 14, { color: t.muted }),
          k.is('button', k.name('Button', sec(k, 'Browse files', { h: 36 })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Up to 50 MB', 12, { color: t.muted }), sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Import'))))));
  });
}

// 4. Landing page: an announcement pill, nav links, Start free, Get
// started and View docs drawn as buttons, a "Learn more →" link, feature
// cards with tinted icon squares, and a Monthly / Yearly switch with a
// "Save 20%" badge.
function landingLinks() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Landing — buttons vs text links, an announcement pill, icon squares, Save 20% badge', 1100, 760, T, (k) => {
    const t = k.t;
    const feat = (ic: string, h: string, p: string) => k.col({ padding: '20px', gap: '10px', flexGrow: 1, flexBasis: '0px', borderRadius: '12px', border: `1px solid ${t.line}` },
      k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eef2ff', justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 20, '#4f46e5')),
      k.text(h, 16, { fontWeight: 600 }), para(k, p, 14));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '64px', paddingInline: '40px', gap: '28px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Relay', 18, { fontWeight: 800 }),
        ...['Product', 'Pricing', 'Docs', 'Blog'].map((w) => k.is('maybe', k.text(w, 14, { color: t.muted }))), sp(k),
        k.is('maybe', k.text('Sign in', 14, { fontWeight: 500 })),
        k.is('button', k.name('Button', bx(k, 'Start free', { h: 36, px: 14, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.col({ padding: '56px 40px 32px', gap: '20px', alignItems: 'center', alignSelf: 'stretch' },
        k.is('maybe', k.row({ height: '32px', paddingInline: '4px 12px', gap: '8px', borderRadius: '999px', border: `1px solid ${t.line}` }, k.tag('New', '#ffffff', '#4f46e5'), k.text('Agents can now open pull requests', 13), k.icon('arrowRight', 14, t.muted))),
        k.text('Ship support replies in seconds', 44, { fontWeight: 800 }),
        para(k, 'Relay drafts answers from your docs and past tickets. You review, it sends.', 18),
        k.row({ gap: '12px' },
          k.is('button', k.name('Button', pri(k, 'Get started', { h: 44, px: 20 }))),
          k.is('button', k.name('Link', sec(k, 'View docs', { h: 44, px: 20, trail: 'arrowRight', isz: 14 })))),
        k.row({ gap: '6px' }, k.text('No card needed.', 14, { color: t.muted }), k.is('maybe', k.text('Learn more →', 14, { fontWeight: 600 })))),
      k.row({ paddingInline: '40px', gap: '16px', alignSelf: 'stretch' },
        feat('send', 'Drafts in your voice', 'Trained on your help center and macros.'),
        feat(I.shield, 'Nothing sends unseen', 'Every reply waits for a person.'),
        feat(I.history, 'Learns from edits', 'Your changes make the next draft better.')),
      k.row({ padding: '24px 40px', gap: '12px', alignSelf: 'stretch' }, sp(k), k.segmented(['Monthly', 'Yearly'], 1), k.tag('Save 20%', '#166534', '#dcfce7', { h: 24 }), sp(k)));
  });
}

// 5. Approvals: status badges drawn as 32 px outlined boxes with verbs
// ("Approve pending", "Retry failed", "Review needed", "Update required"),
// beside real Approve, Retry and Review buttons of the same size.
function approvals() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Approvals — Approve pending / Retry failed badges beside real Approve / Retry buttons', 1100, 520, T, (k) => {
    const t = k.t;
    const badge = (w: string, dot: string) => k.row({ height: '32px', gap: '6px', paddingInline: '10px', borderRadius: '6px', border: `1px solid ${t.line}`, flexShrink: 0, width: '170px' }, k.dot(dot), k.text(w, 13));
    const r = (what: string, who: string, b: string, act: string) => k.row({ height: '60px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.col({ width: '340px' }, k.text(what, 14, { fontWeight: 500 }), k.text(who, 12, { color: t.muted })), b, sp(k), act);
    const btn = (w: string, solid = false) => k.is('button', k.name('Button', solid ? bx(k, w, { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }) : o32(k, w)));
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Approvals', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', sec(k, 'Approve all', { h: 36 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        r('Refund $212.50 to Rafael Ortiz', 'Requested by Jo · 10 min ago', badge('Approve pending', '#f59e0b'), k.row({ gap: '8px' }, btn('Reject'), btn('Approve', true))),
        r('Payout to Atelier Lyon', 'Bank rejected the transfer', badge('Retry failed', '#ef4444'), k.row({ gap: '8px' }, btn('Retry'))),
        r('New vendor: Lantern Freight', 'Submitted by Ana', badge('Review needed', '#3b82f6'), k.row({ gap: '8px' }, btn('Review'))),
        r('Tax form W-9 for Northwind', 'Expired Dec 1', badge('Update required', '#a855f7'), '')));
  });
}

// 6. Inbox with toasts: "Message archived" with Undo, "Changes saved"
// with a check (no action), "Upload failed" with an outlined Retry, and a
// top banner with Restart. The toasts themselves are dark pills.
function toasts() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Inbox with toasts — dark pills with and without an action, a banner with Restart', 1000, 680, T, (k) => {
    const t = k.t;
    const toast = (ic: string, color: string, w: string, act: string) => k.row({ height: '48px', paddingInline: '16px', gap: '12px', borderRadius: '10px', backgroundColor: '#111827', boxShadow: '0 8px 20px rgba(0,0,0,.2)', width: '340px' },
      k.icon(ic, 16, color), k.text(w, 14, { color: '#ffffff' }), sp(k), act);
    const mail = (from: string, subj: string) => k.row({ height: '52px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.checkbox(''), k.text(from, 14, { width: '160px', fontWeight: 600 }), k.text(subj, 14, { color: t.muted }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '44px', paddingInline: '20px', gap: '12px', alignSelf: 'stretch', backgroundColor: '#eff6ff', borderBottom: '1px solid #bfdbfe' },
        k.icon('info', 16, '#1d4ed8'), k.text('A new version is available.', 14, { color: '#1e3a8a' }), sp(k),
        k.is('button', k.name('Button', bx(k, 'Restart', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }))),
        k.is('maybe', k.name('Dismiss', ib(k, 'x', { box: 28, size: 14, color: '#1e3a8a' })))),
      page(k,
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Inbox', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', sec(k, 'Archive', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Compose', { h: 36 })))),
        k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' }, mail('Jo Park', 'Trucks for Thursday'), mail('Atelier Lyon', 'Samples for spring'), mail('Stripe', 'Your payout is on the way'))),
      k.col({ ...abs(620, 450), gap: '10px' },
        toast('check', '#4ade80', 'Changes saved', ''),
        toast('info', '#93c5fd', 'Message archived', k.is('maybe', k.name('Undo', k.text('Undo', 14, { color: '#93c5fd', fontWeight: 600 })))),
        toast('x', '#f87171', 'Upload failed', k.is('button', k.name('Button', bx(k, 'Retry', { h: 32, px: 12, size: 13, border: '1px solid #4b5563', fg: '#ffffff' }))))));
  });
}

// 7. States: a profile form whose Save is disabled (grey) beside an
// enabled Cancel; an export card with a loading "Preparing…" button; an
// invite card whose button became "Sent ✓"; a real Delete.
function states() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('States — disabled Save, loading Preparing…, a Sent ✓ state, a real Delete', 900, 760, T, (k) => {
    const t = k.t;
    const card = (...kids: string[]) => k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` }, ...kids);
    return page(k,
      k.text('Account', 24, { fontWeight: 700 }),
      card(k.text('Profile', 16, { fontWeight: 600 }),
        lab(k, 'Name', k.is('field', k.name('Input', fld(k, { value: 'Maya Chen' })))),
        lab(k, 'Job title', k.is('field', k.name('Input', fld(k, { ph: 'e.g. Ops manager' })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))),
          k.name('Button/Disabled', bx(k, 'Save', { h: 40, px: 16, bg: '#e5e7eb', fg: '#9ca3af', weight: 600 })))),
      card(k.row({ gap: '12px', alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Export your data', 15, { fontWeight: 600 }), k.text('A zip of every project, emailed to you.', 13, { color: t.muted })),
        k.is('maybe', k.name('Button/Loading', bx(k, 'Preparing…', { h: 40, px: 16, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'spinner', isz: 16, style: { opacity: 0.7 } }))))),
      card(k.row({ gap: '12px', alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Invite your accountant', 15, { fontWeight: 600 }), k.text('sam@ledgerco.com', 13, { color: t.muted })),
        bx(k, 'Sent', { h: 40, px: 16, bg: '#dcfce7', fg: '#166534', weight: 600, lead: 'check', isz: 16 }))),
      card(k.row({ gap: '12px', alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Delete account', 15, { fontWeight: 600 }), k.text('This can’t be undone.', 13, { color: t.muted })),
        k.is('button', k.name('Button', bx(k, 'Delete account', { h: 40, px: 16, bg: '#dc2626', fg: '#ffffff', weight: 600 }))))));
  });
}

// 8. Shop grid: whole cards look clickable; each has Add to cart, a solid
// "Sale" or "New" badge, a heart button, colour swatches and size boxes.
function shopCards() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Shop — cards with Add to cart, solid Sale / New badges, size boxes, hearts', 1000, 640, T, (k) => {
    const t = k.t;
    const sw = (c: string) => k.box({ width: '18px', height: '18px', borderRadius: '999px', backgroundColor: c, border: '1px solid #d1d5db', flexShrink: 0 });
    const sizes = (on: number) => k.row({ gap: '6px' }, ...['S', 'M', 'L', 'XL'].map((s, i) => k.is('maybe', k.row({ width: '36px', height: '32px', justifyContent: 'center', borderRadius: '6px', border: `1px solid ${i === on ? t.text : t.line}`, backgroundColor: i === on ? t.text : '#ffffff' }, k.text(s, 13, { color: i === on ? '#ffffff' : t.text })))));
    const prod = (img: string, badge: string, name: string, price: string, was: string) => k.is('maybe', k.col({ gap: '10px', flexGrow: 1, flexBasis: '0px', padding: '12px', borderRadius: '14px', border: `1px solid ${t.line}`, boxShadow: '0 1px 3px rgba(0,0,0,.06)' },
      k.col({ height: '220px', alignSelf: 'stretch', borderRadius: '10px', backgroundImage: img, padding: '10px', position: 'relative' },
        k.row({ alignSelf: 'stretch' }, badge === 'Sale' ? bx(k, 'Sale', { h: 32, px: 12, r: 8, size: 13, bg: '#dc2626', fg: '#ffffff', weight: 700 }) : bx(k, 'New', { h: 32, px: 12, r: 8, size: 13, bg: t.primary, fg: '#ffffff', weight: 700 }), sp(k),
          k.is('maybe', k.name('Wishlist', ib(k, 'heart', { box: 36, r: 18, bg: '#ffffff', color: t.text }))))),
      k.text(name, 15, { fontWeight: 600 }),
      k.row({ gap: '8px' }, k.text(price, 15, { fontWeight: 700 }), was ? k.text(was, 13, { color: t.faint, textDecoration: 'line-through' }) : ''),
      k.row({ gap: '6px' }, sw('#e7d8c9'), sw('#1f2937'), sw('#ffffff')),
      sizes(1),
      k.is('button', k.name('Button', bx(k, 'Add to cart', { h: 40, border: `1px solid ${t.text}`, style: { alignSelf: 'stretch' } })))));
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Shirts', 24, { fontWeight: 700 }), sp(k), k.text('24 products', 13, { color: t.muted })),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        prod('linear-gradient(135deg,#f5f0e6,#e7d8c9)', 'Sale', 'Linen shirt', '$54.00', '$68.00'),
        prod('linear-gradient(135deg,#e0e7ff,#c7d2fe)', 'New', 'Oxford shirt', '$72.00', ''),
        prod('linear-gradient(135deg,#dcfce7,#bbf7d0)', 'Sale', 'Camp collar shirt', '$48.00', '$60.00')));
  });
}

// 9. Pricing: three plans. The free plan's button slot holds an outlined
// "Current plan" box; the middle card wears a solid "Most popular" pill
// 32 px tall; real Start trial and Contact sales.
function pricing() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Pricing — Current plan in a button slot, a solid Most popular pill, real Start trial', 1100, 700, T, (k) => {
    const t = k.t;
    const plan = (name: string, price: string, feats: string[], cta: string, hot = false) => k.col({ padding: '24px', gap: '14px', flexGrow: 1, flexBasis: '0px', borderRadius: '16px', border: hot ? `2px solid ${t.primary}` : `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.row({ alignSelf: 'stretch', gap: '8px' }, k.text(name, 18, { fontWeight: 700 }), sp(k), hot ? bx(k, 'Most popular', { h: 32, px: 12, r: 16, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }) : ''),
      k.row({ gap: '4px', alignItems: 'flex-end' }, k.text(price, 36, { fontWeight: 800 }), k.text('/ month', 14, { color: t.muted, paddingBottom: '8px' })),
      ...feats.map((f) => k.row({ gap: '8px' }, k.icon('check', 16, t.primary), k.text(f, 14))),
      sp(k), cta);
    return page(k,
      k.col({ gap: '6px', alignItems: 'center', alignSelf: 'stretch' }, k.text('Plans', 30, { fontWeight: 800 }), k.text('You’re on Free. Upgrade anytime.', 15, { color: t.muted })),
      k.row({ gap: '20px', alignSelf: 'stretch', flexGrow: 1 },
        plan('Free', '$0', ['1 project', 'Community support'], bx(k, 'Current plan', { h: 44, border: `1px solid ${t.line}`, fg: t.muted, style: { alignSelf: 'stretch' } })),
        plan('Pro', '$20', ['Unlimited projects', 'Email support', 'Custom domains'], k.is('button', k.name('Button', bx(k, 'Start trial', { h: 44, bg: t.primary, fg: '#ffffff', weight: 600, style: { alignSelf: 'stretch' } }))), true),
        plan('Business', '$60', ['SSO and audit log', 'Priority support', 'Uptime SLA'], k.is('button', k.name('Button', bx(k, 'Contact sales', { h: 44, border: `1px solid ${t.line}`, style: { alignSelf: 'stretch' } }))))));
  });
}

// 10. Invoices table with pagination: Previous greyed out on page 1, the
// current page "1" filled, other numbers and Next; a "Rows per page 20 ▾";
// "Paid" pills; an Export button.
function pagination() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Invoices — pagination with a filled current page and a greyed Previous, Export', 1000, 560, T, (k) => {
    const t = k.t;
    const pg = (w: string, cur = false) => cur ? bx(k, w, { h: 32, px: 0, w: '32px', size: 13, r: 6, bg: t.primary, fg: '#ffffff', weight: 600 }) : k.is('maybe', bx(k, w, { h: 32, px: 0, w: '32px', size: 13, r: 6, border: `1px solid ${t.line}` }));
    const inv = (n: string, d: string, a: string) => k.row({ height: '48px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.text(n, 14, { width: '160px', fontFamily: MONO }), k.text(d, 14, { width: '160px', color: t.muted }), k.text(a, 14, { width: '120px' }), k.tag('Paid', '#166534', '#dcfce7'));
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Invoices', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', sec(k, 'Export', { h: 36, lead: I.download, isz: 14 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        inv('INV-2041', 'Dec 1, 2026', '$20.00'), inv('INV-1987', 'Nov 1, 2026', '$20.00'), inv('INV-1932', 'Oct 1, 2026', '$20.00'), inv('INV-1880', 'Sep 1, 2026', '$20.00')),
      k.row({ gap: '6px', alignSelf: 'stretch' },
        k.text('Rows per page', 13, { color: t.muted }), k.is('maybe', o32(k, '20', { trail: 'chevronDown', isz: 13 })), sp(k),
        k.text('1–4 of 48', 13, { color: t.muted, paddingRight: '12px' }),
        bx(k, 'Previous', { h: 32, px: 12, size: 13, r: 6, border: `1px solid ${t.line}`, fg: '#c0c4cc', style: { opacity: 0.6 } }),
        pg('1', true), pg('2'), pg('3'), k.text('…', 13, { color: t.muted }), pg('12'),
        k.is('button', k.name('Button', o32(k, 'Next', { r: 6, trail: 'chevronRight', isz: 13 })))));
  });
}

// 11. Cart: quantity steppers (− 2 +), read-only rating stars, a green
// "4.8 ★" pill, stars to rate, Remove links, a promo field with Apply and
// a Checkout.
function cartSteppers() {
  const T: Theme = { ...themes.light, primary: '#ea580c' };
  return frame('Cart — − / + steppers, rating stars and a 4.8 ★ pill, rate-this stars, Checkout', 900, 700, T, (k) => {
    const t = k.t;
    const STAR = '<path d="M12 2 15 9l7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9z" fill="currentColor" />';
    const stars = (n: number, size = 14) => k.row({ gap: '2px' }, ...[0, 1, 2, 3, 4].map((i) => k.icon(STAR, size, i < n ? '#f59e0b' : '#d1d5db', { color: i < n ? '#f59e0b' : '#d1d5db' })));
    const stepper = (q: string) => k.row({ height: '32px', borderRadius: '8px', border: `1px solid ${t.line}`, flexShrink: 0 },
      k.is('maybe', k.name('Decrease', ib(k, I.minus, { box: 32, size: 14, color: t.text }))),
      k.row({ width: '36px', height: '32px', justifyContent: 'center', borderLeft: `1px solid ${t.line}`, borderRight: `1px solid ${t.line}` }, k.text(q, 14, { fontWeight: 600 })),
      k.is('maybe', k.name('Increase', ib(k, 'plus', { box: 32, size: 14, color: t.text }))));
    const item = (name: string, sub: string, price: string, q: string, rate: string) => k.row({ gap: '16px', alignSelf: 'stretch', paddingBlock: '16px', borderTop: `1px solid ${t.line}` },
      k.box({ width: '72px', height: '72px', borderRadius: '10px', backgroundColor: '#f3f4f6', flexShrink: 0 }),
      k.col({ gap: '6px', flexGrow: 1 }, k.text(name, 15, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted }),
        k.row({ gap: '8px' }, stars(4), k.text('(128)', 12, { color: t.muted }), bx(k, rate, { h: 32, px: 8, r: 6, size: 13, bg: '#16a34a', fg: '#ffffff', weight: 600 }))),
      stepper(q), k.text(price, 15, { fontWeight: 600, width: '80px' }),
      k.is('maybe', k.text('Remove', 13, { color: t.muted, textDecoration: 'underline' })));
    return page(k,
      k.text('Cart', 24, { fontWeight: 700 }),
      item('Linen shirt', 'Sand · M', '$136.00', '2', '4.8 ★'),
      item('Canvas tote', 'Natural', '$24.00', '1', '4.5 ★'),
      k.row({ gap: '10px', alignSelf: 'stretch', paddingBlock: '12px', borderTop: `1px solid ${t.line}` }, k.text('Rate your last order', 14, { color: t.muted }), k.is('maybe', k.name('Rating', stars(0, 22)))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Promo code', w: '240px' }))), k.is('button', k.name('Button', sec(k, 'Apply'))), sp(k),
        k.text('Total $160.00', 16, { fontWeight: 700 }), k.is('button', k.name('Button', pri(k, 'Checkout', { h: 44, px: 24 })))));
  });
}

// 12. Kanban: a header avatar stack ending in an outlined "+5" circle,
// Filter, Share and New task; columns with "+" in the header; cards with
// a drag handle, tag pills, an outlined due-date pill and an avatar stack.
function kanban() {
  const T: Theme = { ...themes.light, bg: '#f8fafc', primary: '#2563eb' };
  return frame('Kanban — avatar stacks with +5, drag handles, tag and due pills, real Filter / Share / New task', 1100, 640, T, (k) => {
    const t = k.t;
    const GRIP = '<circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" />';
    const stack = (list: string[], more: string, size: number) => k.row({},
      ...list.map((i, n) => k.box({ marginLeft: n ? `-${size / 4}px` : '0px', borderRadius: '999px', border: '2px solid #ffffff', flexShrink: 0 }, av(k, i, ['#fde68a', '#bfdbfe', '#fecdd3'][n % 3], '#1f2937', size))),
      more ? k.row({ marginLeft: `-${size / 4}px`, width: `${size + 4}px`, height: `${size + 4}px`, justifyContent: 'center', borderRadius: '999px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', flexShrink: 0 }, k.text(more, 12, { color: t.muted, fontWeight: 600 })) : '');
    const card = (title: string, tags: [string, string, string][], due: string, people: string[]) => k.is('maybe', k.col({ padding: '12px', gap: '10px', alignSelf: 'stretch', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 1px 2px rgba(0,0,0,.05)' },
      k.row({ gap: '6px', alignSelf: 'stretch', alignItems: 'flex-start' }, k.icon(GRIP, 16, t.faint), k.text(title, 14, { fontWeight: 500, whiteSpace: 'normal' })),
      k.row({ gap: '6px' }, ...tags.map(([w, fg, bg]) => k.tag(w, fg, bg))),
      k.row({ alignSelf: 'stretch' }, k.row({ height: '26px', gap: '4px', paddingInline: '8px', borderRadius: '6px', border: `1px solid ${t.line}` }, k.icon('calendar', 12, t.muted), k.text(due, 12, { color: t.muted })), sp(k), stack(people, '', 24))));
    const column = (name: string, n: string, ...cards: string[]) => k.col({ width: '300px', padding: '12px', gap: '10px', borderRadius: '12px', backgroundColor: '#f1f5f9', flexShrink: 0, alignSelf: 'flex-start' },
      k.row({ alignSelf: 'stretch', gap: '8px' }, k.text(name, 14, { fontWeight: 600 }), k.text(n, 13, { color: t.muted }), sp(k), k.is('maybe', k.name('Add card', ib(k, 'plus', { box: 28, size: 14 })))), ...cards);
    return page(k,
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('Spring launch', 22, { fontWeight: 700 }), k.segmented(['Board', 'List', 'Timeline'], 0), sp(k),
        stack(['MC', 'JP', 'AL'], '+5', 32),
        k.is('button', k.name('Button', bx(k, 'Filter', { h: 36, px: 12, border: `1px solid ${t.line}`, bg: '#ffffff', lead: 'filter', isz: 14 }))),
        k.is('button', k.name('Button', bx(k, 'Share', { h: 36, px: 12, border: `1px solid ${t.line}`, bg: '#ffffff' }))),
        k.is('button', k.name('Button', pri(k, 'New task', { h: 36, lead: 'plus', isz: 14 })))),
      k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' },
        column('To do', '3', card('Write lookbook copy', [['Copy', '#9a3412', '#ffedd5']], 'Dec 12', ['MC']), card('Book studio for shoot', [['Ops', '#1e40af', '#dbeafe']], 'Dec 14', ['JP', 'AL'])),
        column('In progress', '2', card('Retouch hero images', [['Design', '#6b21a8', '#f3e8ff'], ['Urgent', '#991b1b', '#fee2e2']], 'Dec 10', ['AL', 'MC', 'JP'])),
        column('Done', '4', card('Pick spring palette', [['Design', '#6b21a8', '#f3e8ff']], 'Dec 2', ['MC']))));
  });
}

// 13. Doc editor: 28 px toolbar icon buttons, a "Paragraph ▾" trigger, a
// "⌘ K" shortcut hint box, a "v2.4.1" version badge, a word-count box,
// a solid "Pro" badge by the name, a file list with tinted icon squares
// and Download buttons; Preview and Publish.
function docToolbar() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Doc editor — 28 px toolbar icons, ⌘ K hint, v2.4.1 and Pro badges, tinted file icons, Publish', 1000, 700, T, (k) => {
    const t = k.t;
    const tb = (ic: string) => k.is('maybe', k.name('Tool', ib(k, ic, { box: 28, size: 15, color: t.text, r: 6 })));
    const file = (name: string, size: string, hue: string, tint: string) => k.row({ gap: '12px', alignSelf: 'stretch', paddingBlock: '10px', borderTop: `1px solid ${t.line}` },
      k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: tint, justifyContent: 'center', flexShrink: 0 }, k.icon(I.file, 18, hue)),
      k.col({ flexGrow: 1 }, k.text(name, 14, { fontWeight: 500 }), k.text(size, 12, { color: t.muted })),
      k.is('button', k.name('Download', ib(k, I.download, { box: 36, border: `1px solid ${t.line}`, color: t.text }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '20px', gap: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Launch notes', 15, { fontWeight: 600 }), bx(k, 'v2.4.1', { h: 24, px: 8, r: 12, size: 12, border: `1px solid ${t.line}`, fg: t.muted, font: MONO }), sp(k),
        k.is('search', k.name('Search', k.row({ gap: '6px', height: '32px', paddingInline: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, width: '220px' }, k.icon('search', 14, t.muted), k.text('Search docs', 13, { color: t.faint }), sp(k), bx(k, '⌘ K', { h: 22, px: 6, r: 4, size: 11, border: `1px solid ${t.line}`, fg: t.muted })))),
        k.row({ gap: '6px' }, av(k, 'MC', '#fde68a', '#92400e', 28), k.text('Maya', 13), bx(k, 'Pro', { h: 20, px: 6, r: 4, size: 11, bg: '#0f172a', fg: '#ffffff', weight: 700 })),
        k.is('button', k.name('Button', sec(k, 'Preview', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Publish', { h: 36 })))),
      k.row({ height: '44px', paddingInline: '20px', gap: '4px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Dropdown', bx(k, 'Paragraph', { h: 28, px: 8, size: 13, r: 6, trail: 'chevronDown', isz: 13 }))), k.box({ width: '1px', height: '20px', backgroundColor: t.line, marginInline: '6px' }),
        tb(I.bold), tb(I.italic), tb(I.underline), tb(I.link), k.box({ width: '1px', height: '20px', backgroundColor: t.line, marginInline: '6px' }), tb(I.alignL), tb(I.alignC), tb(I.alignR), tb(I.image), sp(k),
        bx(k, '1,204 words', { h: 28, px: 10, r: 6, size: 12, bg: '#f1f5f9', fg: t.muted })),
      k.col({ padding: '28px 80px', gap: '14px', alignSelf: 'stretch' },
        k.text('What’s new in 2.4', 28, { fontWeight: 700 }),
        para(k, 'Agents can now open pull requests on their own, and every reply waits for review before it sends.', 16, { color: t.text }),
        k.text('Attachments', 14, { fontWeight: 600, paddingTop: '10px' }),
        file('release-notes-2.4.pdf', '412 KB', '#dc2626', '#fee2e2'),
        file('migration-guide.md', '18 KB', '#2563eb', '#dbeafe')));
  });
}

// 14. Call controls: real round icon buttons and Pause / Stop; a dark
// tooltip "Mute microphone" above the mic; a solid red "REC 02:14" pill;
// a dark "Link copied" pill beside a real Copy link; a faded Continue.
function callBar() {
  const T: Theme = { ...themes.dark, bg: '#111214', field: '#1c1d21', line: '#2e3036', text: '#f4f4f5', muted: '#a1a1aa', faint: '#71717a', primary: '#3b82f6' };
  return frame('Call bar — dark tooltip with a verb, a REC pill, a Link copied pill, a faded Continue', 1000, 640, T, (k) => {
    const t = k.t;
    const round = (ic: string, bg: string, name: string) => k.is('button', k.name(name, ib(k, ic, { box: 48, r: 24, bg, color: '#ffffff', size: 20 })));
    const tile = (n: string, bg: string) => k.col({ flexGrow: 1, flexBasis: '0px', height: '300px', borderRadius: '14px', backgroundColor: bg, justifyContent: 'flex-end', padding: '12px' }, k.text(n, 13, { color: '#ffffff' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px 28px', gap: '16px', position: 'relative' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Weekly ops sync', 17, { fontWeight: 600 }),
        k.row({ height: '32px', gap: '6px', paddingInline: '12px', borderRadius: '8px', backgroundColor: '#dc2626', flexShrink: 0 }, k.dot('#ffffff'), k.text('REC 02:14', 13, { color: '#ffffff', fontWeight: 700, fontFamily: MONO })),
        sp(k),
        k.row({ height: '32px', paddingInline: '12px', borderRadius: '8px', backgroundColor: '#3f3f46', flexShrink: 0 }, k.text('Link copied', 13, { color: '#ffffff' })),
        k.is('button', k.name('Button', bx(k, 'Copy link', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, lead: I.link, isz: 13 })))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, tile('Maya Chen', '#27272a'), tile('Jo Park', '#1e293b'), tile('Ana Lucía', '#292524')),
      k.row({ gap: '12px', alignSelf: 'stretch', justifyContent: 'center', paddingTop: '40px' },
        round(I.mic, '#3f3f46', 'Mic'), round(I.image, '#3f3f46', 'Camera'), round('upload', '#3f3f46', 'Share screen'),
        k.is('button', k.name('Button', bx(k, 'Pause', { h: 48, px: 18, r: 24, bg: '#3f3f46', fg: '#ffffff', lead: I.pause, isz: 16 }))),
        k.is('button', k.name('Button', bx(k, 'Stop recording', { h: 48, px: 18, r: 24, bg: '#dc2626', fg: '#ffffff', lead: I.stop, isz: 16, weight: 600 })))),
      k.row({ ...abs(236, 380), height: '32px', paddingInline: '12px', borderRadius: '6px', backgroundColor: '#fafafa', boxShadow: '0 4px 12px rgba(0,0,0,.4)' }, k.text('Mute microphone', 13, { color: '#18181b', fontWeight: 500 })),
      sp(k), k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Ana is asking to present.', 13, { color: t.muted }), sp(k),
        k.name('Button/Disabled', bx(k, 'Continue', { h: 36, px: 16, bg: t.primary, fg: '#ffffff', weight: 600, style: { opacity: 0.4 } }))));
  });
}

// 15. Pay or request: a segmented control whose selected "Pay" is filled
// with the same colour as the real Pay button; a "Verified" solid badge;
// a balance card; recent people as round avatars; To, Amount and Note.
function payRequest() {
  const T: Theme = { ...themes.light, primary: '#008cff' };
  return frame('Pay or request — selected segment filled like the real Pay button, Verified badge', 390, 844, T, (k) => {
    const t = k.t;
    const person = (i: string, n: string, bg: string) => k.is('maybe', k.col({ gap: '6px', alignItems: 'center', width: '64px' }, av(k, i, bg, '#1f2937', 48), k.text(n, 12)));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '16px' },
      k.row({ alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 36, color: t.text }))), sp(k), k.text('Send', 17, { fontWeight: 700 }), sp(k), k.box({ width: '36px' })),
      k.row({ padding: '4px', gap: '4px', alignSelf: 'stretch', borderRadius: '12px', backgroundColor: '#f1f5f9' },
        bx(k, 'Pay', { h: 40, r: 9, bg: t.primary, fg: '#ffffff', weight: 600, style: { flexGrow: 1 } }),
        k.is('maybe', bx(k, 'Request', { h: 40, r: 9, fg: t.muted, weight: 600, style: { flexGrow: 1 } }))),
      k.row({ gap: '12px', padding: '14px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
        k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#e0f2fe', justifyContent: 'center', flexShrink: 0 }, k.icon(I.database, 18, '#0369a1')),
        k.col({ flexGrow: 1 }, k.text('Balance', 12, { color: t.muted }), k.text('$1,204.33', 16, { fontWeight: 700 })),
        bx(k, 'Verified', { h: 32, px: 10, r: 8, size: 12, bg: '#16a34a', fg: '#ffffff', weight: 600, lead: 'check', isz: 12 })),
      k.text('Recent', 13, { color: t.muted, fontWeight: 600 }),
      k.row({ gap: '10px' }, person('JP', 'Jo', '#fde68a'), person('AL', 'Ana', '#bfdbfe'), person('RO', 'Rafael', '#fecdd3'), person('SK', 'Sam', '#bbf7d0')),
      lab(k, 'To', k.is('search', k.name('Input', fld(k, { ph: 'Name, @username, phone or email', lead: 'search' })))),
      lab(k, 'Amount', k.is('field', k.name('Input', fld(k, { value: '25.00', size: 20, h: 52, pre: [k.text('$', 20, { color: t.muted })] })))),
      lab(k, 'Note', k.is('field', k.name('Input', fld(k, { ph: 'What’s it for?' })))),
      sp(k),
      k.is('button', k.name('Button', bx(k, 'Pay $25.00', { h: 52, r: 26, bg: t.primary, fg: '#ffffff', weight: 700, size: 16, style: { alignSelf: 'stretch' } }))));
  });
}

// 16. Design canvas: a left tool rail of 36 px icon buttons with a dark
// "Rectangle  R" tooltip, a dark "Duplicate" tooltip by a layer action, a
// context menu (Copy / Paste / Delete rows), a blue selection size pill,
// a "100%" zoom trigger, real Present and Share.
function canvas() {
  const T: Theme = { ...themes.light, bg: '#f5f5f5', primary: '#0d99ff' };
  return frame('Canvas — Rectangle and Duplicate tooltips, a context menu, a selection size pill, Share', 1100, 700, T, (k) => {
    const t = k.t;
    const tool = (ic: string, on = false) => k.is('maybe', k.name('Tool', ib(k, ic, { box: 36, r: 8, bg: on ? t.primary : 'transparent', color: on ? '#ffffff' : '#333333', size: 18 })));
    const tip = (w: string, key: string, l: number, top: number) => k.row({ ...abs(l, top), height: '30px', gap: '10px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#1e1e1e', boxShadow: '0 4px 10px rgba(0,0,0,.25)' }, k.text(w, 12, { color: '#ffffff' }), key ? k.text(key, 12, { color: '#9ca3af' }) : '');
    const item = (w: string, key: string, danger = false) => k.is('maybe', k.row({ height: '32px', paddingInline: '10px', gap: '24px', alignSelf: 'stretch', borderRadius: '6px' }, k.text(w, 13, { color: danger ? '#dc2626' : '#1e1e1e' }), sp(k), k.text(key, 12, { color: '#9ca3af' })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '48px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#ffffff', borderBottom: '1px solid #e5e5e5' },
        k.text('Spring site', 13, { fontWeight: 600 }), sp(k),
        k.is('maybe', k.name('Zoom', bx(k, '100%', { h: 32, px: 8, size: 12, r: 6, trail: 'chevronDown', isz: 12 }))),
        k.is('button', k.name('Button', bx(k, 'Present', { h: 32, px: 12, size: 13, r: 6, border: '1px solid #e5e5e5', lead: 'play', isz: 12 }))),
        k.is('button', k.name('Button', bx(k, 'Share', { h: 32, px: 14, size: 13, r: 6, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.col({ width: '56px', padding: '10px', gap: '6px', backgroundColor: '#ffffff', borderRight: '1px solid #e5e5e5', alignItems: 'center' },
          tool('arrowRight'), tool(I.grid, true), tool(I.layers), tool(I.edit), tool(I.image), tool(I.quote)),
        k.col({ flexGrow: 1, padding: '60px', position: 'relative' },
          k.col({ width: '520px', height: '340px', backgroundColor: '#ffffff', border: `2px solid ${t.primary}`, position: 'relative' },
            k.box({ height: '60px', alignSelf: 'stretch', backgroundColor: '#f1f5f9' })),
          k.row({ ...abs(250, 408), height: '22px', paddingInline: '6px', borderRadius: '4px', backgroundColor: t.primary }, k.text('520 × 340', 11, { color: '#ffffff', fontWeight: 600 })))),
      tip('Rectangle', 'R', 62, 100),
      k.row({ ...abs(940, 70), gap: '4px' }, k.is('maybe', k.name('Layer action', ib(k, 'copy', { box: 28, size: 14, color: '#333333' }))), k.is('maybe', ib(k, 'trash', { box: 28, size: 14, color: '#333333' }))),
      tip('Duplicate', '⌘ D', 900, 104),
      k.col({ ...abs(640, 260, 200), padding: '6px', gap: '2px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 8px 24px rgba(0,0,0,.18)', border: '1px solid #e5e5e5' },
        item('Copy', '⌘ C'), item('Paste here', '⌘ V'), item('Bring to front', ']'), k.box({ height: '1px', backgroundColor: '#eeeeee', alignSelf: 'stretch' }), item('Delete', '⌫', true)));
  });
}
