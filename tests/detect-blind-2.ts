// A second blind set for frame-detect.mjs, written without reading it: phone
// screens, loud brand styles, dense pro tools, forms in other languages and
// layers drawn by hand, each trying to get a lookalike (a tag, a key, a segment,
// a row, a status block) taken for a button or a text field.
import { frame, themes } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];
type Theme = typeof themes.light;
type Want = Parameters<K['is']>[0];

const neon: Theme = { bg: '#0a0614', text: '#f5f3ff', muted: '#a99bd1', faint: '#6d5a9e', line: '#2e1f4d', field: '#120a24', primary: '#22d3ee', onPrimary: '#05010d', soft: '#1d1236', font: "'Rajdhani', 'Orbitron', Arial, sans-serif" };
const brutal: Theme = { bg: '#fff4d6', text: '#000000', muted: '#333333', faint: '#777777', line: '#000000', field: '#ffffff', primary: '#ff5c39', onPrimary: '#000000', soft: '#ffe066', font: "'Space Grotesk', 'Archivo Black', Arial, sans-serif" };
const pastel: Theme = { bg: '#fdf6ff', text: '#3b2f4a', muted: '#8a7d99', faint: '#b9aec7', line: '#eadff5', field: '#ffffff', primary: '#c4b5fd', onPrimary: '#2e1065', soft: '#f3e8ff', font: "'Nunito', 'Quicksand', Arial, sans-serif" };
const glass: Theme = { bg: '#2a1250', text: '#ffffff', muted: 'rgba(255,255,255,0.75)', faint: 'rgba(255,255,255,0.55)', line: 'rgba(255,255,255,0.3)', field: 'rgba(255,255,255,0.12)', primary: '#ffffff', onPrimary: '#2a1250', soft: 'rgba(255,255,255,0.16)', font: "'Inter', Arial, sans-serif" };
const editorial: Theme = { bg: '#fbf9f4', text: '#121212', muted: '#555555', faint: '#8c8c8c', line: '#d9d4c7', field: '#ffffff', primary: '#121212', onPrimary: '#ffffff', soft: '#efebe0', font: "'Times New Roman', Georgia, serif" };
const retro: Theme = { bg: '#008080', text: '#000000', muted: '#404040', faint: '#808080', line: '#808080', field: '#ffffff', primary: '#000080', onPrimary: '#ffffff', soft: '#c0c0c0', font: "'MS Sans Serif', 'Microsoft Sans Serif', Tahoma, Arial, sans-serif" };
const contrast: Theme = { bg: '#000000', text: '#ffffff', muted: '#ffffff', faint: '#cfcfcf', line: '#ffffff', field: '#000000', primary: '#ffff00', onPrimary: '#000000', soft: '#1a1a1a', font: "'Atkinson Hyperlegible', Verdana, Arial, sans-serif" };
const swiss: Theme = { bg: '#ffffff', text: '#000000', muted: '#555555', faint: '#9a9a9a', line: '#000000', field: '#ffffff', primary: '#000000', onPrimary: '#ffffff', soft: '#f0f0f0', font: "'Helvetica Neue', Helvetica, Arial, sans-serif" };
const navy: Theme = { bg: '#0b1530', text: '#ffffff', muted: '#9aa6c4', faint: '#5d6a8c', line: '#26324f', field: '#121e3d', primary: '#4f7cff', onPrimary: '#ffffff', soft: '#1a2647', font: "'SF Pro Rounded', -apple-system, Arial, sans-serif" };
const exchange: Theme = { bg: '#0b0e11', text: '#eaecef', muted: '#848e9c', faint: '#5e6673', line: '#2b3139', field: '#1e2329', primary: '#f0b90b', onPrimary: '#0b0e11', soft: '#2b3139', font: "'IBM Plex Sans', Arial, sans-serif" };
const term: Theme = { bg: '#0b0f0a', text: '#b6f7a8', muted: '#6fbf5f', faint: '#3f6b36', line: '#2f5d28', field: '#0b0f0a', primary: '#7cfc00', onPrimary: '#0b0f0a', soft: '#132010', font: "'JetBrains Mono', 'Fira Code', Menlo, monospace" };

const CHEVRON_LEFT = '<path d="m15 18-6-6 6-6" />';
const MINUS = '<path d="M5 12h14" />';
const DOWNLOAD = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />';
const PENCIL = '<path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />';
const MIC = '<rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 10a7 7 0 0 1-14 0" /><path d="M12 17v5" />';
const DELETE_KEY = '<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z" /><path d="m18 9-6 6" /><path d="m12 9 6 6" />';
const ARCHIVE = '<rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" />';
const FACE = '<path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M9 9h.01" /><path d="M15 9h.01" /><path d="M9 15c1 1 2 1.5 3 1.5s2-.5 3-1.5" />';
const CLOCK = '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />';
const VIDEO = '<path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" />';
const CHAT = '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />';
const REFRESH = '<path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" />';
const RECEIPT = '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2-3 2Z" /><path d="M8 9h8" /><path d="M8 13h6" />';
const FOLDER_UP = '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /><path d="M12 10v6" /><path d="m9 13 3-3 3 3" />';
const ARROW_UP = '<path d="m5 12 7-7 7 7" /><path d="M12 19V5" />';
const ARROW_DOWN = '<path d="M12 5v14" /><path d="m19 12-7 7-7-7" />';
const SHARE = '<circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" />';
const FILE = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" />';
const GIT = '<circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="8" r="3" /><path d="M6 9v6" /><path d="M18 11c0 4-6 3-9 6" />';
const GRID4 = '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" />';
const APPLE = '<path d="M12 7c-1-1.5-2.8-2-4.3-1.3C5.5 6.7 4.6 9.6 5.5 12.6c.9 3 2.7 6 4.5 5.8 1-.1 1.3-.6 2-.6s1 .5 2 .6c1.8.2 3.6-2.8 4.5-5.8.5-1.6.3-3.4-.8-4.8-1.2-1.4-3.4-1.6-4.7-.8Z" /><path d="M12 7c0-2 1.5-3.5 3-4" />';
const CURSOR = '<path d="m4 4 7 17 2-7 7-2Z" />';
const HASH = '<path d="M8 3v18" /><path d="M16 3v18" /><path d="M3 8h18" /><path d="M3 16h18" />';
const SQUARE = '<rect x="4" y="4" width="16" height="16" rx="1" />';
const TYPE = '<path d="M5 5h14" /><path d="M12 5v14" />';
const LINK = '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />';
const PIN = '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />';
const USERS = '<circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0" /><path d="M16 4a4 4 0 0 1 0 8" /><path d="M22 21a7 7 0 0 0-5-6.7" />';

const statusBar = (k: K, color = k.t.text) => k.row({ alignSelf: 'stretch', height: '47px', paddingInline: '28px', justifyContent: 'space-between', flexShrink: 0 },
  k.text('9:41', 16, { color, fontWeight: 600 }),
  k.row({ gap: '6px' },
    k.box({ width: '17px', height: '11px', borderRadius: '2px', backgroundColor: color }),
    k.row({ width: '26px', height: '12px', padding: '1.5px', borderRadius: '3.5px', border: `1px solid ${color}`, opacity: 0.85 }, k.box({ width: '18px', height: '7px', borderRadius: '1.5px', backgroundColor: color }))));
const grow = (k: K) => k.box({ flexGrow: 1 });

// Phones, part one.
const phones = () => [
  frame('Photos — delete action sheet', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const option = (words: string, color: string) => k.is('maybe', k.row({ alignSelf: 'stretch', height: '57px', justifyContent: 'center', borderTop: '0.5px solid rgba(60,60,67,0.29)' }, k.text(words, 20, { color })));
    const tool = (shape: string) => k.is('maybe', k.icon(shape, 24, t.primary));
    const screen = k.col({ position: 'absolute', left: '0px', top: '0px', width: '390px', height: '844px' },
      statusBar(k, '#ffffff'),
      k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '8px', justifyContent: 'space-between' },
        k.row({ gap: '2px' }, k.icon(CHEVRON_LEFT, 24, t.primary), k.text('Library', 17, { color: t.primary })),
        k.text('Select', 17, { color: t.primary, paddingRight: '8px' })),
      k.box({ width: '390px', height: '560px', flexShrink: 0, backgroundImage: 'linear-gradient(160deg, #f6d365 0%, #fda085 55%, #7b4397 100%)' }),
      k.row({ alignSelf: 'stretch', height: '50px', marginTop: '24px', paddingInline: '28px', justifyContent: 'space-between' }, tool('upload'), tool('heart'), tool('info'), tool('trash')));
    const sheet = k.col({ position: 'absolute', left: '8px', bottom: '34px', width: '374px', gap: '8px' },
      k.col({ alignSelf: 'stretch', borderRadius: '14px', backgroundColor: 'rgba(242,242,247,0.94)', backdropFilter: 'blur(30px)', overflow: 'clip' },
        k.col({ alignSelf: 'stretch', alignItems: 'center', paddingBlock: '14px', paddingInline: '16px', gap: '2px' },
          k.text('This photo will be deleted from iCloud Photos', 13, { color: t.muted }),
          k.text('on all your devices.', 13, { color: t.muted })),
        option('Delete Photo', '#ff3b30'),
        option('Hide Photo', t.primary)),
      k.is('button', k.row({ alignSelf: 'stretch', height: '57px', justifyContent: 'center', borderRadius: '14px', backgroundColor: '#ffffff' }, k.text('Cancel', 20, { color: t.primary, fontWeight: 600 }))));
    return k.box({ position: 'relative', width: '390px', height: '844px', backgroundColor: '#000000' },
      screen,
      k.box({ position: 'absolute', left: '0px', top: '0px', width: '390px', height: '844px', backgroundColor: 'rgba(0,0,0,0.4)' }),
      sheet);
  }),

  frame('Onboarding — page dots, step badge and skip', 390, 844, pastel, (k) => {
    const t = k.t;
    const PLUM = '#3b2f4a';
    return k.col({ width: '390px', height: '844px', alignItems: 'center', paddingBottom: '34px' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '24px', justifyContent: 'space-between' },
        k.name('Badge', k.row({ height: '26px', paddingInline: '12px', borderRadius: '999px', backgroundColor: PLUM }, k.text('Step 2 of 3', 12, { color: '#ffffff', fontWeight: 700 }))),
        k.text('Skip', 16, { color: t.muted, fontWeight: 700 })),
      k.row({ width: '342px', height: '340px', marginTop: '24px', justifyContent: 'center', borderRadius: '40px', backgroundImage: 'linear-gradient(135deg, #fbcfe8 0%, #ddd6fe 50%, #bae6fd 100%)', flexShrink: 0 }, k.text('🪴', 120)),
      k.text('Grow a little every day', 28, { marginTop: '40px', fontWeight: 800 }),
      k.text('Tiny habits, tracked gently.', 16, { marginTop: '12px', color: t.muted }),
      k.text('No streak shaming, ever.', 16, { color: t.muted }),
      k.row({ gap: '8px', marginTop: '32px' },
        k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: t.faint }),
        k.box({ width: '28px', height: '8px', borderRadius: '999px', backgroundColor: PLUM }),
        k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: t.faint })),
      grow(k),
      k.name('CTA', k.is('button', k.row({ width: '342px', height: '58px', justifyContent: 'center', gap: '8px', borderRadius: '999px', backgroundColor: PLUM, flexShrink: 0 }, k.text('Continue', 17, { color: '#ffffff', fontWeight: 700 }), k.icon('arrowRight', 18, '#ffffff')))),
      k.text('I already have an account', 15, { marginTop: '18px', fontWeight: 700 }));
  }),

  frame('Verify phone — one-time code boxes', 390, 844, themes.light, (k) => {
    const t = k.t;
    const digit = (d: string, focus = false) => k.is('maybe', k.row({ width: '48px', height: '58px', justifyContent: 'center', borderRadius: '12px', border: focus ? `2px solid ${t.primary}` : `1px solid ${d ? '#9ca3af' : t.line}`, backgroundColor: d ? '#f9fafb' : t.field, flexShrink: 0 },
      d ? k.text(d, 26, { fontWeight: 600 }) : focus ? k.box({ width: '2px', height: '26px', backgroundColor: t.primary }) : ''));
    return k.col({ width: '390px', height: '844px' },
      statusBar(k),
      k.col({ alignSelf: 'stretch', flexGrow: 1, paddingInline: '24px', paddingBottom: '34px' },
        k.is('maybe', k.row({ width: '40px', height: '40px', marginTop: '8px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.soft }, k.icon('arrowLeft', 20, t.text))),
        k.text('Enter the code', 30, { fontWeight: 700, marginTop: '28px' }),
        k.text('We sent a 6-digit code by SMS to', 15, { color: t.muted, marginTop: '8px' }),
        k.row({ gap: '8px', marginTop: '2px' }, k.text('+1 415 555 0134', 15, { fontWeight: 600 }), k.text('Change', 15, { color: t.primary, fontWeight: 500 })),
        k.row({ alignSelf: 'stretch', justifyContent: 'space-between', marginTop: '32px' }, digit('4'), digit('8'), digit('1'), digit('', true), digit(''), digit('')),
        k.row({ gap: '6px', marginTop: '20px' }, k.icon(CLOCK, 14, t.muted), k.text('Resend code in 0:42', 14, { color: t.muted })),
        k.row({ alignSelf: 'stretch', gap: '8px', marginTop: '16px', padding: '12px', borderRadius: '10px', backgroundColor: '#fef2f2' }, k.icon('info', 16, '#dc2626'), k.text('That code didn’t match. Try again.', 14, { color: '#b91c1c' })),
        grow(k),
        k.is('button', k.row({ alignSelf: 'stretch', height: '52px', justifyContent: 'center', borderRadius: '14px', backgroundColor: t.primary, opacity: 0.45 }, k.text('Verify', 17, { color: '#ffffff', fontWeight: 600 }))),
        k.is('maybe', k.row({ alignSelf: 'stretch', height: '48px', marginTop: '8px', justifyContent: 'center' }, k.text('Use email instead', 15, { color: t.primary, fontWeight: 500 })))));
  }),

  frame('Bank — unlock with a PIN pad', 390, 844, navy, (k) => {
    const t = k.t;
    const key = (d: string, letters = '') => k.is('maybe', k.col({ width: '78px', height: '78px', justifyContent: 'center', alignItems: 'center', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.08)', flexShrink: 0 },
      k.text(d, 30, { lineHeight: '34px' }), letters ? k.text(letters, 10, { color: t.muted, letterSpacing: '0.18em', fontWeight: 600 }) : ''));
    const bare = (shape: string) => k.is('maybe', k.row({ width: '78px', height: '78px', justifyContent: 'center', flexShrink: 0 }, k.icon(shape, 28, '#ffffff')));
    const pip = (on: boolean) => k.box({ width: '14px', height: '14px', borderRadius: '999px', backgroundColor: on ? '#ffffff' : 'transparent', border: on ? 'none' : '1.5px solid rgba(255,255,255,0.6)' });
    return k.col({ width: '390px', height: '844px', alignItems: 'center', paddingBottom: '34px' },
      statusBar(k, '#ffffff'),
      k.row({ width: '64px', height: '64px', marginTop: '36px', justifyContent: 'center', borderRadius: '999px', backgroundImage: 'linear-gradient(135deg, #4f7cff, #a855f7)' }, k.text('JR', 22, { fontWeight: 700 })),
      k.text('Welcome back, Jordan', 20, { marginTop: '16px', fontWeight: 600 }),
      k.text('Enter your 4-digit PIN', 15, { marginTop: '6px', color: t.muted }),
      k.row({ gap: '20px', marginTop: '28px' }, pip(true), pip(true), pip(false), pip(false)),
      grow(k),
      k.col({ gap: '18px', alignItems: 'center' },
        k.row({ gap: '28px' }, k.name('Key', key('1')), k.name('Key', key('2', 'ABC')), key('3', 'DEF')),
        k.row({ gap: '28px' }, key('4', 'GHI'), key('5', 'JKL'), key('6', 'MNO')),
        k.row({ gap: '28px' }, key('7', 'PQRS'), key('8', 'TUV'), key('9', 'WXYZ')),
        k.row({ gap: '28px' }, bare(FACE), key('0'), bare(DELETE_KEY))),
      k.row({ gap: '20px', marginTop: '24px' },
        k.text('Forgot PIN?', 15, { color: t.muted, fontWeight: 500 }),
        k.is('button', k.row({ paddingInline: '18px', paddingBlock: '10px', gap: '6px', borderRadius: '999px' }, k.icon('lock', 16, t.primary), k.text('Use password', 15, { color: t.primary, fontWeight: 600 })))));
  }),

  frame('Mail — swipe actions on list rows', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const content = (from: string, time: string, subject: string, preview: string, unread: boolean, extra = '') => k.row({ width: '390px', height: '96px', paddingLeft: '8px', paddingRight: '16px', paddingTop: '12px', gap: '6px', alignItems: 'flex-start', backgroundColor: '#ffffff', overflow: 'clip', flexShrink: 0 },
      k.box({ width: '10px', height: '10px', marginTop: '6px', borderRadius: '999px', backgroundColor: unread ? t.primary : 'transparent', flexShrink: 0 }),
      k.col({ flexGrow: 1, gap: '2px', paddingBottom: '12px', borderBottom: `0.5px solid ${t.line}`, overflow: 'clip' },
        k.row({ alignSelf: 'stretch', gap: '6px' }, k.text(from, 17, { fontWeight: 600 }), extra, grow(k), k.text(time, 15, { color: t.muted }), k.icon('chevronRight', 14, t.faint)),
        k.text(subject, 15),
        k.text(preview, 15, { color: t.muted })));
    const action = (words: string, shape: string, color: string) => k.is('maybe', k.col({ width: '78px', height: '96px', justifyContent: 'center', alignItems: 'center', gap: '4px', backgroundColor: color, flexShrink: 0 }, k.icon(shape, 22, '#ffffff'), k.text(words, 13, { color: '#ffffff', fontWeight: 500 })));
    const vip = k.row({ height: '18px', paddingInline: '5px', borderRadius: '4px', backgroundColor: '#ffcc00' }, k.text('VIP', 11, { fontWeight: 700 }));
    return k.col({ width: '390px', height: '844px', backgroundColor: '#ffffff' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '8px', justifyContent: 'space-between' },
        k.row({ gap: '2px' }, k.icon(CHEVRON_LEFT, 22, t.primary), k.text('Mailboxes', 17, { color: t.primary })),
        k.text('Edit', 17, { color: t.primary, paddingRight: '8px' })),
      k.text('Inbox', 34, { fontWeight: 700, paddingInline: '16px' }),
      k.name('Search', k.is('search', k.row({ height: '36px', marginInline: '16px', marginBlock: '8px', gap: '6px', paddingInline: '8px', borderRadius: '10px', backgroundColor: 'rgba(118,118,128,0.12)', alignSelf: 'stretch' },
        k.icon('search', 16, t.muted), k.text('Search', 17, { color: t.muted }), grow(k), k.icon(MIC, 16, t.muted)))),
      k.name('Row', content('Stripe', '9:41 AM', 'Your payout is on its way', 'A payout of $2,310.00 will arrive by Friday…', true)),
      k.row({ alignSelf: 'stretch', height: '96px', overflow: 'clip' },
        k.box({ marginLeft: '-156px', flexShrink: 0 }, content('Dana Whitfield', '8:02 AM', 'Re: Lease renewal', 'Sounds good, I’ll send the signed copy…', true)),
        action('More', 'more', '#8e8e93'),
        action('Archive', ARCHIVE, '#5856d6')),
      k.row({ alignSelf: 'stretch', height: '96px', overflow: 'clip' },
        action('Unread', 'mail', t.primary),
        k.box({ flexShrink: 0 }, content('Marco Bellini', 'Yesterday', 'Photos from the trip', 'Uploaded all 214 to the shared album…', false))),
      k.name('Row', content('Priya Natarajan', 'Yesterday', 'Board deck, final', 'Two small changes on slide 9, otherwise…', false, vip)),
      content('Linear', 'Tuesday', 'ENG-2141 was assigned to you', 'Webhook retries ignore Retry-After header…', false),
      grow(k),
      k.row({ alignSelf: 'stretch', height: '49px', paddingInline: '20px', paddingBottom: '0px', borderTop: `0.5px solid ${t.line}`, backgroundColor: 'rgba(249,249,249,0.94)' },
        k.is('maybe', k.icon('filter', 22, t.primary)), grow(k),
        k.col({ alignItems: 'center' }, k.text('Updated Just Now', 12), k.text('3 Unread', 11, { color: t.muted })),
        grow(k), k.is('maybe', k.icon(PENCIL, 22, t.primary))),
      k.box({ height: '34px', alignSelf: 'stretch', backgroundColor: 'rgba(249,249,249,0.94)' }));
  }),
];

