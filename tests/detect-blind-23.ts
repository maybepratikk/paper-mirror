// Blind set 23: tooltips, popovers and overlays. Tooltips below, left,
// right and above their target, taller than 36 px, on two lines, with a
// shortcut in key boxes, aligned to an edge instead of centred, over a
// text link, and a white raised one beside a field; a hover card over a
// mention with its own Message and Follow; a share popover whose link box
// sits above a Done; a select menu open over a form; a command palette
// with key hints; a coach mark with "1 of 4"; toasts, one a dark pill with
// no action; a discard dialog listing changed values; a typed delete
// confirmation beside a bordered project card; a date picker open over a
// booking form; an autocomplete under a search box; an add-link popover
// beside the selected words; a validation bubble under a password.
// Written without reading the detector. Only real fields, buttons, eyes and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  editorTips(), hoverCard(), sharePopover(), menuOverForm(), palette(), coachMark(), toasts(), discardDialog(), typedDelete(), datePicker(), autocomplete(), linkPopover(), helpBubbles(), verbTips(),
];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
// A key box, as in "⌘ K".
const kbd = (k: K, w: string, dark = false) => bx(k, w, { h: 20, px: 5, r: 4, size: 11, border: `1px solid ${dark ? '#4b5563' : k.t.line}`, fg: dark ? '#d1d5db' : k.t.muted, bg: dark ? '#374151' : '#ffffff', weight: 500 });
// A dark tooltip, drawn where it is.
const tip = (k: K, at: object, ...kids: string[]) => k.row({ position: 'absolute', gap: '8px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827', boxShadow: '0 4px 12px rgba(0,0,0,.2)', ...at }, ...kids);
const white = (k: K, w: string, size = 12) => k.text(w, size, { color: '#ffffff', fontWeight: 500 });
const scrim = (k: K) => k.box({ ...abs(0, 0), right: '0px', bottom: '0px', backgroundColor: 'rgba(15,23,42,.45)' });

// 1. Doc editor: toolbar icon buttons with a "Bold ⌘ B" tooltip below
// (key boxes inside), a two-line 52 px tooltip below the quote tool, a
// tooltip that ends at the right edge of the info button instead of
// centred on it, a tooltip
// right of an outline-rail icon, a white raised tooltip left of a
// right-rail icon, and a 40 px tooltip above a "What's this?" link.
function editorTips() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Doc editor — tooltips below, right, left, above a link, two-line, edge-aligned, with key boxes', 1100, 640, T, (k) => {
    const t = k.t;
    const tool = (ic: string, on = false) => k.is('maybe', k.name('Tool', ib(k, ic, { box: 32, r: 6, size: 16, color: t.text, bg: on ? '#e5e7eb' : undefined })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '56px', paddingInline: '20px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Hiring plan 2027', 15, { fontWeight: 600 }), k.text('Saved', 12, { color: t.muted }), sp(k),
        k.is('button', k.name('Button', sec(k, 'Share', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Publish', { h: 36 })))),
      k.row({ height: '48px', paddingInline: '20px', gap: '4px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        tool(I.bold, true), tool(I.italic), tool(I.underline), tool(I.link), k.box({ width: '1px', height: '20px', backgroundColor: t.line, marginInline: '6px' }),
        tool(I.alignL), tool(I.alignC), tool(I.image), tool(I.quote), sp(k), tool('info')),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.col({ width: '52px', paddingTop: '16px', gap: '8px', alignItems: 'center', borderRight: `1px solid ${t.line}` }, tool(I.alignL), tool(I.history), tool(I.layers)),
        k.col({ flexGrow: 1, padding: '40px 120px', gap: '14px' },
          k.text('Hiring plan 2027', 30, { fontWeight: 700 }),
          para(k, 'We plan to grow the support team from six to ten people, mostly in the Lisbon office, starting in March.', 16, { color: t.text }),
          k.row({ gap: '6px' }, k.text('Headcount is set by the budget model.', 14, { color: t.muted }), k.is('maybe', k.text('What’s this?', 14, { color: '#2563eb', fontWeight: 500 })))),
        k.col({ width: '52px', paddingTop: '16px', gap: '8px', alignItems: 'center', borderLeft: `1px solid ${t.line}` }, tool(I.history), tool('star'))),
      // Below Bold, centred, with key boxes.
      tip(k, { left: '10px', top: '110px', height: '32px' }, white(k, 'Bold'), k.row({ gap: '2px' }, kbd(k, '⌘', true), kbd(k, 'B', true))),
      // Below the quote tool, two lines, 52 px.
      k.col({ ...abs(223, 110), padding: '8px 12px', gap: '2px', borderRadius: '6px', backgroundColor: '#111827', alignItems: 'center' }, white(k, 'Pull quote'), k.text('Select some words first', 11, { color: '#9ca3af' })),
      // Ending at the right edge of the info button, not centred.
      tip(k, { left: '880px', top: '110px', height: '30px' }, white(k, 'Page info, word count and owner')),
      // Right of the outline rail's history icon.
      tip(k, { left: '50px', top: '161px', height: '30px' }, white(k, 'Version history'), kbd(k, '⌥⌘H', true)),
      // A white raised one left of the right rail's star.
      k.row({ ...abs(916, 159), height: '34px', paddingInline: '12px', borderRadius: '8px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 6px 16px rgba(0,0,0,.12)' }, k.text('Add to favourites', 13, { fontWeight: 500 })),
      // Above the "What's this?" link, 40 px.
      tip(k, { left: '400px', top: '306px', height: '40px', paddingInline: '14px' }, white(k, 'Opens the budget model in a new tab', 13)));
  });
}

