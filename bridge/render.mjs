import { parseExpression } from '@babel/parser';
import { closestFace } from './fonts.mjs';
import { createHash } from 'node:crypto';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { frameNarrow } from './frame-narrow.mjs';
import { frameUpdate } from './frame-update.mjs';
import { frameDetect } from './frame-detect.mjs';

// The elements the preview draws itself. HTML and SVG are apart because neither
// works inside the other: an HTML element in an <svg> makes the browser close
// the drawing there, and everything after it is lost.
const htmlTags = new Set((
  'div span p pre code strong em b i u s small sub sup br wbr hr h1 h2 h3 h4 h5 h6 main section article header footer ' +
  'nav aside figure figcaption ul ol li dl dt dd a button img label input textarea svg'
).split(' '));
const svgTags = new Set((
  'svg g a path rect circle ellipse polygon polyline line image defs linearGradient radialGradient stop clipPath mask marker ' +
  'pattern symbol use text tspan textPath filter feBlend feColorMatrix feComponentTransfer feComposite feConvolveMatrix ' +
  'feDiffuseLighting feDisplacementMap feDistantLight feDropShadow feFlood feFuncA feFuncB feFuncG feFuncR feGaussianBlur ' +
  'feImage feMerge feMergeNode feMorphology feOffset fePointLight feSpecularLighting feSpotLight feTile feTurbulence'
).split(' '));
// Elements that only add meaning. The browser styles them its own way (a yellow
// <mark>, an indented <blockquote>) and Paper doesn't, so they become plain ones.
const plainTags = new Map([
  ...'abbr bdi cite data del dfn ins kbd mark output q samp time var'.split(' ').map((tag) => [tag, 'span']),
  ...'address blockquote details dialog fieldset form hgroup legend menu search summary'.split(' ').map((tag) => [tag, 'div']),
]);
// Nothing in these shows on screen, or the preview mustn't run it.
const hiddenTags = new Set('script style title desc metadata template noscript head link meta base foreignObject animate animateMotion animateTransform set mpath'.split(' '));
const voidTags = new Set(['img', 'br', 'wbr', 'hr', 'input', 'textarea']);
const safeAttribute = /^(?:[a-zA-Z][a-zA-Z\d-]*|xml:space)$/;
const urlAttribute = /^(src|srcset|href|xlinkhref|poster|background)$/i;
// The preview's own script: forwards Space, R, F, C, V, ⇧S and ⌘Z (Ctrl+Z) to the page, tells it
// that you're using it (clicks, keys, and scrolling and moving once a second), when
// the pointer comes and goes, and whether the frame is wider than the window
// (so the page can say why), and follows two settings the page passes in <meta>
// tags:
// - mirror-fit: shows the frame at its exact design width, unscaled: centered
//   on wider windows, scrolling sideways on narrower ones (top-level frames only)
// - mirror-scroll: restores the scroll position (again once fonts and images
//   have loaded, unless the viewer has scrolled meanwhile); it reports scrolling
// It also says when it's drawn ('mirror-drawn'), and when its pictures and fonts are
// there too, and its shaders run ('mirror-ready'): the page loads it out of sight.
const frameKeys = "addEventListener('keydown',e=>{if(!e.repeat&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'&&(/Mac|iP/.test(navigator.platform)?e.metaKey:e.ctrlKey)&&!e.target.closest('input:not([readonly]),textarea:not([readonly]),select,[contenteditable]:not([contenteditable=false])')){e.preventDefault();parent.postMessage('mirror-undo','*');return}if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])'))return;const m=e.shiftKey?{KeyS:'mirror-send'}[e.code]:{Space:'mirror-toggle',KeyR:'mirror-refresh',KeyF:'mirror-fit',KeyC:'mirror-comment',KeyV:'mirror-select'}[e.code];if(m){e.preventDefault();parent.postMessage(m,'*')}});"
  + "{let t=-1e3;for(const n of['pointerdown','keydown','wheel','pointermove'])addEventListener(n,e=>{if(/down/.test(n)||e.timeStamp-t>1e3){t=e.timeStamp;parent.postMessage(n=='pointermove'?'mirror-move':'mirror-activity','*')}},{capture:true,passive:true})}"
  + "for(const t of['enter','leave'])document.documentElement.addEventListener('pointer'+t,e=>e.pointerType==='mouse'&&parent.postMessage('mirror-'+t,'*'));"
  + "{const f=()=>{const r=document.querySelector('meta[name=mirror-fit]')&&document.querySelector('.frame-layout:not(.nested)[data-mirror-width]'),w=r&&r.dataset.mirrorWidth+'px';if(w)Object.assign(r.style,{width:w,minWidth:w,maxWidth:'none'})};f();addEventListener('mirrorupdate',f)}"
  + "{let t;addEventListener('scroll',()=>{t||=requestAnimationFrame(()=>{t=0;parent.postMessage({mirrorScroll:[scrollX,scrollY]},'*')})},{passive:true})}"
  + "{const s=document.querySelector('meta[name=mirror-scroll]')?.content.split(',').map(Number);if(s){scrollTo(...s);const a=[scrollX,scrollY];addEventListener('load',()=>{if(scrollX===a[0]&&scrollY===a[1])scrollTo(...s)})}}"
  + "{let o;const f=()=>{const d=document.documentElement,v=d.scrollWidth>d.clientWidth+1;if(v!==o){o=v;parent.postMessage({mirrorOverflow:v},'*')}};for(const t of['load','resize','mirrorupdate'])addEventListener(t,f);new ResizeObserver(f).observe(document.documentElement);f()}"
  + "{const f=m=>requestAnimationFrame(()=>requestAnimationFrame(()=>parent.postMessage(m,'*')));f('mirror-drawn');addEventListener('load',()=>Promise.all([document.fonts.ready,window.mirrorShading]).then(()=>f('mirror-ready')))}";
