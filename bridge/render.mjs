import { parseExpression } from '@babel/parser';
import { closestFace } from './fonts.mjs';
import { createHash } from 'node:crypto';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const tags = new Set((
  'div span p pre code strong em b i u s small br hr h1 h2 h3 h4 h5 h6 main section article header footer ' +
  'nav aside figure figcaption ul ol li dl dt dd a button img label input textarea ' +
  'svg g path rect circle ellipse polygon polyline line defs linearGradient radialGradient stop clipPath mask ' +
  'pattern symbol use text tspan filter feGaussianBlur feOffset feColorMatrix feBlend feComposite feFlood feMerge feMergeNode feDropShadow'
).split(' '));
const safeAttribute = /^(?:[a-zA-Z][a-zA-Z\d-]*|xml:space)$/;
const urlAttribute = /^(src|srcset|href|xlinkhref|poster|background)$/i;
// The preview's only script: forwards Space, R, F, C, V and ⇧S to the page, tells it
// whether the frame is wider than the window (so the page can say why), and
// follows two settings the page passes in <meta> tags:
// - mirror-fit: shows the frame at its exact design width, unscaled: centered
//   on wider windows, scrolling sideways on narrower ones (top-level frames only)
// - mirror-scroll: restores the scroll position (again once fonts and images
//   have loaded, unless the viewer has scrolled meanwhile); it reports scrolling
const frameKeys = "addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable=true]'))return;const m=e.shiftKey?{KeyS:'mirror-send'}[e.code]:{Space:'mirror-toggle',KeyR:'mirror-refresh',KeyF:'mirror-fit',KeyC:'mirror-comment',KeyV:'mirror-select'}[e.code];if(m){e.preventDefault();parent.postMessage(m,'*')}});"
  + "addEventListener('pointerdown',()=>parent.postMessage('mirror-activity','*'));"
  + "{const r=document.querySelector('meta[name=mirror-fit]')&&document.querySelector('.frame-layout:not(.nested)[data-mirror-width]'),w=r&&r.dataset.mirrorWidth+'px';if(w)Object.assign(r.style,{width:w,minWidth:w,maxWidth:'none'})}"
  + "{let t;addEventListener('scroll',()=>{t||=requestAnimationFrame(()=>{t=0;parent.postMessage({mirrorScroll:[scrollX,scrollY]},'*')})},{passive:true})}"
  + "{const s=document.querySelector('meta[name=mirror-scroll]')?.content.split(',').map(Number);if(s){scrollTo(...s);const a=[scrollX,scrollY];addEventListener('load',()=>{if(scrollX===a[0]&&scrollY===a[1])scrollTo(...s)})}}"
  + "{let o;const f=()=>{const d=document.documentElement,v=d.scrollWidth>d.clientWidth+1;if(v!==o){o=v;parent.postMessage({mirrorOverflow:v},'*')}};addEventListener('load',f);addEventListener('resize',f);new ResizeObserver(f).observe(document.documentElement);f()}";