// Phones, part two.
const phones2 = () => [
  frame('Material inbox — extended FAB and snackbar', 390, 844, themes.material, (k) => {
    const t = k.t;
    const item = (initial: string, color: string, from: string, time: string, subject: string, starred = false) => k.row({ alignSelf: 'stretch', gap: '16px', paddingInline: '16px', paddingBlock: '12px', alignItems: 'flex-start' },
      k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundColor: color, flexShrink: 0 }, k.text(initial, 16, { color: '#ffffff', fontWeight: 500 })),
      k.col({ flexGrow: 1, gap: '2px' }, k.row({ alignSelf: 'stretch' }, k.text(from, 16, { fontWeight: 500 }), grow(k), k.text(time, 12, { color: t.muted })), k.text(subject, 14, { color: t.muted })),
      k.is('maybe', k.icon('star', 20, starred ? '#7d5260' : t.muted, { marginTop: '22px' })));
    const chip = (words: string, on = false, trail = '') => k.row({ height: '32px', paddingInline: '12px', gap: '6px', borderRadius: '8px', border: on ? 'none' : `1px solid ${t.line}`, backgroundColor: on ? '#e8def8' : 'transparent', flexShrink: 0 },
      on ? k.icon('check', 16, '#1d192b') : '', k.text(words, 14, { fontWeight: 500, color: on ? '#1d192b' : t.muted }), trail ? k.icon(trail, 16, t.muted) : '');
    const dest = (shape: string, words: string, on = false, badge = '') => k.col({ width: '80px', alignItems: 'center', gap: '4px', flexShrink: 0 },
      k.row({ position: 'relative', width: '64px', height: '32px', justifyContent: 'center', borderRadius: '16px', backgroundColor: on ? '#e8def8' : 'transparent' },
        k.icon(shape, 22, on ? '#1d192b' : t.muted),
        badge ? k.row({ position: 'absolute', left: '34px', top: '0px', height: '16px', paddingInline: '4px', borderRadius: '999px', backgroundColor: '#b3261e' }, k.text(badge, 11, { color: '#ffffff', fontWeight: 500 })) : ''),
      k.text(words, 12, { fontWeight: on ? 700 : 500, color: on ? t.text : t.muted }));
    return k.box({ position: 'relative', width: '390px', height: '844px' },
      k.col({ width: '390px', height: '844px' },
        statusBar(k),
        k.is('search', k.row({ alignSelf: 'stretch', height: '56px', marginInline: '16px', marginTop: '8px', gap: '16px', paddingInline: '16px', borderRadius: '28px', backgroundColor: '#ece6f0' },
          k.icon('menu', 22, t.text), k.text('Search in mail', 16, { color: t.muted }), grow(k),
          k.row({ width: '30px', height: '30px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#7d5260' }, k.text('A', 14, { color: '#ffffff', fontWeight: 500 })))),
        k.row({ gap: '8px', paddingInline: '16px', marginTop: '12px' }, chip('Unread', true), chip('Attachments'), chip('From', false, 'chevronDown')),
        k.text('Primary', 14, { fontWeight: 500, color: t.muted, paddingInline: '16px', marginTop: '16px', marginBottom: '4px' }),
        item('S', '#6750a4', 'Sofia Marin', '10:24', 'Re: venue options for the offsite', true),
        item('G', '#386a20', 'GitHub', '09:58', '[acme/api] Pull request #482 merged'),
        item('K', '#b3261e', 'Kai Tanaka', '08:12', 'Photos from Saturday 📸'),
        item('L', '#7d5260', 'Lin Wu', 'Yesterday', 'Quick question about the invoice'),
        grow(k),
        k.row({ alignSelf: 'stretch', height: '80px', paddingTop: '12px', justifyContent: 'space-around', alignItems: 'flex-start', backgroundColor: '#f3edf7' },
          dest('mail', 'Mail', true, '12'), dest(CHAT, 'Chat'), dest(VIDEO, 'Meet'), dest('settings', 'Settings'))),
      k.is('button', k.row({ position: 'absolute', right: '16px', bottom: '160px', height: '56px', paddingInline: '20px', gap: '12px', borderRadius: '16px', backgroundColor: '#eaddff', boxShadow: '0 4px 8px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)' },
        k.icon(PENCIL, 22, '#21005d'), k.text('Compose', 16, { color: '#21005d', fontWeight: 500 }))),
      k.row({ position: 'absolute', left: '16px', right: '16px', bottom: '96px', height: '48px', paddingLeft: '16px', paddingRight: '8px', borderRadius: '4px', backgroundColor: '#322f35', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' },
        k.text('Conversation archived', 14, { color: '#f5eff7' }), grow(k),
        k.is('button', k.row({ height: '40px', paddingInline: '12px', borderRadius: '20px' }, k.text('Undo', 14, { color: '#d0bcff', fontWeight: 500 })))));
  }),

  frame('Booking — guests stepper, price slider and date pickers', 390, 844, themes.warm, (k) => {
    const t = k.t;
    const round = (shape: string, off = false) => k.is('maybe', k.row({ width: '34px', height: '34px', justifyContent: 'center', borderRadius: '999px', border: `1px solid ${off ? t.line : t.muted}`, opacity: off ? 0.5 : 1, flexShrink: 0 }, k.icon(shape, 16, t.text)));
    const guests = (title: string, sub: string, n: string, off = false) => k.row({ alignSelf: 'stretch', paddingBlock: '14px', borderBottom: `1px solid ${t.line}` },
      k.col({ flexGrow: 1, gap: '2px' }, k.text(title, 16, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted })),
      k.row({ gap: '14px' }, round(MINUS, off), k.text(n, 16, { width: '14px', textAlign: 'center' }), round('plus')));
    const dateBox = (cap: string, value: string) => k.is('maybe', k.col({ flexGrow: 1, flexBasis: '0px', gap: '2px', paddingBlock: '10px', paddingInline: '14px', borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: t.field },
      k.text(cap, 11, { color: t.muted, fontWeight: 700, letterSpacing: '0.08em' }),
      k.row({ alignSelf: 'stretch' }, k.text(value, 15, { fontWeight: 500 }), grow(k), k.icon('chevronDown', 16, t.muted))));
    const roundIcon = (shape: string) => k.is('maybe', k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.soft }, k.icon(shape, 18, t.text)));
    const slider = k.box({ position: 'relative', alignSelf: 'stretch', height: '64px', marginTop: '8px' },
      k.row({ position: 'absolute', left: '160px', top: '0px', height: '28px', paddingInline: '10px', borderRadius: '8px', backgroundColor: t.text }, k.text('€180', 13, { color: '#ffffff', fontWeight: 600 })),
      k.box({ position: 'absolute', left: '186px', top: '24px', width: '8px', height: '8px', backgroundColor: t.text, transform: 'rotate(45deg)' }),
      k.box({ position: 'absolute', left: '0px', top: '46px', width: '350px', height: '4px', borderRadius: '2px', backgroundColor: t.line }),
      k.box({ position: 'absolute', left: '0px', top: '46px', width: '190px', height: '4px', borderRadius: '2px', backgroundColor: t.primary }),
      k.box({ position: 'absolute', left: '178px', top: '36px', width: '24px', height: '24px', borderRadius: '999px', backgroundColor: '#ffffff', border: `2px solid ${t.primary}`, boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }));
    return k.col({ width: '390px', height: '844px' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '52px', paddingInline: '16px', justifyContent: 'space-between' }, roundIcon('arrowLeft'), k.text('Your stay', 17, { fontWeight: 600 }), roundIcon('upload')),
      k.col({ alignSelf: 'stretch', paddingInline: '20px' },
        k.row({ gap: '12px', paddingBlock: '8px' },
          k.box({ width: '72px', height: '72px', borderRadius: '14px', backgroundImage: 'linear-gradient(135deg, #fdba74, #c2410c)', flexShrink: 0 }),
          k.col({ gap: '6px' }, k.text('Casa Lumière, Lisbon', 17, { fontWeight: 600 }),
            k.row({ gap: '6px' },
              k.row({ height: '22px', paddingInline: '6px', gap: '3px', borderRadius: '6px', backgroundColor: '#1c1917' }, k.icon('star', 11, '#facc15'), k.text('4.92', 12, { color: '#ffffff', fontWeight: 600 })),
              k.row({ height: '22px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#dcfce7' }, k.text('Free cancellation', 12, { color: '#166534', fontWeight: 500 }))))),
        k.row({ alignSelf: 'stretch', gap: '10px', marginTop: '16px' }, dateBox('CHECK-IN', 'Fri, 12 Sep'), dateBox('CHECK-OUT', 'Sun, 14 Sep')),
        k.text('Guests', 20, { fontWeight: 700, marginTop: '24px' }),
        guests('Adults', 'Ages 13 or above', '2'),
        guests('Children', 'Ages 2–12', '0', true),
        k.text('Max price per night', 20, { fontWeight: 700, marginTop: '24px' }),
        slider,
        k.row({ alignSelf: 'stretch', justifyContent: 'space-between' }, k.text('€40', 13, { color: t.muted }), k.text('€400+', 13, { color: t.muted }))),
      grow(k),
      k.row({ alignSelf: 'stretch', paddingInline: '20px', paddingTop: '14px', paddingBottom: '34px', borderTop: `1px solid ${t.line}`, backgroundColor: t.field },
        k.col({ flexGrow: 1, gap: '2px' }, k.text('€360 total', 18, { fontWeight: 700 }), k.text('2 nights · 12–14 Sep', 13, { color: t.muted, textDecoration: 'underline' })),
        k.is('button', k.row({ height: '52px', paddingInline: '32px', justifyContent: 'center', borderRadius: '12px', backgroundImage: 'linear-gradient(90deg, #e11d48, #c2410c)' }, k.text('Reserve', 17, { color: '#ffffff', fontWeight: 600 })))));
  }),

  frame('Messages — bubbles, composer and keyboard', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const bubble = (words: string, mine: boolean) => k.row({ alignSelf: mine ? 'flex-end' : 'flex-start', paddingInline: '14px', paddingBlock: '8px', borderRadius: '18px', backgroundColor: mine ? '#007aff' : '#e9e9eb' }, k.text(words, 17, { color: mine ? '#ffffff' : '#000000' }));
    const key = (ch: string, w = 33, size = 22, bg = '#ffffff', color = '#000000') => k.row({ width: `${w}px`, height: '42px', justifyContent: 'center', borderRadius: '5px', backgroundColor: bg, boxShadow: '0 1px 0 #898a8d', flexShrink: 0 }, k.text(ch, size, { color }));
    const keys = (s: string) => s.split('').map((c) => key(c)).join('');
    const GRAY = '#acb0bc';
    return k.col({ width: '390px', height: '844px', backgroundColor: '#ffffff' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '64px', paddingInline: '8px', borderBottom: `0.5px solid ${t.line}` },
        k.row({ gap: '4px', width: '80px' }, k.icon(CHEVRON_LEFT, 22, t.primary),
          k.row({ height: '20px', minWidth: '20px', paddingInline: '6px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary }, k.text('12', 13, { color: '#ffffff', fontWeight: 600 }))),
        grow(k),
        k.col({ alignItems: 'center', gap: '2px' },
          k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundImage: 'linear-gradient(#a5b4fc, #6366f1)' }, k.text('MO', 15, { color: '#ffffff', fontWeight: 600 })),
          k.row({ gap: '2px' }, k.text('Maya', 11), k.icon('chevronRight', 10, t.muted))),
        grow(k),
        k.row({ width: '80px', justifyContent: 'flex-end', paddingRight: '8px' }, k.is('maybe', k.icon(VIDEO, 24, t.primary)))),
      k.col({ alignSelf: 'stretch', flexGrow: 1, gap: '6px', paddingInline: '12px', paddingBottom: '8px', justifyContent: 'flex-end' },
        k.text('Today 6:12 PM', 11, { color: t.muted, alignSelf: 'center', marginBottom: '6px' }),
        bubble('Are we still on for tonight?', false),
        bubble('Yes! 7:30 at Nopa', true),
        bubble('👍', true),
        bubble('Perfect, I’ll book it', false),
        k.text('Delivered', 11, { color: t.muted, alignSelf: 'flex-end' })),
      k.row({ alignSelf: 'stretch', gap: '8px', paddingInline: '8px', paddingBlock: '6px' },
        k.is('maybe', k.row({ width: '34px', height: '34px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#e9e9eb', flexShrink: 0 }, k.icon('plus', 18, '#8e8e93'))),
        k.name('Input', k.is('field', k.row({ flexGrow: 1, height: '36px', paddingLeft: '12px', paddingRight: '8px', gap: '6px', borderRadius: '18px', border: '1px solid #c6c6c8' },
          k.box({ width: '2px', height: '20px', backgroundColor: t.primary }), k.text('iMessage', 17, { color: '#c7c7cc' }), grow(k), k.icon(MIC, 18, '#8e8e93'))))),
      k.col({ alignSelf: 'stretch', alignItems: 'center', gap: '11px', paddingBottom: '34px', backgroundColor: '#d1d3d9' },
        k.row({ alignSelf: 'stretch', height: '44px' }, ...['“I”', 'The', 'I’m'].map((w, i) => k.row({ flexGrow: 1, flexBasis: '0px', height: '44px', justifyContent: 'center', borderLeft: i ? '1px solid #b6b8bd' : 'none' }, k.text(w, 17)))),
        k.row({ gap: '6px' }, keys('QWERTYUIOP')),
        k.row({ gap: '6px' }, keys('ASDFGHJKL')),
        k.row({ gap: '6px' }, key('⇧', 44, 20, GRAY), keys('ZXCVBNM'), key('⌫', 44, 20, GRAY)),
        k.row({ gap: '6px' }, key('123', 88, 16, GRAY), key('space', 186, 16), k.is('maybe', key('send', 88, 16, '#007aff', '#ffffff')))));
  }),

  frame('Android — create account with outlined fields', 390, 844, themes.material, (k) => {
    const t = k.t;
    const outlined = (kind: Want, cap: string, value: string, o: { focus?: boolean, trail?: string, dim?: boolean } = {}) => k.is(kind, k.row({ position: 'relative', alignSelf: 'stretch', height: '56px', paddingInline: '16px', gap: '8px', borderRadius: '4px', border: o.focus ? `2px solid ${t.primary}` : `1px solid ${t.line}`, flexShrink: 0 },
      k.text(cap, 12, { position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: t.bg, color: o.focus ? t.primary : t.muted }),
      k.text(value, 16, { color: o.dim ? t.faint : t.text }),
      o.focus ? k.box({ width: '2px', height: '22px', marginLeft: '-6px', backgroundColor: t.primary }) : '',
      grow(k),
      o.trail === 'eye' ? k.is('eye', k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px' }, k.icon('eye', 22, t.muted))) : o.trail ? k.icon(o.trail, 22, t.muted) : ''));
    return k.col({ width: '390px', height: '844px' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '64px', paddingInline: '4px', gap: '4px' },
        k.is('maybe', k.row({ width: '48px', height: '48px', justifyContent: 'center', borderRadius: '999px' }, k.icon('arrowLeft', 24, t.text))),
        k.text('Create account', 22)),
      k.col({ alignSelf: 'stretch', paddingInline: '16px', gap: '22px', paddingTop: '12px' },
        outlined('field', 'First name', 'Priya'),
        outlined('field', 'Last name', 'Shar', { focus: true }),
        k.is('email', k.col({ alignSelf: 'stretch', height: '56px', paddingInline: '16px', justifyContent: 'center', gap: '2px', borderRadius: '4px 4px 0px 0px', borderBottom: `1px solid ${t.muted}`, backgroundColor: '#e6e0e9' },
          k.text('Email', 12, { color: t.muted }), k.text('priya.shar@mail.com', 16))),
        k.col({ alignSelf: 'stretch', gap: '4px' }, outlined('password', 'Password', '••••••••••', { trail: 'eye' }), k.text('At least 8 characters', 12, { color: t.muted, paddingInline: '16px' })),
        outlined('maybe', 'Country', 'India', { trail: 'chevronDown' }),
        outlined('field', 'Date of birth', 'DD/MM/YYYY', { trail: 'calendar', dim: true }),
        k.row({ gap: '12px' },
          k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '2px', backgroundColor: t.primary }, k.icon('check', 14, '#ffffff')),
          k.text('I agree to the Terms of Service', 14))),
      grow(k),
      k.row({ alignSelf: 'stretch', justifyContent: 'flex-end', gap: '8px', paddingInline: '16px', paddingBottom: '40px' },
        k.is('button', k.row({ height: '40px', paddingInline: '24px', borderRadius: '20px', backgroundColor: '#e8def8' }, k.text('Sign in instead', 14, { color: '#1d192b', fontWeight: 500 }))),
        k.is('button', k.row({ height: '40px', paddingInline: '24px', borderRadius: '20px', backgroundColor: t.primary }, k.text('Create account', 14, { color: '#ffffff', fontWeight: 500 })))));
  }),

  frame('iOS — edit contact form in grouped rows', 390, 844, themes.ios, (k) => {
    const t = k.t;
    const group = (...rows: string[]) => k.col({ alignSelf: 'stretch', marginInline: '16px', borderRadius: '10px', backgroundColor: '#ffffff', overflow: 'clip' }, ...rows);
    const sep = (first: boolean) => (first ? 'none' : `0.5px solid ${t.line}`);
    const fieldRow = (value: string, placeholder = false, first = false) => k.is('field', k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '16px', borderTop: sep(first) }, k.text(value, 17, { color: placeholder ? t.faint : t.text })));
    const roundSign = (color: string, shape: string) => k.row({ width: '22px', height: '22px', justifyContent: 'center', borderRadius: '999px', backgroundColor: color, flexShrink: 0 }, k.icon(shape, 14, '#ffffff'));
    return k.col({ width: '390px', height: '844px' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '16px', justifyContent: 'space-between' },
        k.text('Cancel', 17, { color: t.primary }), k.text('Edit Contact', 17, { fontWeight: 600 }), k.text('Done', 17, { color: t.primary, fontWeight: 600 })),
      k.col({ alignSelf: 'stretch', alignItems: 'center', gap: '10px', paddingBlock: '14px' },
        k.row({ width: '96px', height: '96px', justifyContent: 'center', borderRadius: '999px', backgroundImage: 'linear-gradient(#a7aab3, #868a96)' }, k.text('AS', 38, { color: '#ffffff', fontWeight: 500 })),
        k.is('button', k.row({ height: '28px', paddingInline: '12px', borderRadius: '999px', backgroundColor: '#e5e5ea' }, k.text('Edit', 15, { color: t.primary, fontWeight: 500 })))),
      group(fieldRow('Ana', false, true), fieldRow('Silva'), fieldRow('Company', true)),
      k.box({ height: '32px' }),
      group(
        k.row({ alignSelf: 'stretch', height: '44px', paddingLeft: '16px', gap: '12px' },
          k.is('maybe', roundSign('#ff3b30', MINUS)),
          k.row({ gap: '4px', width: '76px' }, k.text('mobile', 17, { color: t.primary }), k.icon('chevronRight', 12, t.faint)),
          k.is('field', k.row({ flexGrow: 1, height: '44px', borderLeft: `0.5px solid ${t.line}`, paddingLeft: '12px' }, k.text('(415) 555-0134', 17)))),
        k.is('maybe', k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '16px', gap: '12px', borderTop: sep(false) }, roundSign('#34c759', 'plus'), k.text('add phone', 17)))),
      k.box({ height: '32px' }),
      group(k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '16px' }, k.text('Ringtone', 17), grow(k), k.text('Default', 17, { color: t.muted }), k.icon('chevronRight', 14, t.faint, { marginLeft: '6px' }))),
      k.box({ height: '32px' }),
      group(k.is('maybe', k.col({ alignSelf: 'stretch', height: '88px', paddingBlock: '11px', paddingInline: '16px' }, k.text('Notes', 17, { color: t.faint })))),
      grow(k),
      k.is('button', k.row({ alignSelf: 'stretch', height: '44px', marginInline: '16px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#ffffff' }, k.text('Delete Contact', 17, { color: '#ff3b30' }))),
      k.box({ height: '40px' }));
  }),
];

