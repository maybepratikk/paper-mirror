// Blind set 16: icons and search. Magnifier variants (handle left, handle
// up, a small circle, zoom in / out with + and −, a magnifier inside a
// button, on a filter chip, beside a "Search" text link, a "⌘K" hint),
// boxes with tag, pin, person, globe, calendar, clock and key icons, real
// search bars, and look-alikes: recent searches, suggestion rows, a results
// banner, breadcrumbs, a top-query stat. Written without reading the
// detector. Only real buttons, fields, eyes and honest maybes are marked;
// everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  storefront(), docsHeader(), imageViewer(), activeFilters(), profileIcons(), eventForm(), eventDetail(), mapSearch(), commandPalette(), searchAnalytics(), tableToolbar(), searchSettings(),
];

// Magnifier-like drawings, 24 × 24.
const M = {
  left: '<circle cx="13" cy="11" r="8" /><path d="m3 21 4.3-4.3" />',
  up: '<circle cx="11" cy="13" r="8" /><path d="m21 3-4.3 4.3" />',
  small: '<circle cx="8" cy="8" r="4" /><path d="m21 21-10.2-10.2" />',
  zoomIn: '<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /><path d="M11 8v6" /><path d="M8 11h6" />',
  zoomOut: '<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /><path d="M8 11h6" />',
  userSearch: '<circle cx="10" cy="7" r="4" /><path d="M10.3 15H7a4 4 0 0 0-4 4v2" /><circle cx="17" cy="17" r="3" /><path d="m21 21-1.9-1.9" />',
  fileSearch: '<path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M4 22V4a2 2 0 0 1 2-2h8l6 6v14H4z" /><circle cx="11.5" cy="14.5" r="2.5" /><path d="M13.3 16.3 15 18" />',
  searchCheck: '<path d="m8 11 2 2 4-4" /><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />',
};

const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' }, ...kids);
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const kbd = (k: K, w: string) => bx(k, w, { h: 20, px: 5, r: 4, size: 11, border: `1px solid ${k.t.line}`, fg: k.t.muted, bg: '#ffffff' });

// 1. Shop header: a real search with the dropdown open below it: "Recent
// searches" (clock, words, ×) and "Suggestions" (magnifier rows), plus a
// cart and account.
function storefront() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Shop — search with recent searches and suggestion rows open', 1000, 620, T, (k) => {
    const t = k.t;
    const recent = (w: string) => k.is('maybe', k.name('Recent search', k.row({ height: '36px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch', borderRadius: '6px' }, k.icon(I.clock, 16, t.muted), k.text(w, 14), sp(k), k.icon('x', 14, t.faint))));
    const sugg = (w: string, bold: string) => k.is('maybe', k.name('Suggestion', k.row({ height: '36px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch', borderRadius: '6px' }, k.icon('search', 16, t.muted), k.row({}, k.text(w, 14), k.text(bold, 14, { fontWeight: 700 })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '64px', paddingInline: '28px', gap: '20px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('LINNEA', 20, { fontWeight: 800, letterSpacing: '0.1em' }), k.text('Women', 14), k.text('Men', 14), k.text('Home', 14), sp(k),
        k.is('search', k.name('Search', fld(k, { w: '420px', r: 999, ph: 'Search products', lead: 'search', border: `1.5px solid ${t.text}`, caret: true }))),
        k.is('maybe', ib(k, 'user', { box: 36, size: 18, color: t.text })), k.is('maybe', ib(k, I.cart, { box: 36, size: 18, color: t.text }))),
      k.row({ alignSelf: 'stretch', paddingInline: '28px' }, sp(k),
        k.name('Dropdown', k.col({ width: '420px', padding: '10px', gap: '2px', borderRadius: '12px', border: `1px solid ${t.line}`, boxShadow: '0 8px 24px rgba(0,0,0,.12)', backgroundColor: '#ffffff', marginRight: '92px' },
          k.row({ paddingInline: '12px', height: '28px', alignSelf: 'stretch' }, k.text('Recent searches', 12, { color: t.muted, fontWeight: 600 }), sp(k), k.is('maybe', k.text('Clear', 12, { color: t.muted }))),
          recent('linen shirt'), recent('wool socks'), recent('gift card'),
          hr(k),
          k.row({ paddingInline: '12px', height: '28px' }, k.text('Suggestions', 12, { color: t.muted, fontWeight: 600 })),
          sugg('linen ', 'trousers'), sugg('linen ', 'bedding'), sugg('linen ', 'shirt dress')))));
  });
}

