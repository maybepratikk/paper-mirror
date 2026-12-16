// Blind set 27: things placed by hand. Real buttons placed absolutely (a
// FAB, a × in a card corner, Skip, Back to top, a chat launcher, a "New
// messages" pill, Search this area, carousel arrows over images, a play
// button over a video, Edit cover, a camera button on an avatar, Share
// on a whiteboard) beside badges and labels placed the same way (unread
// counts on icons, New / Sale / Pro ribbons, a LIVE chip, durations, a
// discount sticker, photo credits, "You are here", a chart tooltip,
// multiplayer cursor names). Then pills in a column where each pill IS an
// action: Install / Open / Update, Accept / Decline, Join.
// Written without reading the detector. Only real fields, buttons and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  feed(), cards(), onboarding(), article(), mapSearch(), videos(), cover(), navBadges(), product(), appStore(), invites(), communities(), whiteboard(), chart(), hints(),
];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
// A small coloured label: counts, ribbons, chips.
const badge = (k: K, words: string, bg: string, fg = '#ffffff', style: object = {}, o: { h?: number, size?: number, r?: number } = {}) =>
  k.row({ height: `${o.h ?? 20}px`, minWidth: `${o.h ?? 20}px`, paddingInline: '6px', justifyContent: 'center', borderRadius: `${o.r ?? 999}px`, backgroundColor: bg, flexShrink: 0, ...style }, k.text(words, o.size ?? 11, { color: fg, fontWeight: 700, lineHeight: `${(o.h ?? 20) - 4}px` }));
const CHAT = '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />';
const CAMERA = '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" />';
const UP = '<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />';
const DOWN = '<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />';
const CURSOR = '<path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z" fill="currentColor" />';
const HAND = '<path d="M18 11V6a2 2 0 0 0-4 0v5" /><path d="M14 10V4a2 2 0 0 0-4 0v6" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8" /><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15" />';
const SQUARE = '<rect width="18" height="18" x="3" y="3" rx="2" />';
const TEXT_T = '<path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" />';