// Loud brands, part one.
const brands = () => [
  frame('Neon arena — game lobby', 1280, 800, neon, (k) => {
    const t = k.t;
    const GRAD = 'linear-gradient(90deg, #22d3ee 0%, #a855f7 100%)';
    const caps = (w: string, size: number, style: object = {}) => k.text(w, size, { letterSpacing: '0.16em', fontWeight: 700, ...style });
    const navItem = (w: string, on = false) => k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '20px', borderLeft: on ? '3px solid #22d3ee' : '3px solid transparent', backgroundColor: on ? 'rgba(34,211,238,0.10)' : 'transparent' }, caps(w, 14, { color: on ? '#22d3ee' : t.muted }));
    const mode = (title: string, desc: string, size: string, on = false) => k.col({ width: '230px', height: '250px', padding: '20px', gap: '8px', justifyContent: 'flex-end', borderRadius: '6px', border: on ? '1px solid #22d3ee' : `1px solid ${t.line}`, boxShadow: on ? '0 0 24px rgba(34,211,238,0.45), inset 0 0 24px rgba(34,211,238,0.12)' : 'none', backgroundImage: on ? 'linear-gradient(180deg, rgba(34,211,238,0.05), rgba(168,85,247,0.25))' : 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.06))', flexShrink: 0 },
      k.row({ height: '20px', paddingInline: '6px', borderRadius: '2px', border: '1px solid rgba(168,85,247,0.7)', alignSelf: 'flex-start' }, caps(size, 10, { color: '#d8b4fe' })),
      caps(title, 24, { color: '#ffffff' }), k.text(desc, 14, { color: t.muted }));
    const state = (w: string, color: string) => k.row({ height: '20px', paddingInline: '8px', borderRadius: '2px', border: `1px solid ${color}`, alignSelf: 'flex-start' }, caps(w, 10, { color }));
    const friend = (initials: string, who: string, now: string, color: string, invite: boolean) => k.row({ alignSelf: 'stretch', gap: '12px', paddingBlock: '10px', borderBottom: `1px solid ${t.line}` },
      k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '4px', backgroundColor: t.soft, boxShadow: `0 0 0 1px ${color}`, flexShrink: 0 }, caps(initials, 12, { color: '#ffffff', letterSpacing: '0.04em' })),
      k.col({ flexGrow: 1, gap: '4px' }, k.text(who, 16, { fontWeight: 700 }), state(now, color)),
      invite ? k.is('button', k.row({ height: '30px', paddingInline: '12px', gap: '6px', borderRadius: '2px', border: '1px solid #22d3ee', backgroundColor: 'rgba(34,211,238,0.08)' }, k.icon('plus', 12, '#22d3ee'), caps('INVITE', 12, { color: '#22d3ee' }))) : '');
    const slot = (initials: string) => k.row({ width: '44px', height: '44px', justifyContent: 'center', borderRadius: '4px', backgroundImage: 'linear-gradient(135deg, #312e81, #701a75)', boxShadow: '0 0 0 1px #22d3ee' }, caps(initials, 12, { color: '#ffffff', letterSpacing: '0.04em' }));
    const empty = () => k.is('maybe', k.row({ width: '44px', height: '44px', justifyContent: 'center', borderRadius: '4px', border: '1px dashed #6d5a9e' }, k.icon('plus', 16, '#6d5a9e')));
    return k.row({ width: '1280px', height: '800px', alignItems: 'stretch', backgroundImage: 'radial-gradient(circle at 60% 10%, #3b0764 0%, #0a0614 55%)' },
      k.col({ width: '200px', paddingBlock: '28px', gap: '4px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
        caps('NEXUS', 26, { color: '#ffffff', paddingInline: '20px', marginBottom: '28px', letterSpacing: '0.3em' }),
        navItem('PLAY', true), navItem('STORE'), navItem('CAREER'), navItem('SQUAD'), navItem('SETTINGS')),
      k.col({ flexGrow: 1, paddingBlock: '28px', paddingInline: '36px', gap: '24px' },
        k.row({ alignSelf: 'stretch', gap: '12px' }, caps('SELECT MODE', 14, { color: t.muted }), grow(k),
          k.row({ height: '32px', paddingInline: '12px', gap: '8px', borderRadius: '2px', border: '1px solid rgba(236,72,153,0.6)', backgroundColor: 'rgba(236,72,153,0.08)' }, k.text('⬡', 14, { color: '#f472b6' }), k.text('2,450', 15, { fontWeight: 700 })),
          k.row({ height: '32px', paddingInline: '10px', borderRadius: '2px', backgroundColor: t.soft }, caps('LVL 42', 12, { color: '#ffffff' })),
          k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#1d1236', boxShadow: '0 0 0 2px #22d3ee, 0 0 12px rgba(34,211,238,0.6)' }, caps('RX', 12, { color: '#ffffff', letterSpacing: '0.02em' }))),
        k.row({ gap: '20px' }, mode('RANKED', 'Climb the ladder. Lose rank on leave.', '5V5', true), mode('CASUAL', 'Nothing on the line.', '5V5'), mode('ARCADE', 'Rotating weekly chaos.', '3V3')),
        k.row({ gap: '16px' },
          k.name('Badge', k.row({ height: '28px', paddingInline: '12px', gap: '6px', borderRadius: '2px', backgroundImage: GRAD }, k.icon('star', 12, '#05010d'), caps('DIAMOND II', 12, { color: '#05010d' }))),
          k.text('Top 3.2% this season', 14, { color: t.muted })),
        grow(k),
        k.row({ gap: '28px' },
          k.name('CTA', k.is('button', k.row({ width: '340px', height: '68px', justifyContent: 'center', backgroundImage: GRAD, clipPath: 'polygon(16px 0, 100% 0, calc(100% - 16px) 100%, 0 100%)', boxShadow: '0 0 32px rgba(34,211,238,0.5)' }, caps('PLAY NOW', 24, { color: '#05010d', letterSpacing: '0.24em' })))),
          k.col({ gap: '2px' }, caps('READY CHECK', 12, { color: t.muted }), k.text('0:12', 28, { fontWeight: 700, color: '#22d3ee' }))),
        k.col({ alignSelf: 'stretch', gap: '8px' },
          k.row({ alignSelf: 'stretch' }, caps('SEASON 7 · TIER 23', 12, { color: t.muted }), grow(k), k.text('2,340 / 3,000 XP', 13, { color: t.muted })),
          k.box({ alignSelf: 'stretch', height: '6px', borderRadius: '1px', backgroundColor: t.soft }, k.box({ width: '78%', height: '6px', backgroundImage: GRAD })))),
      k.col({ width: '300px', paddingBlock: '28px', paddingInline: '20px', gap: '12px', borderLeft: `1px solid ${t.line}`, backgroundColor: 'rgba(10,6,20,0.6)', flexShrink: 0 },
        caps('SQUAD 2/5', 14, { color: '#ffffff' }),
        k.row({ gap: '8px' }, slot('RX'), slot('VY'), empty(), empty(), empty()),
        k.is('search', k.row({ alignSelf: 'stretch', height: '40px', marginTop: '12px', gap: '8px', paddingInline: '12px', borderRadius: '2px', backgroundColor: t.field, border: '1px solid rgba(34,211,238,0.35)' }, k.icon('search', 14, '#22d3ee'), caps('FIND PLAYERS', 12, { color: t.faint }))),
        friend('VY', 'Vyper', 'IN MATCH', '#f472b6', false),
        friend('KO', 'Kodiak', 'ONLINE', '#22d3ee', true),
        friend('LX', 'Lux_77', 'ONLINE', '#22d3ee', true),
        friend('MB', 'mbappe_fan', 'AWAY', '#a99bd1', true)));
  }),

  frame('Brutalist shop — product page', 1280, 800, brutal, (k) => {
    const HARD = (n: number) => `${n}px ${n}px 0 #000000`;
    const caps = (w: string, size: number, style: object = {}) => k.text(w, size, { fontWeight: 900, letterSpacing: '0.08em', ...style });
    const slab = (style: object, ...kids: string[]) => k.row({ border: '3px solid #000000', boxShadow: HARD(4), flexShrink: 0, ...style }, ...kids);
    const tag = (w: string, bg: string) => slab({ height: '34px', paddingInline: '12px', backgroundColor: bg, boxShadow: HARD(3) }, caps(w, 13));
    const size = (w: string, on = false) => slab({ width: '52px', height: '52px', justifyContent: 'center', backgroundColor: on ? '#000000' : '#ffffff', boxShadow: on ? 'none' : HARD(3) }, k.text(w, 18, { fontWeight: 800, color: on ? '#ffffff' : '#000000' }));
    const step = (w: string, side: 'left' | 'right') => k.is('maybe', k.row({ width: '56px', height: '58px', justifyContent: 'center', ...(side === 'left' ? { borderRight: '3px solid #000000' } : { borderLeft: '3px solid #000000' }) }, k.text(w, 26, { fontWeight: 800 })));
    return k.col({ width: '1280px', height: '800px' },
      k.row({ alignSelf: 'stretch', height: '84px', paddingInline: '40px', gap: '32px', borderBottom: '3px solid #000000', flexShrink: 0 },
        k.text('GOODS™', 34, { fontWeight: 900, letterSpacing: '-0.02em' }),
        k.text('SHOP', 16, { fontWeight: 800, borderBottom: '4px solid #000000' }), k.text('DROPS', 16, { fontWeight: 800 }), k.text('ABOUT', 16, { fontWeight: 800 }),
        grow(k),
        k.is('maybe', slab({ height: '44px', paddingInline: '16px', gap: '8px', backgroundColor: '#ffffff' }, caps('CART', 14),
          k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#ff5c39', border: '2px solid #000000' }, k.text('2', 12, { fontWeight: 800 }))))),
      k.row({ alignSelf: 'stretch', flexGrow: 1, padding: '40px', gap: '56px', alignItems: 'flex-start' },
        k.box({ position: 'relative', width: '520px', height: '440px', flexShrink: 0 },
          k.box({ position: 'absolute', left: '0px', top: '0px', width: '500px', height: '420px', border: '3px solid #000000', boxShadow: HARD(10), backgroundImage: 'linear-gradient(135deg, #a5f3fc 0%, #c4b5fd 100%)' }),
          k.row({ position: 'absolute', left: '400px', top: '-16px', width: '104px', height: '104px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#ff5c39', border: '3px solid #000000', boxShadow: HARD(4), transform: 'rotate(-12deg)' }, k.text('-40%', 26, { fontWeight: 900 }))),
        k.col({ flexGrow: 1, gap: '18px' },
          k.row({ gap: '12px' }, k.name('Tag', tag('NEW', '#b8f2e6')), tag('HANDMADE', '#ffffff'), tag('ONLY 12 LEFT', '#ffe066')),
          k.text('CHUNKY MUG 02', 64, { fontWeight: 900, letterSpacing: '-0.03em', lineHeight: '64px' }),
          k.row({ gap: '14px', alignItems: 'baseline' }, k.text('€24', 40, { fontWeight: 900 }), k.text('€40', 22, { fontWeight: 700, color: '#777777', textDecoration: 'line-through' })),
          k.text('Stoneware. Dishwasher safe. Holds a frankly irresponsible 600 ml.', 18, { color: '#333333' }),
          k.col({ gap: '10px' }, caps('SIZE', 13), k.row({ gap: '12px' }, size('S'), size('M', true), size('L'))),
          k.row({ gap: '16px', marginTop: '8px' },
            slab({ height: '64px', backgroundColor: '#ffffff' }, step('−', 'left'), k.row({ width: '56px', height: '58px', justifyContent: 'center' }, k.text('1', 22, { fontWeight: 800 })), step('+', 'right')),
            k.name('Button', k.is('button', slab({ height: '64px', paddingInline: '32px', gap: '12px', backgroundColor: '#ff5c39', boxShadow: HARD(6) }, caps('ADD TO CART', 18), k.icon('arrowRight', 22, '#000000')))),
            k.is('button', slab({ height: '64px', paddingInline: '24px', gap: '10px', backgroundColor: '#ffffff', boxShadow: HARD(6) }, k.icon('heart', 20, '#000000'), caps('WISHLIST', 16)))))),
      k.row({ alignSelf: 'stretch', height: '120px', paddingInline: '40px', gap: '20px', backgroundColor: '#000000', flexShrink: 0 },
        k.text('GET 10% OFF YOUR FIRST ORDER', 28, { color: '#ffe066', fontWeight: 900 }),
        grow(k),
        k.is('email', k.row({ width: '340px', height: '60px', paddingInline: '18px', backgroundColor: '#ffffff', border: '3px solid #ffe066' }, k.text('YOUR@EMAIL.COM', 16, { color: '#777777', fontWeight: 700, letterSpacing: '0.06em' }))),
        k.is('button', k.row({ height: '60px', paddingInline: '28px', backgroundColor: '#ffe066', border: '3px solid #ffe066', boxShadow: '6px 6px 0 #ff5c39' }, caps('SUBSCRIBE', 18)))));
  }),

  frame('Pastel habits — emoji tags beside an emoji button', 390, 844, pastel, (k) => {
    const t = k.t;
    const day = (l: string, n: string, state: 'today' | 'done' | 'next') => k.col({ width: '40px', alignItems: 'center', gap: '6px', flexShrink: 0 },
      k.text(l, 12, { color: t.muted, fontWeight: 700 }),
      k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: state === 'today' ? '#e9d5ff' : 'transparent', border: state === 'next' ? `1.5px dashed ${t.faint}` : 'none' }, k.text(n, 15, { fontWeight: 800 })),
      k.box({ width: '5px', height: '5px', borderRadius: '999px', backgroundColor: state === 'done' ? '#86efac' : 'transparent' }));
    const pill = (w: string, bg: string) => k.row({ height: '30px', paddingInline: '12px', borderRadius: '999px', backgroundColor: bg, flexShrink: 0 }, k.text(w, 13, { fontWeight: 700 }));
    const habit = (emoji: string, bg: string, title: string, sub: string, done: boolean) => k.name('Card', k.row({ alignSelf: 'stretch', padding: '14px', gap: '14px', borderRadius: '28px', backgroundColor: '#ffffff', boxShadow: '0 6px 20px rgba(123,97,160,0.08)' },
      k.row({ width: '48px', height: '48px', justifyContent: 'center', borderRadius: '18px', backgroundColor: bg, flexShrink: 0 }, k.text(emoji, 24)),
      k.col({ flexGrow: 1, gap: '2px' }, k.text(title, 16, { fontWeight: 800 }), k.text(sub, 13, { color: t.muted })),
      k.is('maybe', k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundColor: done ? '#86efac' : 'transparent', border: done ? 'none' : `2px solid ${t.line}`, flexShrink: 0 }, done ? k.icon('check', 18, '#14532d') : ''))));
    const seg = (w: string, on = false) => k.row({ flexGrow: 1, flexBasis: '0px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: on ? '#ffffff' : 'transparent', boxShadow: on ? '0 2px 6px rgba(123,97,160,0.15)' : 'none' }, k.text(w, 14, { fontWeight: 800, color: on ? t.text : t.muted }));
    return k.col({ width: '390px', height: '844px', paddingBottom: '34px' },
      statusBar(k),
      k.col({ alignSelf: 'stretch', flexGrow: 1, paddingInline: '20px', gap: '16px' },
        k.col({ gap: '2px', marginTop: '6px' }, k.text('Thursday, 4 Sep', 13, { color: t.muted, fontWeight: 700 }), k.text('Good morning, Lu ☀️', 26, { fontWeight: 800 })),
        k.row({ alignSelf: 'stretch', justifyContent: 'space-between' }, day('M', '1', 'done'), day('T', '2', 'done'), day('W', '3', 'done'), day('T', '4', 'today'), day('F', '5', 'next'), day('S', '6', 'next'), day('S', '7', 'next')),
        k.row({ gap: '8px' }, k.name('Tag', pill('🧘 Mindful', '#e9d5ff')), pill('💧 Health', '#cffafe'), pill('📚 Learn', '#fde68a')),
        habit('🧘', '#e9d5ff', 'Meditate', '10 min · 🔥 12 day streak', true),
        habit('💧', '#cffafe', 'Drink water', '5 of 8 glasses', false),
        habit('📚', '#fde68a', 'Read', '20 pages', false),
        k.row({ alignSelf: 'stretch', padding: '16px', gap: '14px', borderRadius: '28px', backgroundColor: '#fce7f3' },
          k.row({ width: '52px', height: '52px', justifyContent: 'center', borderRadius: '999px', border: '6px solid #f9a8d4', flexShrink: 0 }, k.text('1/3', 13, { fontWeight: 800 })),
          k.col({ gap: '2px' }, k.text('1 of 3 done today', 16, { fontWeight: 800 }), k.text('You’re ahead of last week', 13, { color: t.muted }))),
        grow(k),
        k.name('Button', k.is('button', k.row({ alignSelf: 'stretch', height: '54px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#e9d5ff' }, k.text('✨ Add habit', 16, { fontWeight: 800 })))),
        k.row({ alignSelf: 'stretch', padding: '4px', borderRadius: '999px', backgroundColor: t.soft }, seg('Today', true), seg('Week'), seg('Month'))));
  }),

  frame('Glass — music app sign in on a gradient', 390, 844, glass, (k) => {
    const t = k.t;
    const pane = { backgroundColor: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.35)', backdropFilter: 'blur(20px)' };
    const genre = (w: string, on = false) => k.row({ height: '30px', paddingInline: '12px', borderRadius: '999px', ...pane, backgroundColor: on ? 'rgba(255,255,255,0.32)' : pane.backgroundColor }, k.text(w, 13, { fontWeight: 600 }));
    return k.box({ position: 'relative', width: '390px', height: '844px', overflow: 'clip', backgroundImage: 'linear-gradient(160deg, #7c3aed 0%, #db2777 55%, #f59e0b 100%)' },
      k.box({ position: 'absolute', left: '-80px', top: '120px', width: '260px', height: '260px', borderRadius: '999px', backgroundColor: 'rgba(56,189,248,0.45)', filter: 'blur(40px)' }),
      k.box({ position: 'absolute', left: '220px', top: '520px', width: '240px', height: '240px', borderRadius: '999px', backgroundColor: 'rgba(250,204,21,0.4)', filter: 'blur(50px)' }),
      k.col({ position: 'absolute', left: '0px', top: '0px', width: '390px', height: '844px', alignItems: 'center' },
        statusBar(k, '#ffffff'),
        k.row({ width: '358px', marginTop: '8px', paddingBlock: '10px', paddingInline: '12px', gap: '10px', borderRadius: '18px', ...pane },
          k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '10px', backgroundImage: 'linear-gradient(135deg, #f472b6, #6366f1)', flexShrink: 0 }, k.icon('play', 14, '#ffffff')),
          k.col({ flexGrow: 1 }, k.text('New release', 12, { color: t.muted, fontWeight: 600 }), k.text('Lumen — “Night Swim” is out now', 14, { fontWeight: 600 })),
          k.text('now', 12, { color: t.muted })),
        k.text('Listen without limits', 30, { fontWeight: 800, marginTop: '52px' }),
        k.text('Sign in to pick up where you left off.', 15, { color: t.muted, marginTop: '8px' }),
        k.row({ gap: '8px', marginTop: '20px' }, genre('Lo-fi', true), genre('Jazz'), genre('House'), genre('Ambient')),
        k.col({ width: '350px', marginTop: '28px', padding: '20px', gap: '12px', borderRadius: '28px', backgroundColor: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.25)', backdropFilter: 'blur(24px)' },
          k.is('email', k.row({ alignSelf: 'stretch', height: '52px', paddingInline: '16px', gap: '10px', borderRadius: '16px', ...pane }, k.icon('mail', 18, t.muted), k.text('Email', 16, { color: t.faint }))),
          k.is('password', k.row({ alignSelf: 'stretch', height: '52px', paddingInline: '16px', gap: '10px', borderRadius: '16px', ...pane }, k.icon('lock', 18, t.muted), k.text('Password', 16, { color: t.faint }), grow(k), k.is('eye', k.icon('eyeOff', 18, t.muted)))),
          k.row({ alignSelf: 'stretch', justifyContent: 'flex-end' }, k.text('Forgot password?', 13, { color: t.muted, fontWeight: 600 })),
          k.is('button', k.row({ alignSelf: 'stretch', height: '52px', justifyContent: 'center', borderRadius: '16px', backgroundColor: '#ffffff' }, k.text('Sign in', 16, { color: '#2a1250', fontWeight: 700 }))),
          k.row({ alignSelf: 'stretch', gap: '10px' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: 'rgba(255,255,255,0.3)' }), k.text('or', 13, { color: t.muted }), k.box({ flexGrow: 1, height: '1px', backgroundColor: 'rgba(255,255,255,0.3)' })),
          k.is('button', k.row({ alignSelf: 'stretch', height: '52px', justifyContent: 'center', gap: '10px', borderRadius: '16px', ...pane }, k.icon(APPLE, 18, '#ffffff'), k.text('Continue with Apple', 16, { fontWeight: 600 })))),
        k.row({ gap: '4px', marginTop: '20px' }, k.text('New here?', 14, { color: t.muted }), k.text('Create an account', 14, { fontWeight: 700 }))));
  }),
];