// 2. Docs: a "Search docs… ⌘K" box in the nav, a "Search" text link with a
// magnifier, a hero with a real search field and a Search button with a
// magnifier inside, a breadcrumb, and a "12 results for “webhooks”" banner
// in a box with a magnifier.
function docsHeader() {
  const T: Theme = { ...themes.light, primary: '#0e7490' };
  return frame('Docs — ⌘K box, Search link, Search button, results banner', 1100, 640, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '28px', gap: '20px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('nimbus docs', 17, { fontWeight: 700 }), k.text('Guides', 14, { color: t.muted }), k.text('API', 14, { color: t.muted }), k.text('Changelog', 14, { color: t.muted }), sp(k),
        k.is('maybe', k.name('Search trigger', fld(k, { w: '240px', h: 34, r: 8, bg: '#f4f4f5', border: 'none', ph: 'Search docs…', lead: 'search', size: 13, post: [kbd(k, '⌘K')] }))),
        k.is('maybe', k.name('Search link', k.row({ gap: '6px' }, k.icon('search', 14, t.muted), k.text('Search', 14, { color: t.muted })))),
        k.is('button', k.name('Button', bx(k, 'Sign in', { h: 34, px: 12, border: `1px solid ${t.line}` })))),
      k.col({ padding: '40px 28px', gap: '16px', alignItems: 'center', alignSelf: 'stretch', backgroundColor: '#ecfeff' },
        k.text('How can we help?', 28, { fontWeight: 700 }),
        k.row({ gap: '8px', width: '620px' },
          k.is('search', k.name('Search', fld(k, { h: 48, r: 10, ph: 'Search guides, API and errors', size: 16, ...grow }))),
          k.is('button', k.name('Search button', bx(k, 'Search', { h: 48, px: 18, r: 10, bg: t.primary, fg: '#ffffff', lead: 'search', isz: 16, weight: 600 }))))),
      page(k,
        k.row({ gap: '6px' }, k.is('maybe', k.text('Docs', 13, { color: t.muted })), k.icon('chevronRight', 12, t.faint), k.icon('search', 12, t.muted), k.is('maybe', k.text('Search', 13, { color: t.muted })), k.icon('chevronRight', 12, t.faint), k.text('Results', 13)),
        k.name('Results banner', fld(k, { value: '12 results for “webhooks”', lead: 'search', bg: '#f8fafc', post: [k.is('maybe', k.text('Clear', 13, { color: t.primary, fontWeight: 500 }))] })),
        ...['Webhooks — overview', 'Verifying webhook signatures', 'Retrying failed webhooks'].map((w) => k.col({ gap: '2px', alignSelf: 'stretch' }, k.is('maybe', k.text(w, 15, { color: t.primary, fontWeight: 600 })), k.text('Guides › Events · Updated 3 days ago', 12, { color: t.muted })))));
  });
}

