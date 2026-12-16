// Blind set 14: read-only look-alikes. Settings and profile "view" pages
// where saved values sit in boxes drawn like inputs: API keys and webhook
// displays, an invoice, an order confirmation, a wallet with $0.00 boxes, a
// CRM record, a subscription page, a connected integration, and empty states
// and times in German, Spanish, Chinese and French ("Noch keine …", "Aún no
// hay …", "暂无数据", "Mis à jour il y a 3 heures", "Never", "—", "N/A",
// "Not set"). Each frame also has real fields and buttons. Written without
// reading the detector. Only real buttons, fields, eyes and honest maybes are
// marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  profileView(), apiKeys(), invoice(), orderPlaced(), benachrichtigungen(), pedidos(), shuju(), synchro(), wallet(), crmRecord(), plan(), slackConnected(),
];

const L: Theme = { ...themes.light };
const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '20px' }, ...kids);
const card = (k: K, ...kids: string[]) => k.col({ padding: '24px', gap: '16px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff' }, ...kids);
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 36, px: 14, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 36, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
// A saved value shown in a box, the way many "view" pages draw it.
const shown = (k: K, value: string, o: object = {}) => fld(k, { value, ...o });
const greyShown = (k: K, value: string, o: object = {}) => fld(k, { value, color: k.t.muted, ...o });

// 1. Profile, view mode: an "Edit profile" button up top, and every saved
// value in a soft grey box. Empty ones read "—", "Not set", "Never", "N/A";
// the email is managed by SSO and has a lock.
function profileView() {
  return frame('Profile — view mode, values in soft boxes', 900, 760, L, (k) => {
    const t = k.t;
    const soft = { bg: '#f9fafb', border: `1px solid #f1f2f4` };
    const two = (a: string, b: string) => k.row({ gap: '20px', alignSelf: 'stretch' }, a, b);
    return page(k,
      k.row({ gap: '16px', alignSelf: 'stretch' }, k.row({ width: '64px', height: '64px', borderRadius: '999px', backgroundColor: '#c7d2fe', justifyContent: 'center' }, k.text('ML', 22, { color: '#3730a3', fontWeight: 600 })),
        k.col({ gap: '2px' }, k.text('Maya Lindqvist', 22, { fontWeight: 700 }), k.text('Product designer · Stockholm', 14, { color: t.muted })), sp(k),
        k.is('button', k.name('Button/Secondary', sec(k, 'Share profile'))), k.is('button', k.name('Button/Primary', pri(k, 'Edit profile', { lead: I.edit, isz: 14 })))),
      hr(k),
      k.text('Personal details', 16, { fontWeight: 600 }),
      two(lab(k, 'Full name', shown(k, 'Maya Lindqvist', soft), '', true), lab(k, 'Preferred name', greyShown(k, 'Not set', soft), '', true)),
      two(lab(k, 'Work email', greyShown(k, 'maya@northwind.com', { ...soft, trail: 'lock' }), k.text('Managed by your organisation’s SSO', 12, { color: t.muted }), true),
        lab(k, 'Phone', shown(k, '—', soft), '', true)),
      two(lab(k, 'Department', shown(k, 'Design', soft), '', true), lab(k, 'Manager', greyShown(k, 'N/A', soft), '', true)),
      two(lab(k, 'Last sign-in', shown(k, 'Never', soft), '', true), lab(k, 'Member since', shown(k, '14 Oct 2026', soft), '', true)),
      hr(k),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.col({ flexGrow: 1, gap: '2px' }, k.text('Download your data', 14, { fontWeight: 600 }), k.text('A copy of everything in your profile, as JSON.', 13, { color: t.muted })),
        k.is('button', k.name('Button/Secondary', sec(k, 'Request export', { lead: I.download, isz: 14 })))));
  });
}