// 1. Feed: a composer in the flow; a "New posts ↑" pill placed over the
// feed; a FAB placed bottom-right with a dark "New post" label placed
// beside it; an unread count placed on the bell.
function feed() {
  return frame('Feed — New posts pill and a FAB placed by hand, a dark label beside the FAB, an unread count on the bell', 480, 820, themes.light, (k) => {
    const t = k.t;
    const post = (a: string, c: string, n: string, words: string) => k.col({ gap: '10px', padding: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.row({ gap: '10px' }, av(k, a, c, '#ffffff', 36), k.col({}, k.text(n, 14, { fontWeight: 600 }), k.text('2 h', 12, { color: t.muted }))), para(k, words, 14, { color: t.text }),
      k.box({ height: '160px', alignSelf: 'stretch', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg,#fde68a,#fca5a5)' }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
      k.row({ height: '56px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Home', 18, { fontWeight: 700 }), sp(k),
        k.box({ position: 'relative', flexShrink: 0 }, k.is('maybe', k.name('Notifications', ib(k, 'bell', { box: 40, r: 20, size: 20, color: t.text }))), k.name('Badge', badge(k, '12', '#ef4444', '#ffffff', { position: 'absolute', left: '22px', top: '2px', border: '2px solid #ffffff' })))),
      k.row({ gap: '10px', padding: '12px 16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, av(k, 'ME', '#c7d2fe', '#3730a3', 36),
        k.is('field', k.name('Input', fld(k, { ph: 'What’s happening?', border: 'none', bg: '#f3f4f6', r: 20, style: { flexGrow: 1, alignSelf: 'auto' } }))),
        k.is('button', k.name('Button', pri(k, 'Post', { h: 36, r: 18, px: 16 })))),
      post('JP', '#db2777', 'Jo Park', 'Sunrise run along the river. 10 km before coffee.'),
      post('AL', '#059669', 'Ana Lucía', 'New studio, who dis.'),
      k.is('button', k.name('New posts', bx(k, '6 new posts', { h: 36, px: 14, r: 18, bg: t.primary, fg: '#ffffff', weight: 600, size: 13, lead: UP, isz: 14, shadow: '0 4px 10px rgba(0,0,0,.2)', style: { position: 'absolute', left: '170px', top: '140px' } }))),
      k.row({ ...abs(250, 744), height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('New post', 12, { color: '#ffffff', fontWeight: 500 })),
      k.is('button', k.name('FAB', k.row({ ...abs(400, 730, 56, 56), justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary, boxShadow: '0 4px 12px rgba(0,0,0,.25)' }, k.icon('plus', 24, '#ffffff')))));
  });
}

// 2. Shop cards: a promo card with a × placed in its corner; product
// cards with New / Sale ribbons placed on the image; a plan card with a
// "Pro" corner tag; Add to cart in each card.
function cards() {
  return frame('Shop cards — a × pinned in a promo card corner, New / Sale ribbons and a Pro tag placed by hand, Add to cart', 1100, 620, themes.light, (k) => {
    const t = k.t;
    const productCard = (img: string, ribbon: string, n: string, p: string) => k.col({ flexGrow: 1, flexBasis: '0px', gap: '10px' },
      k.box({ height: '220px', alignSelf: 'stretch', borderRadius: '12px', backgroundImage: img, position: 'relative' }, ribbon),
      k.text(n, 15, { fontWeight: 600 }), k.text(p, 14, { color: t.muted }),
      k.is('button', k.name('Button', sec(k, 'Add to cart', { h: 40, style: { alignSelf: 'stretch' } }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '20px' },
      k.row({ alignSelf: 'stretch', padding: '20px 24px', gap: '16px', borderRadius: '14px', backgroundColor: '#fef3c7', position: 'relative' },
        k.col({ gap: '4px' }, k.text('Free shipping this week', 17, { fontWeight: 700, color: '#78350f' }), k.text('On every order over $50. Ends Sunday.', 14, { color: '#92400e' })), sp(k),
        k.is('button', k.name('Button', bx(k, 'Shop now', { h: 40, px: 16, bg: '#78350f', fg: '#ffffff', weight: 600, style: { marginRight: '32px' } }))),
        k.is('button', k.name('Close', ib(k, 'x', { box: 32, r: 16, size: 16, color: '#92400e', style: { position: 'absolute', right: '8px', top: '8px' } })))),
      k.row({ gap: '20px', alignSelf: 'stretch' },
        productCard('linear-gradient(135deg,#e0e7ff,#a5b4fc)', badge(k, 'New', '#111827', '#ffffff', { position: 'absolute', left: '12px', top: '12px' }, { h: 26, size: 12, r: 6 }), 'Linen shirt', '$68'),
        productCard('linear-gradient(135deg,#fee2e2,#fca5a5)', badge(k, 'Sale −30%', '#dc2626', '#ffffff', { position: 'absolute', left: '12px', top: '12px' }, { h: 26, size: 12, r: 6 }), 'Canvas tote', '$24'),
        k.col({ flexGrow: 1, flexBasis: '0px', gap: '12px', padding: '20px', borderRadius: '12px', border: `2px solid ${t.primary}`, position: 'relative' },
          badge(k, 'PRO', t.primary, '#ffffff', { position: 'absolute', right: '0px', top: '0px', borderRadius: '0 10px 0 10px' }, { h: 26, size: 12, r: 0 }),
          k.text('Studio membership', 16, { fontWeight: 700 }), k.text('$12 / month', 22, { fontWeight: 700 }), para(k, 'Early access to drops, free returns and members-only prices.', 14), sp(k),
          k.is('button', k.name('Button', pri(k, 'Join Studio', { style: { alignSelf: 'stretch' } }))))));
  });
}

// 3. Onboarding: "Skip" pinned top-right, a coloured "Step 1 of 4" label
// pinned top-left, a hint placed under the art, and Get started.
function onboarding() {
  return frame('Onboarding — Skip pinned top-right, a coloured step label pinned top-left, a placed hint, Get started', 420, 820, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', padding: '96px 28px 32px', gap: '18px', alignItems: 'center' },
      badge(k, 'Step 1 of 4', '#ede9fe', '#6d28d9', { position: 'absolute', left: '20px', top: '24px' }, { h: 28, size: 12 }),
      k.is('button', k.name('Skip', bx(k, 'Skip', { h: 36, px: 16, r: 18, bg: '#f3f4f6', fg: t.text, weight: 600, style: { position: 'absolute', right: '20px', top: '20px' } }))),
      k.box({ width: '280px', height: '280px', borderRadius: '40px', backgroundImage: 'linear-gradient(135deg,#ddd6fe,#a5b4fc)' }),
      k.row({ ...abs(120, 400), height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#111827' }, k.text('Swipe to continue', 12, { color: '#ffffff' })),
      k.box({ height: '28px' }),
      k.text('Plan your week in minutes', 24, { fontWeight: 700, textAlign: 'center', whiteSpace: 'normal' }),
      para(k, 'Drag tasks onto your calendar and we’ll find the time.', 15, { textAlign: 'center' }),
      sp(k),
      k.is('button', k.name('Button', pri(k, 'Get started', { h: 52, r: 26, style: { alignSelf: 'stretch' } }))),
      k.is('maybe', k.name('Link', k.text('I already have an account', 14, { color: t.muted, fontWeight: 500 }))));
  });
}

// 4. Article: a sticky "Back to top" pill and a round chat launcher placed
// bottom-right, a white greeting bubble placed beside the launcher, a red
// "1" placed on it; a newsletter field and Subscribe in the flow.
function article() {
  return frame('Article — Back to top pill and chat launcher placed bottom-right, a greeting bubble and a count on the launcher', 1000, 760, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', padding: '40px 180px', gap: '16px' },
      k.text('Engineering', 13, { color: t.primary, fontWeight: 600 }),
      k.text('How we cut build times in half', 32, { fontWeight: 800, whiteSpace: 'normal' }),
      k.row({ gap: '8px' }, av(k, 'RK', '#d1fae5', '#065f46', 28), k.text('Ravi Kumar · Dec 2 · 6 min read', 13, { color: t.muted })),
      para(k, 'Our monorepo grew to 1,400 packages. Every pull request rebuilt the world, and engineers waited eleven minutes on average. This is how we got that number under five.', 16, { color: t.text, lineHeight: '26px' }),
      para(k, 'The first win was caching. We moved build outputs to a shared store keyed by the hash of their inputs, so a package nobody touched never rebuilt.', 16, { color: t.text, lineHeight: '26px' }),
      k.col({ gap: '10px', padding: '20px', borderRadius: '12px', backgroundColor: '#f9fafb', alignSelf: 'stretch' }, k.text('Get the next post in your inbox', 15, { fontWeight: 600 }),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('email', k.name('Input', fld(k, { ph: 'you@example.com', style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', pri(k, 'Subscribe'))))),
      k.is('button', k.name('Back to top', bx(k, 'Back to top', { h: 36, px: 14, r: 18, bg: '#ffffff', border: `1px solid ${t.line}`, size: 13, lead: UP, isz: 14, shadow: '0 2px 8px rgba(0,0,0,.12)', style: { position: 'absolute', right: '96px', bottom: '28px' } }))),
      k.is('maybe', k.name('Greeting', k.col({ ...abs(640, 560, 260), padding: '12px 14px', gap: '2px', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 4px 16px rgba(0,0,0,.15)' }, k.text('Hi! 👋 Questions about Turbo?', 14, { fontWeight: 600 }), k.text('We usually reply in a few minutes.', 13, { color: t.muted })))),
      k.is('button', k.name('Chat', k.row({ ...abs(920, 680, 56, 56), justifyContent: 'center', borderRadius: '999px', backgroundColor: '#111827', boxShadow: '0 4px 12px rgba(0,0,0,.25)' }, k.icon(CHAT, 24, '#ffffff')))),
      badge(k, '1', '#ef4444', '#ffffff', { position: 'absolute', left: '960px', top: '676px', border: '2px solid #ffffff' }));
  });
}

// 5. Map: a search field placed at the top, "Search this area" placed in
// the middle, a dark "You are here" label placed beside a blue dot, a
// green "Open now" pill placed on a place card that is placed too, and
// a side list in the flow with Directions buttons.
function mapSearch() {
  const T: Theme = { ...themes.light, primary: '#1a73e8' };
  return frame('Map — search and Search this area placed by hand, a You are here label, an Open now pill, Directions', 1100, 680, T, (k) => {
    const t = k.t;
    const raised = { backgroundColor: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,.25)' };
    const place = (n: string, m: string) => k.col({ gap: '8px', padding: '14px 0', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.text(n, 15, { fontWeight: 600 }), k.text(m, 13, { color: t.muted }),
      k.row({ gap: '8px' }, k.is('button', k.name('Button', bx(k, 'Directions', { h: 32, px: 12, r: 16, bg: t.primary, fg: '#ffffff', size: 13, weight: 600, lead: I.corner, isz: 14 }))), k.is('maybe', k.name('Button', bx(k, 'Save', { h: 32, px: 12, r: 16, border: `1px solid ${t.line}`, size: 13 })))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ width: '340px', alignSelf: 'stretch', padding: '20px', gap: '4px', borderRight: `1px solid ${t.line}` },
        k.text('Coffee near you', 18, { fontWeight: 700 }), place('Blue Bottle', '4.6 ★ · 0.3 mi · Closes 6 PM'), place('Ritual Roasters', '4.4 ★ · 0.6 mi · Closes 7 PM'), place('Sightglass', '4.7 ★ · 0.9 mi · Closes 5 PM')),
      k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundImage: 'linear-gradient(135deg,#e8f0e3,#dfe9f3 50%,#f1efe6)' },
        k.box({ ...abs(0, 300, 760, 12), backgroundColor: '#ffffff' }), k.box({ ...abs(380, 0, 12, 680), backgroundColor: '#fde68a' }),
        k.is('search', k.name('Search', fld(k, { ph: 'Search coffee', lead: 'search', h: 44, r: 22, border: 'none', bg: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,.25)', style: { position: 'absolute', left: '20px', top: '20px', width: '320px' } }))),
        k.is('button', k.name('Button', bx(k, 'Search this area', { h: 36, px: 16, r: 18, fg: '#1f1f1f', lead: 'search', isz: 14, ic: t.primary, style: { position: 'absolute', left: '300px', top: '84px', ...raised } }))),
        k.box({ ...abs(300, 400, 16, 16), borderRadius: '999px', backgroundColor: t.primary, border: '3px solid #ffffff', boxShadow: '0 0 0 6px rgba(26,115,232,.2)' }),
        k.row({ ...abs(326, 396), height: '24px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#202124' }, k.text('You are here', 12, { color: '#ffffff', fontWeight: 500 })),
        k.col({ ...abs(480, 470, 240), padding: '12px', gap: '6px', borderRadius: '12px', ...raised },
          k.box({ height: '80px', alignSelf: 'stretch', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg,#d6d3d1,#a8a29e)', position: 'relative' },
            badge(k, 'Open now', '#16a34a', '#ffffff', { position: 'absolute', left: '8px', top: '8px' }, { h: 22, size: 11 })),
          k.text('Blue Bottle', 14, { fontWeight: 600 }), k.text('0.3 mi · $$', 12, { color: t.muted }))));
  });
}

// 6. Videos: thumbnails in a grid, a featured one with a round play button
// placed in the middle, a red LIVE chip and grey durations placed on the
// thumbnails, a "4K" tag, and Subscribe.
function videos() {
  const T: Theme = { ...themes.dark, bg: '#0f0f0f', primary: '#ff0033' };
  return frame('Videos — play button placed over a video, LIVE chip, durations and a 4K tag placed on thumbnails, Subscribe', 1100, 680, T, (k) => {
    const t = k.t;
    const thumb = (img: string, extra: string, title: string, meta: string) => k.col({ flexGrow: 1, flexBasis: '0px', gap: '8px' },
      k.box({ height: '150px', alignSelf: 'stretch', borderRadius: '10px', backgroundImage: img, position: 'relative' }, extra),
      k.text(title, 14, { color: '#f1f1f1', fontWeight: 600, whiteSpace: 'normal' }), k.text(meta, 12, { color: '#aaaaaa' }));
    const dur = (w: string) => badge(k, w, 'rgba(0,0,0,.8)', '#ffffff', { position: 'absolute', right: '8px', bottom: '8px' }, { h: 20, size: 12, r: 4 });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 32px', gap: '20px' },
      k.row({ gap: '14px', alignSelf: 'stretch' }, av(k, 'NS', '#ff0033', '#ffffff', 48), k.col({}, k.text('Northstar Studio', 18, { color: '#f1f1f1', fontWeight: 700 }), k.text('412K subscribers', 13, { color: '#aaaaaa' })), sp(k),
        k.is('button', k.name('Button', bx(k, 'Subscribe', { h: 36, px: 16, r: 18, bg: '#f1f1f1', fg: '#0f0f0f', weight: 600 })))),
      k.row({ gap: '20px', alignSelf: 'stretch' },
        k.box({ width: '620px', height: '348px', flexShrink: 0, borderRadius: '14px', backgroundImage: 'linear-gradient(135deg,#1e3a8a,#be185d)', position: 'relative' },
          badge(k, 'LIVE', '#ff0033', '#ffffff', { position: 'absolute', left: '14px', top: '14px' }, { h: 24, size: 12, r: 4 }),
          k.is('button', k.name('Play', k.row({ ...abs(278, 142, 64, 64), justifyContent: 'center', borderRadius: '999px', backgroundColor: 'rgba(0,0,0,.6)' }, k.icon('play', 28, '#ffffff')))),
          k.row({ ...abs(14, 306), height: '28px', gap: '6px', paddingInline: '10px', borderRadius: '14px', backgroundColor: 'rgba(0,0,0,.6)' }, k.icon('user', 14, '#ffffff'), k.text('2.1K watching', 12, { color: '#ffffff', fontWeight: 600 }))),
        k.col({ flexGrow: 1, gap: '10px' }, k.text('Up next', 15, { color: '#f1f1f1', fontWeight: 700 }),
          ...[['Studio tour 2026', '12:04'], ['Lighting on a budget', '8:41']].map(([n, d]) => k.row({ gap: '10px', alignSelf: 'stretch' },
            k.box({ width: '168px', height: '94px', borderRadius: '8px', backgroundImage: 'linear-gradient(135deg,#374151,#111827)', position: 'relative', flexShrink: 0 }, dur(d)),
            k.col({ gap: '4px' }, k.text(n, 14, { color: '#f1f1f1', fontWeight: 600 }), k.text('Northstar · 3 days ago', 12, { color: '#aaaaaa' })))))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        thumb('linear-gradient(135deg,#065f46,#111827)', dur('24:10'), 'Color grading basics', '120K views'),
        thumb('linear-gradient(135deg,#7c2d12,#111827)', [badge(k, '4K', '#ffffff', '#0f0f0f', { position: 'absolute', left: '8px', top: '8px' }, { h: 20, size: 11, r: 4 }), dur('9:58')].join(''), 'Shooting in fog', '48K views'),
        thumb('linear-gradient(135deg,#4c1d95,#111827)', dur('31:02'), 'Q&A: gear and money', '22K views')));
  });
}

// 7. Profile cover: Edit cover placed over the banner, a "Photo by" credit
// placed on it, a round camera button placed on the avatar, a green dot
// placed on the avatar, and Edit profile / Share in the flow.
function cover() {
  return frame('Profile — Edit cover over a banner, a photo credit, a camera button and a dot placed on the avatar, Edit profile', 1000, 560, themes.light, (k) => {
    const t = k.t;
    const dark = { backgroundColor: 'rgba(0,0,0,.55)' };
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.box({ height: '220px', alignSelf: 'stretch', backgroundImage: 'linear-gradient(120deg,#0ea5e9,#6366f1 60%,#a855f7)', position: 'relative', flexShrink: 0 },
        k.row({ ...abs(16, 16), height: '26px', paddingInline: '10px', borderRadius: '13px', ...dark }, k.text('Photo by Ana Lucía', 12, { color: '#ffffff' })),
        k.is('button', k.name('Button', bx(k, 'Edit cover', { h: 34, px: 12, r: 17, size: 13, fg: '#ffffff', lead: CAMERA, isz: 14, style: { position: 'absolute', right: '16px', top: '172px', ...dark } })))),
      k.row({ paddingInline: '40px', gap: '20px', alignSelf: 'stretch', alignItems: 'flex-end', marginTop: '-48px' },
        k.box({ position: 'relative', flexShrink: 0 },
          av(k, 'MC', '#fde68a', '#92400e', 112),
          k.box({ ...abs(84, 84, 20, 20), borderRadius: '999px', backgroundColor: '#22c55e', border: '3px solid #ffffff' }),
          k.is('button', k.name('Change photo', k.row({ ...abs(76, 0, 36, 36), justifyContent: 'center', borderRadius: '999px', backgroundColor: '#111827', border: '2px solid #ffffff' }, k.icon(CAMERA, 16, '#ffffff'))))),
        k.col({ gap: '2px', paddingBottom: '6px' }, k.row({ gap: '8px' }, k.text('Maya Chen', 24, { fontWeight: 700 }), badge(k, 'Verified', '#dbeafe', '#1d4ed8', {}, { h: 22, size: 11 })), k.text('Design lead at Acme · San Francisco', 14, { color: t.muted })),
        sp(k),
        k.row({ gap: '8px', paddingBottom: '8px' }, k.is('button', k.name('Button', sec(k, 'Share', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Edit profile', { h: 36 }))))),
      k.row({ gap: '24px', padding: '24px 40px', alignSelf: 'stretch' }, ...[['1,204', 'Followers'], ['312', 'Following'], ['48', 'Shots']].map(([n, w]) => k.col({}, k.text(n, 18, { fontWeight: 700 }), k.text(w, 13, { color: t.muted })))));
  });
}

// 8. App bar: ghost icon buttons with red counts placed on them, a purple
// "Beta" tag placed on a nav word, a "3" placed on the avatar, a search
// field and New project.
function navBadges() {
  return frame('App bar — counts placed on icon buttons, a Beta tag placed on a nav word, a count on the avatar, New project', 1200, 420, themes.light, (k) => {
    const t = k.t;
    const icn = (ic: string, n: string, count: string) => k.box({ position: 'relative', flexShrink: 0 }, k.is('maybe', k.name(n, ib(k, ic, { box: 40, r: 8, size: 20, color: t.text }))),
      count ? badge(k, count, '#ef4444', '#ffffff', { position: 'absolute', left: '22px', top: '0px' }, { h: 18, size: 10 }) : '');
    const nav = (w: string, on = false, extra = '') => k.box({ position: 'relative', flexShrink: 0 }, k.is('maybe', k.name('Nav', k.row({ height: '36px', paddingInline: '12px', borderRadius: '8px', backgroundColor: on ? '#f3f4f6' : 'transparent' }, k.text(w, 14, { fontWeight: 500, color: on ? t.text : t.muted })))), extra);
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '64px', paddingInline: '20px', gap: '6px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Relay', 18, { fontWeight: 800, paddingRight: '16px' }), nav('Projects', true), nav('Inbox'), nav('Reports', false, badge(k, 'Beta', '#7c3aed', '#ffffff', { position: 'absolute', right: '-14px', top: '-6px' }, { h: 18, size: 10 })), sp(k),
        k.is('search', k.name('Search', fld(k, { ph: 'Search', lead: 'search', w: '240px', h: 36, bg: '#f9fafb' }))),
        icn('mail', 'Messages', '3'), icn('bell', 'Notifications', '12'), icn(I.cart, 'Cart', ''),
        k.box({ position: 'relative', flexShrink: 0, marginLeft: '6px' }, av(k, 'MC', '#fde68a', '#92400e', 32), badge(k, '3', '#2563eb', '#ffffff', { position: 'absolute', left: '20px', top: '-6px' }, { h: 18, size: 10 }))),
      k.col({ padding: '28px 32px', gap: '16px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Projects', 24, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', pri(k, 'New project', { h: 36, lead: 'plus', isz: 14 })))),
        k.row({ gap: '16px', alignSelf: 'stretch' }, ...['Website refresh', 'Mobile app', 'Q1 brand'].map((w) => k.col({ flexGrow: 1, flexBasis: '0px', gap: '6px', padding: '16px', borderRadius: '10px', border: `1px solid ${t.line}` }, k.text(w, 15, { fontWeight: 600 }), k.text('Updated today', 13, { color: t.muted }))))));
  });
}

// 9. Product page: a round −50% sticker and a "Best seller" ribbon placed
// on the photo, a quantity stepper, a coupon field with Apply, Buy now
// and Add to wishlist.
function product() {
  return frame('Product — a round −50% sticker and a ribbon placed on the photo, coupon field with Apply, Buy now', 1100, 640, themes.warm, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '40px' },
      k.box({ width: '480px', height: '560px', flexShrink: 0, borderRadius: '16px', backgroundImage: 'linear-gradient(135deg,#f5f5f4,#d6d3d1)', position: 'relative' },
        k.row({ ...abs(380, 24, 76, 76), justifyContent: 'center', borderRadius: '999px', backgroundColor: '#dc2626', transform: 'rotate(-12deg)' }, k.text('−50%', 20, { color: '#ffffff', fontWeight: 800, fontFamily: 'Inter, Arial, sans-serif' })),
        badge(k, 'Best seller', '#1c1917', '#ffffff', { position: 'absolute', left: '0px', top: '28px', borderRadius: '0 6px 6px 0' }, { h: 30, size: 13, r: 0 })),
      k.col({ flexGrow: 1, gap: '16px' },
        k.text('Stoneware pour-over set', 30, { fontWeight: 700, whiteSpace: 'normal' }),
        k.row({ gap: '10px' }, k.text('$34', 24, { fontWeight: 700, color: '#dc2626' }), k.text('$68', 18, { color: t.muted, textDecoration: 'line-through' })),
        para(k, 'Hand-thrown in Portland. Dripper, carafe and two cups.', 15),
        k.col({ gap: '6px' }, k.label('Quantity'), k.row({ height: '40px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
          k.is('maybe', k.name('Decrease', ib(k, I.minus, { box: 40, size: 14, color: t.text }))), k.text('1', 15, { width: '32px', textAlign: 'center' }), k.is('maybe', k.name('Increase', ib(k, 'plus', { box: 40, size: 14, color: t.text }))))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Gift card or code'), k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Enter code', style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', sec(k, 'Apply'))))),
        sp(k),
        k.is('button', k.name('Button', pri(k, 'Buy now', { h: 48, style: { alignSelf: 'stretch' } }))),
        k.is('button', k.name('Button', sec(k, 'Add to wishlist', { h: 48, lead: 'heart', isz: 16, style: { alignSelf: 'stretch' } })))));
  });
}

// 10. App store: a list where each row ends in a soft blue pill that IS
// the action: GET, OPEN, UPDATE, GET. A small "In-app purchases" note
// under two of them.
function appStore() {
  const T: Theme = { ...themes.ios, bg: '#ffffff' };
  return frame('App store list — each row ends in a GET / OPEN / UPDATE pill that is the action, In-app purchases notes', 420, 760, T, (k) => {
    const t = k.t;
    const app = (bg: string, n: string, c: string, act: string, iap: boolean) => k.row({ gap: '12px', alignSelf: 'stretch', padding: '12px 0', borderBottom: `1px solid ${t.line}` },
      k.box({ width: '60px', height: '60px', borderRadius: '14px', backgroundImage: bg, flexShrink: 0 }),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(n, 16, { fontWeight: 600 }), k.text(c, 13, { color: t.muted })),
      k.col({ gap: '2px', alignItems: 'center', flexShrink: 0 }, k.is('button', k.name('Button', bx(k, act, { h: 32, px: 18, r: 16, bg: '#eef0f6', fg: '#007aff', weight: 700, size: 14 }))), iap ? k.text('In-app purchases', 9, { color: t.muted }) : ''));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px' },
      k.text('Top free apps', 26, { fontWeight: 700, paddingBottom: '8px' }),
      k.is('search', k.name('Search', fld(k, { ph: 'Games, apps, stories and more', lead: 'search', h: 36, r: 10, border: 'none', bg: '#eeeef0' }))),
      app('linear-gradient(135deg,#34d399,#059669)', 'Sprout', 'Plant care', 'GET', true),
      app('linear-gradient(135deg,#60a5fa,#1d4ed8)', 'Tideline', 'Weather', 'OPEN', false),
      app('linear-gradient(135deg,#f472b6,#be185d)', 'Pocket Synth', 'Music', 'UPDATE', true),
      app('linear-gradient(135deg,#fbbf24,#d97706)', 'Ledger', 'Finance', 'GET', false),
      app('linear-gradient(135deg,#a78bfa,#6d28d9)', 'Nightjar', 'Sleep', 'GET', true));
  });
}

// 11. Invitations: each row has a coloured "Pending" / "Expires soon"
// status pill and its own Decline / Accept buttons.
function invites() {
  return frame('Invitations — a status pill per row, and Decline / Accept per row', 900, 520, themes.light, (k) => {
    const t = k.t;
    const inv = (a: string, c: string, team: string, by: string, st: string, sc: string, sb: string) => k.row({ gap: '14px', alignSelf: 'stretch', padding: '16px 0', borderBottom: `1px solid ${t.line}` },
      av(k, a, c, '#ffffff', 40), k.col({ gap: '2px' }, k.text(team, 15, { fontWeight: 600 }), k.text(`Invited by ${by}`, 13, { color: t.muted })), sp(k),
      badge(k, st, sb, sc, {}, { h: 24, size: 12 }),
      k.is('button', k.name('Button', sec(k, 'Decline', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Accept', { h: 36 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '4px' },
      k.text('Invitations', 24, { fontWeight: 700, paddingBottom: '8px' }),
      inv('AC', '#2563eb', 'Acme Design', 'Maya Chen', 'Pending', '#92400e', '#fef3c7'),
      inv('NW', '#059669', 'Northwind Ops', 'Jo Park', 'Expires soon', '#b91c1c', '#fee2e2'),
      inv('LU', '#7c3aed', 'Lumen Labs', 'Ana Lucía', 'Pending', '#92400e', '#fef3c7'));
  });
}

// 12. Communities: rows each with a Join pill in the community's own
// colour, as wide as its word, down a column; one row already "Joined".
function communities() {
  return frame('Communities — Join pills each in their own colour down a column, one Joined', 760, 560, themes.light, (k) => {
    const t = k.t;
    const com = (bg: string, n: string, m: string, act: string) => k.row({ gap: '14px', alignSelf: 'stretch', padding: '14px 0', borderBottom: `1px solid ${t.line}` },
      k.box({ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: bg, flexShrink: 0 }),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(n, 15, { fontWeight: 600 }), k.text(m, 13, { color: t.muted })), act);
    const join = (c: string) => k.is('button', k.name('Button', bx(k, 'Join', { h: 32, px: 16, r: 16, bg: c, fg: '#ffffff', weight: 600, size: 13 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '4px' },
      k.row({ alignSelf: 'stretch', paddingBottom: '8px' }, k.text('Discover communities', 22, { fontWeight: 700 }), sp(k), k.is('search', k.name('Search', fld(k, { ph: 'Find a community', lead: 'search', w: '240px', h: 36 })))),
      com('#f97316', 'r/espresso', '412K members · Coffee', join('#f97316')),
      com('#2563eb', 'r/typography', '210K members · Design', join('#2563eb')),
      com('#16a34a', 'r/houseplants', '1.2M members · Home', k.is('maybe', k.name('Button', bx(k, 'Joined', { h: 32, px: 16, r: 16, border: `1px solid ${t.line}`, size: 13, weight: 600, lead: 'check', isz: 14 })))),
      com('#db2777', 'r/synthesizers', '96K members · Music', join('#db2777')),
      com('#7c3aed', 'r/sleep', '58K members · Health', join('#7c3aed')));
  });
}

// 13. Whiteboard: everything placed by hand. Sticky notes, coloured name
// pills beside cursors, a comment pin with a count, zoom controls, a tool
// bar, and Share.
function whiteboard() {
  return frame('Whiteboard — all placed by hand: stickies, cursor name pills, a comment pin, zoom, tools, Share', 1200, 720, themes.light, (k) => {
    const t = k.t;
    const sticky = (l: number, top: number, c: string, w: string) => k.col({ ...abs(l, top, 180, 160), padding: '14px', borderRadius: '4px', backgroundColor: c, boxShadow: '0 2px 4px rgba(0,0,0,.12)' }, k.text(w, 15, { whiteSpace: 'normal' }));
    const cursor = (l: number, top: number, c: string, n: string) => [k.icon(CURSOR, 20, c, { position: 'absolute', left: `${l}px`, top: `${top}px`, color: c }),
      k.row({ ...abs(l + 14, top + 18), height: '22px', paddingInline: '8px', borderRadius: '11px', backgroundColor: c }, k.text(n, 12, { color: '#ffffff', fontWeight: 600 }))].join('');
    const tool = (ic: string, n: string, on = false) => k.is('maybe', k.name(n, ib(k, ic, { box: 40, r: 10, size: 18, color: on ? '#ffffff' : t.text, bg: on ? t.primary : undefined })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundColor: '#f8f9fb', backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '20px 20px' },
      k.row({ ...abs(16, 16), height: '44px', paddingInline: '14px', gap: '10px', borderRadius: '10px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,.12)' }, k.text('Q1 retro', 15, { fontWeight: 600 }), k.text('Edited just now', 12, { color: t.muted })),
      k.row({ ...abs(1000, 16), gap: '8px' }, av(k, 'MC', '#fde68a', '#92400e', 32),
        k.is('button', k.name('Button', pri(k, 'Share', { h: 36 })))),
      sticky(220, 140, '#fef08a', 'Ship the onboarding checklist'), sticky(430, 140, '#bbf7d0', 'Fewer meetings on Fridays'), sticky(640, 140, '#fbcfe8', 'Faster review turnaround'),
      sticky(320, 340, '#bfdbfe', 'Hire a second designer'),
      k.row({ ...abs(232, 264), height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#ca8a04' }, k.text('Follow up', 12, { color: '#ffffff', fontWeight: 600 })),
      k.row({ ...abs(442, 264), height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#15803d' }, k.text('Decide', 12, { color: '#ffffff', fontWeight: 600 })),
      k.row({ ...abs(652, 264), height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#be185d' }, k.text('Fix', 12, { color: '#ffffff', fontWeight: 600 })),
      k.row({ ...abs(332, 464), height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#1d4ed8' }, k.text('Hire', 12, { color: '#ffffff', fontWeight: 600 })),
      cursor(580, 330, '#e11d48', 'Jo Park'), cursor(840, 240, '#7c3aed', 'Ana Lucía'),
      k.row({ ...abs(612, 120, 28, 28), justifyContent: 'center', borderRadius: '14px 14px 14px 2px', backgroundColor: '#f59e0b' }, k.text('3', 12, { color: '#ffffff', fontWeight: 700 })),
      k.row({ ...abs(400, 648), padding: '4px', gap: '2px', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,.15)' },
        tool(CURSOR, 'Select', true), tool(HAND, 'Hand'), tool(SQUARE, 'Shape'), tool(TEXT_T, 'Text'), tool(CHAT, 'Comment')),
      k.row({ ...abs(1060, 660), height: '36px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 4px rgba(0,0,0,.12)' },
        k.is('maybe', k.name('Zoom out', ib(k, I.minus, { box: 36, size: 14, color: t.text }))), k.text('100%', 12, { width: '40px', textAlign: 'center' }), k.is('maybe', k.name('Zoom in', ib(k, 'plus', { box: 36, size: 14, color: t.text })))));
  });
}

// 14. Chart: bars in the flow, a dark tooltip placed beside the tallest
// bar, an orange "Peak" tag placed above it, Export and a range control.
function chart() {
  return frame('Chart — a dark tooltip and an orange Peak tag placed by hand beside bars, Export, range', 1000, 560, themes.light, (k) => {
    const t = k.t;
    const H = [120, 160, 260, 200, 180, 220, 140, 190];
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.col({}, k.text('Revenue', 13, { color: t.muted }), k.text('$94,210', 28, { fontWeight: 700 })), sp(k), k.segmented(['30d', '90d', '1y'], 2),
        k.is('button', k.name('Button', sec(k, 'Export', { h: 36, lead: I.download, isz: 14 })))),
      k.row({ alignSelf: 'stretch', height: '340px', gap: '28px', alignItems: 'flex-end', paddingInline: '20px', borderBottom: `1px solid ${t.line}`, position: 'relative' },
        ...H.map((h, i) => k.col({ flexGrow: 1, gap: '6px', alignItems: 'center' }, k.box({ height: `${h}px`, alignSelf: 'stretch', borderRadius: '6px 6px 0 0', backgroundColor: i === 2 ? t.primary : '#bfdbfe' }))),
        k.col({ ...abs(270, 56), padding: '8px 10px', gap: '2px', borderRadius: '8px', backgroundColor: '#111827' }, k.text('March', 11, { color: '#9ca3af' }), k.text('$12,480', 14, { color: '#ffffff', fontWeight: 600 })),
        k.row({ ...abs(196, 44), height: '22px', paddingInline: '8px', borderRadius: '11px', backgroundColor: '#f97316' }, k.text('Peak', 11, { color: '#ffffff', fontWeight: 700 }))),
      k.row({ gap: '28px', paddingInline: '20px', alignSelf: 'stretch' }, ...M.map((m) => k.text(m, 12, { color: t.muted, flexGrow: 1, textAlign: 'center' }))));
  });
}

// 15. Hints placed by hand beside things placed by hand: a product tour
// hotspot with a dark "Click to add a widget" pill, a map pin with "Drag
// to adjust", an ad over a video with a grey "Skip ad in 5" countdown
// (not clickable yet) and an "Ad · 0:15" label; plus a real form beside
// them: a widget name field and Add widget.
function hints() {
  return frame('Hints placed beside placed things — a tour hotspot with Click to add, a pin with Drag to adjust, a Skip ad in 5 countdown', 1200, 640, themes.light, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ width: '340px', alignSelf: 'stretch', padding: '28px', gap: '16px', borderRight: `1px solid ${t.line}` },
        k.text('Add a widget', 20, { fontWeight: 700 }),
        lab(k, 'Widget name', k.is('field', k.name('Input', fld(k, { value: 'Weekly signups' })))),
        lab(k, 'Source', k.is('maybe', k.name('Select', fld(k, { value: 'Postgres · prod', trail: 'chevronDown' })))),
        k.is('button', k.name('Button', pri(k, 'Add widget', { style: { alignSelf: 'stretch' } })))),
      k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative', backgroundColor: '#f9fafb' },
        k.col({ ...abs(40, 40, 360, 200), padding: '16px', gap: '8px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px dashed ${t.faint}` }, k.text('Empty slot', 14, { color: t.muted })),
        k.box({ ...abs(212, 132, 16, 16), borderRadius: '999px', backgroundColor: '#7c3aed', boxShadow: '0 0 0 8px rgba(124,58,237,.25)' }),
        k.row({ ...abs(240, 126), height: '28px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#4c1d95' }, k.text('Click to add a widget', 12, { color: '#ffffff', fontWeight: 500 })),
        k.box({ ...abs(440, 40, 380, 220), borderRadius: '12px', backgroundImage: 'linear-gradient(135deg,#e8f0e3,#dfe9f3)' }),
        k.box({ ...abs(612, 120, 20, 28), borderRadius: '10px 10px 10px 0', backgroundColor: '#dc2626', transform: 'rotate(-45deg)' }),
        k.row({ ...abs(640, 124), height: '24px', paddingInline: '8px', borderRadius: '12px', backgroundColor: '#111827' }, k.text('Drag to adjust', 12, { color: '#ffffff' })),
        k.box({ ...abs(40, 290, 520, 292), borderRadius: '12px', backgroundImage: 'linear-gradient(135deg,#0f172a,#334155)' }),
        k.row({ ...abs(56, 306), height: '22px', paddingInline: '8px', borderRadius: '4px', backgroundColor: '#facc15' }, k.text('Ad · 0:15', 11, { color: '#111827', fontWeight: 700 })),
        k.row({ ...abs(420, 520), height: '36px', paddingInline: '14px', borderRadius: '4px', backgroundColor: 'rgba(0,0,0,.7)' }, k.text('Skip ad in 5', 13, { color: '#d1d5db', fontWeight: 500 }))));
  });
}