// 2. Comment thread: a mention "@Maya Chen" shaded blue, a hover card
// below it with an avatar, an "Admin" tag, follower counts, local time and
// its own Message and Follow; a Resolve on the thread; a reply box with
// Comment at the bottom.
function hoverCard() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Comment thread — hover card over a mention with Message / Follow, Admin tag, counts', 560, 720, T, (k) => {
    const t = k.t;
    const comment = (i: string, bg: string, who: string, when: string, ...body: string[]) => k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-start' },
      av(k, i, bg, '#1f2937', 32), k.col({ gap: '4px', flexGrow: 1 }, k.row({ gap: '6px' }, k.text(who, 14, { fontWeight: 600 }), k.text(when, 12, { color: t.muted })), k.row({ gap: '4px', flexWrap: 'wrap' }, ...body)));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '18px', position: 'relative' },
      k.row({ alignSelf: 'stretch' }, k.text('Thread', 16, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Button', bx(k, 'Resolve', { h: 28, px: 10, size: 12, border: `1px solid ${t.line}`, lead: 'check', isz: 12 })))),
      comment('JP', '#bfdbfe', 'Jo Park', '10:02', k.text('Can', 14), k.row({ height: '22px', paddingInline: '4px', borderRadius: '4px', backgroundColor: '#dbeafe' }, k.text('@Maya Chen', 14, { color: '#1d4ed8', fontWeight: 500 })), k.text('check the hero copy before Friday?', 14)),
      comment('AL', '#fecdd3', 'Ana Lucía', '10:15', k.text('I left two notes on the second section.', 14)),
      k.col({ ...abs(72, 104, 300), padding: '16px', gap: '12px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 12px 32px rgba(0,0,0,.14)' },
        k.row({ gap: '12px', alignSelf: 'stretch' }, av(k, 'MC', '#fde68a', '#92400e', 48), k.col({ gap: '2px', flexGrow: 1 }, k.row({ gap: '6px' }, k.text('Maya Chen', 15, { fontWeight: 700 }), k.tag('Admin', '#1d4ed8', '#dbeafe')), k.text('@maya · Product designer', 13, { color: t.muted }))),
        k.row({ gap: '14px' }, k.row({ gap: '4px' }, k.text('128', 13, { fontWeight: 700 }), k.text('following', 13, { color: t.muted })), k.row({ gap: '4px' }, k.text('2.1k', 13, { fontWeight: 700 }), k.text('followers', 13, { color: t.muted }))),
        k.row({ gap: '6px' }, k.icon(I.clock, 13, t.muted), k.text('14:02 local time', 12, { color: t.muted })),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('button', k.name('Button', bx(k, 'Message', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, style: { flexGrow: 1 } }))),
          k.is('button', k.name('Button', bx(k, 'Follow', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600, style: { flexGrow: 1 } }))))),
      sp(k),
      hr(k),
      k.is('field', k.name('Textarea', k.col({ height: '84px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Reply…', 14, { color: t.faint })))),
      k.row({ alignSelf: 'stretch' }, k.text('Markdown supported', 12, { color: t.muted }), sp(k), k.is('button', k.name('Button', pri(k, 'Comment', { h: 36 })))));
  });
}

// 3. Share popover under a doc's Share: "Add people or emails" with
// Invite, people with "Owner" as text and "Can edit ▾", general access,
// and a shaded link box with nothing after it; Copy link and Done in the
// popover's footer.
function sharePopover() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Share popover — invite field, roles, a shaded link box above Copy link / Done', 900, 640, T, (k) => {
    const t = k.t;
    const person = (i: string, bg: string, n: string, e: string, role: string) => k.row({ gap: '10px', alignSelf: 'stretch', height: '48px' },
      av(k, i, bg, '#1f2937', 32), k.col({ flexGrow: 1 }, k.text(n, 14, { fontWeight: 500 }), k.text(e, 12, { color: t.muted })), role);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundColor: '#f8fafc' },
      k.row({ height: '56px', paddingInline: '20px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#ffffff', borderBottom: `1px solid ${t.line}` },
        k.text('Q3 plan', 16, { fontWeight: 600 }), sp(k), k.is('maybe', k.name('Button', bx(k, 'Share', { h: 36, px: 16, bg: '#c2e7ff', fg: '#001d35', r: 18, weight: 600, lead: 'lock', isz: 14 })))),
      k.col({ padding: '40px 160px', gap: '12px' }, k.text('Q3 plan', 28, { fontWeight: 700 }), para(k, 'Three bets for the quarter: faster onboarding, the partner API, and self-serve invoices.', 16, { color: t.text })),
      k.col({ ...abs(420, 64, 460), padding: '20px', gap: '14px', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 16px 40px rgba(0,0,0,.18)' },
        k.text('Share “Q3 plan”', 18, { fontWeight: 600 }),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Add people or emails', style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', pri(k, 'Invite', { h: 40 })))),
        k.text('People with access', 13, { fontWeight: 600 }),
        person('MC', '#fde68a', 'Maya Chen (you)', 'maya@acme.com', k.text('Owner', 13, { color: t.muted })),
        person('JP', '#bfdbfe', 'Jo Park', 'jo@acme.com', k.is('maybe', k.name('Select', bx(k, 'Can edit', { h: 32, px: 8, size: 13, trail: 'chevronDown', isz: 14 })))),
        k.text('General access', 13, { fontWeight: 600 }),
        k.row({ gap: '10px', alignSelf: 'stretch' }, k.row({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: '#e6f4ea', justifyContent: 'center', flexShrink: 0 }, k.icon('globe', 16, '#137333')),
          k.col({ flexGrow: 1 }, k.text('Anyone with the link', 14, { fontWeight: 500 }), k.text('Can view, no sign-in', 12, { color: t.muted }))),
        k.row({ height: '40px', paddingInline: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f1f3f4' }, k.text('docs.acme.com/d/8f3k2q/q3-plan', 13, { fontFamily: MONO })),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingTop: '4px' },
          k.is('button', k.name('Button', bx(k, 'Copy link', { h: 36, px: 14, r: 18, border: `1px solid ${t.line}`, fg: t.primary, lead: I.link, isz: 14 }))), sp(k),
          k.is('button', k.name('Button', bx(k, 'Done', { h: 36, px: 20, r: 18, bg: t.primary, fg: '#ffffff', weight: 600 }))))));
  });
}

