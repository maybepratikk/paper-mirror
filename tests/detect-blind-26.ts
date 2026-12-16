// Blind set 26: round things side by side, and wide solid bars. Avatar
// stacks and rows of round coloured initials beside real buttons; a swatch
// picker and a read-only palette; a stepper with solid check circles; dots
// under carousels; star ratings and solid star squares; round brand logos,
// social icons and integration icons in a row; reactions; round category
// icons in a feature grid; then wide bars over 720 px: an announcement bar,
// a full-width header, a free plan strip, alert boxes, progress bars with
// words in them, a dark table header, a selected row, a cookie bar and an
// order total drawn exactly like the Pay button under it.
// Written without reading the detector. Only real fields, buttons and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, abs, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  team(), swatches(), stepper(), carousel(), ratings(), footer(), reactions(), features(), banners(), uploads(), table(), pay(), notices(),
];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
// A round thing with words in it: avatars, counts, step numbers.
const circ = (k: K, words: string, bg: string, fg = '#ffffff', size = 36, style: object = {}) =>
  k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0, ...style }, k.text(words, Math.round(size * 0.38), { color: fg, fontWeight: 600, lineHeight: `${Math.round(size * 0.6)}px` }));
// A round thing with an icon in it.
const roundIc = (k: K, ic: string, bg: string, size = 40, color = '#ffffff', style: object = {}) => ib(k, ic, { box: size, r: size / 2, bg, color, size: Math.round(size * 0.45), style });
const STAR = '<path d="M12 2 15 9l7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9z" fill="currentColor" />';
const CHAT = '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />';
const ZAP = '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />';
const GIT = '<circle cx="12" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><circle cx="18" cy="6" r="3" /><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" /><path d="M12 12v3" />';
const BOX = '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />';