// 2. Developer API keys: a publishable key with Copy, a secret key masked
// with dots, an eye and Copy, a signing secret with "Reveal", a webhook URL
// with Edit after it. Below, a real "Add endpoint" form.
function apiKeys() {
  const T: Theme = { ...themes.light, primary: '#635bff' };
  return frame('API keys — masked secrets and a webhook URL, plus Add endpoint', 960, 820, T, (k) => {
    const t = k.t;
    const mono = { font: MONO, size: 13 };
    const copy = () => k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, r: 6, size: 14 })));
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.col({ gap: '4px' }, k.text('API keys', 22, { fontWeight: 700 }), k.text('Use these keys to authenticate requests from your server.', 14, { color: t.muted })), sp(k),
        k.is('button', k.name('Button/Primary', pri(k, 'Create secret key', { lead: 'plus', isz: 14 })))),
      card(k,
        lab(k, 'Publishable key', shown(k, 'pk_demo_51NvQ2rKx8aYb3cDe9fGh', { ...mono, post: [copy()] })),
        lab(k, 'Secret key', shown(k, 'sk_live_••••••••••••••••••••4f2a', { ...mono, post: [k.is('maybe', k.name('Reveal', ib(k, 'eye', { box: 28, r: 6, size: 14 }))), copy()] }),
          k.text('Created 14 Oct 2026 · Last used 3 hours ago', 12, { color: t.muted })),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('button', k.name('Button/Secondary', sec(k, 'Roll key', { h: 32, size: 13 }))), k.is('button', k.name('Button/Danger', sec(k, 'Revoke', { h: 32, size: 13, fg: '#b91c1c' }))))),
      card(k,
        k.text('Webhooks', 16, { fontWeight: 600 }),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Endpoint'),
          k.row({ gap: '8px', alignSelf: 'stretch' }, shown(k, 'https://api.northwind.com/hooks/stripe', { ...mono, style: { flexGrow: 1, alignSelf: 'auto' } }),
            k.is('button', k.name('Button/Secondary', sec(k, 'Edit', { h: 40 }))))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Signing secret'),
          k.row({ gap: '8px', alignSelf: 'stretch' }, shown(k, 'whsec_••••••••••••••••••••', { ...mono, style: { flexGrow: 1, alignSelf: 'auto' } }),
            k.is('button', k.name('Button/Secondary', sec(k, 'Reveal', { h: 40 }))))),
        hr(k),
        k.text('Add endpoint', 14, { fontWeight: 600 }),
        k.row({ gap: '8px', alignSelf: 'stretch', alignItems: 'flex-end' },
          lab(k, 'Endpoint URL', k.is('field', k.name('Input', fld(k, { ph: 'https://example.com/webhooks', ...mono }))), '', true),
          k.is('button', k.name('Button/Primary', pri(k, 'Add endpoint', { h: 40 }))))));
  });
}

// 3. Invoice detail: label / value rows drawn as boxes; amount due $0.00,
// "Billed to you@company.com" in grey (the customer's saved address), paid
// date, card. Download and Email receipt buttons.
function invoice() {
  const T: Theme = { ...themes.light, bg: '#f6f8fa' };
  return frame('Invoice — boxed detail rows, $0.00 due', 760, 820, T, (k) => {
    const t = k.t;
    const r = (label: string, value: string, o: object = {}) => k.row({ gap: '16px', alignSelf: 'stretch' }, k.text(label, 14, { color: t.muted, width: '160px' }), shown(k, value, { style: { flexGrow: 1, alignSelf: 'auto' }, ...o }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '16px' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Invoice INV-2026-0142', 20, { fontWeight: 700 }), k.tag('Paid'), sp(k),
        k.is('button', k.name('Button', sec(k, 'Email receipt', { lead: 'mail', isz: 14 }))), k.is('button', k.name('Button', pri(k, 'Download PDF', { lead: I.download, isz: 14 })))),
      card(k,
        r('Invoice number', 'INV-2026-0142', { font: MONO, size: 13 }),
        r('Billed to', 'you@company.com', { color: t.muted }),
        r('Issued', '14 Oct 2026'),
        r('Paid on', '14 Oct 2026'),
        r('Payment method', 'Visa •••• 4242', { lead: 'lock' }),
        hr(k),
        r('Subtotal', '$240.00'),
        r('Credit applied', '−$240.00'),
        r('Tax', '$0.00', { color: t.muted }),
        r('Amount due', '$0.00', { size: 16 })),
      k.row({ gap: '6px' }, k.text('Questions about this invoice?', 13, { color: t.muted }), k.is('maybe', k.text('Contact billing', 13, { color: t.primary, fontWeight: 500 }))));
  });
}

