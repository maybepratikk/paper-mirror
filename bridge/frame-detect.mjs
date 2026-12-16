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
//    chevron at its end), an alert (tinted), a list row, code, a box that
//    holds a button, a dashed box ("+ Add card"), or a link beside "Copy".
// 3. A second sign that agrees. A button: its words start with a verb ("Sign
//    in", "Get started"), it ends a form, or it sits beside a button that has
//    one. A field: a caret, a label right above or beside it (not over a
//    raised card: that's its column's title), or a search icon. Grey words
//    count only when they ask for something ("Email address", "City or ZIP",
//    "Where to?") or a button comes right after them ("… | Apply"): an info
//    box, a location pill or a "Free shipping" strip has grey words too.
//    A label isn't enough alone, as a page in view mode shows its values in
//    boxes under labels: the box also has to look typed in (empty, a
//    placeholder or a made-up example, dark words on a plain box, an eye, a
//    button to send it), and not show a time, a date or an empty state
//    ("Updated 3 hours ago", "14 Oct 2026", "No notifications yet").
//
// A button with just an icon is a square box, 32 to 64 px, with a ring, a
// shadow or a strong fill and one small icon in its middle. It counts only
// where such a button is: beside a button, right after a field (send, search,
// filter), one of a toolbar's, floating with a shadow by the side of what it's
// over, or a back arrow at the top left. A tinted tile, a chevron or ×, and a
// circle with words right under it (a quick action: the whole is the control)
// stay as drawn.
//
// What comes before what's typed isn't typed: a currency ("$"), "@", a web
// address's start ("https://", "acme.com/"), a country's code ("+44 ⌄"). A
// field with one is judged on what's after it, and says which layer that is
// (text), so typing goes there, as it does under a floating label.
//
// A box to write a few lines in (a textarea) is taller, 64 to 320 px, with a
// ring and no shadow, and one text at its top left; at most a count at its
// bottom right ("62 / 160") and a corner to drag. It needs a label above it
// or grey words that ask for something, and says it takes lines.
//
// Paper's layer names, when the mirror has them, settle it either way: "Button",
// "Primary" or "Input" count as the second sign, and "Tag", "Chip", "Tab",
// "Info box" or "DatePicker" keep a layer as drawn, whatever its group's name. Small buttons (under 32 px, small pills, small text)
// need a name. Whatever its name, a control drawn switched off (faded, named
// "Disabled", words washed out) or under a dimmed layer over the page (behind
// a modal) stays as drawn: it does nothing on a page either.
//
// It's a string, not a function, for the same reason as in frame-update.mjs.
export const frameDetect = String.raw`(function () {
  const BUTTON_NAMES = /^(button|buttons|btn|cta|submit|bouton|boton|botón|botao|botão|knopf|schaltfläche|pulsante|knop|बटन|زر)$/;
  const BUTTON_UNSPACED = /按钮|按鈕|ボタン|버튼/;
  const STYLE_NAMES = /^(primary|secondary|tertiary)$/;
  const FIELD_NAMES = /^(input|field|textfield|textbox|textarea|search|searchbar|email|password|champ|campo|eingabefeld|eingabe|zoekveld|इनपुट|حقل)$/;
  const FIELD_UNSPACED = /输入框|輸入框|入力欄|입력창|搜索框|搜尋框/;
  // Words that also say what a button does ("Search", "Email") don't make it a field.
  const FIELD_ONLY = /^(input|field|textfield|textbox|textarea|searchbar|champ|campo|eingabefeld|eingabe|zoekveld|इनपुट|حقل)$/;
  // A control drawn switched off stays as drawn, named a button or not.
  const OFF_NAMES = /^(disabled|inactive|readonly|locked)$/;
  const NOT_NAMES = /^(tag|tags|chip|chips|badge|badges|pill|pills|status|token|tokens|tab|tabs|segment|segments|segmented|toggle|switch|checkbox|radio|avatar|kbd|keycap|tooltip|toast|card|tile|stat|stats|label|banner|alert|callout|info|information|notice|hint|tip|tips|menu|item|row|cell|nav|link|links|breadcrumb|pagination|page|select|dropdown|option|picker)$/;
  // Words that start what a button says. A word that is also a state ("Open",
  // "Done", "New", "Review") isn't enough on its own.
  const VERBS = new Set(('accept add agree allow apply approve archive ask attach book browse build buy call cancel change ' +
    'check checkout choose claim clear close compare complete configure confirm connect contact continue copy create ' +
    'decline delete deploy disable discard discover dismiss donate download duplicate edit enable enroll explore export forget ' +
    'finish follow generate get give go grab import install invite join keep learn leave let load log login logout ' +
    'manage merge move next order pay place play post preview print proceed publish purchase read redeem refresh ' +
    'compose write filter register reject remind remove rename renew reply report request reserve resend reset restore resume retry return ' +
    'notify revoke run save schedule search see select send set setup share shop show sign signin signup skip sort start ' +
    'submit subscribe switch talk track transfer try turn undo unlock unsubscribe update upgrade upload use verify ' +
    'view visit vote watch withdraw back previous yes ok okay got forward resolve reveal roll assign mark hide pin mute ' +
    'block deny launch begin redo rate translate convert calculate record stop pause snooze scan pair boost commit push sync email message disconnect reconnect regenerate reindex resync').split(' '));
  // States that are also what a solid button says when it's big enough: "Done".
  const SOLID_STATES = new Set(['done', 'open', 'review']);
  const STATES = new Set(('new open closed done live draft active inactive pending archived beta pro free paid unpaid ' +
    'failed success error review approved rejected sale hot featured online offline busy away default verified premium ' +
    'trial expired overdue due scheduled sent delivered shipped cancelled canceled completed blocked').split(' '));
  // The same in other languages. Some put the verb last ("Konto erstellen",
  // "जमा करें"), so any of the words counts; scripts without spaces are
  // matched inside the words.
  const VERBS_ELSEWHERE = new Set(('synchroniser synchronisieren sincronizar sincronizza synchroniseren ' +
    'continuer connecter connexion inscrire inscription créer envoyer valider enregistrer annuler suivant ' +
    'commencer acheter ajouter rechercher confirmer supprimer modifier télécharger payer réserver essayer démarrer rejoindre accepter refuser fermer ' +
    'anmelden abmelden registrieren weiter senden absenden speichern abbrechen kaufen bestellen suchen starten loslegen hinzufügen löschen ' +
    'bearbeiten bestätigen herunterladen einloggen fortfahren buchen bezahlen erstellen zurücksetzen teilen ' +
    'explorar explorer erkunden entdecken découvrir descubrir esplora scopri ontdek ' +
    'pedir ordenar einlösen iniciar entrar registrarse registrar enviar guardar cancelar continuar siguiente comprar buscar crear empezar comenzar descargar aceptar ' +
    'rechazar eliminar borrar editar pagar reservar probar unirse únete añadir agregar solicitar suscribirse acceder cerrar ' +
    'cadastrar salvar próximo pesquisar criar começar baixar aceitar excluir assinar adicionar ' +
    'accedi registrati invia salva annulla continua avanti acquista compra cerca crea inizia scarica accetta conferma elimina prenota aggiungi iscriviti ' +
    'inloggen aanmelden registreren verzenden opslaan annuleren doorgaan volgende kopen zoeken ' +
    'करें करे भेजें सहेजें खोजें खरीदें जुड़ें देखें बदलें हटाएं हटाएँ रखें ' +
    'تسجيل الدخول دخول إرسال ارسال حفظ متابعة إلغاء الغاء شراء').split(' '));
  const VERBS_UNSPACED = /查询|查詢|重置|筛选|篩選|入れる|ログイン|サインイン|登録|送信|保存|キャンセル|次へ|続ける|購入|検索|始める|ダウンロード|作成|追加|削除|申し込|予約|登录|登入|注册|註冊|提交|发送|發送|取消|继续|繼續|下一步|购买|購買|搜索|确认|確認|确定|確定|开始|開始|下载|下載|创建|建立|添加|删除|预订|로그인|가입|제출|저장|취소|계속|다음|구매|검색|확인|시작|다운로드|만들기|추가|삭제|예약/;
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
    return { fill, ring, under, lift, image, gradient, back, tone: mixed, any: Boolean(fill || ring || gradient || image) };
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
  // A text caret, not a toolbar's divider right between two groups of icons.
  const caretIn = (L) => L.bars.some((b) => {
    const q = box(b), mid = q.top + q.height / 2;
    const on = L.svgs.map(box).filter((v) => Math.abs(v.top + v.height / 2 - mid) <= q.height / 2 + 4);
    return !(on.some((v) => v.right <= q.left + 1 && q.left - v.right <= 24) && on.some((v) => v.left >= q.right - 1 && v.left - q.right <= 24));
  });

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
  // A padlock: a body as wide as it's high or wider, in the lower part,
  // under an arch that stays within it.
  function padlock(svg) {
    if (svg.tagName === 'IMG') return false;
    const f = frameOf(svg), body = svg.querySelector('rect');
    if (!body) return false;
    const x = +body.getAttribute('x') || 0, y = +body.getAttribute('y') || 0, w = +body.getAttribute('width'), h = +body.getAttribute('height');
    if (!(w > 0 && h > 0) || w < h || w < f.w * 0.5 || y < f.y + f.h * 0.3) return false;
    const up = points(svg).filter(([, py]) => py < y - 0.5);
    if (up.length < 2) return false;
    const xs = up.map((p) => p[0]), ys = up.map((p) => p[1]);
    return Math.min(...xs) >= x - 0.5 && Math.max(...xs) <= x + w + 0.5 && Math.min(...ys) <= y - f.h * 0.12;
  }
  // A pencil: one thin outline along the diagonal, from the bottom left
  // corner to the top right.
  function pencil(svg) {
    if (svg.tagName === 'IMG' || svg.querySelector('circle, rect, ellipse')) return false;
    const f = frameOf(svg), pts = points(svg);
    if (pts.length < 3) return false;
    const x = (p) => (p[0] - f.x) / f.w, y = (p) => (p[1] - f.y) / f.h;
    return pts.some((p) => x(p) <= 0.3 && y(p) >= 0.7) && pts.some((p) => x(p) >= 0.7 && y(p) <= 0.3) && pts.every((p) => Math.abs(x(p) + y(p) - 1) / Math.SQRT2 <= 0.2);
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
      // Its line stays round the V (a paperclip's loop goes on past it).
      const slack = Math.max(drop * 0.35, f.h * 0.1), ys = [a[1], b[1], c[1]];
      if (line.some((p) => p[1] < Math.min(...ys) - slack || p[1] > Math.max(...ys) + slack || p[0] < Math.min(a[0], c[0]) - slack || p[0] > Math.max(a[0], c[0]) + slack)) continue;
      // An arrow, not a menu's chevron: a line runs back from the point ("Download ↓").
      const back = Math.sign(a[1] - b[1]), near = (p) => Math.hypot(p[0] - b[0], p[1] - b[1]) <= f.w * 0.08;
      const shaft = (p) => Math.abs(p[0] - b[0]) <= f.w * 0.08 && (p[1] - a[1]) * back > drop * 0.3;
      if (points(svg, true).some((l) => l.some((p, j) => j && ((near(p) && shaft(l[j - 1])) || (near(l[j - 1]) && shaft(p)))))) continue;
      return true;
    }
    return false;
  }
  // A field's own icons, not those of a box at its end (a search box in a bar).
  const ownIcons = (L) => { const P = parts(L); return L.svgs.filter((v) => !(P && P.trail.some((k) => k !== v && k.contains(v)))); };
  // Words that could be typed in a search: short, not a sentence about one
  // ("Results for “shoes”", "Showing 248 results").
  const query = (text) => { const w = words(text); return w.length >= 1 && w.length <= 4 && !/["“”„«»「」『』]/.test(text) && !/^(showing|results?|found|matches|no)\b/i.test(text); };
  // A magnifier: a big circle, with a line going out from it down and right,
  // and nothing else outside it (a tag's hole is a tiny circle in its corner).
  function magnifier(svg) {
    if (svg.tagName === 'IMG') return false;
    const c = svg.querySelector('circle');
    if (!c) return false;
    const cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), r = +c.getAttribute('r');
    if (!(r >= frameOf(svg).w * 0.2)) return false;
    const out = points(svg).filter(([x, y]) => Math.hypot(x - cx, y - cy) > r * 1.15);
    return out.length > 0 && out.every(([x, y]) => x > cx + r * 0.5 && y > cy + r * 0.5);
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
    // Buttons side by side that each say what they do, ending with a solid one
    // ("Filter", "Share", "New task"; "Pause", "Stop recording"): a toolbar's.
    // Tabs drawn as buttons show the chosen one solid, first or anywhere.
    const worded = [el, ...row].sort((a, b) => box(a).left - box(b).left).map((k) => contents(k)).filter((M) => M.texts.length);
    const toolbar = worded.length >= 2 && worded.every((M) => M.S.any && verb(M.text)) && solid(worded.at(-1)) && worded.at(-1).r.height >= 32;
    if (!toolbar && row.length >= 2 && new Set(kinds).size < kinds.length) return true;
    if (!toolbar && row.length >= 1 && /^wrap/.test(cs(p).flexWrap)) return true;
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
    if (kind === 'button' && (w.some((x) => BUTTON_NAMES.test(x)) || /button/.test(join) || BUTTON_UNSPACED.test(join))) return 'yes';
    if (kind === 'field' && (w.some((x) => FIELD_NAMES.test(x)) || FIELD_UNSPACED.test(join))) return 'yes';
    if (w.some((x) => NOT_NAMES.test(x))) return 'no';
    // "Primary" alone says how it looks; it's a button when nothing says otherwise.
    if (kind === 'button' && w.some((x) => STYLE_NAMES.test(x))) return 'yes';
    if (kind === 'button' && (w.some((x) => FIELD_ONLY.test(x)) || FIELD_UNSPACED.test(join))) return 'no';
    if (kind === 'field' && (w.some((x) => BUTTON_NAMES.test(x) || STYLE_NAMES.test(x)) || /button/.test(join) || BUTTON_UNSPACED.test(join))) return 'no';
    return null;
  }
  // A field may be named by the group it's in, with its label: "Field".
  function namedField(el) {
    const own = named(el, 'field');
    if (own) return own;
    if (nameOf(el).some((x) => NOT_NAMES.test(x))) return 'no';
    let p = el.parentElement;
    for (let i = 0; i < 2 && p && p !== root; i++, p = p.parentElement) {
      const w = nameOf(p);
      if ((w.some((x) => FIELD_NAMES.test(x)) || FIELD_UNSPACED.test(w.join(''))) && !w.some((x) => NOT_NAMES.test(x))) return 'yes';
    }
    return null;
  }

  // Words that start like a button's.
  function verb(text) {
    const w = words(text.replace(/^[+＋]\s*(?=\p{L})/u, 'add '));
    if (!w.length || w.length > 5) return false;
    if (w.length === 1 && STATES.has(w[0])) return false;
    if (/[!?]|\.\s|\.$/.test(text)) return false;
    // A countdown ("Skip ad in 5"): not yet.
    if (/\bin\s+\d+\s*(s|secs?|seconds?)?$/i.test(text.trim())) return false;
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
    // Wider only when rounded and solid, inside the page's margins, and named
    // a button: a desktop form's full-width "Pay". Drawn alone, it's as likely
    // a banner or a status bar ("Complete").
    const whole = box(root);
    if (w < h * 0.9 || (w > 720 && !(w <= 1280 && L.radius >= 4 && solid(L) && L.r.left - whole.left >= 8 && whole.right - L.r.right >= 8 && named(el, 'button') === 'yes'))) return 'width';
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
  // A button with just an icon: a box as wide as it's high, 32 to 64 px, drawn
  // with a ring, a shadow or a strong fill (a soft grey or tinted square is an
  // icon's tile in a list or a card), one small icon in its middle, nothing else.
  function iconShape(el, L) {
    if (L.texts.length || L.imgs.length || L.svgs.length !== 1 || L.inner.length) return false;
    const { width: w, height: h } = L.r, S = L.S;
    if (h < 32 || h > 64 || Math.abs(w - h) > Math.max(2, h * 0.1)) return false;
    if (S.image || S.gradient || !(S.ring || S.lift || strong(L))) return false;
    const q = box(L.svgs[0]);
    if (q.width < 12 || q.height < 12 || q.width > h * 0.6 || q.height > h * 0.6) return false;
    return Math.abs(q.left + q.width / 2 - (L.r.left + w / 2)) <= Math.max(3, w * 0.08) && Math.abs(q.top + q.height / 2 - (L.r.top + h / 2)) <= Math.max(3, h * 0.08);
  }
  // An icon's colour: its strokes', or its fill's.
  function iconInk(svg) {
    const shape = svg.querySelector('path, circle, rect, line, polyline, polygon, ellipse') || svg;
    const s = cs(shape);
    return (s.stroke && s.stroke !== 'none' && color(s.stroke)) || color(s.fill);
  }
  function iconVeto(el, L) {
    const v = L.svgs[0], ink = iconInk(v), under = L.S.fill || L.S.back;
    // A tint with an icon of the same colour: a feature's or a status's mark.
    if (L.S.fill && ink && tinted({ ...L, ink: over(ink, under) })) return 'tinted';
    if (chevron(v)) return 'menu';
    if (cross(v)) return 'close ×';
    // Words right under it: the icon of a tile ("Send" under its circle), which is the control.
    const r = L.r, mid = r.left + r.width / 2;
    if (texts.some((t) => { if (el.contains(t)) return false; const g = letters(t); return g.top >= r.bottom - 1 && g.top - r.bottom <= 14 && Math.abs((g.left + g.right) / 2 - mid) <= Math.max(6, r.width * 0.2); })) return 'caption';
    return null;
  }
  // One of two or more icon buttons drawn alike, side by side and a little
  // apart (a toolbar, previous and next), not in a track of their own (that's
  // a segmented control).
  function iconSet(el, L) {
    const p = el.parentElement;
    if (!p || surface(p).any) return false;
    const r = L.r, kind = (M) => [M.S.ring, M.S.lift, Math.round(M.r.height), Math.round(M.radius)].join();
    const line = [...p.children].filter((k) => k === el || (shown(k) && !isSvg(k) && Math.abs(box(k).top - r.top) <= 3 && iconShape(k, contents(k)) && kind(contents(k)) === kind(L))).sort((a, b) => box(a).left - box(b).left);
    const i = line.indexOf(el), near = (a, b) => { const d = box(b).left - box(a).right; return d >= 2 && d <= 24; };
    return (i > 0 && near(line[i - 1], el)) || (i < line.length - 1 && near(el, line[i + 1]));
  }
  // A back arrow: a point to the left, its two ends level with each other.
  function leftward(svg) {
    if (svg.tagName === 'IMG') return false;
    const f = frameOf(svg);
    for (const line of points(svg, true)) for (let i = 0; i + 2 < line.length; i++) {
      const [a, b, c] = [line[i], line[i + 1], line[i + 2]];
      if (Math.abs(a[0] - c[0]) <= f.w * 0.08 && b[0] < Math.min(a[0], c[0]) - f.w * 0.12 && Math.abs((a[1] + c[1]) / 2 - b[1]) <= f.h * 0.08 && Math.abs(a[1] - c[1]) >= f.h * 0.25) return true;
    }
    return false;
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
  // Drawn switched off, or out of reach: it stays as drawn, whatever its name
  // says, as a disabled control does nothing either. Faded (a loading button
  // is at 0.85), named so, words washed out on a pale fill or grey on grey,
  // or under a dimmed layer over the page (a modal's).
  const FADED = 0.75;
  function washed(L) {
    if (!L.ink || L.S.gradient || L.S.image) return false;
    const under = L.S.fill || L.S.back, c = contrast(L.ink, under), f = lab(under), i = lab(L.ink);
    return (c < 2 && f.L >= 0.78) || (f.C < 0.03 && i.C < 0.03 && c < 2.6);
  }
  let scrims = [];
  let every = []; // every layer in the frame
  function off(el, L, kind) {
    if (faded(el) < FADED) return 'faded';
    for (let p = el, i = 0; i < 3 && p && p !== root; i++, p = p.parentElement) {
      const w = nameOf(p);
      if (w.some((x) => OFF_NAMES.test(x)) || /readonly/.test(w.join(''))) return 'off';
    }
    if (kind === 'button' && washed(L)) return 'washed out';
    const r = box(el), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
    if (scrims.some((s) => !s.contains(el) && !el.contains(s) && el.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING && (() => { const q = box(s); return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom; })())) return 'under a dimmed layer';
    return null;
  }
  // A dimmed layer over the page: placed by hand, see-through, over most of it.
  function dimmed(all) {
    const area = (q) => q.width * q.height;
    const whole = Math.max(area(box(root)), ...[...root.children].map((k) => area(box(k))));
    return all.filter((el) => {
      if (!/absolute|fixed/.test(cs(el).position)) return false;
      const c = color(cs(el).backgroundColor);
      return Boolean(c) && c[3] >= 0.15 && c[3] <= 0.95 && area(box(el)) >= whole * 0.5;
    });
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
  // Placed by hand on its own: floating over the page, not a layer of a row.
  // Its box, or one around it that holds only it (and a pointer).
  const placed = (el) => /absolute|fixed/.test(cs(el).position) || (Boolean(el.parentElement) && el.parentElement !== root && /absolute|fixed/.test(cs(el.parentElement).position) && [...el.parentElement.children].every((k) => k === el || !k.textContent.trim()));
  // A tooltip: a label right over, under or beside what it's about. Raised,
  // by an icon button and centred on it ("Mute microphone" over the mic). Or
  // placed by hand in a colour of its own, with no icon, by something in the
  // page's own flow: an icon, an avatar, or (over or under it) a worded
  // button, disabled or not, centred or clamped to an edge ("Upgrade to
  // export" under Export, "Copy" from the copy icon's left edge).
  const tooltip = (el, L, fields) => {
    if (L.r.height > 36) return false;
    const r = L.r, floating = !L.svgs.length && placed(el) && Boolean(L.S.fill) && contrast(L.S.fill, L.S.back) >= 1.35;
    if (!L.S.lift && !floating) return false;
    return every.some((b) => {
      if (b === el || b.contains(el) || el.contains(b) || b === root) return false;
      const q = box(b), x = q.left + q.width / 2, y = q.top + q.height / 2;
      const vgap = Math.max(q.top - r.bottom, r.top - q.bottom), hgap = Math.max(q.left - r.right, r.left - q.right);
      const bare = !b.textContent.trim();
      if (L.S.lift && bare && q.width >= 24 && q.height >= 24 && q.width <= 64 && q.height <= 64) {
        const over = x >= r.left && x <= r.right && vgap >= -1 && vgap <= 16;
        const by = Math.abs(y - (r.top + r.height / 2)) <= 8 && hgap >= -1 && hgap <= 16;
        const M = contents(b);
        if ((over || by) && M.svgs.length === 1 && !M.texts.length && (M.S.any || M.S.lift)) return true;
      }
      if (!floating || placed(b) || fields.some((f) => f === b || f.contains(b) || b.contains(f))) return false;
      const across = Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0 && vgap >= -1 && vgap <= 16;
      const along = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) >= Math.min(r.height, q.height) / 2 && hgap >= -1 && hgap <= 16;
      if (!across && !along) return false;
      if (q.width < 16 || q.height < 16 || q.height > 56) return false;
      const M = contents(b);
      if (bare) {
        if (q.width > 64 || q.height > 64) return false;
        const round = Math.abs(q.width - q.height) <= 2 && M.radius >= q.height / 2 - 1 && q.height >= 20;
        return M.svgs.length === 1 || (round && (M.S.any || M.S.ring));
      }
      // A worded one, or an avatar's initials.
      const w = words(M.text);
      if (Math.abs(q.width - q.height) <= 2 && M.radius >= q.height / 2 - 1 && w.length === 1 && /^\p{Lu}{1,3}$/u.test(M.text)) return true;
      return across && M.S.any && w.length && w.length <= 4 && q.height >= 24 && q.width <= 360 && blocks(b).length <= 2;
    });
  };
  // A pill in a column of pills, one a row, each in a colour of its own and
  // as wide as its words, most saying how it went ("Deploy failed", "Approve
  // to deploy", "Build passing", "Review required"): it says how each row
  // stands. Buttons down a column are alike, or say what they do.
  const how = (text) => { const w = words(text); return w.length >= 2 && w.length <= 4 && (STATES.has(w.at(-1)) || /^\p{L}{3,}(ed|ing)$/u.test(w.at(-1)) || w.at(-1) === 'required'); };
  const statusColumn = (el, L) => {
    if (!L.S.fill || L.svgs.length) return false;
    const r = L.r;
    const peers = every.filter((b) => {
      if (b === el || b.contains(el) || el.contains(b) || !b.textContent.trim()) return false;
      const q = box(b);
      if (Math.abs(q.left - r.left) > 2 || Math.abs(q.height - r.height) > 1 || (q.top < r.bottom && q.bottom > r.top)) return false;
      const M = contents(b);
      return Boolean(M.S.fill) && !M.svgs.length && M.texts.length >= 1 && Math.abs(M.radius - L.radius) <= 1;
    });
    if (peers.length < 2 || !peers.some((b) => apart(contents(b).S.fill, L.S.fill) >= 0.08) || !peers.some((b) => Math.abs(box(b).width - r.width) > 4)) return false;
    const column = [L.text, ...peers.map((b) => contents(b).text)];
    return column.filter(how).length * 2 > column.length;
  };
  // An icon button drawn much fainter than its twins beside it (same size,
  // same shape): switched off, as a faded one is.
  const faintTwin = (el, L, twins) => {
    if (L.svgs.length !== 1) return false;
    const under = L.S.fill || L.S.back, ink = iconInk(L.svgs[0]);
    if (!ink || contrast(over(ink, under), under) >= 1.7) return false;
    return twins.some(({ el: b, L: M }) => b !== el && !b.contains(el) && !el.contains(b) && M.svgs.length === 1 && Math.abs(M.r.width - L.r.width) <= 2 && Math.abs(M.r.height - L.r.height) <= 2
      && Math.abs(M.radius - L.radius) <= 2 && Math.abs(M.r.top - L.r.top) <= 80 && (() => { const u = M.S.fill || M.S.back, i = iconInk(M.svgs[0]); return Boolean(i) && contrast(over(i, u), u) >= 3; })());
  };
  const small = (L) => L.r.height < 32 || (L.radius >= L.r.height / 2 - 1 && L.r.height < 36) || L.font < 13 || (L.r.height < 36 && !strong(L));

  // What comes before what's typed and isn't typed: a currency, "@", a web
  // address's start ("https://", "acme.com/", "/blog/"), a country's code ("+44").
  const PREFIX = /^([$€£¥₹₩₽₺₪฿₫]|[A-Z]{1,3}\$|@|https?:\/\/|www\.|[\w.-]+\.[a-z]{2,}\/[\w\/-]*|\/[\w\/-]*\/|(\p{RI}\p{RI}\s*)?(\p{Lu}{2}\s*)?\+\d{1,4})$/u;
  // Parts of a field that aren't what's typed: a small label above the value
  // inside the box, what comes before it on its line ("$", "@", "https://",
  // "+44", in a cell of its own or not), and short words or a small box at the
  // far end (a "Post", a "Now" pill, a badge, a key, "USD"). Null when the rest
  // doesn't fit that.
  function parts(L) {
    if (L.parts !== undefined) return L.parts;
    let float = null, lead = null, cell = null, i = 0;
    if (L.texts.length >= 2) {
      const [a, b] = L.texts.slice(0, 2).map(letters), [fa, fb] = L.texts.slice(0, 2).map((t) => parseFloat(cs(t).fontSize));
      // What's typed is regular weight: a bold value under a small label is a summary tile.
      if (Math.abs(a.left - b.left) <= 2 && a.bottom <= b.top + 2 && fa <= 13 && fa <= fb - 1 && oneLine(L.texts[0]) && parseFloat(cs(L.texts[1]).fontWeight) <= 500) { float = L.texts[0]; i = 1; }
    }
    if (L.texts.length >= i + 2 && PREFIX.test(L.texts[i].textContent.trim()) && oneLine(L.texts[i])) {
      const [a, b] = [letters(L.texts[i]), letters(L.texts[i + 1])];
      // Right before what's typed, on its line, after a chevron to pick it if there's one ("+44 ⌄").
      const end = L.svgs.map(box).filter((q) => q.left >= a.right - 1 && q.right <= b.left + 1).reduce((m, q) => Math.max(m, q.right), a.right);
      if (Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) <= 4 && b.left >= a.right - 1 && b.left - end <= 32 && a.left - L.r.left <= 24) {
        lead = L.texts[i++];
        // Its own cell at the start of the box ("https://" on grey), with nothing typed in it.
        cell = L.inner.find((k) => k.contains(lead) && !k.contains(L.texts[i]) && box(k).left - L.r.left <= 8 && box(k).right <= b.left) || null;
      }
    }
    const main = L.texts[i] || null, rest = L.texts.slice(i + 1);
    if (!main) return (L.parts = L.inner.length ? null : { main, float, lead, trail: [] });
    const g = letters(main);
    // At the far end of the box, well after the words (a second tab sits right after the first).
    const far = (q) => q.left >= g.right + 24 && q.right >= L.r.right - 32 && q.height <= L.r.height - 6 && q.width <= L.r.width * 0.4;
    const ends = L.inner.filter((k) => far(box(k)));
    const loose = rest.filter((t) => !ends.some((k) => k.contains(t)));
    // Words at the end look different from what's typed ("Post", "USD"); the same look is a second option ("List | Board").
    const look = (t) => { const c = cs(t); return [c.color, c.fontWeight, c.fontSize].join(); };
    if (loose.some((t) => look(t) === look(main))) return (L.parts = null);
    const fits = oneLine(main) && L.inner.every((k) => ends.some((e) => e === k || e.contains(k)) || (cell && (k === cell || cell.contains(k)))) && loose.every((t) => far(letters(t)) && words(t.textContent).length <= 2);
    const trail = [...ends.filter((k) => !ends.some((e) => e !== k && e.contains(k))), ...loose];
    return (L.parts = fits && trail.length <= 1 ? { main, float, lead, cell, trail } : null);
  }

  // A field with words before what's typed ("$", "https://"), judged on what's typed.
  function own(L) {
    const P = parts(L);
    if (!P || !P.lead) return L;
    const s = cs(P.main);
    return { ...L, texts: [P.main], text: P.main.textContent.trim(), ink: over(color(s.color), L.S.fill || L.S.back), mono: /mono|courier|consolas|menlo|monaco/i.test(s.fontFamily) };
  }

  // A box to write a few lines in. Its parts are set as a field's are, so the
  // field's vetoes apply to it.
  const COUNT = /^\d+\s*\/\s*\d+$/;
  function areaShape(el, L) {
    const { S, r } = L;
    if (!S.ring || S.lift || S.image || S.gradient) return 'no ring';
    if (r.height <= 64 || r.height > 320 || r.width < 240) return 'size';
    if (L.imgs.length || L.inner.length || !L.texts.length || L.texts.length > 2) return 'contents';
    const [main, count] = L.texts, g = letters(main), font = parseFloat(cs(main).fontSize);
    if (g.left - r.left > 16 || g.top - r.top > 16) return 'words not at the top left';
    if (font < 11 || font > 20 || parseFloat(cs(main).fontWeight) > 500) return 'text size';
    const corner = (q) => r.right - q.right <= 48 && r.bottom - q.bottom <= 24;
    if (count && !(COUNT.test(count.textContent.trim()) && corner(letters(count)))) return 'more than one text';
    if (L.svgs.some((v) => { const q = box(v); return q.width > 12 || q.height > 12 || !corner(q); })) return 'icons';
    L.parts = { main, float: null, lead: null, trail: count ? [count] : [] };
    return null;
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
      const lead = [...L.svgs.map(box), ...(P.lead ? [P.cell ? box(P.cell) : letters(P.lead)] : [])].filter((q) => q.right <= g.left + 1).reduce((m, q) => Math.max(m, q.right), L.r.left);
      if (g.left - lead > (P.lead ? 32 : 24)) return 'words not at the left';
      const mid = (g.left + g.right) / 2, centre = L.r.left + w / 2;
      if (Math.abs(mid - centre) <= Math.max(3, w * 0.06) && g.width < w * 0.6) return 'words centred';
      const trail = [...L.svgs.map(box), ...P.trail.map((k) => (k.children.length ? box(k) : letters(k)))].filter((q) => q.left >= g.right - 1).reduce((m, q) => Math.min(m, q.left), L.r.right);
      if (trail - g.right < (grey(own(L)) ? 12 : Math.max(24, (g.left - lead) + 12))) return 'no room to type';
    }
    return null;
  }
  const COPY = /^(copy|copied|kopieren|copier|copiar|コピー|复制)\b/i;
  const REMOVE = /^(remove|entfernen|supprimer|retirer|quitar|eliminar|remover|rimuovi|verwijderen|移除|删除|刪除|削除|삭제|हटाएं|हटाएँ)$/i;
  // A thin bar inside: how much of something is used ("12 / 50 seats ▬▬").
  const meter = (el, L) => [...el.querySelectorAll('*')].some((k) => {
    if (isSvg(k) || k.children.length) return false;
    const q = box(k), s = cs(k);
    return q.height >= 2 && q.height <= 8 && q.width >= 24 && q.width >= q.height * 4 && q.width <= L.r.width * 0.6 && L.r.bottom - q.bottom > 2 && (s.backgroundImage !== 'none' || Boolean(color(s.backgroundColor)));
  });
  function fieldVeto(el, L) {
    if (parts(L).trail.some((k) => COPY.test(k.textContent.trim()))) return 'copy box';
    // A value put on with a way to take it off ("LAUNCH50 … Remove"), or a meter: shown, not typed.
    if (parts(L).trail.some((k) => REMOVE.test(k.textContent.trim()))) return 'applied';
    if (L.all <= 80 && meter(el, L)) return 'meter';
    // What's beside it copies what's in it: a link or a code to share.
    const next = buttonNext(el);
    if (next && COPY.test(next.textContent.trim())) return 'copy box';
    // A dashed box is a place to drop or add something ("+ Add card"), not to type.
    if (/dashed|dotted/.test(cs(el).borderTopStyle + cs(el).borderBottomStyle)) return 'dashed';
    // A chevron before what's typed picks what goes before it (a country's
    // code), and one by words at the end after it, what goes after ("USD ⌄").
    const P = parts(L), picks = (s) => P.lead && (box(s).right <= letters(P.main).left + 1 || P.trail.some((k) => k !== s && k.contains(s) && k.textContent.trim()));
    if (L.svgs.some((s) => chevron(s) && !picks(s)) || /[▾▼⌄⌃▴▲]\s*$/.test(L.text)) return 'select';
    // A filled field with a line under it (Material's) has its label in the
    // theme's colour: what's typed is what counts.
    if (tinted(own(L)) && !(P.float && L.S.under && !tinted({ ...L, ink: over(color(cs(P.main).color), L.S.fill || L.S.back) }))) return 'tinted';
    // A dark box on a light page (a snackbar), or a coloured block (a bar, a tag): fields are neutral.
    if (L.S.fill && lum(over(L.S.fill, L.S.back)) < lum(L.S.back) && contrast(L.S.fill, L.S.back) >= 3) return 'dark on light';
    if (L.S.fill && lab(over(L.S.fill, L.S.back)).C >= 0.08) return 'coloured';
    if (L.mono || own(L).mono) return 'code';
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
      if (notched(t, g, el, r, size)) return t;
    }
    return null;
  }
  // A label on the field's top line, near its left, on a patch of what's
  // behind the field that cuts the line (Material's outlined field).
  function notched(t, g, el, r, size) {
    if (size > 13 || parseFloat(cs(t).fontWeight) > 500 || Math.abs((g.top + g.bottom) / 2 - r.top) > 4 || g.left - r.left < 4 || g.left - r.left > 24 || g.right > r.right - 24) return false;
    if (!look(el).ring) return false;
    const back = behind(el);
    for (let p = t; p && p !== root && !p.contains(el); p = p.parentElement) {
      const c = color(cs(p).backgroundColor);
      if (c && apart(over(c, back), back) < 0.02) return true;
    }
    return false;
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
  const PROMPT = /^(enter|type|search|find|write|describe|tell us|ask|add a|add an|e\.g\.|eg\b|ex:|choose|select|pick|start typing|what|leave a|message|reply|filter|entrez|saisissez|tapez|rechercher|écrivez|ingrese|ingresa|introduce|escribe|describa|décrivez|beschreiben sie|descreva|buscar|geben sie|eingeben|suchen|digite|insira|inserisci|scrivi|cerca|voer|zoek|ej\.|z\.\s?b\.|p\.\s?ex)|入力|検索|输入|搜索|請輸入|입력|검색|दर्ज करें|खोजें|लिखें/i;
  // An example of what goes in: "you@example.com".
  const EXAMPLE = /^(you|your|name|me|email|hello|jane|john|first\.last|yourname|example|tu|nom|vous|du|aap|nome|voce|você)@|@(example|exemple|ejemplo|exemplo|esempio|beispiel|voorbeeld|udaharan|email|mail|domain|company|yourcompany)\.[a-z]{2,}$/i;
  // Grey words that read like a placeholder: a prompt, an example, or a short
  // name for what goes in ("Password", "Discount code"). Not a sentence, a count
  // or a state ("No results", "Loading…", "Showing 1–20 of 248").
  const SAMPLE = /^[^\s@]+@[^\s@]+$|^(dd|mm|yyyy|yy)(\s*[\/.\-]\s*(dd|mm|yyyy|yy)){1,2}$|^https?:\/\/[^\/\s]*\/?$/i;
  function placeholder(text) {
    if (!/\p{L}/u.test(text)) return false;
    if (PROMPT.test(text)) return true;
    // An address is a value, unless it's an example of one.
    if (/\S@\S/.test(text)) return EXAMPLE.test(text);
    if (SAMPLE.test(text)) return true;
    if (/[.!…]$|\.\.\.$/.test(text.replace(/\b(inc|ltd|co|corp|llc|gmbh)\.$/i, '$1')) || /\d/.test(text)) return false;
    if (/^(no|nothing|none|empty|loading|saving|syncing|offline|online|unknown|n\/a)\b/i.test(text) || STATE_ELSEWHERE.test(text)) return false;
    const w = words(text);
    if (w.length <= 3) return true;
    // Longer, it's still a name for what goes in, not a sentence ("You have no invoices").
    return w.length <= 6 && !/^(you|we|i|it|this|that|there|they|he|she|here|all|everything|someone|something|nobody|your account)\b/i.test(text) &&
      !/\b(is|are|was|were|has|have|had|will|won't|can't|don't|doesn't|isn't|aren't|been)\b/i.test(text);
  }

  // Grey words alone don't make a field: an info box, a location pill or a
  // "Free shipping" strip has them too. A placeholder also asks for something:
  // what goes in ("Email address", "Card number"), a choice ("City or ZIP"),
  // something optional, or a question ("Where to?").
  const ASKS = /\b(e-?mail|password|passcode|name|username|handle|phone|mobile|number|address|street|city|state|zip|postal|postcode|country|region|company|organi[sz]ation|title|website|url|domain|date|time|amount|price|quantity|qty|coupon|promo|voucher|cvc|cvv|message|comment|note|subject|reason|keywords?|location|destination|optional|or)\b|code\b|\?\s*$|^(your|my)\s/i;
  const ASKS_ELSEWHERE = /correo|contraseña|nombre|apellido|tel[eé]fono|direcci[oó]n|ciudad|c[oó]digo|mot de passe|pr[eé]nom|\bnom\b|adresse|ville|passwort|kennwort|vorname|nachname|stadt|telefon|senha|endere[cç]o|cidade|wachtwoord|naam|メール|パスワード|名前|住所|電話|邮箱|密码|姓名|地址|电话|이메일|비밀번호|이름|주소|전화|ईमेल|पासवर्ड|नाम|पता|फ़ोन/i;
  const asks = (text) => PROMPT.test(text) || SAMPLE.test(text) || ASKS.test(text) || ASKS_ELSEWHERE.test(text);
  // Words that show what's there, not what to type: a time ("4 min ago",
  // "Updated …", "Last synced …"), an empty state ("No … yet"), a date.
  const STATE = /\b(ago|yet)\b|^(updated|no|nothing|none|empty|loading|saving|saved|syncing|synced|uploading|processing|pending|waiting|connecting|created|edited|modified|never)\b|^last\s+(synced|saved|updated|seen|edited|modified|active|used|run|login|signed|\d)|\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{2,4}|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}|\d{4}-\d{2}-\d{2}/i;
  // The same in other languages, and what says nothing is set: "vor 3
  // Stunden", "il y a 3 heures", "3 小时前", "Jamais", "Noch keine …",
  // "暂无数据", "Not set", "—".
  const STATE_ELSEWHERE = /^[—–-]$|^n\/a$|^not\s|(^|\s)(vor|hace|há|il y a)\s+\d+\s*\p{L}|\d\s*\p{L}+\s+(fa|geleden|atrás|önce|назад)$|\d\s*\p{L}*\s*(前|전)$|^(mis à jour|aktualisiert|actualizado|atualizado|aggiornato|bijgewerkt|更新于|更新於)(\s|$)|^(never|nie|niemals|jamais|nunca|nooit|aldrig|从不|從不|从未|從未)$|^(noch\s+)?keine?n?\s|^(aucun|aucune|pas de|pas encore|rien)(\s|$)|^(sin|ningún|ninguna|ninguno|nada|aún no|todavía no)(\s|$)|^(nenhum|nenhuma|sem|ainda não)(\s|$)|^(nessun|nessuna|nessuno|ancora nessun)|^(nog\s+)?geen\s|^(暂无|暫無|尚无|尚無|没有|沒有)|^(无|無)$|^まだ|ありません$|없습니다$|없음$/iu;
  const state = (text) => STATE.test(text) || STATE_ELSEWHERE.test(text);
  // A made-up number in the shape of what goes in: zeros or a run of digits
  // ("000.000.000-00", "+1 555 000 0000", "123", "98765 43210"), maybe after a
  // country's letters ("CHE-123.456.789").
  function sampleNumber(text) {
    const s = text.replace(/^\p{Lu}{1,3}[\s-]?/u, '');
    if (!/^\+?[\d\s\-–.\/()]+$/.test(s)) return false;
    const d = s.replace(/\D/g, '');
    if (/000/.test(d) || (d.length <= 4 && /^(0123|1234|123|234)$/.test(d))) return true;
    let run = 1;
    for (let i = 1; i < d.length; i++) { run = Math.abs(d[i] - d[i - 1]) === 1 && (run === 1 || d[i] - d[i - 1] === d[i - 1] - d[i - 2]) ? run + 1 : 1; if (run >= 4) return true; }
    return false;
  }
  // A button to send what's typed, in the box at its end or right after it
  // ("Apply", "Subscribe", "Add endpoint"): not one to change or show a value.
  const VIEW = /^(edit|change|manage|view|open|show|reveal|hide|copy|download|upgrade|see|details|learn|verify|regenerate|rotate|remove|delete|call|email|e-mail|mail|message|share|track|export|print|disconnect|revoke|play|visit)\b/i;
  const sends = (k) => { const w = k.textContent.trim(); return verb(w) && !VIEW.test(w) && !COPY.test(w); };
  // A label above a box isn't enough on its own: a settings page in view mode
  // shows each value in a box under its label. Something else has to say it's
  // typed in: it's empty, it's for a password, it has an eye or a button that
  // sends what's typed, or its grey words ask for something (what goes in, a
  // prompt). Not words that show a state or a date.
  // Weaker signs count only in a form being filled in, so they say 'form':
  // grey words that could be a placeholder or a saved value ("You", an
  // address, a number made up), and dark (typed) words on a box no darker
  // than what's around it.
  function typedIn(el, L, T, label) {
    if (!L.texts.length) return true;
    if (state(T.text)) return false;
    if (label && PASSWORD.test(label.textContent) || L.svgs.some(eye)) return true;
    // A label that asks ("Type acme/web to confirm"), one cut into the box's
    // top line (an outlined field's), or a box drawn as a line under the words.
    if (label) { const g = letters(label), r = L.r; if (PROMPT.test(label.textContent.trim()) || (g.top < r.top && g.bottom > r.top + 2)) return true; }
    if (L.S.under && !L.S.ring) return true;
    const P = parts(L), next = buttonNext(el);
    // A picker before what's typed ("US +1 ⌄"): what goes before it is chosen, so the rest is typed.
    if (P && P.lead && P.main && L.svgs.some((v) => chevron(v) && box(v).right <= letters(P.main).left + 1)) return true;
    if ((P && P.trail.some((k) => sender(k, grey(T)))) || (next && sender(next, grey(T)))) return true;
    if (grey(T)) {
      const w = T.text.replace(/(…|\.\.\.)$/, '');
      if (placeholder(w) && !/\S@\S/.test(w) && asks(w)) return true;
      return !shaded(L) && (placeholder(w) || sampleNumber(w)) ? 'form' : false;
    }
    return shaded(L) || (L.S.fill && lum(L.S.fill) < lum(L.S.back)) ? false : 'form';
  }
  // Shaded, however lightly, darker than what's around it: a value shown, not a
  // box to type in (a typed field is white on white, or lighter than its card).
  const shaded = (L) => Boolean(L.S.tone) && lum(L.S.tone) < lum(L.S.back) - 0.02;
  // A number alone: a count, an amount, a share ("128", "$ 0.00", "0.0%").
  const NUMBER = /^[$€£¥₹]?\s?[+\-−]?\d[\d,.\s]*(%|[kKmM])?$/;
  // The card it's in: the nearest layer around it drawn with a surface.
  const cardOf = (el) => {
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) { const S = look(p); if (S.ring || S.lift || S.fill) return p; }
    return null;
  };
  // A button that sends what's typed in the box it ends or follows: words that
  // say so on a button ("Apply", "Subscribe"), or a lone arrow on a solid one.
  // The same words as a link send only a box that's still empty: after a value
  // they change it ("Update", "Switch").
  const ARROW = /^[→➜➔⟶›»]$/;
  function sender(k, empty) {
    const M = contents(k);
    if (!M.text) return false;
    if (ARROW.test(M.text)) return solid(M);
    return M.S.any || M.S.lift ? submits(M.text) || sends(k) : empty && sends(k);
  }
  // A button right after it on its line: a form of one line ("Promo code | Apply").
  function buttonNext(el) {
    const r = box(el), mid = r.top + r.height / 2;
    return every.find((b) => {
      if (b === el || b.contains(el) || el.contains(b)) return false;
      const q = box(b);
      return q.left - r.right >= -1 && q.left - r.right <= 24 && Math.abs(q.top + q.height / 2 - mid) <= 6 && Math.abs(q.height - r.height) <= 12 && !buttonShape(b, contents(b)) && contents(b).S.any;
    }) || null;
  }

  // Is it a form being filled in? A button that sends it (Save, Continue,
  // Send, Sign up), or boxes beside it that are empty or ask for something.
  // Not when a button says the values are only shown ("Edit", "Edit
  // profile", "Back to edit"), or the page says it's done ("Order
  // confirmed", a "Paid" or "Connected" tag by its title).
  const SUBMIT = new Set(('save submit continue next send create register sign signin signup login log join pay buy purchase order place book reserve ' +
    'publish post rename apply confirm done finish complete update add invite subscribe search find go get start verify redeem checkout proceed ' +
    'schedule upload request calculate convert saving sending creating submitting publishing').split(' '));
  const SUBMIT_ELSEWHERE = new Set(('continuer connecter connexion inscrire inscription créer envoyer valider enregistrer suivant commencer acheter ajouter ' +
    'rechercher confirmer payer réserver démarrer rejoindre ' +
    'anmelden registrieren weiter senden absenden speichern kaufen bestellen suchen starten loslegen hinzufügen bestätigen einloggen fortfahren buchen ' +
    'bezahlen erstellen einlösen ' +
    'pedir ordenar iniciar entrar registrarse registrar enviar guardar continuar siguiente comprar buscar crear empezar comenzar pagar reservar unirse ' +
    'únete añadir agregar solicitar suscribirse acceder aplicar ' +
    'cadastrar salvar próximo pesquisar criar começar assinar adicionar ' +
    'accedi registrati invia salva continua avanti acquista compra cerca crea inizia conferma prenota aggiungi iscriviti applica ' +
    'inloggen aanmelden registreren verzenden opslaan doorgaan volgende kopen zoeken ' +
    'जमा भेजें सहेजें खोजें खरीदें जुड़ें ' +
    'إرسال ارسال حفظ متابعة شراء دخول').split(' '));
  const SUBMIT_UNSPACED = /登录|登入|注册|註冊|提交|发送|發送|继续|繼續|下一步|购买|購買|搜索|查询|查詢|确认|確認|确定|確定|创建|建立|添加|预订|保存|送信|次へ|続ける|購入|検索|作成|追加|申し込|予約|登録|ログイン|サインイン|로그인|가입|저장|전송|보내기|다음|계속|검색|구매|확인|추가|예약/;
  function submits(text) {
    const w = words(text);
    if (!w.length || w.length > 5 || w.some((x) => x === 'shopping' || x === 'browsing')) return false;
    return SUBMIT.has(w[0]) || w.some((x) => SUBMIT_ELSEWHERE.has(x)) || (w.length <= 3 && w.some((x) => SUBMIT_UNSPACED.test(x) && !DONE_UNSPACED.test(x)));
  }
  const EDIT = /^(edit|bearbeiten|modifier|editar|modifica|bewerken|wijzigen|redigera|rediger|编辑|編輯|編集|수정|संपादित)$/;
  // Right after a value, words that change it: it's shown, not typed in.
  const CHANGE = /^(edit|change|bearbeiten|ändern|modifier|changer|editar|cambiar|alterar|mudar|modifica|cambia|bewerken|wijzigen|编辑|編輯|更改|修改|編集|変更|수정|변경|बदलें)$/;
  const DONE = /^(confirmed|paid|connected|delivered|completed|submitted|sent|received|booked|placed|approved|published|bestätigt|bezahlt|verbunden|gesendet|zugestellt|abgeschlossen|confirmé|confirmée|payé|payée|connecté|envoyé|envoyée|livré|confirmado|confirmada|pagado|pagada|conectado|enviado|enviada|entregado|confermato|pagato|collegato|inviato|bevestigd|betaald|verbonden|verzonden|已确认|已支付|已付款|已连接|已发送|已完成|確認済み|支払い済み|接続済み|送信済み|완료|연결됨)$/;
  // Inside a box at its end, or right after it on its line, what does something
  // to the value rather than send it: words or an arrow to change or open it
  // ("Update", "Switch", "→"), and in a box with a value, an icon on a button of
  // its own (a pencil, copy). Not a button that sends what's typed, nor a
  // field's own icons (a chevron, an eye, a magnifier, a clear ×), nor an icon
  // that only says how it's going (a tick, a spinner).
  function readOnly(el, L, T) {
    const P = parts(L), empty = grey(T);
    const acts = (k) => {
      if (sender(k, empty)) return false;
      const M = contents(k), w = words(M.text);
      return ARROW.test(M.text) || (w.length && w.length <= 2 && (verb(M.text) || w.some((x) => CHANGE.test(x))));
    };
    if (P && P.trail.some(acts)) return true;
    // A masked value's one icon shows it; with a second (reveal, then copy),
    // it's kept, not typed.
    if (P && P.main && !empty) {
      const g = letters(P.main), hidden = MASKED.test(P.main.textContent.trim());
      const tool = (k) => {
        if (isSvg(k) || k.textContent.trim()) return false;
        const v = k.querySelectorAll('svg'), q = box(k);
        if (v.length !== 1 || q.left < g.right + 4) return false;
        const w = box(v[0]);
        return q.width >= 20 && q.height >= 20 && q.width >= w.width + 6 && q.height >= w.height + 6 && !chevron(v[0]) && !magnifier(v[0]) && !cross(v[0]);
      };
      const tools = [...el.querySelectorAll('*')].filter(tool);
      if (hidden ? tools.length >= 2 : tools.some((k) => !eye(k.querySelector('svg')))) return true;
    }
    if (locked(el, L)) return true;
    const r = box(el), mid = r.top + r.height / 2;
    // The button a text is on, if it's on one.
    const on = (t, stop) => {
      let k = t;
      for (let p = t.parentElement; p && p !== root && !p.contains(stop) && box(p).height <= r.height + 12; p = p.parentElement) if (contents(p).S.any) { k = p; break; }
      return k;
    };
    const changes = (t) => { const w = words(t.textContent); return w.length && w.length <= 2 && w.some((x) => CHANGE.test(x) || x === 'manage'); };
    if (texts.some((t) => {
      if (el.contains(t)) return false;
      const k = on(t, el), g = k === t ? letters(t) : box(k);
      if (g.left - r.right < -1 || g.left - r.right > 32 || Math.abs((g.top + g.bottom) / 2 - mid) > 8) return false;
      return acts(k) || (k !== t && pill(k, r) && !sender(k, empty));
    })) return true;
    // Right after it on its line, a pencil on a button of its own.
    const near = (el.parentElement && el.parentElement.parentElement) || root;
    if ([...near.querySelectorAll('*')].some((k) => {
      if (isSvg(k) || el.contains(k) || k.contains(el) || k.textContent.trim()) return false;
      const M = contents(k), q = M.r;
      return M.svgs.length === 1 && (M.S.any || M.S.lift) && q.width <= 48 && q.height <= 48 && q.left - r.right >= -1 && q.left - r.right <= 32 && Math.abs(q.top + q.height / 2 - mid) <= 8 && pencil(M.svgs[0]);
    })) return true;
    // Right under it, a button or link to change it ("Change URL").
    if (texts.some((t) => {
      if (el.contains(t) || !changes(t)) return false;
      const k = on(t, el), g = k === t ? letters(t) : box(k);
      return g.top >= r.bottom - 1 && g.top - r.bottom <= 16 && Math.abs(g.left - r.left) <= 16 && !sender(k, empty);
    })) return true;
    // At the far end of its row, a word to change it ("Password ••••  …  Change").
    let row = null;
    for (let p = el.parentElement, i = 0; i < 3 && p && p !== root; i++, p = p.parentElement) { const q = box(p); if (q.height <= r.height + 40 && q.width >= r.width + 40) { row = p; break; } }
    if (row && texts.some((t) => {
      if (el.contains(t) || !row.contains(t) || !changes(t)) return false;
      const g = letters(t);
      return g.left >= r.right - 1 && Math.abs((g.top + g.bottom) / 2 - mid) <= 8 && !sender(on(t, el), empty);
    })) return true;
    // Under a heading or label with one at its end ("Contact  …  Edit").
    const heads = texts.filter((t) => { if (el.contains(t)) return false; const g = letters(t); return g.bottom <= r.top + 1 && r.top - g.bottom <= 16 && Math.abs(g.left - r.left) <= 24; });
    if (heads.some((h) => {
      const a = letters(h), y = (a.top + a.bottom) / 2;
      return texts.some((t) => {
        if (t === h || el.contains(t) || !changes(t)) return false;
        const g = letters(t);
        return g.left >= a.right && g.right <= r.right + 8 && Math.abs((g.top + g.bottom) / 2 - y) <= 6 && !sender(on(t, el), empty);
      });
    })) return true;
    // Under the heading of its part, one right after the heading's words
    // ("Address  Change"), with no other heading as big between them.
    const size = (t) => parseFloat(cs(t).fontSize);
    if (texts.some((h) => {
      if (el.contains(h)) return false;
      const a = letters(h), y = (a.top + a.bottom) / 2;
      if (a.bottom > r.top + 1 || r.top - a.bottom > 200 || a.left > r.left + 1) return false;
      const after = (t) => {
        if (t === h || el.contains(t) || !changes(t)) return false;
        const g = letters(t);
        return g.left >= a.right - 1 && g.left - a.right <= 24 && Math.abs((g.top + g.bottom) / 2 - y) <= 6 && !sender(on(t, el), empty);
      };
      const between = (t) => { if (t === h || el.contains(t)) return false; const g = letters(t); return g.top >= a.bottom - 1 && g.bottom <= r.top + 1 && size(t) >= size(h); };
      return texts.some(after) && !texts.some(between);
    })) return true;
    // A saved secret, with what's done with it right under it: "Share
    // password", "Forget this network". What sends a typed one isn't so.
    // Hidden only in part, as a saved key is ("sk_live_••••9c71").
    const said = (P && P.main ? P.main.textContent : L.text).trim();
    if (!empty && (MASKED.test(said) || /[•●∙]{4,}/.test(said))) return texts.some((t) => {
      if (el.contains(t)) return false;
      const g = letters(t), w = words(t.textContent);
      if (g.top < r.bottom - 1 || g.top - r.bottom > 40 || g.right <= r.left || g.left >= r.right || !w.length || !KEEPS.test(w[0])) return false;
      let k = t;
      for (let p = t.parentElement; p && p !== root && !p.contains(el) && box(p).height <= 56; p = p.parentElement) if (contents(p).S.any) { k = p; break; }
      return k !== t && !sender(k, empty);
    });
    return false;
  }
  // Locked: a padlock at its end, after a value (by a card's placeholder
  // it says the box is safe), or words right under it that say so ("Can't
  // be changed"), whatever its label's colour.
  function locked(el, L) {
    const r = box(el), P = parts(L);
    if (P && P.main && !grey(contents(P.main)) && L.svgs.some((v) => box(v).left >= letters(P.main).right - 1 && padlock(v))) return true;
    return texts.some((t) => {
      if (el.contains(t) || !LOCKED.test(t.textContent)) return false;
      const g = letters(t);
      return g.top >= r.bottom - 1 && g.top - r.bottom <= 16 && g.right > r.left && g.left < r.right;
    });
  }
  // What's done with a saved value, rather than what sends a typed one.
  const KEEPS = /^(share|copy|forget|reveal|show|view|revoke|regenerate|rotate|download|print|export)$/;
  // A tag: a few words on a pill lower than the box it follows ("Production").
  const pill = (k, r) => {
    const M = contents(k);
    return M.S.any && words(M.text).length <= 2 && M.r.height <= r.height - 8 && M.radius >= M.r.height / 2 - 1;
  };

  const MASKED = /^[•●∙·*]{3,}$/;
  const LOCKED = /\b(can['’]?t|cannot|can not) be (changed|edited)\b|\bread[- ]only\b/i;
  const PASSWORD = /pass(word|code|phrase|wort)|\bpin\b|mot de passe|contraseña|kennwort|senha|wachtwoord|lösenord|hasło|пароль|パスワード|密码|密碼|비밀번호|पासवर्ड|şifre|parola/i;
  function kindOf(el, L, label) {
    const said = [label ? label.textContent : '', L.text, ...nameOf(el)].join(' ');
    const g = L.texts[0] ? letters(L.texts[0]) : null;
    if (L.svgs.some((v) => eye(v) && (!g || box(v).left >= g.right - 1)) || PASSWORD.test(said) || /^[•●∙·*]{3,}$/.test(L.text)) return 'password';
    if (/^(search|find|filter|rechercher|filtrer|buscar|filtrar|suchen|filtern|cerca|filtra|pesquisar|zoeken)/i.test(L.text) || ownIcons(L).some((s) => magnifier(s) && (!g || box(s).right <= g.left + 1))) return 'search';
    const value = (parts(L) && parts(L).main ? parts(L).main.textContent : L.text).trim();
    // "People, groups or emails" takes more than an address.
    const either = /,|\s(or|oder|ou|o|of)\s|或|または|또는|या/i.test(L.text);
    if ((!either && /e-?mail|correo|courriel|メール|邮箱|郵箱|电子邮件|이메일|ईमेल|почта/i.test(said)) || /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}([,;]\s*[^\s@,;]+@[^\s@,;]+\.[a-z]{2,})*$/i.test(value)) return 'email';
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
    scrims = dimmed(all);
    every = all;
    const maybe = [], icons = [];

    // Fields first: a button that ends a form needs to know where the fields are.
    // A shape drawn behind words is part of the layer it's in, not one of its own.
    const behindWords = (el) => el.parentElement && el.parentElement !== root && look(el.parentElement).backing === el;
    const cands = [], areas = [];
    for (const el of all) {
      const r = box(el);
      if (r.height > 72 || r.height < 20 || r.width < 100 || behindWords(el)) continue;
      const L = contents(el);
      if (L.all > 80) continue;
      const shape = fieldShape(el, L);
      // A long value fills its field: fine when Paper names it one, or it has a caret.
      if (shape && !(shape === 'no room to type' && (namedField(el) === 'yes' || caretIn(L)))) continue;
      const out = off(el, L, 'field');
      if (out) { skipped.push({ el, kind: 'field', why: out }); continue; }
      const n = namedField(el);
      if (n === 'no') { skipped.push({ el, kind: 'field', why: 'name' }); continue; }
      const veto = fieldVeto(el, L);
      if (veto && n !== 'yes') { skipped.push({ el, kind: 'field', why: veto }); continue; }
      // Small, or with tiny words (a search box in a screenshot of an app): only when named.
      const typed = parts(L).main;
      if ((r.height < 28 || (typed && parseFloat(cs(typed).fontSize) < 12)) && n !== 'yes') { skipped.push({ el, kind: 'field', why: 'small' }); continue; }
      const label = labelFor(el, !L.texts.length, parts(L).main ? parseFloat(cs(parts(L).main).fontSize) : 14);
      // An empty box is only a field with a ring or a line, and a label above it.
      if (!L.texts.length && !caretIn(L) && n !== 'yes' && !(label && (L.S.ring || L.S.under))) { skipped.push({ el, kind: 'field', why: 'empty' }); continue; }
      // Words above a raised box with no ring or line under it are its title: a
      // card on a board, under its column's. A raised bar can still be a field
      // (a search over a map), by its other signs.
      const titled = label && L.S.lift && !L.S.ring && !L.S.under;
      cands.push({ el, L, label, titled, n, T: own(L) });
    }
    // Boxes to write a few lines in, the same way.
    for (const el of all) {
      const r = box(el);
      if (r.height <= 64 || r.height > 320 || r.width < 240 || behindWords(el)) continue;
      const L = contents(el);
      if (L.all > 20 || areaShape(el, L)) continue;
      const out = off(el, L, 'field');
      if (out) { skipped.push({ el, kind: 'field', why: out }); continue; }
      const n = namedField(el);
      if (n === 'no') { skipped.push({ el, kind: 'field', why: 'name' }); continue; }
      // Its only small icon is the corner to drag, not a status dot.
      const veto = fieldVeto(el, { ...L, dots: 0 });
      if (veto && n !== 'yes') { skipped.push({ el, kind: 'field', why: veto }); continue; }
      const T = L.texts[0];
      // A count of what's typed ("84 / 160") is a field's.
      const label = labelFor(el, false, parseFloat(cs(T).fontSize));
      areas.push({ el, L, label, n, T, area: true });
    }

    // Where each box and button belongs: the nearest layer around it that
    // holds another box.
    const slots = [...cands, ...areas].map((c) => c.el), groups = new Map();
    const group = (x) => {
      if (groups.has(x)) return groups.get(x);
      let g = root;
      for (let p = x.parentElement; p; p = p === root ? null : p.parentElement) if (slots.some((c) => c !== x && p.contains(c) && !c.contains(x) && !x.contains(c))) { g = p; break; }
      groups.set(x, g);
      return g;
    };
    const forms = [], views = [], senders = [];
    for (const b of all) {
      const q = box(b);
      if (q.height < 24 || q.height > 72 || q.width > 720 || slots.includes(b)) continue;
      const M = contents(b);
      if (!M.text || buttonShape(b, M) || !(M.S.any || M.S.lift)) continue;
      const w = words(M.text);
      if (w.length <= 4 && w.some((x) => EDIT.test(x))) views.push(group(b));
      else if (submits(M.text)) senders.push(b);
    }
    // A button sends the nearest group around it with a box that no button
    // nearer to that box sends ("Einlösen" sends its code; "Jetzt kaufen" the address).
    // One inside a box sends that box ("Subscribe" in a newsletter pill).
    const holder = (b) => slots.find((c) => c.contains(b));
    const near = senders.map((b) => holder(b) || group(b));
    const owned = (c, p, b) => senders.some((o, i) => o !== b && near[i] !== p && p.contains(near[i]) && near[i].contains(c));
    for (const b of senders) {
      if (holder(b)) { forms.push(holder(b)); continue; }
      let g = root;
      for (let p = b.parentElement; p; p = p === root ? null : p.parentElement) if (slots.some((c) => p.contains(c) && !c.contains(b) && !b.contains(c) && !owned(c, p, b))) { g = p; break; }
      forms.push(g);
    }
    // Done: the title says so, or a tag on its line ("Paid", "Connected").
    let head = null;
    for (const t of texts) if (!head || parseFloat(cs(t).fontSize) > parseFloat(cs(head).fontSize)) head = t;
    const done = Boolean(head) && (words(head.textContent).some((x) => DONE.test(x)) || texts.some((t) => {
      const w = words(t.textContent), g = letters(t), h = letters(head);
      return w.length && w.length <= 2 && w.every((x) => DONE.test(x)) && Math.abs((g.top + g.bottom) / 2 - (h.top + h.bottom) / 2) <= 20;
    }));

    // A box that shows a value, whatever its name: on a page that's done or
    // shown with Edit, with its own action, tag or lock, shaded unlike the
    // form's other boxes, or among boxes that mostly show values that way (a
    // review step: "Contact" over "Ship to … Update", "Delivery … Switch").
    const ink = (o) => (o.area ? o.L : o.T);
    // A tag in the box at its end ("Verified"): a record.
    const tagged = (o) => { const P = parts(o.L); return Boolean(P) && P.trail.some((k) => { const M = contents(k); return M.text && M.S.any && tinted(M) && !sender(k, false); }); };
    // A value's own action or tag says so over any other sign: a masked value
    // with an eye, then "Production" and a menu, is a saved one. A box that's
    // still empty shows nothing to act on ("Search cards", then "Share"). A
    // lock says so whatever its label's colour.
    const marked = (o) => o.L.texts.length && ((!grey(ink(o)) && (readOnly(o.el, o.L, ink(o)) || tagged(o))) || locked(o.el, o.L));
    const fixed = (o) => (o.L.texts.length && shaded(o.L)) || readOnly(o.el, o.L, ink(o)) || tagged(o);
    const showsValue = (c) => {
      if (done || views.some((g) => g.contains(c.el)) || readOnly(c.el, c.L, ink(c))) return true;
      const mine = forms.filter((g) => g.contains(c.el));
      const peers = [...cands, ...areas].filter((o) => o !== c && o.L.texts.length && (mine.length ? mine.some((g) => g.contains(o.el)) : true));
      if (c.L.texts.length && shaded(c.L) && peers.some((o) => !shaded(o.L))) return true;
      if (!c.L.texts.length || grey(ink(c))) return false;
      // Open among them, with its own Save right under it.
      const r = c.L.r;
      if (senders.some((b) => { const q = box(b); return q.top >= r.bottom - 1 && q.top - r.bottom <= 40 && q.left >= r.left - 8 && q.left < r.right; })) return false;
      const mates = cands.filter((o) => o !== c && group(o.el) === group(c.el) && o.L.texts.length && !grey(o.T));
      return mates.length >= 2 && mates.filter((o) => readOnly(o.el, o.L, o.T) || tagged(o)).length * 2 > mates.length;
    };

    // The signs that say it alone, first.
    for (const c of cands) {
      const { el, L, label, titled, n, T } = c;
      const typed = label && !titled ? typedIn(el, L, T, label) : false;
      const value = parts(L).main ? parts(L).main.textContent.trim() : L.text;
      // A magnifier by a value is a search box, unless more boxes with one sit on its line (stats).
      const stats = () => { const line = cands.filter((o) => o !== c && ownIcons(o.L).some(magnifier) && Math.abs(o.L.r.top - L.r.top) <= 3 && Math.abs(o.L.r.height - L.r.height) <= 2); return line.length && line.every((o) => o.L.texts.length && !grey(o.T)); };
      const pw = T.text.replace(/(…|\.\.\.)$/, '');
      c.why = n === 'yes' && !showsValue(c) ? 'name' : caretIn(L) ? 'caret' : marked(c) ? null : typed === true ? 'label' : parts(L).float && (L.S.ring || L.S.under) ? 'floating label' : grey(T) && placeholder(pw) && !/\S@\S/.test(T.text) && (asks(pw) || buttonNext(el)) ? 'placeholder' : grey(T) && PROMPT.test(T.text) ? 'prompt' : ownIcons(L).some(magnifier) && query(value) && !stats() ? 'magnifier' : /^[•●∙·*]{3,}$/.test(T.text) ? 'dots' : null;
      c.weak = c.why ? null : typed === 'form' ? 'label' : EXAMPLE.test(T.text) ? 'example' : null;
      if (c.why) c.kind = kindOf(el, L, label);
    }
    for (const c of areas) {
      const { el, L, label, n, T } = c;
      const typed = L.texts.length > 1 || typedIn(el, L, { ...L, text: T.textContent.trim() }, label);
      c.why = n === 'yes' && !showsValue(c) ? 'name' : marked(c) ? null : label && typed === true ? 'label' : grey(L) && asks(T.textContent.trim()) ? 'placeholder' : null;
      c.weak = c.why ? null : label && typed === 'form' ? 'label' : null;
      if (c.why) c.kind = 'field';
    }
    // The rest only in a form being filled in.
    const sure = [...cands, ...areas].filter((c) => c.why && c.kind !== 'search');
    const inForm = (c) => {
      if (showsValue(c) || tagged(c) || !forms.some((g) => g.contains(c.el))) return false;
      // Grey words alone, where they read as a stand-in more than a placeholder
      // ("TBD", "yesterday"): under a label that says when ("Created", "Last
      // edited"), or on a line of boxes that show values. A made-up number or
      // an example address still asks for one.
      const text = c.area ? c.T.textContent.trim() : c.T.text, r = c.L.r;
      // Filled with no ring, in another shade than the form's boxes with one
      // (a production URL lighter than its card, over inputs darker than it).
      const tone = (o) => Math.sign(Math.round((lum(o.L.S.tone || o.L.S.back) - lum(o.L.S.back)) * 50));
      if (!c.L.S.ring && !c.L.S.under && tone(c) && [...cands, ...areas].some((o) => o !== c && o.L.S.ring && tone(o) !== tone(c) && group(o.el) === group(c.el))) return false;
      // Numbers under grey captions, in a card of their own with no button,
      // all of its boxes so ("Sessions 128", "Conversion 0.0%"): stats, not
      // what's sent. A calculator's boxes have labels ("Home price").
      const card = cardOf(c.el);
      const inCard = [...cands, ...areas].filter((o) => card && card.contains(o.el));
      const stat = (o) => o.L.texts.length && !grey(ink(o)) && NUMBER.test(o.area ? o.T.textContent.trim() : o.T.text) && o.label && grey(contents(o.label));
      if (card && inCard.length >= 2 && inCard.every(stat) && !senders.some((b) => card.contains(b))) return false;
      if (!grey(ink(c)) || sampleNumber(text) || EXAMPLE.test(text)) return true;
      if (c.label && state(c.label.textContent.trim())) return false;
      return !cands.some((o) => o !== c && group(o.el) === group(c.el) && Math.abs(o.L.r.top - r.top) <= 4 && fixed(o));
    };
    for (const c of [...cands, ...areas]) {
      if (!c.weak || !(inForm(c) || (c.weak === 'example' && buttonNext(c.el)))) continue;
      c.why = c.weak;
      c.kind = c.area ? 'field' : kindOf(c.el, c.L, c.label);
    }
    for (const c of cands) {
      if (!c.why) { skipped.push({ el: c.el, kind: 'field', why: c.weak ? 'not in a form' : 'no second sign' }); continue; }
      say(c.el, c.kind, c.why);
      // What's typed, when it isn't the first words in the box: after "$", under a label.
      const P = parts(c.L);
      if ((P.lead || P.float) && P.main.id) found.get(c.el.id || c.el).text = P.main.id;
    }
    for (const c of areas) {
      if (!c.why) { skipped.push({ el: c.el, kind: 'field', why: c.weak ? 'not in a form' : 'no second sign' }); continue; }
      say(c.el, 'field', c.why);
      Object.assign(found.get(c.el.id || c.el), { lines: true, text: c.T.id });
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
      if (shape) { if (iconShape(el, L)) icons.push({ el, L }); continue; }
      const out = off(el, L, 'button');
      if (out) { skipped.push({ el, kind: 'button', why: out }); continue; }
      const n = named(el, 'button');
      if (n === 'no') { skipped.push({ el, kind: 'button', why: 'name' }); continue; }
      // A lone arrow in a box right after a field sends it ("you@… | →").
      if (/^[→➜➔⟶›»]$/.test(L.text) && (L.S.any || L.S.lift) && fields.some((f) => { const q = box(f); return r.left - q.right >= -1 && r.left - q.right <= 24 && Math.abs(q.top + q.height / 2 - (r.top + r.height / 2)) <= 6; })) { say(el, 'button', 'after a field'); continue; }
      const veto = buttonVeto(el, L);
      if (veto && n !== 'yes') { skipped.push({ el, kind: 'button', why: veto }); continue; }
      if (!L.S.any && !L.S.lift) { maybe.push({ el, L, n }); continue; }
      // Small is fine for a solid button from 32 px that says what it does
      // ("Follow"): chips aren't solid. Lower, its words aren't enough: it
      // needs a button beside it. Not for one hanging off the layer it's in,
      // as a tooltip does.
      const pad = L.font >= 12 && L.group.left - L.r.left >= 10 && L.r.right - L.group.right >= 10 && !hanging(el);
      if (small(L) && n !== 'yes' && !(verb(L.text) && solid(L) && L.r.height >= 32 && pad)) {
        if (verb(L.text) && solid(L) && L.r.height >= 24 && pad) { maybe.push({ el, L, n }); continue; }
        // From 32 px, an outlined one that says what it does is a button beside
        // one ("重置" by "查询"). Alone it's drawn as a chip is ("Share").
        if (verb(L.text) && L.r.height >= 32 && L.S.any && pad) { maybe.push({ el, L, n }); continue; }
        skipped.push({ el, kind: 'button', why: 'small' }); continue;
      }
      if (n === 'yes') { say(el, 'button', 'name'); continue; }
      if (tooltip(el, L, fields)) { skipped.push({ el, kind: 'button', why: 'tooltip' }); continue; }
      if (statusColumn(el, L)) { skipped.push({ el, kind: 'button', why: 'status' }); continue; }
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
    // Buttons with just an icon, by their name, or by where they are: beside a
    // button, right after a field on its line (send, search, filter), one of a
    // toolbar's, floating with a shadow by the side of what it's over (not a
    // pin in the middle of a map), or a back arrow at the top left.
    const corner = box(root);
    const worded = buttons();
    const bySide = (el, r) => { const p = el.offsetParent && root.contains(el.offsetParent) ? box(el.offsetParent) : corner; return r.left - p.left <= 32 || p.right - r.right <= 32; };
    for (const { el, L } of icons) {
      if (worded.some((b) => b.contains(el) || el.contains(b))) continue;
      const out = off(el, L, 'button');
      if (out) { skipped.push({ el, kind: 'button', why: out }); continue; }
      const n = named(el, 'button');
      if (n === 'no') { skipped.push({ el, kind: 'button', why: 'name' }); continue; }
      if (n === 'yes') { say(el, 'button', 'name'); continue; }
      const veto = iconVeto(el, L);
      if (veto) { skipped.push({ el, kind: 'button', why: veto }); continue; }
      if (faintTwin(el, L, icons)) { skipped.push({ el, kind: 'button', why: 'washed out' }); continue; }
      const r = L.r, mid = r.top + r.height / 2;
      const beside = (q) => { const gap = Math.max(q.left - r.right, r.left - q.right); return gap >= -1 && gap <= 16; };
      const why = worded.some((b) => { const q = box(b); return b.parentElement === el.parentElement && Math.abs(q.height - r.height) <= 2 && Math.abs(q.top - r.top) <= 3 && beside(q); }) ? 'beside a button'
        : fields.some((f) => { const q = box(f); return Math.abs(q.top + q.height / 2 - mid) <= 4 && r.height <= q.height + 8 && r.left >= q.right - 1 && beside(q); }) ? 'after a field'
          : (L.S.ring || L.S.lift || (L.radius >= r.height / 2 - 1 && strong(L) && worded.some((b) => b.parentElement === el.parentElement && Math.abs(box(b).top + box(b).height / 2 - mid) <= 4))) && iconSet(el, L) ? 'one of a toolbar'
            : L.S.lift && /absolute|fixed/.test(cs(el).position) && bySide(el, r) ? 'floating'
              : (L.S.ring || L.S.lift) && r.top - corner.top <= 120 && r.left - corner.left <= 48 && leftward(L.svgs[0]) ? 'back' : null;
      if (why) say(el, 'button', why);
      else skipped.push({ el, kind: 'button', why: 'icon alone' });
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