// 1. Team: four overlapping avatars and a "+5" circle in the header next
// to Share and Invite; a members card with a row of six round coloured
// initials side by side; an invite field with Send invite.
function team() {
  return frame('Team — avatar stack with +5 beside Share / Invite, a row of round coloured initials, invite field', 1100, 600, themes.light, (k) => {
    const t = k.t;
    const C = ['#2563eb', '#db2777', '#059669', '#d97706', '#7c3aed', '#0891b2'];
    const ring = (i: number) => ({ border: '2px solid #ffffff', marginLeft: i ? '-10px' : '0px' });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '22px' },
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('Design team', 24, { fontWeight: 700 }), sp(k),
        k.row({}, ...['MC', 'JP', 'AL', 'RK'].map((w, i) => k.name('Avatar', circ(k, w, C[i], '#ffffff', 36, ring(i)))), k.is('maybe', k.name('Avatar/More', circ(k, '+5', '#e5e7eb', '#374151', 36, ring(1))))),
        k.is('button', k.name('Button', sec(k, 'Share', { h: 36 }))), k.is('button', k.name('Button', pri(k, 'Invite members', { h: 36 })))),
      k.col({ alignSelf: 'stretch', gap: '14px', padding: '20px', borderRadius: '12px', border: `1px solid ${t.line}` },
        k.row({ alignSelf: 'stretch' }, k.text('Members', 16, { fontWeight: 600 }), sp(k), k.text('6 of 10 seats', 13, { color: t.muted })),
        k.row({ gap: '10px' }, ...['MC', 'JP', 'AL', 'RK', 'TS', 'DW'].map((w, i) => k.name('Avatar', circ(k, w, C[i], '#ffffff', 40)))),
        hr(k),
        ...[['MC', 'Maya Chen', 'maya@acme.com', 'Owner'], ['JP', 'Jo Park', 'jo@acme.com', 'Editor'], ['AL', 'Ana Lucía', 'ana@acme.com', 'Viewer']].map(([a, n, e, r], i) =>
          k.row({ gap: '12px', alignSelf: 'stretch' }, circ(k, a, C[i], '#ffffff', 32), k.col({}, k.text(n, 14, { fontWeight: 600 }), k.text(e, 13, { color: t.muted })), sp(k),
            k.row({ height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#f3f4f6' }, k.text(r, 12, { color: t.muted, fontWeight: 500 }))))),
      k.col({ alignSelf: 'stretch', gap: '8px' }, k.label('Invite by email'),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('email', k.name('Input', fld(k, { ph: 'name@company.com', lead: 'mail', style: { flexGrow: 1, alignSelf: 'auto' } }))),
          k.is('button', k.name('Button', pri(k, 'Send invite'))))));
  });
}

// 2. Brand settings: a name field, an accent picker of eight 32 px solid
// swatches (one ringed), a hex field with a swatch in it, and a read-only
// "Your palette" card of five 56 px circles with hex codes under them.
function swatches() {
  return frame('Brand settings — swatch picker, a hex field, a read-only palette of big round colours, Save', 960, 680, themes.light, (k) => {
    const t = k.t;
    const P = ['#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#16a34a', '#0891b2', '#111827'];
    const sw = (c: string, on: boolean) => k.is('maybe', k.name('Swatch', k.box({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: c, flexShrink: 0, ...(on ? { boxShadow: `0 0 0 2px #ffffff, 0 0 0 4px ${c}` } : {}) })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '20px' },
      k.text('Brand', 24, { fontWeight: 700 }),
      lab(k, 'Workspace name', k.is('field', k.name('Input', fld(k, { value: 'Acme Studio', w: '420px' })))),
      k.col({ gap: '10px' }, k.label('Accent colour'), k.row({ gap: '12px' }, ...P.map((c, i) => sw(c, i === 0)))),
      lab(k, 'Custom colour', k.is('field', k.name('Input', fld(k, { value: '#2563EB', w: '200px', pre: [k.box({ width: '18px', height: '18px', borderRadius: '4px', backgroundColor: '#2563eb', flexShrink: 0 })] })))),
      k.col({ gap: '14px', padding: '20px', borderRadius: '12px', backgroundColor: '#f9fafb', alignSelf: 'stretch' },
        k.text('Your palette', 15, { fontWeight: 600 }),
        k.row({ gap: '24px' }, ...[['#2563eb', 'Primary'], ['#1e3a8a', 'Ink'], ['#93c5fd', 'Sky'], ['#f59e0b', 'Accent'], ['#f3f4f6', 'Paper']].map(([c, n]) =>
          k.col({ gap: '6px', alignItems: 'center' }, k.box({ width: '56px', height: '56px', borderRadius: '999px', backgroundColor: c, border: c === '#f3f4f6' ? `1px solid ${t.line}` : 'none' }), k.text(n, 12, { fontWeight: 600 }), k.text(c.toUpperCase(), 11, { color: t.muted }))))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save changes')))));
  });
}

// 3. Wizard: a stepper of 32 px circles, two done ones solid green with
// a white check side by side, the current one solid blue "3", the last
// outlined "4"; a vertical list of numbered circles in a side panel;
// fields and Back / Continue.
function stepper() {
  return frame('Wizard — solid check circles and numbered circles in a stepper, a side list of steps, fields, Back / Continue', 1100, 640, themes.light, (k) => {
    const t = k.t;
    const done = () => roundIc(k, 'check', '#16a34a', 32);
    const line = (on: boolean) => k.box({ width: '80px', height: '2px', backgroundColor: on ? '#16a34a' : t.line, flexShrink: 0 });
    const step = (c: string, w: string) => k.col({ gap: '6px', alignItems: 'center', width: '96px' }, c, k.text(w, 12, { color: t.muted }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ width: '260px', alignSelf: 'stretch', padding: '28px 24px', gap: '18px', backgroundColor: '#f9fafb', borderRight: `1px solid ${t.line}` },
        k.text('Setup', 13, { color: t.muted, fontWeight: 600 }),
        ...[['1', 'Account', true], ['2', 'Team', true], ['3', 'Workspace', false], ['4', 'Billing', false]].map(([n, w, d], i) =>
          k.row({ gap: '12px' }, d ? roundIc(k, 'check', '#16a34a', 28) : circ(k, n as string, i === 2 ? t.primary : '#e5e7eb', i === 2 ? '#ffffff' : '#6b7280', 28), k.text(w as string, 14, { fontWeight: i === 2 ? 600 : 400, color: i === 2 ? t.text : t.muted })))),
      k.col({ flexGrow: 1, padding: '32px 48px', gap: '24px' },
        k.row({ alignItems: 'flex-start' }, step(done(), 'Account'), k.box({ marginTop: '15px' }, line(true)), step(done(), 'Team'), k.box({ marginTop: '15px' }, line(true)),
          step(circ(k, '3', t.primary, '#ffffff', 32), 'Workspace'), k.box({ marginTop: '15px' }, line(false)), step(circ(k, '4', '#ffffff', t.muted, 32, { border: `2px solid ${t.line}` }), 'Billing')),
        k.text('Name your workspace', 22, { fontWeight: 700 }),
        lab(k, 'Workspace name', k.is('field', k.name('Input', fld(k, { value: 'Northwind' })))),
        lab(k, 'Website', k.is('field', k.name('Input', fld(k, { ph: 'https://' })))),
        sp(k),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Back'))), sp(k), k.is('button', k.name('Button', pri(k, 'Continue'))))));
  });
}

// 4. Carousel: a hero card with 8 px dots and a pill for the current
// slide, round outlined prev / next arrows, a page list with numbered
// squares (the current one solid), and a phone onboarding with dots,
// Skip and Next.
function carousel() {
  return frame('Carousel — dots, a solid current page number, round prev / next, a phone onboarding with Skip / Next', 1100, 640, themes.light, (k) => {
    const t = k.t;
    const dots = (n: number, on: number) => k.row({ gap: '6px' }, ...Array.from({ length: n }, (_, i) => k.box({ width: i === on ? '24px' : '8px', height: '8px', borderRadius: '4px', backgroundColor: i === on ? t.text : '#d1d5db', flexShrink: 0 })));
    const num = (w: string, on = false) => k.is('maybe', k.name('Page', k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '8px', flexShrink: 0, ...(on ? { backgroundColor: t.primary } : { border: `1px solid ${t.line}` }) }, k.text(w, 14, { color: on ? '#ffffff' : t.text, fontWeight: 500 }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '40px' },
      k.col({ flexGrow: 1, gap: '18px' },
        k.col({ alignSelf: 'stretch', height: '300px', borderRadius: '16px', padding: '28px', justifyContent: 'flex-end', gap: '8px', backgroundImage: 'linear-gradient(135deg,#1e3a8a,#7c3aed)' },
          k.text('Winter collection', 28, { color: '#ffffff', fontWeight: 700 }), k.text('Warm layers for cold mornings', 15, { color: '#e0e7ff' })),
        k.row({ gap: '12px', alignSelf: 'stretch', justifyContent: 'center' },
          k.is('button', k.name('Previous', ib(k, 'arrowLeft', { box: 40, r: 20, border: `1px solid ${t.line}`, color: t.text }))), dots(5, 1),
          k.is('button', k.name('Next', ib(k, 'arrowRight', { box: 40, r: 20, border: `1px solid ${t.line}`, color: t.text })))),
        sp(k),
        k.row({ gap: '6px', alignSelf: 'stretch', justifyContent: 'center' },
          k.is('maybe', k.name('Button', sec(k, 'Previous', { h: 36, lead: 'arrowLeft', isz: 14 }))), num('1'), num('2', true), num('3'), k.text('…', 14, { color: t.muted, paddingInline: '6px' }), num('12'),
          k.is('maybe', k.name('Button', sec(k, 'Next', { h: 36, trail: 'arrowRight', isz: 14 }))))),
      k.col({ width: '320px', height: '576px', flexShrink: 0, borderRadius: '32px', border: `8px solid #111827`, padding: '24px', gap: '16px', alignItems: 'center' },
        k.row({ alignSelf: 'stretch' }, sp(k), k.is('maybe', k.name('Link', k.text('Skip', 15, { color: t.muted, fontWeight: 500 })))),
        k.box({ width: '200px', height: '200px', borderRadius: '999px', backgroundImage: 'linear-gradient(135deg,#bfdbfe,#c7d2fe)', marginTop: '20px' }),
        k.text('Track every order', 20, { fontWeight: 700 }), para(k, 'Know where your parcels are, from warehouse to door.', 14, { textAlign: 'center' }),
        sp(k), dots(3, 0),
        k.is('button', k.name('Button', pri(k, 'Next', { h: 48, r: 24, style: { alignSelf: 'stretch' } })))));
  });
}

// 5. Reviews: small read-only stars, a row of five 36 px solid green
// squares with white stars ("Excellent"), rating bars with counts,
// "Rate this" stars, a title field, a review box and Submit review.
function ratings() {
  return frame('Reviews — read-only stars, solid star squares, rating bars, rate-this stars, review fields, Submit', 1100, 660, themes.light, (k) => {
    const t = k.t;
    const small = (n: number) => k.row({ gap: '2px' }, ...Array.from({ length: 5 }, (_, i) => k.icon(STAR, 16, i < n ? '#f59e0b' : '#d1d5db', { color: i < n ? '#f59e0b' : '#d1d5db' })));
    const sq = (on: boolean) => k.row({ width: '36px', height: '36px', justifyContent: 'center', backgroundColor: on ? '#00b67a' : '#dcdce6', flexShrink: 0 }, k.icon(STAR, 22, '#ffffff', { color: '#ffffff' }));
    const bar = (n: string, pc: number, c: string) => k.row({ gap: '10px', alignSelf: 'stretch' }, k.text(n, 13, { width: '20px' }), k.icon(STAR, 13, '#f59e0b', { color: '#f59e0b' }),
      k.box({ flexGrow: 1, height: '8px', borderRadius: '4px', backgroundImage: `linear-gradient(90deg,#f59e0b ${pc}%,#f3f4f6 ${pc}%)` }), k.text(c, 13, { color: t.muted, width: '40px' }));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '48px', alignItems: 'flex-start' },
      k.col({ width: '360px', gap: '16px', flexShrink: 0 },
        k.row({ gap: '12px' }, k.text('4.6', 44, { fontWeight: 700 }), k.col({ gap: '4px' }, small(5), k.text('Based on 1,204 reviews', 13, { color: t.muted }))),
        bar('5', 72, '868'), bar('4', 18, '214'), bar('3', 6, '72'), bar('2', 2, '26'), bar('1', 2, '24'),
        hr(k),
        k.text('Trustpilot', 14, { fontWeight: 600 }),
        k.row({ gap: '4px' }, sq(true), sq(true), sq(true), sq(true), sq(false)),
        k.text('Excellent · 4.5 out of 5', 13, { color: t.muted })),
      k.col({ flexGrow: 1, gap: '16px' },
        k.text('Write a review', 20, { fontWeight: 700 }),
        k.col({ gap: '8px' }, k.label('Your rating'), k.row({ gap: '6px' }, ...Array.from({ length: 5 }, (_, i) => k.is('maybe', k.name('Star', ib(k, STAR, { box: 32, size: 26, color: i < 4 ? '#f59e0b' : '#d1d5db', style: { color: i < 4 ? '#f59e0b' : '#d1d5db' } })))))),
        lab(k, 'Title', k.is('field', k.name('Input', fld(k, { ph: 'Sum it up in a line' })))),
        lab(k, 'Review', k.is('field', k.name('Textarea', k.col({ height: '140px', padding: '12px', alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '8px' }, k.text('Warm and well made. Sleeves run a little long.', 14))))),
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.checkbox('Post anonymously'), sp(k), k.is('button', k.name('Button', pri(k, 'Submit review'))))));
  });
}

// 6. Marketing footer: a "Works with" row of six round solid logos with
// white icons, a "Trusted by" row of round lettered logos, a newsletter
// field with Subscribe, links, and four round dark social icons.
function footer() {
  return frame('Footer — round integration logos and lettered brand logos in rows, newsletter, round social icons', 1200, 600, themes.light, (k) => {
    const t = k.t;
    const logos: [string, string][] = [[ZAP, '#f97316'], [GIT, '#111827'], [CHAT, '#4a154b'], ['mail', '#ea4335'], [I.database, '#0ea5e9'], [BOX, '#16a34a']];
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ alignSelf: 'stretch', alignItems: 'center', gap: '18px', padding: '40px' },
        k.text('Works with the tools you already use', 22, { fontWeight: 700 }),
        k.row({ gap: '16px' }, ...logos.map(([ic, c]) => k.name('Logo', roundIc(k, ic, c, 48)))),
        k.text('Trusted by 4,000 teams', 13, { color: t.muted, paddingTop: '12px' }),
        k.row({ gap: '20px' }, ...['N', 'Lu', 'Q', 'Ar', 'Ve'].map((w) => k.name('Logo', circ(k, w, '#e5e7eb', '#4b5563', 44))))),
      sp(k),
      k.col({ alignSelf: 'stretch', padding: '36px 48px', gap: '24px', backgroundColor: '#0f172a' },
        k.row({ alignSelf: 'stretch', alignItems: 'flex-start', gap: '48px' },
          k.col({ gap: '12px', width: '380px' }, k.text('Get product news', 16, { color: '#ffffff', fontWeight: 600 }),
            k.row({ gap: '8px', alignSelf: 'stretch' },
              k.is('email', k.name('Input', fld(k, { ph: 'you@example.com', bg: '#1e293b', border: '1px solid #334155', phColor: '#64748b', style: { flexGrow: 1, alignSelf: 'auto' } }))),
              k.is('button', k.name('Button', bx(k, 'Subscribe', { h: 40, px: 16, bg: '#ffffff', fg: '#0f172a', weight: 600 }))))),
          sp(k),
          ...[['Product', 'Pricing', 'Changelog'], ['Company', 'About', 'Careers']].map((list) => k.col({ gap: '10px' }, k.text(list[0], 13, { color: '#94a3b8', fontWeight: 600 }), ...list.slice(1).map((w) => k.is('maybe', k.name('Link', k.text(w, 14, { color: '#e2e8f0' }))))))),
        k.box({ height: '1px', backgroundColor: '#1e293b', alignSelf: 'stretch' }),
        k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('© 2026 Northstar Inc.', 13, { color: '#64748b' }), sp(k),
          ...[I.link, GIT, CHAT, 'globe'].map((ic) => k.is('maybe', k.name('Social', roundIc(k, ic, '#1e293b', 36, '#cbd5e1')))))));
  });
}