// 4. Order placed: shipping address, delivery date and tracking number in
// boxes, tracking with Copy. A real "Note for the courier" textarea, Save
// note, Track package and Continue shopping.
function orderPlaced() {
  const T: Theme = { ...themes.warm };
  return frame('Order confirmed — address and tracking boxes, a courier note', 720, 860, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px', gap: '18px' },
      k.row({ gap: '10px' }, k.row({ width: '32px', height: '32px', borderRadius: '999px', backgroundColor: '#dcfce7', justifyContent: 'center' }, k.icon('check', 18, '#15803d')), k.text('Order #10482 confirmed', 22, { fontWeight: 700 })),
      para(k, 'Thanks, Jonas. We’ve emailed a receipt to jonas@halden.de.'),
      lab(k, 'Shipping to', shown(k, 'Jonas Halden, Torstraße 12, 10119 Berlin', { lead: I.pin })),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Estimated delivery', shown(k, 'Tue 14 Oct – Thu 16 Oct', { lead: 'calendar' }), '', true),
        lab(k, 'Tracking number', shown(k, '1Z999AA10123456784', { font: MONO, size: 13, post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, r: 6, size: 14 })))] }), '', true)),
      lab(k, 'Payment', shown(k, 'Mastercard ending 5100 · €184.20')),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Note for the courier'),
        k.is('field', k.name('Textarea', k.col({ height: '96px', padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' },
          k.text('e.g. Leave it with the neighbour at no. 14', 14, { color: t.faint })))),
        k.row({ alignSelf: 'stretch' }, k.text('Optional', 12, { color: t.muted }), sp(k), k.is('button', k.name('Button', sec(k, 'Save note', { h: 32, size: 13 }))))),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button/Primary', pri(k, 'Track package'))), k.is('button', k.name('Button/Secondary', sec(k, 'Continue shopping')))));
  });
}

// 5. German notification settings: "Noch keine Benachrichtigungen" sits in a
// field-sized box under a label; "Zuletzt synchronisiert vor 3 Stunden" in
// another. A real email field and Speichern.
function benachrichtigungen() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Benachrichtigungen — empty-state and time boxes, German', 820, 700, T, (k) => {
    const t = k.t;
    return page(k,
      k.text('Benachrichtigungen', 22, { fontWeight: 700 }),
      lab(k, 'Letzte Benachrichtigungen', shown(k, 'Noch keine Benachrichtigungen', { color: t.muted, lead: 'bell' })),
      lab(k, 'Zuletzt synchronisiert', shown(k, 'vor 3 Stunden', { lead: I.refresh })),
      lab(k, 'Stumm geschaltet bis', k.is('maybe', shown(k, 'Nie'))),
      hr(k),
      lab(k, 'E-Mail-Adresse für Benachrichtigungen', k.is('email', k.name('Eingabefeld', fld(k, { ph: 'name@beispiel.de', lead: 'mail' }))), k.text('Wir schicken höchstens eine Zusammenfassung pro Tag.', 12, { color: t.muted })),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.checkbox('Tägliche Zusammenfassung', true), sp(k)),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Abbrechen'))), k.is('button', k.name('Button', pri(k, 'Speichern')))));
  });
}

