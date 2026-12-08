// Made-up frames, written the way Paper exports them, for testing which layers
// the mirror takes for text fields and buttons (frame-detect.mjs). Every layer
// that is a field, a password field, a button or a password's eye is marked with
// what it is (is), and a few have Paper names (name), as get_tree_summary gives
// them. Everything not marked must stay as drawn.
import { renderFrame } from '../bridge/render.mjs';

export type Want = 'button' | 'field' | 'password' | 'email' | 'search' | 'eye' | 'maybe';
export type Frame = { title: string, width: number, height: number, html: string, want: Record<string, Want>, names: Record<string, string>, texts: Record<string, string> };

export const themes = {
  light: { bg: '#ffffff', text: '#111827', muted: '#6b7280', faint: '#9ca3af', line: '#e5e7eb', field: '#ffffff', primary: '#2563eb', onPrimary: '#ffffff', soft: '#f3f4f6', font: 'Inter, Arial, sans-serif' },
  dark: { bg: '#07080B', text: '#F2F3F5', muted: '#A5A9B1', faint: '#6B7079', line: '#26292E', field: '#121417', primary: '#1447E6', onPrimary: '#FFFFFF', soft: '#1C1E21', font: 'Inter, Arial, sans-serif' },
  warm: { bg: '#faf7f2', text: '#1c1917', muted: '#78716c', faint: '#a8a29e', line: '#e7e5e4', field: '#ffffff', primary: '#c2410c', onPrimary: '#ffffff', soft: '#f0ebe3', font: 'Georgia, serif' },
  material: { bg: '#fef7ff', text: '#1d1b20', muted: '#49454f', faint: '#79747e', line: '#79747e', field: '#fef7ff', primary: '#6750a4', onPrimary: '#ffffff', soft: '#e8def8', font: 'Roboto, Arial, sans-serif' },
  ios: { bg: '#f2f2f7', text: '#000000', muted: '#8e8e93', faint: '#c7c7cc', line: '#c6c6c8', field: '#ffffff', primary: '#007aff', onPrimary: '#ffffff', soft: '#e5e5ea', font: '-apple-system, Helvetica, Arial, sans-serif' },
};
export type Theme = typeof themes.light;

// Icons as Paper exports them: 24 × 24 drawings, stroked.
export const ICONS: Record<string, string> = {
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />',
  eyeOff: '<path d="M9.9 4.2A10 10 0 0 1 12 4c7 0 10 8 10 8a13 13 0 0 1-1.7 2.7" /><path d="M6.6 6.6A13.5 13.5 0 0 0 2 12s3 8 10 8a9.7 9.7 0 0 0 5.4-1.6" /><path d="m2 2 20 20" />',
  search: '<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />',
  chevronDown: '<path d="m6 9 6 6 6-6" />',
  chevronRight: '<path d="m9 18 6-6-6-6" />',
  chevronsUpDown: '<path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" />',
  x: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
  plus: '<path d="M5 12h14" /><path d="M12 5v14" />',
  arrowRight: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
  arrowLeft: '<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" />',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  info: '<circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" />',
  user: '<circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />',
  settings: '<circle cx="12" cy="12" r="3" /><path d="M12 1v4" /><path d="M12 19v4" /><path d="M1 12h4" /><path d="M19 12h4" />',
  trash: '<path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />',
  send: '<path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />',
  star: '<path d="M12 2 15 9l7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9z" />',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" />',
  more: '<circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />',
  menu: '<path d="M4 12h16" /><path d="M4 6h16" /><path d="M4 18h16" />',
  spinner: '<circle cx="12" cy="12" r="9" strokeOpacity="0.25" /><path d="M21 12a9 9 0 0 0-9-9" />',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />',
  play: '<path d="M6 3 20 12 6 21Z" />',
  globe: '<circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15 15 0 0 1 0 20" /><path d="M12 2a15 15 0 0 0 0 20" />',
};

export function frame(title: string, width: number, height: number, theme: Theme, build: (k: ReturnType<typeof makeKit>) => string): Frame {
  const k = makeKit(theme);
  const html = renderFrame(k.col({ width: `${width}px`, height: `${height}px`, backgroundColor: theme.bg, fontFamily: theme.font, overflow: 'clip' }, build(k)), { width, height });
  return { title, width, height, html, want: k.want, names: k.names, texts: k.texts };
}