// 3. Image viewer: a zoom box "125%" with a zoom-in magnifier inside it,
// zoom in / out icon buttons, a real "Find in document" search, and an info
// panel with pin, calendar and camera rows in boxes.
function imageViewer() {
  const T: Theme = { ...themes.dark, bg: '#18181b', field: '#27272a', line: '#3f3f46' };
  return frame('Viewer — zoom box with a zoom-in icon, info boxes with icons, dark', 1100, 640, T, (k) => {
    const t = k.t;
    const dk = { bg: t.field, border: `1px solid ${t.line}` };
    const info = (label: string, ic: string, value: string) => lab(k, label, fld(k, { value, lead: ic, size: 13, h: 36, ...dk }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '52px', paddingInline: '16px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', ib(k, 'arrowLeft', { box: 32, color: t.text })), k.text('IMG_4032.jpg', 14, { fontWeight: 600 }), sp(k),
        k.is('maybe', k.name('Zoom out', ib(k, M.zoomOut, { box: 32, color: t.text }))),
        k.name('Zoom', fld(k, { value: '125%', lead: M.zoomIn, w: '96px', h: 32, size: 13, ...dk })),
        k.is('maybe', k.name('Zoom in', ib(k, M.zoomIn, { box: 32, color: t.text }))),
        k.box({ width: '12px' }),
        k.is('search', k.name('Find', fld(k, { w: '240px', h: 32, size: 13, ph: 'Find in document', lead: 'search', ...dk }))),
        k.is('button', k.name('Button', bx(k, 'Download', { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', lead: I.download, isz: 14 })))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.box({ flexGrow: 1, margin: '24px', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg,#0ea5e9,#a855f7 60%,#f97316)' }),
        k.col({ width: '300px', padding: '20px', gap: '14px', borderLeft: `1px solid ${t.line}` },
          k.text('Info', 14, { fontWeight: 600 }),
          lab(k, 'Location', k.is('maybe', fld(k, { value: 'Lisbon, Portugal', lead: I.pin, size: 13, h: 36, ...dk }))), info('Taken', 'calendar', '14 Oct 2026, 18:42'), info('Camera', I.image, 'iPhone 16 Pro · 24 mm'), info('Size', I.maximize, '4032 × 3024 · 3.1 MB'))));
  });
}

// 4. Active filters: chips with a magnifier ("Search: refund"), a saved
// search with a small-circle magnifier, a tag chip, "+ Add filter", a real
// search with a magnifier whose handle points left, and Clear all.
function activeFilters() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Tickets — magnifier on filter chips, a left-handle search', 1100, 480, T, (k) => {
    const t = k.t;
    const chip = (ic: string, w: string) => k.name('Filter chip', bx(k, w, { h: 30, px: 10, r: 999, size: 13, bg: '#eef2ff', fg: '#3730a3', lead: ic, isz: 13, trail: 'x' }));
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Tickets', 22, { fontWeight: 700 }), sp(k),
        k.is('search', k.name('Search', fld(k, { w: '300px', ph: 'Search tickets', lead: M.left }))),
        k.is('button', k.name('Button', pri(k, 'New ticket', { lead: 'plus', isz: 16 })))),
      k.row({ gap: '8px', alignSelf: 'stretch', flexWrap: 'wrap' },
        chip('search', 'Search: refund'), chip(M.small, 'Saved: Overdue > 30 days'), chip(I.tag, 'Tag: billing'), chip('user', 'Assignee: Maya'),
        k.is('button', k.name('Add filter', bx(k, 'Add filter', { h: 30, px: 10, r: 999, size: 13, fg: t.muted, lead: 'plus', isz: 13, border: `1px dashed ${t.line}` }))),
        sp(k), k.is('maybe', k.text('Clear all', 13, { color: t.primary, fontWeight: 500 }))),
      k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
        ...[['#4821', 'Charged twice for order 10482', 'Maya', '3 hours ago'], ['#4807', 'Refund not received', 'Maya', 'Yesterday'], ['#4790', 'Refund to a closed card', 'Maya', '14 Oct 2026']].map((r, i) =>
          k.row({ height: '52px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: i ? `1px solid ${t.line}` : 'none' },
            k.text(r[0], 13, { color: t.muted, fontFamily: MONO, width: '60px' }), k.text(r[1], 14, { flexGrow: 1 }), k.tag('billing', '#4338ca', '#e0e7ff'), k.text(r[2], 13, { width: '80px' }), k.text(r[3], 13, { color: t.muted, width: '110px' })))));
  });
}