// 4. Profile form with the Country select open: its menu has its own
// search, a "Recently used" header, and a highlighted "United States"
// row filled with the brand colour; it covers half of Time zone. Save.
function menuOverForm() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Profile form — Country menu open over Time zone, menu search, highlighted row, Save', 720, 700, T, (k) => {
    const t = k.t;
    const opt = (w: string, on = false, flag = '') => k.is('maybe', k.row({ height: '36px', paddingInline: '10px', gap: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: on ? t.primary : 'transparent' },
      k.text(flag, 14), k.text(w, 14, { color: on ? '#ffffff' : t.text }), sp(k), on ? k.icon('check', 14, '#ffffff') : ''));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '18px', position: 'relative' },
      k.text('Your profile', 22, { fontWeight: 700 }),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'First name', k.is('field', k.name('Input', fld(k, { value: 'Maya' }))), '', true),
        lab(k, 'Last name', k.is('field', k.name('Input', fld(k, { value: 'Chen' }))), '', true)),
      lab(k, 'Email', k.is('email', k.name('Input', fld(k, { value: 'maya@acme.com' })))),
      lab(k, 'Country', k.is('maybe', k.name('Select', fld(k, { value: 'United States', trail: 'chevronDown', border: `2px solid ${t.primary}` })))),
      lab(k, 'Time zone', k.is('maybe', k.name('Select', fld(k, { value: '(GMT−08:00) Pacific Time', trail: 'chevronDown' })))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save')))),
      k.col({ ...abs(48, 354, 380), padding: '6px', gap: '2px', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 12px 28px rgba(0,0,0,.14)' },
        k.is('search', k.name('Search', fld(k, { ph: 'Search countries', lead: 'search', h: 36, border: 'none', bg: '#f9fafb' }))),
        k.text('Recently used', 11, { color: t.muted, fontWeight: 600, paddingInline: '10px', paddingTop: '6px' }),
        opt('United Kingdom', false, '🇬🇧'), opt('United States', true, '🇺🇸'), hr(k), opt('Uruguay', false, '🇺🇾'), opt('Uzbekistan', false, '🇺🇿')));
  });
}

// 5. Command palette over a dimmed app: a search with "inv" typed and an
// "Esc" key box, groups of results, a highlighted result with "↵", rows
// with key hints, and a footer of key boxes.
function palette() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Command palette — typed search, Esc box, highlighted result with ↵, key-hint footer', 1000, 640, T, (k) => {
    const t = k.t;
    const res = (ic: string, w: string, hint: string, on = false) => k.is('maybe', k.row({ height: '44px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: on ? '#eef2ff' : 'transparent' },
      k.icon(ic, 16, on ? t.primary : t.muted), k.text(w, 14, { color: t.text }), sp(k), hint));
    const keys = (...ws: string[]) => k.row({ gap: '3px' }, ...ws.map((w) => kbd(k, w)));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '56px', paddingInline: '20px', gap: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Ledger', 16, { fontWeight: 800 }), sp(k), k.is('maybe', k.name('Search', fld(k, { ph: 'Search…', lead: 'search', w: '240px', h: 34 }))), k.is('maybe', k.name('Button', pri(k, 'New invoice', { h: 34 })))),
      k.col({ padding: '24px 20px', gap: '10px' }, k.text('Invoices', 22, { fontWeight: 700 }), k.text('42 open · $18,240 due', 14, { color: t.muted })),
      scrim(k),
      k.col({ ...abs(180, 80, 640), padding: '8px', gap: '2px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 24px 60px rgba(0,0,0,.3)' },
        k.is('search', k.name('Command input', fld(k, { value: 'inv', caret: false, lead: 'search', h: 52, size: 16, border: 'none', post: [kbd(k, 'Esc')] }))),
        hr(k),
        k.text('Invoices', 11, { color: t.muted, fontWeight: 600, padding: '8px 12px 4px' }),
        res(I.file, 'Invoice #1042 — Acme Co', kbd(k, '↵'), true),
        res('plus', 'Create invoice', keys('⌘', 'I')),
        res('user', 'Invite teammate to invoices', ''),
        k.text('Navigation', 11, { color: t.muted, fontWeight: 600, padding: '8px 12px 4px' }),
        res('arrowRight', 'Go to Invoices', keys('G', 'I')),
        res('settings', 'Invoice settings', ''),
        hr(k),
        k.row({ height: '36px', paddingInline: '12px', gap: '16px', alignSelf: 'stretch' },
          k.row({ gap: '6px' }, keys('↑', '↓'), k.text('Navigate', 12, { color: t.muted })),
          k.row({ gap: '6px' }, kbd(k, '↵'), k.text('Open', 12, { color: t.muted })),
          k.row({ gap: '6px' }, kbd(k, 'esc'), k.text('Close', 12, { color: t.muted })))));
  });
}