export function makeKit(t: Theme) {
  let ids = 0;
  const want: Record<string, Want> = {};
  const names: Record<string, string> = {};
  const texts: Record<string, string> = {};
  const css = (style: object) => `style={${JSON.stringify({ boxSizing: 'border-box', ...style })}}`;
  const idOf = (html: string) => /id="([^"]+)"/.exec(html)![1];
  const box = (style: object, ...kids: string[]) => `<div id="${++ids}-0" ${css(style)}>${kids.join('')}</div>`;
  const row = (style: object, ...kids: string[]) => box({ display: 'flex', alignItems: 'center', ...style }, ...kids);
  const col = (style: object, ...kids: string[]) => box({ display: 'flex', flexDirection: 'column', ...style }, ...kids);
  const text = (words: string, size = 14, style: object = {}) => {
    const html = box({ fontFamily: t.font, fontSize: `${size}px`, lineHeight: `${Math.round(size * 1.4)}px`, color: t.text, whiteSpace: 'pre', flexShrink: 0, ...style }, words);
    texts[idOf(html)] = words;
    return html;
  };
  const icon = (shape: keyof typeof ICONS | string, size = 16, color = t.muted, style: object = {}) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" id="${++ids}-0" style={${JSON.stringify({ display: 'block', flexShrink: 0, ...style })}}>${ICONS[shape] ?? shape}</svg>`;
  const is = (kind: Want, html: string) => { want[idOf(html)] = kind; return html; };
  const name = (n: string, html: string) => { names[idOf(html)] = n; return html; };

  // Buttons.
  type B = { h?: number, w?: string, radius?: number, size?: number, lead?: string, trail?: string, weight?: number };
  const pad = (h: number) => Math.round(h * 0.4);
  const inner = (label: string, color: string, o: B) => [o.lead ? icon(o.lead, 16, color) : '', label ? text(label, o.size ?? 14, { color, fontWeight: o.weight ?? 500 }) : '', o.trail ? icon(o.trail, 16, color) : ''].join('');
  const shell = (style: object, label: string, color: string, o: B) => row({ justifyContent: 'center', gap: '8px', height: `${o.h ?? 40}px`, paddingInline: `${pad(o.h ?? 40)}px`, borderRadius: `${o.radius ?? 8}px`, flexShrink: 0, ...(o.w ? { width: o.w } : {}), ...style }, inner(label, color, o));
  const primary = (label: string, o: B = {}) => shell({ backgroundColor: t.primary }, label, t.onPrimary, o);
  const outline = (label: string, o: B = {}) => shell({ border: `1px solid ${t.line}`, backgroundColor: t.field }, label, t.text, o);
  const soft = (label: string, o: B = {}) => shell({ backgroundColor: t.soft }, label, t.text, o);
  const ghost = (label: string, o: B = {}) => shell({}, label, t.text, o);
  const danger = (label: string, o: B = {}) => shell({ backgroundColor: '#dc2626' }, label, '#ffffff', o);

  // Fields.
  type F = { h?: number, w?: string, radius?: number, value?: string, placeholder?: string, lead?: string, trail?: string, caret?: boolean, ring?: string, fill?: string, under?: boolean, trailBox?: boolean };
  const input = (o: F = {}) => {
    const h = o.h ?? 40;
    const style = o.under ? { borderBottom: `1px solid ${t.line}` } : { border: o.ring ? undefined : `1px solid ${t.line}`, boxShadow: o.ring, backgroundColor: o.fill ?? t.field, borderRadius: `${o.radius ?? 8}px` };
    const words = o.value ? text(o.value, 14) : o.placeholder ? text(o.placeholder, 14, { color: t.faint }) : '';
    let end = o.trail ? (o.trailBox ? row({ width: '24px', height: '24px', justifyContent: 'center', flexShrink: 0 }, icon(o.trail, 16)) : icon(o.trail, 16)) : '';
    if (o.trail === 'eye' || o.trail === 'eyeOff') end = is('eye', end);
    return row({ height: `${h}px`, gap: '8px', paddingInline: o.under ? '0px' : '12px', flexShrink: 0, ...(o.w ? { width: o.w } : { alignSelf: 'stretch' }), ...style },
      o.lead ? icon(o.lead, 16) : '', o.caret ? box({ width: '1px', height: '18px', backgroundColor: t.text, flexShrink: 0 }) : '', words, box({ flexGrow: 1 }), end);
  };
  const label = (words: string) => text(words, 13, { color: t.text, fontWeight: 500 });
  const labelled = (words: string, field: string, hint = '') => col({ gap: '6px', alignSelf: 'stretch' }, label(words), field, hint);

  // Things that look like buttons but aren't.
  const tag = (words: string, hue = '#16a34a', tint = '#dcfce7', o: { h?: number, radius?: number, size?: number } = {}) => row({ height: `${o.h ?? 22}px`, paddingInline: '8px', borderRadius: `${o.radius ?? 999}px`, backgroundColor: tint, flexShrink: 0 }, text(words, o.size ?? 12, { color: hue, fontWeight: 500 }));
  const chip = (words: string, o: { selected?: boolean, h?: number, radius?: number, lead?: string, trail?: string } = {}) => row({ height: `${o.h ?? 32}px`, gap: '6px', paddingInline: '12px', borderRadius: `${o.radius ?? 999}px`, border: o.selected ? 'none' : `1px solid ${t.line}`, backgroundColor: o.selected ? t.text : t.field, flexShrink: 0 },
    o.lead ? icon(o.lead, 14, o.selected ? t.bg : t.muted) : '', text(words, 13, { color: o.selected ? t.bg : t.text }), o.trail ? icon(o.trail, 14, o.selected ? t.bg : t.muted) : '');
  const chips = (list: string[], o: { selected?: number, h?: number, radius?: number, wrap?: boolean, trail?: string } = {}) => row({ gap: '8px', flexWrap: o.wrap ? 'wrap' : 'nowrap' }, ...list.map((w, i) => chip(w, { selected: i === o.selected, h: o.h, radius: o.radius, trail: o.trail })));
  const segmented = (list: string[], selected = 0) => row({ padding: '3px', gap: '2px', borderRadius: '9px', backgroundColor: t.soft, flexShrink: 0 }, ...list.map((w, i) => row({ height: '28px', paddingInline: '12px', justifyContent: 'center', borderRadius: '6px', backgroundColor: i === selected ? t.field : 'transparent', boxShadow: i === selected ? '0 1px 2px rgba(0,0,0,.12)' : 'none' }, text(w, 13, { color: i === selected ? t.text : t.muted, fontWeight: 500 }))));
  const tabs = (list: string[], selected = 0) => row({ gap: '24px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, ...list.map((w, i) => row({ height: '40px', borderBottom: i === selected ? `2px solid ${t.text}` : 'none' }, text(w, 14, { color: i === selected ? t.text : t.muted, fontWeight: 500 }))));
  const avatar = (initials: string, size = 32) => row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '999px', backgroundColor: '#fde68a', flexShrink: 0 }, text(initials, 13, { color: '#92400e', fontWeight: 600 }));
  const toggle = (on = true) => row({ width: '36px', height: '20px', padding: '2px', borderRadius: '999px', backgroundColor: on ? t.primary : t.line, justifyContent: on ? 'flex-end' : 'flex-start', flexShrink: 0 }, box({ width: '16px', height: '16px', borderRadius: '999px', backgroundColor: '#ffffff' }));
  const checkbox = (words: string, on = false) => row({ gap: '8px' }, row({ width: '16px', height: '16px', borderRadius: '4px', border: on ? 'none' : `1px solid ${t.line}`, backgroundColor: on ? t.primary : t.field, justifyContent: 'center', flexShrink: 0 }, on ? icon('check', 12, '#ffffff') : ''), text(words, 14));
  const dot = (color = '#22c55e') => box({ width: '8px', height: '8px', borderRadius: '999px', backgroundColor: color, flexShrink: 0 });

  return { want, names, texts, box, row, col, text, icon, is, name, t, primary, outline, soft, ghost, danger, input, label, labelled, tag, chip, chips, segmented, tabs, avatar, toggle, checkbox, dot };
}
