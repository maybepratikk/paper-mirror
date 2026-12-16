// Blind set 25: buttons on hard surfaces. A video player with white icons
// on a gradient, a glass play button, Skip intro and a LIVE pill; a call
// with name pills and muted-mic badges on the tiles; a map with zoom,
// locate and layers controls, price pins, Search this area and a look-
// alike "Updated 2 min ago" pill; an editor with pressed toggles, a split
// Merge button and a size stepper; a phone list with a FAB, avatars and
// unread counts; product cards with hearts on images and sale badges; ×
// buttons beside ✕ status icons; a code screen with Resend inside a
// sentence; a glass hero with glass stat pills beside a glass button;
// disabled buttons of every kind; a dashboard of icon tiles, dots and
// trend pills with an app launcher; a file manager toolbar; links styled
// as words on a sign-in page.
// Written without reading the detector. Only real fields, buttons, eyes and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  player(), call(), map(), prToolbar(), mobileList(), shop(), closers(), codeScreen(), glassHero(), disabled(), dashboard(), files(), signIn(), tracker(), cover(), chooser(), runs(),
];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' }, ...kids);
const MIC_OFF = '<path d="m2 2 20 20" /><path d="M18.9 13A7 7 0 0 0 19 12v-2" /><path d="M5 10v2a7 7 0 0 0 12 5" /><path d="M15 9.3V5a3 3 0 0 0-5.7-1.3" /><path d="M9 9v3a3 3 0 0 0 5.1 2.1" /><path d="M12 19v3" />';
const HAND = '<path d="M18 11V6a2 2 0 0 0-4 0v5" /><path d="M14 10V4a2 2 0 0 0-4 0v6" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8" /><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15" />';
const TARGET = '<circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="M2 12h2" /><path d="M20 12h2" />';
const BOOKMARK = '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />';
const VOLUME = '<path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" />';
const CC = '<rect width="18" height="14" x="3" y="5" rx="2" /><path d="M10 10.5a2 2 0 1 0 0 3" /><path d="M17 10.5a2 2 0 1 0 0 3" />';
const XCIRCLE = '<circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" />';
const FOLDER = '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />';
const MERGE = '<circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M6 21V9a9 9 0 0 0 9 9" />';