// 5. Team member profile (view): Location with a pin, Website with a globe,
// Reports to with a person, Joined with a calendar, Local time with a clock,
// Skills with a tag, SSH key with a key; Message and Edit buttons.
function profileIcons() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Team profile — values in boxes with pin, globe, person, clock, key', 860, 720, T, (k) => {
    const t = k.t;
    const row = (label: string, ic: string, value: string) => lab(k, label, fld(k, { value, lead: ic }), '', true);
    const two = (a: string, b: string) => k.row({ gap: '16px', alignSelf: 'stretch' }, a, b);
    return page(k,
      k.row({ gap: '14px', alignSelf: 'stretch' }, k.avatar('JH', 56), k.col({}, k.text('Jonas Halden', 20, { fontWeight: 700 }), k.text('Staff engineer · Platform', 14, { color: t.muted })), sp(k),
        k.is('button', k.name('Button', sec(k, 'Message', { lead: 'mail', isz: 14 }))), k.is('button', k.name('Button', pri(k, 'Edit', { lead: I.edit, isz: 14 })))),
      hr(k),
      two(row('Location', I.pin, 'Berlin, Germany'), row('Local time', I.clock, '09:42 (UTC+1)')),
      two(row('Website', 'globe', 'halden.dev'), row('Reports to', 'user', 'Maya Lindqvist')),
      two(row('Joined', 'calendar', '14 Oct 2026'), row('Skills', I.tag, 'Go, Kubernetes, Postgres')),
      lab(k, 'SSH key', fld(k, { value: 'ssh-ed25519 AAAAC3Nza…k4f2a jonas@mbp', lead: I.key, font: MONO, size: 13, post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, size: 14 })))] })));
  });
}

// 6. New event (a real form): title, location with a pin, date with a
// calendar, time with a clock, guests with a person, link with a globe, tags
// with a tag; Cancel and Save.
function eventForm() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('New event — real fields with pin, calendar, clock, person, globe, tag', 640, 760, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('New event', 20, { fontWeight: 700 }), sp(k), k.is('maybe', ib(k, 'x', { box: 32 }))),
      k.is('field', k.name('Title', fld(k, { ph: 'Add title', h: 48, size: 18, border: 'none', under: `2px solid ${t.primary}`, caret: true }))),
      lab(k, 'Location', k.is('field', k.name('Input', fld(k, { ph: 'Add a location', lead: I.pin })))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        lab(k, 'Date', k.is('maybe', k.name('Date picker', fld(k, { value: 'Tue, 14 Oct 2026', lead: 'calendar' }))), '', true),
        lab(k, 'Time', k.is('maybe', k.name('Time picker', fld(k, { value: '09:00 – 10:30', lead: I.clock }))), '', true)),
      lab(k, 'Guests', k.is('field', k.name('Input', fld(k, { ph: 'Add guests', lead: 'user' })))),
      lab(k, 'Video link', k.is('field', k.name('Input', fld(k, { ph: 'https://', lead: 'globe' })))),
      lab(k, 'Tags', k.is('field', k.name('Input', fld(k, { ph: 'Add tags', lead: I.tag })))),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save')))));
  });
}

// 7. The same event, viewed: the same icons in the same boxes, now with
// saved values; Edit event, Join meeting and an RSVP control.
function eventDetail() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Event — the same boxes with saved values, read-only', 640, 760, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Design review', 20, { fontWeight: 700 }), sp(k), k.is('maybe', ib(k, 'trash', { box: 32 })), k.is('button', k.name('Button', sec(k, 'Edit event', { h: 32, size: 13, lead: I.edit, isz: 13 })))),
      lab(k, 'Location', fld(k, { value: 'Moscone Center, Room 2010', lead: I.pin })),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        lab(k, 'Date', fld(k, { value: 'Tue, 14 Oct 2026', lead: 'calendar' }), '', true),
        lab(k, 'Time', fld(k, { value: '09:00 – 10:30', lead: I.clock }), '', true)),
      lab(k, 'Guests', fld(k, { value: '12 guests · 9 yes, 3 awaiting', lead: 'user' })),
      lab(k, 'Video link', fld(k, { value: 'meet.northwind.com/dsn-review', lead: 'globe', post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, size: 14 })))] })),
      lab(k, 'Tags', fld(k, { lead: I.tag, pre: [], post: [], value: 'design, quarterly' })),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Going?', 14, { color: t.muted }), k.name('RSVP', k.segmented(['Yes', 'Maybe', 'No'], 0)), sp(k), k.is('button', k.name('Button', pri(k, 'Join meeting', { lead: 'play', isz: 14 })))));
  });
}