// Comments: the page turns comment mode on and lists the frame's pins
// ({mirrorComments: {on, pins: [{id, node, at, n, state, active, glow}]}}):
// active hides a pin while its box stands in for it; glow lights a pin up
// softly from inside as it takes its comment in. A pin that's gone from the
// list (resolved or deleted) shrinks away into its point. In comment mode the
// layer under the pointer (any element with a Paper id) is outlined, with its
// Paper name on it when the page has passed the names in (names: {id: name}),
// and a click picks it ({mirrorPick}, with the point clicked). ↑ (or
// {mirrorClimb: 1} from the page) outlines the layer it's in instead, ↓ goes
// back down; a layer it has no name for is asked about once ('mirror-unnamed'). Pins sit where you
// clicked on their layer (at: its share of the layer's width and height).
// A pin whose layer was deleted in Paper stays, where it was clicked on the
// frame (spot: its share of the frame's width and height; the frame's top
// left for older ones), marked data-gone, and the page hears which they are
// ({mirrorGone: ids}). A pick also says how the frame looked (seen: the
// width it was laid out at, its design width, the scale it was drawn at, and
// the layer's size there). Clicking one asks to open it ({mirrorPin: {id, rect}}, the pin's box at
// rest, and key: true when it was the keyboard, Tab and Enter). A Shift-click is a pick with shift: true, and doesn't take focus from
// the page, so the comment being written stays open to take the layer. The
// layers of an open comment about several (chosen: ids) keep an outline,
// in comment mode or not (its pin opened), except one that's gone. These
// outlines and the one under the pointer go round only what shows of a layer:
// a part cut off by the frame or a scroll area isn't outlined, and a layer
// that shows nothing (all cut off, or not displayed) gets none. Only what
// really cuts a layer off counts: not a box it's positioned outside of, an
// inline one, or a turned one (its outline is then the layer's whole box).
// Pins, outlines and the open comment's point follow a scroll area inside
// the frame as it scrolls, too. A pin whose point is cut off that way is
// hidden (data-out) until it shows again.
// Escape leaves comment mode. {mirrorScrollBy: px} scrolls the frame, at once:
// the page makes room for a comment box near the window's top. The point of
// the open comment (follow: {id, node, at, spot}) is said again whenever it
// moves, as the frame scrolls or is laid out again ({mirrorPoint: {id,
// point}}), so its box goes along. {mirrorFocus: id} gives a pin focus, as soon
// as it's shown again (its box closed with Escape).
// Out of comment mode, the layers of a prototype (links: ids) show a pointer,
// and a click on one (or inside it) asks to go where it leads ({mirrorGo: id}).
// Its fields (fields: [{layer, input, value, text}]) take typing: the text
// inside each one is the placeholder (inside its text layer when what's typed
// comes after a "$" or under a label), typed text has the frame's main text
// colour, a password shows dots, and every change is passed up ({mirrorField:
// {layer, value}}), so it's kept across screens. While commenting they're as designed.
// A click anywhere else flashes them all, as Figma's prototypes do, to show
// what can be clicked. A link says where its layer is ({mirrorGo: id, rect}),
// for a menu to open beside it.
// The basics work as on a web page, all here, with no agent: links lighten or
// darken under the pointer and press in (a text link underlines), Tab reaches
// them and Enter or Space presses them, Enter in a field presses the next link
// after it (in a box for lines, input 'textarea', it starts a new line, and
// what's typed wraps inside the box), the eye in a password field shows
// what's typed, a caret drawn in a field blinks (and the field takes focus when you click through to it), and
// a spinner (a circle with an arc, or a dashed one) spins.
// Opened over another screen (<meta name="mirror-overlay" content="sheet",
// "modal" or "menu:x,y,w,h">), the page is see-through and the frame sits at
// the bottom, in the middle, or beside that layer, at its design width (a
// sheet as wide as a screen). A click outside it, or Escape, asks to close it
// ('mirror-outside').
// A comment opens from its point so that it always touches it: to the right and
// up, or to the left when there's no room on the right, and down near the top
// (flip). The pin and its box point with the same corner.
const frameComments = `{let on=false,pins=[],names=null,base=null,up=0,chosen=[],links=new Set(),fields=new Map();const asked=new Set(),marks=[],ls=document.createElement('style');
const root=()=>document.querySelector('[data-preview-root]'),layer=document.createElement('div'),box=document.createElement('div');
layer.style.cssText='position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647';
box.style.cssText='position:absolute;display:none;pointer-events:none;box-shadow:0 0 0 1.5px #0d99ff;border-radius:2px';
const tag=document.createElement('div'),tagName=document.createElement('span'),tagKey=document.createElement('span');
tag.style.cssText='position:absolute;display:none;align-items:center;gap:4px;height:18px;max-width:240px;padding:0 6px;box-sizing:border-box;border-radius:4px;background:#0d99ff;color:#fff;font:500 11px/18px system-ui,sans-serif;-webkit-font-smoothing:antialiased;white-space:nowrap;pointer-events:none';
tagName.style.cssText='overflow:hidden;text-overflow:ellipsis';tagKey.style.cssText='flex:none;opacity:.72';tagKey.textContent='↑';tag.append(tagName,tagKey);
layer.append(box,tag,ls);document.body.append(layer);
const ov=(document.querySelector('meta[name=mirror-overlay]')||{}).content||'';
if(ov){const[k,a='']=ov.split(':'),at=a.split(',').map(Number),os=document.createElement('style');os.textContent='html,body{background:transparent!important}';layer.append(os);const put=()=>{const s=document.querySelector('.frame-layout:not(.nested)');if(!s)return;const st=s.style;if(k!=='sheet'&&s.dataset.mirrorWidth)Object.assign(st,{width:s.dataset.mirrorWidth+'px',minWidth:'0',maxWidth:'calc(100vw - 16px)'});Object.assign(st,{position:'fixed',maxHeight:'100vh',overflow:'auto'});if(k==='sheet')Object.assign(st,{left:'0',right:'0',bottom:'0',top:'auto'});else if(k==='modal')Object.assign(st,{left:'0',right:'0',top:'50%',translate:'0 -50%',marginInline:'auto'});else{const W=s.offsetWidth,H=s.offsetHeight,[x,y,w,h]=at.length===4&&at.every(Number.isFinite)?at:[8,8,0,0];let L=x+W>innerWidth-8?x+w-W:x,T=y+h+6;if(T+H>innerHeight-8&&y-6-H>=8)T=y-6-H;Object.assign(st,{left:Math.max(8,Math.min(L,innerWidth-W-8))+'px',top:Math.max(8,T)+'px',margin:'0'})}};put();addEventListener('mirrorupdate',put);addEventListener('resize',put);addEventListener('load',put);addEventListener('keydown',e=>{if(!on&&e.key==='Escape'){e.preventDefault();parent.postMessage('mirror-outside','*')}})}
const pick=e=>{const r=root(),t=e.target instanceof Element&&e.target.closest('[id]');return t&&r&&r.contains(t)&&!layer.contains(t)?t:null};
const isSet=v=>!!v&&v!=='none';
const even=s=>{if(isSet(s.rotate)&&parseFloat(s.rotate.split(' ').pop()))return false;const m=s.transform,n=isSet(m)?m.slice(m.indexOf('(')+1,-1).split(',').map(Number):[];return n.length>6?[1,2,3,4,6,7,8,9,11].every(i=>!n[i]):!n[1]&&!n[2]};
const holds=s=>[s.transform,s.translate,s.rotate,s.scale,s.filter,s.backdropFilter,s.perspective].some(isSet)||/paint|layout|strict|content/.test(s.contain||'')||/transform|filter|perspective/.test(s.willChange||'');
const showing=el=>{if(!el.getClientRects().length)return null;const R=el.getBoundingClientRect(),up=[];for(let p=el;p&&p!==document.body;p=p.parentElement)up.push([p,getComputedStyle(p)]);let l=R.left,t=R.top,r=R.right,b=R.bottom,wait=null,bent=-1;up.forEach(([,s],i)=>{if(!even(s))bent=i});for(let i=1;i<up.length;i++){const[c,cs]=up[i-1],[p,s]=up[i];if(!wait){if(cs.position==='fixed')wait='fixed';else if(cs.position==='absolute')wait=c.offsetParent||'none'}if(wait==='fixed'?holds(s):wait===p)wait=null;if(wait||i<=bent||s.display==='inline'||s.display==='contents')continue;const X=s.overflowX!=='visible',Y=s.overflowY!=='visible';if(!X&&!Y)continue;const q=p.getBoundingClientRect(),k=p.offsetWidth?q.width/p.offsetWidth:1,x=q.left+p.clientLeft*k,y=q.top+p.clientTop*k;if(X){l=Math.max(l,x);r=Math.min(r,x+p.clientWidth*k)}if(Y){t=Math.max(t,y);b=Math.min(b,y+p.clientHeight*k)}}const w=r-l,h=b-t;return w<0||h<0||!w&&R.width||!h&&R.height?null:{left:l,top:t,width:w,height:h}};
const place=(el,s,r=showing(el))=>{if(!r)return null;s.left=r.left+scrollX+'px';s.top=r.top+scrollY+'px';return r};
const parentOf=el=>{const r=root();if(!r||el===r)return null;const p=el.parentElement&&el.parentElement.closest('[id]');return p&&r.contains(p)?p:null};
const label=(el,r)=>{const t=tag.style,n=names&&names[el.id];if(!n){t.display='none';if(names&&!asked.has(el.id)){asked.add(el.id);parent.postMessage('mirror-unnamed','*')}return}tagName.textContent=n;tagKey.style.display=parentOf(el)?'':'none';t.display='flex';const inside=r.top<22;t.top=(inside?r.top+4:r.top-22)+scrollY+'px';t.left=Math.max(4,Math.min(r.left+(inside?4:0),innerWidth-tag.offsetWidth-4))+scrollX+'px'};
const outline=el=>{const s=box.style,r=el&&on&&place(el,s);if(!r){s.display='none';tag.style.display='none';return}s.width=r.width+'px';s.height=r.height+'px';s.display='block';label(el,r)};
const target=()=>{let t=base;for(let i=0;i<up&&t;i++){const p=parentOf(t);if(!p){up=i;break}t=p}return t};
const linked=t=>{const r=root();let el=t instanceof Element?t:null;while(el&&r&&r.contains(el)){if(el.id&&links.has(el.id))return el;el=el.parentElement}return null};
const kept=new WeakMap(),fieldOf=t=>{let el=t instanceof Element?t:null;while(el&&el!==document.body){if(el.id&&fields.has(el.id))return el;el=el.parentElement}return null};
const lum=c=>{if(!/^rgba?\\(/.test(c))return null;const m=c.match(/[\\d.]+/g);if(m.length>3&&+m[3]===0)return null;const[r,g,b]=m.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const inks=F=>{const r=root(),n=new Set();if(!r)return n;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const e=t.parentElement;if(t.nodeValue.trim()&&e&&!F.some(f=>f.contains(e)))n.add(getComputedStyle(e).color)}return n};
const ink=(cs,T)=>{let b=null;for(let el=T;el&&b===null;el=el.parentElement)b=lum(getComputedStyle(el).backgroundColor);b??=1;let best='',most=0;for(const c of cs){const l=lum(c);if(l===null)continue;const k=(Math.max(l,b)+.05)/(Math.min(l,b)+.05);if(k>most){most=k;best=c}}return best};
const alpha=c=>{const m=c.match(/[\\d.]+/g);return m&&m.length>3?+m[3]:1};
const tone=el=>{for(let p=el;p;p=p.parentElement){const c=getComputedStyle(p).backgroundColor,l=lum(c);if(l!==null&&alpha(c)>=.5)return l}return 1};
const bar=el=>!el.children.length&&!el.textContent.trim()&&!el.hasAttribute('data-mirror-field')&&el.offsetWidth>0&&el.offsetWidth<=2&&el.offsetHeight>=8&&el.offsetHeight<=48&&lum(getComputedStyle(el).backgroundColor)!==null;
const near=F=>{const r=root(),f=F.getBoundingClientRect();let best=null,most=1e9;if(!r)return null;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const e=t.parentElement;if(!t.nodeValue.trim()||!e||F.contains(e))continue;const cs=getComputedStyle(e);if(parseFloat(cs.fontSize)>18)continue;const b=e.getBoundingClientRect(),d=Math.abs(b.top+b.height/2-f.top-f.height/2)+(+cs.fontWeight>400?40:0);if(d<most){most=d;best=cs}}return best};
const spinner=s=>{const w=+s.getAttribute('width'),h=+s.getAttribute('height'),c=s.querySelectorAll('circle'),p=s.querySelectorAll('path');if(!(w>0&&w<=64&&Math.abs(w-h)<=1)||c.length>2||p.length>1)return false;return p.length===1&&c.length>0&&/^M[^A-Za-z]+[Aa][^A-Za-z]+$/.test((p[0].getAttribute('d')||'').trim())||[...c].some(x=>(x.getAttribute('stroke-dasharray')||'none')!=='none')};
const eye=F=>{const w=F.children.length?F:F.parentElement;if(!w)return null;const s=[...w.querySelectorAll('svg')].filter(s=>!spinner(s)&&(w===F||F.compareDocumentPosition(s)&4)).pop();if(!s)return null;const b=s.parentElement;return b!==w&&!b.textContent.trim()&&b.offsetWidth<=48&&b.offsetHeight<=48?b:s};
const shown=new Set(),MARKS=['data-mirror-link','data-mirror-eye','data-mirror-box','data-mirror-caret','data-mirror-shown','data-mirror-spin'];let woke=false;
const basics=()=>{const r=root(),now=new Map(),put=(el,a,v='')=>{(now.get(el)||now.set(el,new Set()).get(el)).add(a);if(el.getAttribute(a)!==v)el.setAttribute(a,v)},press=(el,a,v)=>{const was=el.hasAttribute(a);put(el,a,v);if(!was){el.tabIndex=0;el.setAttribute('role','button');el.style.setProperty('--mirror-wash',tone(el)<.4?'rgb(255 255 255/.08)':'rgb(0 0 0/.05)')}};if(!on&&r&&(links.size||fields.size)){for(const id of links){const el=document.getElementById(id);if(!el)continue;let k=el.getAttribute('data-mirror-link');if(!k){const cs=getComputedStyle(el);k=lum(cs.backgroundColor)!==null||cs.backgroundImage!=='none'?(tone(el)<.4?'dark':'light'):el.querySelector('svg,img,[style*=background]')?'wash':'text'}press(el,'data-mirror-link',k)}for(const s of r.querySelectorAll('svg'))if(spinner(s))put(s,'data-mirror-spin');for(const[id,f]of fields){const F=document.getElementById(id);if(!F)continue;put(F,'data-mirror-box');if(shown.has(id))put(F,'data-mirror-shown');for(const el of F.querySelectorAll('div,span'))if(bar(el))put(el,'data-mirror-caret');const y=f.input==='password'&&eye(F);if(!y||y.closest('[data-mirror-link]'))continue;press(y,'data-mirror-eye',id);y.setAttribute('aria-label','Show password');y.setAttribute('aria-pressed',String(shown.has(id)))}}for(const el of document.querySelectorAll(MARKS.map(m=>'['+m+']').join(','))){const k=now.get(el);for(const m of MARKS)if(el.hasAttribute(m)&&!(k&&k.has(m)))el.removeAttribute(m);if(!el.hasAttribute('data-mirror-link')&&!el.hasAttribute('data-mirror-eye')&&el.style.getPropertyValue('--mirror-wash')){for(const a of['tabindex','role','aria-label','aria-pressed'])el.removeAttribute(a);el.style.removeProperty('--mirror-wash')}}};
const peek=y=>{const id=y.getAttribute('data-mirror-eye'),F=document.getElementById(id);if(!F)return;if(!shown.delete(id))shown.add(id);F.toggleAttribute('data-mirror-shown',shown.has(id));y.setAttribute('aria-pressed',String(shown.has(id)))};
const wake=()=>{if(woke||on||!fields.size)return;woke=true;if(!document.hasFocus())return;for(const id of fields.keys()){const F=document.getElementById(id),T=F&&(F.matches('[data-mirror-field]')?F:F.querySelector('[data-mirror-field]'));if(T&&F.querySelector('[data-mirror-caret]')){caret(T);return}}};
const follow=l=>{unhint();const r=l.getBoundingClientRect();parent.postMessage({mirrorGo:l.id,rect:[r.left,r.top,r.width,r.height]},'*')};
const unfield=T=>{const k=kept.get(T);if(!k)return;kept.delete(T);if(document.activeElement===T)T.blur();if(k.made){T.remove();return}T.removeAttribute('contenteditable');delete T.dataset.mirrorField;delete T.dataset.ph;T.style.cssText=k.css;T.innerHTML=k.html};
const typing=()=>{const all=[...fields.keys()].map(i=>document.getElementById(i)).filter(Boolean);let c=null;for(const F of all){let T=F.matches('[data-mirror-field]')?F:F.querySelector('[data-mirror-field]');if(on){if(T)unfield(T);continue}const f=fields.get(F.id);if(!T){const at=f.text&&document.getElementById(f.text),w=document.createTreeWalker(at&&F.contains(at)?at:F,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode())&&!t.nodeValue.trim());T=t&&t.parentElement;if(T){kept.set(T,{html:T.innerHTML,css:T.style.cssText});T.dataset.ph=T.textContent.trim()}else{T=document.createElement('span');const n=near(F);if(n)for(const k of['fontFamily','fontSize','lineHeight','letterSpacing'])T.style[k]=n[k];F.insertBefore(T,[...F.children].find(bar)||F.firstChild);kept.set(T,{made:1})}const cs=getComputedStyle(T);T.style.setProperty('--mirror-ph',cs.color);T.style.minWidth=Math.max(1,T.offsetWidth)+'px';T.style.minHeight=T.offsetHeight+'px';if(f.input==='textarea'){const a=F.getBoundingClientRect(),b=T.getBoundingClientRect(),k=F.offsetWidth?a.width/F.offsetWidth:1;T.style.whiteSpace='pre-wrap';T.style.maxWidth=(a.right+a.left-2*b.left)/k+'px';T.style.maxHeight=(a.bottom+a.top-2*b.top)/k+'px'}if(cs.position==='static')T.style.position='relative';c??=inks(all);const v=ink(c,T);if(v)T.style.color=v;T.spellcheck=false;try{T.contentEditable='plaintext-only'}catch{T.contentEditable='true'}T.textContent=''}T.dataset.mirrorField=f.input;if(document.activeElement!==T&&T.textContent!==f.value)T.textContent=f.value}};
const caret=T=>{T.focus();const r=document.createRange();r.selectNodeContents(T);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)};
addEventListener('input',e=>{const T=e.target instanceof Element&&e.target.closest('[data-mirror-field]'),F=T&&fieldOf(T);if(!F)return;let v=T.dataset.mirrorField==='textarea'?T.textContent:T.textContent.replace(/\\n/g,'');if(!v&&T.innerHTML)T.textContent='';const f=fields.get(F.id);if(f)f.value=v;parent.postMessage({mirrorField:{layer:F.id,value:v.slice(0,500)}},'*')});
addEventListener('keydown',e=>{if(on||!(e.target instanceof Element))return;const t=e.target;if(e.key==='Enter'&&t.closest('[data-mirror-field]:not([data-mirror-field=textarea])')){e.preventDefault();const F=fieldOf(t),n=F&&[...links].map(i=>document.getElementById(i)).filter(l=>l&&F.compareDocumentPosition(l)&4).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1)[0];if(n&&!e.isComposing&&!e.repeat)follow(n);return}if(e.key!=='Enter'&&e.key!==' '||e.repeat)return;const y=t.closest('[data-mirror-eye]'),l=!y&&t.matches('[data-mirror-link]')&&t;if(!y&&!l)return;e.preventDefault();e.stopPropagation();if(y)peek(y);else follow(l)},true);
const hints=[],unhint=()=>{for(const h of hints.splice(0))h.remove()};
const hint=()=>{unhint();const still=matchMedia('(prefers-reduced-motion:reduce)').matches;for(const id of[...links,...fields.keys()]){const el=document.getElementById(id);if(!el)continue;const h=layer.insertBefore(document.createElement('div'),box),s=h.style;h.dataset.mirrorHint='';const r=place(el,s);if(!r.width||!r.height){h.remove();continue}const cs=getComputedStyle(el),k=el.offsetWidth?r.width/el.offsetWidth:1;s.width=r.width+'px';s.height=r.height+'px';s.borderRadius=['TopLeft','TopRight','BottomRight','BottomLeft'].map(c=>{const v=cs['border'+c+'Radius'];return v.endsWith('%')?v:(parseFloat(v)*k||0)+'px'}).join(' ');hints.push(h);if(still)setTimeout(()=>h.remove(),800);else h.animate([{opacity:0,easing:'cubic-bezier(.32,.72,0,1)'},{opacity:1,offset:.1},{opacity:1,offset:.6,easing:'cubic-bezier(.4,0,1,1)'},{opacity:0}],{duration:1000,fill:'forwards'}).onfinish=()=>h.remove()}};
const hover=t=>{if(t!==base){base=t;up=0}outline(t&&target())};
const climb=d=>{if(!on||!base)return;up=Math.max(0,up+d);outline(target())};
const css=document.createElement('style');css.textContent='[data-mirror-field]{outline:0;cursor:text;white-space:pre;overflow:hidden;max-inline-size:100%}[data-mirror-field]:empty::before{content:attr(data-ph);position:absolute;inset:0;padding:inherit;display:inherit;flex-direction:inherit;align-items:inherit;justify-content:inherit;color:var(--mirror-ph);text-align:inherit;white-space:pre;overflow:hidden;pointer-events:none;-webkit-text-security:none}[data-mirror-field=textarea],[data-mirror-field=textarea]:empty::before{white-space:pre-wrap;overflow-wrap:anywhere}[data-mirror-field=password]{-webkit-text-security:disc}[data-mirror-shown] [data-mirror-field=password],[data-mirror-field=password][data-mirror-shown]{-webkit-text-security:none}[data-mirror-link],[data-mirror-eye]{transition:filter 150ms ease,background-color 150ms ease,scale 150ms ease-out}@media (hover:hover){[data-mirror-link=dark]:hover{filter:brightness(1.15)}[data-mirror-link=light]:hover{filter:brightness(.95)}[data-mirror-link=text]:hover{text-decoration:underline;text-underline-offset:.2em}[data-mirror-link=wash]:hover,[data-mirror-eye]:hover{background-color:var(--mirror-wash)}}[data-mirror-link=dark]:active,[data-mirror-link=light]:active{scale:.98}[data-mirror-eye],[data-mirror-eye] *{cursor:pointer!important}[data-mirror-caret]{animation:mirror-blink 1.06s steps(1,end) infinite}[data-mirror-box]:focus-within [data-mirror-caret]{visibility:hidden}[data-mirror-spin]{animation:mirror-spin .8s linear infinite}@keyframes mirror-blink{50%{opacity:0}}@keyframes mirror-spin{to{rotate:360deg}}@media (prefers-reduced-motion:reduce){[data-mirror-link],[data-mirror-eye]{transition:none}[data-mirror-caret],[data-mirror-spin]{animation:none}}[data-mirror-hint]{position:absolute;pointer-events:none;background:rgb(13 153 255/.2);box-shadow:0 0 0 1.5px #0d99ff}[data-mirror-pin]{position:absolute;display:grid;place-items:center;min-width:28px;height:28px;margin:0;padding:0 9px;box-sizing:border-box;border:0;border-radius:14px 14px 14px 4px;background:rgb(23 23 23/.8);-webkit-backdrop-filter:blur(16px) saturate(1.6);backdrop-filter:blur(16px) saturate(1.6);color:#fafafa;font:600 12px/1 system-ui,sans-serif;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;box-shadow:inset 0 1px 0 rgb(255 255 255/.14),inset 0 0 0 1px rgb(255 255 255/.08),0 0 0 .5px rgb(0 0 0/.3),0 4px 12px rgb(0 0 0/.22);cursor:pointer;translate:0 -100%;transform-origin:bottom left;transition:scale 160ms cubic-bezier(.32,.72,0,1)}[data-mirror-pin][data-fx]{translate:-100% -100%;border-radius:14px 14px 4px 14px;transform-origin:bottom right}[data-mirror-pin][data-fy]{translate:0 0;border-radius:4px 14px 14px 14px;transform-origin:top left}[data-mirror-pin][data-fx][data-fy]{translate:-100% 0;border-radius:14px 4px 14px 14px;transform-origin:top right}[data-mirror-pin]:hover{scale:1.12}[data-mirror-pin]:active{scale:1.02}[data-mirror-pin][data-state=sent]{color:#a3a3a3}[data-mirror-pin][data-state=resolved]{padding:0;color:#fff;background:linear-gradient(180deg,rgb(255 255 255/.16),rgb(255 255 255/0) 55%),rgb(18 150 78/.86);box-shadow:inset 0 1px 0 rgb(255 255 255/.34),inset 0 0 0 1px rgb(255 255 255/.14),0 0 0 .5px rgb(0 50 25/.4),0 4px 12px rgb(0 70 35/.25);transition:scale 160ms cubic-bezier(.32,.72,0,1),background-color 240ms cubic-bezier(.4,0,.2,1),box-shadow 240ms cubic-bezier(.4,0,.2,1),color 240ms cubic-bezier(.4,0,.2,1)}[data-mirror-pin] svg{display:block}[data-mirror-pin][data-active],[data-mirror-pin][data-out]{visibility:hidden}[data-mirror-pin]:focus-visible{outline:2px solid #0d99ff;outline-offset:3px}@media (prefers-reduced-motion:reduce){[data-mirror-pin],[data-mirror-pin][data-state=resolved]{transition:none}}';layer.append(css);
const at=(el,c)=>{const r=el.getBoundingClientRect(),f=Array.isArray(c.at)?c.at:[0,0];return[r.left+f[0]*r.width,r.top+f[1]*r.height]};
const pointOf=c=>{const el=document.getElementById(c.node),R=!el&&root()?.getBoundingClientRect();if(!el&&!R)return null;if(el)return[...at(el,c),false];const s=Array.isArray(c.spot)&&c.spot.length===2&&c.spot.every(Number.isFinite)?c.spot:null;return s?[R.left+s[0]*R.width,R.top+s[1]*R.height,true]:[R.left+12,R.top+12,true]};
let fol=null,said='',want=null;const tell=()=>{const P=fol&&pointOf(fol),k=P?P[0]+','+P[1]:'';if(!P||k===said)return;said=k;parent.postMessage({mirrorPoint:{id:fol.id,point:[P[0],P[1]]}},'*')};
const aim=()=>{if(!want)return;const p=[...layer.querySelectorAll('[data-mirror-pin]:not([data-leaving])')].find(p=>p.dataset.mirrorPin===want);if(!p)want=null;else if(!p.hasAttribute('data-active')){want=null;p.focus({preventScroll:true})}};
const seen=t=>{const f=document.querySelector('.frame-layout:not(.nested)'),R=root()?.getBoundingClientRect(),k=Number(/scale\\(([\\d.]+)\\)/.exec(f?.style.transform||'')?.[1])||1,r=t.getBoundingClientRect(),n=v=>Math.round(v/k);return{frame:R?n(R.width):null,design:Number(f?.dataset.mirrorWidth)||null,scale:Math.round(k*1000)/1000,layer:[n(r.width),n(r.height)]}};
const spot=(x,y)=>{const R=root()?.getBoundingClientRect();return R&&R.width&&R.height?[(x-R.left)/R.width,(y-R.top)/R.height]:null};
const flip=(x,y)=>{const W=document.documentElement.scrollWidth;return[x+328>W&&x>W/2,y<112]};
let saidGone='';const draw=()=>{const old=new Map(),keep=new Set(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;for(const p of layer.querySelectorAll('[data-mirror-pin]:not([data-leaving])'))old.set(p.dataset.mirrorPin,p);const gone=[];for(const c of pins){const P=pointOf(c);if(!P)continue;const[x,y,lost]=P;if(lost)gone.push(c.id);let p=old.get(c.id);if(!p){p=document.createElement('button');p.type='button';p.dataset.mirrorPin=c.id;p.dataset.state=c.state;layer.append(p)}keep.add(c.id);p.toggleAttribute('data-gone',lost);const ly=!lost&&document.getElementById(c.node),sh=ly&&showing(ly);p.toggleAttribute('data-out',!!ly&&!(sh&&x>=sh.left-1&&x<=sh.left+sh.width+1&&y>=sh.top-1&&y<=sh.top+sh.height+1));const n=String(c.n),L=x+scrollX+'px',T=y+scrollY+'px';if(p.dataset.state!==c.state)p.dataset.state=c.state;const done=c.state==='resolved',k=done?'done':n;if(p.dataset.k!==k){p.dataset.k=k;if(done)p.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';else p.textContent=n;p.setAttribute('aria-label','Comment '+n+(done?', done':''))}if(p.hasAttribute('data-active')!==!!c.active)p.toggleAttribute('data-active',!!c.active);const[fx,fy]=flip(x+scrollX,y+scrollY);p.toggleAttribute('data-fx',fx);p.toggleAttribute('data-fy',fy);if(p.style.left!==L)p.style.left=L;if(p.style.top!==T)p.style.top=T;if(c.glow&&!still){const b=getComputedStyle(p).boxShadow;const g=a=>({boxShadow:'inset 0 0 10px rgb(255 255 255/'+.5*a+'),inset 0 0 0 1px rgb(255 255 255/'+.4*a+'),'+b,easing:'cubic-bezier(.37,0,.63,1)'});p.animate([g(0),{...g(1),offset:.35},g(0)],{duration:900})}}for(const[id,p]of old){if(keep.has(id))continue;if(!pins.some(c=>c.id===id)&&!p.hasAttribute('data-active')&&!still){p.setAttribute('data-leaving','');p.style.pointerEvents='none';p.animate([{scale:1,opacity:1},{scale:.4,opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>p.remove()}else p.remove()}let i=0;for(const id of chosen){const el=document.getElementById(id),r=el&&showing(el);if(!r)continue;const m=marks[i]||(marks[i]=layer.insertBefore(document.createElement('div'),box));m.style.cssText='position:absolute;pointer-events:none;box-shadow:0 0 0 1.5px #0d99ff;border-radius:2px';place(el,m.style,r);m.style.width=r.width+'px';m.style.height=r.height+'px';i++}for(;i<marks.length;i++)marks[i].style.display='none';const g=gone.join();if(g!==saidGone){saidGone=g;parent.postMessage({mirrorGone:gone},'*')}aim();tell()};let q=0;const later=()=>{q||=requestAnimationFrame(()=>{q=0;draw()})};addEventListener('message',e=>{const b=e.source===parent&&e.data&&e.data.mirrorScrollBy;if(Number.isFinite(b))scrollBy({top:b,behavior:'instant'})});
addEventListener('message',e=>{const d=e.source===parent&&e.data&&e.data.mirrorComments;if(!d)return;on=!!d.on;pins=Array.isArray(d.pins)?d.pins:[];const fo=d.follow&&typeof d.follow.node==='string'&&Number.isFinite(d.follow.id)?d.follow:null;if(fo?.id!==fol?.id)said='';fol=fo;chosen=Array.isArray(d.chosen)?d.chosen.filter(x=>typeof x==='string'):[];links=new Set(Array.isArray(d.links)?d.links.filter(x=>typeof x==='string'&&/^[\\w:-]{1,80}$/.test(x)):[]);fields=new Map((Array.isArray(d.fields)?d.fields:[]).filter(f=>f&&typeof f.layer==='string'&&/^[\\w:-]{1,80}$/.test(f.layer)).map(f=>[f.layer,{input:f.input==='password'||f.input==='textarea'?f.input:'text',value:typeof f.value==='string'?f.value.slice(0,500):'',text:typeof f.text==='string'?f.text:''}]));ls.textContent=(links.size?[...links].map(i=>'[id="'+i+'"],[id="'+i+'"] *').join(',')+'{cursor:pointer}':'')+(fields.size?[...fields.keys()].map(i=>'[id="'+i+'"],[id="'+i+'"] *').join(',')+'{cursor:text}':'');names=d.names&&typeof d.names==='object'?d.names:null;document.documentElement.style.cursor=on?'crosshair':'';if(on||!links.size&&!fields.size)unhint();typing();basics();wake();if(!on){base=null;up=0;outline(null)}else if(base&&base.isConnected)outline(target());draw();if(d.seq)requestAnimationFrame(()=>parent.postMessage({mirrorDrawn:d.seq},'*'))});
let mv=0,me;addEventListener('pointermove',e=>{if(!on)return;me=e;mv||=requestAnimationFrame(()=>{mv=0;if(!on)return;if(me.target instanceof Element&&me.target.closest('[data-mirror-pin]'))outline(null);else hover(pick(me))})},{passive:true});
addEventListener('click',e=>{const p=e.target instanceof Element&&e.target.closest('[data-mirror-pin]');if(p){e.preventDefault();e.stopPropagation();const r=p.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;const fx=p.hasAttribute('data-fx'),fy=p.hasAttribute('data-fy');parent.postMessage({mirrorPin:{id:p.dataset.mirrorPin,rect:[fx?r.right-w:r.left,fy?r.top:r.bottom-h,w,h],flip:[fx,fy],key:document.activeElement===p&&p.matches(':focus-visible')}},'*');return}if(!on){if(ov&&!(root()&&root().contains(e.target))){e.preventDefault();parent.postMessage('mirror-outside','*');return}const y=e.target instanceof Element&&e.target.closest('[data-mirror-eye]');if(y){e.preventDefault();peek(y);return}const F=fieldOf(e.target);if(F){const T=F.querySelector('[data-mirror-field]')||(F.matches('[data-mirror-field]')?F:null);if(T&&!T.contains(e.target))caret(T);return}const l=linked(e.target);if(l){e.preventDefault();follow(l)}else if(links.size||fields.size)hint();return}e.preventDefault();e.stopPropagation();const hit=pick(e),t=hit&&hit===base?target():hit;if(!t)return;outline(t);const r=t.getBoundingClientRect();parent.postMessage({mirrorPick:{node:t.id,rect:[r.left,r.top,r.width,r.height],point:[e.clientX,e.clientY],spot:spot(e.clientX,e.clientY),seen:seen(t),flip:flip(e.clientX+scrollX,e.clientY+scrollY),text:(t.innerText||'').trim().slice(0,300),html:mirrorFits.plain(t).slice(0,4000),name:names&&names[t.id]||'',shift:e.shiftKey}},'*')},true);addEventListener('mousedown',e=>{if(on?e.shiftKey:e.target instanceof Element&&e.target.closest('[data-mirror-eye]'))e.preventDefault()},true);
addEventListener('keydown',e=>{if(!on)return;if(e.key==='Escape'){e.preventDefault();parent.postMessage('mirror-comment','*')}else if((e.key==='ArrowUp'||e.key==='ArrowDown')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable=true]')){e.preventDefault();climb(e.key==='ArrowUp'?1:-1)}});
addEventListener('message',e=>{const d=e.source===parent&&e.data&&e.data.mirrorClimb;if(d)climb(d>0?1:-1)});
addEventListener('message',e=>{const d=e.source===parent&&e.data&&e.data.mirrorFocus;if(typeof d==='string'){want=d;aim()}});
{let t=0;addEventListener('scroll',()=>{t||=requestAnimationFrame(()=>{t=0;tell()})},{passive:true})}
{let n=0;document.addEventListener('scroll',e=>{if(e.target===document||!(pins.length||chosen.length||fol||on))return;n||=requestAnimationFrame(()=>{n=0;if(on&&base&&base.isConnected)outline(target());draw()})},{capture:true,passive:true})}
addEventListener('mirrorupdate',()=>{typing();basics();draw();if(on&&me)hover(pick({target:document.elementFromPoint(me.clientX,me.clientY)}))});
addEventListener('resize',later);addEventListener('load',later);new ResizeObserver(later).observe(document.body)}`;
// Edits, put into the preview without loading it again.
const frameUpdates = `{const{update}=${frameUpdate}();addEventListener('message',e=>{const d=e.source===parent&&e.data&&e.data.mirrorUpdate;if(d)update(d)})}`;
export const scriptHash = (code) => "'sha256-" + createHash('sha256').update(code).digest('base64') + "'";
// A window narrower than the design. First, so that the others see it fitted.
const frameFits = `const mirrorFits=${frameNarrow}();{const{fit,edited}=mirrorFits;fit();addEventListener('mirrorupdate',edited);addEventListener('resize',()=>fit());addEventListener('load',()=>fit(true));document.fonts.addEventListener('loadingdone',()=>fit(true));new ResizeObserver(()=>fit()).observe(document.documentElement)}`;
// Which layers are fields and buttons, when the page asks (it does for every
// frame it shows). Once as the frame opens, before its fields are made
// live, then after each edit, keeping what was found before that's still there.
const frameDetects = `{const D=(${frameDetect.replace(/^\s*\/\/.*\n/gm, '').replace(/^\s+/gm, '')})();let want=false,names=null,last='',was=[];
const run=()=>{const r=document.querySelector('[data-preview-root]');if(!want||!r)return;const msg={buttons:[],fields:[]},seen=new Set();
for(const v of D.detect(r,names).found){if(!v.el.id||v.kind==='eye')continue;seen.add(v.el.id);if(v.kind==='button')msg.buttons.push(v.el.id);else msg.fields.push({layer:v.el.id,input:v.kind==='password'?'password':v.lines?'textarea':'text',...(v.text?{text:v.text}:{})})}
for(const f of was)if(!seen.has(f.layer)&&document.getElementById(f.layer))msg.fields.push(f);was=msg.fields;
const k=JSON.stringify(msg);if(k!==last){last=k;parent.postMessage({mirrorDetected:msg},'*')}};
addEventListener('message',e=>{const d=e.source===parent&&e.data&&e.data.mirrorDetect;if(!d)return;want=true;names=d.names&&typeof d.names==='object'?d.names:null;last='';run()});
addEventListener('mirrorupdate',()=>setTimeout(run))}`;
const frameScript = [frameFits, frameKeys, frameComments, frameUpdates, frameDetects].join('\n');
export const frameKeyHash = scriptHash(frameScript);