// 1. Video player: white icons with no box over a dark gradient (play,
// volume, captions, settings, fullscreen), a 64 px glass play button in
// the middle, an outlined white "Skip intro", a red LIVE pill, an HD
// box, the time, a chapter name and a progress bar.
function player() {
  const T: Theme = { ...themes.dark, bg: '#000000', primary: '#ff0033' };
  return frame('Video player — white icons on a gradient, glass play, Skip intro, LIVE pill, HD box, time', 960, 560, T, (k) => {
    const ctl = (ic: string, n: string) => k.is('maybe', k.name(n, ib(k, ic, { box: 40, size: 22, color: '#ffffff', r: 20 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundImage: 'linear-gradient(160deg,#1e3a5f,#0b1324 60%,#2b1a3a)' },
      k.row({ ...abs(20, 20), gap: '10px' },
        k.row({ height: '28px', gap: '6px', paddingInline: '10px', borderRadius: '4px', backgroundColor: '#ff0033' }, k.dot('#ffffff'), k.text('LIVE', 13, { color: '#ffffff', fontWeight: 700 })),
        k.text('Keynote — Building calm software', 16, { color: '#ffffff', fontWeight: 600 })),
      k.is('button', k.name('Play', k.row({ ...abs(448, 248, 64, 64), justifyContent: 'center', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,.18)', border: '1px solid rgba(255,255,255,.35)', backdropFilter: 'blur(12px)' }, k.icon('play', 26, '#ffffff')))),
      k.is('button', k.name('Button', bx(k, 'Skip intro', { h: 40, px: 18, r: 4, border: '2px solid #ffffff', fg: '#ffffff', bg: 'rgba(0,0,0,.35)', weight: 600, style: { position: 'absolute', right: '24px', bottom: '96px' } }))),
      k.col({ ...abs(0, 440), right: '0px', bottom: '0px', padding: '0 16px 8px', gap: '6px', justifyContent: 'flex-end', backgroundImage: 'linear-gradient(transparent, rgba(0,0,0,.85))' },
        k.box({ height: '4px', alignSelf: 'stretch', borderRadius: '2px', backgroundImage: 'linear-gradient(90deg,#ff0033 34%, rgba(255,255,255,.3) 34%)' }),
        k.row({ gap: '4px', alignSelf: 'stretch' },
          ctl(I.pause, 'Pause'), ctl(I.skipBack, 'Previous'), ctl(VOLUME, 'Volume'),
          k.text('1:24 / 4:05', 13, { color: '#ffffff', fontFamily: MONO, paddingLeft: '8px' }), k.text('·  Why calm wins', 13, { color: '#d1d5db' }), sp(k),
          ctl(CC, 'Captions'),
          k.row({ height: '18px', paddingInline: '4px', borderRadius: '3px', border: '1px solid #ffffff' }, k.text('HD', 10, { color: '#ffffff', fontWeight: 700 })),
          ctl('settings', 'Settings'), ctl(I.maximize, 'Fullscreen'))));
  });
}

// 2. Call: tiles with dark name pills ("Maya Chen") and red muted-mic
// circles in their corners, a "You" tag, a hand-raised badge; the bar has
// round mic / camera / share / hand buttons, a red Leave pill and a
// people count "12" pill.
function call() {
  const T: Theme = { ...themes.dark, bg: '#202124', primary: '#8ab4f8' };
  return frame('Call — dark name pills and muted-mic circles on tiles, round bar buttons, Leave, a 12 people pill', 1100, 680, T, (k) => {
    const name = (w: string) => k.row({ height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: 'rgba(0,0,0,.6)' }, k.text(w, 13, { color: '#ffffff', fontWeight: 500 }));
    const muted = () => k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: '#ea4335', justifyContent: 'center', flexShrink: 0 }, k.icon(MIC_OFF, 14, '#ffffff'));
    const tile = (bg: string, w: string, mic: boolean, extra = '') => k.col({ flexGrow: 1, flexBasis: '0px', height: '250px', borderRadius: '12px', backgroundColor: bg, padding: '12px', justifyContent: 'space-between', position: 'relative' },
      k.row({ alignSelf: 'stretch', gap: '8px' }, extra, sp(k), mic ? muted() : ''), k.row({ alignSelf: 'flex-start' }, name(w)));
    const round = (ic: string, n: string, bg = '#3c4043') => k.is('button', k.name(n, ib(k, ic, { box: 48, r: 24, bg, color: '#ffffff', size: 20 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '16px', gap: '12px' },
      k.row({ gap: '12px', alignSelf: 'stretch' }, tile('#5f6368', 'Maya Chen', true), tile('#3c4043', 'Jo Park', false, k.row({ height: '28px', gap: '6px', paddingInline: '8px', borderRadius: '14px', backgroundColor: '#fbbc04' }, k.icon(HAND, 14, '#202124'), k.text('1', 12, { color: '#202124', fontWeight: 700 })))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, tile('#4a4e51', 'Ana Lucía', true), tile('#174ea6', 'You', false, k.tag('You', '#ffffff', 'rgba(0,0,0,.4)'))),
      sp(k),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.text('10:42  |  Weekly ops sync', 14, { color: '#e8eaed' }), sp(k),
        round(MIC_OFF, 'Mic', '#ea4335'), round(I.image, 'Camera'), round('upload', 'Present'), round(HAND, 'Raise hand'), round('more', 'More'),
        k.is('button', k.name('Leave', bx(k, '', { h: 48, w: '72px', r: 24, bg: '#ea4335', lead: I.phone, isz: 22, ic: '#ffffff' }))), sp(k),
        k.row({ height: '40px', gap: '6px', paddingInline: '14px', borderRadius: '20px', backgroundColor: '#3c4043' }, k.icon('user', 16, '#e8eaed'), k.text('12', 14, { color: '#e8eaed', fontWeight: 600 }))));
  });
}

// 3. Map: a floating search; a white zoom + / − stack, locate and layers
// buttons; price pins (a white "$120", a black chosen "$89"), a blue
// cluster "12"; a white raised "Search this area" button and a white
// raised "Traffic updated 2 min ago" pill drawn the same; a scale bar and
// an attribution.
function map() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Map — zoom / locate / layers, price pins, Search this area vs a look-alike updated pill, scale bar', 1000, 680, T, (k) => {
    const t = k.t;
    const raised = { backgroundColor: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,.3)' };
    const pin = (w: string, l: number, top: number, on = false) => k.is('maybe', k.row({ ...abs(l, top), height: '28px', paddingInline: '10px', borderRadius: '14px', backgroundColor: on ? '#222222' : '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,.25)' }, k.text(w, 13, { color: on ? '#ffffff' : '#222222', fontWeight: 700 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundImage: 'linear-gradient(135deg,#e8f0e3 0%,#dfe9f3 40%,#f1efe6 70%,#e3ecd9 100%)' },
      k.box({ ...abs(0, 330, 1000, 14), backgroundColor: '#fde68a' }), k.box({ ...abs(520, 0, 12, 680), backgroundColor: '#ffffff' }),
      k.row({ ...abs(16, 16), gap: '0px', borderRadius: '24px', ...raised },
        k.is('search', k.name('Search', fld(k, { ph: 'Search Google Maps', lead: 'search', h: 48, r: 24, border: 'none', bg: '#ffffff', style: { width: '360px', alignSelf: 'auto' } }))),
        k.is('maybe', k.name('Directions', ib(k, I.corner, { box: 40, r: 20, color: t.primary, size: 18 })))),
      k.is('button', k.name('Button', bx(k, 'Search this area', { h: 36, px: 16, r: 18, fg: '#1f1f1f', lead: 'search', isz: 14, ic: t.primary, style: { position: 'absolute', left: '420px', top: '80px', ...raised } }))),
      k.row({ ...abs(400, 600), height: '36px', gap: '6px', paddingInline: '16px', borderRadius: '18px', ...raised }, k.icon(I.clock, 14, t.muted), k.text('Traffic updated 2 min ago', 14, { color: '#1f1f1f', fontWeight: 500 })),
      pin('$120', 300, 220), pin('$89', 600, 260, true), pin('$64', 700, 420), pin('$210', 180, 470),
      k.is('maybe', k.row({ ...abs(420, 420, 40, 40), justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary, border: '3px solid #ffffff' }, k.text('12', 13, { color: '#ffffff', fontWeight: 700 }))),
      k.col({ ...abs(944, 500), borderRadius: '8px', ...raised },
        k.is('button', k.name('Zoom in', ib(k, 'plus', { box: 40, size: 18, color: '#3c4043' }))), k.box({ height: '1px', backgroundColor: '#e5e7eb', alignSelf: 'stretch' }),
        k.is('button', k.name('Zoom out', ib(k, I.minus, { box: 40, size: 18, color: '#3c4043' })))),
      k.is('button', k.name('Locate', ib(k, TARGET, { box: 40, r: 8, size: 18, color: t.primary, style: { position: 'absolute', left: '944px', top: '448px', ...raised } }))),
      k.is('maybe', k.name('Layers', k.col({ ...abs(16, 584, 72, 80), justifyContent: 'flex-end', alignItems: 'center', padding: '4px', borderRadius: '8px', border: '2px solid #ffffff', backgroundImage: 'linear-gradient(135deg,#4b6b3a,#2d4a22)', boxShadow: '0 2px 6px rgba(0,0,0,.3)' }, k.icon(I.layers, 14, '#ffffff'), k.text('Layers', 11, { color: '#ffffff', fontWeight: 600 })))),
      k.row({ ...abs(830, 650), gap: '8px' }, k.col({ gap: '2px' }, k.text('500 m', 10, { color: '#3c4043' }), k.box({ width: '60px', height: '4px', borderLeft: '1px solid #3c4043', borderRight: '1px solid #3c4043', borderBottom: '1px solid #3c4043' })), k.text('© OpenStreetMap', 10, { color: '#5f6368' })));
  });
}

// 4. Pull request: a toolbar with pressed Bold / Italic toggles, a size
// stepper (− 14 +), a colour swatch; a review box; a split "Merge pull
// request ▾" green button with a separate chevron part; Close pull
// request; "Saved ✓", an "Editing" badge with a dot, avatars.
function prToolbar() {
  const T: Theme = { ...themes.light, primary: '#1f883d', line: '#d0d7de' };
  return frame('Pull request — pressed toggles, a size stepper, a split Merge ▾ button, Saved ✓, an Editing badge', 960, 600, T, (k) => {
    const t = k.t;
    const tog = (ic: string, on: boolean, n: string) => k.is('maybe', k.name(n, ib(k, ic, { box: 28, r: 6, size: 15, color: t.text, bg: on ? '#ddf4ff' : undefined, border: on ? '1px solid #54aeff' : undefined })));
    return page(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Add retry to webhook sender', 22, { fontWeight: 600 }), k.text('#482', 22, { color: t.muted }), sp(k),
        k.row({ gap: '6px' }, k.dot('#1f883d'), k.text('Editing', 12, { color: '#1a7f37', fontWeight: 600 })),
        k.row({}, av(k, 'MC', '#fde68a', '#92400e', 24), k.box({ marginLeft: '-6px', borderRadius: '999px', border: '2px solid #ffffff' }, av(k, 'JP', '#bfdbfe', '#1e3a8a', 24)))),
      k.col({ alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` },
        k.row({ height: '44px', paddingInline: '8px', gap: '2px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}`, backgroundColor: '#f6f8fa', borderRadius: '8px 8px 0 0' },
          tog(I.bold, true, 'Bold'), tog(I.italic, true, 'Italic'), tog(I.underline, false, 'Underline'), tog(I.link, false, 'Link'),
          k.box({ width: '1px', height: '20px', backgroundColor: t.line, marginInline: '8px' }),
          k.row({ height: '28px', borderRadius: '6px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
            k.is('maybe', k.name('Smaller', ib(k, I.minus, { box: 26, size: 12, color: t.text }))), k.text('14', 13, { width: '24px', textAlign: 'center' }), k.is('maybe', k.name('Bigger', ib(k, 'plus', { box: 26, size: 12, color: t.text })))),
          k.is('maybe', k.name('Colour', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '6px', flexShrink: 0 }, k.box({ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: '#cf222e' })))),
          sp(k), k.row({ gap: '4px' }, k.icon('check', 14, t.muted), k.text('Saved', 12, { color: t.muted }))),
        k.is('field', k.name('Textarea', k.col({ height: '130px', padding: '12px', alignSelf: 'stretch' }, k.text('Looks good. One question on the backoff cap', 14))))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k),
        k.is('button', k.name('Button', sec(k, 'Close pull request', { h: 36, bg: '#f6f8fa', lead: XCIRCLE, isz: 14, ic: '#cf222e' }))),
        k.is('maybe', k.name('Split button', k.row({ height: '36px', borderRadius: '6px', backgroundColor: t.primary, flexShrink: 0 },
          k.is('button', k.name('Button', bx(k, 'Merge pull request', { h: 36, px: 14, fg: '#ffffff', weight: 600, lead: MERGE, isz: 14, r: 0 }))),
          k.box({ width: '1px', height: '36px', backgroundColor: 'rgba(255,255,255,.35)' }),
          k.is('maybe', k.name('Merge options', ib(k, 'chevronDown', { box: 36, size: 14, color: '#ffffff', r: 0 }))))))),
      k.row({ gap: '8px', padding: '12px 16px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#dafbe1', border: '1px solid #aceebb' }, k.icon('check', 16, '#1a7f37'), k.text('All checks have passed · 7 successful checks', 14, { color: '#1a7f37' })));
  });
}

