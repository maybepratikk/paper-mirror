// Blind set 11: non-English and mixed-language products. German rail booking,
// a French catalogue with "Rechercher…", a Spanish support ticket, a
// Portuguese Pix checkout, a Chinese shop header and login, a Korean sign up,
// a Hindi mobile recharge, an Arabic cart in RTL, English UIs with
// non-English user data, a bilingual Swiss form and a Chinese admin filter
// row. Written without reading the detector. Only real buttons, fields, eyes
// and honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  bahn(), catalogue(), soporte(), pix(), shopCn(), signupKo(), recharge(), cartAr(), crm(), chat(), swiss(), adminCn(),
];

// 1. German rail booking: Von/Nach with a swap button, a date select, a
// travellers select, "Verbindungen suchen", tags for fares, a toggle chip,
// and a newsletter row with "E-Mail-Adresse eingeben" + "Anmelden".
function bahn() {
  const T: Theme = { ...themes.light, primary: '#ec0016', font: 'Inter, Arial, sans-serif' };
  return frame('Bahn — Verbindung suchen (German)', 1200, 780, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 52, r: 4, size: 16, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('Kopfzeile', k.row({ height: '64px', paddingInline: '40px', gap: '28px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('DB', 22, { color: t.primary, fontWeight: 800 }), k.text('Reiseauskunft', 15, { fontWeight: 600 }), k.text('Angebote', 15, { color: t.muted }), k.text('Meine Reisen', 15, { color: t.muted }), k.text('Service', 15, { color: t.muted }), sp(k),
        k.icon('globe', 18, t.muted), k.text('DE', 14, { color: t.muted }),
        k.is('button', k.name('Button/Sekundär', bx(k, 'Anmelden', { h: 36, border: `1px solid ${t.text}`, r: 4, lead: 'user' }))))),
      k.col({ padding: '36px 40px', gap: '20px', alignSelf: 'stretch', backgroundColor: '#f0f3f5' },
        k.text('Wohin möchten Sie reisen?', 28, { fontWeight: 700 }),
        k.col({ padding: '24px', gap: '16px', borderRadius: '8px', backgroundColor: '#ffffff', alignSelf: 'stretch', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
          k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-end' },
            lab(k, 'Von', k.is('field', k.name('Eingabefeld/Start', F({ value: 'Köln Hbf', lead: I.train }))), '', true),
            k.is('button', k.name('Tauschen', ib(k, I.swap, { box: 44, r: 999, border: `1px solid ${t.line}`, color: t.text, size: 18, style: { marginBottom: '4px' } }))),
            lab(k, 'Nach', k.is('field', k.name('Eingabefeld/Ziel', F({ ph: 'Bahnhof oder Haltestelle', lead: I.pin }))), '', true)),
          k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-end' },
            lab(k, 'Hinfahrt', k.is('maybe', k.name('Datumsauswahl', F({ value: 'Fr., 18.12.2026 ab 08:30', lead: 'calendar', trail: 'chevronDown' }))), '', true),
            lab(k, 'Rückfahrt', k.is('maybe', k.name('Datumsauswahl', F({ ph: 'Rückfahrt hinzufügen', lead: 'plus' }))), '', true),
            lab(k, 'Reisende', k.is('maybe', k.name('Auswahl', F({ value: '1 Erwachsener, 2. Klasse', lead: 'user', trail: 'chevronDown' }))), '', true)),
          k.row({ gap: '10px', alignSelf: 'stretch' },
            k.name('Chip', bx(k, 'Nur Direktverbindungen', { h: 32, r: 999, size: 13, border: `1px solid ${t.line}`, lead: 'check', isz: 14 })),
            k.name('Chip', bx(k, 'Schnellste Verbindungen', { h: 32, r: 999, size: 13, border: `1px solid ${t.line}` })),
            k.name('Tag', bx(k, 'Sparpreis ab 17,99 €', { h: 24, r: 4, size: 12, bg: '#fff1f2', fg: t.primary, weight: 700 })),
            sp(k),
            k.is('button', k.name('Button/Primär', bx(k, 'Verbindungen suchen', { h: 52, px: 28, r: 4, size: 16, bg: t.primary, fg: '#ffffff', weight: 700, trail: 'arrowRight' })))))),
      k.row({ padding: '24px 40px', gap: '16px', alignSelf: 'stretch' },
        ...[['Flexpreis', 'Volle Flexibilität', '89,90 €'], ['Sparpreis', 'Zuggebunden', '29,90 €'], ['Super Sparpreis', 'Ohne Storno', '17,99 €']].map(([n, d, p]) =>
          k.name('Karte', k.col({ flexGrow: 1, flexBasis: '0px', padding: '16px', gap: '6px', borderRadius: '8px', border: `1px solid ${t.line}` },
            k.row({ alignSelf: 'stretch' }, k.text(n, 15, { fontWeight: 700 }), sp(k), k.text(p, 15, { fontWeight: 700, color: t.primary })),
            k.text(d, 13, { color: t.muted }), k.name('Badge', bx(k, 'inkl. 7 % MwSt.', { h: 20, px: 6, r: 4, size: 11, bg: t.soft, fg: t.muted, style: { alignSelf: 'flex-start' } })))))),
      sp(k),
      k.name('Newsletter', k.row({ padding: '20px 40px', gap: '16px', alignSelf: 'stretch', backgroundColor: '#282d37' },
        k.col({ gap: '2px' }, k.text('Newsletter abonnieren', 16, { color: '#ffffff', fontWeight: 700 }), k.text('Angebote und Neuigkeiten, einmal pro Woche.', 13, { color: '#afb4bb' })), sp(k),
        k.is('email', k.name('Eingabefeld/E-Mail', fld(k, { w: '320px', h: 44, r: 4, ph: 'E-Mail-Adresse eingeben', bg: '#ffffff', border: 'none' }))),
        k.is('button', k.name('Button', bx(k, 'Anmelden', { h: 44, r: 4, bg: t.primary, fg: '#ffffff', weight: 700 }))))));
  });
}