// Loud brands, part two.
const brands2 = () => [
  frame('Editorial — newspaper front page', 1280, 900, editorial, (k) => {
    const t = k.t;
    const SANS = "'Franklin Gothic Medium', 'Helvetica Neue', Arial, sans-serif";
    const sans = (w: string, size: number, style: object = {}) => k.text(w, size, { fontFamily: SANS, ...style });
    const kicker = (w: string, color = '#c8102e') => sans(w, 12, { color, fontWeight: 700, letterSpacing: '0.12em' });
    const story = (head: string, dek: string, by: string) => k.col({ alignSelf: 'stretch', gap: '6px', paddingBlock: '14px', borderBottom: `1px solid ${t.line}` },
      k.text(head, 20, { fontWeight: 700, whiteSpace: 'normal' }), dek ? k.text(dek, 15, { color: t.muted, whiteSpace: 'normal' }) : '', sans(by, 11, { color: t.faint, letterSpacing: '0.06em' }));
    const ranked = (n: string, head: string) => k.row({ alignSelf: 'stretch', gap: '12px', alignItems: 'flex-start', paddingBlock: '8px', borderBottom: `1px solid ${t.line}` }, k.text(n, 28, { color: '#c8102e', fontWeight: 700, lineHeight: '28px' }), k.text(head, 15, { fontWeight: 700, whiteSpace: 'normal' }));
    return k.col({ width: '1280px', height: '900px', paddingInline: '48px' },
      k.row({ alignSelf: 'stretch', height: '48px', gap: '16px' },
        sans('THURSDAY, DECEMBER 4, 2026', 11, { letterSpacing: '0.1em', fontWeight: 700 }),
        sans('Today’s Paper', 11, { color: t.muted, textDecoration: 'underline' }),
        grow(k),
        k.is('button', k.row({ height: '30px', paddingInline: '12px', borderRadius: '2px', backgroundColor: '#1a5fb4' }, sans('SUBSCRIBE FOR €1/WEEK', 11, { color: '#ffffff', fontWeight: 700, letterSpacing: '0.08em' }))),
        sans('Log in', 12, { fontWeight: 600 })),
      k.row({ alignSelf: 'stretch', justifyContent: 'center', paddingBlock: '6px', borderBottom: `1px solid ${t.text}` }, k.text('The Morning Ledger', 64, { fontFamily: "'Old English Text MT', 'UnifrakturCook', serif", fontWeight: 700 })),
      k.row({ alignSelf: 'stretch', height: '40px', justifyContent: 'center', gap: '28px', borderBottom: `3px double ${t.text}` }, ...['World', 'U.S.', 'Politics', 'Business', 'Opinion', 'Tech', 'Science', 'Arts', 'Food'].map((w) => sans(w, 13, { fontWeight: 600 }))),
      k.row({ alignSelf: 'stretch', flexGrow: 1, gap: '32px', paddingTop: '22px', alignItems: 'flex-start' },
        k.col({ width: '720px', gap: '10px', flexShrink: 0 },
          k.row({ gap: '10px' },
            k.row({ height: '20px', paddingInline: '6px', gap: '5px', borderRadius: '2px', backgroundColor: '#c8102e' }, k.box({ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: '#ffffff' }), sans('LIVE', 11, { color: '#ffffff', fontWeight: 800, letterSpacing: '0.1em' })),
            sans('Updated 6 min ago', 12, { color: t.muted })),
          k.text('Ministers Reach Late-Night Deal on Coastal Flood Defences', 40, { fontWeight: 700, lineHeight: '46px', whiteSpace: 'normal' }),
          k.text('The agreement, brokered after nine hours of talks, commits €4.2 billion over a decade but leaves the hardest questions to the regions.', 18, { color: t.muted, lineHeight: '26px', whiteSpace: 'normal' }),
          k.box({ alignSelf: 'stretch', height: '300px', backgroundImage: 'linear-gradient(180deg, #9ab0c4, #4b6478)' }),
          sans('A sea wall under construction near Ostend. Photograph by Inès Moreau for The Ledger', 11, { color: t.faint }),
          k.row({ gap: '20px', marginTop: '4px' },
            k.row({ gap: '6px' }, k.icon(SHARE, 14, t.text), sans('Share full article', 12, { fontWeight: 600 })),
            k.row({ gap: '6px' }, k.icon(CHAT, 14, t.text), sans('214', 12, { fontWeight: 600 })),
            sans('Read more →', 12, { fontWeight: 700, color: '#1a5fb4' }))),
        k.col({ flexGrow: 1 },
          kicker('OPINION'),
          story('The Flood Deal Is a Start. It Is Not a Plan.', '', 'BY THE EDITORIAL BOARD'),
          story('What My Grandmother’s Village Knew About Water', 'An essay on living with the sea instead of against it.', 'BY HELEN VAART'),
          k.col({ alignSelf: 'stretch', marginTop: '20px', padding: '20px', gap: '12px', border: `1px solid ${t.text}`, backgroundColor: t.soft },
            kicker('NEWSLETTER', t.text),
            k.text('The Morning Briefing', 24, { fontWeight: 700 }),
            k.text('Everything you need to know, before your coffee cools.', 15, { color: t.muted, whiteSpace: 'normal' }),
            k.is('email', k.row({ alignSelf: 'stretch', height: '42px', borderBottom: `1px solid ${t.text}` }, sans('Email address', 15, { color: t.faint }))),
            k.row({ alignSelf: 'stretch', gap: '14px' },
              k.is('button', k.row({ height: '40px', paddingInline: '20px', backgroundColor: t.text }, sans('Sign Up', 14, { color: '#ffffff', fontWeight: 700 }))),
              sans('Privacy policy', 12, { color: t.muted, textDecoration: 'underline' }))),
          k.col({ alignSelf: 'stretch', marginTop: '20px', gap: '2px' }, kicker('MOST READ', t.text), ranked('1', 'The Quiet Return of the Night Train'), ranked('2', 'Inside the Race to Save Europe’s Wetlands')))));
  }),

  frame('Retro desktop — Save As dialog', 800, 600, retro, (k) => {
    const RAISED = { backgroundColor: '#c0c0c0', borderTop: '2px solid #ffffff', borderLeft: '2px solid #ffffff', borderRight: '2px solid #404040', borderBottom: '2px solid #404040' };
    const SUNKEN = { borderTop: '2px solid #808080', borderLeft: '2px solid #808080', borderRight: '2px solid #ffffff', borderBottom: '2px solid #ffffff' };
    const MONO = "'Fixedsys', 'Courier New', monospace";
    const btn = (w: string, isDefault = false) => k.is('button', k.row({ width: '80px', height: '24px', justifyContent: 'center', ...RAISED, boxShadow: isDefault ? '0 0 0 1px #000000' : 'none', flexShrink: 0 }, k.text(w, 12)));
    const ctl = (ch: string) => k.is('maybe', k.row({ width: '18px', height: '16px', justifyContent: 'center', ...RAISED, flexShrink: 0 }, k.text(ch, 10, { fontWeight: 700, lineHeight: '10px' })));
    const titleBar = (title: string, active = true) => k.row({ alignSelf: 'stretch', height: '20px', paddingInline: '3px', gap: '2px', backgroundImage: active ? 'linear-gradient(90deg, #000080, #1084d0)' : 'linear-gradient(90deg, #808080, #b5b5b5)' },
      k.text(title, 12, { color: '#ffffff', fontWeight: 700 }), grow(k), ctl('_'), ctl('□'), k.box({ width: '2px' }), ctl('×'));
    const desktopIcon = (label: string, y: number, selected = false) => k.col({ position: 'absolute', left: '16px', top: `${y}px`, width: '72px', alignItems: 'center', gap: '4px' },
      k.box({ width: '32px', height: '32px', border: '1px solid #000000', backgroundImage: 'linear-gradient(135deg, #ffffe0, #c0c000)' }),
      k.text(label, 11, { color: '#ffffff', paddingInline: '2px', backgroundColor: selected ? '#000080' : 'transparent', border: selected ? '1px dotted #ffff00' : 'none' }));
    const arrow = () => k.row({ width: '16px', height: '18px', justifyContent: 'center', ...RAISED }, k.text('▼', 8));
    const listRow = (w: string, selected = false) => k.row({ alignSelf: 'stretch', height: '18px', paddingInline: '4px', gap: '4px', backgroundColor: selected ? '#000080' : 'transparent' }, k.icon(FOLDER_UP, 12, selected ? '#ffffff' : '#000000'), k.text(w, 12, { color: selected ? '#ffffff' : '#000000' }));
    const panel = (w: string, width: string) => k.row({ width, height: '20px', paddingInline: '4px', ...SUNKEN, flexShrink: 0 }, k.text(w, 11));
    return k.box({ position: 'relative', width: '800px', height: '600px', backgroundColor: '#008080' },
      desktopIcon('My Computer', 16), desktopIcon('Recycle Bin', 88, true),
      k.col({ position: 'absolute', left: '110px', top: '30px', width: '560px', height: '380px', padding: '2px', ...RAISED },
        titleBar('Notepad - untitled.txt', false),
        k.row({ alignSelf: 'stretch', height: '20px', gap: '14px', paddingInline: '6px' }, ...['File', 'Edit', 'Search', 'Help'].map((w) => k.text(w, 12))),
        k.is('maybe', k.col({ alignSelf: 'stretch', flexGrow: 1, padding: '4px', backgroundColor: '#ffffff', ...SUNKEN },
          k.text('Shopping list:', 13, { fontFamily: MONO }), k.text('- coffee', 13, { fontFamily: MONO }), k.text('- floppy disks (10)', 13, { fontFamily: MONO }))),
        k.row({ alignSelf: 'stretch', height: '22px', gap: '2px', paddingTop: '2px' }, k.row({ flexGrow: 1, height: '20px', paddingInline: '4px', ...SUNKEN }, k.text('For Help, press F1', 11)), panel('Ln 3, Col 14', '110px'), panel('100%', '60px'))),
      k.col({ position: 'absolute', left: '220px', top: '140px', width: '420px', padding: '2px', ...RAISED, boxShadow: '2px 2px 0 #000000' },
        titleBar('Save As'),
        k.col({ alignSelf: 'stretch', padding: '10px', gap: '8px' },
          k.row({ alignSelf: 'stretch', gap: '8px' },
            k.text('Save in:', 12, { width: '80px' }),
            k.is('maybe', k.row({ flexGrow: 1, height: '22px', paddingLeft: '4px', gap: '4px', backgroundColor: '#ffffff', ...SUNKEN }, k.icon(FOLDER_UP, 12, '#000000'), k.text('My Documents', 12), grow(k), arrow())),
            k.is('maybe', k.row({ width: '24px', height: '22px', justifyContent: 'center', ...RAISED }, k.icon(FOLDER_UP, 14, '#000000')))),
          k.col({ alignSelf: 'stretch', height: '100px', padding: '2px', backgroundColor: '#ffffff', ...SUNKEN }, listRow('Letters'), listRow('Recipes', true), listRow('Taxes 1997')),
          k.row({ alignSelf: 'stretch', gap: '8px' },
            k.text('File name:', 12, { width: '80px' }),
            k.is('field', k.row({ flexGrow: 1, height: '22px', paddingLeft: '4px', backgroundColor: '#ffffff', ...SUNKEN }, k.text('untitled.txt', 12, { color: '#ffffff', backgroundColor: '#000080' }))),
            btn('Save', true)),
          k.row({ alignSelf: 'stretch', gap: '8px' },
            k.text('Save as type:', 12, { width: '80px' }),
            k.is('maybe', k.row({ flexGrow: 1, height: '22px', paddingLeft: '4px', backgroundColor: '#ffffff', ...SUNKEN }, k.text('Text Documents (*.txt)', 12), grow(k), arrow())),
            btn('Cancel')))),
      k.row({ position: 'absolute', left: '0px', bottom: '0px', width: '800px', height: '30px', gap: '4px', paddingInline: '2px', backgroundColor: '#c0c0c0', borderTop: '2px solid #ffffff' },
        k.is('button', k.row({ height: '24px', paddingInline: '4px', gap: '4px', ...RAISED }, k.box({ width: '16px', height: '14px', backgroundImage: 'linear-gradient(135deg, #ff0000 0%, #ff0000 25%, #00a000 25%, #00a000 50%, #0000ff 50%, #0000ff 75%, #ffff00 75%)' }), k.text('Start', 12, { fontWeight: 700 }))),
        k.box({ width: '2px', height: '22px', borderLeft: '1px solid #808080', borderRight: '1px solid #ffffff' }),
        k.is('maybe', k.row({ width: '160px', height: '24px', paddingInline: '4px', ...SUNKEN, backgroundColor: '#e0e0e0' }, k.text('Notepad - untitled', 12, { fontWeight: 700 }))),
        k.is('maybe', k.row({ width: '160px', height: '24px', paddingInline: '4px', ...RAISED }, k.text('Save As', 12))),
        grow(k),
        k.row({ height: '24px', paddingInline: '8px', ...SUNKEN }, k.text('3:42 PM', 12))));
  }),

  frame('High contrast — benefits claim form', 1280, 960, contrast, (k) => {
    const t = k.t;
    const Y = '#ffff00';
    const field = (w: string, value = '') => k.is('field', k.row({ width: w, height: '56px', paddingInline: '14px', border: '3px solid #ffffff', backgroundColor: '#000000', flexShrink: 0 }, value ? k.text(value, 20) : ''));
    const tab = (w: string, on = false) => k.row({ height: '56px', paddingInline: '24px', borderTop: `3px solid ${Y}`, borderLeft: `3px solid ${Y}`, borderRight: `3px solid ${Y}`, borderRadius: '8px 8px 0px 0px', backgroundColor: on ? Y : '#000000' },
      k.text(w, 20, { color: on ? '#000000' : '#ffffff', fontWeight: 700, textDecoration: on ? 'none' : 'underline' }));
    const question = (label: string, ...kids: string[]) => k.col({ gap: '8px' }, k.text(label, 22, { fontWeight: 700 }), ...kids);
    return k.col({ width: '1280px', height: '960px', paddingInline: '64px', paddingTop: '20px', gap: '16px' },
      k.row({ alignSelf: 'flex-start', height: '44px', paddingInline: '16px', backgroundColor: Y, outline: '3px solid #ffffff' }, k.text('Skip to main content', 18, { color: '#000000', fontWeight: 700, textDecoration: 'underline' })),
      k.row({ alignSelf: 'stretch', gap: '20px' }, k.text('Benefits Portal', 32, { fontWeight: 700, color: Y }), grow(k), k.text('Sign out', 18, { fontWeight: 700, textDecoration: 'underline' })),
      k.row({ alignSelf: 'stretch', gap: '16px', paddingBlock: '16px', paddingInline: '20px', border: `4px solid ${Y}` },
        k.icon('info', 28, Y),
        k.col({ flexGrow: 1, gap: '2px' }, k.text('Your session will end in 2 minutes', 20, { fontWeight: 700 }), k.text('We will save your answers so far.', 18)),
        k.is('button', k.row({ height: '52px', paddingInline: '24px', backgroundColor: Y, border: '3px solid #ffffff' }, k.text('Stay signed in', 20, { color: '#000000', fontWeight: 700 })))),
      k.col({ alignSelf: 'stretch' },
        k.row({ gap: '8px', alignItems: 'flex-end' }, tab('1. Personal details', true), tab('2. Income'), tab('3. Review')),
        k.col({ alignSelf: 'stretch', padding: '28px', gap: '22px', border: `3px solid ${Y}` },
          question('Full legal name', field('480px', 'Adaeze Okafor')),
          question('National Insurance number', k.text('For example, QQ 12 34 56 C', 18, { color: t.faint }), field('300px')),
          question('Date of birth', k.row({ gap: '16px', alignItems: 'flex-end' },
            k.col({ gap: '6px' }, k.text('Day', 18), field('64px', '14')),
            k.col({ gap: '6px' }, k.text('Month', 18), field('64px', '03')),
            k.col({ gap: '6px' }, k.text('Year', 18), field('96px', '1986')))),
          k.row({ gap: '20px', marginTop: '8px' },
            k.is('button', k.row({ height: '56px', paddingInline: '28px', backgroundColor: Y, boxShadow: '0 4px 0 #ffffff' }, k.text('Continue', 22, { color: '#000000', fontWeight: 700 }))),
            k.is('button', k.row({ height: '56px', paddingInline: '24px', border: '3px solid #ffffff', backgroundColor: '#000000' }, k.text('Save and come back later', 20, { fontWeight: 700 })))))),
      k.row({ alignSelf: 'flex-start', paddingBlock: '14px', paddingInline: '18px', border: '3px dashed #ffffff' }, k.text('Need help? Call 0800 123 4567 (free)', 18, { fontWeight: 700 })));
  }),

  frame('Swiss square — billing settings', 1280, 860, swiss, (k) => {
    const caps = (w: string, size = 11, style: object = {}) => k.text(w, size, { fontWeight: 700, letterSpacing: '0.1em', ...style });
    const square = (w: string, value: string, kind: Want = 'field', faint = false) => k.is(kind, k.row({ width: w, height: '40px', paddingInline: '12px', border: '1px solid #000000', flexShrink: 0 }, k.text(value, 14, { color: faint ? '#9a9a9a' : '#000000' })));
    const block = (label: string, inner: string) => k.col({ gap: '6px' }, caps(label, 10), inner);
    const nav = (w: string, on = false) => k.row({ alignSelf: 'stretch', height: '36px', paddingInline: '12px', backgroundColor: on ? '#000000' : 'transparent' }, k.text(w, 14, { color: on ? '#ffffff' : '#000000', fontWeight: on ? 700 : 400 }));
    const status = (w: string, inverse = false) => k.row({ height: '20px', paddingInline: '6px', border: '1px solid #000000', backgroundColor: inverse ? '#000000' : '#ffffff', flexShrink: 0 }, caps(w, 10, { color: inverse ? '#ffffff' : '#000000' }));
    const invoice = (date: string, num: string, amount: string, state: string, inverse = false) => k.row({ alignSelf: 'stretch', height: '52px', gap: '16px', borderBottom: '1px solid #000000' },
      k.text(date, 14, { width: '140px' }), k.text(num, 14, { width: '160px', color: '#555555' }), k.text(amount, 14, { width: '120px', fontWeight: 700 }),
      k.row({ width: '120px' }, status(state, inverse)), grow(k),
      k.is('button', k.row({ height: '30px', paddingInline: '10px', gap: '6px', border: '1px solid #000000' }, k.icon(DOWNLOAD, 14, '#000000'), caps('PDF', 11))));
    const page = (n: string, on = false) => k.row({ width: '30px', height: '30px', justifyContent: 'center', border: '1px solid #000000', backgroundColor: on ? '#000000' : '#ffffff' }, k.text(n, 13, { color: on ? '#ffffff' : '#000000', fontWeight: 700 }));
    return k.row({ width: '1280px', height: '860px', alignItems: 'stretch' },
      k.col({ width: '220px', paddingBlock: '32px', paddingInline: '20px', gap: '4px', borderRight: '1px solid #000000', flexShrink: 0 },
        caps('SETTINGS', 11, { marginBottom: '16px' }), nav('Account'), nav('Team'), nav('Billing', true), nav('Notifications'), nav('API')),
      k.col({ flexGrow: 1, paddingBlock: '40px', paddingInline: '56px', gap: '28px' },
        k.text('Billing', 44, { fontWeight: 700, letterSpacing: '-0.02em' }),
        k.row({ alignSelf: 'stretch', padding: '24px', gap: '20px', border: '2px solid #000000' },
          k.col({ flexGrow: 1, gap: '6px' }, caps('CURRENT PLAN'), k.row({ gap: '10px' }, k.text('Pro', 32, { fontWeight: 700 }), k.name('Tag', status('ANNUAL', true))), k.text('€192 per year · renews 1 March 2027', 14, { color: '#555555' })),
          k.is('button', k.row({ height: '40px', paddingInline: '18px', border: '1px solid #000000' }, k.text('Cancel subscription', 14))),
          k.name('Button', k.is('button', k.row({ height: '40px', paddingInline: '18px', backgroundColor: '#000000' }, k.text('Change plan', 14, { color: '#ffffff', fontWeight: 700 }))))),
        k.row({ gap: '20px', alignItems: 'flex-end' },
          block('COMPANY', square('260px', 'Halden AG')),
          block('VAT NUMBER', square('200px', 'CHE-123.456.789', 'field', true)),
          block('BILLING EMAIL', square('260px', 'finance@halden.ch', 'email')),
          k.is('button', k.row({ height: '40px', paddingInline: '22px', backgroundColor: '#000000' }, caps('SAVE', 12, { color: '#ffffff' })))),
        k.row({ gap: '14px' }, k.row({ height: '28px', paddingInline: '8px', border: '1px solid #000000' }, caps('VISA', 12)), k.text('•••• 4242   Expires 08/28', 14), k.text('Edit', 14, { textDecoration: 'underline' })),
        k.col({ alignSelf: 'stretch' },
          k.row({ alignSelf: 'stretch', height: '36px', gap: '16px', borderBottom: '2px solid #000000' }, caps('DATE', 10, { width: '140px' }), caps('INVOICE', 10, { width: '160px' }), caps('AMOUNT', 10, { width: '120px' }), caps('STATUS', 10, { width: '120px' })),
          invoice('1 Mar 2026', 'INV-2026-0031', '€192.00', 'PAID'),
          invoice('1 Mar 2025', 'INV-2025-0029', '€192.00', 'PAID'),
          invoice('14 Feb 2025', 'INV-2025-0012', '€24.00', 'OVERDUE', true)),
        k.row({ gap: '6px' }, page('←'), page('1', true), page('2'), page('3'), page('→'))));
  }),

  frame('Analytics — tags and buttons in the same blue', 1280, 800, themes.light, (k) => {
    const t = k.t;
    const B = '#2563eb';
    const navItem = (w: string, on = false) => k.row({ height: '32px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? '#eff6ff' : 'transparent' }, k.text(w, 14, { color: on ? B : t.muted, fontWeight: 500 }));
    const tag = (w: string, bg: string, fg: string) => k.row({ height: '22px', paddingInline: '8px', borderRadius: '6px', backgroundColor: bg, flexShrink: 0 }, k.text(w, 12, { color: fg, fontWeight: 600 }));
    const stat = (label: string, value: string, delta: string, up = true) => k.col({ flexGrow: 1, flexBasis: '0px', padding: '18px', gap: '8px', borderRadius: '10px', border: `1px solid ${t.line}` },
      k.text(label, 13, { color: t.muted }),
      k.row({ gap: '8px' }, k.text(value, 26, { fontWeight: 600 }), k.row({ height: '20px', paddingInline: '6px', borderRadius: '999px', backgroundColor: up ? '#dcfce7' : '#fee2e2' }, k.text(delta, 12, { color: up ? '#15803d' : '#b91c1c', fontWeight: 600 }))));
    const range = (w: string, on = false) => k.row({ height: '28px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? '#ffffff' : 'transparent', boxShadow: on ? '0 1px 2px rgba(0,0,0,0.12)' : 'none' }, k.text(w, 13, { color: on ? t.text : t.muted, fontWeight: 600 }));
    const campaign = (n: string, ch: string, status: string, spend: string, conv: string) => k.row({ alignSelf: 'stretch', height: '50px', paddingInline: '16px', gap: '16px', borderTop: `1px solid ${t.line}` },
      k.text(n, 14, { width: '280px', fontWeight: 500 }), k.text(ch, 14, { width: '140px', color: t.muted }), k.row({ width: '110px' }, status), k.text(spend, 14, { width: '120px' }), k.text(conv, 14, { width: '100px' }), grow(k),
      k.is('button', k.row({ height: '30px', paddingInline: '12px', borderRadius: '6px', backgroundColor: '#eff6ff' }, k.text('View', 13, { color: B, fontWeight: 600 }))));
    const page = (n: string, on = false) => k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px', backgroundColor: on ? B : 'transparent' }, k.text(n, 13, { color: on ? '#ffffff' : t.muted, fontWeight: 600 }));
    const bars = [42, 55, 48, 70, 62, 80, 74, 91, 86, 99, 94, 112].map((h, i) => k.box({ width: '28px', height: `${h}px`, borderRadius: '4px 4px 0px 0px', backgroundColor: i === 11 ? B : '#bfdbfe' })).join('');
    return k.col({ width: '1280px', height: '800px' },
      k.row({ alignSelf: 'stretch', height: '60px', paddingInline: '32px', gap: '8px', borderBottom: `1px solid ${t.line}` },
        k.text('Plotline', 18, { fontWeight: 800, marginRight: '24px' }),
        navItem('Overview', true), navItem('Reports'), navItem('Audience'), navItem('Settings'),
        grow(k),
        tag('Pro', B, '#ffffff'),
        k.is('button', k.row({ height: '32px', paddingInline: '12px', borderRadius: '6px', backgroundColor: B }, k.text('Upgrade', 13, { color: '#ffffff', fontWeight: 600 }))),
        k.row({ width: '32px', height: '32px', marginLeft: '8px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#fde68a' }, k.text('EL', 12, { color: '#92400e', fontWeight: 600 }))),
      k.col({ alignSelf: 'stretch', flexGrow: 1, paddingBlock: '24px', paddingInline: '32px', gap: '20px' },
        k.row({ alignSelf: 'stretch', gap: '12px' },
          k.text('Overview', 26, { fontWeight: 700 }), grow(k),
          k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: '#f3f4f6' }, range('7D'), range('30D', true), range('90D'), range('12M')),
          k.is('maybe', k.row({ height: '34px', paddingInline: '12px', gap: '8px', borderRadius: '6px', border: `1px solid ${t.line}` }, k.text('Compare', 13, { fontWeight: 500 }), k.icon('chevronDown', 14, t.muted))),
          k.is('button', k.row({ height: '34px', paddingInline: '14px', gap: '6px', borderRadius: '6px', backgroundColor: B }, k.icon(DOWNLOAD, 14, '#ffffff'), k.text('Export', 13, { color: '#ffffff', fontWeight: 600 })))),
        k.row({ alignSelf: 'stretch', gap: '16px' }, stat('Revenue', '€48,210', '▲ 12.4%'), stat('Sessions', '182,904', '▲ 3.1%'), stat('Conversion', '2.84%', '▼ 0.4%', false), stat('Refunds', '€1,020', '▲ 1.2%', false)),
        k.row({ alignSelf: 'stretch', height: '150px', gap: '14px', alignItems: 'flex-end', paddingInline: '8px', borderBottom: `1px solid ${t.line}` }, bars),
        k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, overflow: 'clip' },
          k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '16px' }, k.text('Top campaigns', 15, { fontWeight: 600 })),
          campaign('Winter sale — retargeting', 'Meta', tag('Live', B, '#ffffff'), '€4,120', '3.9%'),
          campaign('Brand search', 'Google', tag('Live', B, '#ffffff'), '€2,880', '6.1%'),
          campaign('Newsletter relaunch', 'Email', tag('Paused', '#f3f4f6', '#4b5563'), '€310', '1.7%')),
        k.row({ alignSelf: 'stretch', gap: '6px', justifyContent: 'flex-end' },
          k.is('maybe', k.row({ height: '32px', paddingInline: '12px', borderRadius: '6px', border: `1px solid ${t.line}` }, k.text('Previous', 13, { fontWeight: 500 }))),
          page('1', true), page('2'), page('3'), page('…'), page('9'),
          k.is('maybe', k.row({ height: '32px', paddingInline: '12px', borderRadius: '6px', border: `1px solid ${t.line}` }, k.text('Next', 13, { fontWeight: 500 }))))));
  }),
];

// Dense pro tools, part one.
const tools = () => [
  frame('Code editor — source control and find widget', 1280, 800, themes.dark, (k) => {
    const MONO = "'JetBrains Mono', Menlo, monospace";
    const C = { kw: '#c586c0', fn: '#dcdcaa', str: '#ce9178', id: '#9cdcfe', plain: '#d4d4d4', mod: '#4ec9b0' };
    const UI = '#cccccc';
    const span = (w: string, color: string) => { const lead = w.startsWith(' '); return k.text(lead ? w.slice(1) : w, 13, { fontFamily: MONO, color, marginLeft: lead ? '8px' : '0px' }); };
    const code: [number, number, [string, string][]][] = [
      [1, 0, [['import', C.kw], [' hashlib', C.mod]]],
      [2, 0, [['from', C.kw], [' .db', C.mod], [' import', C.kw], [' users', C.id]]],
      [3, 0, []],
      [4, 0, [['def', C.kw], [' login', C.fn], ['(email, password):', C.plain]]],
      [5, 1, [['user', C.id], [' = users.', C.plain], ['find', C.fn], ['(email)', C.plain]]],
      [6, 1, [['if not', C.kw], [' user:', C.plain]]],
      [7, 2, [['raise', C.kw], [' AuthError', C.mod], ['(', C.plain], ['"unknown user"', C.str], [')', C.plain]]],
      [8, 1, [['digest', C.id], [' = hashlib.', C.plain], ['sha256', C.fn], ['(password.', C.plain], ['encode', C.fn], ['())', C.plain]]],
      [9, 1, [['return', C.kw], [' user.', C.plain], ['check', C.fn], ['(digest.', C.plain], ['hexdigest', C.fn], ['())', C.plain]]],
      [10, 0, []],
      [11, 0, [['class', C.kw], [' AuthError', C.mod], ['(Exception):', C.plain]]],
      [12, 1, [['pass', C.kw]]],
    ];
    const line = ([n, indent, spans]: [number, number, [string, string][]]) => k.row({ alignSelf: 'stretch', height: '20px', backgroundColor: n === 7 ? 'rgba(255,255,255,0.04)' : 'transparent' },
      k.text(String(n), 13, { fontFamily: MONO, color: n === 7 ? '#c6c6c6' : '#6e7681', width: '48px', textAlign: 'right', paddingRight: '18px' }),
      k.box({ width: `${indent * 31}px`, flexShrink: 0 }), ...spans.map(([w, c]) => span(w, c)));
    const activity = (shape: string, on = false, badge = '') => k.row({ position: 'relative', width: '48px', height: '48px', justifyContent: 'center', borderLeft: on ? '2px solid #0078d4' : '2px solid transparent' },
      k.icon(shape, 22, on ? '#ffffff' : '#858585'),
      badge ? k.row({ position: 'absolute', left: '26px', top: '26px', width: '16px', height: '16px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#0078d4' }, k.text(badge, 10, { color: '#ffffff', fontWeight: 700 })) : '');
    const change = (file: string, dir: string, letter: string, color: string, selected = false) => k.row({ alignSelf: 'stretch', height: '22px', paddingInline: '8px', gap: '6px', backgroundColor: selected ? '#04395e' : 'transparent', border: selected ? '1px solid #0078d4' : '1px solid transparent' },
      k.icon(FILE, 14, '#519aba'), k.text(file, 13, { color: UI }), k.text(dir, 12, { color: '#8b8b8b' }), grow(k), k.text(letter, 12, { color, fontWeight: 700 }));
    const tab = (w: string, on = false) => k.row({ height: '35px', paddingInline: '12px', gap: '8px', backgroundColor: on ? '#1e1e1e' : '#181818', borderTop: on ? '1px solid #0078d4' : '1px solid transparent', borderRight: '1px solid #2b2b2b' },
      k.icon(FILE, 14, '#519aba'), k.text(w, 13, { color: on ? '#ffffff' : '#9d9d9d' }), on ? k.is('maybe', k.icon('x', 14, UI)) : '');
    const panelTab = (w: string, count = '', on = false) => k.row({ height: '35px', gap: '6px', borderBottom: on ? '1px solid #e7e7e7' : '1px solid transparent' }, k.text(w, 11, { color: on ? '#e7e7e7' : '#9d9d9d', letterSpacing: '0.04em' }),
      count ? k.row({ height: '16px', minWidth: '16px', paddingInline: '5px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#616161' }, k.text(count, 10, { color: '#ffffff' })) : '');
    const toggle = (w: string, on = false) => k.is('maybe', k.row({ width: '20px', height: '20px', justifyContent: 'center', borderRadius: '3px', backgroundColor: on ? 'rgba(0,120,212,0.4)' : 'transparent', border: on ? '1px solid #0078d4' : '1px solid transparent' }, k.text(w, 11, { color: UI })));
    const status = (w: string) => k.text(w, 12, { color: '#ffffff' });
    return k.col({ width: '1280px', height: '800px', backgroundColor: '#1e1e1e' },
      k.row({ alignSelf: 'stretch', height: '36px', paddingInline: '12px', gap: '8px', backgroundColor: '#181818', borderBottom: '1px solid #2b2b2b' },
        k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#ff5f57' }), k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#febc2e' }), k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#28c840' }),
        grow(k),
        k.is('maybe', k.row({ width: '420px', height: '24px', gap: '6px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#2a2a2a', border: '1px solid #3c3c3c' }, k.icon('search', 13, '#9d9d9d'), k.text('acme-api', 12, { color: UI }))),
        grow(k), k.box({ width: '60px' })),
      k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' },
        k.col({ width: '48px', paddingTop: '4px', backgroundColor: '#181818', borderRight: '1px solid #2b2b2b', flexShrink: 0 }, activity(FILE), activity('search'), activity(GIT, true, '3'), activity('play'), activity(GRID4)),
        k.col({ width: '280px', backgroundColor: '#181818', borderRight: '1px solid #2b2b2b', flexShrink: 0 },
          k.row({ alignSelf: 'stretch', height: '35px', paddingInline: '20px', gap: '8px' }, k.text('SOURCE CONTROL', 11, { color: UI, letterSpacing: '0.04em' }), grow(k), k.is('maybe', k.icon('check', 16, UI)), k.is('maybe', k.icon('more', 16, UI))),
          k.col({ alignSelf: 'stretch', paddingInline: '12px', gap: '8px' },
            k.is('field', k.row({ alignSelf: 'stretch', height: '28px', paddingInline: '8px', borderRadius: '2px', backgroundColor: '#313131', border: '1px solid #3c3c3c' }, k.text("Message (⌘⏎ to commit on 'main')", 12, { color: '#8b8b8b' }))),
            k.is('button', k.row({ alignSelf: 'stretch', height: '28px', justifyContent: 'center', gap: '6px', borderRadius: '2px', backgroundColor: '#0078d4' }, k.icon('check', 14, '#ffffff'), k.text('Commit', 13, { color: '#ffffff' }))),
            k.row({ alignSelf: 'stretch', height: '22px', gap: '4px', marginTop: '6px' }, k.icon('chevronDown', 14, UI), k.text('Changes', 12, { color: UI, fontWeight: 600 }), grow(k),
              k.row({ height: '18px', minWidth: '18px', paddingInline: '5px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#616161' }, k.text('3', 11, { color: '#ffffff' })))),
          change('auth.py', 'src', 'M', '#e2c08d', true),
          change('models.py', 'src', 'M', '#e2c08d'),
          change('test_auth.py', 'tests', 'U', '#73c991')),
        k.col({ flexGrow: 1, position: 'relative' },
          k.row({ alignSelf: 'stretch', height: '35px', backgroundColor: '#181818' }, tab('auth.py', true), tab('models.py'), tab('README.md'), grow(k),
            k.is('maybe', k.icon('play', 16, UI, { marginRight: '14px' })), k.is('maybe', k.icon('more', 16, UI, { marginRight: '14px' }))),
          k.row({ alignSelf: 'stretch', height: '22px', paddingInline: '16px', gap: '4px' }, k.text('src', 12, { color: '#a9a9a9' }), k.icon('chevronRight', 12, '#a9a9a9'), k.text('auth.py', 12, { color: '#a9a9a9' }), k.icon('chevronRight', 12, '#a9a9a9'), k.text('login', 12, { color: '#a9a9a9' })),
          k.col({ alignSelf: 'stretch', flexGrow: 1, paddingTop: '4px' },
            ...code.slice(0, 3).map(line),
            k.text('Run Test | Debug Test', 11, { color: '#999999', paddingLeft: '48px', height: '18px' }),
            ...code.slice(3).map(line)),
          k.row({ position: 'absolute', right: '24px', top: '57px', height: '34px', padding: '4px', gap: '4px', borderRadius: '4px', backgroundColor: '#252526', boxShadow: '0 2px 8px rgba(0,0,0,0.6)' },
            k.is('maybe', k.icon('chevronRight', 14, UI)),
            k.is('search', k.row({ width: '230px', height: '24px', paddingInline: '6px', gap: '2px', borderRadius: '2px', backgroundColor: '#313131', border: '1px solid #0078d4' }, k.text('login', 13, { color: UI }), grow(k), toggle('Aa', true), toggle('ab'), toggle('.*'))),
            k.text('1 of 3', 12, { color: UI, paddingInline: '6px' }),
            k.is('maybe', k.icon(ARROW_UP, 14, UI)), k.is('maybe', k.icon(ARROW_DOWN, 14, UI)), k.is('maybe', k.icon('x', 14, UI))),
          k.col({ alignSelf: 'stretch', height: '180px', paddingInline: '16px', borderTop: '1px solid #2b2b2b', backgroundColor: '#181818' },
            k.row({ alignSelf: 'stretch', gap: '20px' }, panelTab('PROBLEMS', '2'), panelTab('OUTPUT'), panelTab('TERMINAL', '', true)),
            k.text('$ pytest -q tests/test_auth.py', 13, { fontFamily: MONO, color: UI, marginTop: '8px' }),
            k.text('....', 13, { fontFamily: MONO, color: '#73c991' }),
            k.text('4 passed in 0.31s', 13, { fontFamily: MONO, color: '#73c991' }),
            k.row({ gap: '6px' }, k.text('$', 13, { fontFamily: MONO, color: UI }), k.box({ width: '8px', height: '16px', backgroundColor: UI }))))),
      k.row({ alignSelf: 'stretch', height: '22px', paddingInline: '10px', gap: '16px', backgroundColor: '#0078d4' },
        status('⎇ main*'), status('⟳'), status('⊗ 0  ⚠ 2'), grow(k), status('Ln 7, Col 22'), status('Spaces: 4'), status('UTF-8'), status('Python 3.12.4')));
  }),

  frame('Design tool — layers and property panel', 1280, 800, themes.dark, (k) => {
    const P = '#2c2c2c', BOX = '#383838', TXT = '#e6e6e6', DIM = '#a0a0a0', LINE = '#3a3a3a', BLUE = '#0d99ff';
    const prop = (prefix: string, value: string, kind: Want = 'field', flat = false) => k.is(kind, k.row({ width: '106px', height: '28px', paddingInline: '8px', gap: '8px', borderRadius: '5px', backgroundColor: flat ? 'transparent' : BOX, flexShrink: 0 }, k.text(prefix, 11, { color: DIM }), k.text(value, 11, { color: TXT })));
    const section = (title: string, action: string, ...kids: string[]) => k.col({ alignSelf: 'stretch', paddingBlock: '12px', paddingInline: '16px', gap: '10px', borderBottom: `1px solid ${LINE}` },
      k.row({ alignSelf: 'stretch' }, k.text(title, 11, { color: TXT, fontWeight: 600 }), grow(k), action), ...kids);
    const plus = () => k.is('maybe', k.icon('plus', 14, DIM));
    const layer = (depth: number, shape: string, label: string, selected = false, hidden = false) => k.row({ alignSelf: 'stretch', height: '32px', paddingLeft: `${12 + depth * 16}px`, paddingRight: '12px', gap: '8px', backgroundColor: selected ? '#0c5aa8' : 'transparent' },
      k.icon(shape, 12, selected ? '#ffffff' : DIM), k.text(label, 11, { color: selected ? '#ffffff' : hidden ? '#6a6a6a' : TXT }), grow(k),
      selected ? k.is('maybe', k.icon('lock', 12, '#ffffff')) : '', selected ? k.is('maybe', k.icon('eye', 12, '#ffffff')) : '', hidden ? k.is('maybe', k.icon('eyeOff', 12, '#6a6a6a')) : '');
    const tool = (shape: string, on = false) => k.is('maybe', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '5px', backgroundColor: on ? BLUE : 'transparent' }, k.icon(shape, 16, on ? '#ffffff' : TXT)));
    const select = (w: string, width: string) => k.is('maybe', k.row({ width, height: '28px', paddingInline: '8px', borderRadius: '5px', backgroundColor: BOX }, k.text(w, 11, { color: TXT }), grow(k), k.icon('chevronDown', 10, DIM)));
    const handle = (x: string, y: string) => k.box({ position: 'absolute', left: x, top: y, width: '8px', height: '8px', backgroundColor: '#ffffff', border: `1px solid ${BLUE}` });
    return k.col({ width: '1280px', height: '800px', backgroundColor: '#1e1e1e' },
      k.row({ alignSelf: 'stretch', height: '48px', paddingInline: '12px', gap: '4px', backgroundColor: P, borderBottom: `1px solid ${LINE}` },
        tool(CURSOR, true), tool(HASH), tool(SQUARE), tool(TYPE),
        grow(k),
        k.is('maybe', k.row({ gap: '6px' }, k.text('Checkout v3', 13, { color: TXT, fontWeight: 600 }), k.icon('chevronDown', 12, DIM))),
        grow(k),
        k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#9747ff' }, k.text('M', 11, { color: '#ffffff', fontWeight: 600 })),
        k.row({ width: '28px', height: '28px', marginLeft: '-6px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#14ae5c', border: `2px solid ${P}` }, k.text('T', 11, { color: '#ffffff', fontWeight: 600 })),
        k.is('maybe', k.row({ width: '32px', height: '32px', justifyContent: 'center' }, k.icon('play', 14, TXT))),
        k.name('Button', k.is('button', k.row({ height: '28px', paddingInline: '12px', borderRadius: '5px', backgroundColor: BLUE }, k.text('Share', 11, { color: '#ffffff', fontWeight: 600 }))))),
      k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' },
        k.col({ width: '240px', backgroundColor: P, borderRight: `1px solid ${LINE}`, flexShrink: 0 },
          k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '16px', gap: '16px', borderBottom: `1px solid ${LINE}` }, k.text('Layers', 11, { color: TXT, fontWeight: 600 }), k.text('Assets', 11, { color: DIM })),
          k.col({ alignSelf: 'stretch', paddingBlock: '8px' },
            layer(0, HASH, 'Checkout / Mobile'), layer(1, TYPE, 'Payment'), layer(1, HASH, 'Card number'), layer(1, HASH, 'Button', true),
            layer(2, TYPE, 'Pay now'), layer(1, SQUARE, 'Badge', false, true), layer(1, HASH, 'Input'), layer(1, HASH, 'Tag'))),
        k.col({ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: '8px' },
          k.text('Checkout / Mobile', 11, { color: DIM, alignSelf: 'flex-start', marginLeft: '170px' }),
          k.col({ width: '320px', height: '560px', padding: '24px', gap: '16px', backgroundColor: '#ffffff' },
            k.text('Payment', 22, { color: '#111827', fontWeight: 700 }),
            k.is('maybe', k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '12px', borderRadius: '8px', border: '1px solid #d1d5db' }, k.text('Card number', 14, { color: '#9ca3af' }))),
            grow(k),
            k.box({ position: 'relative', alignSelf: 'stretch', height: '48px' },
              k.is('maybe', k.row({ position: 'absolute', left: '0px', top: '0px', width: '272px', height: '48px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#111827', boxShadow: `0 0 0 1px ${BLUE}` }, k.text('Pay now', 15, { color: '#ffffff', fontWeight: 600 }))),
              handle('-4px', '-4px'), handle('268px', '-4px'), handle('-4px', '44px'), handle('268px', '44px'),
              k.row({ position: 'absolute', left: '106px', top: '56px', height: '18px', paddingInline: '5px', borderRadius: '3px', backgroundColor: BLUE }, k.text('272 × 48', 10, { color: '#ffffff', fontWeight: 600 }))))),
        k.col({ position: 'relative', width: '260px', backgroundColor: P, borderLeft: `1px solid ${LINE}`, flexShrink: 0 },
          k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '16px', gap: '16px', borderBottom: `1px solid ${LINE}` },
            k.text('Design', 11, { color: TXT, fontWeight: 600 }), k.text('Prototype', 11, { color: DIM }), grow(k),
            k.is('maybe', k.row({ gap: '4px' }, k.text('100%', 11, { color: DIM }), k.icon('chevronDown', 10, DIM)))),
          section('Frame', '', select('Button', '120px')),
          section('Position', '', k.row({ gap: '8px' }, k.name('Input', prop('X', '24')), prop('Y', '512')), k.row({ gap: '8px' }, prop('⟳', '0°'))),
          section('Layout', '', k.row({ gap: '8px' }, prop('W', '272'), prop('H', '48'), k.is('maybe', k.icon('lock', 12, DIM))), k.row({ gap: '8px' }, prop('↔', '12', 'maybe', true), prop('▢', '16', 'maybe', true))),
          section('Appearance', '', k.row({ gap: '8px' }, prop('◐', '100%'), prop('◜', '10'))),
          section('Fill', plus(), k.row({ alignSelf: 'stretch', gap: '8px' },
            k.is('maybe', k.row({ flexGrow: 1, height: '28px', paddingInline: '6px', gap: '8px', borderRadius: '5px', backgroundColor: BOX },
              k.box({ width: '14px', height: '14px', borderRadius: '3px', backgroundColor: '#111827' }), k.text('111827', 11, { color: TXT }), grow(k), k.text('100', 11, { color: TXT }), k.text('%', 11, { color: DIM }))),
            k.is('maybe', k.icon('eye', 14, DIM)), k.is('maybe', k.icon(MINUS, 14, DIM)))),
          section('Export', plus(), k.row({ gap: '8px' }, select('2x', '64px'), select('PNG', '80px')),
            k.is('button', k.row({ alignSelf: 'stretch', height: '30px', justifyContent: 'center', borderRadius: '5px', border: '1px solid #4a4a4a' }, k.text('Export Button', 11, { color: TXT, fontWeight: 500 })))),
          k.row({ position: 'absolute', left: '84px', top: '196px', height: '24px', paddingInline: '8px', borderRadius: '4px', backgroundColor: '#000000' }, k.text('Constrain proportions', 11, { color: '#ffffff' })))));
  }),
];

