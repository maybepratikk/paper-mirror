// Blind set 7: odd styling. Dark mode with gradient and glowing buttons, glass
// with backdrop blur, very small (dense tools) and very large (kiosk) sizes,
// Hindi, Japanese and right-to-left Arabic, emoji, all caps with hard shadows,
// buttons and fields built from nested or loose layers, labels sitting inside
// fields, and disabled and loading states. Written without reading the detector.
import { frame, themes, type Theme } from './detect-kit';

type K = Parameters<Parameters<typeof frame>[4]>[0];

const MONO = 'JetBrains Mono, Menlo, monospace';

const I = {
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.1-1.3-.3-2.5-1-3.5.3-1.2.3-2.4 0-3.5 0 0-1 0-3 1.5-2.6-.5-5.4-.5-8 0C6 2 5 2 5 2c-.3 1.1-.3 2.3 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.4.5-.7 1-.9 1.6-.2.6-.2 1.3-.1 1.9v4" /><path d="M9 18c-4.5 2-5-2-7-2" />',
  apple: '<path d="M12 7c1-2.5 3-3.5 4.5-3.5-.2 1.8-1.4 3.4-3 3.8" /><path d="M16.5 8c-1.5 0-2.5.8-4.5.8S9 8 7.5 8C5 8 3 10.2 3 13.5 3 17.6 5.8 22 8 22c1.3 0 2-.7 4-.7s2.7.7 4 .7c1.8 0 3.6-3 4.5-5.5-2-1-3-2.7-3-4.5 0-1.8 1-3.2 2.5-4C19 8.6 17.8 8 16.5 8Z" />',
  sparkle: '<path d="M12 3v4" /><path d="M12 17v4" /><path d="M3 12h4" /><path d="M17 12h4" /><path d="m6 6 2 2" /><path d="m16 16 2 2" /><path d="m6 18 2-2" /><path d="m16 8 2-2" />',
  play: '<path d="M6 3 20 12 6 21Z" />',
  pause: '<rect width="4" height="16" x="6" y="4" rx="1" /><rect width="4" height="16" x="14" y="4" rx="1" />',
  stop: '<rect width="14" height="14" x="5" y="5" rx="1" />',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.8 9.8 0 0 1 6.7 2.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.8 9.8 0 0 1-6.7-2.7L3 16" /><path d="M8 16H3v5" />',
  cart: '<circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 1.9-1.5L23 6H6" />',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />',
  wand: '<path d="m15 4-11 11 5 5 11-11Z" /><path d="M14 7l3 3" />',
  cmd: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />',
  user: '<circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />',
  key: '<circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" />',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />',
};

type P = { bg?: string, fg?: string, h?: number, px?: number, r?: number, size?: number, weight?: number, border?: string, shadow?: string, lead?: string, trail?: string, ic?: string, gap?: number, w?: string, style?: object, iconSize?: number, track?: string, upper?: boolean, font?: string };
function pill(k: K, words: string, o: P = {}) {
  const fg = o.fg ?? k.t.text;
  const s = o.size ?? 12;
  const is = o.iconSize ?? s + 2;
  return k.row({
    height: `${o.h ?? 24}px`, paddingInline: `${o.px ?? 8}px`, gap: `${o.gap ?? 6}px`, borderRadius: `${o.r ?? 999}px`, justifyContent: 'center', flexShrink: 0,
    ...(o.bg ? (o.bg.includes('gradient') ? { backgroundImage: o.bg } : { backgroundColor: o.bg }) : {}),
    ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.w ? { width: o.w } : {}), ...(o.style ?? {}),
  },
  o.lead ? k.icon(o.lead, is, o.ic ?? fg) : '',
  words ? k.text(words, s, { color: fg, fontWeight: o.weight ?? 500, ...(o.track ? { letterSpacing: o.track } : {}), ...(o.upper ? { textTransform: 'uppercase' } : {}), ...(o.font ? { fontFamily: o.font } : {}) }) : '',
  o.trail ? k.icon(o.trail, is, o.ic ?? fg) : '');
}

type FO = { h?: number, w?: string, r?: number, bg?: string, border?: string, value?: string, ph?: string, lead?: string, trail?: string, size?: number, color?: string, phColor?: string, px?: number, under?: string, extra?: string[], pre?: string[], style?: object, font?: string, shadow?: string, ic?: string };
function fieldBox(k: K, o: FO) {
  const t = k.t;
  const s = o.size ?? 14;
  const f = o.font ? { fontFamily: o.font } : {};
  const words = o.value ? k.text(o.value, s, { color: o.color ?? t.text, ...f }) : o.ph ? k.text(o.ph, s, { color: o.phColor ?? t.faint, ...f }) : '';
  const look = o.under ? { borderBottom: o.under } : { borderRadius: `${o.r ?? 8}px`, border: o.border ?? `1px solid ${t.line}`, ...(o.bg?.includes('gradient') ? { backgroundImage: o.bg } : { backgroundColor: o.bg ?? t.field }), ...(o.shadow ? { boxShadow: o.shadow } : {}) };
  return k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: `${o.px ?? (o.under ? 0 : 12)}px`, flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...look, ...(o.style ?? {}) },
    ...(o.pre ?? []), o.lead ? k.icon(o.lead, Math.round(s * 1.15), o.ic ?? t.muted) : '', words, k.box({ flexGrow: 1 }), ...(o.extra ?? []), o.trail ? k.icon(o.trail, Math.round(s * 1.15), o.ic ?? t.muted) : '');
}
const spacer = (k: K) => k.box({ flexGrow: 1 });
const iconBtn = (k: K, ic: string, o: { size?: number, box?: number, r?: number, bg?: string, border?: string, color?: string, shadow?: string, style?: object } = {}) =>
  k.row({ width: `${o.box ?? 32}px`, height: `${o.box ?? 32}px`, justifyContent: 'center', borderRadius: `${o.r ?? 8}px`, flexShrink: 0, ...(o.bg ? (o.bg.includes('gradient') ? { backgroundImage: o.bg } : { backgroundColor: o.bg }) : {}), ...(o.border ? { border: o.border } : {}), ...(o.shadow ? { boxShadow: o.shadow } : {}), ...(o.style ?? {}) },
    k.icon(ic, o.size ?? 16, o.color ?? k.t.muted));
function av(k: K, initials: string, bg = '#fde68a', fg = '#92400e', size = 32, extra: object = {}) {
  return k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0, ...extra }, k.text(initials, Math.round(size * 0.42), { color: fg, fontWeight: 600, lineHeight: `${Math.round(size * 0.6)}px` }));
}
const para = (k: K, words: string, size = 14, style: object = {}) => k.text(words, size, { whiteSpace: 'normal', color: k.t.muted, ...style });