// 7. Chat: messages with round reaction pills under them, a round "+2"
// on a reaction row, a 3 replies line with a small avatar stack, round
// unread counts in the channel list, a composer and a round send button.
function reactions() {
  return frame('Chat — reaction pills, a round +2, unread count circles, a small avatar stack, composer with round send', 1100, 640, themes.light, (k) => {
    const t = k.t;
    const react = (e: string, n: string, mine = false) => k.is('maybe', k.row({ height: '28px', gap: '4px', paddingInline: '8px', borderRadius: '14px', flexShrink: 0, backgroundColor: mine ? '#eff6ff' : '#f3f4f6', border: mine ? '1px solid #93c5fd' : '1px solid transparent' }, k.text(e, 13), k.text(n, 12, { color: mine ? '#1d4ed8' : t.muted, fontWeight: 600 })));
    const msg = (a: string, c: string, n: string, time: string, words: string, extra = '') => k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' }, circ(k, a, c, '#ffffff', 36),
      k.col({ gap: '6px', flexGrow: 1 }, k.row({ gap: '8px' }, k.text(n, 14, { fontWeight: 700 }), k.text(time, 12, { color: t.muted })), para(k, words, 14, { color: t.text }), extra));
    const ch = (w: string, n = '', on = false) => k.row({ height: '32px', paddingInline: '10px', gap: '8px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: on ? '#1164a3' : 'transparent' }, k.text(`# ${w}`, 14, { color: on ? '#ffffff' : '#cfc3cf' }), sp(k), n ? circ(k, n, '#e01e5a', '#ffffff', 20) : '');
    return k.row({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ width: '240px', alignSelf: 'stretch', padding: '16px 10px', gap: '2px', backgroundColor: '#3f0e40' },
        k.text('Acme', 16, { color: '#ffffff', fontWeight: 700, padding: '0 10px 12px' }), ch('general', '', true), ch('design', '3'), ch('launch', '12'), ch('random')),
      k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px 24px', gap: '18px' },
        k.row({ alignSelf: 'stretch' }, k.text('# general', 18, { fontWeight: 700 }), sp(k), k.row({}, ...['MC', 'JP', 'AL'].map((w, i) => circ(k, w, ['#2563eb', '#db2777', '#059669'][i], '#ffffff', 24, { border: '2px solid #ffffff', marginLeft: i ? '-6px' : '0px' }))), k.text('24', 13, { color: t.muted, paddingLeft: '6px' })),
        msg('MC', '#2563eb', 'Maya Chen', '10:02', 'Launch notes are up. Please read before standup.', k.row({ gap: '6px' }, react('👍', '6', true), react('🎉', '3'), react('👀', '2'), k.is('maybe', circ(k, '+2', '#f3f4f6', '#6b7280', 28)))),
        msg('JP', '#db2777', 'Jo Park', '10:05', 'Looks good. One question on the pricing table.', k.row({ gap: '8px' }, k.row({}, ...['MC', 'AL'].map((w, i) => circ(k, w, ['#2563eb', '#059669'][i], '#ffffff', 20, { marginLeft: i ? '-4px' : '0px', border: '2px solid #ffffff' }))), k.is('maybe', k.name('Link', k.text('3 replies', 13, { color: '#1264a3', fontWeight: 600 }))), k.text('Last reply 2 min ago', 12, { color: t.muted }))),
        sp(k),
        k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.faint}` },
          k.is('field', k.name('Textarea', k.row({ height: '56px', paddingInline: '14px', alignSelf: 'stretch' }, k.text('Message #general', 14, { color: t.faint })))),
          k.row({ height: '44px', paddingInline: '8px', gap: '4px', alignSelf: 'stretch' }, k.is('maybe', k.name('Attach', ib(k, I.paperclip, { box: 32, color: t.muted }))), k.is('maybe', k.name('Emoji', ib(k, I.smile, { box: 32, color: t.muted }))), sp(k),
            k.is('button', k.name('Send', roundIc(k, 'send', '#007a5a', 32)))))));
  });
}

// 8. Landing page: a hero with an email field, Start free trial and Book a
// demo; "How it works" with four 56 px solid circles with icons in a row
// joined by lines; a feature grid of cards each led by a 48 px solid icon
// circle.
function features() {
  return frame('Landing — How it works row of solid icon circles, feature cards with solid icon circles, hero sign-up', 1200, 760, themes.light, (k) => {
    const t = k.t;
    const how = (ic: string, w: string) => k.col({ gap: '10px', alignItems: 'center', width: '140px' }, k.name('Icon', roundIc(k, ic, t.primary, 56)), k.text(w, 14, { fontWeight: 600 }));
    const joint = () => k.box({ width: '80px', height: '2px', marginTop: '-30px', backgroundColor: '#bfdbfe', flexShrink: 0 });
    const card = (ic: string, c: string, h: string, p: string) => k.col({ flexGrow: 1, flexBasis: '0px', gap: '12px', padding: '22px', borderRadius: '14px', border: `1px solid ${t.line}` }, k.name('Icon', roundIc(k, ic, c, 48)), k.text(h, 16, { fontWeight: 700 }), para(k, p, 14));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px 56px', gap: '36px', alignItems: 'center' },
      k.col({ gap: '14px', alignItems: 'center' }, k.text('Ship faster with fewer meetings', 36, { fontWeight: 800 }),
        k.row({ gap: '8px' }, k.is('email', k.name('Input', fld(k, { ph: 'Work email', w: '300px', h: 44 }))), k.is('button', k.name('Button', pri(k, 'Start free trial', { h: 44 }))), k.is('button', k.name('Button', sec(k, 'Book a demo', { h: 44 }))))),
      k.row({ alignItems: 'center' }, how('upload', 'Connect'), joint(), how(I.sliders, 'Configure'), joint(), how(ZAP, 'Automate'), joint(), how(I.history, 'Review')),
      k.row({ gap: '18px', alignSelf: 'stretch' },
        card('lock', '#16a34a', 'Secure by default', 'SSO, audit logs and roles on every plan.'),
        card(I.refresh, '#7c3aed', 'Always in sync', 'Changes land everywhere in under a second.'),
        card('globe', '#ea580c', 'Works worldwide', 'Data centres in five regions, your choice.'),
        card(CHAT, '#db2777', 'Talk to a human', 'Support from engineers, not scripts.')));
  });
}

// 9. Billing: a full-width solid announcement bar with a link and a ×,
// a full-width dark header with Download invoices, a rounded "You're on
// the free plan" strip with Upgrade, a text-only amber alert and a solid
// red rounded alert with white centred words, and a billing email field.
function banners() {
  return frame('Billing — announcement bar, dark full-width header, free plan strip, text-only alerts incl. a solid red one, Save', 1280, 720, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '44px', alignSelf: 'stretch', backgroundColor: '#4f46e5', paddingInline: '16px', gap: '8px', justifyContent: 'center' },
        sp(k), k.text('New: dark mode is here.', 14, { color: '#ffffff', fontWeight: 500 }), k.is('maybe', k.name('Link', k.text('Read the changelog →', 14, { color: '#ffffff', fontWeight: 600, textDecoration: 'underline' }))), sp(k),
        k.is('button', k.name('Close', ib(k, 'x', { box: 28, size: 16, color: '#ffffff' })))),
      k.row({ height: '150px', alignSelf: 'stretch', backgroundColor: '#0f172a', paddingInline: '40px', gap: '16px' },
        k.col({ gap: '6px' }, k.text('Billing', 30, { color: '#ffffff', fontWeight: 700 }), k.text('Plans, invoices and payment methods', 15, { color: '#94a3b8' })), sp(k),
        k.is('button', k.name('Button', bx(k, 'Download invoices', { h: 40, px: 16, bg: '#ffffff', fg: '#0f172a', weight: 600, lead: I.download, isz: 14 })))),
      k.col({ alignSelf: 'stretch', padding: '28px 40px', gap: '16px' },
        k.row({ height: '60px', alignSelf: 'stretch', paddingInline: '20px', gap: '12px', borderRadius: '10px', backgroundColor: '#4338ca' },
          k.text('You’re on the free plan.', 15, { color: '#ffffff', fontWeight: 600 }), k.text('3 of 5 projects used', 14, { color: '#c7d2fe' }), sp(k),
          k.is('button', k.name('Button', bx(k, 'Upgrade', { h: 36, px: 16, bg: '#ffffff', fg: '#4338ca', weight: 700 })))),
        k.name('Alert', k.row({ height: '48px', alignSelf: 'stretch', paddingInline: '18px', borderRadius: '8px', backgroundColor: '#fef3c7' }, k.text('Your card ending 4242 expires next month.', 14, { color: '#92400e', fontWeight: 500 }))),
        k.name('Alert', k.row({ height: '48px', alignSelf: 'stretch', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#dc2626' }, k.text('Payment failed on December 1', 15, { color: '#ffffff', fontWeight: 600 }))),
        k.text('Billing details', 18, { fontWeight: 700, paddingTop: '8px' }),
        k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-end' },
          lab(k, 'Billing email', k.is('email', k.name('Input', fld(k, { value: 'billing@acme.com' }))), '', true),
          lab(k, 'Company', k.is('field', k.name('Input', fld(k, { value: 'Acme Inc.' }))), '', true),
          k.is('button', k.name('Button', pri(k, 'Save'))))));
  });
}

// 10. Uploads: a drop zone with Choose files; three uploads, each a 1100
// px rounded track whose solid fill carries the words ("Uploading… 85%",
// "Complete", "Queued"); Cancel all and Done.
function uploads() {
  return frame('Uploads — wide rounded progress fills with words in them, a full solid Complete bar, Choose files, Done', 1200, 640, themes.light, (k) => {
    const t = k.t;
    const track = (name: string, size: string, pc: number, c: string, words: string) => k.col({ gap: '8px', alignSelf: 'stretch' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.icon(I.file, 16, t.muted), k.text(name, 14, { fontWeight: 600 }), k.text(size, 13, { color: t.muted }), sp(k), k.is('maybe', k.name('Cancel', ib(k, 'x', { box: 28, size: 14, color: t.muted })))),
      k.row({ height: '36px', alignSelf: 'stretch', borderRadius: '18px', backgroundColor: '#f3f4f6' },
        k.name('Progress', k.row({ height: '36px', width: `${pc}%`, justifyContent: 'center', borderRadius: '18px', backgroundColor: c }, words ? k.text(words, 14, { color: '#ffffff', fontWeight: 600 }) : ''))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '22px' },
      k.text('Upload assets', 24, { fontWeight: 700 }),
      k.col({ height: '120px', alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', gap: '10px', borderRadius: '12px', border: `2px dashed ${t.line}` },
        k.text('Drop files here, or', 14, { color: t.muted }), k.is('button', k.name('Button', sec(k, 'Choose files', { h: 36, lead: 'upload', isz: 14 })))),
      track('launch-film.mov', '1.2 GB', 85, '#2563eb', 'Uploading… 85%'),
      track('brand-kit.zip', '48 MB', 100, '#16a34a', 'Complete'),
      track('press-photos.zip', '210 MB', 100, '#9ca3af', 'Queued'),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel all'))), k.is('button', k.name('Button', pri(k, 'Done')))));
  });
}

// 11. Table: a search field, a dark rounded header row, rows with one
// selected solid blue, a wide solid Load more button, and a cookie bar
// placed at the bottom with Reject all / Accept all.
function table() {
  return frame('Table — dark rounded header row, a solid blue selected row, wide Load more, a cookie bar', 1280, 720, themes.light, (k) => {
    const t = k.t;
    const cells = (list: string[], color: string, weight = 400) => list.map((w, i) => k.text(w, 14, { color, fontWeight: weight, width: i === 0 ? '420px' : '200px' }));
    const rowOf = (list: string[], on = false) => k.row({ height: '48px', alignSelf: 'stretch', paddingInline: '20px', borderRadius: on ? '8px' : '0px', backgroundColor: on ? '#2563eb' : 'transparent', borderBottom: on ? 'none' : `1px solid ${t.line}` }, ...cells(list, on ? '#ffffff' : t.text));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '14px', position: 'relative' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Documents', 24, { fontWeight: 700 }), sp(k), k.is('search', k.name('Search', fld(k, { ph: 'Search documents', lead: 'search', w: '300px', h: 36 })))),
      k.name('Table header', k.row({ height: '44px', alignSelf: 'stretch', paddingInline: '20px', borderRadius: '8px', backgroundColor: '#111827' }, ...cells(['Name', 'Owner', 'Size', 'Updated'], '#ffffff', 600))),
      rowOf(['Q4 planning.docx', 'Maya Chen', '2.4 MB', '2 h ago']),
      rowOf(['Brand guidelines.pdf', 'Jo Park', '18 MB', 'Yesterday'], true),
      rowOf(['Hiring plan.xlsx', 'Ana Lucía', '640 KB', 'Mon']),
      rowOf(['Board deck.key', 'Ravi Kumar', '96 MB', 'Nov 28']),
      k.is('button', k.name('Button', bx(k, 'Load more', { h: 44, r: 8, bg: '#111827', fg: '#ffffff', weight: 600, style: { alignSelf: 'stretch' } }))),
      k.row({ ...abs(40, 616), right: '40px', height: '72px', paddingInline: '24px', gap: '12px', borderRadius: '12px', backgroundColor: '#1f2937', boxShadow: '0 8px 24px rgba(0,0,0,.2)' },
        k.text('We use cookies to keep you signed in and to see how the app is used.', 14, { color: '#e5e7eb' }), sp(k),
        k.is('button', k.name('Button', bx(k, 'Reject all', { h: 40, px: 16, border: '1px solid #4b5563', fg: '#ffffff' }))),
        k.is('button', k.name('Button', bx(k, 'Accept all', { h: 40, px: 16, bg: '#ffffff', fg: '#111827', weight: 600 })))));
  });
}

// 12. Checkout: an encrypted note strip with a lock, card fields, a solid
// dark rounded "Total due today  $49.00" bar drawn exactly like the Pay
// button under it (a designer duplicated the button for it).
function pay() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Checkout — a total-due bar drawn exactly like the Pay button, an encrypted strip, card fields', 900, 640, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '18px' },
      k.text('Payment', 24, { fontWeight: 700 }),
      k.row({ height: '44px', alignSelf: 'stretch', paddingInline: '16px', gap: '8px', borderRadius: '10px', backgroundColor: '#dcfce7' }, k.icon('lock', 16, '#166534'), k.text('Your payment details are encrypted.', 14, { color: '#166534', fontWeight: 500 })),
      lab(k, 'Card number', k.is('field', k.name('Input', fld(k, { ph: '1234 1234 1234 1234' })))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, lab(k, 'Expiry', k.is('field', k.name('Input', fld(k, { ph: 'MM / YY' }))), '', true), lab(k, 'CVC', k.is('field', k.name('Input', fld(k, { ph: '123' }))), '', true)),
      lab(k, 'Name on card', k.is('field', k.name('Input', fld(k, { ph: 'Full name' })))),
      sp(k),
      k.name('Button', k.row({ height: '56px', alignSelf: 'stretch', paddingInline: '20px', borderRadius: '10px', backgroundColor: '#111827' }, k.text('Total due today', 15, { color: '#ffffff', fontWeight: 600 }), sp(k), k.text('$49.00', 15, { color: '#ffffff', fontWeight: 700 }))),
      k.is('button', k.name('Button', bx(k, 'Pay $49.00', { h: 56, r: 10, bg: '#111827', fg: '#ffffff', weight: 600, size: 15, style: { alignSelf: 'stretch' } }))),
      k.text('You can cancel any time before your next billing date.', 12, { color: t.muted, alignSelf: 'center' }));
  });
}

// 13. Setup done: wide solid rounded notices with words only, some led by
// a verb ("Confirm your email…", "Finished…", "Upgrade complete…"), a
// round check icon row, and one real wide button, Open dashboard.
function notices() {
  return frame('Setup done — wide solid text-only notices led by verbs, a row of solid check circles, a real wide Open dashboard', 1000, 600, themes.light, (k) => {
    const t = k.t;
    const bar = (words: string, bg: string, fg = '#ffffff', center = false) => k.name('Notice', k.row({ height: '52px', alignSelf: 'stretch', paddingInline: '20px', borderRadius: '10px', backgroundColor: bg, ...(center ? { justifyContent: 'center' } : {}) }, k.text(words, 15, { color: fg, fontWeight: 600 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 48px', gap: '16px' },
      k.text('You’re all set', 28, { fontWeight: 800 }),
      k.row({ gap: '10px' }, ...['Account', 'Team', 'Billing', 'Domain', 'Data'].map(() => roundIc(k, 'check', '#16a34a', 36))),
      bar('Upgrade complete. Welcome to Pro.', '#4338ca', '#ffffff', true),
      bar('Finished · all 5 steps done', '#16a34a', '#ffffff', true),
      bar('Confirm your email to keep your account.', '#f59e0b', '#ffffff'),
      bar('Import finished: 1,204 contacts added', '#0f172a', '#ffffff', true),
      sp(k),
      k.is('button', k.name('Button', bx(k, 'Open dashboard', { h: 52, r: 10, bg: t.primary, fg: '#ffffff', weight: 600, size: 15, style: { alignSelf: 'stretch' } }))));
  });
}