// Paper exports shader layers as components from @paper-design/shaders-react,
// with an import line above the JSX. The preview mounts the same components
// with /shader-runtime.js, so shaders animate in the browser like in Paper.
const SHADER_PACKAGE = '@paper-design/shaders-react';
// The page swaps this tag for the inlined runtime (see web/src/frame-runtime.js).
export const RUNTIME_TAG = '<script src="/shader-runtime.js" data-mirror-runtime defer></script>';
const MAX_SHADERS = 12;
// The shaders in the version of that package the preview ships (a test checks
// the list). Paper can add one before the preview has it: that layer is shown
// as Paper's picture of it, like anything else the preview can't draw.
export const SHADERS = new Set(('ColorPanels Dithering DotGrid DotOrbit FlutedGlass GemSmoke GodRays GrainGradient HalftoneCmyk HalftoneDots '
  + 'Heatmap ImageDithering LensDistortion LiquidMetal MeshGradient Metaballs NeuroNoise PaperTexture PerlinNoise PulsingBorder SimplexNoise '
  + 'SmokeRing Spiral StaticMeshGradient StaticRadialGradient Swirl Voronoi Warp Water Waves').split(' '));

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
// The only hosts on the internet a preview loads from.
export const PREVIEW_HOSTS = [FONT_HOST, ...IMAGE_SOURCES.split(' ').filter((source) => source.startsWith('https://'))].map((source) => new URL(source).host);