// 6. Spanish orders page: a real search, then "Aún no hay pedidos" in a
// bordered box under "Pedidos recientes", "Última actualización: hace 3
// horas" boxed, and "Explorar la tienda".
function pedidos() {
  const T: Theme = { ...themes.light, primary: '#e11d48' };
  return frame('Mis pedidos — "Aún no hay pedidos" boxes, Spanish', 820, 620, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Mis pedidos', 22, { fontWeight: 700 }), sp(k),
        k.is('search', k.name('Buscador', fld(k, { w: '280px', ph: 'Buscar por número de pedido', lead: 'search' })))),
      lab(k, 'Pedidos recientes', shown(k, 'Aún no hay pedidos', { color: t.muted, h: 48 })),
      lab(k, 'Devoluciones', shown(k, 'No tienes devoluciones', { color: t.muted })),
      lab(k, 'Última actualización', shown(k, 'hace 3 horas')),
      lab(k, 'Dirección predeterminada', k.is('maybe', greyShown(k, 'Sin configurar')), '', false),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Botón', pri(k, 'Explorar la tienda'))), k.is('maybe', k.text('Añadir dirección', 14, { color: t.primary, fontWeight: 500 }))));
  });
}

// 7. Chinese dashboard filter: a real 订单编号 field with 查询 and 重置; the
// panels below show 暂无数据 in boxes; "更新于 2026-10-14 09:30".
function shuju() {
  const T: Theme = { ...themes.light, primary: '#1677ff', font: 'PingFang SC, Microsoft YaHei, Arial, sans-serif' };
  return frame('数据概览 — 暂无数据 boxes beside a real filter, Chinese', 960, 640, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('数据概览', 22, { fontWeight: 700 }), sp(k), k.text('更新于 2026-10-14 09:30', 12, { color: t.muted })),
      k.row({ gap: '12px', alignSelf: 'stretch', alignItems: 'flex-end' },
        lab(k, '订单编号', k.is('field', k.name('输入框', fld(k, { ph: '请输入订单编号', r: 4 }))), '', true),
        lab(k, '下单时间', k.is('maybe', k.name('日期选择', fld(k, { ph: '开始日期 → 结束日期', r: 4, trail: 'calendar' }))), '', true),
        k.is('button', k.name('按钮', bx(k, '查询', { h: 40, px: 18, r: 4, bg: t.primary, fg: '#ffffff' }))),
        k.is('button', k.name('按钮', bx(k, '重置', { h: 40, px: 18, r: 4, border: `1px solid ${t.line}` })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, '待付款', shown(k, '暂无数据', { color: t.faint, r: 4 }), '', true),
        lab(k, '待发货', shown(k, '暂无数据', { color: t.faint, r: 4 }), '', true),
        lab(k, '退款中', shown(k, '0', { r: 4 }), '', true)),
      lab(k, '最近同步', shown(k, '3 小时前', { r: 4 })),
      lab(k, '备注', shown(k, '无', { r: 4, color: t.muted })));
  });
}

// 8. French workspace settings: a real workspace name field (dark value,
// white box) with Enregistrer at the bottom; sync boxes read "Mis à jour il
// y a 3 heures", "Jamais" and "—"; Synchroniser maintenant.
function synchro() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Espace de travail — "Mis à jour il y a 3 heures", French', 820, 720, T, (k) => {
    const t = k.t;
    return page(k,
      k.text('Paramètres de l’espace', 22, { fontWeight: 700 }),
      lab(k, 'Nom de l’espace de travail', k.is('field', k.name('Champ', fld(k, { value: 'Atelier Nord' })))),
      lab(k, 'Adresse de l’espace', k.is('field', k.name('Champ', fld(k, { value: 'atelier-nord', pre: [k.text('app.nord.fr/', 14, { color: t.muted })] })))),
      hr(k),
      k.row({ alignSelf: 'stretch' }, k.text('Synchronisation', 16, { fontWeight: 600 }), sp(k), k.is('button', k.name('Bouton', sec(k, 'Synchroniser maintenant', { lead: I.refresh, isz: 14 })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Dernière synchronisation', shown(k, 'Mis à jour il y a 3 heures'), '', true),
        lab(k, 'Dernière exportation', shown(k, 'Jamais'), '', true),
        lab(k, 'Erreurs', shown(k, '—'), '', true)),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Bouton', sec(k, 'Annuler'))), k.is('button', k.name('Bouton', pri(k, 'Enregistrer')))));
  });
}