// 8. Map: a floating search box with a directions button, a "Search this
// area" pill, zoom + and −, a place card with a pin, and recent places with
// clock icons.
function mapSearch() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Map — floating search, Search this area pill, recent places', 1000, 680, T, (k) => {
    const t = k.t;
    const place = (ic: string, w: string, sub: string) => k.is('maybe', k.name('Recent place', k.row({ height: '48px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch' }, k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: '#f1f3f4', justifyContent: 'center' }, k.icon(ic, 14, t.muted)), k.col({}, k.text(w, 14), k.text(sub, 12, { color: t.muted })))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '380px', padding: '14px', gap: '10px', borderRight: `1px solid ${t.line}` },
        k.is('search', k.name('Search', fld(k, { h: 48, r: 24, ph: 'Search Maps', lead: 'menu', shadow: '0 1px 4px rgba(0,0,0,.2)', border: 'none', trail: 'search', post: [k.box({ width: '1px', height: '24px', backgroundColor: t.line })] }))),
        k.row({ gap: '8px' }, ...['Restaurants', 'Coffee', 'Parking'].map((w) => k.is('maybe', k.name('Category', k.chip(w))))),
        k.text('Recent', 13, { color: t.muted, fontWeight: 600 }),
        place(I.clock, 'Café Nord', 'Torstraße 12, Berlin'), place(I.clock, 'Halden Logistics', 'Friedrichstraße 68'), place(I.pin, 'Home', 'Set once · Kreuzberg'),
        k.name('Place card', k.col({ padding: '12px', gap: '6px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
          k.row({ gap: '8px' }, k.icon(I.pin, 16, '#ea4335'), k.text('Café Nord', 15, { fontWeight: 600 }), k.text('4.6 ★', 13, { color: t.muted })),
          k.text('Open · Closes 18:00', 13, { color: '#188038' }),
          k.row({ gap: '8px' }, k.is('button', k.name('Directions', bx(k, 'Directions', { h: 32, px: 12, r: 999, size: 13, bg: t.primary, fg: '#ffffff', lead: 'arrowRight', isz: 14 }))), k.is('button', k.name('Save', bx(k, 'Save', { h: 32, px: 12, r: 999, size: 13, border: `1px solid ${t.line}`, fg: t.primary, lead: 'star', isz: 14 }))))))),
      k.box({ flexGrow: 1, position: 'relative', backgroundImage: 'linear-gradient(160deg,#e8f0e3,#d4e4f7 55%,#f1ede4)' },
        k.row({ position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)' }, k.is('button', k.name('Search this area', bx(k, 'Search this area', { h: 36, px: 14, r: 999, bg: '#ffffff', fg: t.primary, lead: 'search', isz: 14, shadow: '0 1px 4px rgba(0,0,0,.25)', size: 13 })))),
        k.col({ position: 'absolute', right: '16px', bottom: '24px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,.25)' },
          k.is('maybe', k.name('Zoom in', ib(k, 'plus', { box: 40, color: t.muted, size: 18 }))), k.box({ height: '1px', backgroundColor: t.line, alignSelf: 'stretch' }), k.is('maybe', k.name('Zoom out', ib(k, I.minus, { box: 40, color: t.muted, size: 18 }))))));
  });
}