// What a preview may load and run. It's the same for every frame: it can't change
// once a preview is loaded, and edits are put into the one on screen, which may
// then need other fonts, or the shaders' script.
const runtimeIn = (runtimeHash) => (/^'sha256-[\w+/=]+'$/.test(runtimeHash ?? '') ? ' ' + runtimeHash : '');
const frameCsp = ({ runtimeHash, localFonts } = {}) => `default-src 'none'; script-src ${frameKeyHash}${runtimeIn(runtimeHash)}; style-src 'unsafe-inline' ${FONT_HOST}; `
  + `font-src ${FONT_HOST}${localFonts ? ' ' + localFonts.origin : ''}; img-src ${IMAGE_SOURCES}; base-uri 'none'; form-action 'none'`;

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
// from Bunny in one stylesheet (family=geist:400,700|jetbrains-mono:400i), which
// comes after the frame, so that a slow answer doesn't hold it up. Bunny only has
// weights in hundreds, so 450 asks for 400 and 500.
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
  let installed = '';
  let online = '';
  if (faces.size) {
    installed = '<style data-mirror-fonts>' + [...faces.values()].map((face) => {
      const [low, high] = face.weights;
      return `@font-face{font-family:${cssString(face.family)};src:url(${cssString(local.url(face))}) format("${face.format}");`
        + `font-weight:${low === high ? low : `${low} ${high}`};font-style:${face.italic ? 'italic' : 'normal'};font-display:swap}`;
    }).join('') + '</style>';
  }
  if (remote.length) {
    online = `<link rel="stylesheet" href="${FONT_HOST}/css?family=${encodeURIComponent(remote.join('|')).replace(/%3A/g, ':').replace(/%2C/g, ',')}&display=swap" data-mirror-fonts>`;
  }
  return { installed, online };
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
// The host of a picture on the internet the preview leaves out (it isn't
// Paper's): the check names it, as Paper shows it there.
function outsideHost(value, options) {
  if (typeof value !== 'string' || allowedImage(value, options)) return null;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) ? url.host : null;
  } catch { return null; }
}
// Pictures a style points at (a background, a mask): the preview's rules
// load them only from where an image may come from.
const styleUrls = (style) => Object.values(style).flatMap((value) => typeof value === 'string' ? [...value.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)].map((match) => match[2]) : []);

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