// Dense pro tools, part two.
const tools2 = () => [
  frame('Spreadsheet — budget with formula bar and sheet tabs', 1280, 800, themes.light, (k) => {
    const GRID = '#e2e3e3', HEAD = '#f8f9fa', SEL = '#d3e3fd', BLUE = '#1a73e8', INK = '#202124', DIM = '#5f6368';
    const widths = [46, 220, 130, 130, 130, 150, 140, 140, 194];
    const letters = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const rows: string[][] = [
      ['Category', 'Budget', 'Actual', 'Variance', 'Status', 'Owner'],
      ['Payroll', '31,000', '30,400', '600', 'On track', 'Mia'],
      ['Cloud hosting', '6,500', '7,900', '-1,400', 'Over', 'Raj'],
      ['Marketing', '4,000', '3,100', '900', 'On track', 'Lea'],
      ['Office', '2,200', '2,250', '-50', 'Watch', 'Mia'],
      ['Travel', '1,800', '950', '850', 'On track', 'Tom'],
      ['Software', '2,700', '3,600', '-900', 'Over', 'Raj'],
      ['', '', '', '', '', ''],
      ['Total', '48,200', '48,200', '0', 'Approved', ''],
      ['', '', '', '', '', ''], ['', '', '', '', '', ''], ['', '', '', '', '', ''], ['', '', '', '', '', ''], ['', '', '', '', '', ''], ['', '', '', '', '', ''], ['', '', '', '', '', ''], ['', '', '', '', '', ''],
    ];
    const fills: Record<string, [string, string]> = { 'On track': ['#ceead6', '#0d652d'], Over: ['#fad2cf', '#a50e0e'], Watch: ['#feefc3', '#7a5a00'] };
    const cell = (w: number, inner: string, style: object = {}) => k.row({ width: `${w}px`, height: '26px', paddingInline: '6px', borderRight: `1px solid ${GRID}`, borderBottom: `1px solid ${GRID}`, flexShrink: 0, ...style }, inner);
    const person = (who: string) => k.row({ height: '20px', paddingInline: '6px', gap: '4px', borderRadius: '999px', backgroundColor: '#e8eaed' }, k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#8ab4f8' }), k.text(who, 12, { color: INK }));
    const valueCell = (r: number, c: number, v: string) => {
      const w = widths[c + 1];
      if (r === 0) return cell(w, k.text(v, 13, { color: INK, fontWeight: 700 }));
      if (c === 4 && v === 'Approved') return cell(w, k.is('maybe', k.row({ height: '20px', paddingInline: '8px', gap: '4px', borderRadius: '999px', backgroundColor: '#e8f0fe' }, k.text(v, 12, { color: '#174ea6', fontWeight: 500 }), k.icon('chevronDown', 12, '#174ea6'))));
      if (c === 4 && fills[v]) return cell(w, k.text(v, 13, { color: fills[v][1] }), { backgroundColor: fills[v][0] });
      if (c === 5 && v) return cell(w, person(v));
      if (r === 8 && c === 1) return k.box({ position: 'relative', flexShrink: 0 }, cell(w, k.text(v, 13, { color: INK, fontWeight: 700, marginLeft: 'auto' }), { border: `2px solid ${BLUE}` }), k.box({ position: 'absolute', right: '-3px', bottom: '-3px', width: '6px', height: '6px', backgroundColor: BLUE, border: '1px solid #ffffff' }));
      const numeric = c >= 1 && c <= 3 && v !== '';
      return cell(w, v ? k.text(v, 13, { color: v.startsWith('-') ? '#a50e0e' : INK, fontWeight: r === 8 ? 700 : 400, marginLeft: numeric ? 'auto' : '0px' }) : '');
    };
    const gridRow = (r: number) => k.row({ alignSelf: 'stretch' },
      cell(46, k.text(String(r + 1), 11, { color: DIM, marginInline: 'auto' }), { backgroundColor: r === 8 ? SEL : HEAD }),
      ...rows[r].map((v, c) => valueCell(r, c, v)), cell(140, ''), cell(194, ''));
    const tbtn = (shape: string) => k.is('maybe', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '4px' }, k.icon(shape, 16, '#444746')));
    const letterToggle = (w: string, style: object) => k.is('maybe', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '4px' }, k.text(w, 15, { color: '#444746', ...style })));
    const sheetTab = (w: string, on = false) => k.row({ height: '32px', paddingInline: '16px', gap: '8px', borderRadius: '8px 8px 0px 0px', backgroundColor: on ? '#e1e9f7' : 'transparent' }, k.text(w, 13, { color: on ? '#0b57d0' : '#444746', fontWeight: on ? 600 : 500 }), k.icon('chevronDown', 12, on ? '#0b57d0' : '#444746'));
    return k.col({ width: '1280px', height: '800px', backgroundColor: '#f9fbfd' },
      k.row({ alignSelf: 'stretch', height: '64px', paddingInline: '16px', gap: '12px' },
        k.box({ width: '28px', height: '36px', borderRadius: '4px', backgroundColor: '#0f9d58' }),
        k.col({ gap: '2px' }, k.row({ gap: '8px' }, k.text('Q4 Budget', 18, { color: INK }), k.is('maybe', k.icon('star', 16, DIM))),
          k.row({ gap: '14px' }, ...['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Help'].map((w) => k.text(w, 14, { color: INK })))),
        grow(k),
        k.is('maybe', k.icon(CLOCK, 20, '#444746')), k.is('maybe', k.icon(CHAT, 20, '#444746')),
        k.is('button', k.row({ height: '40px', paddingInline: '20px', gap: '8px', borderRadius: '999px', backgroundColor: '#c2e7ff' }, k.icon('lock', 16, '#001d35'), k.text('Share', 14, { color: '#001d35', fontWeight: 500 }))),
        k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#fde68a' }, k.text('NB', 12, { color: '#92400e', fontWeight: 600 }))),
      k.row({ alignSelf: 'stretch', height: '40px', marginInline: '8px', paddingInline: '8px', gap: '4px', borderRadius: '24px', backgroundColor: '#edf2fa' },
        tbtn(ARROW_UP), tbtn(REFRESH), k.box({ width: '1px', height: '20px', marginInline: '6px', backgroundColor: '#c7c7c7' }),
        k.is('maybe', k.row({ height: '28px', paddingInline: '8px', gap: '6px' }, k.text('100%', 13, { color: '#444746' }), k.icon('chevronDown', 12, '#444746'))),
        k.is('maybe', k.row({ width: '110px', height: '28px', paddingInline: '8px', gap: '6px' }, k.text('Arial', 13, { color: '#444746' }), grow(k), k.icon('chevronDown', 12, '#444746'))),
        tbtn(MINUS),
        k.is('maybe', k.row({ width: '34px', height: '26px', justifyContent: 'center', borderRadius: '4px', border: '1px solid #747775' }, k.text('10', 13, { color: INK }))),
        tbtn('plus'),
        letterToggle('B', { fontWeight: 800 }), letterToggle('I', { fontStyle: 'italic', fontFamily: 'Georgia, serif' }), letterToggle('S', { textDecoration: 'line-through' })),
      k.row({ alignSelf: 'stretch', height: '32px', marginTop: '8px', borderTop: `1px solid ${GRID}`, borderBottom: `1px solid ${GRID}`, backgroundColor: '#ffffff' },
        k.is('maybe', k.row({ width: '96px', height: '24px', marginLeft: '8px', paddingInline: '8px', borderRight: `1px solid ${GRID}` }, k.text('B9', 13, { color: INK }), grow(k), k.icon('chevronDown', 12, DIM))),
        k.text('fx', 14, { color: DIM, fontStyle: 'italic', paddingInline: '12px' }),
        k.is('field', k.row({ flexGrow: 1, height: '30px', paddingInline: '4px' }, k.text('=SUM(B2:B7)', 13, { color: INK })))),
      k.col({ alignSelf: 'stretch', flexGrow: 1, overflow: 'clip', backgroundColor: '#ffffff' },
        k.row({ alignSelf: 'stretch' }, ...letters.map((l, i) => cell(widths[i], k.text(l, 11, { color: DIM, marginInline: 'auto' }), { backgroundColor: i === 2 ? SEL : HEAD }))),
        ...rows.map((_, r) => gridRow(r))),
      k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '8px', gap: '4px', backgroundColor: HEAD, borderTop: `1px solid ${GRID}` },
        k.is('maybe', k.icon('plus', 18, '#444746')), k.is('maybe', k.icon('menu', 18, '#444746', { marginRight: '8px' })),
        sheetTab('Summary'), sheetTab('Q4', true), sheetTab('Q3'), grow(k),
        k.text('Sum: 48,200', 12, { color: DIM, marginRight: '12px' })));
  }),

  frame('Trading — order ticket with Buy/Sell segments', 1280, 800, exchange, (k) => {
    const t = k.t;
    const GREEN = '#0ecb81', RED = '#f6465d';
    const num = { fontVariantNumeric: 'tabular-nums' };
    const book = (price: string, amount: string, total: string, ask: boolean, depth: number) => k.row({ position: 'relative', alignSelf: 'stretch', height: '20px', paddingInline: '16px' },
      k.box({ position: 'absolute', right: '0px', top: '0px', width: `${depth}%`, height: '20px', backgroundColor: ask ? 'rgba(246,70,93,0.12)' : 'rgba(14,203,129,0.12)' }),
      k.text(price, 12, { width: '96px', color: ask ? RED : GREEN, ...num }), k.text(amount, 12, { width: '80px', textAlign: 'right', ...num }), grow(k), k.text(total, 12, { color: t.muted, ...num }));
    const asks = [['64,296.10', '0.4120', '26,490'], ['64,294.00', '1.0500', '67,508'], ['64,291.80', '0.0890', '5,722'], ['64,290.20', '2.3110', '148,575'], ['64,288.00', '0.6000', '38,573'], ['64,285.40', '0.1500', '9,643'], ['64,283.10', '0.9020', '57,983'], ['64,282.00', '0.0310', '1,993']];
    const bids = [['64,281.50', '1.2040', '77,395'], ['64,280.00', '0.3300', '21,212'], ['64,277.60', '0.0750', '4,821'], ['64,275.00', '2.9000', '186,398'], ['64,272.30', '0.4100', '26,352'], ['64,270.00', '0.1200', '7,712'], ['64,268.80', '1.6600', '106,686'], ['64,266.10', '0.0500', '3,213']];
    const depth = [22, 48, 9, 86, 31, 14, 40, 4];
    const stat = (label: string, value: string, color = t.text) => k.col({ gap: '2px' }, k.text(label, 11, { color: t.muted }), k.text(value, 12, { color, ...num }));
    const numField = (label: string, value: string, unit: string, extra = '') => k.is('field', k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '6px', backgroundColor: t.field, border: `1px solid ${t.line}` },
      k.text(label, 14, { color: t.muted }), grow(k), k.text(value, 14, { fontWeight: 500, ...num }), k.text(unit, 14, { color: t.muted }), extra));
    const frameBtn = (w: string, on = false) => k.row({ height: '24px', paddingInline: '8px', borderRadius: '4px', backgroundColor: on ? t.soft : 'transparent' }, k.text(w, 12, { color: on ? t.primary : t.muted, fontWeight: 600 }));
    const candles = Array.from({ length: 30 }, (_, i) => {
      const mid = Math.round(220 - Math.sin(i / 4) * 60 - i * 3);
      const up = Math.sin(i * 1.7) > -0.2;
      const body = 10 + Math.round(Math.abs(Math.cos(i * 2.3)) * 34);
      const top = Math.round(mid - body / 2);
      return k.box({ position: 'absolute', left: `${24 + i * 20}px`, top: `${top - 10}px`, width: '1px', height: `${body + 20}px`, backgroundColor: up ? GREEN : RED })
        + k.box({ position: 'absolute', left: `${20 + i * 20}px`, top: `${top}px`, width: '9px', height: `${body}px`, backgroundColor: up ? GREEN : RED });
    }).join('');
    const diamond = (x: number, on: boolean) => k.box({ position: 'absolute', left: `${x}px`, top: '4px', width: '8px', height: '8px', transform: 'rotate(45deg)', backgroundColor: on ? t.text : t.field, border: `1px solid ${on ? t.text : t.faint}` });
    return k.col({ width: '1280px', height: '800px' },
      k.row({ alignSelf: 'stretch', height: '56px', paddingInline: '16px', gap: '28px', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.row({ gap: '8px' }, k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#f7931a' }, k.text('₿', 13, { color: '#ffffff', fontWeight: 700 })), k.text('BTC/USDT', 18, { fontWeight: 700 }), k.icon('chevronDown', 14, t.muted))),
        k.col({ gap: '0px' }, k.text('64,281.50', 18, { color: GREEN, fontWeight: 600, ...num }), k.text('$64,281.50', 11, { color: t.muted })),
        k.col({ gap: '2px' }, k.text('24h Change', 11, { color: t.muted }), k.row({ gap: '6px' }, k.text('+1,512.30', 12, { color: GREEN }), k.row({ height: '18px', paddingInline: '4px', borderRadius: '3px', backgroundColor: 'rgba(14,203,129,0.15)' }, k.text('+2.41%', 11, { color: GREEN, fontWeight: 600 })))),
        stat('24h High', '64,990.00'), stat('24h Low', '62,104.11'), stat('24h Volume (BTC)', '21,904.33')),
      k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'stretch' },
        k.col({ width: '300px', paddingBlock: '10px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
          k.row({ alignSelf: 'stretch', height: '24px', paddingInline: '16px' }, k.text('Price (USDT)', 11, { width: '96px', color: t.muted }), k.text('Amount (BTC)', 11, { width: '80px', textAlign: 'right', color: t.muted }), grow(k), k.text('Total', 11, { color: t.muted })),
          ...asks.map(([p, a, tot], i) => book(p, a, tot, true, depth[i])),
          k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '16px', gap: '8px' }, k.text('64,281.50', 18, { color: GREEN, fontWeight: 700, ...num }), k.icon(ARROW_UP, 14, GREEN), k.text('$64,281.50', 12, { color: t.muted })),
          ...bids.map(([p, a, tot], i) => book(p, a, tot, false, depth[7 - i]))),
        k.col({ flexGrow: 1 },
          k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '12px', gap: '4px', borderBottom: `1px solid ${t.line}` },
            k.text('Time', 12, { color: t.muted, marginRight: '6px' }), frameBtn('15m'), frameBtn('1H'), frameBtn('4H', true), frameBtn('1D'), frameBtn('1W')),
          k.box({ position: 'relative', alignSelf: 'stretch', flexGrow: 1, overflow: 'clip' }, candles),
          k.col({ alignSelf: 'stretch', height: '150px', borderTop: `1px solid ${t.line}` },
            k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '16px', gap: '24px' }, k.text('Open Orders (1)', 13, { fontWeight: 600, borderBottom: `2px solid ${t.primary}`, paddingBlock: '10px' }), k.text('Order History', 13, { color: t.muted }), k.text('Funds', 13, { color: t.muted })),
            k.row({ alignSelf: 'stretch', height: '36px', paddingInline: '16px', gap: '16px' }, k.text('12-05 09:14', 12, { color: t.muted, width: '90px' }), k.text('BTC/USDT', 12, { width: '80px' }), k.text('Limit', 12, { width: '50px' }), k.text('Buy', 12, { color: GREEN, width: '40px' }), k.text('63,800.00', 12, { width: '90px', ...num }), k.text('0.1000', 12, { width: '60px', ...num }),
              k.row({ height: '18px', paddingInline: '6px', borderRadius: '3px', backgroundColor: t.soft }, k.text('Partial', 11, { color: t.muted })), grow(k), k.text('Cancel', 12, { color: t.primary, fontWeight: 600 })))),
        k.col({ width: '340px', padding: '16px', gap: '12px', backgroundColor: '#181a20', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
          k.row({ alignSelf: 'stretch', height: '36px', borderRadius: '6px', backgroundColor: t.soft },
            k.name('Tab', k.row({ flexGrow: 1, flexBasis: '0px', height: '36px', justifyContent: 'center', borderRadius: '6px', backgroundColor: GREEN }, k.text('Buy', 14, { color: '#ffffff', fontWeight: 600 }))),
            k.row({ flexGrow: 1, flexBasis: '0px', height: '36px', justifyContent: 'center' }, k.text('Sell', 14, { color: t.muted, fontWeight: 600 }))),
          k.row({ alignSelf: 'stretch', gap: '16px' }, k.text('Limit', 14, { fontWeight: 600 }), k.text('Market', 14, { color: t.muted }), k.row({ gap: '4px' }, k.text('Stop-limit', 14, { color: t.muted }), k.icon('chevronDown', 12, t.muted)), grow(k), k.is('maybe', k.icon('info', 14, t.muted))),
          k.row({ alignSelf: 'stretch' }, k.text('Avbl', 12, { color: t.muted }), grow(k), k.text('12,400.00 USDT', 12, num)),
          numField('Price', '64,250.00', 'USDT'),
          numField('Amount', '0.25', 'BTC', k.is('maybe', k.row({ height: '22px', paddingInline: '6px', borderRadius: '4px', backgroundColor: t.soft }, k.text('Max', 11, { color: t.primary, fontWeight: 600 })))),
          k.box({ position: 'relative', alignSelf: 'stretch', height: '16px' },
            k.box({ position: 'absolute', left: '4px', right: '4px', top: '7px', height: '2px', backgroundColor: t.line }),
            k.box({ position: 'absolute', left: '4px', top: '7px', width: '77px', height: '2px', backgroundColor: t.text }),
            diamond(0, true), diamond(77, true), diamond(154, false), diamond(231, false), diamond(300, false)),
          k.row({ alignSelf: 'stretch', gap: '6px' }, ...['10%', '25%', '50%', '100%'].map((p) => k.is('maybe', k.row({ flexGrow: 1, flexBasis: '0px', height: '24px', justifyContent: 'center', borderRadius: '4px', border: `1px solid ${t.line}` }, k.text(p, 11, { color: t.muted }))))),
          numField('Total', '16,062.50', 'USDT'),
          k.row({ gap: '8px' }, k.box({ width: '14px', height: '14px', borderRadius: '3px', border: `1px solid ${t.muted}` }), k.text('TP/SL', 12, { color: t.muted })),
          k.name('Button', k.is('button', k.row({ alignSelf: 'stretch', height: '44px', justifyContent: 'center', borderRadius: '6px', backgroundColor: GREEN }, k.text('Buy BTC', 15, { color: '#ffffff', fontWeight: 600 })))),
          k.row({ alignSelf: 'stretch' }, k.text('Max buy', 12, { color: t.muted }), grow(k), k.text('0.1929 BTC', 12, num)),
          k.row({ alignSelf: 'stretch' }, k.text('Est. fee', 12, { color: t.muted }), grow(k), k.text('0.10%', 12, num)))));
  }),

  frame('Terminal UI — deploy confirmation dialog', 1000, 640, term, (k) => {
    const t = k.t;
    const tt = (w: string, color = t.text, style: object = {}) => k.text(w, 13, { color, ...style });
    const line = (...spans: string[]) => k.row({ alignSelf: 'stretch', height: '20px', gap: '8px' }, ...spans);
    const tag = (w: string, bg: string, fg: string) => k.row({ height: '18px', paddingInline: '4px', backgroundColor: bg }, k.text(w, 12, { color: fg, fontWeight: 700 }));
    const info = () => tag('INFO', '#1f3d1a', t.text);
    return k.col({ width: '1000px', height: '640px' },
      k.row({ alignSelf: 'stretch', height: '34px', paddingInline: '12px', gap: '8px', backgroundColor: '#151a14', borderBottom: `1px solid ${t.line}` },
        k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#ff5f57' }), k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#febc2e' }), k.box({ width: '12px', height: '12px', borderRadius: '999px', backgroundColor: '#28c840' }),
        k.box({ width: '16px' }),
        k.row({ height: '26px', paddingInline: '14px', alignSelf: 'flex-end', borderRadius: '6px 6px 0px 0px', backgroundColor: '#0b0f0a' }, tt('deploy — ssh prod-eu-1')),
        k.row({ height: '26px', paddingInline: '14px', alignSelf: 'flex-end' }, tt('zsh', t.faint))),
      k.col({ position: 'relative', alignSelf: 'stretch', flexGrow: 1, paddingBlock: '14px', paddingInline: '18px', gap: '2px' },
        line(tt('~/acme', '#5fd7ff'), tt('main', '#d7af5f'), tt('$'), tt('acme deploy --env production --tag 4.2.0', '#ffffff')),
        line(info(), tt('Building image acme/api:4.2.0')),
        line(info(), tt('Pushing layers  ████████████░░░░  74%')),
        line(tag('WARN', '#d7af5f', '#0b0f0a'), tt('Migration 0042_add_index will lock table "orders" for ~3s', '#d7af5f')),
        line(info(), tt('3 services will restart: api, worker, scheduler')),
        k.col({ position: 'absolute', left: '230px', top: '150px', width: '520px', paddingBottom: '16px', border: `1px solid ${t.primary}`, backgroundColor: '#0d140b', boxShadow: '0 0 0 4px #0b0f0a' },
          k.row({ alignSelf: 'center', marginTop: '-10px', paddingInline: '8px', backgroundColor: '#0d140b' }, tt('┤ Confirm deploy ├', t.primary, { fontWeight: 700 })),
          k.col({ alignSelf: 'stretch', paddingInline: '24px', paddingTop: '8px', gap: '6px' }, tt('Deploy 4.2.0 to production (eu-1)?'), tt('Rollback stays available for 24h.', t.muted)),
          k.row({ alignSelf: 'stretch', justifyContent: 'center', gap: '24px', marginTop: '18px' },
            k.name('Button', k.is('button', k.row({ height: '26px', paddingInline: '10px', backgroundColor: t.primary }, tt('[ Deploy ]', '#0b0f0a', { fontWeight: 700 })))),
            k.is('button', k.row({ height: '26px', paddingInline: '10px', border: `1px solid ${t.muted}` }, tt('[ Cancel ]'))))),
        grow(k),
        k.is('field', k.row({ alignSelf: 'stretch', height: '34px', paddingInline: '10px', gap: '10px', border: `1px solid ${t.line}` }, tt('›', t.primary, { fontWeight: 700 }), k.box({ width: '8px', height: '16px', backgroundColor: t.primary }), tt('type a command, or ? for help', t.faint)))),
      k.row({ alignSelf: 'stretch', height: '22px', backgroundColor: '#132010' },
        k.row({ height: '22px', paddingInline: '10px', backgroundColor: t.primary }, tt('NORMAL', '#0b0f0a', { fontWeight: 800 })),
        k.row({ height: '22px', paddingInline: '10px', backgroundColor: '#2f5d28' }, tt('⎇ main', '#e5ffe0')),
        k.row({ height: '22px', paddingInline: '10px' }, tt('prod-eu-1', t.muted)),
        grow(k), tt('utf-8', t.muted, { paddingInline: '10px' }),
        k.row({ height: '22px', paddingInline: '10px', backgroundColor: '#2f5d28' }, tt('12:04', '#e5ffe0'))),
      k.row({ alignSelf: 'stretch', height: '28px', paddingInline: '12px', gap: '18px' },
        ...[['^C', 'Quit'], ['^D', 'Detach'], ['?', 'Help'], ['Tab', 'Next field']].map(([key, w]) => k.row({ gap: '6px' }, k.row({ height: '18px', paddingInline: '5px', backgroundColor: t.muted }, tt(key, '#0b0f0a', { fontWeight: 700 })), tt(w, t.muted)))));
  }),
];

