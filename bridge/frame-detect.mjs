// Finds the text fields and buttons in a frame, so they can work as they would
// on a web page, without an agent. Paper's export has no names or roles, only
// boxes, text and styles, so it reads the frame as a designer would.
//
// It would rather miss one than be wrong: a button it misses stays as drawn, but
// a tag or chip that wobbles when you point at it is a broken design. So a layer
// has to pass three gates:
//
// 1. Its shape. A button is a box with a fill, ring or gradient, 32 to 72 px
//    high, with one line of text (and at most two small icons) centred in it.
//    A field is a box with a ring, fill or underline, 28 to 64 px high and at
//    least 120 px wide, with at most one line of text starting at its left.
// 2. No veto. Tags, chips, badges and the like are told apart by what they are
//    made of: text without letters, a close ×, a dot or picture, a tinted fill
//    with text of the same colour, a small pill, or one of a set of three or
//    more of the same (chips, tabs, pages, segments). A field isn't a select (a
//    chevron at its end), an alert (tinted), a list row, code, or a box that
//    holds a button.
// 3. A second sign that agrees. A button: its words start with a verb ("Sign
//    in", "Get started"), it ends a form, or it sits beside a button that has
//    one. A field: a caret, a label right above or beside it, grey placeholder
//    words, or a search icon.
//
// Paper's layer names, when the mirror has them, settle it either way: "Button",
// "Primary" or "Input" count as the second sign, and "Tag", "Chip" or "Tab"
// keep a layer as drawn. Small buttons (under 32 px, small pills, small text)
// need a name.
//
// It's a string, not a function, for the same reason as in frame-update.mjs.
export const frameDetect = String.raw`(function () {
  const BUTTON_NAMES = /^(button|buttons|btn|cta|submit)$/;
  const STYLE_NAMES = /^(primary|secondary|tertiary)$/;
  const FIELD_NAMES = /^(input|field|textfield|textbox|textarea|search|searchbar|email|password)$/;
  const NOT_NAMES = /^(tag|tags|chip|chips|badge|badges|pill|pills|status|token|tokens|tab|tabs|segment|segments|segmented|toggle|switch|checkbox|radio|avatar|kbd|keycap|tooltip|toast|card|tile|stat|stats|label|banner|alert|callout|menu|item|row|cell|nav|link|links|breadcrumb|pagination|page|select|dropdown|option)$/;
  // Words that start what a button says. A word that is also a state ("Open",
  // "Done", "New", "Review") isn't enough on its own.
  const VERBS = new Set(('accept add agree allow apply approve archive ask attach book browse build buy call cancel change ' +
    'check checkout choose claim clear close compare complete configure confirm connect contact continue copy create ' +
    'decline delete deploy disable discard discover dismiss donate download duplicate edit enable enroll explore export ' +
    'finish follow generate get give go grab import install invite join keep learn leave let load log login logout ' +
    'manage merge move next order pay place play post preview print proceed publish purchase read redeem refresh ' +
    'compose write filter register reject remind remove rename renew reply report request reserve resend reset restore resume retry return ' +
    'revoke run save schedule search see select send set setup share shop show sign signin signup skip sort start ' +
    'submit subscribe switch talk track transfer try turn undo unlock unsubscribe update upgrade upload use verify ' +
    'view visit vote watch withdraw back previous yes ok okay got forward resolve reveal roll assign mark hide pin mute ' +
    'block deny launch begin redo rate translate convert calculate record stop pause snooze scan pair boost commit push').split(' '));
  // States that are also what a solid button says when it's big enough: "Done".
  const SOLID_STATES = new Set(['done', 'open', 'review']);
  const STATES = new Set(('new open closed done live draft active inactive pending archived beta pro free paid unpaid ' +
    'failed success error review approved rejected sale hot featured online offline busy away default verified premium ' +
    'trial expired overdue due scheduled sent delivered shipped cancelled canceled completed blocked').split(' '));
  // The same in other languages. Some put the verb last ("Konto erstellen",
  // "जमा करें"), so any of the words counts; scripts without spaces are
  // matched inside the words.
  const VERBS_ELSEWHERE = new Set(('continuer connecter connexion inscrire inscription créer envoyer valider enregistrer annuler suivant ' +
    'commencer acheter ajouter rechercher confirmer supprimer modifier télécharger payer réserver essayer démarrer rejoindre accepter refuser fermer ' +
    'anmelden abmelden registrieren weiter senden absenden speichern abbrechen kaufen bestellen suchen starten loslegen hinzufügen löschen ' +
    'bearbeiten bestätigen herunterladen einloggen fortfahren buchen bezahlen erstellen zurücksetzen teilen ' +
    'pedir ordenar einlösen iniciar entrar registrarse registrar enviar guardar cancelar continuar siguiente comprar buscar crear empezar comenzar descargar aceptar ' +
    'rechazar eliminar borrar editar pagar reservar probar unirse únete añadir agregar solicitar suscribirse acceder cerrar ' +
    'cadastrar salvar próximo pesquisar criar começar baixar aceitar excluir assinar adicionar ' +
    'accedi registrati invia salva annulla continua avanti acquista compra cerca crea inizia scarica accetta conferma elimina prenota aggiungi iscriviti ' +
    'inloggen aanmelden registreren verzenden opslaan annuleren doorgaan volgende kopen zoeken ' +
    'करें करे भेजें सहेजें खोजें खरीदें जुड़ें देखें बदलें हटाएं हटाएँ').split(' '));
  const VERBS_UNSPACED = /ログイン|サインイン|登録|送信|保存|キャンセル|次へ|続ける|購入|検索|始める|ダウンロード|作成|追加|削除|申し込|予約|登录|登入|注册|註冊|提交|发送|發送|取消|继续|繼續|下一步|购买|購買|搜索|确认|確認|确定|確定|开始|開始|下载|下載|创建|建立|添加|删除|预订|로그인|가입|제출|저장|취소|계속|다음|구매|검색|확인|시작|다운로드|만들기|추가|삭제|예약/;
  const DONE_UNSPACED = /已|済|완료|された|中$/;
  const NEW_ELSEWHERE = /^(nouveau|nouvelle|nuevo|nueva|neu|neue|neuer|neues|novo|nova|nuovo|nuova|nieuw|nieuwe)$/;

  const words = (s) => String(s || '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

  // Colours, as [r, g, b, a] (a from 0 to 1), whatever CSS wrote them in.
  const parsed = new Map();
  let paint = null;
  function color(value) {
    if (!value) return null;
    if (parsed.has(value)) return parsed.get(value);
    let c;
    const m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(value);
    if (m) c = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    else {
      if (!paint) { const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1; paint = canvas.getContext('2d', { willReadFrequently: true }); }
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = 'rgba(0, 0, 0, 0)';
      paint.fillStyle = value;
      paint.fillRect(0, 0, 1, 1);
      const d = paint.getImageData(0, 0, 1, 1).data;
      c = [d[0], d[1], d[2], d[3] / 255];
    }
    if (c[3] < 0.01) c = null;
    parsed.set(value, c);
    return c;
  }
  const over = (a, b) => (a ? [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1) : b);
  const lin = (u) => { u /= 255; return u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function lab(c) {
    const r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { L, A, B, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
  }
  const apart = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x.L - y.L, x.A - y.A, x.B - y.B); };
  const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

  let styles, boxes, backs, looks, root;
  const cs = (el) => { let s = styles.get(el); if (!s) styles.set(el, (s = getComputedStyle(el))); return s; };
  const box = (el) => { let r = boxes.get(el); if (!r) boxes.set(el, (r = el.getBoundingClientRect())); return r; };
  const shown = (el) => { const r = box(el), s = cs(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const isSvg = (el) => el instanceof SVGElement;
  const fades = new Map();
  function faded(el) {
    if (!el || el === root || el === document.body) return 1;
    if (fades.has(el)) return fades.get(el);
    const v = +cs(el).opacity * faded(el.parentElement);
    fades.set(el, v);
    return v;
  }

  // What an element is drawn on: the colours of the boxes behind it.
  function page() { return color(cs(document.body).backgroundColor) || color(cs(document.documentElement).backgroundColor) || [255, 255, 255, 1]; }
  function behind(el) {
    const p = el.parentElement;
    if (!p || p === document.documentElement) return over(page(), [255, 255, 255, 1]);
    if (backs.has(p)) return backs.get(p);
    const b = over(color(cs(p).backgroundColor), behind(p));
    backs.set(p, b);
    return b;
  }

  // Box shadows: rings (no offset or blur) and lifts (blurred).
  function shadows(value) {
    if (!value || value === 'none') return [];
    return value.split(/,(?![^(]*\))/).map((part) => {
      const found = /(rgba?\([^)]*\)|#[0-9a-f]{3,8}\b|(?:oklch|oklab|lab|lch|hsla?|color)\([^)]*\))/i.exec(part);
      const rest = found ? part.replace(found[0], ' ') : part;
      const n = (rest.match(/-?[\d.]+(?=px)|(?<![\w.])0(?![\w.])/g) || []).map(parseFloat);
      return { color: found ? color(found[0]) : null, x: n[0] || 0, y: n[1] || 0, blur: n[2] || 0, spread: n[3] || 0, inset: /\binset\b/.test(rest) };
    });
  }

  // How an element shows as a box: fill, ring (border or shadow all round),
  // underline, lift, gradient or picture.
  function surface(el, back = behind(el)) {
    const s = cs(el);
    const bg = color(s.backgroundColor);
    const mixed = bg ? over(bg, back) : null;
    const fill = mixed && apart(mixed, back) >= 0.02 ? mixed : null;
    const inside = fill || back;
    const side = (k) => {
      if (parseFloat(s['border' + k + 'Width']) < 0.5 || /none|hidden/.test(s['border' + k + 'Style'])) return false;
      const c = color(s['border' + k + 'Color']);
      return Boolean(c) && (apart(over(c, back), back) >= 0.02 || apart(over(c, inside), inside) >= 0.02);
    };
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map(side);
    let ring = sides.every(Boolean), lift = false;
    for (const sh of shadows(s.boxShadow)) {
      if (!sh.color) continue;
      const seen = apart(over(sh.color, back), back) >= 0.02 || apart(over(sh.color, inside), inside) >= 0.02;
      if (Math.abs(sh.x) < 0.5 && Math.abs(sh.y) < 0.5 && sh.blur <= 1 && sh.spread >= 0.5 && seen) ring = true;
      else if (sh.blur > 1 && sh.color[3] >= 0.05 && !sh.inset) lift = true;
    }
    const under = !ring && sides[2] && !sides[0] && !sides[1] && !sides[3];
    const image = /url\(/.test(s.backgroundImage);
    const gradient = /gradient/.test(s.backgroundImage);
    return { fill, ring, under, lift, image, gradient, back, any: Boolean(fill || ring || gradient || image) };
  }

  // A box drawn the Paper way, from a shape behind the words: a child with
  // nothing in it that covers the box gives it its look.
  function look(el) {
    let s = surface(el);
    if (!s.any) {
      const r = box(el);
      for (const k of el.children) {
        if (k.children.length || k.textContent.trim() || isSvg(k)) continue;
        const q = box(k);
        if (q.width * q.height < r.width * r.height * 0.9) continue;
        const t = surface(k, s.back);
        if (t.any) { s = { ...t, back: s.back, backing: k }; break; }
      }
    }
    return s;
  }

  // Text: the blocks of words inside an element, and where the letters are.
  const INLINE = /^(SPAN|B|STRONG|I|EM|A|BR|SUB|SUP|SMALL|U|S|MARK|CODE|LABEL)$/;
  function blocks(el, out = []) {
    if (isSvg(el) || el.tagName === 'IMG') return out;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
    if (own || (el.children.length && el.textContent.trim() && [...el.children].every((k) => INLINE.test(k.tagName)))) {
      if (shown(el)) out.push(el);
      return out;
    }
    for (const k of el.children) blocks(k, out);
    return out;
  }
  const glyphs = new Map();
  function letters(el) {
    let r = glyphs.get(el);
    if (!r) { const range = document.createRange(); range.selectNodeContents(el); r = range.getBoundingClientRect(); glyphs.set(el, r); }
    return r;
  }
  function lineHeight(el) {
    const s = cs(el), v = parseFloat(s.lineHeight);
    return Number.isFinite(v) ? v : parseFloat(s.fontSize) * 1.3;
  }
  const oneLine = (el) => letters(el).height <= lineHeight(el) * 1.6;

  // Icons: SVGs and pictures, not the parts inside an SVG.
  const icons = (el) => [...el.querySelectorAll('svg, img')].filter((i) => !(i.parentElement && i.parentElement.closest('svg')) && shown(i));
  const bar = (el) => { if (el.children.length || el.textContent.trim() || isSvg(el)) return false; const r = box(el); return r.width > 0 && r.width <= 2.5 && r.height >= 10 && r.height <= 40 && Boolean(color(cs(el).backgroundColor)); };

  // Points an SVG draws through, in its own units, with its view box.
  // With lines, the points of each stroke on its own (a stroke starts at each M).
  function points(svg, lines) {
    const out = [], all = [];
    let line = [];
    const next = () => { if (line.length) all.push(line); line = []; };
    for (const p of svg.querySelectorAll('path, line, polyline, polygon')) {
      next();
      if (p.tagName === 'line') { out.push([+p.getAttribute('x1'), +p.getAttribute('y1')], [+p.getAttribute('x2'), +p.getAttribute('y2')]); line.push(...out.slice(-2)); continue; }
      if (p.tagName !== 'path') { const n = (p.getAttribute('points') || '').match(/-?[\d.]+/g) || []; for (let i = 0; i + 1 < n.length; i += 2) { out.push([+n[i], +n[i + 1]]); line.push(out.at(-1)); } continue; }
      const d = p.getAttribute('d') || '';
      let x = 0, y = 0;
      for (const [, cmd, args] of d.matchAll(/([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)/g)) {
        if (cmd === 'M' || cmd === 'm') next();
        const n = (args.match(/-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/gi) || []).map(Number);
        const rel = cmd === cmd.toLowerCase();
        const C = cmd.toUpperCase();
        const step = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 }[C];
        if (!step) continue;
        for (let i = 0; i + step <= n.length; i += step) {
          if (C === 'H') x = rel ? x + n[i] : n[i];
          else if (C === 'V') y = rel ? y + n[i] : n[i];
          else { const k = step - 2; x = rel ? x + n[i + k] : n[i + k]; y = rel ? y + n[i + k + 1] : n[i + k + 1]; }
          out.push([x, y]);
          line.push([x, y]);
        }
      }
    }
    next();
    return lines ? all : out;
  }
  // An eye: a small circle in the middle of a wide, flat outline.
  function eye(svg) {
    if (svg.tagName === 'IMG') return false;
    const f = frameOf(svg), c = svg.querySelector('circle, ellipse');
    if (!c) return false;
    const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), r = +(c.getAttribute('r') || c.getAttribute('rx'));
    if (Math.abs(cx - (f.x + f.w / 2)) > f.w * 0.15 || Math.abs(cy - (f.y + f.h / 2)) > f.h * 0.15 || !(r > 0) || r > f.w * 0.25) return false;
    const pts = points(svg).filter(([x, y]) => Math.hypot(x - cx, y - cy) > r * 1.5);
    if (pts.length < 2) return false;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const wide = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys);
    return wide >= f.w * 0.7 && Math.min(...xs) < cx - r && Math.max(...xs) > cx + r && (tall <= wide * 0.75 || svg.querySelector('line'));
  }
  function frameOf(svg) {
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0) return { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
    const r = box(svg);
    return { x: 0, y: 0, w: r.width || 24, h: r.height || 24 };
  }
  // A close ×: lines from corner to corner, both ways.
  function strokes(svg) {
    const out = [];
    for (const p of svg.querySelectorAll('path, line, polyline')) {
      if (p.tagName === 'path') {
        for (const part of (p.getAttribute('d') || '').split(/(?=[Mm])/)) {
          const one = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          one.setAttribute('d', part);
          const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          holder.append(one);
          out.push(points(holder));
        }
      } else {
        const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        holder.append(p.cloneNode());
        out.push(points(holder));
      }
    }
    return out;
  }
  function cross(svg) {
    if (svg.tagName === 'IMG' || svg.querySelector('circle, rect, ellipse, polygon')) return false;
    const lines = strokes(svg).filter((pts) => pts.length);
    if (lines.length !== 2 || lines.some((pts) => pts.length !== 2)) return false;
    const slope = ([[x1, y1], [x2, y2]]) => { const dx = x2 - x1, dy = y2 - y1; return Math.abs(dx) > 0.5 && Math.abs(Math.abs(dy / dx) - 1) < 0.25 ? Math.sign(dy / dx) : 0; };
    const [a, b] = lines.map(slope);
    if (!a || !b || a === b) return false;
    const mid = (pts) => [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
    const [m, n] = lines.map(mid), f = frameOf(svg);
    return Math.hypot(m[0] - n[0], m[1] - n[1]) < f.w * 0.1;
  }
  // A chevron (or a pair, as on ⇅): three points, the middle one lower or
  // higher than the ends, which are level.
  function chevron(svg) {
    if (svg.tagName === 'IMG' || svg.querySelector('circle, rect, ellipse')) return false;
    const f = frameOf(svg), pts = points(svg);
    if (pts.length < 3 || pts.length > 8) return false;
    for (const line of points(svg, true)) for (let i = 0; i + 2 < line.length; i++) {
      const [a, b, c] = [line[i], line[i + 1], line[i + 2]];
      const level = Math.abs(a[1] - c[1]) <= f.h * 0.08, mid = b[0] > Math.min(a[0], c[0]) && b[0] < Math.max(a[0], c[0]);
      const even = Math.abs((b[0] - a[0]) - (c[0] - b[0])) <= f.w * 0.1, drop = Math.abs(b[1] - a[1]);
      if (!(level && mid && even && drop >= f.h * 0.12 && drop <= f.h * 0.5 && Math.abs(c[0] - a[0]) >= f.w * 0.25)) continue;
      // An arrow, not a menu's chevron: a line runs back from the point ("Download ↓").
      const back = Math.sign(a[1] - b[1]), near = (p) => Math.hypot(p[0] - b[0], p[1] - b[1]) <= f.w * 0.08;
      const shaft = (p) => Math.abs(p[0] - b[0]) <= f.w * 0.08 && (p[1] - a[1]) * back > drop * 0.3;
      if (points(svg, true).some((l) => l.some((p, j) => j && ((near(p) && shaft(l[j - 1])) || (near(l[j - 1]) && shaft(p)))))) continue;
      return true;
    }
    return false;
  }
  // A magnifier: a circle, with a line going out from it down and right.
  function magnifier(svg) {
    if (svg.tagName === 'IMG') return false;
    const c = svg.querySelector('circle');
    if (!c) return false;
    const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), r = +c.getAttribute('r');
    return points(svg).some(([x, y]) => x > cx + r * 0.5 && y > cy + r * 0.5 && Math.hypot(x - cx, y - cy) > r * 1.15);
  }

  // What's in an element, for deciding what it is.
  function contents(el) {
    let L = looks.get(el);
    if (L) return L;
    const r = box(el);
    const all = el.getElementsByTagName('*').length;
    const texts = blocks(el);
    const pics = icons(el);
    const imgs = pics.filter((i) => i.tagName === 'IMG');
    const svgs = pics.filter((i) => i.tagName !== 'IMG');
    const bars = all <= 80 ? [...el.querySelectorAll('*')].filter(bar) : [];
    // Other boxes inside, other than icon holders and the shape behind the words.
    const S = look(el);
    const holders = new Set();
    for (const s of svgs) { let p = s.parentElement; while (p && p !== el) { const q = box(p); if (q.width <= 40 && q.height <= 40 && !blocks(p).length) holders.add(p); p = p.parentElement; } }
    // A small empty shape drawn under an icon is the icon's too.
    for (const k of el.querySelectorAll('*')) {
      if (isSvg(k) || k.children.length || k.textContent.trim()) continue;
      const q = box(k);
      if (q.width <= 40 && q.height <= 40 && svgs.some((v) => { const b = box(v); return b.left < q.right && b.right > q.left && b.top < q.bottom && b.bottom > q.top; })) holders.add(k);
    }
    const inner = all <= 80 ? [...el.querySelectorAll('*')].filter((k) => !isSvg(k) && k !== S.backing && !holders.has(k) && k.tagName !== 'IMG' && !bars.includes(k) && shown(k) && surface(k).any) : [];
    const text = texts.map((t) => t.textContent.trim()).join(' ').replace(/\s+/g, ' ');
    const t = texts[0];
    let group = null;
    for (const g of [...texts.map(letters), ...pics.map(box)]) {
      if (!g.width && !g.height) continue;
      group = group ? { left: Math.min(group.left, g.left), right: Math.max(group.right, g.right), top: Math.min(group.top, g.top), bottom: Math.max(group.bottom, g.bottom) } : { left: g.left, right: g.right, top: g.top, bottom: g.bottom };
    }
    const ts = t ? cs(t) : null;
    const ink = t ? color(ts.color) : null;
    const fillUnder = S.fill || S.back;
    const dots = pics.filter((i) => { const q = box(i); return q.width <= 10 && q.height <= 10; }).length +
      [...(all <= 80 ? el.querySelectorAll('*') : [])].filter((k) => { if (k.children.length || k.textContent.trim() || isSvg(k)) return false; const q = box(k); return q.width >= 4 && q.width <= 10 && Math.abs(q.width - q.height) < 1 && parseFloat(cs(k).borderTopLeftRadius) >= q.width / 2 - 1 && Boolean(color(cs(k).backgroundColor)); }).length;
    L = {
      r, all, texts, text, pics, svgs, imgs, bars, inner, S, group, dots,
      font: ts ? parseFloat(ts.fontSize) : 0,
      mono: ts ? /mono|courier|consolas|menlo|monaco/i.test(ts.fontFamily) : false,
      ink: ink ? over(ink, fillUnder) : null,
      line: t ? texts.length === 1 && oneLine(t) : false,
      radius: parseFloat(cs(S.backing || el).borderTopLeftRadius) || 0,
    };
    looks.set(el, L);
    return L;
  }

  // Is the element one of three or more alike in a row (chips, tabs, pages,
  // segments), or in a wrapping row? Alike: as high, one line of words each.
  function alike(a, b) {
    if (!shown(b) || isSvg(b)) return false;
    const A = contents(a), B = contents(b);
    if (Math.abs(A.r.height - B.r.height) > 2 || B.all > 60) return false;
    if (B.texts.length === 0) return B.svgs.length === 1 && (B.S.any || B.S.lift);
    return !buttonShape(b, B);
  }
  function inSet(el) {
    const p = el.parentElement;
    if (!p) return false;
    const r = box(el);
    const mates = [...p.children].filter((k) => k !== el && alike(el, k));
    // Only the run of look-alikes it sits in: chips and tabs sit close together,
    // a toolbar's "Upgrade" at the far end of a nav isn't one of the nav's.
    const line = [el, ...mates.filter((k) => Math.abs(box(k).top - r.top) <= 3)].sort((a, b) => box(a).left - box(b).left);
    let from = line.indexOf(el), to = from;
    while (from > 0 && box(line[from]).left - box(line[from - 1]).right <= 16) from--;
    while (to < line.length - 1 && box(line[to + 1]).left - box(line[to]).right <= 16) to++;
    const row = line.slice(from, to + 1).filter((k) => k !== el);
    // Chips, tabs and pages are drawn the same way, but for the chosen one.
    const kind = (k) => { const S = contents(k).S; return [S.fill ? S.fill.map((v) => Math.round(v / 8)).join() : '', S.ring, Math.round(parseFloat(cs(S.backing || k).borderTopLeftRadius) || 0)].join('|'); };
    const kinds = [el, ...row].map(kind);
    if (row.length >= 2 && new Set(kinds).size < kinds.length) return true;
    if (row.length >= 1 && /^wrap/.test(cs(p).flexWrap)) return true;
    // Segments: two or more, touching, in a track of their own.
    const track = surface(p).any;
    if (track && row.some((k) => { const q = box(k); return Math.min(Math.abs(q.left - r.right), Math.abs(r.left - q.right)) <= 6; })) return true;
    return false;
  }
  // A list: rows stacked tight, as high as each other.
  function inList(el) {
    const p = el.parentElement;
    if (!p) return false;
    const r = box(el);
    const near = [...p.children].filter((k) => {
      if (k === el || !shown(k)) return false;
      const q = box(k);
      return Math.abs(q.height - r.height) <= 3 && Math.abs(q.left - r.left) <= 3 && (Math.abs(q.top - r.bottom) <= 4 || Math.abs(r.top - q.bottom) <= 4);
    });
    return near.length >= 1 && [...p.children].filter((k) => shown(k) && Math.abs(box(k).height - r.height) <= 3 && Math.abs(box(k).left - r.left) <= 3).length >= 3;
  }

  // A layer's own Paper name, as words.
  let names = null;
  const nameOf = (el) => (names && el.id && typeof names[el.id] === 'string' ? words(names[el.id]) : []);
  function named(el, kind) {
    const w = nameOf(el);
    if (!w.length) return null;
    const join = w.join('');
    if (kind === 'button' && (w.some((x) => BUTTON_NAMES.test(x)) || /button/.test(join))) return 'yes';
    if (kind === 'field' && w.some((x) => FIELD_NAMES.test(x))) return 'yes';
    if (w.some((x) => NOT_NAMES.test(x))) return 'no';
    // "Primary" alone says how it looks; it's a button when nothing says otherwise.
    if (kind === 'button' && w.some((x) => STYLE_NAMES.test(x))) return 'yes';
    if (kind === 'button' && w.some((x) => FIELD_NAMES.test(x))) return 'no';
    if (kind === 'field' && (w.some((x) => BUTTON_NAMES.test(x) || STYLE_NAMES.test(x)) || /button/.test(join))) return 'no';
    return null;
  }
  // A field may be named by the group it's in, with its label: "Field".
  function namedField(el) {
    const own = named(el, 'field');
    if (own) return own;
    let p = el.parentElement;
    for (let i = 0; i < 2 && p && p !== root; i++, p = p.parentElement) {
      const w = nameOf(p);
      if (w.some((x) => FIELD_NAMES.test(x)) && !w.some((x) => NOT_NAMES.test(x))) return 'yes';
    }
    return null;
  }

  // Words that start like a button's.
  function verb(text) {
    const w = words(text.replace(/^[+＋]\s*(?=\p{L})/u, 'add '));
    if (!w.length || w.length > 5) return false;
    if (w.length === 1 && STATES.has(w[0])) return false;
    if (/[!?]|\.\s|\.$/.test(text)) return false;
    if (VERBS.has(w[0]) || ((w[0] === 'new' || NEW_ELSEWHERE.test(w[0])) && w.length > 1)) return true;
    if (w.length <= 4 && w.some((x) => VERBS_ELSEWHERE.has(x))) return true;
    return w.length <= 3 && w.some((x) => VERBS_UNSPACED.test(x) && !DONE_UNSPACED.test(x));
  }

  // A tag's look: a light tint with words in the same colour.
  function tinted(L) {
    const f = L.S.fill;
    if (!f || !L.ink) return false;
    const a = lab(f), b = lab(L.ink);
    return a.C >= 0.012 && b.C >= 0.04 && hueGap(a.h, b.h) <= 40 && contrast(f, L.S.back) < 1.6;
  }

  function buttonShape(el, L) {
    if (L.texts.length !== 1 || !L.line) return 'not one line of words';
    if (L.imgs.length) return 'picture';
    if (L.svgs.length > 2) return 'icons';
    if (L.svgs.some((s) => { const q = box(s); return q.width > 28 || q.height > 28; })) return 'big icon';
    if (L.inner.length) return 'boxes inside';
    const { width: w, height: h } = L.r;
    if (h < 24 || h > 72) return 'height';
    if (w < h * 0.9 || w > 720) return 'width';
    if (L.font < 11 || L.font > 24) return 'text size';
    if (!L.group) return 'empty';
    const mid = (L.group.left + L.group.right) / 2, centre = L.r.left + w / 2;
    if (Math.abs(mid - centre) > Math.max(3, w * 0.06)) return 'not centred';
    if (Math.abs((L.group.top + L.group.bottom) / 2 - (L.r.top + h / 2)) > Math.max(3, h * 0.12)) return 'not centred';
    if (L.group.left - L.r.left < 6 || L.r.right - L.group.right < 6) return 'no room';
    const parts = [...L.texts.map(letters), ...L.pics.map(box)].sort((x, y) => x.left - y.left);
    for (let i = 1; i < parts.length; i++) if (parts[i].left - parts[i - 1].right > 16) return 'apart';
    return null;
  }
  // A tooltip: a small point in its own colour at one edge.
  function pointer(el, L) {
    const f = L.S.fill, r = L.r;
    if (!f || !el.parentElement) return false;
    const paint = (k) => {
      const s = cs(k), b = color(s.backgroundColor);
      if (b && b[3] > 0) return b;
      if (isSvg(k)) { const shape = k.querySelector('path, polygon, rect'); return shape ? color(cs(shape).fill) : null; }
      return [s.borderTopColor, s.borderBottomColor, s.borderLeftColor, s.borderRightColor].map(color).find((c) => c && c[3] > 0 && !(box(k).width > 2 && box(k).height > 2)) || null;
    };
    return [...el.parentElement.children, ...el.children].some((k) => {
      if (k === el || k.textContent.trim() || (k.children.length && !isSvg(k))) return false;
      const q = box(k);
      if (q.width > 16 || q.height > 16 || q.width + q.height < 6) return false;
      const along = (q.left >= r.left - 2 && q.right <= r.right + 2) || (q.top >= r.top - 2 && q.bottom <= r.bottom + 2);
      const edge = Math.abs(q.top - r.bottom) <= 8 || Math.abs(q.bottom - r.top) <= 8 || Math.abs(q.left - r.right) <= 8 || Math.abs(q.right - r.left) <= 8;
      const c = paint(k);
      return along && edge && c && apart(over(c, L.S.back), over(f, L.S.back)) < 0.03;
    });
  }
  function buttonVeto(el, L) {
    if (faded(el) < 0.6) return 'faded';
    if (!/\p{L}/u.test(L.text)) return 'no letters';
    if (L.svgs.some(cross)) return 'close ×';
    if (L.svgs.some(chevron) || /[▾▼⌄]\s*$/.test(L.text)) return 'menu';
    if (L.dots) return 'dot';
    if (pointer(el, L)) return 'tooltip';
    if (L.texts.some((t) => /underline/.test(cs(t).textDecorationLine))) return 'link';
    if (/^\p{Lu}{1,3}$/u.test(L.text) && L.r.width <= L.r.height * 1.25 && !verb(L.text)) return 'initials';
    if (tinted(L) && (L.r.height < 36 || !verb(L.text))) return 'tinted';
    if (inSet(el)) return 'one of a set';
    return null;
  }
  // Needs a name: small, or pill-shaped and small, or small words.
  // Under 36 px, a button has a strong fill: chips are as small, but outlined or tinted.
  const strong = (L) => L.S.gradient || (L.S.fill && (contrast(L.S.fill, L.S.back) >= 1.35 || lab(L.S.fill).C >= 0.1));
  // Placed by hand outside the layer it's in: something floating over the page.
  const hanging = (el) => {
    if (!/absolute|fixed/.test(cs(el).position) || !el.parentElement) return false;
    const r = box(el), p = box(el.parentElement);
    return r.top < p.top - 2 || r.bottom > p.bottom + 2 || r.left < p.left - 2 || r.right > p.right + 2;
  };
  const solid = (L) => Boolean(L.S.fill && L.ink && contrast(L.S.fill, L.S.back) >= 1.35 && contrast(L.ink, L.S.fill) >= 3);
  const small = (L) => L.r.height < 32 || (L.radius >= L.r.height / 2 - 1 && L.r.height < 36) || L.font < 13 || (L.r.height < 36 && !strong(L));

  // Parts of a field that aren't what's typed: a small label above the value
  // inside the box, and short words or a small box at the far end (a "Post",
  // a "Now" pill, a badge, a key). Null when the rest doesn't fit that.
  function parts(L) {
    if (L.parts !== undefined) return L.parts;
    let main = L.texts[0] || null, float = null;
    const rest = L.texts.slice(1);
    if (L.texts.length >= 2) {
      const [a, b] = L.texts.slice(0, 2).map(letters), [fa, fb] = L.texts.slice(0, 2).map((t) => parseFloat(cs(t).fontSize));
      // What's typed is regular weight: a bold value under a small label is a summary tile.
      if (Math.abs(a.left - b.left) <= 2 && a.bottom <= b.top + 2 && fa <= 13 && fa <= fb - 1 && oneLine(L.texts[0]) && parseFloat(cs(L.texts[1]).fontWeight) <= 500) { float = L.texts[0]; main = L.texts[1]; rest.shift(); }
    }
    if (!main) return (L.parts = L.inner.length ? null : { main, float, trail: [] });
    const g = letters(main);
    // At the far end of the box, well after the words (a second tab sits right after the first).
    const far = (q) => q.left >= g.right + 24 && q.right >= L.r.right - 32 && q.height <= L.r.height - 6 && q.width <= L.r.width * 0.4;
    const ends = L.inner.filter((k) => far(box(k)));
    const loose = rest.filter((t) => !ends.some((k) => k.contains(t)));
    // Words at the end look different from what's typed ("Post", "USD"); the same look is a second option ("List | Board").
    const look = (t) => { const c = cs(t); return [c.color, c.fontWeight, c.fontSize].join(); };
    if (loose.some((t) => look(t) === look(main))) return (L.parts = null);
    const fits = oneLine(main) && L.inner.every((k) => ends.some((e) => e === k || e.contains(k))) && loose.every((t) => far(letters(t)) && words(t.textContent).length <= 2);
    const trail = [...ends.filter((k) => !ends.some((e) => e !== k && e.contains(k))), ...loose];
    return (L.parts = fits && trail.length <= 1 ? { main, float, trail } : null);
  }

  function fieldShape(el, L) {
    const S = L.S;
    if (!(S.fill || S.ring || S.under)) return 'no box';
    if (S.image || S.gradient) return 'picture';
    const P = parts(L);
    if (!P) return L.texts.length > 1 ? 'more than one text' : L.inner.length ? 'boxes inside' : 'lines';
    if (L.imgs.length) return 'picture';
    const { width: w, height: h } = L.r;
    if (h < 24 || h > 64) return 'height';
    if (w < 120 || w < h * 2.5) return 'width';
    const font = P.main ? parseFloat(cs(P.main).fontSize) : 0;
    if (P.main && (font < 11 || font > 20)) return 'text size';
    if (L.svgs.some((s) => { const q = box(s); return q.width > 28 || q.height > 28; })) return 'big icon';
    // Words start at the left, after any icons there.
    if (P.main) {
      const g = letters(P.main);
      const lead = L.svgs.map(box).filter((q) => q.right <= g.left + 1).reduce((m, q) => Math.max(m, q.right), L.r.left);
      if (g.left - lead > 24) return 'words not at the left';
      const mid = (g.left + g.right) / 2, centre = L.r.left + w / 2;
      if (Math.abs(mid - centre) <= Math.max(3, w * 0.06) && g.width < w * 0.6) return 'words centred';
      const trail = [...L.svgs.map(box), ...P.trail.map((k) => (k.children.length ? box(k) : letters(k)))].filter((q) => q.left >= g.right - 1).reduce((m, q) => Math.min(m, q.left), L.r.right);
      if (trail - g.right < (grey(L) ? 12 : Math.max(24, (g.left - lead) + 12))) return 'no room to type';
    }
    return null;
  }
  function fieldVeto(el, L) {
    if (faded(el) < 0.6) return 'faded';
    if (parts(L).trail.some((k) => /^(copy|copied|kopieren|copier|copiar|コピー|复制)\b/i.test(k.textContent.trim()))) return 'copy box';
    if (L.svgs.some(chevron) || /[▾▼⌄⌃▴▲]\s*$/.test(L.text)) return 'select';
    if (tinted(L)) return 'tinted';
    // A dark box on a light page (a snackbar), or a coloured block (a bar, a tag): fields are neutral.
    if (L.S.fill && lum(over(L.S.fill, L.S.back)) < lum(L.S.back) && contrast(L.S.fill, L.S.back) >= 3) return 'dark on light';
    if (L.S.fill && lab(over(L.S.fill, L.S.back)).C >= 0.08) return 'coloured';
    if (L.mono) return 'code';
    if (L.dots) return 'dot';
    if (inList(el)) return 'list row';
    return null;
  }

  // Text in the frame, for labels and for knowing which words are grey.
  let texts, strongest;
  function labelFor(el, aboveOnly, value = 14) {
    const r = box(el);
    for (const t of texts) {
      if (el.contains(t)) continue;
      const g = letters(t);
      if (!g.width || !oneLine(t)) continue;
      const size = parseFloat(cs(t).fontSize);
      if (size < 10 || size > Math.max(15.5, value + 2)) continue;
      // A label sits on the page, not inside a box like this one (the row above in a list).
      if (boxedLike(t, el, r)) continue;
      const above = r.top - g.bottom >= -1 && r.top - g.bottom <= 14 && Math.abs(g.left - r.left) <= 12 && g.right <= r.right + 2;
      const beside = Math.abs((g.top + g.bottom) / 2 - (r.top + r.height / 2)) <= 6 && r.left - g.right >= 0 && r.left - g.right <= 32;
      if (beside && !aboveOnly) return t;
      if (above && !stacked(el)) return t;
    }
    return null;
  }
  function boxedLike(t, el, r) {
    for (let p = t.parentElement; p && p !== root && !p.contains(el); p = p.parentElement) {
      const q = box(p);
      if (q.width >= r.width * 0.8 && (surface(p).any || surface(p).under)) return true;
    }
    return false;
  }
  // Boxes like this one stacked under it with no label of their own: the words
  // above are a heading, not a label.
  function stacked(el) {
    const r = box(el), p = el.parentElement;
    if (!p) return false;
    return [...p.children].some((k) => {
      if (k === el || !shown(k)) return false;
      const q = box(k);
      if (Math.abs(q.height - r.height) > 3 || Math.abs(q.left - r.left) > 3 || q.top <= r.top || q.top - r.bottom > 16) return false;
      return !texts.some((t) => !k.contains(t) && (() => { const g = letters(t); return q.top - g.bottom >= -1 && q.top - g.bottom <= 14 && Math.abs(g.left - q.left) <= 12; })());
    });
  }
  function grey(L) {
    if (!L.ink || !strongest) return false;
    if (L.texts[0] && parseFloat(cs(L.texts[0]).fontWeight) > 500) return false;
    const a = lab(L.ink);
    return a.C < 0.045 && contrast(L.ink, L.S.fill || L.S.back) < strongest * 0.72;
  }
  const PROMPT = /^(enter|type|search|find|write|ask|add a|add an|e\.g\.|eg\b|ex:|choose|select|pick|start typing|what|leave a|message|reply|filter|entrez|saisissez|tapez|rechercher|écrivez|ingrese|ingresa|introduce|escribe|buscar|geben sie|eingeben|suchen|digite|insira|inserisci|scrivi|cerca|voer|zoek|ej\.|z\.\s?b\.|p\.\s?ex)|入力|検索|输入|搜索|請輸入|입력|검색|दर्ज करें|खोजें|लिखें/i;
  // An example of what goes in: "you@example.com".
  const EXAMPLE = /^(you|your|name|me|email|hello|jane|john|first\.last|yourname)@|@(example|email|domain|company|yourcompany|acme)\.[a-z]{2,}$/i;
  // Grey words that read like a placeholder: a prompt, an example, or a short
  // name for what goes in ("Password", "Discount code"). Not a sentence, a count
  // or a state ("No results", "Loading…", "Showing 1–20 of 248").
  function placeholder(text) {
    if (PROMPT.test(text)) return true;
    if (/^[^\s@]+@[^\s@]+$|^(dd|mm|yyyy|yy)([\/.\-](dd|mm|yyyy|yy)){1,2}$|^https?:\/\//i.test(text)) return true;
    if (/[.!…]$|\.\.\.$/.test(text) || /\d/.test(text)) return false;
    if (/^(no|nothing|none|empty|loading|saving|syncing|offline|online|unknown|n\/a)\b/i.test(text)) return false;
    const w = words(text);
    if (w.length <= 3) return true;
    // Longer, it's still a name for what goes in, not a sentence ("You have no invoices").
    return w.length <= 6 && !/^(you|we|i|it|this|that|there|they|he|she|here|all|everything|someone|something|nobody|your account)\b/i.test(text) &&
      !/\b(is|are|was|were|has|have|had|will|won't|can't|don't|doesn't|isn't|aren't|been)\b/i.test(text);
  }

  function kindOf(el, L, label) {
    const said = [label ? label.textContent : '', L.text, ...nameOf(el)].join(' ');
    const g = L.texts[0] ? letters(L.texts[0]) : null;
    if (L.svgs.some((v) => eye(v) && (!g || box(v).left >= g.right - 1)) || /pass(word|code|phrase|wort)|\bpin\b|mot de passe|contraseña|kennwort|senha|wachtwoord|lösenord|hasło|пароль|パスワード|密码|密碼|비밀번호|पासवर्ड|şifre|parola/i.test(said) || /^[•●∙·*]{3,}$/.test(L.text)) return 'password';
    if (/^(search|find|rechercher|buscar|suchen|cerca|pesquisar|zoeken)/i.test(L.text) || L.svgs.some((s) => magnifier(s) && (!g || box(s).right <= g.left + 1))) return 'search';
    const value = (parts(L) && parts(L).main ? parts(L).main.textContent : L.text).trim();
    if (/e-?mail|correo|courriel|メール|邮箱|郵箱|电子邮件|이메일|ईमेल|почта/i.test(said) || /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}([,;]\s*[^\s@,;]+@[^\s@,;]+\.[a-z]{2,})*$/i.test(value)) return 'email';
    if (/search|recherch|buscar|busca|suche|suchen|cerca|pesquis|zoek|検索|搜索|검색|खोज|поиск/i.test(said)) return 'search';
    return 'field';
  }

  function detect(start, layerNames) {
    root = start || document.body;
    names = layerNames && typeof layerNames === 'object' ? layerNames : null;
    styles = new Map(); boxes = new Map(); backs = new Map(); looks = new Map(); glyphs.clear(); fades.clear();
    texts = blocks(root);
    strongest = 0;
    for (const t of texts) { const c = color(cs(t).color); if (c) strongest = Math.max(strongest, contrast(over(c, behind(t)), behind(t))); }
    const found = new Map(), skipped = [];
    const say = (el, kind, why) => found.set(el.id || el, { el, kind, why });
    const all = [...root.querySelectorAll('*')].filter((el) => !isSvg(el) && el.tagName !== 'IMG' && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE' && shown(el));
    const maybe = [];

    // Fields first: a button that ends a form needs to know where the fields are.
    // A shape drawn behind words is part of the layer it's in, not one of its own.
    const behindWords = (el) => el.parentElement && el.parentElement !== root && look(el.parentElement).backing === el;
    for (const el of all) {
      const r = box(el);
      if (r.height > 72 || r.height < 20 || r.width < 100 || behindWords(el)) continue;
      const L = contents(el);
      if (L.all > 80) continue;
      const shape = fieldShape(el, L);
      // A long value fills its field: fine when Paper names it one, or it has a caret.
      if (shape && !(shape === 'no room to type' && (namedField(el) === 'yes' || L.bars.length))) continue;
      const n = namedField(el);
      if (n === 'no') { skipped.push({ el, kind: 'field', why: 'name' }); continue; }
      const veto = fieldVeto(el, L);
      if (veto && n !== 'yes') { skipped.push({ el, kind: 'field', why: veto }); continue; }
      // Small, or with tiny words (a search box in a screenshot of an app): only when named.
      const typed = parts(L).main;
      if ((r.height < 28 || (typed && parseFloat(cs(typed).fontSize) < 12)) && n !== 'yes') { skipped.push({ el, kind: 'field', why: 'small' }); continue; }
      const label = labelFor(el, !L.texts.length, parts(L).main ? parseFloat(cs(parts(L).main).fontSize) : 14);
      // An empty box is only a field with a ring or a line, and a label above it.
      if (!L.texts.length && !L.bars.length && n !== 'yes' && !(label && (L.S.ring || L.S.under))) { skipped.push({ el, kind: 'field', why: 'empty' }); continue; }
      const why = n === 'yes' ? 'name' : L.bars.length ? 'caret' : label ? 'label' : parts(L).float ? 'floating label' : EXAMPLE.test(L.text) ? 'example' : grey(L) && placeholder(L.text) ? 'placeholder' : grey(L) && PROMPT.test(L.text) ? 'prompt' : L.svgs.some(magnifier) ? 'magnifier' : /^[•●∙·*]{3,}$/.test(L.text) ? 'dots' : null;
      if (!why) { skipped.push({ el, kind: 'field', why: 'no second sign' }); continue; }
      say(el, kindOf(el, L, label), why);
    }
    // A field inside a field is the same field: keep the outer one.
    for (const [k, v] of [...found]) { let p = v.el.parentElement; while (p && p !== root) { if (found.has(p.id || p) && found.get(p.id || p).kind !== 'button') { found.delete(k); break; } p = p.parentElement; } }
    const fields = [...found.values()].map((v) => v.el);

    for (const el of all) {
      const r = box(el);
      if (r.height > 72 || r.height < 20 || behindWords(el) || fields.some((f) => f === el || f.contains(el) || el.contains(f))) continue;
      const L = contents(el);
      if (L.all > 60) continue;
      const shape = buttonShape(el, L);
      if (shape) continue;
      const n = named(el, 'button');
      if (n === 'no') { skipped.push({ el, kind: 'button', why: 'name' }); continue; }
      const veto = buttonVeto(el, L);
      if (veto && n !== 'yes') { skipped.push({ el, kind: 'button', why: veto }); continue; }
      if (!L.S.any && !L.S.lift) { maybe.push({ el, L, n }); continue; }
      // Small is fine for a solid button that says what it does ("Follow"): chips aren't solid.
      // Not for one hanging off the layer it's in, as a tooltip does.
      if (small(L) && n !== 'yes' && !(verb(L.text) && solid(L) && L.r.height >= 24 && L.font >= 12 && L.group.left - L.r.left >= 10 && L.r.right - L.group.right >= 10 && !hanging(el))) { skipped.push({ el, kind: 'button', why: 'small' }); continue; }
      if (n === 'yes') { say(el, 'button', 'name'); continue; }
      if (verb(L.text)) { say(el, 'button', 'verb'); continue; }
      if (SOLID_STATES.has(L.text.toLowerCase()) && solid(L) && L.r.height >= 36) { say(el, 'button', 'verb'); continue; }
      maybe.push({ el, L, n });
    }
    // The rest: a button that ends a form, or one beside a button.
    const buttons = () => [...found.values()].filter((v) => v.kind === 'button').map((v) => v.el);
    for (const { el, L, n } of maybe) {
      const r = box(el), boxed = L.S.any || L.S.lift;
      if (boxed && !small(L)) {
        let p = el.parentElement;
        for (let i = 0; i < 4 && p && p !== root; i++, p = p.parentElement) {
          const inside = fields.filter((f) => p.contains(f));
          if (!inside.length) continue;
          const low = Math.max(...inside.map((f) => box(f).bottom)), wide = Math.max(...inside.map((f) => box(f).width));
          const left = Math.min(...inside.map((f) => box(f).left)), right = Math.max(...inside.map((f) => box(f).right));
          const strong = L.S.gradient || (L.S.fill && contrast(L.S.fill, L.S.back) >= 1.35);
          // Right under the last field (not a toast at the far end of the page), within the fields' width.
          const under = r.top >= low - 1 && r.top - low <= 96 && r.left >= left - 8 && r.right <= right + 8;
          if (under && (strong || r.width >= wide * 0.8)) { say(el, 'button', 'ends a form'); break; }
          break;
        }
        if (found.has(el.id || el)) continue;
      }
      const mates = buttons().filter((b) => b.parentElement === el.parentElement && Math.abs(box(b).height - r.height) <= 2 && Math.abs(box(b).top - r.top) <= 3);
      if (mates.length && el.parentElement.children.length <= 3 && (n === 'yes' || verb(L.text)) && (boxed || (L.group.left - r.left >= 8 && r.right - L.group.right >= 8))) say(el, 'button', 'beside a button');
      else skipped.push({ el, kind: 'button', why: boxed ? 'no second sign' : 'no box' });
    }

    // The eye of a password field: the icon at its end.
    for (const v of [...found.values()]) {
      if (v.kind !== 'password') continue;
      const L = contents(v.el), g = L.texts[0] ? letters(L.texts[0]) : { right: box(v.el).left };
      const end = L.svgs.filter((s) => box(s).left >= g.right - 1).at(-1);
      if (!end) continue;
      let eye = end, p = end.parentElement;
      while (p && p !== v.el) { const q = box(p); if (q.width <= 40 && q.height <= 40 && !blocks(p).length && contents(p).svgs.length === 1) eye = p; p = p.parentElement; }
      say(eye, 'eye', 'end of a password field');
    }
    return { found: [...found.values()], skipped };
  }
  return { detect };
})`;