// A shader layer's own style. Until the shader starts (or if WebGL is off) it
// shows its base colour, and rounded corners clip it, as in Paper.
function shaderStyle(node, props) {
  const css = nodeStyle(node);
  const base = [props.colorBack, props.colors?.[0]].find((color) => typeof color === 'string' && /^#[\da-f]{3,8}$/i.test(color));
  if (base && css.backgroundColor === undefined && css.background === undefined) css.backgroundColor = base;
  css.overflow ??= 'hidden';
  return css;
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

// Paper's picture of a layer is cut out of the canvas at twice its size: its
// padding, border, opacity and rotation are in it already, and what's outside its
// box, like a shadow, isn't. So the layer keeps its place, size, corners and shadow.
const PLACE = /^(position|top|right|bottom|left|inset\w*|translate|zIndex|(min|max)?(width|height)|aspectRatio|margin\w*|flex\w*|order|(align|justify|place)Self|grid(Area|Row|Column)\w*|boxSizing|verticalAlign)$/i;
const EDGES = /^(border\w*Radius|boxShadow)$/;
function picture(id, shot, style) {
  const keep = (...names) => Object.fromEntries(Object.entries(style).filter(([name]) => names.some((pattern) => pattern.test(name))));
  const image = { srcSet: `${shot} 2x`, alt: '' };
  // Turned or scaled: the picture is as big as the turned layer, around the same middle.
  const turned = ['rotate', 'scale', 'transform'].some((name) => style[name] !== undefined && style[name] !== 'none');
  if (turned && pixels(style.width) !== undefined && pixels(style.height) !== undefined) {
    return createElement('div', { id, 'data-mirror-shot': '', style: { position: 'relative', ...keep(PLACE) } },
      createElement('img', { ...image, style: { position: 'absolute', top: '50%', left: '50%', translate: '-50% -50%', maxWidth: 'none' } }));
  }
  return createElement('img', { id, ...image, 'data-mirror-shot': '', style: { ...keep(PLACE, EDGES), display: 'block', objectFit: 'fill' } });
}

// Notes the host of a picture the preview leaves out.
const leftOut = (layout, host) => { if (host) layout.leftOut?.add(host); };

// `svg` is true inside a vector, where only SVG elements work.
function element(node, layout, svg = false) {
  if (node.type === 'JSXText') return text(node.value);
  if (node.type === 'JSXExpressionContainer') {
    const value = literal(node.expression);
    return typeof value === 'string' || typeof value === 'number' ? value : null;
  }
  if (node.type === 'JSXFragment') return createElement(Fragment, null, ...node.children.map((child) => element(child, layout, svg)));
  if (node.type !== 'JSXElement') return null;

  const { name, attributes } = node.openingElement;
  const source = name.type === 'JSXIdentifier' ? name.name : '';
  if (hiddenTags.has(source)) return null;
  const inside = (next) => node.children.map((child) => element(child, layout, next));
  // Inside a vector there's no picture to ask for (its parts aren't layers in
  // Paper): an unknown part is left out, and what it holds is still drawn.
  if (svg && !svgTags.has(source)) return createElement(Fragment, null, ...inside(true));

  const shader = svg ? undefined : layout.shaders.get(source);
  if (shader && SHADERS.has(shader) && layout.shaderCount < MAX_SHADERS) {
    layout.shaderCount++;
    const image = attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'image');
    if (image?.value) leftOut(layout, outsideHost(jsonValue(image.value), { shaderHost: true }));
    const props = shaderProps(attributes);
    return createElement('div', { style: shaderStyle(node, props), 'data-mirror-shader': shader, 'data-mirror-props': JSON.stringify(props) });
  }

  const tag = svg ? source : plainTags.get(source) ?? source;
  if (!svg && !htmlTags.has(tag) && !svgTags.has(tag)) {
    const idAttribute = attributes.find((attr) => attr.type === 'JSXAttribute' && attr.name.name === 'id');
    const nodeId = idAttribute ? literal(idAttribute.value) : undefined;
    if (typeof nodeId !== 'string' || !layout.shots) return createElement(Fragment, null, ...inside(false));
    // Something the preview can't draw: show Paper's own picture of the layer in
    // its place. The caller fetches the ones in `missing`.
    const key = nodeId + ':' + createHash('sha256').update(layout.source.slice(node.start, node.end)).digest('base64url').slice(0, 16);
    const shot = layout.shots.get(key);
    const style = shader ? shaderStyle(node, shaderProps(attributes)) : nodeStyle(node);
    if (shot) return picture(nodeId, shot, style);
    layout.missing.push({ nodeId, key });
    // Without a picture, the layer keeps its place and shows what's inside it.
    // One picture covers all of it, so nothing inside asks for its own.
    const asked = layout.missing.length;
    const children = inside(false);
    layout.missing.length = asked;
    return createElement('div', { id: nodeId, 'data-mirror-shot': '', style }, ...children);
  }
  const children = inside(svg || tag === 'svg');
  const props = Object.create(null);
  for (const attr of attributes) {
    if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue;
    const key = attr.name.name;
    // data-mirror-* and data-preview-* belong to the mirror itself (the shader runtime acts on them).
    if (!safeAttribute.test(key) || /^(on|dangerously|suppress|formAction$|is$|ref$|key$|data-(mirror|preview)-)/i.test(key)) continue;
    const value = attr.value === null ? true : literal(attr.value.expression ?? attr.value);
    if (key === 'style') {
      props.style = styles(attr.value?.expression);
      for (const url of styleUrls(props.style)) leftOut(layout, outsideHost(url, { shaderHost: true }));
    } else if (urlAttribute.test(key)) {
      if (key === 'src' && tag === 'img') {
        if (allowedImage(value)) props.src = allowedImage(value);
        else leftOut(layout, outsideHost(value));
      }
      if (svgTags.has(tag) && tag !== 'a' && ['href', 'xlinkHref'].includes(key)) {
        // Vectors may point at their own parts. Pictures in them follow the same rule as images.
        const target = typeof value === 'string' && value.startsWith('#') ? value : /^(image|feImage)$/.test(tag) ? allowedImage(value) : undefined;
        if (target) props[key] = target;
        else if (/^(image|feImage)$/.test(tag)) leftOut(layout, outsideHost(value));
      }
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
    // A screen also reaches the bottom of a taller window, instead of ending at its
    // design height (see down in planFill for what's in it).
    if (layout.screen) for (const key of ['height', 'minHeight']) {
      const high = pixels(props.style[key]);
      if (high >= SCREEN) props.style[key] = `max(${high}px, ${layout.screen})`;
    }
    // An app's screen also when it's as high as what's in it.
    if (layout.screen && layout.breakpoint && layout.height >= SCREEN && hugs(props.style.height ?? 'auto') && props.style.minHeight === undefined) props.style.minHeight = `max(0px, ${layout.screen})`;
    props['data-preview-root'] = '';
  }
  const fill = layout.plan?.get(node);
  if (fill) {
    Object.assign(props, fill.props);
    props.style = Object.assign(props.style ?? Object.create(null), fill.style);
    for (const key of Object.keys(fill.style)) if (fill.style[key] === undefined) delete props.style[key];
    if (fill.style.flexGrow !== undefined) delete props.style.flex;
  }
  if (props.style && layout.fluid) fluid(props, node, tag, layout);
  if (props.style) {
    const stack = noteFont(layout.fonts, props.style, layout.vars);
    if (stack) props.style.fontFamily = stack;
  }
  const role = layout.roles.get(node);
  if (role) props['data-mirror-layout'] = role;
  if (voidTags.has(tag)) return createElement(tag, props);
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
  if (style.padding !== undefined) {
    const parts = (typeof style.padding === 'number' ? style.padding + 'px' : String(style.padding)).trim().split(/\s+/);
    if (parts.length === 1 && pixels(parts[0]) >= FLUID_PADDING) parts.push(parts[0]);
    for (const index of parts.length === 4 ? [1, 3] : [1]) if (parts[index]) parts[index] = scaled(parts[index]);
    style.padding = parts.join(' ');
  }
  if (node === layout.root) return;
  const width = pixels(style.width);
  // 2. A full-width bar pinned at the left edge (or centered) follows the window.
  if (fullWidthBar(style, frameWidth)) style.width = '100%';
  else if (layout.top.has(node) && centeredLayer(style, frameWidth)) centerLayer(style);
  // 3. Other fixed widths keep their size when there's room and shrink when not.
  else if (width !== undefined && width >= FLUID_WIDTH && tag !== 'svg' && style.maxWidth === undefined) style.maxWidth = '100%';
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

// The same, and it may be less than 0.
const signed = (value) => pixels(value) ?? (/^-\d+(\.\d+)?px$/.test(value) ? Number.parseFloat(value) : undefined);

// Set to fill in Paper, which exports it as flex: 1 or flexGrow: 1.
function grows(style) {
  return Number(style.flexGrow ?? String(style.flex ?? '').trim().split(/\s+/)[0]) > 0;
}

function directElements(node) {
  return node.children.filter((child) => child.type === 'JSXElement');
}

// Placed by hand in the frame itself: not a full-width band, and not in the middle.
const byHand = (style, frameWidth) => ['absolute', 'fixed'].includes(style.position) && !fullWidthBar(style, frameWidth) && !centeredLayer(style, frameWidth);

// Layers placed at fixed coordinates (absolute with a pixel left or top) stay
// put when the screen narrows. A few are normal (badges, overlays); several
// mean part of the frame won't adapt.
const PINNED_LAYERS = 3;
function pinnedLayers(node, frameWidth, follows, top = true) {
  let count = 0;
  for (const child of directElements(node)) {
    const style = nodeStyle(child);
    if (['absolute', 'fixed'].includes(style.position) && (pixels(style.left) !== undefined || pixels(style.top) !== undefined)
      && !follows?.has(child) // keeps its place in proportion
      && !(top && (fullWidthBar(style, frameWidth) || centeredLayer(style, frameWidth)))) count++;
    // Inside a small fixed box (an icon, a logo) positions can't affect the layout.
    if (!(pixels(style.width) < FLUID_WIDTH)) count += pinnedLayers(child, frameWidth, follows, false);
  }
  return count;
}

// Paper (and agents drawing in it) often give layers the exact size they fill:
// a 1212px panel in a 1212px space, four 295px cards in 1180px. Sizes that add
// up to the space around them were meant to fill it, so they follow the window.
// At the design width every result is the same as the original.
const near = (a, b) => Math.abs(a - b) <= 1.5;
const hugs = (size) => /^(auto|(fit|min|max)-content)$/.test(size);
const SIDEBAR = 280; // next to something twice as wide, up to this stays fixed
function edges(style, axis) {
  const [start, end] = axis === 'x' ? ['Left', 'Right'] : ['Top', 'Bottom'];
  const parts = String(style.padding ?? 0).trim().split(/\s+/);
  const short = axis === 'x' ? [parts[3] ?? parts[1] ?? parts[0], parts[1] ?? parts[0]] : [parts[0], parts[2] ?? parts[0]];
  const pair = style[axis === 'x' ? 'paddingInline' : 'paddingBlock'];
  const both = pair === undefined ? [] : String(pair).trim().split(/\s+/);
  const size = (...values) => { const value = values.find((item) => item !== undefined); return pixels(value) ?? (Number.parseFloat(value) || 0); };
  return [size(style['padding' + start], both[0], short[0]), size(style['padding' + end], both[1], both[0], short[1])];
}
const sides = (style, axis) => sum(edges(style, axis));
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
  // node is `space` wide at the design width, and follows the window, or gives way
  // when there's no room for it.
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
        for (const kid of flow) if (!growing.includes(kid)) within(kid);
      }
    } else if (style.display !== 'grid') {
      for (const kid of flow) {
        const own = pixels(nodeStyle(kid).width);
        if (own !== undefined && near(own, inner)) { set(kid, { width: '100%' }); across(kid, own); }
        else if (own !== undefined) within(kid);
        else if (nodeStyle(kid).width === undefined && (style.display !== 'flex' || !style.alignItems || style.alignItems === 'stretch')) across(kid, inner);
      }
    }
    if (node === root) { for (const kid of kids) if (byHand(nodeStyle(kid), width)) keep(kid); return; }
    // Layers placed by hand inside it (a chart's line and labels, a bar behind
    // a row) keep their place in proportion.
    if (style.position === undefined) return;
    const placed = kids.filter((item) => !inFlow(item)).flatMap((kid) => {
      const own = nodeStyle(kid);
      const left = signed(own.left);
      if (left === undefined || own.right !== undefined) return [];
      const svg = kid.openingElement.name.name === 'svg';
      const attr = (name) => { const value = kid.openingElement.attributes.find((item) => item.name?.name === name)?.value; return value && Number.parseFloat(literal(value.expression ?? value)); };
      const size = pixels(own.width) ?? (svg ? attr('width') : undefined);
      const stretches = svg ? size >= FLUID_WIDTH && attr('viewBox') !== undefined : size > 2 && !kid.children.some((item) => item.type !== 'JSXText' || item.value.trim());
      return [{ kid, own, left, svg, size, stretches }];
    });
    // Next to a chart's lines, the space for the labels of its axis keeps its size.
    const lines = placed.find((item) => item.svg && item.stretches && item.size >= space / 2);
    const before = Math.max(0, lines?.left ?? 0);
    const after = Math.max(0, lines ? space - lines.left - lines.size : 0);
    // Where x goes, as a share of the width plus pixels.
    const place = (x) => {
      if (x <= before) return [0, x];
      if (x >= space - after) return [1, x - space];
      const share = (x - before) / (space - before - after);
      return [share, before - share * (before + after)];
    };
    const css = ([share, px]) => {
      const percent = `${+(share * 100).toFixed(4)}%`;
      const rest = +px.toFixed(3);
      return !rest ? percent : !share ? `${rest}px` : `calc(${percent} ${rest < 0 ? '-' : '+'} ${Math.abs(rest)}px)`;
    };
    for (const { kid, own, left, svg, size, stretches } of placed) {
      // A label under the middle of something stays under it, and what has a size
      // of its own (a tooltip) doesn't stick out at the end.
      const inner = space - before - after - size;
      const anchor = stretches || !size ? 0 : own.textAlign === 'center' ? size / 2 : ['right', 'end'].includes(own.textAlign) ? size
        : left > before && left - before < inner ? size * (left - before) / inner : 0;
      const [share, px] = place(left + anchor);
      const next = left ? { left: css([share, px - anchor]) } : {};
      if (left > before && px - anchor < 0) next.left = `max(${before}px, ${next.left})`; // nor at the start
      if (stretches) {
        const [end, rest] = place(left + size);
        next.width = css([end - share, rest - px]);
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
  // A fixed width that may give way (see fluid).
  function within(kid) {
    const own = pixels(nodeStyle(kid).width);
    if (own >= FLUID_WIDTH) across(kid, own);
  }
  // What's placed by hand in the frame itself (a glow, a chat button) keeps its size,
  // and its place in proportion. Close to an edge, it stays as close to that.
  function keep(kid) {
    const own = nodeStyle(kid);
    const left = signed(own.left);
    const [wide, high] = [pixels(own.width), pixels(own.height)];
    const next = {};
    if (left > FLUID_PADDING && own.right === undefined) {
      const after = width - left - wide;
      next.left = !(after >= 0) ? `${+(left / width * 100).toFixed(4)}%`
        : `max(0px, calc(${after <= FLUID_PADDING ? `100% - ${+(wide + after).toFixed(3)}px` : `(100% - ${wide}px) * ${+(left / (width - wide)).toFixed(6)}`}))`;
    }
    const empty = !kid.children.some((item) => item.type !== 'JSXText' || item.value.trim());
    if (left < 0 || left + wide > width) next.maxWidth = 'none'; // the frame cuts it off
    else if (empty && wide >= FLUID_WIDTH && high) Object.assign(next, { height: undefined, aspectRatio: `${wide} / ${high}` });
    set(kid, next);
  }
  // The same for height. node is `space` high in the design, and gets higher in a
  // taller window. So does what reaches its bottom.
  function down(node, space) {
    const style = nodeStyle(node);
    const inner = space - sides(style, 'y');
    if (node.openingElement.name.name === 'svg' || inner <= 0) return;
    const flow = directElements(node).filter(inFlow);
    if (isRow(style) && style.flexWrap !== 'wrap') {
      for (const kid of flow) {
        const own = nodeStyle(kid);
        const hugging = own.height !== undefined && hugs(own.height);
        const high = hugging ? atLeast(kid) : pixels(own.height);
        const align = own.alignSelf && own.alignSelf !== 'auto' ? own.alignSelf : style.alignItems ?? 'stretch';
        if (high === undefined) { if (align === 'stretch' && own.height === undefined) down(kid, inner); continue; }
        // Or goes on below it, cut off there. Or ends just above it, and stays that far from it.
        const fromTop = /^(stretch|(flex-)?start)$/.test(align);
        const short = !near(high, inner) && fromTop && !hugging && endsAbove(own, high, inner);
        if (keepsShape(kid) || !near(high, inner) && !(high > inner && fromTop) && !short) continue;
        set(kid, { height: undefined, minHeight: hugging ? 'min-content' : `${high}px`, ...(align !== 'stretch' && { alignSelf: 'stretch' }), ...(short && { marginBottom: `${short}px` }) }, short ? { 'data-mirror-short': '' } : {});
        down(kid, high);
      }
    } else if (style.display === 'flex' && style.flexDirection === 'column') {
      const gaps = (pixels(style.rowGap ?? style.gap) ?? 0) * (flow.length - 1);
      const growing = flow.filter((kid) => grows(nodeStyle(kid)));
      for (const kid of growing) {
        const high = pixels(nodeStyle(kid).height) ?? (growing.length === 1 ? inner - gaps - sum(flow.filter((item) => item !== kid).map(atLeast)) : undefined);
        if (high) down(kid, high);
      }
      // Nothing fills, but together they reach the bottom: the one that takes up nearly
      // all of it (the panel under an app's tabs) was meant to. A card among others
      // (a dashboard's chart) wasn't.
      const all = sum(flow.map(atLeast)) + gaps;
      const kid = flow.reduce((most, item) => (most && atLeast(most) >= atLeast(item) ? most : item), undefined);
      const exact = flow.every((item) => pixels(nodeStyle(item).height) !== undefined) && /^(normal|(flex-)?start)$/.test(style.justifyContent ?? 'normal');
      const short = kid && all < inner - 1.5 && exact && kid === flow.at(-1) && endsAbove(nodeStyle(kid), atLeast(kid), inner - all + atLeast(kid));
      if (!growing.length && kid && (all >= inner - 1.5 || short)) {
        const high = atLeast(kid);
        if (high >= inner * PANEL && !keepsShape(kid)) {
          const { flex } = nodeStyle(kid);
          const [, shrink = 1, basis = '0px'] = flex === 'none' ? [0, 0, 'auto'] : String(flex).trim().split(/\s+/);
          set(kid, { flexGrow: 1, ...(flex !== undefined && { flexShrink: shrink, flexBasis: basis }), ...(short && { marginBottom: `${short}px` }) }, short ? { 'data-mirror-short': '' } : {});
          down(kid, high);
        }
      }
    }
    if (node === root || style.position !== undefined) placed(node, space);
  }
  // And what's placed by hand in it: a bar or a button at the bottom stays there,
  // a panel or a backdrop as high as node is as high again, and a dialog stays in
  // the middle. The rest stays where it is.
  function placed(node, space) {
    const layers = directElements(node).filter((kid) => !inFlow(kid)).flatMap((kid) => {
      const own = nodeStyle(kid);
      const [top, high] = [signed(own.top), pixels(own.height)];
      const moved = !/^(0(px)?)?$/.test(String(own.translate ?? '').trim().split(/\s+/)[1] ?? '');
      return top === undefined || !high || own.bottom !== undefined || moved ? [] : [{ kid, own, top, high, after: space - top - high }];
    });
    const bar = ({ own }) => node === root && fullWidthBar(own, width);
    const middle = layers.filter(({ own, top, high, after }) => node === root && high < space && Math.abs(top - after) <= Math.max(2, space * 0.04)
      && centeredLayer(own, width) && pixels(own.width) < width * 0.9);
    const low = layers.filter(({ top, after }) => top > space / 2 && after <= FLUID_PADDING && (node === root || after >= 0));
    const floor = Math.min(space, ...low.filter(bar).map(({ top }) => top)); // what's above a bar ends there
    const tall = layers.filter((layer) => {
      const { kid, top, high } = layer;
      const rest = floor - top - high;
      return !middle.includes(layer) && !low.includes(layer) && top >= 0 && high >= space / 2 && rest >= -1.5 && rest <= FLUID_PADDING && (top <= FLUID_PADDING || bar(layer)) && !keepsShape(kid);
    });
    // Further inside, several that end there are a drawing (a chart's bars, or its labels).
    if (node !== root && (layers.filter(({ after }) => after >= -1.5 && after <= FLUID_PADDING).length >= PINNED_LAYERS || layers.some(({ kid, high }) => kid.openingElement.name.name === 'svg' && high >= space / 2))) return;
    for (const { kid, top } of low) set(kid, { top: `calc(100% - ${+(space - top).toFixed(3)}px)` });
    for (const { kid, top, high } of tall) {
      set(kid, { height: `max(${high}px, 100% - ${+(top + space - floor + Math.max(0, floor - top - high)).toFixed(3)}px)` });
      down(kid, high);
    }
    for (const { kid, top } of middle) set(kid, { top: `calc(50% - ${+(space / 2 - top).toFixed(3)}px)` });
  }
  // How far above the bottom a layer ends that takes up nearly all of the height.
  function endsAbove(own, high, space) {
    const rest = +(space - high).toFixed(3);
    return rest > 0 && rest <= FLUID_PADDING && high >= space * PANEL && !Object.keys(own).some((name) => name.startsWith('margin')) ? rest : 0;
  }
  // How high a layer is, as far as its styles say: text may have more lines.
  const heights = new Map();
  function atLeast(node) {
    if (heights.has(node)) return heights.get(node);
    const style = nodeStyle(node);
    let high = pixels(style.height);
    if (high === undefined) {
      const flow = directElements(node).filter(inFlow);
      const text = node.children.some((child) => child.type === 'JSXText' ? child.value.trim() : child.type === 'JSXExpressionContainer');
      const column = style.display === 'flex' && style.flexDirection === 'column';
      const line = pixels(style.lineHeight) ?? 0;
      high = sides(style, 'y') + (text ? line : !flow.length ? 0
        : column ? sum(flow.map(atLeast)) + (pixels(style.rowGap ?? style.gap) ?? 0) * (flow.length - 1) : Math.max(...flow.map(atLeast)));
      high = Math.max(high, pixels(style.minHeight) ?? 0);
    }
    heights.set(node, high);
    return high;
  }
  // Pictures and round shapes aren't stretched.
  function keepsShape(node) {
    const style = nodeStyle(node);
    const tag = node.openingElement.name.name;
    return tag === 'svg' || tag === 'img' && style.objectFit !== 'cover' || style.aspectRatio !== undefined || /50%|infinity/.test(style.borderRadius);
  }
  const follows = new Set(); // the width
  if (root.type === 'JSXElement') {
    across(root, width);
    for (const node of plan.keys()) follows.add(node);
    if (Number.isFinite(height)) down(root, height);
  }
  return { plan, follows };
}

const SHELL_WIDTH = 640; // narrower, it's a phone's
const PANEL = 0.75; // a panel takes up at least this much of the height it's in
const SCREEN = 500; // lower, it's a part of a page (a nav bar, a banner)
function planLayout(root, authoredWidth) {
  const roles = new Map();
  const layout = { root, roles, breakpoint: null };
  if (root.type !== 'JSXElement' || !Number.isFinite(authoredWidth) || authoredWidth < SHELL_WIDTH) return layout;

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
  // Below each other, the main panel has the same space on both sides.
  const [before, after] = edges(main[0].style, 'x');
  if (before !== after) layout.mainPadding = Math.min(24, Math.max(before, after));
  for (const wrapper of wrappers) roles.set(wrapper, 'wrapper');
  roles.set(row, 'columns');
  roles.set(main[0].node, 'main');
  for (const { node } of sidebars) roles.set(node, 'sidebar');
  return layout;
}

// Whether the preview can build the frame for another width. Auto layout says how,
// and so do full-width bands and centered layers. A few layers placed by hand (a
// glow, a chat button) don't stop that. When it's all placed by hand, nothing says
// what should go where: that's drawn smaller instead.
function canReflow(root, width) {
  const layers = directElements(root);
  if (!layers.length) return nodeStyle(root).display === 'flex';
  const placed = layers.filter((layer) => byHand(nodeStyle(layer), width));
  return placed.length < (layers.some(inFlow) ? PINNED_LAYERS : 1);
}

// Whether it also has a use for a window wider than its design: something in it
// fills. If not (a login card, a phone screen drawn at fixed sizes), it stays as
// wide as it is, in the middle.
function goesWider(root, width) {
  const style = nodeStyle(root);
  const layers = directElements(root).filter(inFlow);
  const own = (layer) => pixels(nodeStyle(layer).width);
  if (layers.every((layer) => own(layer) === undefined)) return true;
  const inner = width - sides(style, 'x');
  if (isRow(style)) {
    return style.flexWrap === 'wrap' || String(style.justifyContent).startsWith('space') || layers.length > 1 && Boolean(tiles(root, inner))
      || layers.some((layer) => grows(nodeStyle(layer)) && own(layer) === undefined);
  }
  return layers.some((layer) => {
    if (own(layer) !== undefined) return width >= SHELL_WIDTH && near(own(layer), inner);
    const { alignSelf, width: wide } = nodeStyle(layer);
    return directElements(layer).length > 0 && (wide === '100%' || (alignSelf ?? style.alignItems ?? 'stretch') === 'stretch');
  });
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
  Object.assign(layout, { shaders, source, shots, missing: [], leftOut: new Set(), shaderCount: 0, fonts: new Map(), vars: shellStyle,
    top: new Set(ast.type === 'JSXElement' ? directElements(ast) : []) });
  const mode = nested ? 'frame-layout nested'
    : layout.breakpoint ? 'frame-layout responsive-shell' : canReflow(ast, width) ? 'frame-layout flexible' : 'frame-layout';
  // A frame that adapts fills the window, wider than its design too: fills
  // stretch, while text, images and fixed-width layers keep their real size.
  // A few layers at fixed positions (a chart's labels) don't stop that.
  const wider = layout.breakpoint || mode === 'frame-layout flexible' && goesWider(ast, width);
  if (mode !== 'frame-layout' && !nested && Number.isFinite(width) && width > 0) {
    layout.fluid = { width };
    layout.height = height;
    Object.assign(layout, planFill(ast, width, height));
    // How high the window is. A phone's screen that stays as wide as it is in a wider
    // window also stays as high there.
    const { display, flexWrap } = nodeStyle(ast);
    if (display === 'flex' ? flexWrap !== 'wrap' : !directElements(ast).some(inFlow)) {
      layout.screen = wider || width >= SHELL_WIDTH ? '100vh' : `min(100vh, (${SHELL_WIDTH}px - 100vw) * 999)`;
    }
  }
  // What keeps the frame from adapting, for the toolbar's hint.
  // A nested frame's fixed size is intended: no hint (unless it doesn't fit,
  // which the preview measures).
  const fit = nested ? null : mode === 'frame-layout' ? 'fixed' : pinnedLayers(ast, width, layout.follows) >= PINNED_LAYERS ? 'pinned' : null;
  if (mode === 'frame-layout flexible' && !wider && shellStyle.width) shellStyle.maxWidth = width;
  if (mode === 'frame-layout flexible' || layout.breakpoint) delete shellStyle.width;
  if (layout.breakpoint) {
    delete shellStyle.minHeight;
  } else if (shellStyle.minHeight) {
    layout.fill = { height: `${shellStyle.minHeight}px` };
  }
  // Let the frame's own background fill the page, so a dark frame on a wide
  // screen doesn't sit on white. Only plain color values are copied, also from
  // the design token it uses (which can use another one).
  let rootBackground = nodeStyle(ast).backgroundColor;
  for (let depth = 0; depth < 5; depth++) {
    const name = /^var\((--[\w-]+)\)$/.exec(rootBackground)?.[1];
    if (!name) break;
    rootBackground = shellStyle[name];
  }
  const pageBackground = !nested && typeof rootBackground === 'string'
    && /^(#[\da-f]{3,8}|(rgb|hsl|oklch|oklab)a?\([\d\s.,%/-]+\)|[a-z]+)$/i.test(rootBackground) ? rootBackground : null;
  const body = renderToStaticMarkup(createElement('div', { className: mode, style: shellStyle, ...(fit && { 'data-mirror-fit': fit }), ...(!nested && !wider && { 'data-mirror-widest': '' }), ...(!nested && Number.isFinite(width) && width > 0 && { 'data-mirror-width': Math.round(width) }) }, element(ast, layout)));
  // The page inlines the shader runtime; the frame allows it by its hash only.
  const runtime = layout.shaderCount > 0 && runtimeIn(runtimeHash);
  const fonts = fontLink(layout.fonts, localFonts);
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${frameCsp({ runtimeHash, localFonts })}">${fonts.installed}
<style data-mirror-style>
html,body{margin:0;padding:0}${pageBackground ? `\nhtml{background:${pageBackground}}` : ''}
*,*::before,*::after{box-sizing:border-box}
.frame-layout{margin-inline:auto}
.frame-layout:not(.nested){container-type:inline-size}${nested ? `
html,body{height:100%}
body{display:grid;place-items:safe center}
.frame-layout.nested{margin:0;flex:none}` : ''}
.frame-layout.flexible,.flexible>[data-preview-root]{max-inline-size:100%}
${layout.breakpoint ? `
.responsive-shell [data-mirror-layout="wrapper"],.responsive-shell [data-mirror-layout="columns"]{
  width:100%!important;min-width:0!important;
}
.responsive-shell [data-mirror-layout="main"]{min-width:0!important}
@container (max-width:${layout.breakpoint}px){
  .responsive-shell [data-mirror-layout="wrapper"]{height:auto!important}
  .responsive-shell [data-mirror-layout="columns"]{flex-direction:column!important;height:auto!important;align-items:stretch!important}
  .responsive-shell [data-mirror-layout="main"],.responsive-shell [data-mirror-layout="sidebar"]{
    width:100%!important;height:auto!important;flex:0 0 auto!important;max-width:100%;min-width:0!important;
  }
  .responsive-shell [data-mirror-layout="main"]{order:-1${layout.mainPadding ? `;padding-inline:${layout.mainPadding}px!important` : ''}}
  .responsive-shell [data-mirror-layout="columns"] :is(div,section,aside,main,article,img){max-width:100%}
}` : ''}
</style>
<body>${body}<script>${frameScript}</script>${runtime ? RUNTIME_TAG : ''}${fonts.online}</body></html>`;
  return { html, missing: layout.missing, shaders: layout.shaderCount, leftOut: [...layout.leftOut] };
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
export function renderScreenshot({ data, mimeType }, { width, ...options } = {}) {
  if (!/^image\/(jpeg|png|webp)$/.test(mimeType) || !/^[A-Za-z0-9+/=]+$/.test(data)) throw new Error('Paper screenshot is not an image');
  const maxWidth = Number.isFinite(width) && width > 0 ? `${width}px` : '100%';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${frameCsp(options)}">
<style data-mirror-style>html,body{margin:0;padding:0;background:#fff}img{display:block;width:100%;max-width:${maxWidth};height:auto;margin-inline:auto}</style>
<body><img alt="" data-mirror-screenshot src="data:${mimeType};base64,${data}"><script>${frameScript}</script></body></html>`;
}