// 5. Phone mail list: a back arrow and ⋮ in the app bar, rows with round
// avatar initials, small solid unread counts, a starred icon; a 56 px FAB
// "+" and an extended "Compose" FAB; a bottom nav with icons and labels
// and a red "3" badge.
function mobileList() {
  const T: Theme = { ...themes.material, primary: '#6750a4' };
  return frame('Phone list — back arrow, avatar initials, unread counts, FAB and extended FAB, bottom nav with a badge', 390, 844, T, (k) => {
    const t = k.t;
    const r = (i: string, bg: string, n: string, s: string, when: string, unread = '') => k.row({ height: '72px', paddingInline: '16px', gap: '14px', alignSelf: 'stretch' },
      av(k, i, bg, '#1d1b20', 40), k.col({ flexGrow: 1, flexBasis: '0px' }, k.text(n, 16, { fontWeight: unread ? 700 : 400 }), k.text(s, 14, { color: t.muted })),
      k.col({ alignItems: 'flex-end', gap: '6px' }, k.text(when, 12, { color: t.muted }), unread ? k.row({ height: '20px', minWidth: '20px', paddingInline: '6px', justifyContent: 'center', borderRadius: '10px', backgroundColor: t.primary }, k.text(unread, 11, { color: '#ffffff', fontWeight: 700 })) : k.icon('star', 16, t.faint)));
    const tab = (ic: string, w: string, on = false, badge = '') => k.is('maybe', k.col({ flexGrow: 1, alignItems: 'center', gap: '4px', position: 'relative' },
      k.row({ width: '64px', height: '32px', justifyContent: 'center', borderRadius: '16px', backgroundColor: on ? '#e8def8' : 'transparent' }, k.icon(ic, 20, t.text)),
      badge ? k.row({ ...abs(38, -2), height: '16px', minWidth: '16px', paddingInline: '4px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#b3261e' }, k.text(badge, 10, { color: '#ffffff', fontWeight: 700 })) : '',
      k.text(w, 12, { fontWeight: on ? 700 : 500 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '64px', paddingInline: '4px', gap: '4px', alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 48, r: 24, size: 22, color: t.text }))), k.text('Clients', 22), sp(k),
        k.is('maybe', k.name('More', ib(k, '<circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" />', { box: 48, r: 24, size: 22, color: t.text })))),
      r('MC', '#ffd8e4', 'Maya Chen', 'Proofs are ready', '10:42', '2'), r('JP', '#d0bcff', 'Jo Park', 'Trucks for Thursday', '09:15', '1'),
      r('AL', '#c4eed0', 'Ana Lucía', 'Thanks!', 'Mon'), r('RO', '#ffdcbe', 'Rafael Ortiz', 'Invoice sent', 'Sun'),
      sp(k),
      k.is('button', k.name('FAB', k.row({ ...abs(310, 600, 56, 56), justifyContent: 'center', borderRadius: '16px', backgroundColor: '#eaddff', boxShadow: '0 3px 6px rgba(0,0,0,.2)' }, k.icon('plus', 24, '#21005d')))),
      k.is('button', k.name('Extended FAB', bx(k, 'Compose', { h: 56, px: 20, r: 16, bg: '#eaddff', fg: '#21005d', lead: I.edit, isz: 20, weight: 600, shadow: '0 3px 6px rgba(0,0,0,.2)', style: { position: 'absolute', left: '16px', top: '668px' } }))),
      k.row({ height: '80px', alignSelf: 'stretch', backgroundColor: '#f3edf7', paddingTop: '12px', alignItems: 'flex-start' }, tab('mail', 'Inbox', true, '3'), tab('user', 'Clients'), tab('calendar', 'Calendar'), tab('settings', 'Settings')));
  });
}

