// Blind set 13: dense pro tools with small 22–28 px controls. A design-tool
// inspector with numeric fields, a spreadsheet toolbar and formula bar, a DAW
// mixer, an analytics filter row, an email compose window (To/Cc/Subject), a
// terminal-style command bar, chat with an attachment row, a settings page
// with inline-editable values, a property grid, a SQL console, a video
// editor timeline and an issue sidebar. Written without reading the
// detector. Only real buttons, fields, eyes and honest maybes are marked;
// everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  inspector(), sheet(), mixer(), analytics(), compose(), terminal(), chatAttach(), inlineSettings(), propertyGrid(), sqlConsole(), timeline(), issueSidebar(),
];

const DARK: Theme = { ...themes.dark, bg: '#1e1e1e', field: '#2a2a2a', line: '#3a3a3a', soft: '#2c2c2c', text: '#e6e6e6', muted: '#a0a0a0', faint: '#6e6e6e', primary: '#0d99ff', font: 'Inter, Arial, sans-serif' };

// 1. Design-tool inspector: X/Y/W/H and rotation fields 24 px high with a
// letter in front, a radius field, a constrain-proportions toggle icon,
// opacity, fill rows with a swatch, hex and percent, eye and minus icons,
// align icon buttons, section headers with "+", and an Export button.
function inspector() {
  return frame('Inspector — numeric fields 24 px, dark', 300, 900, DARK, (k) => {
    const t = k.t;
    const num = (letter: string, v: string, w = '100%') => k.is('field', k.name('Input/Number', fld(k, { h: 24, r: 4, px: 6, gap: 6, size: 11, value: v, bg: t.field, border: 'none', w, pre: [k.text(letter, 11, { color: t.faint })] })));
    const sec = (title: string, ...rows: string[]) => k.col({ padding: '10px 12px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.row({ alignSelf: 'stretch', height: '20px' }, k.text(title, 11, { fontWeight: 600 }), sp(k), k.is('maybe', k.name('Add', ib(k, 'plus', { box: 20, r: 4, size: 12 })))), ...rows);
    const pair = (a: string, b: string) => k.row({ gap: '8px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, flexBasis: '0px' }, a), k.box({ flexGrow: 1, flexBasis: '0px' }, b));
    const paint = (hex: string, pct: string, color: string) => k.row({ gap: '6px', alignSelf: 'stretch' },
      k.is('field', k.name('Input/Color', fld(k, { h: 24, r: 4, px: 4, gap: 6, size: 11, value: hex, bg: t.field, border: 'none', style: { flexGrow: 1, alignSelf: 'auto' }, font: MONO,
        pre: [k.name('Swatch', k.box({ width: '14px', height: '14px', borderRadius: '2px', backgroundColor: color, border: '1px solid rgba(255,255,255,0.15)', flexShrink: 0 }))] }))),
      k.is('field', k.name('Input/Percent', fld(k, { h: 24, r: 4, px: 6, size: 11, value: pct, bg: t.field, border: 'none', w: '52px' }))),
      k.is('maybe', k.name('Visibility', ib(k, I.eyeSmall, { box: 24, r: 4, size: 13 }))), k.is('maybe', k.name('Remove', ib(k, I.minus, { box: 24, r: 4, size: 13 }))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '40px', paddingInline: '12px', gap: '14px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Design', 11, { fontWeight: 600 }), k.text('Prototype', 11, { color: t.muted }), sp(k), k.name('Zoom', k.text('100%', 11, { color: t.muted }))),
      k.row({ padding: '8px 12px', gap: '2px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        ...[I.alignL, I.alignC, I.alignR, I.alignL, I.alignC, I.alignR].map((ic) => k.is('maybe', k.name('Align', ib(k, ic, { box: 24, r: 4, size: 13 })))), sp(k), k.is('maybe', ib(k, 'more', { box: 24, r: 4, size: 13 }))),
      k.col({ padding: '10px 12px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.row({ alignSelf: 'stretch' }, k.text('Frame', 11, { fontWeight: 600 }), sp(k), k.is('maybe', k.name('Preset', bx(k, 'iPhone 16', { h: 20, px: 6, r: 4, size: 11, fg: t.muted, trail: 'chevronDown', isz: 10 })))),
        pair(num('X', '120'), num('Y', '48')),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.box({ flexGrow: 1, flexBasis: '0px' }, num('W', '393')), k.box({ flexGrow: 1, flexBasis: '0px' }, num('H', '852')), k.is('maybe', k.name('Constrain', ib(k, I.link, { box: 24, r: 4, size: 12 })))),
        pair(num('↻', '0°'), num('◜', '24'))),
      sec('Auto layout',
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.name('Direction', k.segmented(['↓', '→', '↵'], 0)), sp(k), num('⇥', '16', '72px')),
        pair(num('▭', '24'), num('▯', '24'))),
      sec('Layer', k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('maybe', k.name('Blend', fld(k, { h: 24, r: 4, px: 6, size: 11, value: 'Pass through', bg: t.field, border: 'none', trail: 'chevronDown', style: { flexGrow: 1, alignSelf: 'auto' } }))),
        k.is('field', k.name('Input/Percent', fld(k, { h: 24, r: 4, px: 6, size: 11, value: '100%', bg: t.field, border: 'none', w: '60px', lead: I.grid }))))),
      sec('Fill', paint('FFFFFF', '100%', '#ffffff'), paint('0D99FF', '12%', '#0d99ff')),
      sec('Stroke', paint('E6E6E6', '100%', '#e6e6e6'), k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('maybe', k.name('Stroke align', fld(k, { h: 24, r: 4, px: 6, size: 11, value: 'Inside', bg: t.field, border: 'none', trail: 'chevronDown', w: '120px' }))), num('≡', '1'))),
      sec('Effects', k.row({ gap: '6px', alignSelf: 'stretch' }, k.box({ width: '14px', height: '14px', borderRadius: '3px', border: `1px solid ${t.muted}` }), k.text('Drop shadow', 11), sp(k), k.is('maybe', ib(k, I.eyeSmall, { box: 24, r: 4, size: 13 })), k.is('maybe', ib(k, I.minus, { box: 24, r: 4, size: 13 })))),
      k.col({ padding: '10px 12px', gap: '8px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch' }, k.text('Export', 11, { fontWeight: 600 }), sp(k), k.is('maybe', ib(k, 'plus', { box: 20, r: 4, size: 12 }))),
        k.row({ gap: '6px', alignSelf: 'stretch' }, k.is('maybe', k.name('Scale', fld(k, { h: 24, r: 4, px: 6, size: 11, value: '2x', bg: t.field, border: 'none', w: '56px', trail: 'chevronDown' }))),
          k.is('maybe', k.name('Format', fld(k, { h: 24, r: 4, px: 6, size: 11, value: 'PNG', bg: t.field, border: 'none', trail: 'chevronDown', style: { flexGrow: 1, alignSelf: 'auto' } })))),
        k.is('button', k.name('Button', bx(k, 'Export iPhone 16 – 1', { h: 28, r: 5, size: 11, w: '100%', border: `1px solid ${t.line}` })))));
  });
}

// 2. Spreadsheet: a menu bar, a dense toolbar (undo, zoom, currency and
// percent text buttons, font and size, B/I/U), a name box "D7", the fx
// formula bar, a grid with a selected cell, sheet tabs, and Share.
function sheet() {
  const T: Theme = { ...themes.light, primary: '#188038', line: '#e1e3e1', font: 'Arial, sans-serif' };
  return frame('Spreadsheet — toolbar, name box and formula bar', 1200, 720, T, (k) => {
    const t = k.t;
    const tb = (ic: string) => k.is('maybe', k.name('Toolbar button', ib(k, ic, { box: 26, r: 4, size: 15, color: '#444746' })));
    const tt = (w: string) => k.is('maybe', k.name('Toolbar button', bx(k, w, { h: 26, px: 6, r: 4, size: 13, fg: '#444746' })));
    const sepr = () => k.box({ width: '1px', height: '18px', backgroundColor: '#c7c7c7', flexShrink: 0, marginInline: '4px' });
    const cols = ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const widths = ['46px', '140px', '120px', '120px', '120px', '120px', '120px', '120px'];
    const data = [['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total', ''], ['EMEA', '41,200', '44,800', '39,100', '52,300', '177,400', ''], ['APAC', '28,900', '31,050', '36,700', '40,120', '136,770', ''], ['AMER', '63,400', '61,250', '70,900', '75,600', '271,150', ''], ['LATAM', '9,800', '12,400', '11,950', '14,300', '48,450', ''], ['Total', '143,300', '149,500', '158,650', '182,320', '633,770', ''], ['', '', '', '177,400', '', '', '']];
    return k.col({ flexGrow: 1, alignSelf: 'stretch', backgroundColor: '#f9fbfd' },
      k.row({ height: '56px', paddingInline: '12px', gap: '10px', alignSelf: 'stretch' },
        k.box({ width: '28px', height: '36px', borderRadius: '4px', backgroundColor: t.primary }),
        k.col({ gap: '2px' }, k.row({ gap: '8px' }, k.text('Regional revenue 2026', 17), k.icon('star', 14, t.muted)),
          k.row({ gap: '12px' }, ...['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'].map((m) => k.text(m, 13, { color: '#444746' })))),
        sp(k),
        k.is('maybe', k.name('History', ib(k, I.history, { box: 32, r: 999, size: 18, color: '#444746' }))),
        k.is('maybe', k.name('Comments', ib(k, 'menu', { box: 32, r: 999, size: 18, color: '#444746' }))),
        k.is('button', k.name('Share', bx(k, 'Share', { h: 36, px: 18, r: 999, bg: '#c2e7ff', fg: '#001d35', lead: 'lock', isz: 15 }))),
        av(k, 'NK', '#fde68a', '#92400e', 32)),
      k.name('Toolbar', k.row({ height: '40px', marginInline: '8px', paddingInline: '8px', gap: '2px', borderRadius: '24px', backgroundColor: '#edf2fa', alignSelf: 'stretch' },
        tb(I.history), tb(I.refresh), tb(I.file), sepr(),
        k.is('maybe', k.name('Zoom', bx(k, '100%', { h: 26, px: 6, r: 4, size: 13, fg: '#444746', trail: 'chevronDown', isz: 12 }))), sepr(),
        tt('$'), tt('%'), tt('.0'), tt('.00'), tt('123'), sepr(),
        k.is('maybe', k.name('Font', bx(k, 'Arial', { h: 26, px: 6, r: 4, size: 13, fg: '#444746', trail: 'chevronDown', isz: 12, w: '96px', style: { justifyContent: 'space-between' } }))), sepr(),
        k.is('maybe', k.name('Font size −', ib(k, I.minus, { box: 24, r: 4, size: 13, color: '#444746' }))),
        k.is('field', k.name('Font size', fld(k, { h: 24, w: '34px', r: 4, px: 6, size: 13, value: '10', border: '1px solid #747775', bg: 'transparent' }))),
        k.is('maybe', k.name('Font size +', ib(k, 'plus', { box: 24, r: 4, size: 13, color: '#444746' }))), sepr(),
        tb(I.bold), tb(I.italic), tb(I.underline), tb(I.alignL), sepr(), tb(I.link), tb(I.sigma), sp(k),
        k.is('maybe', ib(k, 'chevronDown', { box: 26, r: 4, color: '#444746', style: { transform: 'rotate(180deg)' } })))),
      k.name('Formula bar', k.row({ height: '30px', marginTop: '6px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
        k.is('field', k.name('Name box', fld(k, { h: 30, w: '90px', r: 0, px: 8, size: 13, value: 'D7', border: 'none', bg: 'transparent', trail: 'chevronDown', style: { borderRight: `1px solid ${t.line}` } }))),
        k.icon(I.fx, 16, '#80868b', { marginInline: '8px' }),
        k.is('field', k.name('Formula input', fld(k, { h: 30, r: 0, px: 4, size: 13, value: '=SUMIFS(B2:E2,B1:E1,"Q*")', border: 'none', bg: 'transparent', font: MONO, style: { flexGrow: 1, alignSelf: 'auto' } }))))),
      k.name('Grid', k.col({ flexGrow: 1, alignSelf: 'stretch', backgroundColor: '#ffffff', position: 'relative' },
        k.row({ height: '22px', alignSelf: 'stretch', backgroundColor: '#f8f9fa' }, ...cols.map((c, i) => k.row({ width: widths[i], height: '22px', justifyContent: 'center', borderRight: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}`, flexShrink: 0, backgroundColor: c === 'D' ? '#d3e3fd' : 'transparent' }, k.text(c, 11, { color: '#444746' })))),
        ...data.map((r, ri) => k.row({ height: '24px', alignSelf: 'stretch' },
          k.row({ width: widths[0], height: '24px', justifyContent: 'center', borderRight: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}`, backgroundColor: ri === 6 ? '#d3e3fd' : '#f8f9fa', flexShrink: 0 }, k.text(String(ri + 1), 11, { color: '#444746' })),
          ...r.map((v, ci) => {
            const selected = ri === 6 && ci === 3;
            const cell = k.row({ width: widths[ci + 1], height: '24px', paddingInline: '4px', justifyContent: ci === 0 ? 'flex-start' : 'flex-end', borderRight: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}`, flexShrink: 0, ...(selected ? { border: '2px solid #1a73e8' } : {}), ...(ri === 0 || ri === 5 ? { backgroundColor: '#f1f3f4' } : {}) },
              v ? k.text(v, 13, { fontWeight: ri === 0 || ri === 5 ? 700 : 400 }) : '');
            return selected ? k.is('maybe', k.name('Selected cell', cell)) : cell;
          }))))),
      k.name('Sheet tabs', k.row({ height: '38px', paddingInline: '8px', gap: '4px', alignSelf: 'stretch', backgroundColor: '#f9fbfd', borderTop: `1px solid ${t.line}` },
        k.is('maybe', k.name('Add sheet', ib(k, 'plus', { box: 28, r: 999, size: 16, color: '#444746' }))), k.is('maybe', ib(k, 'menu', { box: 28, r: 999, size: 16, color: '#444746' })),
        k.row({ height: '30px', paddingInline: '12px', gap: '6px', borderRadius: '6px 6px 0 0', backgroundColor: '#e1e9f7' }, k.text('Summary', 13, { color: '#0b57d0', fontWeight: 600 }), k.icon('chevronDown', 12, '#0b57d0')),
        k.row({ height: '30px', paddingInline: '12px', gap: '6px' }, k.text('Raw data', 13, { color: '#444746' }), k.icon('chevronDown', 12, '#444746')),
        sp(k), k.name('Sum', bx(k, 'Sum: 177,400', { h: 28, px: 10, r: 6, size: 12, border: '1px solid #c7c7c7', fg: '#444746', trail: 'chevronDown', isz: 12 })))));
  });
}

// 3. DAW mixer: channel strips with insert slots (filled and empty), pan
// knobs, M/S/R 20 px toggles, faders, dB readouts and coloured name tags;
// a transport with play/stop/record/loop, a BPM box, a time display and
// Tap.
function mixer() {
  const T: Theme = { ...DARK, bg: '#17181b', field: '#0f1012', line: '#2c2e33', primary: '#f59e0b' };
  return frame('Mixer — channel strips and transport, dark', 1100, 760, T, (k) => {
    const t = k.t;
    const small = (w: string, on: string | null) => k.is('maybe', k.name(`Toggle/${w}`, bx(k, w, { h: 20, px: 0, w: '22px', r: 3, size: 10, weight: 700, bg: on ?? '#2a2c31', fg: on ? '#111' : t.muted })));
    const strip = (name: string, color: string, inserts: string[], db: string, fader: number, mute = false, solo = false, arm = false) => k.name('Channel strip', k.col({ width: '120px', padding: '8px', gap: '8px', backgroundColor: '#1f2125', borderRight: `1px solid ${t.line}`, flexShrink: 0, alignItems: 'center' },
      ...inserts.map((p) => p ? k.name('Insert slot', k.row({ height: '22px', paddingInline: '6px', borderRadius: '3px', backgroundColor: '#2b3a4a', alignSelf: 'stretch' }, k.text(p, 10, { color: '#cfe3ff' })))
        : k.name('Insert slot/Empty', k.row({ height: '22px', paddingInline: '6px', borderRadius: '3px', border: `1px dashed ${t.line}`, alignSelf: 'stretch' }, k.text('—', 10, { color: t.faint })))),
      k.col({ gap: '2px', alignItems: 'center' }, k.name('Pan knob', k.box({ width: '34px', height: '34px', borderRadius: '999px', border: `3px solid #3a3d44`, borderTopColor: color, transform: 'rotate(-20deg)' })), k.text('L12', 10, { color: t.muted })),
      k.row({ gap: '4px' }, small('M', mute ? '#facc15' : null), small('S', solo ? '#38bdf8' : null), small('R', arm ? '#ef4444' : null)),
      k.row({ gap: '8px', height: '260px', alignItems: 'stretch' },
        k.name('Meter', k.box({ width: '6px', borderRadius: '2px', backgroundImage: `linear-gradient(to top, #22c55e 0 ${fader}%, #2a2c31 ${fader}% 100%)` })),
        k.name('Fader', k.box({ width: '6px', borderRadius: '3px', backgroundColor: '#0b0c0e', position: 'relative' }, k.box({ ...abs(-11, Math.round(260 * (1 - fader / 100)) - 8, 28, 16, { borderRadius: '3px', backgroundColor: '#c9ccd1', boxShadow: '0 1px 3px rgba(0,0,0,.6)' }) })))),
      k.is('maybe', k.name('dB readout', bx(k, db, { h: 20, px: 6, r: 3, size: 10, bg: t.field, fg: '#e5e7eb', font: MONO, w: '56px' }))),
      k.name('Track name', k.row({ height: '24px', justifyContent: 'center', borderRadius: '3px', backgroundColor: color, alignSelf: 'stretch' }, k.text(name, 11, { color: '#111', fontWeight: 700 })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Transport', k.row({ height: '52px', paddingInline: '14px', gap: '6px', alignSelf: 'stretch', backgroundColor: '#24262b', borderBottom: `1px solid ${t.line}` },
        k.is('button', k.name('Rewind', ib(k, I.skipBack, { box: 28, r: 4, bg: '#2f3238', color: t.text, size: 13 }))),
        k.is('button', k.name('Play', ib(k, 'play', { box: 28, r: 4, bg: '#2f3238', color: '#22c55e', size: 13 }))),
        k.is('button', k.name('Stop', ib(k, I.stop, { box: 28, r: 4, bg: '#2f3238', color: t.text, size: 12 }))),
        k.is('button', k.name('Record', ib(k, I.rec, { box: 28, r: 4, bg: '#2f3238', color: '#ef4444', size: 13 }))),
        k.is('maybe', k.name('Loop', ib(k, I.loop, { box: 28, r: 4, color: t.primary, size: 14 }))),
        k.box({ width: '12px' }),
        k.name('Time display', k.row({ height: '32px', paddingInline: '12px', borderRadius: '4px', backgroundColor: '#0b0c0e', gap: '10px' }, k.text('012.03.240', 16, { fontFamily: MONO, color: t.primary }), k.text('0:24.118', 12, { fontFamily: MONO, color: t.muted }))),
        k.box({ width: '8px' }),
        k.text('BPM', 10, { color: t.muted }),
        k.is('field', k.name('BPM input', fld(k, { h: 26, w: '70px', r: 4, px: 6, size: 13, value: '120.00', bg: '#0b0c0e', border: 'none', font: MONO, color: t.primary }))),
        k.is('button', k.name('Tap', bx(k, 'TAP', { h: 26, px: 8, r: 4, size: 10, weight: 700, bg: '#2f3238', fg: t.text }))),
        k.name('Signature', k.text('4 / 4', 13, { fontFamily: MONO, color: t.muted, paddingInline: '8px' })),
        sp(k),
        k.text('CPU 23%', 11, { color: t.muted, fontFamily: MONO }), k.name('Status', bx(k, '48 kHz', { h: 20, px: 6, r: 3, size: 10, bg: '#2a2c31', fg: t.muted })))),
      k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch', overflow: 'clip' },
        strip('Kick', '#f97316', ['EQ Eight', 'Glue Comp', ''], '-4.2', 72),
        strip('Snare', '#facc15', ['EQ Eight', ''], '-6.0', 64, false, true),
        strip('Bass', '#22c55e', ['Saturator', 'EQ Eight', 'Comp'], '-3.1', 78),
        strip('Keys', '#38bdf8', ['Reverb', ''], '-9.5', 52, true),
        strip('Vox Lead', '#a78bfa', ['Tuner', 'De-esser', 'Echo'], '-2.0', 82, false, false, true),
        strip('Vox BG', '#f472b6', [''], '-12.4', 40),
        strip('Return A', '#94a3b8', ['Hall'], '-8.0', 58),
        strip('Master', '#e5e7eb', ['Limiter', ''], '0.0', 88),
        k.col({ flexGrow: 1, padding: '10px', gap: '8px', backgroundColor: '#1b1c20' }, k.text('Browser', 11, { fontWeight: 600 }),
          k.is('search', k.name('Search', fld(k, { h: 24, r: 4, px: 6, size: 11, ph: 'Search devices', lead: 'search', bg: '#0b0c0e', border: 'none' }))),
          ...['Audio Effects', 'MIDI Effects', 'Instruments', 'Samples'].map((w) => k.row({ gap: '6px' }, k.icon('chevronRight', 10, t.faint), k.text(w, 11, { color: t.muted }))))));
  });
}

// 4. Analytics filter row: a date-range button, a compare toggle, filter
// pills with remove marks, "+ Add filter", a "Filter events…" search,
// Day/Week/Month, Export, and KPI cards with delta badges.
function analytics() {
  const T: Theme = { ...themes.light, primary: '#6d28d9', bg: '#fbfbfc' };
  return frame('Analytics — filter row with small controls', 1200, 640, T, (k) => {
    const t = k.t;
    const kpi = (label: string, value: string, delta: string, up: boolean) => k.name('KPI card', k.col({ flexGrow: 1, flexBasis: '0px', padding: '14px', gap: '6px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
      k.text(label, 12, { color: t.muted }), k.row({ gap: '8px' }, k.text(value, 24, { fontWeight: 700 }), k.name('Delta', bx(k, delta, { h: 20, px: 6, r: 4, size: 11, bg: up ? '#dcfce7' : '#fee2e2', fg: up ? '#166534' : '#991b1b', weight: 600 })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px 28px', gap: '14px' },
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Events', 20, { fontWeight: 700 }), k.name('Live', bx(k, 'Live', { h: 20, px: 6, r: 999, size: 11, bg: '#dcfce7', fg: '#166534', lead: 'play', isz: 8 })), sp(k),
        k.is('button', k.name('Button/Secondary', bx(k, 'Export', { h: 28, px: 10, r: 6, size: 12, border: `1px solid ${t.line}`, bg: '#ffffff', lead: I.download, isz: 13 }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Save report', { h: 28, px: 10, r: 6, size: 12, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.name('Filter row', k.row({ gap: '6px', alignSelf: 'stretch', flexWrap: 'wrap' },
        k.is('button', k.name('Date range', bx(k, 'Last 30 days', { h: 28, px: 10, r: 6, size: 12, border: `1px solid ${t.line}`, bg: '#ffffff', lead: 'calendar', trail: 'chevronDown', isz: 13 }))),
        k.row({ gap: '6px', paddingInline: '6px' }, k.name('Compare toggle', k.toggle(false)), k.text('Compare', 12, { color: t.muted })),
        k.box({ width: '1px', height: '18px', backgroundColor: t.line }),
        ...['Country is Germany', 'Device is not Tablet', 'Plan in Pro, Team'].map((w) => k.name('Filter pill', bx(k, w, { h: 26, px: 8, r: 6, size: 12, bg: '#f3e8ff', fg: '#5b21b6', trail: 'x', isz: 12 }))),
        k.is('button', k.name('Add filter', bx(k, 'Add filter', { h: 26, px: 8, r: 6, size: 12, fg: t.muted, lead: 'plus', isz: 12, border: `1px dashed ${t.line}` }))),
        sp(k),
        k.is('search', k.name('Search', fld(k, { h: 28, w: '200px', r: 6, px: 8, size: 12, ph: 'Filter events…', lead: 'search', bg: '#ffffff' }))),
        k.name('Granularity', k.segmented(['Day', 'Week', 'Month'], 0)))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, kpi('Unique users', '18,204', '+12.4%', true), kpi('Sessions', '41,882', '+3.1%', true), kpi('Conversion', '3.8%', '−0.4 pt', false), kpi('Avg. session', '4m 12s', '+9s', true)),
      k.name('Chart', k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '14px', gap: '8px', borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.text('signup_completed', 13, { fontFamily: MONO }), k.row({ gap: '6px' }, k.dot('#6d28d9'), k.text('This period', 11, { color: t.muted })), k.row({ gap: '6px' }, k.dot('#c4b5fd'), k.text('Previous', 11, { color: t.muted })), sp(k),
          k.is('maybe', k.name('Chart type', ib(k, I.sliders, { box: 24, r: 4, size: 13 }))), k.is('maybe', ib(k, 'more', { box: 24, r: 4, size: 13 }))),
        k.row({ flexGrow: 1, alignSelf: 'stretch', gap: '6px', alignItems: 'flex-end' }, ...[40, 52, 47, 60, 58, 72, 66, 80, 75, 90, 84, 70, 88, 95].map((h) => k.box({ flexGrow: 1, height: `${h * 2}px`, borderRadius: '3px 3px 0 0', backgroundColor: '#8b5cf6' }))))));
  });
}

// 5. Email compose window: title bar with minimise / expand / close, a To
// row with recipient chips and typing space, Cc / Bcc links, a Subject
// field, a body editor, a 24 px format toolbar, an attachment chip, Send
// with a split arrow, and a trash icon.
function compose() {
  const T: Theme = { ...themes.light, primary: '#0b57d0', font: 'Arial, sans-serif' };
  return frame('Compose — To, Cc, Subject and a small toolbar', 680, 700, T, (k) => {
    const t = k.t;
    const chipP = (w: string) => k.name('Recipient', bx(k, w, { h: 24, px: 4, r: 999, size: 13, bg: '#ffffff', border: `1px solid ${t.line}`, trail: 'x', isz: 12, gap: 4, style: { paddingLeft: '2px' } }));
    const line = (lbl: string, ...kids: string[]) => k.row({ minHeight: '36px', paddingInline: '14px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text(lbl, 14, { color: t.muted }), ...kids);
    const tb = (ic: string) => k.is('maybe', k.name('Format', ib(k, ic, { box: 24, r: 4, size: 14, color: '#444746' })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
      k.name('Title bar', k.row({ height: '40px', paddingInline: '14px', gap: '4px', alignSelf: 'stretch', backgroundColor: '#f2f6fc' }, k.text('New message', 14, { fontWeight: 600 }), sp(k),
        k.is('maybe', ib(k, I.minus, { box: 24, r: 4, size: 14 })), k.is('maybe', ib(k, I.maximize, { box: 24, r: 4, size: 14 })), k.is('maybe', ib(k, 'x', { box: 24, r: 4, size: 14 })))),
      k.is('field', k.name('To', line('To', chipP('Ana Lucía'), chipP('jonas@halden.de'), k.box({ width: '1px', height: '16px', backgroundColor: t.text }), sp(k),
        k.is('maybe', k.text('Cc', 14, { color: t.muted })), k.is('maybe', k.text('Bcc', 14, { color: t.muted }))))),
      k.is('field', k.name('Subject', k.row({ height: '36px', paddingInline: '14px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Subject', 14, { color: t.muted })))),
      k.is('field', k.name('Body', k.col({ flexGrow: 1, padding: '12px 14px', gap: '12px', alignSelf: 'stretch' },
        k.text('Hi both,', 14), k.text('Attached is the Q3 report with the regional split. The EMEA numbers moved after\nthe late invoices landed — see tab 2.', 14), k.text('Talk Thursday,\nNina', 14),
        k.text('--\nNina Kowalski · Finance Ops', 13, { color: t.muted })))),
      k.row({ paddingInline: '14px', paddingBottom: '8px', gap: '8px', alignSelf: 'stretch' },
        k.name('Attachment', k.row({ height: '32px', paddingInline: '8px', gap: '8px', borderRadius: '6px', backgroundColor: '#f1f3f4', width: '280px' },
          k.icon(I.file, 14, '#d93025'), k.text('Q3-report.pdf', 13, { fontWeight: 600 }), k.text('(2.4 MB)', 12, { color: t.muted }), sp(k), k.is('maybe', ib(k, 'x', { box: 20, r: 4, size: 12 }))))),
      k.name('Format bar', k.row({ height: '32px', marginInline: '12px', paddingInline: '4px', gap: '2px', borderRadius: '6px', backgroundColor: '#f2f6fc', alignSelf: 'stretch' },
        tb(I.history), tb(I.refresh), k.is('maybe', k.name('Font', bx(k, 'Sans Serif', { h: 24, px: 6, r: 4, size: 12, fg: '#444746', trail: 'chevronDown', isz: 11 }))), tb(I.bold), tb(I.italic), tb(I.underline), tb(I.alignL), tb('menu'))),
      k.row({ height: '56px', paddingInline: '14px', gap: '4px', alignSelf: 'stretch' },
        k.row({ gap: '1px' },
          k.is('button', k.name('Send', bx(k, 'Send', { h: 36, px: 18, r: 0, bg: t.primary, fg: '#ffffff', weight: 600, style: { borderRadius: '18px 0 0 18px' } }))),
          k.is('maybe', k.name('Send options', ib(k, 'chevronDown', { box: 36, r: 0, bg: t.primary, color: '#ffffff', style: { borderRadius: '0 18px 18px 0', width: '30px' } })))),
        k.box({ width: '8px' }),
        k.is('maybe', ib(k, I.paperclip, { box: 28, r: 4, size: 16, color: '#444746' })), k.is('maybe', ib(k, I.link, { box: 28, r: 4, size: 16, color: '#444746' })), k.is('maybe', ib(k, I.smile, { box: 28, r: 4, size: 16, color: '#444746' })), k.is('maybe', ib(k, I.image, { box: 28, r: 4, size: 16, color: '#444746' })),
        sp(k), k.text('Draft saved', 12, { color: t.faint }), k.is('maybe', ib(k, 'trash', { box: 28, r: 4, size: 16, color: '#444746' }))));
  });
}

// 6. Terminal-style command bar: dark, mono, output lines in grey, a prompt
// row being typed in, Run ↵ and Esc hint keys, a history list with re-run
// links, and a status bar.
function terminal() {
  const T: Theme = { ...themes.dark, bg: '#0b0d10', field: '#111418', line: '#22262c', primary: '#3fb950', font: MONO };
  return frame('Command bar — terminal style, mono', 900, 600, T, (k) => {
    const t = k.t;
    const out = (w: string, c = t.muted) => k.text(w, 13, { fontFamily: MONO, color: c });
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '34px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.dot('#ff5f57'), k.dot('#febc2e'), k.dot('#28c840'), sp(k), k.text('ops-cli — prod-eu-1', 12, { color: t.muted }), sp(k), k.name('Env', bx(k, 'PROD', { h: 18, px: 6, r: 3, size: 10, bg: '#3b1d1d', fg: '#f87171', weight: 700, font: MONO }))),
      k.col({ flexGrow: 1, padding: '14px 16px', gap: '4px', alignSelf: 'stretch' },
        out('$ ops status --env staging', t.text), out('  api        ● healthy   3/3 pods   p95 82ms'), out('  worker     ● healthy   6/6 pods   queue 14'), out('  scheduler  ● degraded  1/2 pods   restarted 2m ago', '#d29922'),
        out(''), out('$ ops logs scheduler --tail 3', t.text), out('  12:04:11 WARN  lease renewal slow (2.1s)'), out('  12:04:13 INFO  acquired lock job:nightly-export'), out('  12:04:15 INFO  ok'),
        sp(k),
        k.name('History', k.col({ gap: '2px', padding: '8px', borderRadius: '6px', backgroundColor: '#111418', alignSelf: 'stretch' },
          k.text('RECENT', 10, { color: t.faint, letterSpacing: '0.08em' }),
          ...['ops deploy api --env staging --tag v2.14.0', 'ops rollback scheduler --to v2.13.3', 'ops scale worker --replicas 8'].map((c, i) => k.row({ height: '26px', paddingInline: '6px', gap: '8px', alignSelf: 'stretch', borderRadius: '4px', backgroundColor: i === 0 ? '#1a1f26' : 'transparent' },
            k.icon(I.history, 12, t.faint), k.text(c, 12, { fontFamily: MONO, color: t.muted }), sp(k), k.text(i === 0 ? '2m' : i === 1 ? '1h' : 'yesterday', 11, { color: t.faint }), k.is('maybe', k.text('re-run', 11, { color: '#58a6ff' }))))))),
      k.name('Command bar', k.row({ height: '48px', paddingInline: '16px', gap: '10px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}`, backgroundColor: '#0f1216' },
        k.is('field', k.name('Command input', k.row({ height: '48px', gap: '8px', flexGrow: 1 }, k.text('❯', 14, { color: t.primary, fontFamily: MONO }), k.text('ops deploy api --env staging --tag v2.15.0', 14, { fontFamily: MONO, color: t.text }), k.box({ width: '8px', height: '16px', backgroundColor: t.text })))),
        k.name('Hint', bx(k, 'Esc', { h: 20, px: 5, r: 3, size: 10, border: `1px solid ${t.line}`, fg: t.faint, font: MONO })), k.text('clear', 11, { color: t.faint }),
        k.is('button', k.name('Run', bx(k, 'Run ↵', { h: 28, px: 10, r: 4, size: 12, bg: '#238636', fg: '#ffffff', weight: 600, font: MONO }))))),
      k.name('Status bar', k.row({ height: '24px', paddingInline: '12px', gap: '14px', alignSelf: 'stretch', backgroundColor: '#1f6feb' },
        k.text('⎇ main', 11, { color: '#ffffff' }), k.text('kube: prod-eu-1', 11, { color: '#ffffff' }), sp(k), k.text('UTF-8', 11, { color: '#dbeafe' }), k.text('Ln 1, Col 44', 11, { color: '#dbeafe' }))));
  });
}

// 7. Chat with an attachment row: messages with a file card and an image,
// an "Uploading 64%" bar, and a composer with three pending attachments
// (thumbnails and a file chip with remove marks), attach, emoji, mic and a
// send button.
function chatAttach() {
  const T: Theme = { ...themes.light, primary: '#0a7cff', font: '-apple-system, Helvetica, Arial, sans-serif' };
  return frame('Chat — attachment row above the composer', 560, 820, T, (k) => {
    const t = k.t;
    const thumb = (bg: string) => k.name('Attachment thumb', k.box({ width: '56px', height: '56px', borderRadius: '8px', ...(bg.includes('gradient') ? { backgroundImage: bg } : { backgroundColor: bg }), position: 'relative', flexShrink: 0 },
      k.box({ ...abs(40, -6) }, k.is('maybe', k.name('Remove', ib(k, 'x', { box: 20, r: 999, bg: '#111827', color: '#ffffff', size: 11 }))))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '14px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        av(k, 'DF', '#dbeafe', '#1e40af', 32), k.col({}, k.text('Dana Fischer', 15, { fontWeight: 600 }), k.text('Active 5m ago', 12, { color: t.muted })), sp(k),
        k.is('maybe', ib(k, I.phone, { box: 32, r: 999, color: t.primary })), k.is('maybe', ib(k, 'info', { box: 32, r: 999, color: t.primary }))),
      k.col({ flexGrow: 1, padding: '14px', gap: '10px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'flex-start', padding: '8px 12px', borderRadius: '16px', backgroundColor: '#f0f0f0', maxWidth: '360px' }, k.text('Can you send the moodboard and the brief?', 14, { whiteSpace: 'normal' })),
        k.name('File card', k.row({ alignSelf: 'flex-end', padding: '10px', gap: '10px', borderRadius: '14px', border: `1px solid ${t.line}`, width: '260px' },
          k.row({ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#fee2e2', justifyContent: 'center' }, k.icon(I.file, 18, '#dc2626')),
          k.col({ flexGrow: 1 }, k.text('brief-v3.pdf', 13, { fontWeight: 600 }), k.text('1.2 MB · PDF', 12, { color: t.muted })),
          k.is('maybe', k.name('Download', ib(k, I.download, { box: 28, r: 999, border: `1px solid ${t.line}`, size: 14 }))))),
        k.name('Image message', k.box({ alignSelf: 'flex-end', width: '220px', height: '140px', borderRadius: '14px', backgroundImage: 'linear-gradient(135deg,#fde68a,#f9a8d4)' })),
        k.name('Upload progress', k.col({ alignSelf: 'flex-end', gap: '4px', width: '220px' }, k.row({ alignSelf: 'stretch' }, k.text('moodboard.fig', 12, { color: t.muted }), sp(k), k.text('Uploading 64%', 12, { color: t.muted })),
          k.box({ height: '4px', alignSelf: 'stretch', borderRadius: '2px', backgroundImage: 'linear-gradient(90deg,#0a7cff 0 64%,#e5e7eb 64% 100%)' }))),
        k.text('Delivered', 11, { color: t.faint, alignSelf: 'flex-end' })),
      k.name('Composer', k.col({ padding: '8px 12px 14px', gap: '8px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.name('Attachment row', k.row({ gap: '10px', paddingTop: '6px', alignSelf: 'stretch' },
          thumb('linear-gradient(135deg,#a7f3d0,#60a5fa)'), thumb('#fcd34d'),
          k.name('File chip', k.row({ height: '56px', paddingInline: '10px', gap: '8px', borderRadius: '8px', backgroundColor: '#f3f4f6', flexShrink: 0 },
            k.icon(I.file, 18, t.muted), k.col({}, k.text('notes.txt', 12, { fontWeight: 600 }), k.text('3 KB', 11, { color: t.muted })), k.is('maybe', ib(k, 'x', { box: 20, r: 999, size: 11 })))))),
        k.row({ gap: '6px', alignSelf: 'stretch' },
          k.is('maybe', k.name('Attach', ib(k, 'plus', { box: 32, r: 999, bg: '#f0f0f0', color: t.primary, size: 18 }))),
          k.is('field', k.name('Message input', fld(k, { h: 36, r: 18, px: 14, ph: 'Message Dana…', bg: '#f0f0f0', border: 'none', style: { flexGrow: 1, alignSelf: 'auto' }, post: [k.is('maybe', ib(k, I.smile, { box: 24, r: 999, size: 16 }))] }))),
          k.is('maybe', k.name('Mic', ib(k, I.mic, { box: 32, r: 999, color: t.muted }))),
          k.is('button', k.name('Send', ib(k, 'send', { box: 32, r: 999, bg: t.primary, color: '#ffffff', size: 15 })))))));
  });
}

// 8. Settings with inline-editable values: rows of label, value as text and
// an Edit / Change link; one row open for editing with a field, Save and
// Cancel; a select; toggles; Sign out everywhere; Delete account.
function inlineSettings() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Account — values with Edit links, one row open', 820, 780, T, (k) => {
    const t = k.t;
    const r = (label: string, value: string, action: string, sub = '') => k.name('Setting row', k.row({ minHeight: '56px', paddingBlock: '10px', gap: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.text(label, 14, { width: '180px', color: t.muted }), k.col({ flexGrow: 1, gap: '2px' }, k.text(value, 14), sub ? k.text(sub, 12, { color: t.faint }) : ''),
      k.is('maybe', k.name('Link', k.text(action, 14, { color: '#2563eb', fontWeight: 500 })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '4px' },
      k.text('Account', 24, { fontWeight: 700, paddingBottom: '12px' }),
      r('Display name', 'Pratik Shah', 'Edit'),
      k.name('Setting row/Editing', k.col({ paddingBlock: '12px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}`, backgroundColor: '#f8fafc', paddingInline: '12px', marginInline: '-12px' },
        k.row({ gap: '16px', alignSelf: 'stretch' }, k.text('Username', 14, { width: '180px', color: t.muted }),
          k.is('field', k.name('Input', fld(k, { h: 34, value: 'pratik', pre: [k.text('@', 14, { color: t.muted })], border: `1px solid ${t.primary}`, shadow: '0 0 0 3px rgba(15,23,42,0.08)', style: { flexGrow: 1, alignSelf: 'auto' } })))),
        k.row({ gap: '8px', alignSelf: 'stretch', paddingLeft: '196px' }, k.text('Your profile will be at northwind.app/@pratik', 12, { color: t.muted }), sp(k),
          k.is('button', k.name('Button/Secondary', bx(k, 'Cancel', { h: 28, px: 10, size: 13, border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Button/Primary', bx(k, 'Save', { h: 28, px: 12, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 })))))),
      r('Email', 'pratik@northwind.app', 'Change', 'Verified · used for sign-in and receipts'),
      r('Password', '••••••••••••', 'Change', 'Last changed 4 months ago'),
      k.row({ minHeight: '56px', gap: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Time zone', 14, { width: '180px', color: t.muted }),
        k.is('maybe', k.name('Select', fld(k, { h: 32, w: '280px', size: 13, value: '(GMT+05:30) Kolkata', trail: 'chevronsUpDown' })))),
      k.row({ minHeight: '56px', gap: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Weekly digest', 14, { width: '180px', color: t.muted }), k.col({ flexGrow: 1 }, k.text('Email me a summary every Monday', 14)), k.name('Switch', k.toggle(true))),
      k.row({ minHeight: '56px', gap: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Sessions', 14, { width: '180px', color: t.muted }), k.col({ flexGrow: 1 }, k.text('3 active devices', 14), k.text('MacBook Pro · Chrome · this device', 12, { color: t.faint })),
        k.is('button', k.name('Button/Secondary', bx(k, 'Sign out everywhere', { h: 30, px: 10, size: 13, border: `1px solid ${t.line}` })))),
      k.row({ paddingTop: '20px', gap: '12px', alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Delete account', 14, { fontWeight: 600, color: '#b91c1c' }), k.text('This permanently removes your data.', 12, { color: t.muted })),
        k.is('button', k.name('Button/Danger', bx(k, 'Delete account', { h: 30, px: 10, size: 13, border: '1px solid #fecaca', fg: '#b91c1c', bg: '#fef2f2' })))));
  });
}

// 9. Property grid: a search box, categorised / alphabetical toggles,
// collapsible categories, key / value rows with a swatch, a "…" button, a
// True ▾ select, one value open for editing, and a grey description pane.
function propertyGrid() {
  const T: Theme = { ...themes.light, line: '#e0e0e0', primary: '#005fb8', font: 'Segoe UI, Arial, sans-serif' };
  return frame('Property grid — key/value rows with one cell editing', 360, 760, T, (k) => {
    const t = k.t;
    const cat = (name: string) => k.row({ height: '22px', paddingInline: '4px', gap: '4px', alignSelf: 'stretch', backgroundColor: '#f0f0f0' }, k.icon('chevronDown', 12, t.muted), k.text(name, 12, { fontWeight: 700 }));
    const prop = (key: string, value: string, extra: { sel?: boolean, swatch?: string, dots?: boolean, drop?: boolean, edit?: boolean, bold?: boolean } = {}) => k.name('Property row', k.row({ height: '22px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}`, backgroundColor: extra.sel ? '#cce4f7' : '#ffffff' },
      k.row({ width: '150px', height: '22px', paddingLeft: '20px', borderRight: `1px solid ${t.line}`, flexShrink: 0 }, k.text(key, 12)),
      extra.edit
        ? k.is('field', k.name('Value editor', fld(k, { h: 22, r: 0, px: 4, size: 12, value, border: '1px solid #005fb8', style: { flexGrow: 1, alignSelf: 'auto' } })))
        : k.is('maybe', k.name('Value cell', k.row({ flexGrow: 1, height: '22px', paddingInline: '4px', gap: '4px' },
          extra.swatch ? k.box({ width: '18px', height: '12px', backgroundColor: extra.swatch, border: '1px solid #999', flexShrink: 0 }) : '', k.text(value, 12, { fontWeight: extra.bold ? 700 : 400 }), sp(k),
          extra.dots ? k.is('maybe', k.name('Ellipsis button', bx(k, '…', { h: 18, px: 0, w: '20px', r: 2, size: 11, border: '1px solid #adadad', bg: '#f0f0f0' }))) : '',
          extra.drop ? k.icon('chevronDown', 12, t.muted) : '')))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', border: `1px solid ${t.line}` },
      k.row({ height: '28px', paddingInline: '6px', gap: '6px', alignSelf: 'stretch', backgroundColor: '#f5f5f5' }, k.text('Properties', 12, { fontWeight: 600 }), sp(k), k.is('maybe', ib(k, 'x', { box: 20, r: 2, size: 12 }))),
      k.row({ height: '26px', paddingInline: '6px', gap: '6px', alignSelf: 'stretch' }, k.text('submitButton', 12, { fontWeight: 700 }), k.text('System.Windows.Forms.Button', 12, { color: t.muted })),
      k.row({ height: '30px', paddingInline: '4px', gap: '2px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Categorized', ib(k, I.layers, { box: 22, r: 2, size: 13, bg: '#cce4f7' }))), k.is('maybe', k.name('Alphabetical', ib(k, I.alignL, { box: 22, r: 2, size: 13 }))),
        k.is('maybe', k.name('Events', ib(k, I.wand, { box: 22, r: 2, size: 13 }))), sp(k),
        k.is('search', k.name('Search', fld(k, { h: 22, w: '170px', r: 2, px: 4, size: 12, ph: 'Search properties', trail: 'search' })))),
      cat('Appearance'),
      prop('BackColor', 'Control', { swatch: '#f0f0f0', drop: true }),
      prop('Font', 'Segoe UI, 9pt', { dots: true }),
      prop('ForeColor', 'ControlText', { swatch: '#000000', drop: true }),
      prop('Text', 'Submit order', { edit: true, sel: true }),
      prop('TextAlign', 'MiddleCenter', { drop: true }),
      cat('Behavior'),
      prop('Enabled', 'True', { drop: true }),
      prop('TabIndex', '4'),
      prop('UseWaitCursor', 'False', { drop: true }),
      cat('Layout'),
      prop('Anchor', 'Bottom, Right', { drop: true, bold: true }),
      prop('Location', '612, 418'),
      prop('Size', '120, 32', { bold: true }),
      sp(k),
      k.name('Description', k.col({ height: '72px', padding: '6px 8px', gap: '2px', alignSelf: 'stretch', backgroundColor: '#f5f5f5', borderTop: `1px solid ${t.line}` },
        k.text('Text', 12, { fontWeight: 700 }), k.text('The text associated with the control.', 12, { color: t.muted }))));
  });
}

// 10. SQL console: a connection select, Run / Format buttons, a "Limit"
// number box, an editor with line numbers, a results table, and row count.
function sqlConsole() {
  const T: Theme = { ...themes.dark, bg: '#111317', field: '#16191e', line: '#262a31', primary: '#2f81f7' };
  return frame('SQL console — editor, run bar and results', 1100, 700, T, (k) => {
    const t = k.t;
    const code = [['1', 'SELECT', ' c.name, count(o.id) AS orders, sum(o.total) AS revenue'], ['2', 'FROM', ' customers c'], ['3', 'JOIN', ' orders o ON o.customer_id = c.id'], ['4', 'WHERE', " o.created_at > now() - interval '30 days'"], ['5', 'GROUP BY', ' 1'], ['6', 'ORDER BY', ' revenue DESC;']];
    const rows = [['Halden Logistics', '42', '18,204.00'], ['Kühne & Söhne', '37', '15,980.50'], ['Lantern Freight', '29', '11,402.10'], ['Atelier Nord', '18', '6,233.00']];
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Run bar', k.row({ height: '44px', paddingInline: '12px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Connection', fld(k, { h: 28, w: '220px', r: 6, px: 8, size: 12, value: 'analytics-replica (pg 16)', lead: I.database, trail: 'chevronDown' }))),
        k.is('button', k.name('Run', bx(k, 'Run', { h: 28, px: 10, r: 6, size: 12, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'play', isz: 10 }))),
        k.is('button', k.name('Format', bx(k, 'Format', { h: 28, px: 10, r: 6, size: 12, border: `1px solid ${t.line}` }))),
        k.is('maybe', k.name('Explain', bx(k, 'Explain', { h: 28, px: 10, r: 6, size: 12, fg: t.muted }))),
        sp(k), k.text('Limit', 12, { color: t.muted }),
        k.is('field', k.name('Limit input', fld(k, { h: 26, w: '64px', r: 6, px: 8, size: 12, value: '100', font: MONO }))),
        k.name('Shortcut', bx(k, '⌘↵', { h: 20, px: 5, r: 3, size: 10, border: `1px solid ${t.line}`, fg: t.faint })))),
      k.is('maybe', k.name('Editor', k.col({ height: '200px', paddingBlock: '10px', alignSelf: 'stretch', backgroundColor: t.field, borderBottom: `1px solid ${t.line}` },
        ...code.map(([n, kw, rest]) => k.row({ height: '22px', gap: '12px', alignSelf: 'stretch' }, k.text(n, 12, { fontFamily: MONO, color: t.faint, width: '36px', textAlign: 'right' }),
          k.row({}, k.text(kw, 13, { fontFamily: MONO, color: '#ff7b72' }), k.text(rest, 13, { fontFamily: MONO, color: t.text })))) ))),
      k.row({ height: '36px', paddingInline: '12px', gap: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Results', 12, { fontWeight: 600 }), k.text('Messages', 12, { color: t.muted }), k.text('Plan', 12, { color: t.muted }), sp(k),
        k.text('4 rows · 18 ms', 12, { color: t.faint }),
        k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 24, r: 4, size: 13 }))), k.is('maybe', k.name('Download CSV', ib(k, I.download, { box: 24, r: 4, size: 13 })))),
      k.name('Results table', k.col({ alignSelf: 'stretch' },
        k.row({ height: '28px', paddingInline: '12px', alignSelf: 'stretch', backgroundColor: '#161a20', borderBottom: `1px solid ${t.line}` }, ...['name', 'orders', 'revenue'].map((h) => k.row({ width: '240px', gap: '4px' }, k.text(h, 12, { fontFamily: MONO, color: t.muted }), k.text('text', 10, { color: t.faint })))),
        ...rows.map((r) => k.row({ height: '28px', paddingInline: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, ...r.map((v) => k.row({ width: '240px' }, k.text(v, 12, { fontFamily: MONO })))))) ));
  });
}

// 11. Video editor: a tool row of 28 px icon toggles, a timecode box, play
// controls, a zoom slider, clips on tracks with labels and a playhead, and
// Export.
function timeline() {
  const T: Theme = { ...DARK, bg: '#141414', primary: '#7c5cff' };
  return frame('Timeline — tools, timecode and labelled clips', 1200, 520, T, (k) => {
    const t = k.t;
    const clip = (left: number, width: number, label: string, color: string) => k.name('Clip', k.row({ ...abs(left, 4, width, 40), paddingInline: '6px', gap: '6px', borderRadius: '4px', backgroundColor: color, border: '1px solid rgba(255,255,255,0.18)' },
      k.text(label, 11, { color: '#ffffff', fontWeight: 600 })));
    const track = (name: string, kids: string[]) => k.row({ height: '48px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      k.row({ width: '140px', height: '48px', paddingInline: '8px', gap: '4px', borderRight: `1px solid ${t.line}`, flexShrink: 0 }, k.text(name, 11, { color: t.muted }), sp(k),
        k.is('maybe', ib(k, I.eyeSmall, { box: 22, r: 3, size: 12 })), k.is('maybe', ib(k, 'lock', { box: 22, r: 3, size: 12 }))),
      k.box({ position: 'relative', flexGrow: 1, height: '48px' }, ...kids));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Toolbar', k.row({ height: '44px', paddingInline: '10px', gap: '4px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Tool/Select', ib(k, 'arrowRight', { box: 28, r: 4, bg: '#33333a', color: t.text, size: 14, style: { transform: 'rotate(-45deg)' } }))),
        k.is('maybe', k.name('Tool/Blade', ib(k, I.wand, { box: 28, r: 4, size: 14 }))),
        k.is('maybe', k.name('Tool/Hand', ib(k, I.maximize, { box: 28, r: 4, size: 14 }))),
        k.box({ width: '1px', height: '20px', backgroundColor: t.line, marginInline: '6px' }),
        k.is('maybe', ib(k, I.history, { box: 28, r: 4, size: 14 })), k.is('maybe', ib(k, I.refresh, { box: 28, r: 4, size: 14 })),
        sp(k),
        k.is('button', k.name('Previous frame', ib(k, I.skipBack, { box: 28, r: 4, size: 13, color: t.text }))),
        k.is('button', k.name('Play', ib(k, 'play', { box: 32, r: 999, bg: '#ffffff', color: '#111111', size: 13 }))),
        k.is('maybe', k.name('Timecode', fld(k, { h: 26, w: '120px', r: 4, px: 8, size: 13, value: '00:01:23:12', font: MONO, bg: '#0c0c0e', border: 'none' }))),
        k.text('/ 00:04:10:00', 12, { color: t.faint, fontFamily: MONO }),
        sp(k),
        k.icon(I.minus, 12, t.muted), k.name('Zoom slider', k.box({ width: '100px', height: '4px', borderRadius: '2px', backgroundColor: '#3a3a3a', position: 'relative' }, k.box({ ...abs(40, -4, 12, 12, { borderRadius: '999px', backgroundColor: '#e6e6e6' }) }))), k.icon('plus', 12, t.muted),
        k.box({ width: '12px' }),
        k.is('button', k.name('Export', bx(k, 'Export', { h: 28, px: 12, r: 6, size: 12, bg: t.primary, fg: '#ffffff', weight: 600, lead: 'upload', isz: 13 }))))),
      k.row({ height: '24px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.box({ width: '140px', flexShrink: 0, borderRight: `1px solid ${t.line}`, height: '24px' }),
        ...['00:00', '00:30', '01:00', '01:30', '02:00', '02:30', '03:00', '03:30'].map((m) => k.row({ flexGrow: 1, flexBasis: '0px', paddingLeft: '4px', borderLeft: `1px solid ${t.line}`, height: '24px' }, k.text(m, 10, { color: t.faint, fontFamily: MONO })))),
      k.box({ position: 'relative', alignSelf: 'stretch', flexGrow: 1 },
        k.col({ ...abs(0, 0, 1200) },
          track('V2 · Titles', [clip(120, 180, 'Lower third — Mara Ortiz', '#9333ea'), clip(640, 120, 'Title card', '#9333ea')]),
          track('V1 · Video', [clip(0, 300, 'A-cam_0142.mov', '#2563eb'), clip(304, 220, 'B-cam_0087.mov', '#2563eb'), clip(528, 380, 'Drone_0021.mp4', '#0ea5e9')]),
          track('A1 · Dialogue', [clip(0, 520, 'Interview_mix.wav', '#16a34a')]),
          track('A2 · Music', [clip(80, 820, 'Score — Nightdrive (−18 dB)', '#ca8a04')])),
        k.name('Playhead', k.box({ ...abs(140 + 252, 0, 2, 220, { backgroundColor: '#ef4444' }) }))));
  });
}

// 12. Issue sidebar: a status dropdown pill, assignee with avatar, label
// pills with "+ Add label", a priority, an estimate number box, "Set date",
// watchers, and a comment field with Comment.
function issueSidebar() {
  const T: Theme = { ...themes.light, primary: '#5e6ad2', font: 'Inter, Arial, sans-serif' };
  return frame('Issue — property sidebar and comment box', 1000, 720, T, (k) => {
    const t = k.t;
    const prop = (label: string, value: string) => k.row({ minHeight: '32px', gap: '8px', alignSelf: 'stretch' }, k.text(label, 12, { color: t.muted, width: '84px' }), value);
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ flexGrow: 1, padding: '28px 36px', gap: '14px' },
        k.row({ gap: '8px' }, k.text('ENG-2318', 12, { color: t.muted, fontFamily: MONO }), k.icon('chevronRight', 12, t.faint), k.text('Mobile', 12, { color: t.muted })),
        k.text('Date picker jumps a month when the timezone is ahead of UTC', 22, { fontWeight: 700, whiteSpace: 'normal' }),
        para(k, 'Repro: set device to Asia/Tokyo, open Book a session, tap the 31st. The sheet closes and shows the 1st of next month instead.'),
        k.name('Sub-issues', k.col({ gap: '6px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.row({ gap: '8px' }, k.text('Sub-issues', 12, { fontWeight: 600 }), k.text('1/3', 12, { color: t.faint })),
          ...[['ENG-2319', 'Store selected date as a local date', true], ['ENG-2320', 'Add tz test to CI matrix', false]].map(([id, w, done]) => k.row({ gap: '8px', height: '26px' }, k.icon(done ? 'check' : I.clock, 12, done ? '#16a34a' : t.faint), k.text(id as string, 12, { color: t.muted, fontFamily: MONO }), k.text(w as string, 13))))),
        k.col({ gap: '10px', alignSelf: 'stretch', paddingTop: '10px' }, k.text('Activity', 14, { fontWeight: 600 }),
          k.row({ gap: '8px' }, av(k, 'YS', '#bbf7d0', '#166534', 20), k.text('Yuki Sato changed status to In progress', 12, { color: t.muted }), k.text('· 2h ago', 12, { color: t.faint })),
          k.row({ gap: '8px' }, av(k, 'TO', '#bfdbfe', '#1e40af', 20), k.text('Tomás Ortega added label Regression', 12, { color: t.muted }), k.text('· 1h ago', 12, { color: t.faint }))),
        sp(k),
        k.name('Comment box', k.col({ gap: '0px', borderRadius: '10px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.is('field', k.name('Comment input', k.row({ height: '64px', paddingInline: '12px', alignItems: 'flex-start', paddingTop: '10px', alignSelf: 'stretch' }, k.text('Leave a comment…', 14, { color: t.faint })))),
          k.row({ height: '40px', paddingInline: '8px', gap: '4px', alignSelf: 'stretch' }, k.is('maybe', ib(k, I.paperclip, { box: 26, r: 6, size: 14 })), sp(k),
            k.is('button', k.name('Button/Primary', bx(k, 'Comment', { h: 28, px: 10, r: 6, size: 12, bg: t.primary, fg: '#ffffff', weight: 600 }))))))),
      k.name('Sidebar', k.col({ width: '300px', padding: '20px 16px', gap: '4px', borderLeft: `1px solid ${t.line}`, backgroundColor: '#fbfbfc', flexShrink: 0 },
        k.row({ gap: '4px', alignSelf: 'stretch', paddingBottom: '8px' }, sp(k), k.is('maybe', ib(k, I.link, { box: 26, r: 6, size: 14 })), k.is('maybe', ib(k, 'more', { box: 26, r: 6, size: 14 }))),
        prop('Status', k.is('maybe', k.name('Status dropdown', bx(k, 'In progress', { h: 26, px: 8, r: 6, size: 12, bg: '#fef3c7', fg: '#92400e', lead: I.clock, trail: 'chevronDown', isz: 12 })))),
        prop('Priority', k.is('maybe', k.name('Priority', bx(k, 'High', { h: 26, px: 8, r: 6, size: 12, fg: t.text, lead: I.sliders, isz: 12 })))),
        prop('Assignee', k.row({ gap: '6px' }, av(k, 'YS', '#bbf7d0', '#166534', 20), k.text('Yuki Sato', 12))),
        prop('Labels', k.row({ gap: '4px', flexWrap: 'wrap', width: '180px' },
          k.name('Label', bx(k, 'Bug', { h: 22, px: 6, r: 999, size: 11, border: `1px solid ${t.line}`, lead: 'dot' === 'dot' ? I.rec : '', ic: '#ef4444', isz: 8 })),
          k.name('Label', bx(k, 'Regression', { h: 22, px: 6, r: 999, size: 11, border: `1px solid ${t.line}`, lead: I.rec, ic: '#f59e0b', isz: 8 })),
          k.is('maybe', k.name('Add label', bx(k, '', { h: 22, px: 4, r: 999, size: 11, border: `1px dashed ${t.line}`, lead: 'plus', ic: t.muted, isz: 12 }))))),
        prop('Estimate', k.row({ gap: '6px' }, k.is('field', k.name('Input/Number', fld(k, { h: 26, w: '48px', r: 6, px: 8, size: 12, value: '3' }))), k.text('points', 12, { color: t.muted }))),
        prop('Due date', k.is('maybe', k.name('Date', bx(k, 'Set date', { h: 26, px: 8, r: 6, size: 12, fg: t.muted, lead: 'calendar', isz: 12 })))),
        prop('Cycle', k.row({ gap: '6px' }, k.icon(I.refresh, 12, t.muted), k.text('Cycle 48 · Dec 1–14', 12))),
        prop('Watchers', k.row({ gap: '2px' }, av(k, 'YS', '#bbf7d0', '#166534', 22), av(k, 'TO', '#bfdbfe', '#1e40af', 22), av(k, 'MA', '#fbcfe8', '#9d174d', 22))),
        hr(k),
        k.text('Created 3 days ago by Maya Abebe', 11, { color: t.faint, paddingTop: '8px' }),
        k.text('Updated 12 minutes ago', 11, { color: t.faint }))));
  });
}