export const blind = () => [
  darkGlow(), glass(), tiny(), kiosk(), hindi(), japanese(), arabic(), emoji(), allCaps(), nested(), labelInside(), disabled(),
];

// 1. Dark sign in: gradient button with a glow, fields on near-black, social
// icon buttons, a "Forgot?" link and a gradient "Beta" badge that must stay.
function darkGlow() {
  const night: Theme = { bg: '#05060a', text: '#f4f4f5', muted: '#a1a1aa', faint: '#52525b', line: '#27272a', field: '#0c0d12', primary: '#8b5cf6', onPrimary: '#ffffff', soft: '#18181b', font: 'Inter, Arial, sans-serif' };
  return frame('Dark sign in — gradient glow button', 480, 760, night, (k) => {
    const t = k.t;
    const grad = 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)';
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '48px 40px', gap: '20px', backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(139,92,246,0.25), rgba(5,6,10,0) 60%)' },
      k.row({ gap: '10px' }, k.box({ width: '32px', height: '32px', borderRadius: '9px', backgroundImage: grad, flexShrink: 0 }), k.text('Halo', 20, { fontWeight: 700 }),
        k.name('Badge', pill(k, 'Beta', { bg: grad, fg: '#ffffff', h: 22, size: 11, weight: 700 }))),
      k.col({ gap: '6px' }, k.text('Welcome back', 28, { fontWeight: 700 }), k.text('Sign in to continue to your workspace.', 14, { color: t.muted })),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('button', k.name('Button/Social', iconBtn(k, I.github, { box: 48, r: 12, bg: t.soft, border: `1px solid ${t.line}`, color: t.text, size: 20, style: { flexGrow: 1 } }))),
        k.is('button', k.name('Button/Social', iconBtn(k, I.apple, { box: 48, r: 12, bg: t.soft, border: `1px solid ${t.line}`, color: t.text, size: 20, style: { flexGrow: 1 } })))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line }), k.text('or with email', 12, { color: t.faint }), k.box({ flexGrow: 1, height: '1px', backgroundColor: t.line })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Email', 13, { color: t.muted }),
        k.is('email', k.name('Input', fieldBox(k, { h: 48, r: 12, value: 'ana@halo.dev', lead: 'mail', border: '1px solid #8b5cf6', shadow: '0 0 0 4px rgba(139,92,246,0.2)' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Password', 13, { color: t.muted }), spacer(k), k.is('maybe', k.text('Forgot?', 13, { color: '#c4b5fd' }))),
        k.is('password', k.name('Input', fieldBox(k, { h: 48, r: 12, value: '••••••••••••', lead: 'lock', extra: [k.is('eye', k.icon('eyeOff', 16, t.muted))] })))),
      k.is('button', k.name('Button/Gradient', pill(k, 'Sign in', { h: 50, r: 12, w: '100%', size: 15, weight: 600, bg: grad, fg: '#ffffff', shadow: '0 8px 32px rgba(139,92,246,0.55), inset 0 1px 0 rgba(255,255,255,0.25)', trail: 'arrowRight' }))),
      spacer(k),
      k.row({ alignSelf: 'stretch', justifyContent: 'center', gap: '4px' }, k.text('New to Halo?', 13, { color: t.muted }), k.is('maybe', k.text('Create an account', 13, { color: '#c4b5fd', fontWeight: 600 }))));
  });
}