// 6. Shop: product images with a white round heart (one pressed red) and
// a bookmark, a red "−20%" badge and a black "New" badge on the image,
// ratings, colour dots, Add to cart; a sponsored post with like, comment,
// share and save under it.
function shop() {
  const T: Theme = { ...themes.light, primary: '#111111' };
  return frame('Shop — hearts on images, −20% and New badges on images, colour dots, Add to cart, post actions', 1100, 700, T, (k) => {
    const t = k.t;
    const heart = (on: boolean) => k.is('maybe', k.name('Favourite', k.row({ ...abs(196, 12, 36, 36), justifyContent: 'center', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,.2)' }, k.icon('heart', 18, on ? '#e11d48' : '#111111', on ? { fill: '#e11d48' } : {}))));
    const product = (bg: string, badge: string, n: string, price: string, was: string, on: boolean) => k.col({ width: '244px', gap: '10px', flexShrink: 0 },
      k.box({ height: '260px', alignSelf: 'stretch', borderRadius: '12px', backgroundImage: bg, position: 'relative' },
        badge, heart(on)),
      k.row({ gap: '6px' }, ...['#1f2937', '#b45309', '#e5e7eb'].map((c) => k.box({ width: '14px', height: '14px', borderRadius: '999px', backgroundColor: c, border: `1px solid ${t.line}` }))),
      k.text(n, 15, { fontWeight: 600 }), k.row({ gap: '8px' }, k.text(price, 15), was ? k.text(was, 13, { color: t.muted, textDecoration: 'line-through' }) : '', k.text('★ 4.8 (212)', 13, { color: t.muted })),
      k.is('button', k.name('Button', bx(k, 'Add to cart', { h: 40, r: 999, border: `1px solid ${t.text}`, weight: 600, style: { alignSelf: 'stretch' } }))));
    const act = (ic: string, n: string, count = '') => k.is('maybe', k.name(n, k.row({ height: '32px', gap: '6px', paddingInline: '6px', flexShrink: 0 }, k.icon(ic, 20, t.text), count ? k.text(count, 13, { fontWeight: 600 }) : '')));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '28px', gap: '24px', alignItems: 'flex-start' },
      product('linear-gradient(135deg,#f5f5f4,#d6d3d1)', k.row({ ...abs(12, 12), height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#dc2626' }, k.text('−20%', 13, { color: '#ffffff', fontWeight: 700 })), 'Field jacket', '$152', '$190', true),
      product('linear-gradient(135deg,#e7e5e4,#a8a29e)', k.row({ ...abs(12, 12), height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111111' }, k.text('New', 13, { color: '#ffffff', fontWeight: 700 })), 'Wool beanie', '$38', '', false),
      k.col({ width: '440px', gap: '10px', padding: '14px', borderRadius: '12px', border: `1px solid ${t.line}`, flexShrink: 0 },
        k.row({ gap: '10px', alignSelf: 'stretch' }, av(k, 'NW', '#d1fae5', '#065f46', 36), k.col({}, k.text('Northwind Outfitters', 14, { fontWeight: 600 }), k.text('Sponsored', 12, { color: t.muted })), sp(k), k.is('maybe', k.name('Button', bx(k, 'Follow', { h: 32, px: 14, size: 13, bg: '#0095f6', fg: '#ffffff', weight: 600 })))),
        k.box({ height: '300px', alignSelf: 'stretch', borderRadius: '8px', backgroundImage: 'linear-gradient(160deg,#a7f3d0,#0f766e)' }),
        k.row({ gap: '6px', alignSelf: 'stretch' }, act('heart', 'Like', '1.2k'), act(I.quote, 'Comment', '48'), act('send', 'Share'), sp(k), act(BOOKMARK, 'Save')),
        k.text('Winter layers, tested on the Kungsleden.', 14)));
  });
}

// 7. Closers: a banner with a × close, filter chips with ×, a dialog with
// a × in its corner; next to them, look-alikes: a red ✕-in-a-circle on a
// "Payment failed" row, password rules with ✓ and ✕ icons, a grey ✕ on a
// "Cancelled" order status, and "2 × 3 pack" in words.
function closers() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Closers — banner ×, chip ×, dialog × beside ✕ status icons, rule ✕ icons and a Cancelled ✕', 1000, 720, T, (k) => {
    const t = k.t;
    const chip = (w: string) => k.is('maybe', k.row({ height: '32px', gap: '6px', paddingLeft: '12px', paddingRight: '6px', borderRadius: '16px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', flexShrink: 0 }, k.text(w, 13, { color: '#1e40af' }), k.is('maybe', k.name('Remove', ib(k, 'x', { box: 20, r: 10, size: 12, color: '#1e40af' })))));
    const rule = (ok: boolean, w: string) => k.row({ gap: '8px' }, k.icon(ok ? 'check' : 'x', 14, ok ? '#16a34a' : '#dc2626'), k.text(w, 13, { color: ok ? '#166534' : '#991b1b' }));
    const order = (no: string, what: string, st: string) => k.row({ height: '56px', paddingInline: '14px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      st === 'failed' ? k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: '#fee2e2', justifyContent: 'center', flexShrink: 0 }, k.icon('x', 14, '#dc2626'))
        : st === 'cancelled' ? k.row({ width: '28px', height: '28px', borderRadius: '999px', border: `1px solid ${t.line}`, justifyContent: 'center', flexShrink: 0 }, k.icon('x', 14, t.muted))
          : k.row({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: '#dcfce7', justifyContent: 'center', flexShrink: 0 }, k.icon('check', 14, '#16a34a')),
      k.col({ flexGrow: 1 }, k.text(no, 14, { fontWeight: 600 }), k.text(what, 12, { color: t.muted })), k.text(st === 'failed' ? 'Payment failed' : st === 'cancelled' ? 'Cancelled' : 'Delivered', 13, { color: t.muted }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '44px', paddingInline: '20px', gap: '10px', alignSelf: 'stretch', backgroundColor: '#1e293b' }, k.text('We updated our terms on Dec 1.', 14, { color: '#ffffff' }), k.is('maybe', k.name('Link', k.text('Read them', 14, { color: '#93c5fd', textDecoration: 'underline' }))), sp(k), k.is('button', k.name('Close', ib(k, 'x', { box: 28, size: 16, color: '#ffffff' })))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '24px', alignItems: 'flex-start' },
        k.col({ width: '480px', gap: '14px' },
          k.text('Orders', 22, { fontWeight: 700 }),
          k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' }, chip('Status: Open'), chip('Last 30 days'), k.is('maybe', k.name('Link', k.text('Clear all', 13, { color: t.primary, fontWeight: 500 })))),
          k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
            order('#5512', '2 × 3 pack socks', 'failed'), order('#5509', 'Field jacket', 'cancelled'), order('#5502', 'Wool beanie', 'delivered'))),
        k.col({ width: '400px', padding: '24px', gap: '14px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 20px 50px rgba(0,0,0,.2)', border: `1px solid ${t.line}` },
          k.row({ alignSelf: 'stretch' }, k.text('Change password', 18, { fontWeight: 700 }), sp(k), k.is('button', k.name('Close', ib(k, 'x', { box: 32, r: 8, size: 18, color: t.muted })))),
          lab(k, 'New password', k.is('password', k.name('Input/Password', fld(k, { value: '••••••••', post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
          k.col({ gap: '6px' }, rule(true, 'At least 8 characters'), rule(false, 'One number'), rule(false, 'One symbol')),
          k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Update password')))))));
  });
}

// 8. Verify email: a back arrow in the header, six code boxes, "Didn't get
// it? Resend code" with Resend as words in the sentence, a greyed "Resend
// in 0:42", the masked address in bold, Verify, "Use a different email".
function codeScreen() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Verify email — back arrow, code boxes, Resend code inside a sentence, a greyed Resend in 0:42, Verify', 420, 760, T, (k) => {
    const t = k.t;
    const digit = (d: string, focus = false) => k.is('maybe', k.name('Digit', k.row({ width: '48px', height: '56px', justifyContent: 'center', borderRadius: '10px', border: focus ? `2px solid ${t.primary}` : `1px solid ${t.line}`, flexShrink: 0 }, d ? k.text(d, 22, { fontWeight: 600 }) : '')));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '16px 24px', gap: '16px' },
      k.row({ height: '44px', alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 40, r: 20, size: 20, color: t.text }))), sp(k), k.text('Step 2 of 3', 13, { color: t.muted })),
      k.text('Check your email', 26, { fontWeight: 700 }),
      k.row({ gap: '4px', flexWrap: 'wrap', alignSelf: 'stretch' }, k.text('We sent a code to', 15, { color: t.muted }), k.text('m•••@acme.com', 15, { fontWeight: 700 })),
      k.row({ gap: '8px', alignSelf: 'stretch', justifyContent: 'space-between' }, digit('4'), digit('8'), digit('1'), digit('', true), digit(''), digit('')),
      k.row({ gap: '4px' }, k.text('Didn’t get it?', 14, { color: t.muted }), k.is('maybe', k.name('Link', k.text('Resend code', 14, { color: t.primary, fontWeight: 600 })))),
      k.row({ gap: '6px' }, k.icon(I.clock, 14, t.faint), k.text('Resend in 0:42', 14, { color: t.faint })),
      sp(k),
      k.is('button', k.name('Button', pri(k, 'Verify', { h: 48, style: { alignSelf: 'stretch' } }))),
      k.row({ alignSelf: 'stretch', justifyContent: 'center' }, k.is('maybe', k.name('Link', k.text('Use a different email', 14, { color: t.muted, fontWeight: 500 })))));
  });
}

// 9. Hero on a gradient: a glass card with Get started (white) and Watch
// demo (glass) buttons; three glass pills drawn like Watch demo but
// holding stats ("4.9 ★ rating", "10k+ teams", "SOC 2"); App Store and
// Google Play badges; a glass nav with Log in.
function glassHero() {
  const T: Theme = { ...themes.dark, primary: '#ffffff' };
  return frame('Glass hero — glass Watch demo button beside glass stat pills drawn the same, store badges', 1100, 720, T, (k) => {
    const glass = { backgroundColor: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.28)', backdropFilter: 'blur(16px)' };
    const pill = (w: string, lead?: string) => bx(k, w, { h: 44, px: 18, r: 22, fg: '#ffffff', lead, isz: 16, style: glass });
    const store = (top: string, bottom: string) => k.is('maybe', k.row({ height: '48px', paddingInline: '14px', gap: '10px', borderRadius: '10px', backgroundColor: '#000000', border: '1px solid #4b5563', flexShrink: 0 }, k.icon(I.download, 20, '#ffffff'), k.col({}, k.text(top, 10, { color: '#d1d5db' }), k.text(bottom, 16, { color: '#ffffff', fontWeight: 600 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'center', gap: '28px', backgroundImage: 'radial-gradient(circle at 20% 20%,#f472b6,transparent 45%),radial-gradient(circle at 80% 30%,#60a5fa,transparent 45%),linear-gradient(160deg,#4c1d95,#0f172a)' },
      k.row({ height: '64px', paddingInline: '20px', gap: '24px', marginTop: '20px', borderRadius: '32px', width: '900px', ...glass },
        k.text('Northstar', 18, { color: '#ffffff', fontWeight: 800 }), sp(k), ...['Product', 'Pricing', 'Customers'].map((w) => k.is('maybe', k.text(w, 14, { color: '#e5e7eb' }))),
        k.is('button', k.name('Button', bx(k, 'Log in', { h: 40, px: 18, r: 20, fg: '#ffffff', style: glass })))),
      k.col({ width: '760px', padding: '40px', gap: '22px', alignItems: 'center', borderRadius: '28px', ...glass },
        k.text('Plan the week in one place', 48, { color: '#ffffff', fontWeight: 800 }),
        para(k, 'Calendars, tasks and notes that stay in sync with your team.', 18, { color: '#e5e7eb' }),
        k.row({ gap: '12px' },
          k.is('button', k.name('Button', bx(k, 'Get started', { h: 44, px: 22, r: 22, bg: '#ffffff', fg: '#111827', weight: 700 }))),
          k.is('button', k.name('Button', pill('Watch demo', 'play')))),
        k.row({ gap: '12px' }, pill('4.9 ★ rating'), pill('10k+ teams', 'user'), pill('SOC 2', I.shield))),
      k.row({ gap: '12px' }, store('Download on the', 'App Store'), store('Get it on', 'Google Play')));
  });
}

// 10. Disabled things: a faded primary, a grey disabled Continue, a faded
// outlined Export, faded icon buttons, a faded split button, a faded
// link, a disabled FAB; beside each its enabled twin.
function disabled() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Disabled — faded and grey buttons, icon buttons, a split button, a link and a FAB beside enabled twins', 900, 640, T, (k) => {
    const t = k.t;
    const off = (html: string) => k.name('Button/Disabled', html);
    const pair = (l: string, on: string, dis: string) => k.row({ gap: '16px', alignSelf: 'stretch', height: '56px', borderTop: `1px solid ${t.line}` }, k.text(l, 13, { color: t.muted, width: '160px' }), on, dis);
    const split = (fade: boolean) => k.row({ height: '36px', borderRadius: '6px', backgroundColor: '#1f883d', flexShrink: 0, ...(fade ? { opacity: 0.45 } : {}) }, bx(k, 'Merge', { h: 36, px: 14, fg: '#ffffff', weight: 600, r: 0 }), k.box({ width: '1px', height: '36px', backgroundColor: 'rgba(255,255,255,.35)' }), ib(k, 'chevronDown', { box: 32, size: 14, color: '#ffffff', r: 0 }));
    return page(k,
      k.text('Button states', 22, { fontWeight: 700 }),
      k.col({ alignSelf: 'stretch' },
        pair('Primary', k.is('button', k.name('Button', pri(k, 'Save'))), off(pri(k, 'Save', { style: { opacity: 0.4 } }))),
        pair('Grey disabled', k.is('button', k.name('Button', pri(k, 'Continue'))), off(bx(k, 'Continue', { h: 40, px: 16, bg: '#e5e7eb', fg: '#9ca3af', weight: 600 }))),
        pair('Outlined', k.is('button', k.name('Button', sec(k, 'Export', { lead: I.download, isz: 14 }))), off(sec(k, 'Export', { lead: I.download, isz: 14, fg: '#d1d5db', ic: '#d1d5db', border: '1px solid #f3f4f6' }))),
        pair('Icon buttons', k.row({ gap: '6px' }, k.is('maybe', ib(k, 'trash', { box: 36, border: `1px solid ${t.line}`, color: t.text })), k.is('maybe', ib(k, 'copy', { box: 36, border: `1px solid ${t.line}`, color: t.text }))),
          k.row({ gap: '6px' }, off(ib(k, 'trash', { box: 36, border: '1px solid #f3f4f6', color: '#d1d5db' })), off(ib(k, 'copy', { box: 36, border: '1px solid #f3f4f6', color: '#d1d5db' })))),
        pair('Split', k.is('maybe', split(false)), off(split(true))),
        pair('Link', k.is('maybe', k.name('Link', k.text('View invoice', 14, { color: t.primary, fontWeight: 500 }))), off(k.text('View invoice', 14, { color: '#93c5fd', fontWeight: 500 }))),
        pair('FAB', k.is('button', k.name('FAB', ib(k, 'plus', { box: 56, r: 16, bg: t.primary, color: '#ffffff', size: 24, shadow: '0 3px 6px rgba(0,0,0,.2)' }))), off(ib(k, 'plus', { box: 56, r: 16, bg: '#e5e7eb', color: '#9ca3af', size: 24 })))));
  });
}

// 11. Dashboard: stat cards with tinted icon tiles and green / red trend
// pills, a status list with coloured dots, avatar initials, a features
// list with decorative icon tiles; an app launcher grid of 56 px app
// icons; Export and New report.
function dashboard() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Dashboard — icon tiles in stat cards, trend pills, status dots, avatar initials, feature tiles, app launcher', 1100, 760, T, (k) => {
    const t = k.t;
    const tile = (ic: string, fg: string, bg: string, size = 40) => k.row({ width: `${size}px`, height: `${size}px`, borderRadius: '10px', backgroundColor: bg, justifyContent: 'center', flexShrink: 0 }, k.icon(ic, Math.round(size / 2.2), fg));
    const stat = (ic: string, fg: string, bg: string, l: string, n: string, trend: string, up: boolean) => k.col({ padding: '18px', gap: '12px', flexGrow: 1, flexBasis: '0px', borderRadius: '12px', border: `1px solid ${t.line}` },
      k.row({ alignSelf: 'stretch' }, tile(ic, fg, bg), sp(k), k.row({ height: '24px', paddingInline: '8px', borderRadius: '12px', backgroundColor: up ? '#dcfce7' : '#fee2e2' }, k.text(trend, 12, { color: up ? '#166534' : '#991b1b', fontWeight: 600 }))),
      k.text(l, 13, { color: t.muted }), k.text(n, 26, { fontWeight: 700 }));
    const svc = (n: string, c: string, s: string) => k.row({ height: '40px', gap: '10px', alignSelf: 'stretch' }, k.dot(c), k.text(n, 14, { flexGrow: 1 }), k.text(s, 12, { color: t.muted }));
    const app = (ic: string, bg: string, n: string) => k.is('maybe', k.col({ width: '72px', gap: '6px', alignItems: 'center', flexShrink: 0 }, k.row({ width: '56px', height: '56px', borderRadius: '14px', backgroundImage: bg, justifyContent: 'center' }, k.icon(ic, 26, '#ffffff')), k.text(n, 12)));
    return page(k,
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Overview', 24, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', sec(k, 'Export', { h: 36, lead: I.download, isz: 14 }))), k.is('button', k.name('Button', pri(k, 'New report', { h: 36 })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        stat('user', '#2563eb', '#dbeafe', 'Active users', '8,204', '+12%', true), stat(I.cart, '#16a34a', '#dcfce7', 'Orders', '1,129', '+4%', true), stat('heart', '#e11d48', '#ffe4e6', 'Churned', '38', '−9%', false)),
      k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ padding: '18px', gap: '4px', flexGrow: 1, flexBasis: '0px', borderRadius: '12px', border: `1px solid ${t.line}` },
          k.text('Services', 15, { fontWeight: 600, paddingBottom: '6px' }), svc('API', '#22c55e', 'Operational'), svc('Webhooks', '#f59e0b', 'Degraded'), svc('Dashboard', '#22c55e', 'Operational'),
          k.row({ gap: '8px', paddingTop: '8px' }, av(k, 'MC'), av(k, 'JP', '#bfdbfe', '#1e3a8a'), k.text('on call', 13, { color: t.muted }))),
        k.col({ padding: '18px', gap: '14px', flexGrow: 1, flexBasis: '0px', borderRadius: '12px', border: `1px solid ${t.line}` },
          k.text('What you get', 15, { fontWeight: 600 }),
          ...[['send', 'Instant payouts', 'Money lands the same day.'], [I.shield, 'Fraud checks', 'Every order is screened.'], [I.history, 'Full history', 'Seven years of records.']].map(([ic, h, p]) => k.row({ gap: '12px', alignSelf: 'stretch' }, tile(ic, '#7c3aed', '#ede9fe', 36), k.col({}, k.text(h, 14, { fontWeight: 600 }), k.text(p, 13, { color: t.muted }))))),
        k.col({ padding: '18px', gap: '14px', width: '280px', borderRadius: '12px', border: `1px solid ${t.line}` },
          k.text('Apps', 15, { fontWeight: 600 }),
          k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' }, app('mail', 'linear-gradient(135deg,#60a5fa,#2563eb)', 'Mail'), app('calendar', 'linear-gradient(135deg,#f87171,#dc2626)', 'Calendar'), app(I.file, 'linear-gradient(135deg,#34d399,#059669)', 'Docs'), app(I.image, 'linear-gradient(135deg,#fbbf24,#d97706)', 'Photos'), app(I.grid, 'linear-gradient(135deg,#a78bfa,#7c3aed)', 'Sheets'), app('settings', 'linear-gradient(135deg,#9ca3af,#4b5563)', 'Admin')))));
  });
}