// 9. Wallet: balance boxes read $0.00 and 0 credits in soft boxes; a real
// "Amount" field with a $ prefix and 0.00 placeholder and Withdraw.
function wallet() {
  const T: Theme = { ...themes.light, primary: '#059669' };
  return frame('Wallet — $0.00 balance boxes beside a real amount field', 720, 720, T, (k) => {
    const t = k.t;
    const soft = { bg: '#f3f4f6', border: 'none' };
    return page(k,
      k.text('Wallet', 22, { fontWeight: 700 }),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Available balance', shown(k, '$0.00', { ...soft, size: 16 }), '', true),
        lab(k, 'Pending payouts', shown(k, '$0.00', { ...soft, color: t.muted }), '', true),
        lab(k, 'Credits', shown(k, '0', soft), '', true)),
      lab(k, 'Payout account', shown(k, 'Chase •••• 6789', { ...soft, lead: 'lock' }), k.text('Next payout: Never — balance too low', 12, { color: t.muted })),
      hr(k),
      k.text('Add funds', 16, { fontWeight: 600 }),
      k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-end' },
        lab(k, 'Amount', k.is('field', k.name('Input', fld(k, { ph: '0.00', pre: [k.text('$', 14, { color: t.muted })] }))), '', true),
        k.is('button', k.name('Button', pri(k, 'Add funds', { h: 40 })))),
      k.row({ gap: '8px' }, ...['$10', '$25', '$50', '$100'].map((v) => k.is('maybe', k.name('Preset', k.chip(v))))));
  });
}

// 10. CRM record: a contact with phone and email in soft boxes with Call and
// Email buttons after them; "Last contacted 3 days ago"; a real "Log a
// note" box and Save note.
function crmRecord() {
  const T: Theme = { ...themes.light, bg: '#f8fafc', primary: '#ea580c' };
  return frame('CRM contact — phone and email boxes with Call / Email after', 980, 700, T, (k) => {
    const t = k.t;
    const soft = { bg: '#f1f5f9', border: 'none', style: { flexGrow: 1, alignSelf: 'auto' } };
    const line = (label: string, box: string, ...after: string[]) => k.col({ gap: '6px', alignSelf: 'stretch' }, k.text(label, 12, { color: t.muted, fontWeight: 500 }), k.row({ gap: '8px', alignSelf: 'stretch' }, box, ...after));
    return k.row({ flexGrow: 1, alignSelf: 'stretch', padding: '28px', gap: '24px', alignItems: 'flex-start' },
      k.col({ width: '380px', padding: '20px', gap: '14px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.row({ width: '44px', height: '44px', borderRadius: '999px', backgroundColor: '#fed7aa', justifyContent: 'center' }, k.text('RO', 16, { color: '#9a3412', fontWeight: 600 })),
          k.col({}, k.text('Rafael Ortiz', 17, { fontWeight: 600 }), k.text('Head of Ops · Lantern Freight', 13, { color: t.muted })), sp(k), k.is('maybe', ib(k, 'more', { box: 28 }))),
        line('Phone', greyShown(k, '+1 555 0100', { ...soft, lead: I.phone }), k.is('button', k.name('Call', bx(k, 'Call', { h: 40, px: 12, border: `1px solid ${t.line}`, lead: I.phone, isz: 14 })))),
        line('Email', greyShown(k, 'rafael@lanternfreight.com', { ...soft, lead: 'mail' }), k.is('button', k.name('Email', bx(k, 'Email', { h: 40, px: 12, border: `1px solid ${t.line}`, lead: 'mail', isz: 14 })))),
        line('Owner', greyShown(k, 'You', soft)),
        line('Last contacted', greyShown(k, '3 days ago', soft)),
        line('Next meeting', greyShown(k, 'Not scheduled', soft))),
      k.col({ flexGrow: 1, padding: '20px', gap: '12px', borderRadius: '12px', backgroundColor: '#ffffff', border: `1px solid ${t.line}` },
        k.text('Activity', 16, { fontWeight: 600 }),
        k.is('field', k.name('Note input', k.col({ height: '88px', padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, k.text('Log a note about this call…', 14, { color: t.faint })))),
        k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Save note', { h: 32, size: 13 })))),
        hr(k),
        ...['Called — left voicemail · 3 days ago', 'Email sent: “Q4 rates” · 1 week ago', 'Meeting: intro call · 14 Oct 2026'].map((w) => k.row({ gap: '8px', alignSelf: 'stretch' }, k.dot('#fb923c'), k.text(w, 13, { color: t.muted })))));
  });
}

// 11. Subscription: current plan, renewal date and seats in boxes, an
// applied coupon box with Remove, and a real coupon field with Apply.
function plan() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Plan & billing — applied coupon box, a real coupon field', 820, 760, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Plan & billing', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', pri(k, 'Change plan')))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Current plan', shown(k, 'Pro · $24 / month'), '', true),
        lab(k, 'Renews on', shown(k, '14 Nov 2026', { lead: 'calendar' }), '', true)),
      lab(k, 'Seats', shown(k, '12 / 50 seats used', { post: [k.box({ width: '120px', height: '6px', borderRadius: '3px', backgroundImage: 'linear-gradient(90deg,#111827 0 24%,#e5e7eb 24% 100%)', flexShrink: 0 })] })),
      lab(k, 'Applied coupon', shown(k, 'LAUNCH50 — 50% off for 3 months', { lead: 'check', ic: '#16a34a', post: [k.is('maybe', k.name('Remove', k.text('Remove', 13, { color: '#b91c1c', fontWeight: 500 })))] })),
      k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-end' },
        lab(k, 'Add another code', k.is('field', k.name('Input', fld(k, { ph: 'Enter a coupon code' }))), '', true),
        k.is('button', k.name('Button', sec(k, 'Apply', { h: 40 })))),
      hr(k),
      k.row({ alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Cancel subscription', 14, { fontWeight: 600 }), k.text('You keep Pro until 14 Nov 2026.', 13, { color: t.muted })),
        k.is('button', k.name('Button', sec(k, 'Cancel subscription', { fg: '#b91c1c' })))));
  });
}