// 9. Command palette: a real input with a magnifier, rows with icons and
// shortcut keys, and key hints in the footer.
function commandPalette() {
  const T: Theme = { ...themes.dark, bg: '#0b0b0f', field: '#16161c', line: '#2a2a33' };
  return frame('Command palette — input, rows with ⌘ shortcuts, key hints, dark', 900, 600, T, (k) => {
    const t = k.t;
    const item = (ic: string, w: string, keys: string[], on = false) => k.is('maybe', k.name('Command', k.row({ height: '40px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: on ? '#23232b' : 'transparent' }, k.icon(ic, 16, t.muted), k.text(w, 14), sp(k), ...keys.map((x) => bx(k, x, { h: 22, px: 6, r: 4, size: 11, bg: '#23232b', fg: t.muted })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', paddingTop: '60px', backgroundColor: '#050507' },
      k.col({ width: '620px', borderRadius: '14px', border: `1px solid ${t.line}`, backgroundColor: t.field, boxShadow: '0 20px 60px rgba(0,0,0,.6)' },
        k.is('search', k.name('Command input', fld(k, { h: 56, ph: 'Type a command or search…', lead: 'search', size: 16, border: 'none', bg: 'transparent', r: 0, px: 18, post: [bx(k, 'esc', { h: 22, px: 6, r: 4, size: 11, bg: '#23232b', fg: t.muted })], style: { borderBottom: `1px solid ${t.line}` } }))),
        k.col({ padding: '8px', gap: '2px', alignSelf: 'stretch' },
          k.text('Suggestions', 12, { color: t.faint, paddingInline: '12px', paddingBlock: '6px' }),
          item(I.file, 'New document', ['⌘', 'N'], true), item('search', 'Search in files', ['⌘', '⇧', 'F']), item('user', 'Invite teammate', ['G', 'I']),
          k.text('Recent', 12, { color: t.faint, paddingInline: '12px', paddingBlock: '6px' }),
          item(I.clock, 'Q3 planning', []), item(I.clock, 'Brand guidelines', [])),
        k.row({ height: '40px', paddingInline: '14px', gap: '14px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
          k.row({ gap: '4px' }, kbd(k, '↑'), kbd(k, '↓'), k.text('navigate', 12, { color: t.faint })), k.row({ gap: '4px' }, kbd(k, '↵'), k.text('open', 12, { color: t.faint })), sp(k), k.text('⌘K to toggle', 12, { color: t.faint }))));
  });
}

// 10. Search analytics: "Top query" and "Zero-result query" stats shown in
// boxes with a magnifier, a "Last searched 3 hours ago" note, counts, and a
// real "Filter queries" search with the handle drawn up.
function searchAnalytics() {
  const T: Theme = { ...themes.light, primary: '#7c3aed', bg: '#fafafa' };
  return frame('Search analytics — top-query stat boxes with magnifiers', 1000, 600, T, (k) => {
    const t = k.t;
    const stat = (label: string, value: string, sub: string, ic = 'search') => k.col({ flexGrow: 1, flexBasis: '0px', padding: '16px', gap: '8px', borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
      k.text(label, 13, { color: t.muted }), fld(k, { value, lead: ic }), k.text(sub, 12, { color: t.muted }));
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Site search', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Date range', bx(k, 'Last 7 days', { h: 36, px: 12, border: `1px solid ${t.line}`, bg: '#ffffff', lead: 'calendar', trail: 'chevronDown', isz: 14 }))),
        k.is('button', k.name('Button', pri(k, 'Export CSV', { h: 36, lead: I.download, isz: 14 })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        stat('Top query', 'linen shirt', '1,240 searches · Last searched 3 hours ago'),
        stat('Top query with no results', 'petite linen', '86 searches · Last searched 12 minutes ago', M.searchCheck),
        stat('Most clicked result', 'Linen shirt — Sand', '412 clicks · 14 Oct 2026', M.fileSearch)),
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('All queries', 16, { fontWeight: 600 }), sp(k), k.is('search', k.name('Filter', fld(k, { w: '260px', h: 36, ph: 'Filter queries', lead: M.up })))),
      k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
        ...[['linen shirt', '1,240', '18%'], ['wool socks', '980', '22%'], ['petite linen', '86', '0%']].map((r, i) => k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch', borderTop: i ? `1px solid ${t.line}` : 'none' },
          k.row({ gap: '8px', flexGrow: 1 }, k.icon('search', 14, t.faint), k.text(r[0], 14)), k.text(r[1], 14, { width: '120px' }), k.text(r[2], 14, { width: '80px', color: t.muted })))));
  });
}