// 12. File manager: back / forward arrows with no box, a breadcrumb,
// outlined icon buttons (new folder, sort), a grid / list toggle, Upload;
// a selection bar with "3 selected" and download / move / delete icons;
// rows with tinted file-type tiles.
function files() {
  const T: Theme = { ...themes.light, primary: '#0061fe' };
  return frame('File manager — boxless back / forward, outlined icon buttons, a view toggle, a selection bar, file-type tiles', 1000, 620, T, (k) => {
    const t = k.t;
    const ftile = (ic: string, fg: string, bg: string) => k.row({ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: bg, justifyContent: 'center', flexShrink: 0 }, k.icon(ic, 18, fg));
    const r = (sel: boolean, tileHtml: string, n: string, mod: string, size: string) => k.row({ height: '52px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: sel ? '#eff6ff' : 'transparent' },
      k.is('maybe', k.row({ width: '18px', height: '18px', borderRadius: '4px', border: sel ? 'none' : `1px solid ${t.faint}`, backgroundColor: sel ? t.primary : 'transparent', justifyContent: 'center', flexShrink: 0 }, sel ? k.icon('check', 12, '#ffffff') : '')),
      tileHtml, k.text(n, 14, { flexGrow: 1 }), k.text(mod, 13, { color: t.muted, width: '140px' }), k.text(size, 13, { color: t.muted, width: '80px' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '16px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Back', k.icon('arrowLeft', 20, t.text))), k.is('maybe', k.name('Forward', k.icon('arrowRight', 20, t.faint))),
        k.row({ gap: '6px', paddingLeft: '8px' }, k.is('maybe', k.text('All files', 15, { color: t.muted })), k.icon('chevronRight', 14, t.faint), k.text('Brand 2027', 15, { fontWeight: 600 })), sp(k),
        k.is('maybe', k.name('New folder', ib(k, FOLDER, { box: 36, border: `1px solid ${t.line}`, color: t.text }))), k.is('maybe', k.name('Sort', ib(k, I.swap, { box: 36, border: `1px solid ${t.line}`, color: t.text }))),
        k.row({ padding: '2px', gap: '2px', borderRadius: '8px', backgroundColor: '#f3f4f6' }, k.is('maybe', ib(k, I.grid, { box: 32, r: 6, color: t.muted })), k.is('maybe', ib(k, I.alignL, { box: 32, r: 6, bg: '#ffffff', color: t.text, shadow: '0 1px 2px rgba(0,0,0,.12)' }))),
        k.is('button', k.name('Button', pri(k, 'Upload', { h: 36, lead: 'upload', isz: 14 })))),
      k.row({ height: '48px', paddingInline: '16px', gap: '6px', alignSelf: 'stretch', backgroundColor: '#1e293b' },
        k.text('3 selected', 14, { color: '#ffffff', fontWeight: 600 }), sp(k),
        ...[['Download', I.download], ['Move', FOLDER], ['Delete', 'trash']].map(([n, ic]) => k.is('maybe', k.name(n, ib(k, ic, { box: 34, size: 16, color: '#ffffff' })))),
        k.is('maybe', k.name('Clear', ib(k, 'x', { box: 34, size: 16, color: '#94a3b8' })))),
      r(true, ftile(I.file, '#dc2626', '#fee2e2'), 'brand-guide.pdf', 'Dec 2', '2.4 MB'),
      r(true, ftile(I.image, '#d97706', '#fef3c7'), 'hero-photo.jpg', 'Dec 1', '5.1 MB'),
      r(true, ftile(I.grid, '#16a34a', '#dcfce7'), 'budget.xlsx', 'Nov 28', '88 KB'),
      r(false, ftile(FOLDER, '#2563eb', '#dbeafe'), 'Logos', 'Nov 20', '—'));
  });
}