// Comments: the page turns comment mode on and lists the frame's pins
// ({mirrorComments: {on, pins: [{id, node, at, n, state, active, glow}]}}):
// active hides a pin while its box stands in for it; glow lights a pin up
// softly from inside as it takes its comment in. A pin that's gone from the
// list (resolved or deleted) shrinks away into its point. In comment mode the
// layer under the pointer (any element with a Paper id) is outlined, and a
// click picks it ({mirrorPick}, with the point clicked). Pins sit where you
// clicked on their layer (at: its share of the layer's width and height);
// clicking one asks to open it ({mirrorPin: {id, rect}}, the pin's box at
// rest). Escape leaves comment mode.
// A comment opens from its point so that it always touches it: to the right and
// up, or to the left when there's no room on the right, and down near the top
// (flip). The pin and its box point with the same corner.
const frameComments = `{let on=false,pins=[];
const root=()=>document.querySelector('[data-preview-root]'),layer=document.createElement('div'),box=document.createElement('div');
layer.style.cssText='position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647';
box.style.cssText='position:absolute;display:none;pointer-events:none;box-shadow:0 0 0 1.5px #0d99ff;border-radius:2px';
layer.append(box);document.body.append(layer);
const pick=e=>{const r=root(),t=e.target instanceof Element&&e.target.closest('[id]');return t&&r&&r.contains(t)&&!layer.contains(t)?t:null};
const place=(el,s)=>{const r=el.getBoundingClientRect();s.left=r.left+scrollX+'px';s.top=r.top+scrollY+'px';return r};
const outline=el=>{const s=box.style;if(!el||!on){s.display='none';return}const r=place(el,s);s.width=r.width+'px';s.height=r.height+'px';s.display='block'};
const css=document.createElement('style');css.textContent='[data-mirror-pin]{position:absolute;display:grid;place-items:center;min-width:28px;height:28px;margin:0;padding:0 9px;box-sizing:border-box;border:0;border-radius:14px 14px 14px 4px;background:rgb(23 23 23/.8);-webkit-backdrop-filter:blur(16px) saturate(1.6);backdrop-filter:blur(16px) saturate(1.6);color:#fafafa;font:600 12px/1 system-ui,sans-serif;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;box-shadow:inset 0 1px 0 rgb(255 255 255/.14),inset 0 0 0 1px rgb(255 255 255/.08),0 0 0 .5px rgb(0 0 0/.3),0 4px 12px rgb(0 0 0/.22);cursor:pointer;translate:0 -100%;transform-origin:bottom left;transition:scale 160ms cubic-bezier(.32,.72,0,1)}[data-mirror-pin][data-fx]{translate:-100% -100%;border-radius:14px 14px 4px 14px;transform-origin:bottom right}[data-mirror-pin][data-fy]{translate:0 0;border-radius:4px 14px 14px 14px;transform-origin:top left}[data-mirror-pin][data-fx][data-fy]{translate:-100% 0;border-radius:14px 4px 14px 14px;transform-origin:top right}[data-mirror-pin]:hover{scale:1.12}[data-mirror-pin]:active{scale:1.02}[data-mirror-pin][data-state=sent]{color:#a3a3a3}[data-mirror-pin][data-state=resolved]{background:rgb(20 174 92/.88)}[data-mirror-pin][data-active]{visibility:hidden}[data-mirror-pin]:focus-visible{outline:2px solid #0d99ff;outline-offset:3px}@media (prefers-reduced-motion:reduce){[data-mirror-pin]{transition:none}}';layer.append(css);
const at=(el,c)=>{const r=el.getBoundingClientRect(),f=Array.isArray(c.at)?c.at:[0,0];return[r.left+f[0]*r.width,r.top+f[1]*r.height]};
const flip=(x,y)=>{const W=document.documentElement.scrollWidth;return[x+328>W&&x>W/2,y<112]};
const draw=()=>{const old=new Map(),keep=new Set(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;for(const p of layer.querySelectorAll('[data-mirror-pin]:not([data-leaving])'))old.set(p.dataset.mirrorPin,p);for(const c of pins){const el=document.getElementById(c.node);if(!el)continue;let p=old.get(c.id);if(!p){p=document.createElement('button');p.type='button';p.dataset.mirrorPin=c.id;layer.append(p)}keep.add(c.id);const[x,y]=at(el,c),n=String(c.n),L=x+scrollX+'px',T=y+scrollY+'px';if(p.dataset.state!==c.state)p.dataset.state=c.state;if(p.textContent!==n){p.textContent=n;p.setAttribute('aria-label','Comment '+n)}if(p.hasAttribute('data-active')!==!!c.active)p.toggleAttribute('data-active',!!c.active);const[fx,fy]=flip(x+scrollX,y+scrollY);p.toggleAttribute('data-fx',fx);p.toggleAttribute('data-fy',fy);if(p.style.left!==L)p.style.left=L;if(p.style.top!==T)p.style.top=T;if(c.glow&&!still){const b=getComputedStyle(p).boxShadow;const g=a=>({boxShadow:'inset 0 0 10px rgb(255 255 255/'+.5*a+'),inset 0 0 0 1px rgb(255 255 255/'+.4*a+'),'+b,easing:'cubic-bezier(.37,0,.63,1)'});p.animate([g(0),{...g(1),offset:.35},g(0)],{duration:900})}}for(const[id,p]of old){if(keep.has(id))continue;if(!pins.some(c=>c.id===id)&&!p.hasAttribute('data-active')&&!still){p.setAttribute('data-leaving','');p.style.pointerEvents='none';p.animate([{scale:1,opacity:1},{scale:.4,opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>p.remove()}else p.remove()}};let q=0;const later=()=>{q||=requestAnimationFrame(()=>{q=0;draw()})};addEventListener('message',e=>{const d=e.source===parent&&e.data&&e.data.mirrorComments;if(!d)return;on=!!d.on;pins=Array.isArray(d.pins)?d.pins:[];document.documentElement.style.cursor=on?'crosshair':'';if(!on)outline(null);draw();if(d.seq)requestAnimationFrame(()=>parent.postMessage({mirrorDrawn:d.seq},'*'))});
let mv=0,me;addEventListener('pointermove',e=>{if(!on)return;me=e;mv||=requestAnimationFrame(()=>{mv=0;if(on)outline(me.target instanceof Element&&me.target.closest('[data-mirror-pin]')?null:pick(me))})},{passive:true});
addEventListener('click',e=>{const p=e.target instanceof Element&&e.target.closest('[data-mirror-pin]');if(p){e.preventDefault();e.stopPropagation();const r=p.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;const fx=p.hasAttribute('data-fx'),fy=p.hasAttribute('data-fy');parent.postMessage({mirrorPin:{id:p.dataset.mirrorPin,rect:[fx?r.right-w:r.left,fy?r.top:r.bottom-h,w,h],flip:[fx,fy]}},'*');return}if(!on)return;e.preventDefault();e.stopPropagation();const t=pick(e);if(!t)return;outline(t);const r=t.getBoundingClientRect();parent.postMessage({mirrorPick:{node:t.id,rect:[r.left,r.top,r.width,r.height],point:[e.clientX,e.clientY],flip:flip(e.clientX+scrollX,e.clientY+scrollY),text:(t.innerText||'').trim().slice(0,300),html:t.outerHTML.slice(0,4000)}},'*')},true);
addEventListener('keydown',e=>{if(on&&e.key==='Escape'){e.preventDefault();parent.postMessage('mirror-comment','*')}});
addEventListener('resize',later);addEventListener('load',later);new ResizeObserver(later).observe(document.body)}`;
export const scriptHash = (code) => "'sha256-" + createHash('sha256').update(code).digest('base64') + "'";
const frameScript = frameKeys + frameComments;
export const frameKeyHash = scriptHash(frameScript);

// Paper exports shader layers as components from @paper-design/shaders-react,
// with an import line above the JSX. The preview mounts the same components
// with /shader-runtime.js, so shaders animate in the browser like in Paper.
const SHADER_PACKAGE = '@paper-design/shaders-react';
// The page swaps this tag for the inlined runtime (see web/src/frame-runtime.js).
const RUNTIME_TAG = '<script src="/shader-runtime.js" data-mirror-runtime defer></script>';
const MAX_SHADERS = 12;

// Fonts. Paper designs often use web fonts (Geist, JetBrains Mono, ...) that
// phones and many computers don't have. The preview loads them from Bunny
// Fonts: the Google Fonts catalogue, served without logging visitors. Unknown
// families or weights are simply skipped. System and generic fonts aren't loaded.
export const FONT_HOST = 'https://fonts.bunny.net';
// Fonts installed on this computer come from the helper (see bridge/fonts.mjs).
export const HELPER_ORIGIN = 'http://127.0.0.1:47831';
const MAX_FONTS = 12;
// Images a preview may show: inline ones, the blob: URLs image shaders prepare,
// and Paper's own image hosts.
const IMAGE_SOURCES = 'data: blob: https://app.paper.design/file-assets/ https://shaders.paper.design/';

// The CSP of the pages that show previews: the site, and the helper's local copy
// for Safari. Preview frames inherit it, so it allows the inlined shader runtime.
export function pageCsp({ runtimeHash, connectSrc, helperOrigin = HELPER_ORIGIN }) {
  return `default-src 'none'; script-src 'self' ${frameKeyHash}${runtimeHash ? ' ' + runtimeHash : ''}; style-src 'self' 'unsafe-inline' ${FONT_HOST}; `
    + `font-src 'self' ${FONT_HOST} ${helperOrigin}; img-src 'self' ${IMAGE_SOURCES}; connect-src 'self' ${connectSrc}; manifest-src 'self'; frame-src 'self' about:; base-uri 'none'; form-action 'none'`;
}
const SYSTEM_FONTS = new Set(('system-ui sans-serif serif monospace cursive fantasy math emoji fangsong ui-sans-serif ui-serif ui-monospace ui-rounded '
  + '-apple-system blinkmacsystemfont sf-pro sf-pro-display sf-pro-text sf-mono new-york helvetica helvetica-neue arial times times-new-roman '
  + 'georgia courier courier-new menlo monaco consolas segoe-ui roboto-flex apple-color-emoji segoe-ui-emoji inherit initial unset').split(' '));