// 11. Customers table: a sidebar with a "Search ⌘K" nav item, an icon-only
// magnifier button, a real search with a small-circle magnifier, a
// user-search box for the account owner (a filter you pick from), Filter
// and Add customer.
function tableToolbar() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Customers — icon-only search button, small-circle search, ⌘K nav item', 1100, 560, T, (k) => {
    const t = k.t;
    const nav = (ic: string, w: string, on = false, extra = '') => k.is('maybe', k.name('Nav item', k.row({ height: '34px', paddingInline: '10px', gap: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: on ? '#f0fdf4' : 'transparent' }, k.icon(ic, 16, on ? t.primary : t.muted), k.text(w, 14, { color: on ? t.primary : t.text, fontWeight: on ? 600 : 400 }), sp(k), extra)));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '220px', padding: '14px', gap: '2px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        k.text('Fieldnote CRM', 15, { fontWeight: 700, paddingInline: '10px', paddingBlock: '8px' }),
        nav('search', 'Search', false, kbd(k, '⌘K')), nav('home', 'Home'), nav('user', 'Customers', true), nav(I.tag, 'Deals'), nav('settings', 'Settings')),
      page(k,
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Customers', 22, { fontWeight: 700 }), sp(k),
          k.is('button', k.name('Search', ib(k, 'search', { box: 36, border: `1px solid ${t.line}`, color: t.text }))),
          k.is('button', k.name('Button', pri(k, 'Add customer', { h: 36, lead: 'plus', isz: 14 })))),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('search', k.name('Search', fld(k, { w: '280px', h: 36, ph: 'Find a customer', lead: M.small }))),
          k.is('maybe', k.name('Owner filter', fld(k, { w: '200px', h: 36, value: 'Owner: Anyone', lead: M.userSearch, trail: 'chevronDown' }))),
          k.is('button', k.name('Button', bx(k, 'Filter', { h: 36, px: 12, border: `1px solid ${t.line}`, lead: 'filter', isz: 14 })))),
        k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
          ...[['Halden Logistics', 'Jonas Halden', 'Berlin'], ['Atelier Nord', 'Ana Lucía', 'Lyon'], ['Lantern Freight', 'Rafael Ortiz', 'Austin']].map((r, i) => k.row({ height: '48px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: i ? `1px solid ${t.line}` : 'none' },
            k.text(r[0], 14, { width: '240px', fontWeight: 500 }), k.text(r[1], 14, { width: '200px', color: t.muted }), k.row({ gap: '6px' }, k.icon(I.pin, 13, t.faint), k.text(r[2], 13, { color: t.muted })))))));
  });
}

// 12. Search settings: a settings sidebar with a real "Search settings"
// field, a breadcrumb with a magnifier, "Last indexed 3 hours ago" with a
// clock, indexed fields as tags in a box, a provider select, a real
// synonyms textarea with an example placeholder, and Reindex / Save.
function searchSettings() {
  const T: Theme = { ...themes.light, primary: '#0369a1' };
  return frame('Settings › Search — indexed-at box with a clock, tag box, synonyms textarea', 1000, 700, T, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '240px', padding: '16px', gap: '4px', borderRight: `1px solid ${t.line}` },
        k.is('search', k.name('Search', fld(k, { h: 34, size: 13, ph: 'Search settings', lead: 'search' }))),
        ...['General', 'Members', 'Search & indexing', 'Billing'].map((w, i) => k.is('maybe', k.name('Nav item', k.row({ height: '32px', paddingInline: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: i === 2 ? '#f0f9ff' : 'transparent' }, k.text(w, 14, { color: i === 2 ? t.primary : t.text })))))),
      page(k,
        k.row({ gap: '6px' }, k.is('maybe', k.text('Settings', 13, { color: t.muted })), k.icon('chevronRight', 12, t.faint), k.icon('search', 13, t.muted), k.text('Search & indexing', 13)),
        k.row({ alignSelf: 'stretch' }, k.text('Search & indexing', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', sec(k, 'Reindex now', { lead: I.refresh, isz: 14 })))),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          lab(k, 'Last indexed', fld(k, { value: '3 hours ago · 12,480 records', lead: I.clock }), '', true),
          lab(k, 'Provider', k.is('maybe', k.name('Select', fld(k, { value: 'Built-in', trail: 'chevronDown' }))), '', true)),
        lab(k, 'Indexed fields', k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('maybe', k.name('Fields', fld(k, { lead: I.tag, pre: [], post: [k.tag('title', '#0369a1', '#e0f2fe'), k.tag('description', '#0369a1', '#e0f2fe'), k.tag('sku', '#0369a1', '#e0f2fe')], style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', sec(k, 'Edit fields'))))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Synonyms'),
          k.is('field', k.name('Textarea', k.col({ height: '110px', padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, k.text('One group per line, e.g. tee, t-shirt, tshirt', 14, { color: t.faint })))),
          k.text('Changes apply on the next reindex.', 12, { color: t.muted })),
        k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Save changes'))))));
  });
}