// 13. Sign in: "Forgot password?" as words beside the Password label,
// "Don't have an account? Sign up", Terms and Privacy inside a sentence,
// a footer of links, "or" between rules; Continue with Google and Sign in.
function signIn() {
  const T: Theme = { ...themes.light, primary: '#18181b' };
  return frame('Sign in — Forgot password? and Sign up as words, links in a sentence, a footer of links', 480, 820, T, (k) => {
    const t = k.t;
    const link = (w: string, o: object = {}) => k.is('maybe', k.name('Link', k.text(w, 13, { color: t.text, textDecoration: 'underline', ...o })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px', gap: '16px' },
      k.text('Welcome back', 26, { fontWeight: 700 }),
      k.row({ gap: '4px' }, k.text('Don’t have an account?', 14, { color: t.muted }), k.is('maybe', k.name('Link', k.text('Sign up', 14, { fontWeight: 600 })))),
      k.is('button', k.name('Button', sec(k, 'Continue with Google', { h: 44, lead: 'globe', isz: 16, style: { alignSelf: 'stretch' } }))),
      k.row({ gap: '10px', alignSelf: 'stretch' }, hr(k), k.text('or', 12, { color: t.muted }), hr(k)),
      lab(k, 'Email', k.is('email', k.name('Input', fld(k, { ph: 'you@company.com', h: 44 })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.row({ alignSelf: 'stretch' }, k.label('Password'), sp(k), k.is('maybe', k.name('Link', k.text('Forgot password?', 13, { color: t.muted, fontWeight: 500 })))),
        k.is('password', k.name('Input/Password', fld(k, { value: '••••••••••', h: 44, post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
      k.checkbox('Keep me signed in'),
      k.is('button', k.name('Button', pri(k, 'Sign in', { h: 44, style: { alignSelf: 'stretch' } }))),
      k.row({ gap: '4px', flexWrap: 'wrap', alignSelf: 'stretch' }, k.text('By signing in you agree to our', 12, { color: t.muted }), link('Terms', { fontSize: '12px' }), k.text('and', 12, { color: t.muted }), link('Privacy Policy', { fontSize: '12px' })),
      sp(k),
      k.row({ gap: '16px', alignSelf: 'stretch', justifyContent: 'center' }, link('Help', { textDecoration: 'none', color: t.muted }), link('Status', { textDecoration: 'none', color: t.muted }), link('Contact', { textDecoration: 'none', color: t.muted }), k.text('© 2026 Acme', 13, { color: t.faint })));
  });
}

// 14. Order page: a checkout stepper drawn as a run of worded pills
// ("Cart", "Shipping", "Payment" solid as the current step); an order
// tracker as a run of outlined status pills ending in a solid "Shipped";
// a chart legend of outlined pills ending in a solid "Total"; Track
// package and Contact support.
function tracker() {
  const T: Theme = { ...themes.light, primary: '#4338ca' };
  return frame('Order — a stepper, a status run and a legend each drawn as worded pills ending in a solid one', 960, 640, T, (k) => {
    const t = k.t;
    const out = (w: string, lead?: string) => bx(k, w, { h: 36, px: 14, r: 18, border: `1px solid ${t.line}`, lead, isz: 14, ic: '#16a34a' });
    const solid = (w: string, lead?: string) => bx(k, w, { h: 36, px: 14, r: 18, bg: t.primary, fg: '#ffffff', weight: 600, lead, isz: 14 });
    const arrow = () => k.icon('chevronRight', 14, t.faint);
    return page(k,
      k.row({ gap: '8px' }, k.is('maybe', out('Cart', 'check')), arrow(), k.is('maybe', out('Shipping', 'check')), arrow(), solid('Payment'), arrow(), bx(k, 'Review', { h: 36, px: 14, r: 18, fg: t.faint })),
      k.text('Order #5512', 24, { fontWeight: 700 }),
      k.col({ padding: '20px', gap: '16px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
        k.row({ alignSelf: 'stretch' }, k.text('Arriving Thursday', 16, { fontWeight: 600 }), sp(k), k.text('UPS · 1Z999AA10123456784', 13, { color: t.muted, fontFamily: MONO })),
        k.row({ gap: '8px' }, out('Ordered', 'check'), k.box({ width: '24px', height: '2px', backgroundColor: '#16a34a' }), out('Packed', 'check'), k.box({ width: '24px', height: '2px', backgroundColor: '#16a34a' }), solid('Shipped', I.train), k.box({ width: '24px', height: '2px', backgroundColor: t.line }), bx(k, 'Delivered', { h: 36, px: 14, r: 18, fg: t.faint, border: `1px dashed ${t.line}` })),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Contact support', { h: 40, px: 14, border: `1px solid ${t.line}` }))), k.is('button', k.name('Button', bx(k, 'Track package', { h: 40, px: 16, bg: '#111827', fg: '#ffffff', weight: 600 }))))),
      k.col({ padding: '20px', gap: '14px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
        k.text('Spend this year', 15, { fontWeight: 600 }),
        k.row({ gap: '8px', alignItems: 'flex-end', height: '100px' }, ...[40, 70, 55, 90, 65, 80].map((h) => k.box({ width: '48px', height: `${h}px`, borderRadius: '4px 4px 0 0', backgroundImage: `linear-gradient(${t.primary} 50%, #a5b4fc 50%)` }))),
        k.row({ gap: '8px' }, bx(k, 'Clothing', { h: 32, px: 12, r: 16, size: 13, border: `1px solid ${t.line}`, lead: '<rect width="20" height="20" x="2" y="2" rx="4" fill="#4338ca" />', isz: 10 }), bx(k, 'Outdoor', { h: 32, px: 12, r: 16, size: 13, border: `1px solid ${t.line}`, lead: '<rect width="20" height="20" x="2" y="2" rx="4" fill="#a5b4fc" />', isz: 10 }), bx(k, 'Total $1,284', { h: 32, px: 12, r: 16, size: 13, bg: '#111827', fg: '#ffffff', weight: 600 }))));
  });
}

// 15. Profile cover: an "Edit cover" dark glass button on the photo and a
// "Photo: Ana Lucía" credit pill drawn the same; a listing photo with a
// "Superhost" white pill, a "1 / 5" counter, white round arrows and a
// heart; a gradient upgrade banner with a white Upgrade beside a white
// "3 days left" pill.
function cover() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Buttons on photos — Edit cover vs a credit pill drawn the same, carousel arrows, 1 / 5, Upgrade vs 3 days left', 1000, 760, T, (k) => {
    const t = k.t;
    const dark = { backgroundColor: 'rgba(0,0,0,.55)', backdropFilter: 'blur(8px)' };
    const white = { backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,.2)' };
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px', gap: '20px' },
      k.box({ height: '220px', alignSelf: 'stretch', borderRadius: '14px', position: 'relative', backgroundImage: 'linear-gradient(120deg,#0ea5e9,#6366f1 50%,#f43f5e)' },
        k.row({ ...abs(16, 176), height: '32px', gap: '6px', paddingInline: '12px', borderRadius: '16px', ...dark }, k.icon(I.image, 14, '#ffffff'), k.text('Photo: Ana Lucía', 13, { color: '#ffffff', fontWeight: 500 })),
        k.is('button', k.name('Button', bx(k, 'Edit cover', { h: 32, px: 12, r: 16, size: 13, fg: '#ffffff', lead: I.image, isz: 14, style: { position: 'absolute', right: '16px', top: '176px', ...dark } })))),
      k.row({ gap: '20px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ width: '440px', gap: '10px' },
          k.box({ height: '300px', alignSelf: 'stretch', borderRadius: '14px', position: 'relative', backgroundImage: 'linear-gradient(160deg,#fcd34d,#b45309)' },
            k.row({ ...abs(12, 12), height: '28px', paddingInline: '10px', borderRadius: '14px', ...white }, k.text('Superhost', 13, { fontWeight: 600 })),
            k.is('maybe', k.name('Favourite', k.row({ ...abs(396, 12, 32, 32), justifyContent: 'center' }, k.icon('heart', 22, '#ffffff')))),
            k.is('button', k.name('Previous', k.row({ ...abs(12, 134, 32, 32), justifyContent: 'center', borderRadius: '999px', ...white }, k.icon('arrowLeft', 14, '#111827')))),
            k.is('button', k.name('Next', k.row({ ...abs(396, 134, 32, 32), justifyContent: 'center', borderRadius: '999px', ...white }, k.icon('arrowRight', 14, '#111827')))),
            k.row({ ...abs(380, 260), height: '24px', paddingInline: '8px', borderRadius: '12px', ...dark }, k.text('1 / 5', 12, { color: '#ffffff', fontWeight: 600 }))),
          k.row({ alignSelf: 'stretch' }, k.text('Cabin in Sintra', 15, { fontWeight: 600 }), sp(k), k.text('★ 4.92', 14))),
        k.col({ flexGrow: 1, padding: '24px', gap: '14px', borderRadius: '14px', backgroundImage: 'linear-gradient(135deg,#7c3aed,#db2777)' },
          k.row({ alignSelf: 'flex-start', height: '28px', paddingInline: '12px', borderRadius: '14px', ...white }, k.text('Pro trial · 3 days left', 13, { fontWeight: 600 })),
          k.text('Keep your custom domains', 22, { color: '#ffffff', fontWeight: 700 }),
          para(k, 'Upgrade before Friday to keep acme.com and your analytics.', 14, { color: '#f5f3ff' }),
          k.row({ gap: '10px' }, k.is('button', k.name('Button', bx(k, 'Upgrade', { h: 40, px: 18, r: 20, bg: '#ffffff', fg: '#111827', weight: 700 }))),
            k.is('maybe', k.name('Link', k.text('Compare plans', 14, { color: '#ffffff', fontWeight: 600, textDecoration: 'underline' })))))));
  });
}

// 16. Account chooser: two saved accounts as bordered rows (avatar, name,
// email) each ending in a solid round →; "Use another account" opens an
// email field with its own solid →; Privacy and Help as words.
function chooser() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Account chooser — bordered account rows ending in a solid →, an email field with its own →', 480, 680, T, (k) => {
    const t = k.t;
    const go = () => ib(k, 'arrowRight', { box: 32, r: 16, bg: t.primary, color: '#ffffff', size: 16 });
    const acct = (i: string, bg: string, n: string, e: string) => k.is('maybe', k.name('Account', k.row({ height: '64px', paddingInline: '14px', gap: '12px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
      av(k, i, bg, '#1f2937', 36), k.col({ flexGrow: 1 }, k.text(n, 15, { fontWeight: 500 }), k.text(e, 13, { color: t.muted })), k.is('maybe', go()))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px 32px', gap: '14px' },
      k.text('Choose an account', 24, { fontWeight: 600 }), k.text('to continue to Ledger', 15, { color: t.muted, paddingBottom: '10px' }),
      acct('MC', '#fde68a', 'Maya Chen', 'maya@acme.com'),
      acct('MC', '#bfdbfe', 'Maya Chen', 'maya.chen@gmail.com'),
      k.text('Use another account', 14, { fontWeight: 600, paddingTop: '10px' }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('email', k.name('Input', fld(k, { ph: 'Email', h: 44, r: 12, style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Next', ib(k, 'arrowRight', { box: 44, r: 22, bg: t.primary, color: '#ffffff', size: 18 })))),
      sp(k),
      k.row({ gap: '20px', alignSelf: 'stretch' }, k.is('maybe', k.name('Link', k.text('Privacy', 13, { color: t.muted }))), k.is('maybe', k.name('Link', k.text('Help', 13, { color: t.muted }))), sp(k), k.text('English (UK)', 13, { color: t.muted })));
  });
}

// 17. Deploys: each row has a solid status pill of button size whose words
// start with a verb ("Deploy failed", "Approve to deploy", "Build
// passing", "Review required"), beside real Re-run, Approve and Review
// buttons; a Deploy now at the top.
function runs() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Deploys — solid verb-worded status pills of button size beside real Re-run / Approve / Review', 1000, 520, T, (k) => {
    const t = k.t;
    const status = (w: string, bg: string) => bx(k, w, { h: 32, px: 12, r: 6, size: 13, bg, fg: '#ffffff', weight: 600 });
    const r = (title: string, meta: string, st: string, ...acts: string[]) => k.row({ height: '64px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
      k.col({ width: '360px' }, k.text(title, 14, { fontWeight: 600 }), k.text(meta, 12, { color: t.muted, fontFamily: MONO })), k.row({ width: '200px' }, st), sp(k), ...acts);
    const out = (w: string) => k.is('button', k.name('Button', bx(k, w, { h: 32, px: 12, size: 13, border: `1px solid ${t.line}` })));
    const solid = (w: string) => k.is('button', k.name('Button', bx(k, w, { h: 32, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 })));
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Deploys', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', pri(k, 'Deploy now', { h: 36 })))),
      k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '10px' },
        k.row({ height: '36px', paddingInline: '16px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#f9fafb', borderRadius: '10px 10px 0 0' }, k.text('Commit', 12, { width: '360px', color: t.muted, fontWeight: 600 }), k.text('Status', 12, { width: '200px', color: t.muted, fontWeight: 600 })),
        r('main · Fix rounding in totals', 'a41f9c2 · 4 min ago', status('Deploy failed', '#dc2626'), out('View logs'), out('Re-run')),
        r('main · Webhook retries', '9be21d0 · 12 min ago', status('Approve to deploy', '#d97706'), solid('Approve')),
        r('release/2.4 · Bump version', '17c0e88 · 1 h ago', status('Build passing', '#16a34a'), out('View logs')),
        r('feat/csv · CSV export', 'e0d4b31 · 3 h ago', status('Review required', '#7c3aed'), solid('Review'))));
  });
}