// Dense pro tools, part three: boards, timelines, calendars.
const planners = () => [
  frame('Kanban — sprint board with a card menu open', 1280, 800, themes.light, (k) => {
    const INK = '#172b4d', DIM = '#44546f', FAINT = '#8590a2';
    const label = (w: string) => {
      const c: Record<string, [string, string]> = { Bug: ['#ffd5d2', '#ae2e24'], Backend: ['#cce0ff', '#0055cc'], Design: ['#dfd8fd', '#5e4db2'], Frontend: ['#baf3db', '#216e4e'], Infra: ['#fedec8', '#a54800'] };
      return k.row({ height: '20px', paddingInline: '8px', borderRadius: '4px', backgroundColor: c[w][0], flexShrink: 0 }, k.text(w, 11, { color: c[w][1], fontWeight: 600 }));
    };
    const due = (w: string, tone: 'soon' | 'done' | 'plain') => k.row({ height: '22px', paddingInline: '6px', gap: '4px', borderRadius: '4px', backgroundColor: tone === 'soon' ? '#f5cd47' : tone === 'done' ? '#1f845a' : 'transparent' },
      k.icon(tone === 'done' ? 'check' : CLOCK, 12, tone === 'done' ? '#ffffff' : INK), k.text(w, 12, { color: tone === 'done' ? '#ffffff' : INK }));
    const person = (i: string, c: string) => k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: c }, k.text(i, 10, { color: '#ffffff', fontWeight: 700 }));
    const card = (labels: string[], title: string, meta: string[], cover = '') => k.col({ alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 1px rgba(9,30,66,0.25)', overflow: 'clip' },
      cover ? k.box({ alignSelf: 'stretch', height: '64px', backgroundImage: cover }) : '',
      k.col({ alignSelf: 'stretch', paddingBlock: '10px', paddingInline: '12px', gap: '8px' },
        labels.length ? k.row({ gap: '4px' }, ...labels.map(label)) : '',
        k.text(title, 14, { color: INK, whiteSpace: 'normal' }),
        k.row({ alignSelf: 'stretch', gap: '8px' }, ...meta)));
    const column = (title: string, count: string, ...kids: string[]) => k.col({ width: '290px', padding: '10px', gap: '8px', alignSelf: 'flex-start', borderRadius: '12px', backgroundColor: '#f1f2f4', flexShrink: 0 },
      k.row({ alignSelf: 'stretch', height: '32px', paddingInline: '6px', gap: '8px' }, k.text(title, 14, { color: INK, fontWeight: 600 }),
        k.row({ height: '20px', minWidth: '20px', paddingInline: '6px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#dfe1e6' }, k.text(count, 12, { color: DIM, fontWeight: 600 })),
        grow(k), k.is('maybe', k.icon('more', 16, DIM))), ...kids);
    const addCard = () => k.is('button', k.row({ alignSelf: 'stretch', height: '36px', paddingInline: '8px', gap: '8px', borderRadius: '8px' }, k.icon('plus', 16, DIM), k.text('Add a card', 14, { color: DIM, fontWeight: 500 })));
    const meta = (shape: string, w: string) => k.row({ gap: '4px' }, k.icon(shape, 12, DIM), k.text(w, 12, { color: DIM }));
    const viewTab = (shape: string, w: string, on = false) => k.row({ height: '32px', paddingInline: '10px', gap: '6px', borderRadius: '6px', backgroundColor: on ? '#e9f2ff' : 'transparent' }, k.icon(shape, 14, on ? '#0c66e4' : DIM), k.text(w, 14, { color: on ? '#0c66e4' : DIM, fontWeight: 500 }));
    const menuItem = (shape: string, w: string, hover = false, color = INK) => k.row({ alignSelf: 'stretch', height: '32px', paddingInline: '10px', gap: '10px', borderRadius: '6px', backgroundColor: hover ? '#f1f2f4' : 'transparent' }, k.icon(shape, 14, color), k.text(w, 14, { color }));
    return k.col({ position: 'relative', width: '1280px', height: '800px', backgroundColor: '#ffffff' },
      k.row({ alignSelf: 'stretch', height: '56px', paddingInline: '20px', gap: '10px', borderBottom: '1px solid #dcdfe4' },
        k.text('Sprint 24', 18, { color: INK, fontWeight: 700 }), k.is('maybe', k.icon('star', 16, DIM)),
        k.row({ gap: '4px', marginLeft: '12px' }, viewTab(GRID4, 'Board', true), viewTab('menu', 'List'), viewTab('calendar', 'Timeline')),
        grow(k),
        k.is('search', k.row({ width: '220px', height: '32px', paddingInline: '10px', gap: '8px', borderRadius: '6px', border: `1px solid ${FAINT}` }, k.icon('search', 14, DIM), k.text('Search cards', 14, { color: FAINT }))),
        k.is('button', k.row({ height: '32px', paddingInline: '10px', gap: '6px', borderRadius: '6px', backgroundColor: '#f1f2f4' }, k.icon('filter', 14, DIM), k.text('Filter', 14, { color: DIM, fontWeight: 500 }))),
        k.row({ gap: '0px' }, person('MA', '#6e5dc6'), person('JR', '#1f845a'), k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#dfe1e6' }, k.text('+2', 10, { color: DIM, fontWeight: 700 }))),
        k.is('button', k.row({ height: '32px', paddingInline: '12px', gap: '6px', borderRadius: '6px', backgroundColor: '#0c66e4' }, k.icon('user', 14, '#ffffff'), k.text('Share', 14, { color: '#ffffff', fontWeight: 500 })))),
      k.row({ alignSelf: 'stretch', flexGrow: 1, padding: '20px', gap: '16px', alignItems: 'flex-start' },
        column('To do', '3',
          card(['Bug', 'Backend'], 'Fix token refresh race on slow networks', [due('Sep 12', 'soon'), meta('check', '2/5'), grow(k), person('MA', '#6e5dc6')]),
          card(['Design'], 'Empty state for the reports page', [meta(CHAT, '3'), grow(k), person('LS', '#c9372c')]),
          k.is('maybe', k.row({ alignSelf: 'stretch', height: '64px', paddingBlock: '8px', paddingInline: '12px', alignItems: 'flex-start', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 0 0 2px #388bff' }, k.text('Enter a title for this card…', 14, { color: FAINT }))),
          k.row({ gap: '8px' },
            k.is('button', k.row({ height: '32px', paddingInline: '12px', borderRadius: '4px', backgroundColor: '#0c66e4' }, k.text('Add card', 14, { color: '#ffffff', fontWeight: 500 }))),
            k.is('maybe', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '4px' }, k.icon('x', 16, DIM))))),
        column('In progress', '2',
          card(['Frontend'], 'Billing settings in the new layout', [due('Sep 15', 'plain'), meta('check', '4/4'), grow(k), person('JR', '#1f845a')], 'linear-gradient(135deg, #579dff, #9f8fef)'),
          card(['Backend', 'Infra'], 'Move cron jobs to the queue worker', [meta(CHAT, '7'), grow(k), person('MA', '#6e5dc6')]),
          addCard()),
        column('Review', '1',
          card(['Bug'], 'Webhook retries ignore Retry-After', [due('Sep 10', 'soon'), grow(k), person('TK', '#a54800')]),
          addCard()),
        column('Done', '1',
          card(['Design'], 'New icon set', [due('Sep 3', 'done'), grow(k), person('LS', '#c9372c')]),
          addCard())),
      k.col({ position: 'absolute', left: '560px', top: '150px', width: '220px', padding: '6px', gap: '2px', borderRadius: '8px', backgroundColor: '#ffffff', border: '1px solid #dcdfe4', boxShadow: '0 8px 24px rgba(9,30,66,0.2)' },
        menuItem(FILE, 'Open card'), menuItem('star', 'Edit labels'), menuItem('user', 'Change members'), menuItem('arrowRight', 'Move', true), menuItem(LINK, 'Copy link'),
        k.box({ alignSelf: 'stretch', height: '1px', marginBlock: '4px', backgroundColor: '#dcdfe4' }),
        menuItem(ARCHIVE, 'Archive', false, '#ae2e24')));
  }),

  frame('Roadmap — Gantt bars that carry labels', 1280, 720, themes.light, (k) => {
    const t = k.t;
    const W = 125;
    const weeks = ['Sep 1', 'Sep 8', 'Sep 15', 'Sep 22', 'Sep 29', 'Oct 6', 'Oct 13', 'Oct 20'];
    const tasks: [string, string][] = [['Research interviews', '#2563eb'], ['Wireframes', '#7c3aed'], ['Design review', '#2563eb'], ['API v2', '#7c3aed'], ['QA pass', '#f59e0b'], ['Launch', '#ef4444']];
    const person = (i: string, c: string) => k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: c, flexShrink: 0 }, k.text(i, 10, { color: '#ffffff', fontWeight: 700 }));
    const bar = (row: number, left: number, width: number, words: string, style: object, color: string, inner = '') => k.row({ position: 'absolute', left: `${left}px`, top: `${54 + row * 48}px`, width: `${width}px`, height: '28px', paddingInline: '10px', borderRadius: '6px', overflow: 'clip', ...style }, inner, k.text(words, 12, { color, fontWeight: 600, position: 'relative' }));
    const seg = (w: string, on = false) => k.row({ height: '28px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? '#ffffff' : 'transparent', boxShadow: on ? '0 1px 2px rgba(0,0,0,0.12)' : 'none' }, k.text(w, 13, { color: on ? t.text : t.muted, fontWeight: 600 }));
    const timeline = k.box({ position: 'relative', width: '1000px', height: '360px', flexShrink: 0 },
      k.row({ position: 'absolute', left: '0px', top: '0px', width: '1000px', height: '44px', borderBottom: `1px solid ${t.line}` }, ...weeks.map((w) => k.row({ width: `${W}px`, height: '44px', paddingInline: '10px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 }, k.text(w, 12, { color: t.muted, fontWeight: 600 })))),
      ...weeks.map((_, i) => k.box({ position: 'absolute', left: `${i * W}px`, top: '44px', width: '1px', height: '300px', backgroundColor: '#f1f2f4' })),
      ...tasks.map((_, i) => k.box({ position: 'absolute', left: '0px', top: `${92 + i * 48}px`, width: '1000px', height: '1px', backgroundColor: '#f3f4f6' })),
      bar(0, 20, 230, 'Research interviews', { backgroundColor: '#dbeafe', borderLeft: '3px solid #2563eb' }, '#1d4ed8'),
      bar(1, 180, 260, 'Wireframes', { backgroundColor: '#ede9fe', borderLeft: '3px solid #7c3aed' }, '#6d28d9'),
      bar(2, 300, 150, 'Design review', { backgroundColor: '#2563eb' }, '#ffffff'),
      bar(3, 330, 380, 'API v2 · 55%', { backgroundColor: '#7c3aed' }, '#ffffff', k.box({ position: 'absolute', left: '0px', top: '0px', width: '209px', height: '28px', backgroundColor: 'rgba(0,0,0,0.18)' })),
      bar(4, 640, 180, 'QA pass', { backgroundColor: '#fef3c7', border: '1px solid #f59e0b' }, '#92400e'),
      k.box({ position: 'absolute', left: '862px', top: '303px', width: '14px', height: '14px', transform: 'rotate(45deg)', backgroundColor: '#ef4444' }),
      k.text('Launch 🚀', 12, { position: 'absolute', left: '886px', top: '300px', fontWeight: 700 }),
      k.box({ position: 'absolute', left: '470px', top: '32px', width: '2px', height: '312px', backgroundColor: '#ef4444' }),
      k.row({ position: 'absolute', left: '446px', top: '10px', height: '20px', paddingInline: '8px', borderRadius: '999px', backgroundColor: '#ef4444' }, k.text('Today', 11, { color: '#ffffff', fontWeight: 700 })),
      k.row({ position: 'absolute', left: '300px', top: '190px', height: '26px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('Design review · 15–19 Sep · 5 days', 11, { color: '#ffffff' })));
    return k.col({ width: '1280px', height: '720px' },
      k.row({ alignSelf: 'stretch', height: '64px', paddingInline: '24px', gap: '10px', borderBottom: `1px solid ${t.line}` },
        k.text('Roadmap Q4', 20, { fontWeight: 700 }), grow(k),
        k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: '#f3f4f6' }, seg('Day'), seg('Week', true), seg('Month'), seg('Quarter')),
        k.is('maybe', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px', border: `1px solid ${t.line}` }, k.icon(CHEVRON_LEFT, 16, t.text))),
        k.is('button', k.row({ height: '32px', paddingInline: '14px', borderRadius: '999px', border: `1px solid ${t.line}` }, k.text('Today', 13, { fontWeight: 600 }))),
        k.is('maybe', k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px', border: `1px solid ${t.line}` }, k.icon('chevronRight', 16, t.text))),
        k.is('button', k.row({ height: '32px', paddingInline: '12px', gap: '6px', borderRadius: '6px', backgroundColor: t.primary }, k.icon('plus', 14, '#ffffff'), k.text('New task', 13, { color: '#ffffff', fontWeight: 600 })))),
      k.row({ alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ width: '280px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
          k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '16px', borderBottom: `1px solid ${t.line}` }, k.text('Task', 12, { color: t.muted, fontWeight: 600 })),
          ...tasks.map(([w, c], i) => k.row({ alignSelf: 'stretch', height: '48px', paddingInline: '16px', gap: '10px', borderBottom: '1px solid #f3f4f6' },
            k.icon('chevronRight', 12, t.faint), k.box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: c }), k.text(w, 14), grow(k), person(['MA', 'LS', 'LS', 'JR', 'TK', 'MA'][i], ['#6e5dc6', '#c9372c', '#c9372c', '#1f845a', '#a54800', '#6e5dc6'][i])))),
        timeline));
  }),

  frame('Calendar — week view with quick create', 1280, 800, themes.light, (k) => {
    const BLUE = '#0b57d0', INK = '#1f1f1f', DIM = '#444746', LINE = '#dadce0';
    const DAY = 138;
    const hours = ['8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'];
    const names = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const circle = (shape: string) => k.is('maybe', k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px' }, k.icon(shape, 18, DIM)));
    const event = (day: number, top: number, height: number, title: string, time: string, bg: string, fg = '#ffffff', style: object = {}) => k.col({ position: 'absolute', left: `${56 + day * DAY + 2}px`, top: `${top}px`, width: `${DAY - 6}px`, height: `${height}px`, paddingInline: '6px', paddingBlock: '3px', borderRadius: '4px', backgroundColor: bg, overflow: 'clip', ...style },
      k.text(title, 12, { color: fg, fontWeight: 600 }), height > 30 ? k.text(time, 11, { color: fg }) : '');
    const mini = Array.from({ length: 5 }, (_, w) => k.row({ alignSelf: 'stretch', justifyContent: 'space-between', borderRadius: '14px', backgroundColor: w === 2 ? '#e8f0fe' : 'transparent' },
      ...Array.from({ length: 7 }, (_, d) => { const n = w * 7 + d - 1; const today = n === 15; return k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '999px', backgroundColor: today ? BLUE : 'transparent' }, n >= 1 && n <= 30 ? k.text(String(n), 11, { color: today ? '#ffffff' : INK, fontWeight: today ? 700 : 400 }) : ''); })));
    const cal = (w: string, color: string) => k.row({ gap: '10px', height: '28px' }, k.row({ width: '16px', height: '16px', justifyContent: 'center', borderRadius: '3px', backgroundColor: color }, k.icon('check', 12, '#ffffff')), k.text(w, 13, { color: INK }));
    const kind = (w: string, on = false) => k.row({ height: '32px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? '#d3e3fd' : 'transparent' }, k.text(w, 13, { color: on ? '#041e49' : DIM, fontWeight: 500 }));
    const grid = k.box({ position: 'relative', width: '1024px', height: '560px', flexShrink: 0 },
      ...hours.map((h, i) => k.text(h, 10, { position: 'absolute', left: '8px', top: `${i * 52 - 6}px`, color: '#70757a' })),
      ...hours.map((_, i) => k.box({ position: 'absolute', left: '56px', top: `${i * 52}px`, width: `${DAY * 7}px`, height: '1px', backgroundColor: LINE })),
      ...names.map((_, i) => k.box({ position: 'absolute', left: `${56 + i * DAY}px`, top: '0px', width: '1px', height: '560px', backgroundColor: LINE })),
      event(0, 54, 24, 'Standup, 9am', '', '#039be5'),
      event(1, 106, 50, 'Design sync', '10 – 11am', '#039be5'),
      event(1, 236, 50, 'Lunch with Sam', '12:30 – 1:30pm', '#33b679'),
      event(1, 314, 50, '(No title)', '2 – 3pm', BLUE, '#ffffff', { boxShadow: '0 6px 10px rgba(0,0,0,0.2)' }),
      event(2, 54, 154, 'Focus time', '9am – 12pm', '#e8eaf6', '#3f51b5', { borderLeft: '3px solid #7986cb' }),
      event(3, 366, 24, '1:1 Priya, 3pm', '', '#8e24aa'),
      event(4, 418, 50, 'Sprint demo', '4 – 5pm', '#f4511e'),
      k.col({ position: 'absolute', left: '348px', top: '60px', width: '448px', paddingBlock: '12px', paddingInline: '20px', gap: '12px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 24px 38px rgba(0,0,0,0.14), 0 9px 46px rgba(0,0,0,0.12)' },
        k.row({ alignSelf: 'stretch', justifyContent: 'flex-end' }, k.is('maybe', k.icon('x', 18, DIM))),
        k.is('field', k.row({ alignSelf: 'stretch', height: '44px', borderBottom: `2px solid ${BLUE}` }, k.text('Add title', 22, { color: '#5f6368' }))),
        k.row({ gap: '6px' }, kind('Event', true), kind('Task'), kind('Appointment schedule')),
        k.row({ gap: '14px' }, k.icon(CLOCK, 18, DIM), k.col({ gap: '2px' }, k.text('Tuesday, September 15  ·  2:00 – 3:00pm', 14, { color: INK }), k.text('Time zone · Does not repeat', 12, { color: DIM }))),
        k.is('maybe', k.row({ alignSelf: 'stretch', height: '36px', gap: '14px', borderRadius: '4px' }, k.icon(USERS, 18, DIM), k.text('Add guests', 14, { color: DIM }))),
        k.row({ gap: '14px' }, k.icon(VIDEO, 18, DIM), k.is('button', k.row({ height: '36px', paddingInline: '16px', borderRadius: '999px', backgroundColor: BLUE }, k.text('Add Google Meet video conferencing', 13, { color: '#ffffff', fontWeight: 500 })))),
        k.is('maybe', k.row({ alignSelf: 'stretch', height: '36px', gap: '14px', borderRadius: '4px' }, k.icon(PIN, 18, DIM), k.text('Add location', 14, { color: DIM }))),
        k.row({ alignSelf: 'stretch', gap: '8px', justifyContent: 'flex-end' },
          k.is('button', k.row({ height: '36px', paddingInline: '12px', borderRadius: '999px' }, k.text('More options', 14, { color: BLUE, fontWeight: 500 }))),
          k.is('button', k.row({ height: '36px', paddingInline: '24px', borderRadius: '999px', backgroundColor: BLUE }, k.text('Save', 14, { color: '#ffffff', fontWeight: 500 }))))));
    return k.col({ width: '1280px', height: '800px', backgroundColor: '#ffffff' },
      k.row({ alignSelf: 'stretch', height: '64px', paddingInline: '12px', gap: '8px', borderBottom: `1px solid ${LINE}` },
        circle('menu'),
        k.row({ width: '36px', height: '36px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#4285f4' }, k.text('16', 14, { color: '#ffffff', fontWeight: 700 })),
        k.text('Calendar', 22, { color: DIM, marginRight: '40px' }),
        k.is('button', k.row({ height: '36px', paddingInline: '16px', borderRadius: '999px', border: '1px solid #747775' }, k.text('Today', 14, { color: INK, fontWeight: 500 }))),
        circle(CHEVRON_LEFT), circle('chevronRight'),
        k.text('September 2026', 22, { color: INK }),
        grow(k),
        circle('search'),
        k.is('maybe', k.row({ height: '36px', paddingInline: '14px', gap: '6px', borderRadius: '999px', border: '1px solid #747775' }, k.text('Week', 14, { color: INK, fontWeight: 500 }), k.icon('chevronDown', 14, DIM))),
        k.row({ width: '32px', height: '32px', marginLeft: '8px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#fde68a' }, k.text('PS', 12, { color: '#92400e', fontWeight: 600 }))),
      k.row({ alignSelf: 'stretch', flexGrow: 1, alignItems: 'flex-start' },
        k.col({ width: '256px', paddingBlock: '16px', paddingInline: '16px', gap: '20px', flexShrink: 0 },
          k.name('CTA', k.is('button', k.row({ height: '56px', paddingLeft: '16px', paddingRight: '20px', gap: '12px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(60,64,67,0.3), 0 4px 8px rgba(60,64,67,0.15)' }, k.icon('plus', 24, INK), k.text('Create', 14, { color: INK, fontWeight: 500 }), k.icon('chevronDown', 14, DIM)))),
          k.col({ alignSelf: 'stretch', gap: '2px' },
            k.row({ alignSelf: 'stretch', paddingInline: '4px', height: '28px' }, k.text('September 2026', 13, { color: INK, fontWeight: 500 }), grow(k), k.is('maybe', k.icon(CHEVRON_LEFT, 14, DIM)), k.is('maybe', k.icon('chevronRight', 14, DIM, { marginLeft: '12px' }))),
            k.row({ alignSelf: 'stretch', justifyContent: 'space-between' }, ...['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => k.row({ width: '28px', justifyContent: 'center' }, k.text(d, 10, { color: '#70757a', fontWeight: 500 })))),
            ...mini),
          k.col({ gap: '2px' }, k.text('My calendars', 14, { color: INK, fontWeight: 500, marginBottom: '6px' }), cal('Priya Shah', '#039be5'), cal('Birthdays', '#33b679'), cal('Tasks', '#7986cb'))),
        k.col({ flexGrow: 1 },
          k.row({ alignSelf: 'stretch', height: '84px', paddingLeft: '56px' }, ...names.map((d, i) => k.col({ width: `${DAY}px`, alignItems: 'center', gap: '4px', flexShrink: 0 },
            k.text(d, 11, { color: i === 1 ? BLUE : '#70757a', fontWeight: 500 }),
            k.row({ width: '46px', height: '46px', justifyContent: 'center', borderRadius: '999px', backgroundColor: i === 1 ? BLUE : 'transparent' }, k.text(String(14 + i), 24, { color: i === 1 ? '#ffffff' : INK }))))),
          grid)));
  }),
];

// Other languages.
const languages = () => [
  frame('Connexion — French sign in with a cookie banner', 1280, 800, themes.light, (k) => {
    const t = k.t;
    const box = (kind: Want, ...kids: string[]) => k.is(kind, k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '12px', gap: '8px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: t.field }, ...kids));
    return k.row({ width: '1280px', height: '800px', alignItems: 'stretch' },
      k.col({ width: '560px', padding: '48px', gap: '20px', justifyContent: 'space-between', backgroundImage: 'linear-gradient(160deg, #1e3a8a 0%, #2563eb 70%, #60a5fa 100%)', flexShrink: 0 },
        k.row({ gap: '10px' }, k.text('Fluxo', 24, { color: '#ffffff', fontWeight: 800 }), k.row({ height: '22px', paddingInline: '8px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.2)' }, k.text('Bêta', 12, { color: '#ffffff', fontWeight: 600 }))),
        k.col({ gap: '16px' },
          k.text('« Nous avons divisé par deux le temps', 26, { color: '#ffffff', fontWeight: 600 }),
          k.text('passé sur la facturation. »', 26, { color: '#ffffff', fontWeight: 600 }),
          k.text('Léa Moreau, directrice financière chez Atelier Nord', 14, { color: 'rgba(255,255,255,0.8)' }))),
      k.col({ position: 'relative', flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
        k.is('maybe', k.row({ position: 'absolute', right: '32px', top: '28px', height: '34px', paddingInline: '10px', gap: '6px', borderRadius: '8px', border: `1px solid ${t.line}` }, k.icon('globe', 14, t.muted), k.text('Français', 13), k.icon('chevronDown', 12, t.muted))),
        k.col({ width: '380px', gap: '16px' },
          k.text('Connexion', 30, { fontWeight: 700 }),
          k.text('Heureux de vous revoir !', 15, { color: t.muted }),
          k.is('button', k.row({ alignSelf: 'stretch', height: '44px', justifyContent: 'center', gap: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
            k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '999px', border: '2px solid #ea4335' }, k.text('G', 10, { color: '#4285f4', fontWeight: 800 })),
            k.text('Continuer avec Google', 14, { fontWeight: 500 }))),
          k.row({ alignSelf: 'stretch', gap: '12px' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), k.text('ou', 13, { color: t.muted }), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })),
          k.col({ alignSelf: 'stretch', gap: '6px' }, k.text('Adresse e-mail', 13, { fontWeight: 500 }), box('email', k.text('camille.durand@exemple.fr', 14))),
          k.col({ alignSelf: 'stretch', gap: '6px' },
            k.row({ alignSelf: 'stretch' }, k.text('Mot de passe', 13, { fontWeight: 500 }), grow(k), k.text('Mot de passe oublié ?', 13, { color: t.primary, fontWeight: 500 })),
            box('password', k.text('••••••••••', 14), grow(k), k.is('eye', k.row({ width: '28px', height: '28px', justifyContent: 'center' }, k.icon('eye', 16, t.muted))))),
          k.row({ gap: '8px' }, k.row({ width: '16px', height: '16px', justifyContent: 'center', borderRadius: '4px', backgroundColor: t.primary }, k.icon('check', 12, '#ffffff')), k.text('Se souvenir de moi', 14)),
          k.is('button', k.row({ alignSelf: 'stretch', height: '44px', justifyContent: 'center', borderRadius: '8px', backgroundColor: t.primary }, k.text('Se connecter', 15, { color: '#ffffff', fontWeight: 600 }))),
          k.row({ alignSelf: 'center', gap: '4px' }, k.text('Pas encore de compte ?', 14, { color: t.muted }), k.text('Créer un compte', 14, { color: t.primary, fontWeight: 600 }))),
        k.row({ position: 'absolute', left: '24px', right: '24px', bottom: '24px', paddingBlock: '16px', paddingInline: '20px', gap: '16px', borderRadius: '12px', backgroundColor: '#111827', boxShadow: '0 12px 30px rgba(0,0,0,0.25)' },
          k.text('🍪', 20),
          k.col({ flexGrow: 1 }, k.text('Nous utilisons des cookies', 14, { color: '#ffffff', fontWeight: 600 }), k.text('pour mesurer l’audience et améliorer votre expérience.', 13, { color: '#9ca3af' })),
          k.text('Personnaliser', 13, { color: '#d1d5db', textDecoration: 'underline' }),
          k.is('button', k.row({ height: '36px', paddingInline: '14px', borderRadius: '8px', border: '1px solid #4b5563' }, k.text('Refuser', 13, { color: '#ffffff', fontWeight: 500 }))),
          k.is('button', k.row({ height: '36px', paddingInline: '14px', borderRadius: '8px', backgroundColor: '#ffffff' }, k.text('Tout accepter', 13, { color: '#111827', fontWeight: 600 }))))));
  }),

  frame('Kasse — German checkout', 1280, 900, themes.warm, (k) => {
    const t = k.t;
    const SANS = "'Inter', Arial, sans-serif";
    const s = (w: string, size: number, style: object = {}) => k.text(w, size, { fontFamily: SANS, ...style });
    const lf = (label: string, value: string, w: string, kind: Want = 'field') => k.col({ width: w, gap: '6px', flexShrink: 0 }, s(label, 13, { fontWeight: 600 }),
      k.is(kind, k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '12px', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#ffffff' }, s(value, 15))));
    const step = (n: string, w: string, state: 'done' | 'now' | 'next') => k.row({ gap: '8px' },
      k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '999px', backgroundColor: state === 'done' ? t.primary : '#ffffff', border: state === 'now' ? `2px solid ${t.primary}` : state === 'next' ? `1px solid ${t.line}` : 'none' },
        state === 'done' ? k.icon('check', 14, '#ffffff') : s(n, 12, { fontWeight: 700, color: state === 'now' ? t.primary : t.muted })),
      s(w, 14, { fontWeight: state === 'now' ? 700 : 500, color: state === 'next' ? t.muted : t.text }));
    const pay = (title: string, sub: string, on = false, badge = '') => k.row({ alignSelf: 'stretch', height: '64px', paddingInline: '16px', gap: '14px', borderRadius: '8px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}`, backgroundColor: '#ffffff' },
      k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '999px', border: on ? `5px solid ${t.primary}` : '1px solid #a8a29e' }),
      k.col({ flexGrow: 1 }, s(title, 15, { fontWeight: 600 }), s(sub, 13, { color: t.muted })),
      badge ? k.row({ height: '22px', paddingInline: '8px', borderRadius: '4px', backgroundColor: '#ffb3c7' }, s(badge, 11, { color: '#17120f', fontWeight: 800 })) : '');
    const qty = (n: string) => k.row({ height: '28px', borderRadius: '6px', border: `1px solid ${t.line}` },
      k.is('maybe', k.row({ width: '28px', height: '26px', justifyContent: 'center' }, k.icon(MINUS, 12, t.text))), s(n, 13, { width: '20px', textAlign: 'center' }), k.is('maybe', k.row({ width: '28px', height: '26px', justifyContent: 'center' }, k.icon('plus', 12, t.text))));
    const item = (title: string, sub: string, price: string, n: string, tint: string) => k.row({ alignSelf: 'stretch', gap: '12px' },
      k.box({ width: '56px', height: '56px', borderRadius: '8px', backgroundColor: tint, flexShrink: 0 }),
      k.col({ flexGrow: 1, gap: '6px' }, s(title, 14, { fontWeight: 600 }), s(sub, 12, { color: t.muted }), qty(n)),
      s(price, 14, { fontWeight: 600 }));
    const total = (a: string, b: string, strong = false) => k.row({ alignSelf: 'stretch' }, s(a, strong ? 16 : 14, { fontWeight: strong ? 700 : 400, color: strong ? t.text : t.muted }), grow(k), s(b, strong ? 16 : 14, { fontWeight: strong ? 700 : 500 }));
    return k.col({ width: '1280px', height: '900px' },
      k.row({ alignSelf: 'stretch', height: '72px', paddingInline: '64px', gap: '24px', borderBottom: `1px solid ${t.line}` },
        k.text('Hausrat', 24, { fontWeight: 700 }), grow(k),
        step('1', 'Warenkorb', 'done'), k.box({ width: '40px', height: '1px', backgroundColor: t.line }), step('2', 'Adresse', 'now'), k.box({ width: '40px', height: '1px', backgroundColor: t.line }), step('3', 'Zahlung', 'next')),
      k.row({ alignSelf: 'stretch', paddingBlock: '32px', paddingInline: '64px', gap: '48px', alignItems: 'flex-start' },
        k.col({ width: '640px', gap: '18px', flexShrink: 0 },
          s('Lieferadresse', 22, { fontWeight: 700 }),
          k.row({ gap: '16px' }, lf('Vorname', 'Lena', '312px'), lf('Nachname', 'Schäfer', '312px')),
          lf('Straße und Hausnummer', 'Lindenallee 14', '640px'),
          k.row({ gap: '16px' }, lf('PLZ', '10115', '140px'), lf('Ort', 'Berlin', '484px')),
          k.col({ width: '640px', gap: '6px' }, s('Land', 13, { fontWeight: 600 }),
            k.is('maybe', k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '12px', borderRadius: '6px', border: '1px solid #d6d3d1', backgroundColor: '#ffffff' }, s('Deutschland', 15), grow(k), k.icon('chevronsUpDown', 16, t.muted)))),
          lf('E-Mail-Adresse', 'lena.schaefer@example.de', '640px', 'email'),
          s('Zahlungsart', 22, { fontWeight: 700, marginTop: '10px' }),
          pay('Kreditkarte', 'Visa, Mastercard, American Express', true),
          pay('PayPal', 'Weiter zu PayPal nach der Bestellung'),
          pay('Rechnung', 'Zahlbar innerhalb von 14 Tagen', false, 'Klarna.')),
        k.col({ flexGrow: 1, padding: '24px', gap: '16px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
          s('Bestellübersicht', 18, { fontWeight: 700 }),
          item('Leinen-Bettwäsche Set', 'Salbei · 155 × 220', '89,00 €', '1', '#a8c5a0'),
          item('Kissenhülle Wolle', 'Sand · 50 × 50', '37,45 €', '2', '#e7d3b5'),
          k.box({ alignSelf: 'stretch', height: '1px', backgroundColor: t.line }),
          k.row({ alignSelf: 'stretch', gap: '8px' },
            k.is('field', k.row({ flexGrow: 1, height: '40px', paddingInline: '12px', borderRadius: '6px', border: '1px solid #d6d3d1' }, s('Gutscheincode', 14, { color: t.faint }))),
            k.is('button', k.row({ height: '40px', paddingInline: '16px', borderRadius: '6px', border: `1px solid ${t.text}` }, s('Einlösen', 14, { fontWeight: 600 })))),
          k.row({ alignSelf: 'flex-start', height: '24px', paddingInline: '8px', gap: '4px', borderRadius: '999px', backgroundColor: '#dcfce7' }, k.icon('check', 12, '#15803d'), s('Versandkostenfrei', 12, { color: '#15803d', fontWeight: 600 })),
          total('Zwischensumme', '163,90 €'), total('Versand', 'kostenlos'), total('Gesamt', '163,90 €', true),
          s('inkl. 26,17 € MwSt.', 12, { color: t.muted }),
          k.is('button', k.row({ alignSelf: 'stretch', height: '52px', justifyContent: 'center', borderRadius: '8px', backgroundColor: t.primary }, s('Jetzt kaufen', 16, { color: '#ffffff', fontWeight: 700 }))),
          k.row({ alignSelf: 'center', gap: '6px' }, k.icon('arrowLeft', 14, t.muted), s('Zurück zum Warenkorb', 13, { color: t.muted })),
          k.row({ alignSelf: 'center', gap: '6px' }, k.icon('lock', 12, t.muted), s('Sichere SSL-Verschlüsselung', 12, { color: t.muted })))));
  }),

  frame('Comida — Spanish food delivery home', 390, 844, themes.light, (k) => {
    const t = k.t;
    const ORANGE = '#ea580c';
    const chip = (w: string, on = false) => k.row({ height: '36px', paddingInline: '14px', borderRadius: '999px', backgroundColor: on ? '#111827' : '#ffffff', border: on ? 'none' : `1px solid ${t.line}`, flexShrink: 0 }, k.text(w, 14, { color: on ? '#ffffff' : t.text, fontWeight: 600 }));
    const place = (title: string, meta: string, grad: string, free: boolean) => k.col({ alignSelf: 'stretch', marginInline: '16px', gap: '6px' },
      k.box({ position: 'relative', alignSelf: 'stretch', height: '120px', borderRadius: '14px', backgroundImage: grad },
        k.row({ position: 'absolute', left: '10px', top: '10px', height: '24px', paddingInline: '8px', borderRadius: '999px', backgroundColor: '#ffffff' }, k.text('4,8 ★', 12, { fontWeight: 700 })),
        k.is('maybe', k.row({ position: 'absolute', right: '10px', top: '10px', width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.9)' }, k.icon('heart', 16, '#111827')))),
      k.row({ alignSelf: 'stretch' }, k.text(title, 16, { fontWeight: 700 }), grow(k),
        free ? k.row({ height: '22px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#dcfce7' }, k.text('Envío gratis', 12, { color: '#15803d', fontWeight: 600 })) : ''),
      k.text(meta, 13, { color: t.muted }));
    const nav = (shape: string, w: string, on = false) => k.col({ width: '72px', alignItems: 'center', gap: '4px' }, k.icon(shape, 22, on ? ORANGE : t.muted), k.text(w, 11, { color: on ? ORANGE : t.muted, fontWeight: 600 }));
    return k.box({ position: 'relative', width: '390px', height: '844px', backgroundColor: '#ffffff' },
      k.col({ width: '390px', height: '844px', gap: '14px' },
        statusBar(k),
        k.row({ alignSelf: 'stretch', paddingInline: '16px' },
          k.is('maybe', k.col({ gap: '0px' }, k.text('Entregar en', 12, { color: t.muted }), k.row({ gap: '4px' }, k.text('Calle Mayor 12, Madrid', 16, { fontWeight: 700 }), k.icon('chevronDown', 14, t.text)))),
          grow(k),
          k.is('maybe', k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#f3f4f6' }, k.icon('bell', 18, t.text)))),
        k.name('Search', k.is('search', k.row({ alignSelf: 'stretch', height: '48px', marginInline: '16px', paddingInline: '14px', gap: '10px', borderRadius: '12px', backgroundColor: '#f3f4f6' }, k.icon('search', 18, t.muted), k.text('Buscar restaurantes o platos', 15, { color: t.faint })))),
        k.row({ gap: '8px', paddingInline: '16px' }, k.name('Chip', chip('🍕 Pizza', true)), chip('🍣 Sushi'), chip('🌮 Tacos'), chip('🥗 Sano')),
        k.row({ alignSelf: 'stretch', marginInline: '16px', padding: '16px', gap: '12px', borderRadius: '16px', backgroundColor: '#ffedd5' },
          k.col({ flexGrow: 1, gap: '8px' },
            k.text('-30% en tu primer pedido', 18, { color: '#9a3412', fontWeight: 800 }),
            k.text('Con el código HOLA30', 13, { color: '#9a3412' }),
            k.is('button', k.row({ height: '34px', paddingInline: '14px', alignSelf: 'flex-start', borderRadius: '999px', backgroundColor: ORANGE }, k.text('Pedir ahora', 13, { color: '#ffffff', fontWeight: 700 })))),
          k.text('🍔', 56)),
        place('La Tagliatella', 'Italiana · 25–35 min · 1,99 €', 'linear-gradient(135deg, #fca5a5, #f59e0b)', true),
        place('Sushi Kaede', 'Japonesa · 30–40 min · 2,49 €', 'linear-gradient(135deg, #a7f3d0, #0ea5e9)', false)),
      k.name('Button', k.is('button', k.row({ position: 'absolute', left: '16px', right: '16px', bottom: '98px', height: '56px', paddingInline: '16px', gap: '12px', borderRadius: '14px', backgroundColor: ORANGE, boxShadow: '0 8px 20px rgba(234,88,12,0.35)' },
        k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#ffffff' }, k.text('3', 13, { color: ORANGE, fontWeight: 800 })),
        k.text('Ver carrito', 16, { color: '#ffffff', fontWeight: 700 }), grow(k), k.text('24,90 €', 16, { color: '#ffffff', fontWeight: 700 })))),
      k.row({ position: 'absolute', left: '0px', bottom: '0px', width: '390px', height: '84px', paddingBottom: '24px', justifyContent: 'space-around', borderTop: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
        nav('home', 'Inicio', true), nav('search', 'Buscar'), nav(RECEIPT, 'Pedidos'), nav('user', 'Perfil')));
  }),

  frame('ログイン — Japanese sign in', 390, 844, themes.light, (k) => {
    const t = k.t;
    const JP = "'Hiragino Sans', 'Noto Sans JP', sans-serif";
    const PINK = '#db2777';
    const jt = (w: string, size: number, style: object = {}) => k.text(w, size, { fontFamily: JP, ...style });
    const shell = (kind: Want, ...kids: string[]) => k.is(kind, k.row({ alignSelf: 'stretch', height: '48px', paddingInline: '14px', gap: '8px', borderRadius: '10px', border: '1px solid #d1d5db', backgroundColor: '#ffffff' }, ...kids));
    return k.col({ width: '390px', height: '844px' },
      statusBar(k),
      k.col({ alignSelf: 'stretch', flexGrow: 1, paddingInline: '24px', gap: '14px' },
        k.row({ alignSelf: 'stretch', gap: '8px', marginTop: '8px' },
          jt('さくらポイント', 18, { color: PINK, fontWeight: 800 }),
          k.row({ height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: '#fce7f3' }, jt('新着', 11, { color: '#be185d', fontWeight: 700 })),
          grow(k),
          k.is('maybe', k.row({ gap: '4px' }, k.icon('globe', 14, t.muted), jt('日本語', 13, { color: t.muted }), k.icon('chevronDown', 12, t.muted)))),
        k.row({ alignSelf: 'stretch', padding: '4px', marginTop: '10px', borderRadius: '10px', backgroundColor: '#f3f4f6' },
          k.row({ flexGrow: 1, flexBasis: '0px', height: '36px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }, jt('個人のお客さま', 14, { fontWeight: 700 })),
          k.row({ flexGrow: 1, flexBasis: '0px', height: '36px', justifyContent: 'center' }, jt('法人のお客さま', 14, { color: t.muted, fontWeight: 600 }))),
        jt('ログイン', 26, { fontWeight: 800, marginTop: '6px' }),
        k.col({ alignSelf: 'stretch', gap: '6px' }, jt('メールアドレス', 13, { fontWeight: 700 }), shell('email', jt('example@mail.jp', 15, { color: t.faint }))),
        k.col({ alignSelf: 'stretch', gap: '6px' }, jt('パスワード', 13, { fontWeight: 700 }), shell('password', jt('••••••••', 15), grow(k), k.is('eye', k.icon('eye', 18, t.muted)))),
        k.row({ alignSelf: 'stretch', justifyContent: 'flex-end' }, jt('パスワードをお忘れですか？', 13, { color: '#2563eb' })),
        k.is('button', k.row({ alignSelf: 'stretch', height: '50px', justifyContent: 'center', borderRadius: '10px', backgroundColor: PINK }, jt('ログイン', 16, { color: '#ffffff', fontWeight: 700 }))),
        k.row({ alignSelf: 'stretch', gap: '10px' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), jt('または', 12, { color: t.muted }), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })),
        k.is('button', k.row({ alignSelf: 'stretch', height: '50px', justifyContent: 'center', gap: '10px', borderRadius: '10px', backgroundColor: '#06c755' },
          k.row({ width: '22px', height: '22px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#ffffff' }, k.text('L', 12, { color: '#06c755', fontWeight: 900 })),
          jt('LINEでログイン', 16, { color: '#ffffff', fontWeight: 700 }))),
        k.is('button', k.row({ alignSelf: 'stretch', height: '50px', justifyContent: 'center', borderRadius: '10px', border: `1.5px solid ${PINK}` }, jt('アカウントを作成', 16, { color: PINK, fontWeight: 700 }))),
        k.col({ alignSelf: 'stretch', paddingBlock: '12px', paddingInline: '14px', gap: '4px', marginTop: '4px', borderRadius: '10px', backgroundColor: '#fff7ed', border: '1px solid #fed7aa' },
          k.row({ gap: '6px' }, k.row({ height: '18px', paddingInline: '6px', borderRadius: '4px', backgroundColor: '#ea580c' }, jt('重要', 10, { color: '#ffffff', fontWeight: 700 })), jt('メンテナンスのお知らせ', 13, { color: '#9a3412', fontWeight: 700 })),
          jt('12月10日（水）2:00〜4:00はご利用いただけません', 12, { color: '#9a3412' }))),
      k.row({ alignSelf: 'center', gap: '16px', paddingBottom: '34px' }, jt('利用規約', 12, { color: t.muted }), jt('プライバシーポリシー', 12, { color: t.muted })));
  }),

  frame('पंजीकरण — Hindi sign up with OTP', 390, 844, themes.warm, (k) => {
    const t = k.t;
    const DEV = "'Noto Sans Devanagari', 'Mukta', sans-serif";
    const BRAND = '#c2410c';
    const ht = (w: string, size: number, style: object = {}) => k.text(w, size, { fontFamily: DEV, ...style });
    const shell = (kind: Want, ...kids: string[]) => k.is(kind, k.row({ alignSelf: 'stretch', height: '50px', paddingInline: '14px', gap: '10px', borderRadius: '12px', border: '1px solid #d6d3d1', backgroundColor: '#ffffff' }, ...kids));
    const otp = (d: string, focus = false) => k.is('maybe', k.row({ width: '56px', height: '56px', justifyContent: 'center', borderRadius: '12px', border: focus ? `2px solid ${BRAND}` : '1px solid #d6d3d1', backgroundColor: '#ffffff' }, d ? k.text(d, 22, { fontWeight: 700 }) : ''));
    return k.col({ width: '390px', height: '844px' },
      statusBar(k),
      k.row({ alignSelf: 'stretch', height: '48px', paddingInline: '20px', gap: '12px' },
        k.is('maybe', k.icon('arrowLeft', 22, t.text)), grow(k),
        k.row({ padding: '3px', borderRadius: '999px', backgroundColor: '#f0ebe3' },
          k.row({ height: '28px', paddingInline: '12px', borderRadius: '999px', backgroundColor: BRAND }, ht('हिन्दी', 13, { color: '#ffffff', fontWeight: 600 })),
          k.row({ height: '28px', paddingInline: '12px' }, k.text('English', 13, { color: t.muted, fontWeight: 600, fontFamily: 'Inter, Arial, sans-serif' })))),
      k.col({ alignSelf: 'stretch', flexGrow: 1, paddingInline: '20px', gap: '14px' },
        ht('खाता बनाएँ', 28, { fontWeight: 700, marginTop: '6px' }),
        ht('बस एक मिनट लगेगा', 15, { color: t.muted }),
        k.col({ alignSelf: 'stretch', gap: '6px' }, ht('पूरा नाम', 14, { fontWeight: 600 }), shell('field', ht('अनन्या शर्मा', 16))),
        k.col({ alignSelf: 'stretch', gap: '6px' }, ht('मोबाइल नंबर', 14, { fontWeight: 600 }),
          k.row({ alignSelf: 'stretch', gap: '8px' },
            k.is('field', k.row({ flexGrow: 1, height: '50px', paddingRight: '14px', gap: '10px', borderRadius: '12px', border: `2px solid ${BRAND}`, backgroundColor: '#ffffff' },
              k.is('maybe', k.row({ height: '46px', paddingInline: '12px', gap: '4px', borderRight: '1px solid #e7e5e4' }, k.text('🇮🇳 +91', 15), k.icon('chevronDown', 14, t.muted))),
              k.text('98765 43210', 16))),
            k.is('button', k.row({ height: '50px', paddingInline: '14px', borderRadius: '12px', border: `1.5px solid ${BRAND}` }, ht('OTP भेजें', 14, { color: BRAND, fontWeight: 700 }))))),
        k.col({ alignSelf: 'stretch', gap: '8px' },
          k.row({ alignSelf: 'stretch' }, ht('OTP दर्ज करें', 14, { fontWeight: 600 }), grow(k), ht('0:28 में दोबारा भेजें', 12, { color: t.muted })),
          k.row({ gap: '10px' }, otp('4'), otp('7'), otp('', true), otp(''))),
        k.col({ alignSelf: 'stretch', gap: '6px' }, ht('ईमेल (वैकल्पिक)', 14, { fontWeight: 600 }), shell('email', k.text('aap@udaharan.com', 16, { color: t.faint }))),
        k.col({ alignSelf: 'stretch', gap: '6px' },
          k.row({ gap: '8px' }, ht('रेफ़रल कोड', 14, { fontWeight: 600 }), k.row({ height: '20px', paddingInline: '8px', borderRadius: '999px', backgroundColor: BRAND }, ht('नया', 11, { color: '#ffffff', fontWeight: 700 }))),
          shell('field', k.text('FRIEND50', 16, { color: t.faint, letterSpacing: '0.1em' }))),
        k.row({ gap: '10px' }, k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '4px', backgroundColor: BRAND }, k.icon('check', 12, '#ffffff')), ht('मैं नियम और शर्तें स्वीकार करता/करती हूँ', 13)),
        grow(k),
        k.row({ alignSelf: 'stretch', gap: '10px', paddingBottom: '34px' },
          k.is('button', k.row({ height: '52px', paddingInline: '20px', borderRadius: '12px', border: '1px solid #d6d3d1', backgroundColor: '#ffffff' }, ht('रद्द करें', 16, { fontWeight: 600 }))),
          k.is('button', k.row({ flexGrow: 1, height: '52px', justifyContent: 'center', borderRadius: '12px', backgroundColor: BRAND }, ht('जमा करें', 16, { color: '#ffffff', fontWeight: 700 }))))));
  }),
];

// Drawn by hand: absolute layers, rectangles behind words, text layers with fills.
const handmade = () => [
  frame('Hand-drawn hero — absolute layers and a loose rectangle', 1280, 800, themes.light, (k) => {
    const MUTED = '#57534e';
    const abs = (style: object, ...kids: string[]) => k.box({ position: 'absolute', ...style }, ...kids);
    const at = (x: number, y: number, words: string, size: number, style: object = {}) => k.text(words, size, { position: 'absolute', left: `${x}px`, top: `${y}px`, ...style });
    const stat = (big: string, small: string) => k.col({ gap: '2px' }, k.text(big, 28, { fontWeight: 800 }), k.text(small, 13, { color: MUTED }));
    const bar = (w: string) => k.box({ width: w, height: '10px', borderRadius: '5px', backgroundColor: '#f3f4f6' });
    return k.box({ position: 'relative', width: '1280px', height: '800px', overflow: 'clip', backgroundColor: '#fafaf9' },
      abs({ left: '700px', top: '-120px', width: '720px', height: '720px', borderRadius: '999px', backgroundImage: 'radial-gradient(circle, rgba(99,102,241,0.35) 0%, rgba(236,72,153,0.15) 45%, rgba(250,250,249,0) 70%)' }),
      at(64, 36, 'Driftwood', 22, { fontWeight: 800 }),
      at(520, 40, 'Product', 15, { color: MUTED }), at(610, 40, 'Pricing', 15, { color: MUTED }), at(700, 40, 'Changelog', 15, { color: MUTED }),
      k.is('button', abs({ left: '1090px', top: '30px', width: '126px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '999px', boxShadow: 'inset 0 0 0 1.5px #111827' }, k.text('Sign in', 15, { fontWeight: 600 }))),
      abs({ left: '160px', top: '176px', height: '28px', paddingInline: '12px', display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '999px', backgroundColor: 'rgba(99,102,241,0.10)', boxShadow: 'inset 0 0 0 1px rgba(99,102,241,0.3)' },
        k.box({ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: '#6366f1' }), k.text('NOW IN PRIVATE BETA', 11, { color: '#4f46e5', fontWeight: 700, letterSpacing: '0.14em' })),
      at(160, 224, 'Ship the boring', 72, { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: '78px' }),
      at(160, 302, 'parts faster.', 72, { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: '78px', color: '#6366f1' }),
      at(160, 400, 'Driftwood writes the glue code, tests and docs so your team doesn’t have to.', 18, { color: MUTED }),
      k.is('email', abs({ left: '160px', top: '460px', width: '360px', height: '56px' },
        abs({ left: '0px', top: '0px', width: '360px', height: '56px', borderRadius: '12px', backgroundColor: '#ffffff', border: '1px solid #e7e5e4', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }),
        at(20, 17, 'you@company.com', 16, { color: '#a8a29e' }))),
      k.is('button', abs({ left: '532px', top: '460px', width: '200px', height: '56px' },
        abs({ left: '0px', top: '0px', width: '200px', height: '56px', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)', boxShadow: '0 10px 24px rgba(99,102,241,0.35)' }),
        at(34, 19, 'JOIN WAITLIST', 14, { color: '#ffffff', fontWeight: 800, letterSpacing: '0.14em' }))),
      abs({ left: '700px', top: '448px', height: '22px', paddingInline: '8px', display: 'flex', alignItems: 'center', borderRadius: '6px', backgroundColor: '#facc15', transform: 'rotate(8deg)', boxShadow: '0 2px 0 #111827' }, k.text('NEW', 11, { fontWeight: 800, letterSpacing: '0.1em' })),
      k.is('maybe', abs({ left: '160px', top: '540px', width: '226px', height: '44px', borderRadius: '10px', backgroundColor: 'rgba(17,24,39,0.06)' })),
      k.is('maybe', at(184, 552, '▶  Watch the 2-min demo', 15, { fontWeight: 600 })),
      abs({ left: '160px', top: '640px', display: 'flex', gap: '56px' }, stat('12k+', 'pull requests merged'), stat('38%', 'less time in review'), stat('4.9★', 'average rating')),
      abs({ left: '820px', top: '230px', width: '360px', height: '300px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', borderRadius: '20px', backgroundColor: '#ffffff', boxShadow: '0 30px 60px rgba(0,0,0,0.12)', transform: 'rotate(-3deg)' },
        k.row({ alignSelf: 'stretch' }, k.text('Invoice #1024', 16, { fontWeight: 700 }), grow(k), k.row({ height: '22px', paddingInline: '8px', borderRadius: '999px', backgroundColor: '#dcfce7' }, k.text('Paid', 12, { color: '#15803d', fontWeight: 600 }))),
        bar('280px'), bar('220px'), bar('250px'), bar('160px'),
        grow(k),
        k.row({ gap: '8px' },
          k.is('maybe', k.row({ height: '34px', paddingInline: '14px', borderRadius: '8px', backgroundColor: '#111827' }, k.text('Send reminder', 13, { color: '#ffffff', fontWeight: 600 }))),
          k.row({ height: '34px', paddingInline: '10px', borderRadius: '8px', backgroundColor: '#f3f4f6' }, k.text('Due in 3 days', 13, { color: MUTED })))));
  }),

  frame('Team settings — controls drawn as single text layers', 1280, 760, themes.light, (k) => {
    const t = k.t;
    const btn = (w: string, style: object) => k.is('button', k.text(w, 14, { paddingBlock: '9px', paddingInline: '16px', borderRadius: '8px', fontWeight: 600, ...style }));
    const tag = (w: string, bg: string, fg: string) => k.text(w, 12, { paddingBlock: '2px', paddingInline: '8px', borderRadius: '999px', backgroundColor: bg, color: fg, fontWeight: 600 });
    const face = (i: string, c: string) => k.text(i, 13, { width: '36px', height: '36px', lineHeight: '36px', textAlign: 'center', borderRadius: '999px', backgroundColor: c, color: '#ffffff', fontWeight: 600 });
    const member = (i: string, c: string, who: string, mail: string, role: string, owner = false) => k.name('Row', k.row({ alignSelf: 'stretch', height: '64px', gap: '14px', borderBottom: `1px solid ${t.line}` },
      face(i, c),
      k.col({ width: '320px', gap: '2px' }, k.row({ gap: '8px' }, k.text(who, 14, { fontWeight: 600 }), role), k.text(mail, 13, { color: t.muted })),
      grow(k),
      owner ? k.text('Owner', 14, { width: '120px', color: t.muted }) : k.is('maybe', k.text('Member  ▾', 14, { width: '120px', paddingBlock: '7px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${t.line}` })),
      owner ? k.box({ width: '92px' }) : btn('Remove', { color: '#dc2626', border: '1px solid #fecaca', backgroundColor: '#ffffff', paddingBlock: '7px', paddingInline: '14px' })));
    return k.col({ position: 'relative', width: '1280px', height: '760px', paddingBlock: '40px', paddingInline: '64px', gap: '20px' },
      k.row({ alignSelf: 'stretch', gap: '12px' },
        k.col({ flexGrow: 1, gap: '4px' }, k.text('Team', 28, { fontWeight: 700 }), k.text('Manage who can see and edit this workspace.', 14, { color: t.muted })),
        k.name('Button', btn('Copy invite link', { border: `1px solid ${t.line}`, color: t.text })),
        k.name('Button', btn('Invite member', { backgroundColor: '#2563eb', color: '#ffffff' }))),
      k.row({ alignSelf: 'stretch', gap: '12px' },
        k.text('Seats are almost full: 9 of 10 used.', 14, { flexGrow: 1, paddingBlock: '12px', paddingInline: '16px', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#92400e' }),
        btn('Upgrade seats', { backgroundColor: '#92400e', color: '#ffffff' })),
      k.row({ alignSelf: 'stretch', gap: '12px' },
        k.name('Search', k.is('search', k.text('Search members…', 14, { width: '320px', paddingBlock: '9px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${t.line}`, color: t.faint }))),
        k.text('⌘K', 12, { paddingBlock: '2px', paddingInline: '6px', borderRadius: '4px', border: `1px solid ${t.line}`, color: t.muted }),
        grow(k), k.text('10 members', 13, { color: t.muted })),
      k.col({ alignSelf: 'stretch' },
        member('AK', '#7c3aed', 'Amara Kone', 'amara@acme.co', k.name('Tag', tag('Owner', '#2563eb', '#ffffff')), true),
        member('JL', '#0891b2', 'Jonas Lind', 'jonas@acme.co', tag('Admin', '#dbeafe', '#1d4ed8')),
        member('SP', '#ea580c', 'Sam Park', 'sam@acme.co', tag('Pending', '#f3f4f6', '#4b5563')),
        member('RV', '#16a34a', 'Rosa Vidal', 'rosa@acme.co', '')),
      k.row({ alignSelf: 'flex-end', gap: '8px' },
        k.is('maybe', k.text('Previous', 13, { paddingBlock: '6px', paddingInline: '12px', borderRadius: '6px', border: `1px solid ${t.line}`, color: t.muted })),
        k.text('Page 1 of 3', 13, { paddingBlock: '6px', color: t.muted }),
        k.is('maybe', k.text('Next', 13, { paddingBlock: '6px', paddingInline: '12px', borderRadius: '6px', border: `1px solid ${t.line}` }))),
      k.text('Copies a link that expires in 7 days', 12, { position: 'absolute', right: '210px', top: '98px', paddingBlock: '5px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#111827', color: '#ffffff' }),
      k.text('Invitation sent to sam@acme.co', 14, { position: 'absolute', left: '500px', bottom: '32px', paddingBlock: '12px', paddingInline: '18px', borderRadius: '10px', backgroundColor: '#111827', color: '#ffffff', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }));
  }),

  frame('Community post — emoji reactions beside emoji buttons', 600, 900, themes.light, (k) => {
    const t = k.t;
    const react = (e: string, n: string, on = false) => k.is('maybe', k.row({ height: '30px', paddingInline: '10px', gap: '6px', borderRadius: '999px', border: on ? '1.5px solid #2563eb' : `1px solid ${t.line}`, backgroundColor: on ? '#eff6ff' : '#ffffff' }, k.text(e, 14), k.text(n, 13, { color: on ? '#1d4ed8' : t.muted, fontWeight: 600 })));
    const act = (e: string, w: string) => k.is('button', k.row({ height: '40px', paddingInline: '14px', gap: '8px', borderRadius: '8px' }, k.text(e, 16), k.text(w, 14, { color: t.muted, fontWeight: 600 })));
    const emojis = ['😀', '😂', '🥹', '😍', '🤔', '😮', '😢', '😡', '👍', '👎', '👏', '🙌', '🔥', '🎉', '❤️', '💯'];
    return k.col({ position: 'relative', width: '600px', height: '900px', padding: '24px', gap: '16px', backgroundColor: '#f3f4f6' },
      k.col({ alignSelf: 'stretch', padding: '20px', gap: '14px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' },
        k.row({ alignSelf: 'stretch', gap: '12px' },
          k.row({ width: '44px', height: '44px', justifyContent: 'center', borderRadius: '999px', backgroundImage: 'linear-gradient(135deg, #f472b6, #8b5cf6)' }, k.text('NH', 14, { color: '#ffffff', fontWeight: 700 })),
          k.col({ gap: '2px' }, k.row({ gap: '6px' }, k.text('Noor Haddad', 15, { fontWeight: 700 }), k.text('📌 Pinned', 12, { color: t.muted })), k.text('Community lead · 2h', 13, { color: t.muted })),
          grow(k),
          k.is('button', k.row({ height: '30px', paddingInline: '14px', borderRadius: '999px', backgroundColor: '#2563eb' }, k.text('Follow', 13, { color: '#ffffff', fontWeight: 600 }))),
          k.is('maybe', k.icon('more', 18, t.muted))),
        k.text('We just crossed 10,000 members! 🎉', 17, { fontWeight: 600 }),
        k.text('Thank you all. Drop your favourite thread from this year below.', 15, { color: '#374151', whiteSpace: 'normal' }),
        k.row({ gap: '8px' },
          k.row({ height: '26px', paddingInline: '10px', borderRadius: '999px', backgroundColor: '#ffedd5' }, k.text('🔥 Trending', 12, { color: '#c2410c', fontWeight: 700 })),
          k.row({ height: '26px', paddingInline: '10px', borderRadius: '999px', backgroundColor: '#f3f4f6' }, k.text('#milestone', 12, { color: '#374151', fontWeight: 600 }))),
        k.box({ alignSelf: 'stretch', height: '220px', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #fde68a, #f9a8d4 50%, #a5b4fc)' }),
        k.box({ position: 'relative', alignSelf: 'stretch' },
          k.row({ gap: '8px' }, react('👍', '24', true), react('🎉', '8'), react('❤️', '5'), react('😂', '2'),
            k.is('maybe', k.row({ width: '44px', height: '30px', justifyContent: 'center', borderRadius: '999px', border: `1px dashed ${t.faint}` }, k.text('+😊', 12)))),
          k.text('You and 23 others', 12, { position: 'absolute', left: '0px', top: '-34px', paddingBlock: '4px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#111827', color: '#ffffff' })),
        k.row({ alignSelf: 'stretch', justifyContent: 'space-between', paddingTop: '6px', borderTop: `1px solid ${t.line}` }, act('💬', 'Comment'), act('🔁', 'Repost'), act('📤', 'Share')),
        k.row({ alignSelf: 'stretch', gap: '10px' },
          k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#fde68a', flexShrink: 0 }, k.text('ME', 11, { color: '#92400e', fontWeight: 700 })),
          k.is('field', k.row({ flexGrow: 1, height: '40px', paddingLeft: '14px', paddingRight: '10px', gap: '8px', borderRadius: '999px', backgroundColor: '#f3f4f6' }, k.text('Write a comment…', 14, { color: t.faint }), grow(k), k.text('🙂', 16))),
          k.is('button', k.row({ height: '40px', paddingInline: '16px', borderRadius: '999px', backgroundColor: '#2563eb', opacity: 0.4 }, k.text('Post', 14, { color: '#ffffff', fontWeight: 600 }))))),
      k.is('button', k.row({ alignSelf: 'stretch', height: '52px', justifyContent: 'center', borderRadius: '14px', backgroundImage: 'linear-gradient(90deg, #f97316, #ec4899)' }, k.text('🚀 Boost this post', 16, { color: '#ffffff', fontWeight: 700 }))),
      k.col({ position: 'absolute', left: '40px', bottom: '24px', width: '300px', padding: '10px', gap: '8px', borderRadius: '12px', backgroundColor: '#ffffff', boxShadow: '0 12px 32px rgba(0,0,0,0.18)' },
        k.is('search', k.row({ alignSelf: 'stretch', height: '32px', paddingInline: '8px', gap: '6px', borderRadius: '8px', border: `1px solid ${t.line}` }, k.icon('search', 14, t.muted), k.text('Search emoji', 13, { color: t.faint }))),
        k.row({ alignSelf: 'stretch', flexWrap: 'wrap', gap: '2px' }, ...emojis.map((e, i) => k.row({ width: '34px', height: '34px', justifyContent: 'center', borderRadius: '6px', backgroundColor: i === 3 ? '#f3f4f6' : 'transparent' }, k.text(e, 20))))),
      k.row({ position: 'absolute', right: '24px', bottom: '24px', height: '40px', paddingInline: '14px', gap: '8px', borderRadius: '999px', backgroundColor: '#111827' }, k.text('✅', 14), k.text('Link copied', 13, { color: '#ffffff', fontWeight: 600 })));
  }),

  frame('Developer settings — read-only keys that look like fields', 1280, 800, themes.dark, (k) => {
    const t = k.t;
    const MONO = "'JetBrains Mono', Menlo, monospace";
    const ro = (value: string, extra = '') => k.is('maybe', k.row({ width: '560px', height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', backgroundColor: t.soft, border: `1px solid ${t.line}` }, k.text(value, 13, { fontFamily: MONO, color: t.muted }), grow(k), extra));
    const nav = (w: string, on = false) => k.row({ alignSelf: 'stretch', height: '34px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? t.soft : 'transparent' }, k.text(w, 14, { color: on ? t.text : t.muted, fontWeight: 500 }));
    const seg = (w: string, on = false) => k.row({ height: '28px', paddingInline: '12px', borderRadius: '6px', backgroundColor: on ? '#2a2d33' : 'transparent' }, k.text(w, 13, { color: on ? t.text : t.muted, fontWeight: 600 }));
    const method = (w: string) => k.row({ width: '52px', height: '20px', justifyContent: 'center', borderRadius: '4px', backgroundColor: 'rgba(59,130,246,0.15)' }, k.text(w, 11, { color: '#93c5fd', fontWeight: 700, fontFamily: MONO }));
    const code = (w: string, ok: boolean) => k.row({ height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: ok ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)' }, k.text(w, 11, { color: ok ? '#86efac' : '#fca5a5', fontWeight: 700, fontFamily: MONO }));
    const log = (m: string, path: string, c: string, ok: boolean, when: string) => k.row({ alignSelf: 'stretch', height: '40px', gap: '14px', borderTop: `1px solid ${t.line}` }, method(m), k.text(path, 13, { fontFamily: MONO, width: '300px' }), code(c, ok), grow(k), k.text(when, 12, { color: t.muted }));
    const tile = (label: string, value: string) => k.col({ alignSelf: 'stretch', padding: '16px', gap: '6px', borderRadius: '10px', border: `1px solid ${t.line}` }, k.text(label, 12, { color: t.muted }), k.text(value, 22, { fontWeight: 600 }));
    return k.row({ width: '1280px', height: '800px', alignItems: 'stretch' },
      k.col({ width: '220px', paddingBlock: '24px', paddingInline: '12px', gap: '2px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
        k.text('acme / production', 13, { color: t.muted, paddingInline: '12px', marginBottom: '12px' }),
        nav('Overview'), nav('API keys', true), nav('Webhooks'), nav('Logs'), nav('Billing')),
      k.col({ flexGrow: 1, paddingBlock: '32px', paddingInline: '40px', gap: '18px' },
        k.row({ alignSelf: 'stretch' },
          k.col({ gap: '4px' }, k.text('API keys', 26, { fontWeight: 700 }), k.text('Use these keys to authenticate requests from your server.', 14, { color: t.muted })),
          grow(k),
          k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: t.soft }, seg('Test'), seg('Live', true))),
        k.col({ gap: '6px' }, k.text('Publishable key', 13, { fontWeight: 600 }),
          k.row({ gap: '8px' }, ro('pk_live_51HxQe2LkT9w0dVb8aQe9fQ'), k.is('maybe', k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '8px', border: `1px solid ${t.line}` }, k.icon('copy', 16, t.muted))))),
        k.col({ gap: '6px' }, k.row({ gap: '8px' }, k.text('Secret key', 13, { fontWeight: 600 }), k.text('Last used 3 minutes ago', 12, { color: t.muted })),
          k.row({ gap: '8px' },
            ro('sk_live_••••••••••••••••••••4f2a', k.is('button', k.row({ height: '28px', paddingInline: '10px', borderRadius: '6px', border: `1px solid ${t.line}`, backgroundColor: '#1c1e21' }, k.text('Reveal', 12, { fontWeight: 600 })))),
            k.is('button', k.row({ height: '40px', paddingInline: '14px', gap: '6px', borderRadius: '8px', border: '1px solid #7f1d1d', backgroundColor: 'rgba(220,38,38,0.08)' }, k.icon(REFRESH, 14, '#f87171'), k.text('Roll key', 13, { color: '#f87171', fontWeight: 600 }))))),
        k.text('Add a webhook endpoint', 16, { fontWeight: 700, marginTop: '12px' }),
        k.row({ gap: '10px', alignItems: 'flex-end' },
          k.col({ gap: '6px' }, k.text('Endpoint URL', 13, { fontWeight: 600 }), k.is('field', k.row({ width: '420px', height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: t.field, border: `1px solid ${t.line}` }, k.text('https://', 13, { fontFamily: MONO, color: t.faint })))),
          k.col({ gap: '6px' }, k.text('Events', 13, { fontWeight: 600 }), k.is('maybe', k.row({ width: '200px', height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: t.field, border: `1px solid ${t.line}` }, k.text('Select events', 13, { color: t.faint }), grow(k), k.icon('chevronsUpDown', 14, t.muted)))),
          k.is('button', k.row({ height: '40px', paddingInline: '16px', borderRadius: '8px', backgroundColor: t.primary }, k.text('Add endpoint', 13, { color: '#ffffff', fontWeight: 600 })))),
        k.col({ alignSelf: 'stretch', marginTop: '12px' },
          k.row({ alignSelf: 'stretch', height: '32px' }, k.text('Recent requests', 13, { color: t.muted, fontWeight: 600 })),
          log('POST', '/v1/payment_intents', '200', true, '2s ago'),
          log('GET', '/v1/customers/cus_Q2x', '200', true, '14s ago'),
          log('POST', '/v1/refunds', '500', false, '1m ago'),
          log('DELETE', '/v1/webhooks/we_19', '200', true, '6m ago'))),
      k.col({ width: '260px', paddingBlock: '32px', paddingInline: '20px', gap: '12px', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
        tile('Requests today', '48,912'), tile('Error rate', '0.21%'), tile('p95 latency', '184 ms')));
  }),
];

export const blind = () => [...phones(), ...phones2(), ...brands(), ...brands2(), ...tools(), ...tools2(), ...planners(), ...languages(), ...handmade()];