// 2. Glass: a music app on a photo-like gradient, a blurred card with glass
// fields, a frosted white button, glass genre chips and a "LIVE" badge.
function glass() {
  const g: Theme = { bg: '#1e1b4b', text: '#ffffff', muted: 'rgba(255,255,255,0.72)', faint: 'rgba(255,255,255,0.5)', line: 'rgba(255,255,255,0.24)', field: 'rgba(255,255,255,0.1)', primary: '#ffffff', onPrimary: '#1e1b4b', soft: 'rgba(255,255,255,0.14)', font: 'Inter, Arial, sans-serif' };
  return frame('Glass — blurred card on a gradient', 1100, 720, g, (k) => {
    const t = k.t;
    const chip = (w: string, sel = false) => k.name('Chip', pill(k, w, { h: 34, px: 14, size: 13, weight: 600, bg: sel ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.14)', fg: sel ? '#1e1b4b' : '#ffffff', border: '1px solid rgba(255,255,255,0.3)', style: { backdropFilter: 'blur(12px)' } }));
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch', backgroundImage: 'linear-gradient(120deg, #f97316 0%, #db2777 40%, #4f46e5 100%)', overflow: 'clip' },
      k.box({ position: 'absolute', left: '-120px', top: '-80px', width: '520px', height: '520px', borderRadius: '999px', backgroundColor: '#fde047', opacity: 0.45, filter: 'blur(80px)' }),
      k.box({ position: 'absolute', right: '-60px', bottom: '-140px', width: '480px', height: '480px', borderRadius: '999px', backgroundColor: '#22d3ee', opacity: 0.4, filter: 'blur(90px)' }),
      k.row({ position: 'absolute', left: '40px', top: '32px', gap: '12px' },
        k.text('Aurora', 22, { fontWeight: 800, color: '#ffffff' }),
        k.name('Badge', pill(k, 'LIVE', { bg: 'rgba(239,68,68,0.85)', fg: '#ffffff', h: 22, px: 8, r: 6, size: 11, weight: 800, track: '0.08em', lead: 'play', iconSize: 9 }))),
      k.row({ position: 'absolute', left: '40px', top: '96px', gap: '8px' }, chip('For you', true), chip('Lo-fi'), chip('Jazz'), chip('Ambient'), chip('Live sets')),
      k.name('Card', k.col({ position: 'absolute', left: '600px', top: '120px', width: '420px', padding: '28px', gap: '16px', borderRadius: '24px', backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.28)', backdropFilter: 'blur(24px) saturate(160%)', boxShadow: '0 30px 60px rgba(0,0,0,0.25)' },
        k.text('Join the listening party', 22, { fontWeight: 700, color: '#ffffff' }),
        para(k, 'Get a seat for Friday’s set with Nala. We’ll send the link an hour before.', 14, { color: t.muted }),
        k.is('field', k.name('Input/Glass', fieldBox(k, { h: 48, r: 14, ph: 'Your name', bg: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', phColor: 'rgba(255,255,255,0.6)', style: { backdropFilter: 'blur(8px)' } }))),
        k.is('email', k.name('Input/Glass', fieldBox(k, { h: 48, r: 14, ph: 'Email address', lead: 'mail', ic: 'rgba(255,255,255,0.7)', bg: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', phColor: 'rgba(255,255,255,0.6)', style: { backdropFilter: 'blur(8px)' } }))),
        k.row({ gap: '10px', alignSelf: 'stretch' },
          k.is('button', k.name('Button/Frosted', pill(k, 'Save my seat', { h: 48, r: 14, size: 15, weight: 600, bg: 'rgba(255,255,255,0.92)', fg: '#1e1b4b', style: { flexGrow: 1 } }))),
          k.is('button', k.name('Button/Glass', iconBtn(k, 'heart', { box: 48, r: 14, bg: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.3)', color: '#ffffff', size: 20, style: { backdropFilter: 'blur(8px)' } })))),
        k.row({ gap: '8px' }, av(k, 'N', 'rgba(255,255,255,0.25)', '#ffffff', 28), k.text('1,204 going', 13, { color: t.muted })))),
      k.row({ position: 'absolute', left: '40px', bottom: '40px', width: '480px', height: '72px', paddingInline: '12px', gap: '14px', borderRadius: '20px', backgroundColor: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)' },
        k.box({ width: '48px', height: '48px', borderRadius: '12px', backgroundImage: 'linear-gradient(135deg, #fde047, #f97316)', flexShrink: 0 }),
        k.col({ gap: '2px', flexGrow: 1 }, k.text('Night Swim', 15, { fontWeight: 600, color: '#ffffff' }), k.text('Nala · Aurora Sessions', 12, { color: t.muted })),
        k.is('maybe', iconBtn(k, I.pause, { box: 44, r: 999, bg: '#ffffff', color: '#1e1b4b', size: 18 }))));
  });
}

// 3. Very small: a dense trading tool with 20 px buttons, 22 px fields, 14 px
// tags and a 9 px status badge, all at 11 px type.
function tiny() {
  const term: Theme = { bg: '#0b0e14', text: '#d6deeb', muted: '#7f8ea3', faint: '#4b5563', line: '#1e2633', field: '#0f141c', primary: '#2f81f7', onPrimary: '#ffffff', soft: '#161c26', font: 'Inter, Arial, sans-serif' };
  return frame('Dense trading panel — tiny controls', 900, 560, term, (k) => {
    const t = k.t;
    const small = (words: string, bg: string, fg: string, border?: string) => pill(k, words, { h: 20, px: 8, r: 3, size: 11, weight: 600, bg, fg, border });
    const tf = (label: string, value: string, unit: string, w = '120px') => k.row({ gap: '6px' }, k.text(label, 11, { color: t.muted, width: '44px' }),
      k.is('field', k.name('Input/XS', fieldBox(k, { w, h: 22, r: 3, px: 6, size: 11, value, font: MONO, extra: [k.text(unit, 10, { color: t.faint })] }))));
    const row = (sym: string, side: string, sc: string, qty: string, px: string, st: string, stc: string) => k.row({ height: '22px', paddingInline: '8px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text(sym, 11, { width: '72px', fontFamily: MONO }), k.name('Tag', pill(k, side, { h: 14, px: 4, r: 2, size: 9, weight: 700, bg: sc, fg: '#0b0e14' })),
      k.text(qty, 11, { width: '60px', fontFamily: MONO, textAlign: 'right' }), k.text(px, 11, { width: '80px', fontFamily: MONO, textAlign: 'right' }),
      k.name('Status', pill(k, st, { h: 14, px: 4, r: 2, size: 9, weight: 600, border: `1px solid ${stc}`, fg: stc })), spacer(k),
      k.is('maybe', k.name('Cancel', iconBtn(k, 'x', { box: 16, r: 3, size: 10, color: t.muted }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '28px', paddingInline: '8px', gap: '6px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch', backgroundColor: '#0d1118' },
        k.text('BTC-USD', 12, { fontWeight: 700, fontFamily: MONO }), k.text('67,412.50', 12, { color: '#3fb950', fontFamily: MONO }), k.name('Tag', pill(k, '+2.14%', { h: 14, px: 4, r: 2, size: 9, weight: 700, bg: 'rgba(63,185,80,0.15)', fg: '#3fb950' })),
        spacer(k),
        k.name('Segmented', k.row({ padding: '1px', borderRadius: '3px', backgroundColor: t.soft }, ...['1m', '5m', '1h', '1D'].map((w, i) => k.row({ height: '18px', paddingInline: '6px', borderRadius: '2px', ...(i === 2 ? { backgroundColor: '#263042' } : {}) }, k.text(w, 10, { color: i === 2 ? t.text : t.muted, fontFamily: MONO }))))),
        k.is('maybe', iconBtn(k, I.refresh, { box: 20, r: 3, size: 12 })),
        k.is('button', k.name('Button/XS', small('Run', '#238636', '#ffffff'))),
        k.is('button', k.name('Button/XS', small('Stop', 'transparent', '#f85149', '1px solid #f85149')))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
        k.col({ width: '260px', padding: '10px', gap: '8px', borderRight: `1px solid ${t.line}` },
          k.name('Segmented', k.row({ alignSelf: 'stretch', padding: '2px', gap: '2px', borderRadius: '4px', backgroundColor: t.soft },
            k.row({ flexGrow: 1, height: '20px', justifyContent: 'center', borderRadius: '3px', backgroundColor: '#238636' }, k.text('Buy', 11, { color: '#ffffff', fontWeight: 700 })),
            k.row({ flexGrow: 1, height: '20px', justifyContent: 'center', borderRadius: '3px' }, k.text('Sell', 11, { color: t.muted, fontWeight: 700 })))),
          k.row({ gap: '4px' }, ...['Limit', 'Market', 'Stop'].map((w, i) => k.name('Tab', k.text(w, 11, { color: i === 0 ? t.text : t.muted, fontWeight: 600, paddingInline: '4px', borderBottom: i === 0 ? `1px solid ${t.primary}` : 'none' })))),
          tf('Price', '67,400.00', 'USD'), tf('Size', '0.25', 'BTC'), tf('Total', '16,850.00', 'USD'),
          k.row({ gap: '4px' }, ...['25%', '50%', '75%', '100%'].map((w) => k.name('Chip', pill(k, w, { h: 16, px: 5, r: 2, size: 9, bg: t.soft, fg: t.muted })))),
          k.row({ gap: '4px' }, k.box({ width: '10px', height: '10px', borderRadius: '2px', border: `1px solid ${t.faint}` }), k.text('Post only', 10, { color: t.muted })),
          k.is('button', k.name('Button/S', pill(k, 'Buy BTC', { h: 24, r: 3, size: 11, weight: 700, bg: '#238636', fg: '#ffffff', w: '100%' })))),
        k.col({ flexGrow: 1 },
          k.row({ height: '22px', paddingInline: '8px', gap: '12px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' },
            ...['Symbol', 'Side', 'Qty', 'Price', 'Status'].map((w) => k.text(w, 10, { color: t.faint, textTransform: 'uppercase' }))),
          row('ETH-USD', 'BUY', '#3fb950', '1.200', '3,412.10', 'OPEN', '#d29922'),
          row('SOL-USD', 'SELL', '#f85149', '40.00', '168.44', 'FILLED', '#3fb950'),
          row('BTC-USD', 'BUY', '#3fb950', '0.050', '67,100.00', 'PARTIAL', '#58a6ff'),
          k.row({ padding: '8px', gap: '6px', alignSelf: 'stretch' },
            k.is('search', k.name('Search/XS', fieldBox(k, { w: '160px', h: 20, r: 3, px: 6, size: 10, lead: 'search', ph: 'Filter orders' }))), spacer(k),
            k.is('button', k.name('Button/XS', small('Cancel all', t.soft, t.text, `1px solid ${t.line}`)))))));
  });
}

// 4. Very large: a self-order kiosk with 96 px buttons, a giant field with
// 32 px text, big order-type tiles and a huge "OPEN 24/7" badge.
function kiosk() {
  const k1: Theme = { bg: '#fffbf5', text: '#1c1917', muted: '#57534e', faint: '#a8a29e', line: '#e7e5e4', field: '#ffffff', primary: '#dc2626', onPrimary: '#ffffff', soft: '#f5f5f4', font: 'Nunito, Arial, sans-serif' };
  return frame('Kiosk — huge buttons and field', 1080, 1600, k1, (k) => {
    const t = k.t;
    const tile = (ic: string, w: string, sel = false) => k.is('maybe', k.name('Option', k.col({ width: '440px', height: '300px', justifyContent: 'center', alignItems: 'center', gap: '24px', borderRadius: '40px', flexShrink: 0,
      backgroundColor: sel ? '#fee2e2' : '#ffffff', border: sel ? `6px solid ${t.primary}` : `3px solid ${t.line}` },
      k.icon(ic, 96, sel ? t.primary : t.text, { strokeWidth: 1.5 }), k.text(w, 44, { fontWeight: 800 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '80px 72px', gap: '56px', alignItems: 'center' },
      k.name('Badge', pill(k, 'OPEN 24/7', { bg: '#1c1917', fg: '#ffffff', h: 72, px: 36, size: 32, weight: 900, track: '0.08em' })),
      k.text('Where will you eat today?', 72, { fontWeight: 900, whiteSpace: 'normal', textAlign: 'center', lineHeight: '84px' }),
      k.row({ gap: '56px' }, tile(I.utensils, 'Eat in', true), tile(I.bag, 'Take away')),
      k.col({ gap: '16px', alignSelf: 'stretch' }, k.text('Your name for the order', 32, { fontWeight: 700 }),
        k.is('field', k.name('Input/XL', fieldBox(k, { h: 112, r: 28, px: 36, size: 40, ph: 'Tap to type your name', border: `4px solid ${t.line}` })))),
      k.row({ gap: '20px', alignSelf: 'stretch' }, ...['🍔 Burgers', '🥗 Salads', '🍦 Desserts'].map((w) => k.name('Category', pill(k, w, { h: 72, px: 32, r: 999, size: 30, weight: 700, bg: t.soft, style: { flexGrow: 1 } })))),
      spacer(k),
      k.is('button', k.name('Button/XL', pill(k, 'Start my order', { h: 140, r: 40, w: '100%', size: 56, weight: 900, bg: t.primary, fg: '#ffffff', trail: 'arrowRight', iconSize: 56, gap: 24, shadow: '0 16px 0 #991b1b' }))),
      k.row({ gap: '24px', alignSelf: 'stretch' },
        k.is('button', k.name('Button/XL/Secondary', pill(k, 'English', { h: 96, r: 32, size: 34, weight: 700, border: `4px solid ${t.line}`, bg: '#ffffff', lead: 'globe', iconSize: 36, style: { flexGrow: 1 } }))),
        k.is('button', k.name('Button/XL/Secondary', pill(k, 'Accessibility', { h: 96, r: 32, size: 34, weight: 700, border: `4px solid ${t.line}`, bg: '#ffffff', lead: I.user, iconSize: 36, style: { flexGrow: 1 } })))));
  });
}

// 5. Hindi sign up: Devanagari labels, placeholders and buttons, a "नया" tag,
// a language segmented and a text link.
function hindi() {
  const h: Theme = { ...themes.light, font: 'Noto Sans Devanagari, Mukta, Arial, sans-serif', primary: '#ea580c' };
  return frame('खाता बनाएं — Hindi sign up', 420, 860, h, (k) => {
    const t = k.t;
    const lab = (w: string, f: string) => k.col({ gap: '6px', alignSelf: 'stretch' }, k.text(w, 14, { fontWeight: 600 }), f);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px 28px', gap: '18px' },
      k.row({ alignSelf: 'stretch' }, k.text('किसान मंडी', 20, { fontWeight: 800, color: t.primary }), spacer(k),
        k.name('Segmented', k.row({ padding: '3px', borderRadius: '8px', backgroundColor: t.soft },
          k.row({ height: '26px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#ffffff' }, k.text('हिंदी', 13, { fontWeight: 600 })),
          k.row({ height: '26px', paddingInline: '10px' }, k.text('English', 13, { color: t.muted }))))),
      k.row({ gap: '8px' }, k.text('नया खाता बनाएं', 28, { fontWeight: 700 }), k.name('Tag', pill(k, 'नया', { bg: '#ffedd5', fg: '#c2410c', h: 22, size: 12, weight: 700 }))),
      k.text('अपनी फ़सल सीधे खरीदारों को बेचें।', 15, { color: t.muted }),
      lab('पूरा नाम', k.is('field', k.name('Input', fieldBox(k, { h: 48, r: 10, ph: 'जैसे रमेश कुमार', size: 16 })))),
      lab('मोबाइल नंबर', k.is('field', k.name('Input/Phone', fieldBox(k, { h: 48, r: 10, ph: '98765 43210', size: 16, pre: [k.text('+91', 16, { color: t.muted, paddingRight: '8px', borderRight: `1px solid ${t.line}` })] })))),
      lab('ईमेल (वैकल्पिक)', k.is('email', k.name('Input/Email', fieldBox(k, { h: 48, r: 10, ph: 'aap@udaharan.com', size: 16, lead: 'mail' })))),
      lab('पासवर्ड', k.is('password', k.name('Input/Password', fieldBox(k, { h: 48, r: 10, value: '••••••••', size: 16, extra: [k.is('eye', k.icon('eye', 18, t.muted))] })))),
      k.checkbox('मैं नियम और शर्तें स्वीकार करता/करती हूँ', true),
      k.is('button', k.name('Button/Primary', k.primary('खाता बनाएं', { h: 52, radius: 10, w: '100%', size: 17, weight: 700 }))),
      k.is('button', k.name('Button/Secondary', k.outline('OTP से जारी रखें', { h: 48, radius: 10, w: '100%', size: 15 }))),
      spacer(k),
      k.row({ alignSelf: 'stretch', justifyContent: 'center', gap: '6px' }, k.text('पहले से खाता है?', 14, { color: t.muted }), k.is('maybe', k.text('लॉग इन करें', 14, { color: t.primary, fontWeight: 700 }))));
  });
}

// 6. Japanese shop: a search with a Japanese placeholder, category chips,
// "送料無料" and "新着" tags, a sale badge, two purchase buttons.
function japanese() {
  const j: Theme = { ...themes.light, font: 'Noto Sans JP, Hiragino Sans, Arial, sans-serif', primary: '#bf0000', soft: '#f5f5f5' };
  return frame('ショップ — Japanese product page', 390, 844, j, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ padding: '12px 14px', gap: '10px', alignSelf: 'stretch', backgroundColor: t.primary },
        k.is('search', k.name('検索バー', fieldBox(k, { h: 38, r: 4, lead: 'search', ph: '商品を検索', bg: '#ffffff', border: 'none', size: 14 }))),
        k.is('maybe', iconBtn(k, I.cart, { box: 38, color: '#ffffff', size: 22 }))),
      k.row({ padding: '10px 14px', gap: '8px', alignSelf: 'stretch' }, ...['すべて', 'メンズ', 'レディース', 'キッズ'].map((w, i) => k.name('チップ', pill(k, w, { h: 30, px: 12, size: 13, bg: i === 0 ? '#222222' : '#ffffff', fg: i === 0 ? '#ffffff' : t.text, border: i === 0 ? undefined : `1px solid ${t.line}` })))),
      k.box({ position: 'relative', height: '300px', alignSelf: 'stretch', backgroundColor: '#ececec', flexShrink: 0 },
        k.name('バッジ', pill(k, 'セール 30%OFF', { bg: t.primary, fg: '#ffffff', h: 28, px: 10, r: 2, size: 13, weight: 700, style: { position: 'absolute', left: '14px', top: '14px' } }))),
      k.col({ padding: '16px 14px', gap: '10px', alignSelf: 'stretch' },
        k.row({ gap: '6px' }, k.name('タグ', pill(k, '送料無料', { border: `1px solid ${t.primary}`, fg: t.primary, h: 20, r: 2, size: 11, weight: 700 })), k.name('タグ', pill(k, '新着', { bg: '#222222', fg: '#ffffff', h: 20, r: 2, size: 11, weight: 700 }))),
        k.text('撥水ナイロン ショルダーバッグ', 18, { fontWeight: 700 }),
        k.row({ gap: '8px', alignItems: 'flex-end' }, k.text('¥6,930', 26, { fontWeight: 800, color: t.primary }), k.text('税込', 12, { color: t.muted, paddingBottom: '4px' }), k.text('¥9,900', 14, { color: t.faint, textDecoration: 'line-through', paddingBottom: '4px' })),
        k.row({ gap: '4px' }, ...[1, 2, 3, 4, 5].map(() => k.icon('star', 14, '#f59e0b')), k.text('(128件)', 12, { color: t.muted })),
        k.row({ gap: '8px' }, ...['ブラック', 'ネイビー', 'ベージュ'].map((w, i) => k.name('バリエーション', pill(k, w, { h: 36, px: 12, r: 4, size: 13, border: i === 0 ? '2px solid #222222' : `1px solid ${t.line}` }))))),
      spacer(k),
      k.row({ padding: '12px 14px 30px', gap: '10px', borderTop: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.is('button', k.name('ボタン/カート', pill(k, 'カートに入れる', { h: 50, r: 6, size: 15, weight: 700, bg: '#ffffff', fg: t.primary, border: `2px solid ${t.primary}`, style: { flexGrow: 1 } }))),
        k.is('button', k.name('ボタン/購入', pill(k, '今すぐ購入', { h: 50, r: 6, size: 15, weight: 700, bg: t.primary, fg: '#ffffff', style: { flexGrow: 1 } })))));
  });
}

// 7. Arabic, right to left, laid out by hand the way it is drawn in Paper:
// rows run right to left, words align right, the eye sits on the left of the
// password, the arrow points left, and status tags are in Arabic.
function arabic() {
  const a: Theme = { ...themes.light, font: 'Noto Sans Arabic, Tajawal, Arial, sans-serif', primary: '#0f766e', soft: '#f0fdfa' };
  return frame('تسجيل الدخول — Arabic RTL sign in', 420, 820, a, (k) => {
    const t = k.t;
    const rtl = { flexDirection: 'row-reverse' };
    const right = (w: string, size: number, style: object = {}) => k.text(w, size, { textAlign: 'right', ...style });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px 28px', gap: '18px', alignItems: 'flex-end' },
      k.row({ alignSelf: 'stretch', gap: '8px', ...rtl }, right('بنك الواحة', 20, { fontWeight: 800, color: t.primary }), spacer(k), k.name('شارة', pill(k, 'جديد', { bg: '#ccfbf1', fg: '#0f766e', h: 22, size: 12, weight: 700 }))),
      right('مرحباً بعودتك', 28, { fontWeight: 700 }),
      right('سجّل الدخول لإدارة حساباتك.', 15, { color: t.muted }),
      k.col({ gap: '6px', alignSelf: 'stretch', alignItems: 'flex-end' }, right('البريد الإلكتروني', 14, { fontWeight: 600 }),
        k.is('email', k.name('حقل', fieldBox(k, { h: 48, r: 10, ph: 'name@example.com', lead: 'mail', size: 15, style: rtl })))),
      k.col({ gap: '6px', alignSelf: 'stretch', alignItems: 'flex-end' },
        k.row({ alignSelf: 'stretch', ...rtl }, right('كلمة المرور', 14, { fontWeight: 600 }), spacer(k), k.is('maybe', k.text('نسيت كلمة المرور؟', 13, { color: t.primary }))),
        k.is('password', k.name('حقل', fieldBox(k, { h: 48, r: 10, ph: 'أدخل كلمة المرور', size: 15, lead: 'lock', style: rtl, extra: [k.is('eye', k.icon('eye', 18, t.muted))] })))),
      k.row({ gap: '8px', ...rtl }, k.row({ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: t.primary, justifyContent: 'center', flexShrink: 0 }, k.icon('check', 12, '#ffffff')), right('تذكرني على هذا الجهاز', 14)),
      k.is('button', k.name('زر', pill(k, 'تسجيل الدخول', { h: 52, r: 10, w: '100%', size: 17, weight: 700, bg: t.primary, fg: '#ffffff', lead: 'arrowLeft', iconSize: 18 }))),
      k.is('button', k.name('زر/ثانوي', pill(k, 'الدخول بالبصمة', { h: 48, r: 10, w: '100%', size: 15, bg: t.soft, style: rtl, lead: I.key, iconSize: 16 }))),
      k.col({ padding: '14px', gap: '10px', borderRadius: '12px', border: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-end' },
        right('آخر العمليات', 14, { fontWeight: 700 }),
        ...[['تحويل إلى سارة', '٢٥٠ ر.س', 'مكتمل', '#166534', '#dcfce7'], ['فاتورة الكهرباء', '٣٤٠ ر.س', 'قيد المعالجة', '#92400e', '#fef3c7']].map(([w, amt, st, fg, bg]) =>
          k.row({ gap: '10px', alignSelf: 'stretch', ...rtl }, k.icon(I.wallet, 16, t.muted), right(w, 14), spacer(k), k.name('حالة', pill(k, st, { bg, fg, h: 22, size: 11, weight: 600 })), k.text(amt, 14, { fontWeight: 600 })))),
      spacer(k),
      k.row({ alignSelf: 'stretch', justifyContent: 'center', gap: '6px', ...rtl }, k.text('ليس لديك حساب؟', 14, { color: t.muted }), k.is('maybe', k.text('أنشئ حساباً', 14, { color: t.primary, fontWeight: 700 }))));
  });
}

// 8. Emoji everywhere: an emoji launch button, a gradient "✨ Upgrade" button,
// emoji reaction counts, a "🔥 Hot" tag, emoji avatars and an emoji-only button.
function emoji() {
  const p: Theme = { ...themes.light, bg: '#fdf4ff', soft: '#fae8ff', line: '#f0abfc', primary: '#a21caf', font: 'Inter, Arial, sans-serif' };
  return frame('Launch day — emoji buttons and reactions', 720, 760, p, (k) => {
    const t = k.t;
    const react = (e: string, n: string, mine = false) => k.name('Reaction', pill(k, `${e} ${n}`, { h: 28, px: 10, size: 13, bg: mine ? '#f5d0fe' : '#ffffff', border: mine ? '1px solid #c026d3' : `1px solid ${t.line}` }));
    const emojiAv = (e: string, bg: string) => k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, flexShrink: 0 }, k.text(e, 20));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '20px' },
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.text('🦄 Unicorn Labs', 20, { fontWeight: 800 }), spacer(k),
        k.is('button', k.name('Button/Upgrade', pill(k, '✨ Upgrade', { h: 36, px: 16, r: 999, size: 14, weight: 700, bg: 'linear-gradient(90deg, #f472b6, #a855f7, #6366f1)', fg: '#ffffff' })))),
      k.col({ padding: '24px', gap: '14px', borderRadius: '20px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.row({ gap: '10px' }, emojiAv('🐙', '#e0f2fe'), k.col({ gap: '2px' }, k.text('Octo Deploy 2.0', 17, { fontWeight: 700 }), k.text('Ships today at 9am PT', 13, { color: t.muted })), spacer(k),
          k.name('Tag', pill(k, '🔥 Hot', { bg: '#ffedd5', fg: '#c2410c', h: 24, size: 12, weight: 700 })), k.name('Tag', pill(k, '🏆 #1 today', { bg: '#fef9c3', fg: '#854d0e', h: 24, size: 12, weight: 700 }))),
        para(k, 'One-click deploys for every branch, previews that sleep when nobody looks, and a CLI that fits in a tweet. 🐙💨', 15, { color: t.text }),
        k.row({ gap: '8px', flexWrap: 'wrap' }, react('👍', '128', true), react('🎉', '64'), react('❤️', '41'), react('🚀', '33'),
          k.is('maybe', k.name('Add reaction', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '999px', border: `1px dashed ${t.line}` }, k.text('😀', 14))))),
        k.row({ gap: '10px', alignSelf: 'stretch', paddingTop: '6px' },
          k.is('button', k.name('Button/Primary', pill(k, '🚀 Launch it', { h: 48, px: 22, r: 14, size: 16, weight: 700, bg: t.primary, fg: '#ffffff' }))),
          k.is('button', k.name('Button/Secondary', pill(k, '🔔 Notify me', { h: 48, px: 22, r: 14, size: 16, weight: 600, bg: '#ffffff', border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Button/Emoji', k.row({ width: '48px', height: '48px', justifyContent: 'center', borderRadius: '14px', backgroundColor: t.soft, flexShrink: 0 }, k.text('💬', 20)))))),
      k.text('Who’s hyped 🙌', 15, { fontWeight: 700 }),
      k.row({ gap: '0px' }, ...[['🦊', '#ffedd5'], ['🐼', '#f3f4f6'], ['🐸', '#dcfce7'], ['🐧', '#e0f2fe']].map(([e, bg], i) => k.row({ width: '36px', height: '36px', marginLeft: i ? '-8px' : '0px', justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, border: '2px solid #fdf4ff' }, k.text(e, 18))),
        k.text('+ 2,301 others', 13, { color: t.muted, paddingLeft: '10px' })),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('field', k.name('Input', fieldBox(k, { h: 44, r: 12, ph: 'Say something nice… 💜', border: `1px solid ${t.line}`, bg: '#ffffff', style: { flexGrow: 1 } }))),
        k.is('button', k.name('Button/Send', pill(k, 'Post 💌', { h: 44, px: 16, r: 12, size: 14, weight: 700, bg: '#111827', fg: '#ffffff' })))));
  });
}

// 9. All caps, brutalist: hard offset shadows, thick borders, a field with a
// button glued to it, "SALE" and "SOLD OUT" blocks that must stay as drawn.
function allCaps() {
  const b: Theme = { bg: '#fffef0', text: '#000000', muted: '#333333', faint: '#777777', line: '#000000', field: '#ffffff', primary: '#000000', onPrimary: '#ffffff', soft: '#ffe600', font: 'Archivo Black, Arial Black, Arial, sans-serif' };
  return frame('ALL CAPS — brutalist shop', 1000, 760, b, (k) => {
    const t = k.t;
    const hard = '4px 4px 0 #000000';
    const product = (name: string, price: string, stamp: string, stampBg: string, sold = false) => k.col({ width: '290px', gap: '10px', flexShrink: 0 },
      k.box({ position: 'relative', height: '260px', alignSelf: 'stretch', border: '3px solid #000', backgroundColor: '#e5e5e5' },
        k.name('Stamp', pill(k, stamp, { bg: stampBg, fg: '#000', h: 32, px: 12, r: 0, size: 14, weight: 900, track: '0.06em', border: '3px solid #000', style: { position: 'absolute', left: '-3px', top: '16px' } }))),
      k.text(name, 16, { fontWeight: 900, textTransform: 'uppercase' }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(price, 18, { fontWeight: 900 }), spacer(k),
        sold ? k.name('Badge', pill(k, 'SOLD OUT', { bg: '#000', fg: '#fff', h: 34, px: 12, r: 0, size: 13, weight: 900, track: '0.08em' }))
          : k.is('button', k.name('Button/Add', pill(k, 'ADD +', { bg: '#ffe600', fg: '#000', h: 34, px: 12, r: 0, size: 13, weight: 900, track: '0.08em', border: '3px solid #000', shadow: '3px 3px 0 #000' })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 32px', gap: '22px' },
      k.row({ gap: '24px', alignSelf: 'stretch', paddingBottom: '14px', borderBottom: '3px solid #000' },
        k.text('KIOSK®', 28, { fontWeight: 900 }), ...['SHOP ALL', 'NEW IN', 'ARCHIVE'].map((w) => k.text(w, 14, { fontWeight: 900, letterSpacing: '0.06em' })), spacer(k),
        k.is('button', k.name('Button/Cart', pill(k, 'CART (2)', { bg: '#000', fg: '#fff', h: 40, px: 18, r: 0, size: 14, weight: 900, track: '0.06em', shadow: '4px 4px 0 #ffe600' })))),
      k.row({ gap: '12px' }, k.name('Tag', pill(k, 'SALE', { bg: '#ff3b00', fg: '#fff', h: 40, px: 18, r: 0, size: 18, weight: 900, track: '0.1em', border: '3px solid #000', shadow: hard })),
        k.text('EVERYTHING −40% UNTIL SUNDAY', 24, { fontWeight: 900 })),
      k.row({ gap: '24px' }, product('HEAVY TEE', '€45', 'NEW', '#ffe600'), product('WORK JACKET', '€180', '−40%', '#ff3b00'), product('CANVAS TOTE', '€25', 'LAST ONE', '#ffffff', true)),
      spacer(k),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('GET THE DROP FIRST', 14, { fontWeight: 900, letterSpacing: '0.08em' }),
        k.row({ alignSelf: 'stretch' },
          k.is('email', k.name('Input', fieldBox(k, { h: 56, r: 0, ph: 'YOUR EMAIL', border: '3px solid #000', size: 16, phColor: '#777', style: { flexGrow: 1, textTransform: 'uppercase', letterSpacing: '0.06em' } }))),
          k.is('button', k.name('Button/Submit', pill(k, 'SUBSCRIBE', { bg: '#000', fg: '#ffe600', h: 56, px: 28, r: 0, size: 16, weight: 900, track: '0.1em', style: { marginLeft: '-3px' } }))))));
  });
}

// 10. Built from loose layers: a button that is a gradient border wrapping a
// fill wrapping a row of icon, words and a shortcut; a button drawn as a
// rectangle and a text layer side by side in a group; a field drawn the same
// way; and a banner and a card drawn the same way that must stay as drawn.
function nested() {
  return frame('Loose layers — groups, wrappers and rectangles', 1000, 700, themes.dark, (k) => {
    const t = k.t;
    const abs = (style: object, ...kids: string[]) => k.box({ position: 'absolute', ...style }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '40px', gap: '32px' },
      k.text('Command center', 26, { fontWeight: 700 }),
      k.row({ gap: '24px', alignItems: 'flex-start' },
        // Three wrappers deep, like a design-system button with a gradient border.
        k.is('button', k.name('Button/AI', k.box({ padding: '1.5px', borderRadius: '12px', backgroundImage: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6)', boxShadow: '0 0 24px rgba(167,139,250,0.35)', flexShrink: 0 },
          k.name('Fill', k.box({ borderRadius: '10.5px', backgroundColor: '#0c0d12', padding: '0 14px' },
            k.name('Content', k.row({ height: '44px', gap: '10px' }, k.icon(I.wand, 16, '#c4b5fd'), k.text('Ask AI', 15, { color: t.text, fontWeight: 600 }),
              k.row({ height: '22px', paddingInline: '6px', gap: '2px', borderRadius: '5px', backgroundColor: '#1c1e26' }, k.icon(I.cmd, 11, t.muted), k.text('J', 11, { color: t.muted, fontFamily: MONO, lineHeight: '14px' }))))))))),
        // A group with a rectangle and a text layer placed on top of it.
        k.is('button', k.name('Group', k.box({ position: 'relative', width: '180px', height: '46px', flexShrink: 0 },
          k.name('Rectangle 12', abs({ left: '0px', top: '0px', width: '180px', height: '46px', borderRadius: '10px', backgroundColor: '#1447E6' })),
          k.name('Deploy now', abs({ left: '0px', top: '13px', width: '180px', textAlign: 'center' }, k.text('Deploy now', 15, { color: '#ffffff', fontWeight: 600 })))))),
        // A hard shadow drawn as its own rectangle behind the button.
        k.is('button', k.name('Group 4', k.box({ position: 'relative', width: '150px', height: '50px', flexShrink: 0 },
          k.name('Shadow', abs({ left: '4px', top: '4px', width: '146px', height: '46px', borderRadius: '10px', backgroundColor: '#f472b6' })),
          k.name('Rectangle 13', abs({ left: '0px', top: '0px', width: '146px', height: '46px', borderRadius: '10px', backgroundColor: '#f2f3f5', border: '2px solid #07080b' })),
          k.name('Label', abs({ left: '0px', top: '13px', width: '146px', textAlign: 'center' }, k.text('Roll back', 15, { color: '#07080b', fontWeight: 700 }))))))),
      // A field drawn as a rectangle, an icon and placeholder text in a group.
      k.col({ gap: '8px' }, k.text('Service URL', 13, { color: t.muted }),
        k.is('field', k.name('Group 7', k.box({ position: 'relative', width: '480px', height: '46px', flexShrink: 0 },
          k.name('Rectangle 3', abs({ left: '0px', top: '0px', width: '480px', height: '46px', borderRadius: '10px', backgroundColor: t.field, border: `1px solid ${t.line}` })),
          k.icon('globe', 16, t.faint, { position: 'absolute', left: '14px', top: '15px' }),
          k.name('Placeholder', abs({ left: '40px', top: '13px' }, k.text('https://api.example.com', 14, { color: t.faint }))))))),
      // A banner and a card drawn exactly the same way.
      k.name('Group 9', k.box({ position: 'relative', width: '920px', height: '48px', flexShrink: 0 },
        k.name('Rectangle 5', abs({ left: '0px', top: '0px', width: '920px', height: '48px', borderRadius: '10px', backgroundColor: 'rgba(250,204,21,0.12)', border: '1px solid rgba(250,204,21,0.4)' })),
        k.name('Message', abs({ left: '16px', top: '14px' }, k.text('Scheduled maintenance on Sunday 02:00–04:00 UTC. Deploys will queue.', 14, { color: '#fde68a' }))))),
      k.row({ gap: '20px' },
        ...[['api-gateway', 'Healthy', '#22c55e'], ['billing-worker', 'Degraded', '#f59e0b'], ['search', 'Healthy', '#22c55e']].map(([n, s, c]) =>
          k.name('Group', k.box({ position: 'relative', width: '290px', height: '96px', flexShrink: 0 },
            k.name('Rectangle', abs({ left: '0px', top: '0px', width: '290px', height: '96px', borderRadius: '12px', backgroundColor: '#121417', border: `1px solid ${t.line}` })),
            k.name('Title', abs({ left: '16px', top: '16px' }, k.text(n, 15, { fontWeight: 600, fontFamily: MONO }))),
            k.name('Dot', abs({ left: '16px', top: '60px', width: '8px', height: '8px', borderRadius: '999px', backgroundColor: c })),
            k.name('Status', abs({ left: '30px', top: '54px' }, k.text(s, 13, { color: t.muted }))))))));
  });
}

// 11. Labels inside fields: a Material filled field, an outlined field with
// its label on the border, an inline "Card" prefix label, and a stat tile with
// a label and a value in a bordered box that is not a field.
function labelInside() {
  return frame('Labels inside fields — filled, notched, inline', 560, 800, themes.material, (k) => {
    const t = k.t;
    const filled = (label: string, value: string, ph = false) => k.col({ height: '56px', paddingInline: '16px', justifyContent: 'center', gap: '2px', borderRadius: '4px 4px 0 0', backgroundColor: '#e7e0ec', borderBottom: `2px solid ${t.primary}`, alignSelf: 'stretch', flexShrink: 0 },
      k.text(label, 12, { color: t.primary }), k.text(value, 16, { color: ph ? t.faint : t.text }));
    const notched = (label: string, value: string, size: object = { alignSelf: 'stretch' }) => k.box({ position: 'relative', height: '56px', flexShrink: 0, ...size },
      k.row({ height: '56px', paddingInline: '16px', borderRadius: '4px', border: `1px solid ${t.line}` }, k.text(value, 16)),
      k.box({ position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: t.bg }, k.text(label, 12, { color: t.muted })));
    const stat = (label: string, value: string) => k.name('Stat', k.col({ flexGrow: 1, flexBasis: '0px', height: '64px', paddingInline: '16px', justifyContent: 'center', gap: '2px', borderRadius: '4px', border: `1px solid ${t.line}` },
      k.text(label, 12, { color: t.muted }), k.text(value, 18, { fontWeight: 600 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '22px' },
      k.text('Shipping details', 24, { fontWeight: 500 }),
      k.row({ gap: '12px', alignSelf: 'stretch' }, stat('Items', '3'), stat('Weight', '2.4 kg'), stat('Total', '£126.00')),
      k.is('email', k.name('Text field/Filled', filled('Email', 'ana@northwind.co'))),
      k.is('field', k.name('Text field/Filled', filled('Full name', 'e.g. Ana Martins', true))),
      k.is('field', k.name('Text field/Outlined', notched('Street address', '221B Baker Street'))),
      k.row({ gap: '12px', alignSelf: 'stretch' },
        k.is('field', k.name('Text field/Outlined', notched('City', 'London', { flexGrow: 1, flexBasis: '0px' }))),
        k.is('field', k.name('Text field/Outlined', notched('Postcode', 'NW1 6XE', { flexGrow: 1, flexBasis: '0px' })))),
      k.is('field', k.name('Input/Inline label', k.row({ height: '52px', paddingInline: '14px', gap: '12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
        k.text('Card', 14, { color: t.muted, fontWeight: 600, width: '48px' }), k.box({ width: '1px', height: '24px', backgroundColor: t.line }),
        k.text('4242 4242 4242 4242', 16, { fontFamily: MONO }), spacer(k), k.text('12/28', 14, { color: t.muted, fontFamily: MONO })))),
      k.name('Read-only', k.col({ height: '56px', paddingInline: '16px', justifyContent: 'center', gap: '2px', borderRadius: '4px', backgroundColor: '#f3edf7', alignSelf: 'stretch' },
        k.text('Delivery estimate', 12, { color: t.muted }), k.text('Thursday, 10 December', 16))),
      spacer(k),
      k.row({ gap: '10px', alignSelf: 'stretch', justifyContent: 'flex-end' },
        k.is('button', k.name('Button/Text', pill(k, 'Back', { h: 40, px: 12, size: 14, weight: 600, fg: t.primary }))),
        k.is('button', k.name('Button/Filled', k.primary('Continue to payment', { h: 40, radius: 999 })))));
  });
}

// 12. Disabled and loading: a disabled primary, a disabled locked field, a
// loading button with a spinner, an enabled outline next to them, and a
// "Coming soon" chip drawn in the disabled grey.
function disabled() {
  return frame('Disabled and loading states', 640, 720, themes.light, (k) => {
    const t = k.t;
    const grey = { bg: '#f3f4f6', fg: '#9ca3af' };
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '18px' },
      k.text('Workspace plan', 22, { fontWeight: 700 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Billing email', 13, { fontWeight: 500 }),
        k.is('email', k.name('Input', fieldBox(k, { value: 'billing@northwind.co', lead: 'mail' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Plan', 13, { fontWeight: 500, color: t.faint }),
        k.is('maybe', k.name('Input/Disabled', fieldBox(k, { value: 'Pro (annual)', color: t.faint, bg: '#f9fafb', trail: 'lock', style: { opacity: 0.7 } })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Seats', 13, { fontWeight: 500 }),
        k.is('field', k.name('Input', fieldBox(k, { value: '12', w: '120px' })))),
      k.row({ gap: '8px' }, k.text('Add-ons', 13, { fontWeight: 500 }),
        k.name('Chip/Disabled', pill(k, 'SSO · Coming soon', { h: 28, px: 10, r: 8, size: 13, bg: grey.bg, fg: grey.fg, lead: 'lock', iconSize: 12 })),
        k.name('Chip', pill(k, 'Audit log', { h: 28, px: 10, r: 8, size: 13, border: `1px solid ${t.line}`, lead: 'check', iconSize: 12 }))),
      k.row({ gap: '10px', alignSelf: 'stretch', paddingTop: '8px' },
        k.is('maybe', k.name('Button/Primary/Disabled', pill(k, 'Upgrade to Business', { h: 40, px: 16, r: 8, size: 14, weight: 600, bg: '#93c5fd', fg: '#ffffff', style: { cursor: 'not-allowed' } }))),
        k.is('maybe', k.name('Button/Disabled', pill(k, 'Downgrade', { h: 40, px: 16, r: 8, size: 14, weight: 500, ...grey, border: '1px solid #e5e7eb' })))),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('button', k.name('Button/Secondary', k.outline('Cancel', { h: 40 }))),
        k.is('button', k.name('Button/Primary/Loading', pill(k, 'Saving…', { h: 40, px: 16, r: 8, size: 14, weight: 600, bg: t.primary, fg: '#ffffff', lead: 'spinner', iconSize: 16, style: { opacity: 0.85 } })))),
      k.row({ gap: '10px', padding: '12px', borderRadius: '8px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', alignSelf: 'stretch' },
        k.icon('info', 16, '#b45309'), k.text('Only owners can change the plan.', 13, { color: '#92400e' })));
  });
}