// Inter stands in for a design font the preview can't find (not installed and
// not on Google Fonts), instead of the browser's default serif or system font.
const FALLBACK_FONT = 'Inter';

// Notes the font a style uses, and returns its font stack with Inter right
// after the design's font (or nothing, to leave the style as it is).
function noteFont(fonts, style, vars) {
  let family = style.fontFamily;
  if (typeof family !== 'string') return;
  family = family.replace(/var\((--[\w-]+)\)/g, (all, name) => (typeof vars[name] === 'string' ? vars[name] : all));
  const stack = family.split(',').map((part) => part.trim());
  const first = stack[0].replace(/^["']|["']$/g, '');
  if (!first || !/^[\p{L}\p{N}][\p{L}\p{N} \-]{0,60}$/u.test(first)) return;
  const slug = first.toLowerCase().replace(/\s+/g, '-');
  if (SYSTEM_FONTS.has(slug)) return;
  const fallback = slug !== FALLBACK_FONT.toLowerCase()
    && !stack.some((part) => part.replace(/^["']|["']$/g, '').toLowerCase() === FALLBACK_FONT.toLowerCase());
  if (!fonts.has(slug) && fonts.size >= MAX_FONTS) return;
  const weight = { normal: 400, bold: 700 }[style.fontWeight] ?? Number(style.fontWeight ?? 400);
  const variant = `${Number.isInteger(weight) && weight >= 100 && weight <= 900 ? weight : 400}${style.fontStyle === 'italic' ? 'i' : ''}`;
  (fonts.get(slug) ?? fonts.set(slug, { name: first, variants: new Set() }).get(slug)).variants.add(variant);
  return fallback ? [stack[0], `"${FALLBACK_FONT}"`, ...stack.slice(1)].join(', ') : undefined;
}

const cssString = (text) => JSON.stringify(text).replace(/</g, '\\3C ');

// Fonts installed on this computer come from the helper, as @font-face rules
// with the closest installed weight for each one the frame uses. The rest come
// from Bunny in one stylesheet (family=geist:400,700|jetbrains-mono:400i). Bunny
// only has weights in hundreds, so 450 asks for 400 and 500.
function fontLink(fonts, local) {
  const faces = new Map(); // path -> face, from installed fonts
  const remote = [];
  // Design fonts that aren't installed may not be on Google Fonts either:
  // load Inter at their weights, as the fallback the stacks name.
  const all = new Map([...fonts].map(([slug, entry]) => [slug, { name: entry.name, variants: new Set(entry.variants) }]));
  const fallbackSlug = FALLBACK_FONT.toLowerCase();
  for (const [slug, { name, variants }] of fonts) {
    if (slug === fallbackSlug || local?.lookup(name)?.length) continue;
    const entry = all.get(fallbackSlug) ?? all.set(fallbackSlug, { name: FALLBACK_FONT, variants: new Set() }).get(fallbackSlug);
    for (const variant of variants) entry.variants.add(variant);
  }
  for (const [slug, { name, variants }] of [...all].sort(([a], [b]) => a.localeCompare(b))) {
    const installed = local?.lookup(name);
    if (installed?.length) {
      for (const variant of variants) {
        const face = closestFace(installed, Number.parseInt(variant, 10), variant.endsWith('i'));
        if (face) faces.set(face.path, face);
      }
      continue;
    }
    const weights = new Set();
    for (const variant of variants) {
      const weight = Number.parseInt(variant, 10);
      const italic = variant.endsWith('i') ? 'i' : '';
      for (const near of new Set([Math.floor(weight / 100) * 100, Math.ceil(weight / 100) * 100])) {
        weights.add(`${Math.min(900, Math.max(100, near))}${italic}`);
      }
    }
    // Bunny's names are plain letters: a family like "Söhne" isn't there.
    if (/^[a-z0-9-]+$/.test(slug)) remote.push(`${slug}:${[...weights].sort().join(',')}`);
  }
  let head = '';
  if (faces.size) {
    head += '<style>' + [...faces.values()].map((face) => {
      const [low, high] = face.weights;
      return `@font-face{font-family:${cssString(face.family)};src:url(${cssString(local.url(face))}) format("${face.format}");`
        + `font-weight:${low === high ? low : `${low} ${high}`};font-style:${face.italic ? 'italic' : 'normal'};font-display:swap}`;
    }).join('') + '</style>';
  }
  if (remote.length) {
    head += `<link rel="stylesheet" href="${FONT_HOST}/css?family=${encodeURIComponent(remote.join('|')).replace(/%3A/g, ':').replace(/%2C/g, ',')}&display=swap">`;
  }
  return { head, local: faces.size > 0, remote: remote.length > 0 };
}

// Splits Paper's import header from the JSX. Returns the JSX source and the
// local names that refer to shader components.
export function prepareJsx(jsx) {
  const shaders = new Map();
  let source = jsx.trim();
  const header = /^(?:\/\*\*[^*]*\*\/\s*)?import\s+(?:\{([^}]*)\}|([A-Za-z_$][\w$]*))\s+from\s+'([^']+)';?\s*/;
  for (let match; (match = header.exec(source));) {
    const [all, named, single, from] = match;
    if (from === SHADER_PACKAGE && named) {
      for (const part of named.split(',')) {
        const [name, local = name] = part.trim().split(/\s+as\s+/);
        // ShaderMount runs raw GLSL, so it isn't treated as a shader.
        if (/^[A-Z][\w]*$/.test(name) && /^[A-Z][\w$]*$/.test(local) && name !== 'ShaderMount') shaders.set(local, name);
      }
    }
    source = source.slice(all.length);
  }
  return { source, shaders };
}

// Any JSON-like literal: numbers, strings, booleans, arrays and plain objects.
function jsonValue(node) {
  if (!node) return undefined;
  if (node.type === 'JSXExpressionContainer') return jsonValue(node.expression);
  if (node.type === 'ArrayExpression') {
    const items = node.elements.map(jsonValue);
    return items.every((item) => item !== undefined) ? items : undefined;
  }
  if (node.type === 'ObjectExpression') {
    const object = {};
    for (const item of node.properties) {
      if (item.type !== 'ObjectProperty' || item.computed) return undefined;
      const key = item.key.name ?? item.key.value;
      const inner = jsonValue(item.value);
      if (typeof key !== 'string' || inner === undefined) return undefined;
      object[key] = inner;
    }
    return object;
  }
  return literal(node);
}

// Images may only be inline or come from Paper's own hosts. Parsing the URL
// first means "../" can't step outside the allowed folder.
function allowedImage(value, { shaderHost = false } = {}) {
  if (typeof value !== 'string') return undefined;
  if (/^data:image\//i.test(value)) return value;
  let url;
  try { url = new URL(value); } catch { return undefined; }
  if (url.protocol !== 'https:') return undefined;
  const paperAsset = url.host === 'app.paper.design' && url.pathname.startsWith('/file-assets/');
  return paperAsset || (shaderHost && url.host === 'shaders.paper.design') ? url.href : undefined;
}

function shaderProps(attributes) {
  const props = {};
  for (const attr of attributes) {
    if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue;
    const key = attr.name.name;
    if (['style', 'id', 'key', 'ref', 'className', 'children', 'webGlContextAttributes'].includes(key) || /^on|^dangerously/i.test(key) || !/^[a-zA-Z]\w*$/.test(key)) continue;
    const propValue = attr.value === null ? true : jsonValue(attr.value);
    if (propValue === undefined) continue;
    if (key === 'image') {
      const image = allowedImage(propValue, { shaderHost: true });
      if (image) props.image = image;
      continue;
    }
    // Paper's shader code loads any string setting that looks like a URL as an
    // image, so only `image` may be one.
    if (typeof propValue === 'string' && (propValue.includes(':') || propValue.startsWith('/'))) continue;
    props[key] = propValue;
  }
  return props;
}

function literal(node) {
  switch (node.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
      return node.value;
    case 'NullLiteral':
      return null;
    case 'TemplateLiteral':
      if (!node.expressions.length) return node.quasis[0].value.cooked;
      break;
    case 'UnaryExpression':
      if (node.operator === '-' && node.argument.type === 'NumericLiteral') return -node.argument.value;
      break;
  }
  return undefined;
}

function styles(node) {
  const style = Object.create(null);
  if (node?.type !== 'ObjectExpression') return style;
  for (const item of node.properties) {
    if (item.type !== 'ObjectProperty' || item.computed) continue;
    const key = item.key.name ?? item.key.value;
    if (typeof key !== 'string' || !/^(?:--[\w-]+|[a-zA-Z][\w]*)$/.test(key)) continue;
    const value = literal(item.value);
    if (typeof value === 'string' || typeof value === 'number') style[key] = value;
  }
  return style;
}

function text(raw) {
  const lines = raw.split(/\r\n|\r|\n/);
  const last = lines.findLastIndex((line) => /\S/.test(line));
  return lines.map((line, index) => {
    let value = line.replace(/\t/g, ' ');
    if (index) value = value.replace(/^ +/, '');
    // The lookbehind keeps this linear on long runs of spaces.
    if (index !== lines.length - 1) value = value.replace(/(?<! ) +$/, '');
    return value && index < last ? value + ' ' : value;
  }).join('');
}

function element(node, layout) {
  if (node.type === 'JSXText') return text(node.value);
  if (node.type === 'JSXExpressionContainer') {
    const value = literal(node.expression);
    return typeof value === 'string' || typeof value === 'number' ? value : null;
  }
  if (node.type === 'JSXFragment') return createElement(Fragment, null, ...node.children.map((child) => element(child, layout)));
  if (node.type !== 'JSXElement') return null;

  const { name, attributes } = node.openingElement;
  const tag = name.type === 'JSXIdentifier' ? name.name : '';
  const idAttribute = attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'id');
  const nodeId = idAttribute ? literal(idAttribute.value) : undefined;

  const shader = layout.shaders.get(tag);
  if (shader && layout.shaderCount < MAX_SHADERS) {
    layout.shaderCount++;
    const props = shaderProps(attributes);
    const css = nodeStyle(node);
    // Until the shader starts (or if WebGL is off), show its base colour.
    const base = [props.colorBack, props.colors?.[0]].find((color) => typeof color === 'string' && /^#[\da-f]{3,8}$/i.test(color));
    if (base && css.backgroundColor === undefined && css.background === undefined) css.backgroundColor = base;
    // Rounded corners clip the shader canvas, as in Paper.
    css.overflow ??= 'hidden';
    return createElement('div', { style: css, 'data-mirror-shader': shader, 'data-mirror-props': JSON.stringify(props) });
  }

  if (!tags.has(tag)) {
    // Something the preview can't draw. With a node ID, show Paper's own
    // screenshot of it in its place; the caller fetches missing ones.
    if (typeof nodeId === 'string' && layout.shots) {
      const key = nodeId + ':' + createHash('sha256').update(layout.source.slice(node.start, node.end)).digest('base64url').slice(0, 16);
      const shot = layout.shots.get(key);
      if (!shot) layout.missing.push({ nodeId, key });
      return createElement('img', {
        src: shot, alt: '', 'data-mirror-shot': '',
        style: { display: 'block', objectFit: 'fill', ...nodeStyle(node) },
      });
    }
    const children = node.children.map((child) => element(child, layout));
    return createElement(Fragment, null, ...children);
  }
  const children = node.children.map((child) => element(child, layout));
  const props = Object.create(null);
  for (const attr of attributes) {
    if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue;
    const key = attr.name.name;
    // data-mirror-* and data-preview-* belong to the mirror itself (the shader runtime acts on them).
    if (!safeAttribute.test(key) || /^(on|dangerously|suppress|formAction$|is$|ref$|key$|data-(mirror|preview)-)/i.test(key)) continue;
    const value = attr.value === null ? true : literal(attr.value.expression ?? attr.value);
    if (key === 'style') props.style = styles(attr.value?.expression);
    else if (urlAttribute.test(key)) {
      if (key === 'src' && tag === 'img' && allowedImage(value)) props.src = allowedImage(value);
      if ((tag === 'use' || tag.endsWith('Gradient')) && ['href', 'xlinkHref'].includes(key) && typeof value === 'string' && value.startsWith('#')) props[key] = value;
    } else if (value !== undefined) props[key] = value;
  }
  if (node === layout.root) {
    props.style ??= Object.create(null);
    delete props.style.margin;
    // Paper's export leaves out the frame's own size. When everything inside is
    // absolutely positioned, the root would collapse to 0px and clip it all.
    if (layout.fill) {
      if (props.style.width === undefined) props.style.width = '100%';
      if (props.style.height === undefined && props.style.minHeight === undefined) props.style.minHeight = layout.fill.height;
    }
    // A frame that adapts follows the window instead of its design width.
    if (layout.fluid && pixels(props.style.width) === layout.fluid.width) props.style.width = '100%';
    // An app laid out in columns (a rail, a sidebar, the main area) also reaches
    // the bottom of a taller window, instead of ending at its design height.
    const height = pixels(props.style.height);
    if (layout.fluid && height !== undefined && props.style.display === 'flex' && (!props.style.flexDirection || props.style.flexDirection === 'row')
      && directElements(node).some((child) => grows(nodeStyle(child)))) props.style.height = `max(${height}px, 100vh)`;
    props['data-preview-root'] = '';
  }
  const fill = layout.fills?.get(node);
  if (fill) {
    Object.assign(props, fill.props);
    props.style = Object.assign(props.style ?? Object.create(null), fill.style);
    for (const key of Object.keys(fill.style)) if (fill.style[key] === undefined) delete props.style[key];
    if (fill.style.flexGrow !== undefined) delete props.style.flex;
  }
  if (props.style && layout.fluid && node !== layout.root) fluid(props, node, tag, layout);
  if (props.style) {
    const stack = noteFont(layout.fonts, props.style, layout.vars);
    if (stack) props.style.fontFamily = stack;
  }
  const role = layout.roles.get(node);
  if (role) props['data-mirror-layout'] = role;
  if (['img', 'br', 'hr', 'input', 'textarea'].includes(tag)) return createElement(tag, props);
  return createElement(tag, props, ...children);
}

// Frames with auto layout at the top are built to adapt, but Paper exports
// some things at the exact sizes they have at the design width. Narrower than
// that, the preview lets them give way the way a developer would build it.
// At the design width nothing changes.
const FLUID_PADDING = 48; // side padding from this size scales with the window
const FLUID_WIDTH = 160; // fixed widths from this size may shrink to fit
function fluid(props, node, tag, layout) {
  const frameWidth = layout.fluid.width;
  const style = props.style;
  // 1. Big side padding scales with the window: exact at the design width.
  const scaled = (value) => {
    const px = pixels(value);
    return px !== undefined && px >= FLUID_PADDING ? `clamp(16px, ${(px / frameWidth * 100).toFixed(3)}cqw, ${px}px)` : value;
  };
  for (const key of ['paddingLeft', 'paddingRight', 'paddingInline', 'paddingInlineStart', 'paddingInlineEnd']) {
    if (style[key] !== undefined) style[key] = scaled(style[key]);
  }
  if (typeof style.padding === 'string') {
    const parts = style.padding.trim().split(/\s+/);
    if (parts.length === 1 && pixels(parts[0]) >= FLUID_PADDING) parts.push(parts[0]);
    for (const index of parts.length === 4 ? [1, 3] : [1]) if (parts[index]) parts[index] = scaled(parts[index]);
    style.padding = parts.join(' ');
  }
  const width = pixels(style.width);
  // 2. A full-width bar pinned at the left edge (or centered) follows the window.
  if (fullWidthBar(style, frameWidth)) style.width = '100%';
  else if (layout.top.has(node) && centeredLayer(style, frameWidth)) centerLayer(style);
  // 3. Other fixed widths keep their size when there's room and shrink when not.
  else if (width !== undefined && width >= FLUID_WIDTH && tag !== 'svg' && style.maxWidth === undefined) style.maxWidth = '100%';
  // 4. A layer that hugs its content (no width, doesn't fill) never shrinks,
  //    as in Paper: its filling neighbours give way instead, so a button's
  //    label isn't clipped.
  const hugs = style.width === undefined && style.flexBasis === undefined && !grows(style) && style.flex === undefined;
  if (hugs && style.flexShrink === undefined) style.flexShrink = 0;
  // 5. A row of three or more filling children wraps instead of squeezing them.
  const kids = directElements(node);
  const row = style.display === 'flex' && (!style.flexDirection || style.flexDirection === 'row');
  if (row && kids.length >= 3 && kids.every((kid) => grows(nodeStyle(kid)))) {
    props['data-mirror-layout'] ??= 'wrap-fluid';
    layout.wraps = true;
  }
}

// A layer as wide as the frame, pinned at its left edge or centered, or
// stretched between both edges (a backdrop).
function fullWidthBar(style, frameWidth) {
  if (style.position !== 'absolute') return false;
  if (pixels(style.left) === 0 && pixels(style.right) === 0) return true;
  const width = pixels(style.width);
  return width !== undefined && width >= frameWidth * 0.9
    && ((pixels(style.left) ?? 0) <= 1 || (String(style.left).startsWith('calc(50%') && style.translate === '-50%'));
}

// A layer centered horizontally (a dialog), give or take 2% of the frame
// (it stays put when the frame is resized): Paper exports its left as a
// number, though it's meant to stay in the middle.
function centeredLayer(style, frameWidth) {
  const width = pixels(style.width);
  const left = pixels(style.left);
  return style.position === 'absolute' && width !== undefined && left !== undefined && width < frameWidth
    && Math.abs(left - (frameWidth - width) / 2) <= Math.max(1, frameWidth * 0.02) && /^(0(px)?)?$/.test(String(style.translate ?? '').trim().split(/\s+/)[0]);
}
// Keeps it in the middle at any width (with any vertical translate it had).
function centerLayer(style) {
  const y = String(style.translate ?? '').trim().split(/\s+/)[1];
  style.left = '50%';
  style.translate = y ? `-50% ${y}` : '-50%';
}

function nodeStyle(node) {
  const attribute = node.openingElement?.attributes.find((attr) =>
    attr.type === 'JSXAttribute' && attr.name.name === 'style');
  return styles(attribute?.value?.expression);
}

function pixels(value) {
  if (typeof value === 'number') return value;
  return /^\d+(?:\.\d+)?px$/.test(value) ? Number.parseFloat(value) : undefined;
}

// Set to fill in Paper, which exports it as flex: 1 or flexGrow: 1.
function grows(style) {
  return Number(style.flexGrow ?? String(style.flex ?? '').trim().split(/\s+/)[0]) > 0;
}

function directElements(node) {
  return node.children.filter((child) => child.type === 'JSXElement');
}

// Layers placed at fixed coordinates (absolute with a pixel left or top) stay
// put when the screen narrows. A few are normal (badges, overlays); several
// mean part of the frame won't adapt.
const PINNED_LAYERS = 3;
function pinnedLayers(node, frameWidth, fills, top = true) {
  let count = 0;
  for (const child of directElements(node)) {
    const style = nodeStyle(child);
    if (['absolute', 'fixed'].includes(style.position) && (pixels(style.left) !== undefined || pixels(style.top) !== undefined)
      && !fills?.has(child) // keeps its place in proportion
      && !(top && (fullWidthBar(style, frameWidth) || centeredLayer(style, frameWidth)))) count++;
    // Inside a small fixed box (an icon, a logo) positions can't affect the layout.
    if (!(pixels(style.width) < FLUID_WIDTH)) count += pinnedLayers(child, frameWidth, fills, false);
  }
  return count;
}

// Paper (and agents drawing in it) often give layers the exact size they fill:
// a 1212px panel in a 1212px space, four 295px cards in 1180px. Sizes that add
// up to the space around them were meant to fill it, so they follow the window.
// At the design width every result is the same as the original.
const near = (a, b) => Math.abs(a - b) <= 1.5;
const SIDEBAR = 280; // next to something twice as wide, up to this stays fixed
function sides(style, axis) {
  const [start, end] = axis === 'x' ? ['Left', 'Right'] : ['Top', 'Bottom'];
  const parts = String(style.padding ?? 0).trim().split(/\s+/);
  const short = axis === 'x' ? [parts[3] ?? parts[1] ?? parts[0], parts[1] ?? parts[0]] : [parts[0], parts[2] ?? parts[0]];
  const pair = style[axis === 'x' ? 'paddingInline' : 'paddingBlock'];
  const both = pair === undefined ? [] : String(pair).trim().split(/\s+/);
  const size = (...values) => { const value = values.find((item) => item !== undefined); return pixels(value) ?? (Number.parseFloat(value) || 0); };
  return size(style['padding' + start], both[0], short[0]) + size(style['padding' + end], both[1], both[0], short[1]);
}
const isRow = (style) => style.display === 'flex' && (!style.flexDirection || style.flexDirection === 'row');
const inFlow = (node) => !['absolute', 'fixed'].includes(nodeStyle(node).position);
const sum = (values) => values.reduce((total, value) => total + value, 0);

// The fixed widths in a row that fill it exactly, or null.
function tiles(row, space) {
  const style = nodeStyle(row);
  const kids = directElements(row).filter(inFlow);
  const widths = kids.map((kid) => pixels(nodeStyle(kid).width));
  if (!isRow(style) || style.flexWrap === 'wrap' || !kids.length || widths.includes(undefined)) return null;
  return near(sum(widths) + (pixels(style.columnGap ?? style.gap) ?? 0) * (kids.length - 1), space) ? { kids, widths } : null;
}

function planFill(root, width, height) {
  const plan = new Map(); // node -> { style, props }
  const set = (node, style, props = {}) => {
    const known = plan.get(node) ?? { style: {}, props: {} };
    plan.set(node, { style: { ...known.style, ...style }, props: { ...known.props, ...props } });
  };
  // node is `space` wide at the design width, and follows the window.
  function across(node, space) {
    const style = nodeStyle(node);
    const inner = space - sides(style, 'x');
    if (node.openingElement.name.name === 'svg' || inner <= 0) return;
    const kids = directElements(node);
    const flow = kids.filter(inFlow);
    if (isRow(style)) {
      const tiled = tiles(node, inner);
      if (tiled) {
        const widest = Math.max(...tiled.widths);
        tiled.kids.forEach((kid, index) => {
          const own = tiled.widths[index];
          if (own <= SIDEBAR && own * 2 <= widest) return;
          set(kid, { width: undefined, minWidth: 0, flexGrow: own, flexShrink: 1, flexBasis: `${own}px` });
          across(kid, own);
        });
      } else {
        // One filling layer takes what the fixed ones leave.
        const growing = flow.filter((kid) => grows(nodeStyle(kid)));
        const others = flow.filter((kid) => !growing.includes(kid)).map((kid) => pixels(nodeStyle(kid).width));
        if (growing.length === 1 && !others.includes(undefined)) across(growing[0], inner - sum(others) - (pixels(style.columnGap ?? style.gap) ?? 0) * others.length);
      }
    } else if (style.display !== 'grid') {
      for (const kid of flow) {
        const own = pixels(nodeStyle(kid).width);
        if (own !== undefined && near(own, inner)) { set(kid, { width: '100%' }); across(kid, own); }
        else if (own === undefined && nodeStyle(kid).width === undefined && (style.display !== 'flex' || !style.alignItems || style.alignItems === 'stretch')) across(kid, inner);
      }
    }
    // Layers placed by hand inside it (a chart's line and labels, a bar behind
    // a row) keep their place in proportion. The frame's own are handled apart.
    if (node === root || style.position === undefined) return;
    const share = (px) => `${+(px / space * 100).toFixed(4)}%`;
    for (const kid of kids.filter((item) => !inFlow(item))) {
      const own = nodeStyle(kid);
      const left = pixels(own.left) ?? (/^-\d+(\.\d+)?px$/.test(own.left) ? Number.parseFloat(own.left) : undefined);
      if (left === undefined || own.right !== undefined) continue;
      const svg = kid.openingElement.name.name === 'svg';
      const attr = (name) => { const value = kid.openingElement.attributes.find((item) => item.name?.name === name)?.value; return value && Number.parseFloat(literal(value.expression ?? value)); };
      const size = pixels(own.width) ?? (svg ? attr('width') : undefined);
      const next = left ? { left: share(left) } : {};
      if (svg ? size >= FLUID_WIDTH && attr('viewBox') !== undefined : size > 2 && !kid.children.some((item) => item.type !== 'JSXText' || item.value.trim())) {
        next.width = share(size);
        next.maxWidth = 'none';
        if (svg) {
          set(kid, {}, { preserveAspectRatio: 'none' });
          const lines = (shape) => { for (const item of directElements(shape)) { set(item, {}, { vectorEffect: 'non-scaling-stroke' }); lines(item); } };
          lines(kid);
        }
      }
      set(kid, next);
    }
  }
  // The same for height, along a row of panels that reach the frame's bottom.
  function down(node, space) {
    const style = nodeStyle(node);
    if (!isRow(style) || (style.alignItems && style.alignItems !== 'stretch')) return;
    const inner = space - sides(style, 'y');
    for (const kid of directElements(node).filter(inFlow)) {
      const own = pixels(nodeStyle(kid).height);
      if (own === undefined || !near(own, inner)) continue;
      set(kid, { height: undefined, minHeight: `${own}px` });
      down(kid, own);
    }
  }
  if (root.type === 'JSXElement') {
    across(root, width);
    if (Number.isFinite(height)) down(root, height);
  }
  return plan;
}

function planLayout(root, authoredWidth) {
  const roles = new Map();
  const layout = { root, roles, breakpoint: null };
  if (root.type !== 'JSXElement' || !Number.isFinite(authoredWidth) || authoredWidth < 640) return layout;

  const wrappers = [];
  let row = root;
  while (true) {
    const style = nodeStyle(row);
    if (style.display === 'flex' && (!style.flexDirection || style.flexDirection === 'row')) break;
    if (style.display !== 'flex' || style.flexDirection !== 'column') return layout;
    const candidates = directElements(row).filter((child) => {
      const childStyle = nodeStyle(child);
      const width = pixels(childStyle.width);
      return childStyle.display === 'flex' && (width === undefined || width === authoredWidth)
        && !['absolute', 'fixed'].includes(childStyle.position);
    });
    const fullWidth = candidates.filter((child) => {
      const width = nodeStyle(child).width;
      return width === '100%' || pixels(width) === authoredWidth;
    });
    // An app shell often has a title bar above the main row: follow the row
    // that grows to fill the height.
    const growing = candidates.filter((child) => grows(nodeStyle(child)));
    const paths = fullWidth.length ? fullWidth : growing.length === 1 ? growing : candidates;
    if (paths.length !== 1) return layout;
    wrappers.push(row);
    row = paths[0];
  }

  const panelNodes = directElements(row);
  if (panelNodes.length < 2 || panelNodes.length > 4) return layout;
  const panels = panelNodes.map((node) => ({ node, style: nodeStyle(node) }));
  if (panels.some(({ style }) => ['absolute', 'fixed'].includes(style.position))) return layout;
  const main = panels.filter(({ style }) => grows(style) && pixels(style.width) === undefined);
  if (main.length !== 1) return layout;
  const sidebars = panels.filter((panel) => panel !== main[0]);
  const sidebarWidths = sidebars.map(({ style }) => pixels(style.width));
  if (sidebarWidths.some((width) => width === undefined || width < 120 || width > authoredWidth / 2)) return layout;

  const rowStyle = nodeStyle(row);
  const gap = pixels(rowStyle.columnGap ?? rowStyle.gap) ?? 0;
  const padding = pixels(rowStyle.paddingInline ?? rowStyle.padding) ?? 0;
  const fixedSpace = sidebarWidths.reduce((sum, width) => sum + width, 0) + gap * sidebars.length + padding * 2;
  layout.breakpoint = Math.ceil(Math.max(640, Math.min(authoredWidth, fixedSpace + 360)));
  for (const wrapper of wrappers) roles.set(wrapper, 'wrapper');
  roles.set(row, 'columns');
  roles.set(main[0].node, 'main');
  for (const { node } of sidebars) roles.set(node, 'sidebar');
  for (const wrapper of wrappers) {
    for (const section of directElements(wrapper).filter((child) => !roles.has(child))) {
      for (const child of directElements(section)) {
        const style = nodeStyle(child);
        const items = directElements(child);
        if (style.display === 'flex' && (!style.flexDirection || style.flexDirection === 'row')
          && items.length > 1 && items.every((item) => grows(nodeStyle(item)))) {
          roles.set(child, 'wrap');
        }
      }
    }
  }
  return layout;
}

function canReflow(root, width) {
  const style = nodeStyle(root);
  // A frame without auto layout whose layers are full-width bands stacked
  // top to bottom (a header, a body) adapts through the bands.
  const layers = directElements(root).map(nodeStyle);
  if (style.display !== 'flex' && layers.length && layers.every((layer) => fullWidthBar(layer, width))) return true;
  if (style.display !== 'flex' || style.minWidth || style.flexWrap === 'nowrap' && style.flexDirection !== 'column') return false;
  // Full-width layers (a backdrop) and centered ones (a dialog) adapt too.
  const children = directElements(root).map(nodeStyle)
    .filter((child) => !fullWidthBar(child, width) && !centeredLayer(child, width));
  if (children.some((child) => ['absolute', 'fixed'].includes(child.position))) return false;
  const fixed = (child) => pixels(child.width) !== undefined;
  if (style.flexDirection === 'column') return !children.some(fixed);
  // A row adapts when nothing in it has a fixed width, or when something fills
  // what the fixed ones (an icon rail) leave.
  return style.flexWrap === 'wrap' || !children.some(fixed) || (children.length > 1 && Boolean(tiles(root, width - sides(style, 'x')))) || children.some((child) => grows(child) && !fixed(child));
}

function renderTree(ast, { width, height }, tokens, { shaders, source, shots = null, runtimeHash = null, localFonts = null, nested = false }) {
  if (!['JSXElement', 'JSXFragment'].includes(ast.type)) throw new Error('Paper export is not static JSX');
  // The shell around the frame: the file's tokens as CSS variables, plus the frame's size.
  const shellStyle = Object.create(null);
  for (const token of tokens) {
    if (/^--[\w-]+$/.test(token.name) && typeof token.value === 'string') shellStyle[token.name] = token.value;
  }
  if (Number.isFinite(width) && width > 0) shellStyle.width = width;
  if (Number.isFinite(height) && height > 0) shellStyle.minHeight = height;

  // A frame inside a frame (a card, a button, a screen in a section) is shown
  // as it is: real size, centered, no responsive changes. Only top-level
  // frames adapt to the window.
  const layout = nested ? { root: ast, roles: new Map(), breakpoint: null } : planLayout(ast, width);
  Object.assign(layout, { shaders, source, shots, missing: [], shaderCount: 0, fonts: new Map(), vars: shellStyle,
    top: new Set(ast.type === 'JSXElement' ? directElements(ast) : []) });
  const mode = nested ? 'frame-layout nested'
    : layout.breakpoint ? 'frame-layout responsive-shell' : canReflow(ast, width) ? 'frame-layout flexible' : 'frame-layout';
  if (mode !== 'frame-layout' && !nested && Number.isFinite(width) && width > 0) {
    layout.fluid = { width };
    layout.fills = planFill(ast, width, height);
  }
  // What keeps the frame from adapting, for the toolbar's hint.
  // A nested frame's fixed size is intended: no hint (unless it doesn't fit,
  // which the preview measures).
  const fit = nested ? null : mode === 'frame-layout' ? 'fixed' : pinnedLayers(ast, width, layout.fills) >= PINNED_LAYERS ? 'pinned' : null;
  // A frame that adapts fills the window, wider than its design too: fills
  // stretch, while text, images and fixed-width layers keep their real size.
  // A few layers at fixed positions (a chart's labels) don't stop that.
  if (layout.breakpoint || mode === 'frame-layout flexible') delete shellStyle.width;
  if (layout.breakpoint) {
    delete shellStyle.minHeight;
  } else if (shellStyle.minHeight) {
    layout.fill = { height: `${shellStyle.minHeight}px` };
  }
  // Let the frame's own background fill the page, so a dark frame on a wide
  // screen doesn't sit on white. Only plain color values are copied.
  const rootBackground = nodeStyle(ast).backgroundColor;
  const pageBackground = !nested && typeof rootBackground === 'string'
    && /^(#[\da-f]{3,8}|(rgb|hsl|oklch|oklab)a?\([\d\s.,%/-]+\)|[a-z]+)$/i.test(rootBackground) ? rootBackground : null;
  const body = renderToStaticMarkup(createElement('div', { className: mode, style: shellStyle, ...(fit && { 'data-mirror-fit': fit }), ...(!nested && Number.isFinite(width) && width > 0 && { 'data-mirror-width': Math.round(width) }) }, element(ast, layout)));
  // The page inlines the shader runtime; the frame allows it by its hash only.
  const runtime = layout.shaderCount > 0 && /^'sha256-[\w+/=]+'$/.test(runtimeHash ?? '');
  const fonts = fontLink(layout.fonts, localFonts);
  const fontSources = [fonts.remote && FONT_HOST, fonts.local && localFonts.origin].filter(Boolean).join(' ');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${frameKeyHash}${runtime ? ' ' + runtimeHash : ''}; style-src 'unsafe-inline'${fonts.remote ? ' ' + FONT_HOST : ''}; ${fontSources ? `font-src ${fontSources}; ` : ''}img-src ${IMAGE_SOURCES}; base-uri 'none'; form-action 'none'">${fonts.head}
<style>
html,body{margin:0;padding:0}${pageBackground ? `\nhtml{background:${pageBackground}}` : ''}
*,*::before,*::after{box-sizing:border-box}
.frame-layout{margin-inline:auto}
.frame-layout:not(.nested){container-type:inline-size}${nested ? `
html,body{height:100%}
body{display:grid;place-items:safe center}
.frame-layout.nested{margin:0;flex:none}` : ''}
.frame-layout.flexible,.flexible>[data-preview-root]{max-inline-size:100%}${layout.wraps ? `
[data-mirror-layout="wrap-fluid"]{flex-wrap:wrap}
[data-mirror-layout="wrap-fluid"]>*{flex-basis:12rem!important;min-width:min(12rem,100%)}` : ''}
${layout.breakpoint ? `
.responsive-shell [data-mirror-layout="wrapper"],.responsive-shell [data-mirror-layout="columns"]{
  width:100%!important;min-width:0!important;
}
.responsive-shell [data-mirror-layout="main"]{min-width:0!important;overflow:hidden}
@container (max-width:${layout.breakpoint}px){
  .responsive-shell [data-mirror-layout="wrapper"]{height:auto!important}
  .responsive-shell [data-mirror-layout="columns"]{flex-direction:column!important;height:auto!important;align-items:stretch!important}
  .responsive-shell [data-mirror-layout="main"],.responsive-shell [data-mirror-layout="sidebar"]{
    width:100%!important;height:auto!important;flex:0 0 auto!important;max-width:100%;min-width:0!important;
  }
  .responsive-shell [data-mirror-layout="main"]{order:-1;min-height:360px}
  .responsive-shell [data-mirror-layout="main"]>div{min-height:inherit}
  .responsive-shell [data-mirror-layout="columns"] :is(div,section,aside,main,article,img){max-width:100%}
  .responsive-shell [data-mirror-layout="wrap"]{flex-wrap:wrap}
  .responsive-shell [data-mirror-layout="wrap"]>*{flex-basis:min(14rem,100%)!important}
}` : ''}
</style>
<body>${body}<script>${frameScript}</script>${runtime ? RUNTIME_TAG : ''}</body></html>`;
  return { html, missing: layout.missing, shaders: layout.shaderCount };
}

// Returns the preview HTML plus the layers that still need a Paper screenshot
// (pass them back in `shots`, keyed by `key`).
export function renderFrameDetailed(jsx, dimensions, tokens = [], options = {}) {
  if (typeof jsx !== 'string' || jsx.length > 4_000_000) throw new Error('Paper export is too large');
  const { source, shaders } = prepareJsx(jsx);
  return renderTree(parseExpression(source, { plugins: ['jsx'] }), dimensions, tokens, { ...options, shaders, source });
}

export function renderFrame(jsx, dimensions, tokens = [], options = {}) {
  return renderFrameDetailed(jsx, dimensions, tokens, options).html;
}

// The whole frame as Paper's own screenshot, for frames the preview can't rebuild.
export function renderScreenshot({ data, mimeType }, { width } = {}) {
  if (!/^image\/(jpeg|png|webp)$/.test(mimeType) || !/^[A-Za-z0-9+/=]+$/.test(data)) throw new Error('Paper screenshot is not an image');
  const maxWidth = Number.isFinite(width) && width > 0 ? `${width}px` : '100%';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${frameKeyHash}; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<style>html,body{margin:0;padding:0;background:#fff}img{display:block;width:100%;max-width:${maxWidth};height:auto;margin-inline:auto}</style>
<body><img alt="" data-mirror-screenshot src="data:${mimeType};base64,${data}"><script>${frameScript}</script></body></html>`;
}