// 2. French catalogue: a header search "Rechercher…" with a search button,
// category chips, product cards with "Ajouter au panier", promo badges, stock
// tags, a sort select and pagination.
function catalogue() {
  const T: Theme = { ...themes.light, primary: '#0f172a', font: 'Inter, Arial, sans-serif' };
  return frame('Librairie — catalogue avec « Rechercher… » (French)', 1280, 840, T, (k) => {
    const t = k.t;
    const card = (title: string, author: string, price: string, badge: string, stock: [string, string, string]) => k.name('Carte produit', k.col({ flexGrow: 1, flexBasis: '0px', gap: '10px', padding: '14px', borderRadius: '12px', border: `1px solid ${t.line}` },
      k.box({ height: '200px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: '#e2e8f0', position: 'relative' },
        badge ? k.box({ ...abs(10, 10) }, k.name('Badge', bx(k, badge, { h: 22, px: 8, r: 4, size: 11, bg: '#dc2626', fg: '#ffffff', weight: 700 }))) : ''),
      k.text(title, 15, { fontWeight: 600 }), k.text(author, 13, { color: t.muted }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(price, 16, { fontWeight: 700 }), sp(k), k.name('Étiquette', bx(k, stock[0], { h: 20, px: 6, r: 999, size: 11, bg: stock[1], fg: stock[2] }))),
      k.is('button', k.name('Bouton/Panier', bx(k, 'Ajouter au panier', { h: 38, r: 8, bg: t.primary, fg: '#ffffff', w: '100%', lead: I.cart, isz: 15 })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('En-tête', k.row({ height: '72px', paddingInline: '40px', gap: '24px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.text('Le Rayon', 22, { fontWeight: 800, fontFamily: 'Georgia, serif' }),
        k.is('search', k.name('Recherche', fld(k, { w: '520px', h: 44, r: 999, bg: '#f1f5f9', border: 'none', ph: 'Rechercher…', lead: 'search', px: 18,
          post: [k.is('button', k.name('Bouton', bx(k, 'Rechercher', { h: 34, r: 999, size: 13, bg: t.primary, fg: '#ffffff' })))], style: { paddingRight: '5px' } }))),
        sp(k), k.text('Mon compte', 14, { color: t.muted }),
        k.is('button', k.name('Panier', ib(k, I.cart, { box: 40, r: 999, border: `1px solid ${t.line}`, color: t.text, size: 18 }))))),
      k.col({ padding: '28px 40px', gap: '18px', alignSelf: 'stretch' },
        k.row({ gap: '8px' }, k.text('Accueil', 13, { color: t.muted }), k.icon('chevronRight', 12), k.text('Romans', 13, { color: t.muted }), k.icon('chevronRight', 12), k.text('Littérature française', 13)),
        k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Littérature française', 26, { fontWeight: 700 }), k.text('1 248 résultats', 14, { color: t.muted }), sp(k),
          k.text('Trier par', 13, { color: t.muted }), k.is('maybe', k.name('Menu déroulant', fld(k, { w: '180px', h: 36, value: 'Pertinence', trail: 'chevronDown', size: 13 })))),
        k.name('Filtres', k.row({ gap: '8px' }, k.chip('Tous', { selected: true }), k.chip('Poche'), k.chip('Grand format'), k.chip('Nouveautés'), k.chip('Prix littéraires'), k.chip('Occasion', { trail: 'x' }))),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          card('L’Étranger', 'Albert Camus', '7,90 €', '', ['En stock', '#dcfce7', '#166534']),
          card('Les Misérables — Tome I', 'Victor Hugo', '9,40 €', '−20 %', ['Plus que 2', '#fef3c7', '#92400e']),
          card('Bonjour tristesse', 'Françoise Sagan', '6,60 €', 'Nouveau', ['En stock', '#dcfce7', '#166534']),
          card('Le Petit Prince', 'Antoine de Saint-Exupéry', '8,00 €', '', ['Précommande', '#e0e7ff', '#3730a3'])),
        k.row({ gap: '6px', alignSelf: 'center' },
          k.is('button', k.name('Pagination/Précédent', bx(k, 'Précédent', { h: 34, r: 8, border: `1px solid ${t.line}`, size: 13, lead: 'arrowLeft', isz: 14 }))),
          k.is('maybe', bx(k, '1', { h: 34, px: 12, r: 8, bg: t.primary, fg: '#ffffff', size: 13 })), k.is('maybe', bx(k, '2', { h: 34, px: 12, r: 8, size: 13 })), k.is('maybe', bx(k, '3', { h: 34, px: 12, r: 8, size: 13 })), k.text('…', 13, { color: t.muted }),
          k.is('button', k.name('Pagination/Suivant', bx(k, 'Suivant', { h: 34, r: 8, border: `1px solid ${t.line}`, size: 13, trail: 'arrowRight', isz: 14 }))))));
  });
}

// 3. Spanish support ticket: subject, a category select, a priority segmented
// control, a description textarea with a counter, an attach button, a
// dropzone, status tags in the sidebar, "Cancelar" and "Enviar ticket".
function soporte() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Soporte — nuevo ticket (Spanish)', 1000, 840, T, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ flexGrow: 1, padding: '32px 40px', gap: '18px' },
        k.row({ gap: '8px' }, k.icon('arrowLeft', 16, t.muted), k.text('Volver a mis tickets', 13, { color: t.muted })),
        k.text('Crear un ticket', 26, { fontWeight: 700 }),
        para(k, 'Cuéntanos qué ha pasado. Nuestro equipo responde en menos de 24 horas laborables.'),
        lab(k, 'Asunto', k.is('field', k.name('Campo de texto', fld(k, { h: 42, ph: 'Ej.: No puedo descargar mi factura' })))),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          lab(k, 'Categoría', k.is('maybe', k.name('Desplegable', fld(k, { h: 42, ph: 'Selecciona una categoría', trail: 'chevronDown' }))), '', true),
          k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.label('Prioridad'), k.name('Control segmentado', k.segmented(['Baja', 'Media', 'Alta', 'Urgente'], 1)))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Descripción'),
          k.is('field', k.name('Área de texto', k.col({ height: '150px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Describe el problema con el mayor detalle posible…', 14, { color: t.faint })))),
          k.row({ alignSelf: 'stretch' }, k.text('Incluye los pasos para reproducirlo, si los conoces.', 12, { color: t.muted }), sp(k), k.text('0/2000', 12, { color: t.faint }))),
        k.name('Zona de carga', k.col({ height: '96px', gap: '6px', borderRadius: '10px', border: `1.5px dashed ${t.line}`, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fafafa' },
          k.icon('upload', 20, t.muted), k.row({ gap: '4px' }, k.text('Arrastra archivos aquí o', 13, { color: t.muted }), k.is('maybe', k.text('busca en tu equipo', 13, { color: t.primary, fontWeight: 600 }))), k.text('PNG, JPG o PDF · máx. 10 MB', 12, { color: t.faint }))),
        k.row({ gap: '8px' }, k.name('Archivo', bx(k, 'captura-factura.png · 248 KB', { h: 30, px: 10, r: 6, size: 12, bg: t.soft, lead: I.image, isz: 14, trail: 'x' }))),
        sp(k),
        k.row({ gap: '10px', alignSelf: 'flex-end' },
          k.is('button', k.name('Botón/Secundario', bx(k, 'Cancelar', { h: 40, border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Botón/Primario', bx(k, 'Enviar ticket', { h: 40, bg: t.primary, fg: '#ffffff', weight: 600, trail: 'send', isz: 15 }))))),
      k.name('Barra lateral', k.col({ width: '300px', padding: '32px 24px', gap: '14px', backgroundColor: '#faf5ff', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
        k.text('Tickets recientes', 15, { fontWeight: 700 }),
        ...[['#4821', 'Error al pagar con Bizum', 'Abierto', '#dcfce7', '#166534', 'hace 2 h'], ['#4790', 'Cambiar NIF de la factura', 'Pendiente', '#fef3c7', '#92400e', 'ayer'], ['#4712', 'Acceso de un nuevo usuario', 'Resuelto', '#e5e7eb', '#374151', '3 dic.']].map(([n, s, st, bg, fg, w]) =>
          k.name('Fila', k.col({ gap: '4px', padding: '12px', borderRadius: '8px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(n, 12, { color: t.muted, fontFamily: MONO }), sp(k), k.name('Etiqueta', bx(k, st, { h: 20, px: 8, r: 999, size: 11, bg, fg }))),
            k.text(s, 14, { fontWeight: 500 }), k.text(w, 12, { color: t.faint })))),
        sp(k),
        k.col({ gap: '4px', padding: '12px', borderRadius: '8px', backgroundColor: '#ede9fe' }, k.text('¿Necesitas ayuda urgente?', 13, { fontWeight: 600 }), k.text('Llámanos al +34 910 123 456', 13, { color: t.muted })))));
  });
}

// 4. Portuguese Pix checkout, mobile: CPF and name fields, a coupon field
// with "Aplicar" inside, a Pix code box with "Copiar código", a QR drawing,
// "Frete grátis" and "Aprovado" tags, and "Pagar com Pix".
function pix() {
  const T: Theme = { ...themes.light, primary: '#00a868', font: 'Inter, Arial, sans-serif' };
  return frame('Pagamento — Pix (Portuguese, mobile)', 390, 900, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
        k.is('maybe', k.name('Voltar', ib(k, 'arrowLeft', { box: 32, color: t.text }))), k.text('Finalizar compra', 17, { fontWeight: 700 })),
      k.col({ padding: '18px 16px', gap: '14px', alignSelf: 'stretch' },
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('Resumo do pedido', 15, { fontWeight: 700 }), sp(k), k.name('Selo', bx(k, 'Frete grátis', { h: 22, px: 8, r: 999, size: 11, bg: '#dcfce7', fg: '#166534', weight: 600 }))),
        k.row({ alignSelf: 'stretch' }, k.text('2 itens', 14, { color: t.muted }), sp(k), k.text('R$ 189,80', 14)),
        lab(k, 'Nome completo', k.is('field', k.name('Campo', fld(k, { h: 46, r: 10, value: 'João Conceição Araújo' })))),
        lab(k, 'CPF', k.is('field', k.name('Campo/CPF', fld(k, { h: 46, r: 10, ph: '000.000.000-00' }))), k.text('Necessário para emitir a nota fiscal.', 12, { color: t.muted })),
        lab(k, 'Cupom de desconto', k.is('field', k.name('Campo/Cupom', fld(k, { h: 46, r: 10, ph: 'Digite seu cupom', lead: I.tag, style: { paddingRight: '5px' },
          post: [k.is('button', k.name('Botão', bx(k, 'Aplicar', { h: 36, r: 8, size: 13, bg: t.soft, weight: 600 })))] })))),
        hr(k),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Pague com Pix', 15, { fontWeight: 700 }), sp(k), k.name('Status', bx(k, 'Aguardando pagamento', { h: 22, px: 8, r: 999, size: 11, bg: '#fef3c7', fg: '#92400e', lead: I.clock, isz: 12 }))),
        k.row({ gap: '14px', alignSelf: 'stretch' },
          k.name('QR Code', k.box({ width: '112px', height: '112px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundImage: 'repeating-linear-gradient(90deg,#111 0 6px,#fff 6px 10px),repeating-linear-gradient(0deg,#111 0 6px,#fff 6px 10px)', backgroundBlendMode: 'multiply', flexShrink: 0 })),
          k.col({ gap: '6px', flexGrow: 1 }, k.text('Escaneie o QR Code no app do seu banco ou copie o código abaixo.', 13, { color: t.muted, whiteSpace: 'normal' }), k.text('Expira em 29:41', 13, { fontWeight: 600, color: '#b45309' }))),
        k.name('Código Pix', k.row({ height: '44px', paddingInline: '12px', gap: '8px', borderRadius: '10px', backgroundColor: t.soft, alignSelf: 'stretch' },
          k.text('00020126580014br.gov.bcb.pix0136a1f…', 13, { fontFamily: MONO, color: t.muted }))),
        k.is('button', k.name('Botão/Secundário', bx(k, 'Copiar código Pix', { h: 44, r: 10, w: '100%', border: `1px solid ${t.primary}`, fg: t.primary, weight: 600, lead: 'copy', isz: 16 }))),
        k.name('Aviso', k.row({ gap: '8px', padding: '10px 12px', borderRadius: '10px', backgroundColor: '#eff6ff', alignSelf: 'stretch' }, k.icon('info', 16, '#1d4ed8'), k.text('O pagamento é confirmado em segundos.', 13, { color: '#1e3a8a' })))),
      sp(k),
      k.col({ padding: '12px 16px 28px', gap: '8px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.row({ alignSelf: 'stretch' }, k.text('Total', 15, { fontWeight: 600 }), sp(k), k.text('R$ 189,80', 18, { fontWeight: 800 })),
        k.is('button', k.name('Botão/Primário', bx(k, 'Já paguei', { h: 50, r: 12, w: '100%', bg: t.primary, fg: '#ffffff', size: 16, weight: 700 })))));
  });
}

// 5. Chinese shop: a header with "搜索" in the field and a 搜索 button glued
// to it, hot-search words under it, a login card with 手机号 and 验证码 plus
// 获取验证码 inside, 登录, and 新人专享 / 包邮 tags on products.
function shopCn() {
  const T: Theme = { ...themes.light, primary: '#ff5000', font: 'PingFang SC, Noto Sans SC, Microsoft YaHei, sans-serif' };
  return frame('购物 — 搜索与登录 (Chinese)', 1100, 740, T, (k) => {
    const t = k.t;
    const product = (n: string, p: string, tags: [string, string][]) => k.name('商品卡片', k.col({ flexGrow: 1, flexBasis: '0px', gap: '8px', padding: '10px', borderRadius: '10px', backgroundColor: '#ffffff' },
      k.box({ height: '130px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: '#fde7dc' }),
      k.text(n, 13, { whiteSpace: 'normal' }),
      k.row({ gap: '4px' }, ...tags.map(([w, c]) => k.name('标签', bx(k, w, { h: 18, px: 4, r: 3, size: 11, border: `1px solid ${c}`, fg: c })))),
      k.text(p, 18, { color: t.primary, fontWeight: 700 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', backgroundColor: '#f5f5f5' },
      k.row({ height: '32px', paddingInline: '40px', gap: '18px', alignSelf: 'stretch', backgroundColor: '#eeeeee' }, k.text('亲，请登录', 12, { color: t.primary }), k.text('免费注册', 12, { color: t.muted }), sp(k), k.text('我的订单', 12, { color: t.muted }), k.text('购物车', 12, { color: t.muted }), k.text('收藏夹', 12, { color: t.muted })),
      k.row({ padding: '20px 40px', gap: '28px', alignSelf: 'stretch', backgroundColor: '#ffffff' },
        k.text('淘乐', 30, { color: t.primary, fontWeight: 800 }),
        k.col({ gap: '6px' },
          k.row({ gap: '0px' },
            k.is('search', k.name('搜索框', fld(k, { w: '480px', h: 40, r: 0, ph: '搜索', border: `2px solid ${t.primary}`, lead: 'search', style: { borderRadius: '20px 0 0 20px', borderRight: 'none' } }))),
            k.is('button', k.name('搜索按钮', bx(k, '搜索', { h: 40, px: 26, r: 0, bg: t.primary, fg: '#ffffff', size: 16, weight: 600, style: { borderRadius: '0 20px 20px 0' } })))),
          k.row({ gap: '12px' }, k.text('热搜：', 12, { color: t.faint }), ...['羽绒服', '保温杯', '机械键盘', '圣诞礼物'].map((w, i) => k.text(w, 12, { color: i === 0 ? t.primary : t.muted }))))),
      k.row({ padding: '16px 40px', gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' },
        k.col({ flexGrow: 1, gap: '12px' },
          k.row({ gap: '10px' }, k.text('猜你喜欢', 18, { fontWeight: 700 }), k.name('徽章', bx(k, '新人专享', { h: 20, px: 6, r: 4, size: 11, bg: t.primary, fg: '#ffffff' }))),
          k.row({ gap: '12px', alignSelf: 'stretch' },
            product('加厚保温杯 316 不锈钢 500ml', '¥ 39.9', [['包邮', '#ff5000'], ['7天无理由', '#16a34a']]),
            product('无线机械键盘 青轴 RGB', '¥ 199', [['包邮', '#ff5000']]),
            product('冬季加绒卫衣 男女同款', '¥ 89', [['限时折扣', '#dc2626']]),
            product('北欧风台灯 护眼 LED', '¥ 129', [['新品', '#2563eb']]))),
        k.name('登录卡片', k.col({ width: '300px', padding: '20px', gap: '12px', borderRadius: '12px', backgroundColor: '#ffffff', flexShrink: 0 },
          k.row({ gap: '20px' }, k.text('短信登录', 16, { fontWeight: 700 }), k.text('密码登录', 16, { color: t.muted })),
          k.is('field', k.name('输入框/手机号', fld(k, { h: 40, r: 6, ph: '请输入手机号', pre: [k.text('+86', 14, { color: t.muted }), k.icon('chevronDown', 12, t.muted), k.box({ width: '1px', height: '16px', backgroundColor: t.line })] }))),
          k.is('field', k.name('输入框/验证码', fld(k, { h: 40, r: 6, ph: '验证码', style: { paddingRight: '4px' },
            post: [k.is('button', k.name('获取验证码', bx(k, '获取验证码', { h: 32, px: 10, r: 4, size: 13, fg: t.primary })))] }))),
          k.is('button', k.name('按钮/登录', bx(k, '登录', { h: 42, r: 21, w: '100%', bg: t.primary, fg: '#ffffff', size: 16, weight: 600 }))),
          k.row({ gap: '6px' }, k.row({ width: '14px', height: '14px', borderRadius: '999px', border: `1px solid ${t.line}`, flexShrink: 0 }), k.text('已阅读并同意《用户协议》和《隐私政策》', 11, { color: t.muted }))))));
  });
}

// 6. Korean sign up, mobile: 이메일 with a 중복확인 button beside it, a
// password with an eye, a confirm password, a nickname with a helper, terms
// checkboxes, 가입하기, and Kakao / Naver social buttons.
function signupKo() {
  const T: Theme = { ...themes.light, primary: '#3b5bdb', font: 'Pretendard, Apple SD Gothic Neo, Noto Sans KR, sans-serif' };
  return frame('회원가입 — 이메일 가입 (Korean, mobile)', 390, 920, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 48, r: 10, size: 15, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '20px', gap: '16px' },
      k.row({ alignSelf: 'stretch', gap: '8px' }, k.is('maybe', k.name('뒤로', ib(k, 'arrowLeft', { box: 32, color: t.text }))), sp(k), k.text('1 / 2', 13, { color: t.muted })),
      k.text('반가워요!\n이메일로 가입해 주세요', 24, { fontWeight: 700, lineHeight: '34px' }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('이메일'),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('email', k.name('입력창/이메일', F({ ph: '이메일', style: { flexGrow: 1, alignSelf: 'auto' } }))),
          k.is('button', k.name('버튼/보조', bx(k, '중복확인', { h: 48, r: 10, border: `1px solid ${t.primary}`, fg: t.primary, weight: 600 }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('비밀번호'),
        k.is('password', k.name('입력창/비밀번호', F({ ph: '영문, 숫자 포함 8자 이상', post: [k.is('eye', k.icon('eyeOff', 18, t.muted))] }))),
        k.row({ gap: '12px' }, k.row({ gap: '4px' }, k.icon('check', 12, '#16a34a'), k.text('영문', 12, { color: '#16a34a' })), k.row({ gap: '4px' }, k.icon('check', 12, t.faint), k.text('숫자', 12, { color: t.faint })), k.row({ gap: '4px' }, k.icon('check', 12, t.faint), k.text('8자 이상', 12, { color: t.faint })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('비밀번호 확인'),
        k.is('password', k.name('입력창/비밀번호', F({ ph: '비밀번호를 한 번 더 입력해 주세요', post: [k.is('eye', k.icon('eye', 18, t.muted))] })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('닉네임'),
        k.is('field', k.name('입력창', F({ value: '김하늘', post: [k.text('3/10', 12, { color: t.faint })] }))),
        k.text('다른 사람에게 보여지는 이름이에요.', 12, { color: t.muted })),
      k.col({ gap: '10px', padding: '14px', borderRadius: '12px', backgroundColor: t.soft, alignSelf: 'stretch' },
        k.checkbox('전체 동의', true), hr(k),
        k.row({ alignSelf: 'stretch' }, k.checkbox('[필수] 이용약관 동의', true), sp(k), k.is('maybe', k.text('보기', 12, { color: t.muted, textDecoration: 'underline' }))),
        k.row({ alignSelf: 'stretch' }, k.checkbox('[필수] 개인정보 수집 및 이용', true), sp(k), k.is('maybe', k.text('보기', 12, { color: t.muted, textDecoration: 'underline' }))),
        k.row({ alignSelf: 'stretch', gap: '6px' }, k.checkbox('[선택] 마케팅 수신', false), k.name('뱃지', bx(k, '혜택', { h: 18, px: 6, r: 4, size: 10, bg: '#fee2e2', fg: '#b91c1c', weight: 700 })))),
      k.is('button', k.name('버튼/주요', bx(k, '가입하기', { h: 52, r: 12, w: '100%', bg: t.primary, fg: '#ffffff', size: 16, weight: 700 }))),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('button', k.name('카카오', bx(k, '카카오로 시작', { h: 46, r: 12, bg: '#fee500', fg: '#191919', weight: 600, style: { flexGrow: 1 } }))),
        k.is('button', k.name('네이버', bx(k, '네이버로 시작', { h: 46, r: 12, bg: '#03c75a', fg: '#ffffff', weight: 600, style: { flexGrow: 1 } })))));
  });
}

// 7. Hindi mobile recharge: mobile number field with a contacts icon, an
// operator select, an amount field with ₹, plan chips, offer badges, a
// cashback card and "रिचार्ज करें".
function recharge() {
  const T: Theme = { ...themes.light, primary: '#5f259f', font: 'Noto Sans Devanagari, Mukta, Arial, sans-serif' };
  return frame('मोबाइल रिचार्ज (Hindi, mobile)', 390, 860, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '56px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', backgroundColor: t.primary },
        k.is('maybe', ib(k, 'arrowLeft', { box: 32, color: '#ffffff' })), k.text('मोबाइल रिचार्ज', 17, { color: '#ffffff', fontWeight: 600 }), sp(k), k.icon('info', 18, '#ffffff')),
      k.col({ padding: '18px 16px', gap: '14px', alignSelf: 'stretch' },
        lab(k, 'मोबाइल नंबर', k.is('field', k.name('इनपुट', fld(k, { h: 50, r: 10, size: 16, ph: 'मोबाइल नंबर दर्ज करें', pre: [k.text('+91', 16, { color: t.muted })],
          post: [k.is('maybe', k.name('संपर्क', ib(k, 'user', { box: 32, r: 8, color: t.primary })))] })))),
        k.row({ gap: '10px', alignSelf: 'stretch' },
          lab(k, 'ऑपरेटर', k.is('maybe', k.name('ड्रॉपडाउन', fld(k, { h: 46, r: 10, value: 'Jio', trail: 'chevronDown' }))), '', true),
          lab(k, 'सर्कल', k.is('maybe', k.name('ड्रॉपडाउन', fld(k, { h: 46, r: 10, value: 'दिल्ली NCR', trail: 'chevronDown' }))), '', true)),
        lab(k, 'राशि', k.is('field', k.name('इनपुट/राशि', fld(k, { h: 50, r: 10, size: 18, ph: 'राशि दर्ज करें', pre: [k.text('₹', 18, { color: t.text, fontWeight: 600 })] })))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('लोकप्रिय प्लान', 14, { fontWeight: 600 }), sp(k), k.is('maybe', k.text('सभी प्लान देखें', 13, { color: t.primary, fontWeight: 600 }))),
        k.name('प्लान चिप्स', k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' }, ...['₹239', '₹299', '₹479', '₹719'].map((p, i) => k.chip(p, { selected: i === 1 })))),
        ...[['₹299', '28 दिन · 2GB/दिन · अनलिमिटेड कॉल', 'सबसे लोकप्रिय'], ['₹719', '84 दिन · 2GB/दिन · 100 SMS/दिन', '']].map(([p, d, b]) =>
          k.name('प्लान कार्ड', k.row({ padding: '12px', gap: '10px', borderRadius: '12px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.col({ gap: '4px', flexGrow: 1 }, k.row({ gap: '8px' }, k.text(p, 18, { fontWeight: 700 }), b ? k.name('बैज', bx(k, b, { h: 20, px: 6, r: 4, size: 11, bg: '#ede9fe', fg: t.primary, weight: 600 })) : ''), k.text(d, 12, { color: t.muted })),
            k.icon('chevronRight', 16, t.muted)))),
        k.name('ऑफ़र', k.row({ padding: '12px', gap: '10px', borderRadius: '12px', backgroundColor: '#ecfdf5', alignSelf: 'stretch' },
          k.icon('star', 18, '#059669'), k.col({ gap: '2px', flexGrow: 1 }, k.text('₹25 कैशबैक', 14, { fontWeight: 700, color: '#065f46' }), k.text('UPI से पहला रिचार्ज करने पर', 12, { color: '#047857' })),
          k.name('कूपन', bx(k, 'RECH25', { h: 24, px: 8, r: 4, size: 11, border: '1px dashed #059669', fg: '#059669', font: MONO }))))),
      sp(k),
      k.col({ padding: '12px 16px 24px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.is('button', k.name('बटन', bx(k, 'रिचार्ज करें', { h: 52, r: 12, w: '100%', bg: t.primary, fg: '#ffffff', size: 17, weight: 700 })))));
  });
}

// 8. Arabic cart, RTL desktop: a header search "ابحث عن منتج", line items
// with quantity steppers and remove links, a coupon field with "تطبيق", a
// "شحن مجاني" badge, and "إتمام الشراء".
function cartAr() {
  const T: Theme = { ...themes.light, primary: '#0e7490', font: 'Noto Sans Arabic, Tajawal, Arial, sans-serif' };
  return frame('سلة التسوق — RTL (Arabic)', 1100, 780, T, (k) => {
    const t = k.t;
    const rtl = { flexDirection: 'row-reverse' };
    const R = (w: string, size: number, style: object = {}) => k.text(w, size, { textAlign: 'right', ...style });
    const stepper = (n: string) => k.name('عداد الكمية', k.row({ height: '32px', borderRadius: '8px', border: `1px solid ${t.line}`, flexShrink: 0, ...rtl },
      k.is('maybe', ib(k, 'plus', { box: 30, r: 0, size: 14 })), k.text(n, 14, { width: '28px', textAlign: 'center' }), k.is('maybe', ib(k, I.minus, { box: 30, r: 0, size: 14 }))));
    const item = (name: string, meta: string, price: string) => k.name('منتج', k.row({ padding: '16px 0', gap: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}`, ...rtl },
      k.box({ width: '84px', height: '84px', borderRadius: '10px', backgroundColor: '#e0f2fe', flexShrink: 0 }),
      k.col({ gap: '4px', flexGrow: 1, alignItems: 'flex-end' }, R(name, 15, { fontWeight: 600 }), R(meta, 13, { color: t.muted }), k.is('maybe', R('إزالة', 13, { color: '#dc2626' }))),
      stepper('1'), k.text(price, 15, { fontWeight: 700, width: '110px', textAlign: 'left' })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.name('الترويسة', k.row({ height: '68px', paddingInline: '40px', gap: '24px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}`, ...rtl },
        R('سوق', 24, { fontWeight: 800, color: t.primary }),
        k.is('search', k.name('حقل البحث', fld(k, { w: '460px', h: 42, r: 10, bg: t.soft, border: 'none', ph: 'ابحث عن منتج', lead: 'search', right: true }))),
        sp(k), k.is('maybe', k.icon('user', 20, t.text)), k.is('maybe', k.icon(I.cart, 20, t.primary)))),
      k.row({ padding: '28px 40px', gap: '32px', alignSelf: 'stretch', alignItems: 'flex-start', ...rtl },
        k.col({ flexGrow: 1, alignItems: 'flex-end' },
          k.row({ gap: '10px', alignSelf: 'stretch', ...rtl }, R('سلة التسوق', 26, { fontWeight: 700 }), k.name('شارة', bx(k, '٣ منتجات', { h: 24, px: 10, r: 999, size: 12, bg: t.soft, fg: t.muted }))),
          item('سماعات لاسلكية بخاصية إلغاء الضوضاء', 'اللون: أسود · الضمان: سنتان', '٧٤٩ ر.س'),
          item('حقيبة ظهر للحاسوب ١٥ بوصة', 'اللون: رمادي', '٢٣٩ ر.س'),
          item('كابل شحن USB-C مضفّر', 'الطول: ٢ متر', '٤٩ ر.س')),
        k.name('ملخص الطلب', k.col({ width: '340px', padding: '20px', gap: '14px', borderRadius: '14px', border: `1px solid ${t.line}`, flexShrink: 0, alignItems: 'flex-end' },
          R('ملخص الطلب', 17, { fontWeight: 700 }),
          k.row({ alignSelf: 'stretch', ...rtl }, R('المجموع الفرعي', 14, { color: t.muted }), sp(k), k.text('١٬٠٣٧ ر.س', 14)),
          k.row({ alignSelf: 'stretch', gap: '8px', ...rtl }, R('الشحن', 14, { color: t.muted }), k.name('شارة', bx(k, 'شحن مجاني', { h: 20, px: 6, r: 4, size: 11, bg: '#dcfce7', fg: '#166534', weight: 600 })), sp(k), k.text('٠ ر.س', 14)),
          k.col({ gap: '6px', alignSelf: 'stretch', alignItems: 'flex-end' }, R('رمز الخصم', 13, { fontWeight: 600 }),
            k.is('field', k.name('حقل الخصم', fld(k, { h: 42, r: 10, ph: 'أدخل رمز الخصم', right: true, style: { paddingLeft: '4px' },
              post: [k.is('button', k.name('زر', bx(k, 'تطبيق', { h: 34, r: 8, size: 13, bg: t.text, fg: '#ffffff', weight: 600 })))] })))),
          hr(k),
          k.row({ alignSelf: 'stretch', ...rtl }, R('الإجمالي', 16, { fontWeight: 700 }), sp(k), k.text('١٬٠٣٧ ر.س', 18, { fontWeight: 800 })),
          R('شامل ضريبة القيمة المضافة', 12, { color: t.faint }),
          k.is('button', k.name('زر/أساسي', bx(k, 'إتمام الشراء', { h: 50, r: 12, w: '100%', bg: t.primary, fg: '#ffffff', size: 16, weight: 700, lead: 'arrowLeft' }))),
          k.is('button', k.name('زر/ثانوي', bx(k, 'متابعة التسوق', { h: 44, r: 12, w: '100%', border: `1px solid ${t.line}` })))))));
  });
}

// 9. English CRM with non-English data: field values in German, Chinese,
// Danish and Arabic, tags with names, an "Edit"-less read-only side panel,
// and Save / Discard.
function crm() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('CRM — edit contact with international data', 1200, 780, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 40, ...o });
    const row2 = (...kids: string[]) => k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' }, ...kids);
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ flexGrow: 1, padding: '28px 36px', gap: '18px' },
        k.row({ gap: '12px', alignSelf: 'stretch' }, av(k, 'ZM', '#ccfbf1', '#0f766e', 44), k.col({ gap: '2px' }, k.text('Zoë Müller-Lüdenscheidt', 22, { fontWeight: 700 }), k.text('Einkaufsleiterin · Kühne & Söhne GmbH', 14, { color: t.muted })), sp(k),
          k.is('button', k.name('Button/Secondary', bx(k, 'Discard', { h: 38, border: `1px solid ${t.line}` }))),
          k.is('button', k.name('Button/Primary', bx(k, 'Save contact', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600 })))),
        k.tabs(['Details', 'Activity', 'Deals', 'Notes'], 0),
        row2(lab(k, 'First name', k.is('field', k.name('Input', F({ value: 'Zoë' }))), '', true), lab(k, 'Last name', k.is('field', k.name('Input', F({ value: 'Müller-Lüdenscheidt' }))), '', true)),
        row2(lab(k, 'Email', k.is('email', k.name('Input/Email', F({ value: 'zoë.müller@kühne-söhne.de', lead: 'mail' }))), '', true), lab(k, 'Phone', k.is('field', k.name('Input', F({ value: '+49 211 555 0142', lead: I.phone }))), '', true)),
        row2(lab(k, 'Assistant (中文)', k.is('field', k.name('Input', F({ value: '王小明 · 北京市朝阳区建国路88号' }))), '', true), lab(k, 'Referrer', k.is('field', k.name('Input', F({ value: 'Søren Kierkegaard-Østergaard' }))), '', true)),
        row2(lab(k, 'Partner contact (Arabic)', k.is('field', k.name('Input', F({ value: 'محمد عبد الله الفارسي', right: true }))), '', true), lab(k, 'Preferred language', k.is('maybe', k.name('Select', F({ value: 'Deutsch', trail: 'chevronDown' }))), '', true)),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Notes'),
          k.is('field', k.name('Textarea', k.col({ height: '90px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('Bevorzugt Termine vormittags. 来访前请提前确认。', 14))))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Tags', 13, { color: t.muted }),
          ...['Düsseldorf', 'Großkunde', '重点客户', 'VIP'].map((w) => k.name('Tag', bx(k, w, { h: 24, px: 8, r: 6, size: 12, bg: '#f0fdfa', fg: '#0f766e', trail: 'x', isz: 12 }))),
          k.is('maybe', k.name('Add tag', bx(k, 'Add tag', { h: 24, px: 8, r: 6, size: 12, fg: t.muted, lead: 'plus', isz: 12, border: `1px dashed ${t.line}` }))))),
      k.name('Side panel', k.col({ width: '320px', padding: '28px 24px', gap: '14px', backgroundColor: '#f8fafc', borderLeft: `1px solid ${t.line}`, flexShrink: 0 },
        k.text('Company', 13, { color: t.muted, fontWeight: 600 }),
        k.text('Kühne & Söhne GmbH', 16, { fontWeight: 700 }),
        k.text('Königsallee 27\n40212 Düsseldorf\nDeutschland', 14, { color: t.muted, lineHeight: '22px' }),
        hr(k),
        k.text('Owner', 13, { color: t.muted, fontWeight: 600 }), k.row({ gap: '8px' }, av(k, 'AL', '#e0e7ff', '#3730a3', 24), k.text('Ana Lucía Peña', 14)),
        k.text('Last contacted', 13, { color: t.muted, fontWeight: 600 }), k.text('vor 3 Tagen · 3 days ago', 14),
        k.name('Status', bx(k, 'Customer', { h: 24, px: 10, r: 999, size: 12, bg: '#dcfce7', fg: '#166534', weight: 600, style: { alignSelf: 'flex-start' } })))));
  });
}

// 10. English team chat with messages in many languages: channel list,
// message rows with reaction chips, a translate link, a composer with a
// placeholder "Message #général", attach and send buttons.
function chat() {
  const T: Theme = { ...themes.dark, primary: '#4f46e5' };
  return frame('Team chat — #général with multilingual messages', 1000, 720, T, (k) => {
    const t = k.t;
    const msg = (ini: string, bg: string, who: string, at: string, body: string, reacts: string[] = [], translate = false) => k.name('Message', k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-start' },
      av(k, ini, bg, '#111827', 36),
      k.col({ gap: '4px', flexGrow: 1 },
        k.row({ gap: '8px' }, k.text(who, 14, { fontWeight: 700 }), k.text(at, 12, { color: t.faint })),
        k.text(body, 14, { whiteSpace: 'normal', color: t.text }),
        translate ? k.is('maybe', k.text('See translation', 12, { color: '#818cf8' })) : '',
        reacts.length ? k.row({ gap: '6px' }, ...reacts.map((r) => k.name('Reaction', bx(k, r, { h: 24, px: 8, r: 999, size: 12, bg: t.soft, border: `1px solid ${t.line}` })))) : '')));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.name('Sidebar', k.col({ width: '220px', padding: '16px 12px', gap: '4px', backgroundColor: '#0d0f13', flexShrink: 0 },
        k.text('Atelier Nord', 15, { fontWeight: 700, paddingBottom: '10px' }),
        ...['# général', '# design-review', '# 東京チーム', '# soporte', '# random'].map((c, i) => k.row({ height: '30px', paddingInline: '8px', borderRadius: '6px', backgroundColor: i === 0 ? t.soft : 'transparent', alignSelf: 'stretch' }, k.text(c, 14, { color: i === 0 ? t.text : t.muted }))),
        k.text('Direct messages', 12, { color: t.faint, paddingTop: '12px' }),
        ...['Inès Laurent', 'Kenji Watanabe', 'Priya Raghavan'].map((n) => k.row({ height: '30px', paddingInline: '8px', gap: '8px', alignSelf: 'stretch' }, k.dot(), k.text(n, 14, { color: t.muted }))))),
      k.col({ flexGrow: 1 },
        k.row({ height: '52px', paddingInline: '20px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('# général', 16, { fontWeight: 700 }), k.text('Annonces et discussions', 13, { color: t.muted }), sp(k),
          k.is('search', k.name('Search', fld(k, { w: '220px', h: 30, r: 6, ph: 'Search Atelier Nord', lead: 'search', size: 13, bg: t.soft, border: 'none' })))),
        k.col({ flexGrow: 1, padding: '20px', gap: '18px', alignSelf: 'stretch' },
          msg('IL', '#fbcfe8', 'Inès Laurent', '09:14', 'Bonjour à tous ! La nouvelle maquette est prête, vos retours avant midi svp 🙏', ['👍 4', '🎉 2'], true),
          msg('KW', '#bfdbfe', 'Kenji Watanabe', '09:20', '確認しました。ボタンの余白を少し広げてもいいですか？', ['👀 1'], true),
          msg('PR', '#fde68a', 'Priya Raghavan', '09:31', 'Looks great. मैं आज शाम तक कॉपी अपडेट कर दूँगी।', []),
          msg('MS', '#bbf7d0', 'Mateus Silva', '09:42', 'Perfeito! Vou subir os ícones novos à tarde.', ['❤️ 3'], true)),
        k.col({ padding: '0 20px 20px', alignSelf: 'stretch' },
          k.name('Composer', k.col({ borderRadius: '10px', border: `1px solid ${t.line}`, backgroundColor: t.field, alignSelf: 'stretch' },
            k.is('field', k.name('Message input', k.row({ height: '44px', paddingInline: '14px', alignSelf: 'stretch' }, k.text('Message #général', 14, { color: t.faint })))),
            k.row({ height: '40px', paddingInline: '8px', gap: '2px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
              k.is('maybe', ib(k, 'plus', { box: 28, r: 6 })), k.is('maybe', ib(k, I.bold, { box: 28, r: 6, size: 14 })), k.is('maybe', ib(k, I.italic, { box: 28, r: 6, size: 14 })), k.is('maybe', ib(k, I.smile, { box: 28, r: 6, size: 15 })), sp(k),
              k.is('button', k.name('Send', ib(k, 'send', { box: 30, r: 6, bg: t.primary, color: '#ffffff', size: 14 })))))))));
  });
}

// 11. A bilingual Swiss form (German / French labels on one screen):
// AHV number, name, an address with a PLZ/NPA field, a canton select, a
// language radio, a printed info box, Zurück / Weiter buttons, and a step
// indicator.
function swiss() {
  const T: Theme = { ...themes.light, primary: '#d8232a', font: 'Frutiger, Helvetica, Arial, sans-serif' };
  return frame('Formular / Formulaire — DE und FR', 900, 860, T, (k) => {
    const t = k.t;
    const bi = (de: string, fr: string) => k.row({ gap: '6px' }, k.text(de, 13, { fontWeight: 600 }), k.text('/', 13, { color: t.faint }), k.text(fr, 13, { color: t.muted }));
    const L = (de: string, fr: string, field: string, grow = true) => k.col({ gap: '6px', ...(grow ? { flexGrow: 1, flexBasis: '0px' } : { alignSelf: 'stretch' }) }, bi(de, fr), field);
    const F = (o: object) => fld(k, { h: 40, r: 2, border: `1px solid #8d8d8d`, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '60px', paddingInline: '40px', gap: '12px', alignSelf: 'stretch', borderBottom: `4px solid ${t.primary}` },
        k.box({ width: '28px', height: '28px', backgroundColor: t.primary }), k.text('Bundesamt für Sozialversicherungen', 14, { fontWeight: 700 }), sp(k),
        k.row({ gap: '10px' }, k.text('DE', 13, { fontWeight: 700, textDecoration: 'underline' }), k.is('maybe', k.text('FR', 13, { color: t.muted })), k.is('maybe', k.text('IT', 13, { color: t.muted })), k.is('maybe', k.text('EN', 13, { color: t.muted })))),
      k.col({ padding: '28px 40px', gap: '18px', alignSelf: 'stretch' },
        k.row({ gap: '8px' }, ...['1 Person', '2 Adresse', '3 Bestätigung'].map((s, i) => k.row({ gap: '6px' }, k.row({ width: '22px', height: '22px', borderRadius: '999px', backgroundColor: i === 0 ? t.primary : t.soft, justifyContent: 'center' }, k.text(s[0], 12, { color: i === 0 ? '#ffffff' : t.muted, fontWeight: 700 })), k.text(s.slice(2), 13, { color: i === 0 ? t.text : t.muted }), i < 2 ? k.box({ width: '40px', height: '1px', backgroundColor: t.line }) : ''))),
        k.text('Angaben zur Person / Données personnelles', 22, { fontWeight: 700 }),
        L('AHV-Nummer', 'Numéro AVS', k.is('field', k.name('Eingabefeld', F({ ph: '756.0000.0000.00', font: MONO }))), false),
        k.row({ gap: '16px', alignSelf: 'stretch' }, L('Vorname', 'Prénom', k.is('field', k.name('Eingabefeld', F({ value: 'Léa' })))), L('Nachname', 'Nom', k.is('field', k.name('Eingabefeld', F({ value: 'Rüegsegger-Dubois' }))))),
        L('Strasse und Nr.', 'Rue et no', k.is('field', k.name('Eingabefeld', F({ ph: 'z. B. Bahnhofstrasse 12' }))), false),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          k.col({ gap: '6px', width: '140px', flexShrink: 0 }, bi('PLZ', 'NPA'), k.is('field', k.name('Eingabefeld', F({ ph: '3000' })))),
          L('Ort', 'Localité', k.is('field', k.name('Eingabefeld', F({ ph: 'Bern' })))),
          L('Kanton', 'Canton', k.is('maybe', k.name('Auswahlliste', F({ value: 'Bern / Berne', trail: 'chevronDown' }))))),
        k.col({ gap: '8px' }, bi('Korrespondenzsprache', 'Langue de correspondance'),
          k.row({ gap: '20px' }, ...['Deutsch', 'Français', 'Italiano'].map((l, i) => k.row({ gap: '8px' }, k.box({ width: '16px', height: '16px', borderRadius: '999px', border: i === 1 ? `5px solid ${t.primary}` : '1px solid #8d8d8d' }), k.text(l, 14))))),
        k.name('Hinweis', k.row({ padding: '14px 16px', gap: '10px', backgroundColor: '#f2f2f2', borderLeft: '4px solid #8d8d8d', alignSelf: 'stretch' },
          k.icon('info', 16, t.muted), k.col({ gap: '4px', flexGrow: 1 }, k.text('Ihre Angaben werden vertraulich behandelt.', 13), k.text('Vos données sont traitées de manière confidentielle.', 13, { color: t.muted })))),
        k.row({ gap: '12px', alignSelf: 'stretch', paddingTop: '8px' },
          k.is('button', k.name('Schaltfläche/Sekundär', bx(k, 'Zurück / Retour', { h: 42, r: 2, border: `1px solid ${t.text}`, lead: 'arrowLeft' }))), sp(k),
          k.is('maybe', k.text('Speichern und später fortfahren', 13, { color: t.primary, textDecoration: 'underline' })),
          k.is('button', k.name('Schaltfläche/Primär', bx(k, 'Weiter / Continuer', { h: 42, r: 2, bg: t.primary, fg: '#ffffff', weight: 700, trail: 'arrowRight' }))))));
  });
}

// 12. Chinese admin order list: a filter row with 订单号 search, a status
// select, a date range, 查询 and 重置 buttons, status tags in the table, row
// action links, and pagination with a "跳至 [3] 页" box.
function adminCn() {
  const T: Theme = { ...themes.light, primary: '#1677ff', font: 'PingFang SC, Noto Sans SC, Microsoft YaHei, sans-serif' };
  return frame('订单管理 — 筛选与表格 (Chinese admin)', 1200, 720, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 32, r: 6, size: 13, ...o });
    const status = (w: string, c: string, bg: string) => k.name('标签', bx(k, w, { h: 22, px: 8, r: 4, size: 12, bg, fg: c, border: `1px solid ${c}33` }));
    const cell = (w: string | string, width: string, style: object = {}) => k.row({ width, flexShrink: 0, ...style }, w.startsWith('<') ? w : k.text(w, 13));
    const trow = (no: string, who: string, amt: string, st: string, at: string) => k.name('表格行', k.row({ height: '48px', paddingInline: '16px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` },
      cell(k.text(no, 13, { fontFamily: MONO }), '200px'), cell(who, '140px'), cell(amt, '120px'), cell(st, '120px'), cell(at, '200px'),
      k.row({ gap: '14px' }, k.is('maybe', k.text('查看', 13, { color: t.primary })), k.is('maybe', k.text('发货', 13, { color: t.primary })), k.is('maybe', k.text('更多', 13, { color: t.primary })))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.name('侧边栏', k.col({ width: '200px', padding: '16px 8px', gap: '4px', backgroundColor: '#001529', flexShrink: 0 },
        k.text('商家后台', 16, { color: '#ffffff', fontWeight: 700, padding: '0 12px 12px' }),
        ...['工作台', '订单管理', '商品管理', '营销中心', '数据分析', '设置'].map((w, i) => k.row({ height: '40px', paddingInline: '16px', borderRadius: '6px', backgroundColor: i === 1 ? t.primary : 'transparent', alignSelf: 'stretch' }, k.text(w, 14, { color: i === 1 ? '#ffffff' : '#a6adb4' }))))),
      k.col({ flexGrow: 1, padding: '20px 24px', gap: '16px', backgroundColor: '#f5f7fa' },
        k.row({ gap: '8px' }, k.text('首页', 13, { color: t.muted }), k.text('/', 13, { color: t.faint }), k.text('订单管理', 13)),
        k.name('筛选区', k.col({ padding: '16px', gap: '12px', borderRadius: '8px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
          k.row({ gap: '14px', alignSelf: 'stretch' },
            k.row({ gap: '8px' }, k.text('订单号', 13), k.is('search', k.name('输入框', F({ w: '170px', ph: '搜索订单号', lead: 'search' })))),
            k.row({ gap: '8px' }, k.text('订单状态', 13), k.is('maybe', k.name('选择器', F({ w: '120px', ph: '全部', trail: 'chevronDown' })))),
            k.row({ gap: '8px' }, k.text('下单时间', 13), k.is('maybe', k.name('日期范围', F({ w: '210px', ph: '开始日期  →  结束日期', trail: 'calendar' })))),
            sp(k),
            k.is('button', k.name('按钮/默认', bx(k, '重置', { h: 32, px: 15, r: 6, size: 13, border: `1px solid ${t.line}` }))),
            k.is('button', k.name('按钮/主要', bx(k, '查询', { h: 32, px: 15, r: 6, size: 13, bg: t.primary, fg: '#ffffff' })))),
          k.row({ gap: '8px' }, k.text('快捷筛选：', 12, { color: t.muted }), k.chip('待发货 12', { h: 24 }), k.chip('退款中 3', { h: 24 }), k.chip('今日新增', { h: 24 })))),
        k.name('表格', k.col({ borderRadius: '8px', backgroundColor: '#ffffff', alignSelf: 'stretch' },
          k.row({ height: '52px', paddingInline: '16px', gap: '10px', alignSelf: 'stretch' }, k.text('订单列表', 15, { fontWeight: 600 }), sp(k),
            k.is('button', k.name('按钮', bx(k, '导出', { h: 32, px: 15, r: 6, size: 13, border: `1px solid ${t.line}`, lead: I.download, isz: 14 }))),
            k.is('button', k.name('按钮/主要', bx(k, '新建订单', { h: 32, px: 15, r: 6, size: 13, bg: t.primary, fg: '#ffffff', lead: 'plus', isz: 14 })))),
          k.row({ height: '44px', paddingInline: '16px', alignSelf: 'stretch', backgroundColor: '#fafafa', borderBottom: `1px solid ${t.line}` },
            ...[['订单号', '200px'], ['买家', '140px'], ['金额', '120px'], ['状态', '120px'], ['下单时间', '200px'], ['操作', '']].map(([w, wd]) => k.row({ width: wd || 'auto', flexShrink: 0 }, k.text(w, 13, { fontWeight: 600, color: t.muted })))),
          trow('202612080001', '李娜', '¥ 1,280.00', status('已发货', '#16a34a', '#f0fdf4'), '2026-12-08 09:12'),
          trow('202612080002', '陈伟', '¥ 89.90', status('待付款', '#d97706', '#fffbeb'), '2026-12-08 09:40'),
          trow('202612080003', '张敏', '¥ 459.00', status('退款中', '#dc2626', '#fef2f2'), '2026-12-08 10:05'),
          k.row({ height: '56px', paddingInline: '16px', gap: '8px', alignSelf: 'stretch' }, k.text('共 128 条', 13, { color: t.muted }), sp(k),
            k.is('maybe', ib(k, 'chevronRight', { box: 32, r: 6, border: `1px solid ${t.line}`, style: { transform: 'scaleX(-1)' } })),
            ...['1', '2', '3'].map((n, i) => k.is('maybe', bx(k, n, { h: 32, px: 11, r: 6, size: 13, border: `1px solid ${i === 0 ? t.primary : t.line}`, fg: i === 0 ? t.primary : t.text }))),
            k.is('maybe', ib(k, 'chevronRight', { box: 32, r: 6, border: `1px solid ${t.line}` })),
            k.is('maybe', k.name('每页条数', F({ w: '100px', value: '10 条/页', trail: 'chevronDown' }))),
            k.text('跳至', 13), k.is('field', k.name('输入框', F({ w: '50px', value: '3', px: 8 }))), k.text('页', 13))))));
  });
}