// 6. Onboarding coach mark: the page is dimmed but for a ring around New
// project; a popover with "1 of 4", step dots, Skip tour, Back and Next; a
// pulsing beacon dot by Reports and a NEW badge.
function coachMark() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Coach mark — spotlight ring, 1 of 4, dots, Skip tour / Back / Next, beacon and NEW badge', 1100, 680, T, (k) => {
    const t = k.t;
    const nav = (w: string, extra = '') => k.row({ height: '36px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderRadius: '8px' }, k.text(w, 14), sp(k), extra);
    const stat = (n: string, w: string) => k.col({ padding: '16px', gap: '4px', flexGrow: 1, flexBasis: '0px', borderRadius: '12px', border: `1px solid ${t.line}` }, k.text(w, 12, { color: t.muted }), k.text(n, 24, { fontWeight: 700 }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch', position: 'relative' },
      k.col({ width: '220px', padding: '16px', gap: '4px', borderRight: `1px solid ${t.line}` }, k.text('Fieldnote', 16, { fontWeight: 800, paddingBottom: '12px' }),
        nav('Home'), nav('Projects'), nav('Reports', k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#14b8a6', boxShadow: '0 0 0 4px rgba(20,184,166,.3)' })), nav('Team', k.tag('NEW', '#ffffff', '#0f766e', { h: 18, size: 10 }))),
      k.col({ flexGrow: 1, padding: '28px 32px', gap: '20px' },
        k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Projects', 24, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Search', fld(k, { ph: 'Search', lead: 'search', w: '220px', h: 38 }))),
          k.is('maybe', k.name('Button', pri(k, 'New project', { h: 38, lead: 'plus', isz: 14 })))),
        k.row({ gap: '16px', alignSelf: 'stretch' }, stat('0', 'Active projects'), stat('0', 'Open tasks'), stat('—', 'Last report'))),
      k.box({ ...abs(0, 0), right: '0px', bottom: '0px', backgroundColor: 'rgba(15,23,42,.55)' }),
      k.box({ ...abs(944, 22, 140, 50), borderRadius: '12px', boxShadow: '0 0 0 3px #ffffff, 0 0 0 9999px rgba(0,0,0,0)' }),
      k.col({ ...abs(724, 90, 360), padding: '20px', gap: '12px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 20px 40px rgba(0,0,0,.3)' },
        k.row({ alignSelf: 'flex-start' }, k.tag('1 of 4', '#0f766e', '#ccfbf1', { h: 24 })),
        k.text('Start your first project', 17, { fontWeight: 700 }),
        para(k, 'Projects hold your notes, tasks and reports. Make one for each client.', 14),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingTop: '4px' },
          k.is('maybe', k.name('Link', k.text('Skip tour', 13, { color: t.muted, fontWeight: 500 }))), sp(k),
          k.row({ gap: '5px' }, k.dot('#0f766e'), k.dot('#d1d5db'), k.dot('#d1d5db'), k.dot('#d1d5db')), sp(k),
          k.is('button', k.name('Button', bx(k, 'Back', { h: 34, px: 12, size: 13, border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Button', bx(k, 'Next', { h: 34, px: 16, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }))))));
  });
}

// 7. Files page with toasts: a centred dark pill "Copied to clipboard"
// with no action, a 48 px "Moved to Trash" with a text Undo, a white
// error toast with an outlined Retry and a close, and an upload toast with
// a progress bar and percentage.
function toasts() {
  const T: Theme = { ...themes.light, primary: '#0061fe' };
  return frame('Files with toasts — a dark pill with no action, Undo, Retry, an upload progress toast', 1000, 680, T, (k) => {
    const t = k.t;
    const file = (n: string, s: string) => k.row({ height: '52px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` }, k.icon(I.file, 18, t.muted), k.text(n, 14, { flexGrow: 1 }), k.text(s, 13, { color: t.muted }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '60px', paddingInline: '24px', gap: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('All files', 18, { fontWeight: 700 }), sp(k), k.is('search', k.name('Search', fld(k, { ph: 'Search files', lead: 'search', w: '260px', h: 36 }))),
        k.is('button', k.name('Button', pri(k, 'Upload', { h: 36, lead: 'upload', isz: 14 })))),
      k.col({ padding: '16px 24px' }, file('brand-guide.pdf', '2.4 MB'), file('Q3 numbers.xlsx', '88 KB'), file('team-photo.jpg', '5.1 MB'), file('contract-final-v3.docx', '120 KB')),
      k.col({ ...abs(24, 430, 360), gap: '10px' },
        k.col({ padding: '12px 14px', gap: '8px', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 8px 20px rgba(0,0,0,.12)', alignSelf: 'stretch' },
          k.row({ gap: '8px', alignSelf: 'stretch' }, k.icon('upload', 16, t.primary), k.text('Uploading 3 files…', 14, { fontWeight: 500 }), sp(k), k.text('62%', 13, { color: t.muted })),
          k.box({ height: '4px', alignSelf: 'stretch', borderRadius: '2px', backgroundImage: `linear-gradient(90deg, ${t.primary} 62%, #e5e7eb 62%)` })),
        k.row({ height: '48px', paddingInline: '16px', gap: '12px', borderRadius: '10px', backgroundColor: '#1f2937', alignSelf: 'stretch' },
          k.icon('trash', 16, '#9ca3af'), k.text('Moved to Trash', 14, { color: '#ffffff' }), sp(k), k.is('maybe', k.name('Undo', k.text('Undo', 14, { color: '#93c5fd', fontWeight: 600 })))),
        k.row({ height: '52px', paddingInline: '14px', gap: '10px', borderRadius: '10px', backgroundColor: '#ffffff', border: '1px solid #fecaca', boxShadow: '0 8px 20px rgba(0,0,0,.12)', alignSelf: 'stretch' },
          k.icon('info', 16, '#dc2626'), k.text('Couldn’t rename file', 14), sp(k),
          k.is('maybe', k.name('Button', bx(k, 'Retry', { h: 30, px: 10, size: 13, border: `1px solid ${t.line}` }))), k.is('maybe', k.name('Close', ib(k, 'x', { box: 24, size: 14 }))))),
      k.row({ ...abs(400, 610), height: '44px', paddingInline: '20px', gap: '8px', borderRadius: '22px', backgroundColor: '#111827', boxShadow: '0 8px 20px rgba(0,0,0,.25)' }, k.icon('check', 16, '#4ade80'), k.text('Copied to clipboard', 14, { color: '#ffffff', fontWeight: 500 })));
  });
}

// 8. A "Discard changes?" dialog over a profile form: the dialog lists
// what changed as shaded rows (old → new); Keep editing and Discard.
function discardDialog() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Discard dialog over a form — changed values as shaded rows above Keep editing / Discard', 800, 640, T, (k) => {
    const t = k.t;
    const change = (f: string, from: string, to: string) => k.row({ height: '40px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f3f4f6' },
      k.text(f, 13, { color: t.muted, width: '100px' }), k.text(from, 14, { color: t.muted, textDecoration: 'line-through' }), k.icon('arrowRight', 14, t.muted), k.text(to, 14, { fontWeight: 500 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.col({ padding: '32px 48px', gap: '16px', alignSelf: 'stretch' },
        k.text('Edit profile', 22, { fontWeight: 700 }),
        lab(k, 'Display name', k.is('maybe', k.name('Input', fld(k, { value: 'Maya Chen' })))),
        lab(k, 'Title', k.is('maybe', k.name('Input', fld(k, { value: 'Design lead' })))),
        lab(k, 'Bio', k.is('maybe', k.name('Textarea', k.col({ height: '90px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Designing tools for field teams.', 14))))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('maybe', k.name('Button', sec(k, 'Cancel'))), k.is('maybe', k.name('Button', pri(k, 'Save'))))),
      scrim(k),
      k.col({ ...abs(180, 150, 440), padding: '24px', gap: '14px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 24px 60px rgba(0,0,0,.3)' },
        k.row({ alignSelf: 'stretch' }, k.text('Discard changes?', 18, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Close', ib(k, 'x', { box: 28, size: 16 })))),
        para(k, 'You changed two fields. Leaving now loses them.', 14),
        change('Display name', 'Maya C.', 'Maya Chen'),
        change('Title', 'Designer', 'Design lead'),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingTop: '6px' }, sp(k),
          k.is('button', k.name('Button', sec(k, 'Keep editing'))),
          k.is('button', k.name('Button', bx(k, 'Discard', { h: 40, px: 16, bg: '#dc2626', fg: '#ffffff', weight: 600 }))))));
  });
}

// 9. Delete project dialog: a bordered project card (name and domain), a
// red callout, "Type acme-prod to confirm" with the name in a grey mono
// chip and a copy icon, the confirmation field partly typed, Cancel and
// Delete project.
function typedDelete() {
  const T: Theme = { ...themes.dark, bg: '#0a0a0a', field: '#0a0a0a', line: '#2e2e2e', text: '#ededed', muted: '#a1a1a1', faint: '#6b6b6b', primary: '#ededed' };
  return frame('Delete project — bordered project card, callout, mono chip with copy, typed confirmation', 760, 640, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,.7)' },
      k.col({ width: '520px', padding: '24px', gap: '16px', borderRadius: '12px', backgroundColor: '#111111', border: `1px solid ${t.line}` },
        k.text('Delete project', 20, { fontWeight: 700 }),
        para(k, 'This permanently deletes the project and everything in it.', 14),
        k.row({ height: '56px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#0a0a0a' },
          k.row({ width: '32px', height: '32px', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg,#f97316,#db2777)', flexShrink: 0 }),
          k.col({}, k.text('acme-prod', 14, { fontWeight: 600 }), k.text('acme-prod.vercel.app', 12, { color: t.muted }))),
        k.row({ padding: '12px', gap: '10px', alignSelf: 'stretch', alignItems: 'flex-start', borderRadius: '8px', backgroundColor: '#2a1215', border: '1px solid #5c1d24' },
          k.icon('info', 16, '#ff6166'), para(k, '14 deployments, 3 domains and all environment variables go with it.', 13, { color: '#ffb4b8' })),
        k.row({ gap: '6px' }, k.text('Type', 14, { color: t.muted }),
          k.row({ height: '24px', paddingInline: '6px', gap: '6px', borderRadius: '4px', backgroundColor: '#262626' }, k.text('acme-prod', 13, { fontFamily: MONO })),
          k.is('maybe', ib(k, 'copy', { box: 22, size: 13, r: 4 })), k.text('to confirm.', 14, { color: t.muted })),
        k.is('field', k.name('Input', fld(k, { value: 'acme-pr', font: MONO, caret: false }))),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingTop: '4px' }, sp(k),
          k.is('button', k.name('Button', bx(k, 'Cancel', { h: 40, px: 16, border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Button', bx(k, 'Delete project', { h: 40, px: 16, bg: '#e5484d', fg: '#ffffff', weight: 600 }))))));
  });
}

// 10. Booking form with a date picker open under Check-in: month arrows,
// weekday letters, a day grid with the chosen days filled and the range
// shaded, past days faded, "7 nights", Clear and Apply; a nightly price
// tag and a free-cancellation note beside Reserve.
function datePicker() {
  const T: Theme = { ...themes.light, primary: '#e11d48' };
  return frame('Date picker over a booking form — filled chosen days, range strip, 7 nights, Clear / Apply', 900, 700, T, (k) => {
    const t = k.t;
    const day = (d: number) => {
      const chosen = d === 14 || d === 21, inRange = d > 14 && d < 21, past = d < 9, today = d === 9;
      const cell = k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', flexShrink: 0, backgroundColor: chosen ? '#111827' : 'transparent', border: today ? `1px solid ${t.text}` : 'none' },
        k.text(String(d), 14, { color: chosen ? '#ffffff' : past ? '#d1d5db' : t.text, fontWeight: chosen ? 600 : 400, textDecoration: past ? 'line-through' : 'none' }));
      return k.box({ backgroundColor: inRange ? '#f3f4f6' : 'transparent', flexShrink: 0 }, past ? cell : k.is('maybe', cell));
    };
    const week = (from: number) => k.row({ gap: '2px' }, ...[0, 1, 2, 3, 4, 5, 6].map((i) => from + i <= 31 ? day(from + i) : k.box({ width: '40px', height: '40px', flexShrink: 0 })));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '32px', alignItems: 'flex-start', position: 'relative' },
      k.col({ flexGrow: 1, gap: '14px' },
        k.text('Cabin by the lake', 24, { fontWeight: 700 }),
        k.row({ gap: '12px', alignSelf: 'stretch' },
          lab(k, 'Check-in', k.is('maybe', k.name('Input/Date', fld(k, { value: 'Mar 14, 2026', lead: 'calendar', border: '2px solid #111827' }))), '', true),
          lab(k, 'Check-out', k.is('maybe', k.name('Input/Date', fld(k, { value: 'Mar 21, 2026', lead: 'calendar' }))), '', true)),
        lab(k, 'Guests', k.is('maybe', k.name('Select', fld(k, { value: '2 adults', trail: 'chevronDown' })))),
        lab(k, 'Message to the host', k.is('field', k.name('Textarea', k.col({ height: '90px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Arriving late, around 22:00', 14, { color: t.faint })))))),
      k.col({ width: '300px', padding: '20px', gap: '14px', borderRadius: '14px', border: `1px solid ${t.line}`, boxShadow: '0 6px 16px rgba(0,0,0,.08)' },
        k.row({ gap: '6px' }, k.text('€160', 22, { fontWeight: 700 }), k.text('/ night', 14, { color: t.muted })),
        k.row({ height: '40px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#f0fdf4' }, k.icon('check', 14, '#15803d'), k.text('Free cancellation until Mar 7', 13, { color: '#166534' })),
        k.row({ alignSelf: 'stretch' }, k.text('€160 × 7 nights', 14, { color: t.muted }), sp(k), k.text('€1,120', 14)),
        k.is('button', k.name('Button', pri(k, 'Reserve', { h: 48, style: { alignSelf: 'stretch' } })))),
      k.col({ ...abs(32, 160), padding: '16px', gap: '6px', borderRadius: '16px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 16px 40px rgba(0,0,0,.18)' },
        k.row({ alignSelf: 'stretch', paddingBottom: '6px' }, k.is('maybe', k.name('Previous month', ib(k, 'arrowLeft', { box: 32, r: 16, border: `1px solid ${t.line}`, color: t.text }))), sp(k), k.text('March 2026', 15, { fontWeight: 600 }), sp(k),
          k.is('maybe', k.name('Next month', ib(k, 'arrowRight', { box: 32, r: 16, border: `1px solid ${t.line}`, color: t.text })))),
        k.row({ gap: '2px' }, ...['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => k.row({ width: '40px', height: '24px', justifyContent: 'center', flexShrink: 0 }, k.text(w, 12, { color: t.muted })))),
        week(2), week(9), week(16), week(23), week(30),
        k.row({ alignSelf: 'stretch', gap: '8px', paddingTop: '8px' }, k.text('7 nights', 14, { fontWeight: 600 }), sp(k),
          k.is('maybe', k.name('Button', bx(k, 'Clear', { h: 34, px: 10, size: 13 }))),
          k.is('button', k.name('Button', bx(k, 'Apply', { h: 34, px: 16, size: 13, bg: '#111827', fg: '#ffffff', weight: 600 }))))));
  });
}

// 11. Travel search with suggestions open: "berl" typed with a clear ×,
// a highlighted "Berlin, Germany" row shaded grey with dark words, other
// suggestions, recent searches with remove ×; Dates and Search beside.
function autocomplete() {
  const T: Theme = { ...themes.light, primary: '#ff385c' };
  return frame('Search with suggestions — highlighted suggestion row shaded under the box, recents, Search beside', 1000, 620, T, (k) => {
    const t = k.t;
    const sug = (main: string, rest: string, on = false, ic = I.pin) => k.is('maybe', k.row({ height: '56px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch', borderRadius: '10px', backgroundColor: on ? '#f3f4f6' : 'transparent' },
      k.row({ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#ebebeb', justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 18, t.text)),
      k.row({ gap: '0px' }, k.text(main, 15, { fontWeight: 700 }), k.text(rest, 15))));
    const recent = (w: string, d: string) => k.row({ height: '48px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch' }, k.icon(I.clock, 16, t.muted), k.col({ flexGrow: 1 }, k.text(w, 14), k.text(d, 12, { color: t.muted })), k.is('maybe', k.name('Remove', ib(k, 'x', { box: 28, size: 14 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '16px', position: 'relative' },
      k.text('Find a place to stay', 28, { fontWeight: 700 }),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('search', k.name('Search', fld(k, { value: 'berl', lead: 'search', h: 52, r: 26, px: 20, size: 15, border: '2px solid #222222', style: { width: '480px', alignSelf: 'auto' }, post: [k.is('maybe', k.name('Clear', ib(k, 'x', { box: 24, r: 12, bg: '#ebebeb', size: 12, color: t.text })))] }))),
        k.is('maybe', k.name('Input/Date', fld(k, { ph: 'Add dates', lead: 'calendar', h: 52, r: 26, px: 20, style: { width: '220px', alignSelf: 'auto' } }))),
        k.is('button', k.name('Button', bx(k, 'Search', { h: 52, px: 24, r: 26, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'search', isz: 16 })))),
      k.col({ ...abs(48, 164, 480), padding: '10px', gap: '2px', borderRadius: '20px', backgroundColor: '#ffffff', boxShadow: '0 12px 32px rgba(0,0,0,.16)' },
        sug('Berl', 'in, Germany', true), sug('Berl', 'ingen, Switzerland'), sug('Berl', 'in, New Hampshire, United States'),
        k.text('Recent searches', 12, { color: t.muted, fontWeight: 600, padding: '10px 12px 4px' }),
        recent('Lisbon', 'Mar 3 – 7 · 2 guests'), recent('Porto', 'Any week · 1 guest')));
  });
}

// 12. Doc with an add-link popover: the chosen words "pricing page" are
// shaded blue in the paragraph, a dark format bar floats above them, and
// a popover below has the URL field, "Open in a new tab", Remove link and
// Apply.
function linkPopover() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Add link popover — shaded chosen words, dark format bar, URL field, Remove link / Apply', 900, 560, T, (k) => {
    const t = k.t;
    const fb = (ic: string) => k.is('maybe', ib(k, ic, { box: 30, r: 6, size: 15, color: '#ffffff' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '48px 120px', gap: '16px', position: 'relative' },
      k.text('Launch email', 28, { fontWeight: 700 }),
      k.row({ gap: '5px', flexWrap: 'wrap', alignSelf: 'stretch' }, k.text('Plans start at $12 a month. See the', 17), k.row({ height: '26px', paddingInline: '2px', backgroundColor: '#bfdbfe' }, k.text('pricing page', 17)), k.text('for teams over 50.', 17)),
      para(k, 'Every plan includes unlimited projects and guests.', 17, { color: t.text }),
      k.row({ ...abs(388, 58), height: '38px', paddingInline: '4px', gap: '2px', borderRadius: '8px', backgroundColor: '#1f2937', boxShadow: '0 6px 16px rgba(0,0,0,.2)' }, fb(I.bold), fb(I.italic), fb(I.link), fb(I.quote)),
      k.col({ ...abs(255, 140, 400), padding: '14px', gap: '12px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 12px 32px rgba(0,0,0,.14)' },
        k.is('field', k.name('Input', fld(k, { value: 'https://acme.com/pricing', lead: I.link, h: 38 }))),
        k.checkbox('Open in a new tab', true),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('maybe', k.name('Link', k.text('Remove link', 13, { color: '#dc2626', fontWeight: 500 }))), sp(k),
          k.is('button', k.name('Button', bx(k, 'Apply', { h: 32, px: 14, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 }))))),
      k.text('Last edited 2 minutes ago', 12, { color: t.muted, ...abs(120, 500) }));
  });
}

// 13. Sign-up with help: a white raised tooltip card right of Username's
// info icon (three lines), a red bubble under Password with an arrow,
// a strength meter "Weak", and Create account.
function helpBubbles() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Sign up — white raised help card beside a field, a red bubble under Password, Create account', 820, 640, T, (k) => {
    const t = k.t;
    const lbl = (w: string, extra = '') => k.row({ gap: '6px' }, k.label(w), extra);
    return k.row({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.col({ width: '380px', padding: '40px', gap: '16px' },
        k.text('Create your account', 22, { fontWeight: 700 }),
        k.col({ gap: '6px', alignSelf: 'stretch' }, lbl('Username', k.is('maybe', k.name('Info', ib(k, 'info', { box: 18, size: 14, r: 9 })))), k.is('field', k.name('Input', fld(k, { value: 'maya_c' })))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, lbl('Email'), k.is('email', k.name('Input', fld(k, { value: 'maya@acme.com' })))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, lbl('Password'),
          k.is('password', k.name('Input/Password', fld(k, { value: '••••••', border: '1px solid #dc2626', post: [k.is('eye', k.icon('eye', 16, t.muted))] }))),
          k.row({ gap: '4px', alignSelf: 'stretch' }, k.box({ height: '4px', flexGrow: 1, borderRadius: '2px', backgroundColor: '#dc2626' }), k.box({ height: '4px', flexGrow: 1, borderRadius: '2px', backgroundColor: '#e5e7eb' }), k.box({ height: '4px', flexGrow: 1, borderRadius: '2px', backgroundColor: '#e5e7eb' }), k.text('Weak', 12, { color: '#dc2626', paddingLeft: '6px' }))),
        k.box({ height: '40px' }),
        k.is('button', k.name('Button', pri(k, 'Create account', { style: { alignSelf: 'stretch' } })))),
      k.col({ ...abs(174, 92, 260), padding: '12px 14px', gap: '4px', borderRadius: '10px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, boxShadow: '0 10px 24px rgba(0,0,0,.14)' },
        k.text('Your username is public.', 13, { fontWeight: 600 }), para(k, 'Use 3 to 20 letters, numbers or underscores.', 13)),
      k.col({ ...abs(40, 364, 300) },
        k.box({ width: '10px', height: '10px', marginLeft: '20px', marginBottom: '-5px', backgroundColor: '#fef2f2', borderLeft: '1px solid #fecaca', borderTop: '1px solid #fecaca', transform: 'rotate(45deg)' }),
        k.row({ height: '40px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca' }, k.icon('info', 14, '#dc2626'), k.text('Add a number or a symbol', 13, { color: '#991b1b' }))));
  });
}

// 14. Invoices table with tooltips that say verbs, in shapes a tooltip
// rule may not cover: "Delete" 38 px tall left of a row's trash, with an
// arrow; "Upgrade to export" above a disabled worded Export; "Assign to
// me" left of a dashed assign avatar; "Copy" below a copy icon,
// starting at its left edge; "Download PDF" left of a download icon,
// top-aligned with it.
function verbTips() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Invoices — verb tooltips: Delete 38 px, Upgrade to export, Assign to me, Copy, Download PDF', 1000, 560, T, (k) => {
    const t = k.t;
    const act = (ic: string, n: string) => k.is('maybe', k.name(n, ib(k, ic, { box: 30, r: 6, size: 15 })));
    const r = (no: string, who: string, amt: string, owner: string) => k.row({ height: '56px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.row({ width: '140px', gap: '6px' }, k.text(no, 14, { fontFamily: MONO }), act('copy', 'Copy')), k.text(who, 14, { width: '220px' }), k.text(amt, 14, { width: '120px', fontWeight: 600 }), owner, sp(k), act(I.download, 'Download'), act('trash', 'Delete'));
    const dtip = (w: string, at: object, h = 30) => k.row({ position: 'absolute', height: `${h}px`, paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827', ...at }, white(k, w, 13));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 32px', gap: '18px', position: 'relative' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Invoices', 22, { fontWeight: 700 }), sp(k),
        k.name('Button/Disabled', bx(k, 'Export', { h: 36, px: 14, border: `1px solid ${t.line}`, fg: t.faint, lead: I.download, isz: 14, style: { opacity: 0.5 } })),
        k.is('button', k.name('Button', pri(k, 'New invoice', { h: 36 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        k.row({ height: '40px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#f9fafb', borderRadius: '10px 10px 0 0' }, ...['Number', 'Customer', 'Amount', 'Owner'].map((w, i) => k.text(w, 12, { color: t.muted, fontWeight: 600, width: ['140px', '220px', '120px', '120px'][i] }))),
        r('INV-1042', 'Acme Co', '$4,200.00', av(k, 'MC', '#fde68a', '#92400e', 28)),
        r('INV-1041', 'Northwind', '$860.00', k.is('maybe', k.name('Assign', k.row({ width: '28px', height: '28px', borderRadius: '999px', border: `1px dashed ${t.faint}`, justifyContent: 'center', flexShrink: 0 }, k.icon('user', 14, t.faint))))),
        r('INV-1040', 'Lantern Freight', '$1,975.50', av(k, 'JP', '#bfdbfe', '#1e3a8a', 28))),
      dtip('Upgrade to export', { left: '732px', top: '70px' }),
      dtip('Assign to me', { left: '470px', top: '196px' }),
      dtip('Copy', { left: '123px', top: '284px' }),
      dtip('Download PDF', { left: '757px', top: '137px' }),
      k.row({ ...abs(838, 245), gap: '0px' }, dtip('Delete', { position: 'relative', paddingInline: '14px' }, 38), k.box({ width: '8px', height: '8px', marginLeft: '-4px', backgroundColor: '#111827', transform: 'rotate(45deg)' })));
  });
}