// 12. Slack connected: workspace and channel boxes, "Connected by Maya ·
// 14 Oct 2026", an incoming-webhook URL shown in grey mono with Copy (it
// looks like the docs' example URL but it's the real one), Disconnect, and
// a real "Test message" textarea with Send test.
function slackConnected() {
  const T: Theme = { ...themes.light, primary: '#4a154b' };
  return frame('Slack integration — connected boxes, webhook URL, test message', 820, 780, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.row({ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#4a154b', justifyContent: 'center' }, k.text('#', 20, { color: '#ffffff', fontWeight: 700 })),
        k.col({}, k.text('Slack', 20, { fontWeight: 700 }), k.text('Connected by Maya · 14 Oct 2026', 13, { color: t.muted })), sp(k), k.tag('Connected'),
        k.is('button', k.name('Button', sec(k, 'Disconnect', { fg: '#b91c1c' })))),
      k.row({ gap: '16px', alignSelf: 'stretch' },
        lab(k, 'Workspace', shown(k, 'northwind.slack.com', { lead: 'globe' }), '', true),
        lab(k, 'Channel', k.is('maybe', k.name('Select', shown(k, '#alerts', { trail: 'chevronDown' }))), '', true)),
      lab(k, 'Incoming webhook URL', greyShown(k, 'https://hooks.slack.com/services/T000/B000/XXXX', { font: MONO, size: 12, post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, r: 6, size: 14 })))] })),
      lab(k, 'Last delivery', shown(k, 'Delivered 3 hours ago', { lead: 'check', ic: '#16a34a' })),
      hr(k),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Test message'),
        k.is('field', k.name('Textarea', k.col({ height: '84px', padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, k.text('Write something to post in #alerts…', 14, { color: t.faint }))))),
      k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Send test', { lead: 'send', isz: 14 })))));
  });
}
