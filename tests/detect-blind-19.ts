// Blind set 19: the new button verbs and arrows. "Email", "Message", "Call"
// and "Regenerate" as headings, column headers, tabs and value labels next
// to real buttons with the same words; "Disconnected 2 h ago" status pills
// beside a real Disconnect; "→" as a breadcrumb separator, in "Sep → Oct",
// in a route, between steps, after "Learn more", after a read-only value
// and as a real send button; 查询 and 筛选 as headings and as buttons; icon
// buttons near fields, and rows with a trailing arrow that are really
// selects. Written without reading the detector. Only real buttons, fields,
// eyes and honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  contactCard(), contactsTable(), inboxTabs(), integrations(), aiWriter(), reportArrows(), flights(), settingsLinks(), chineseQuery(), iconsNearFields(), messaging(), tracking(),
];

const page = (k: K, ...kids: string[]) => k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' }, ...kids);
const card = (k: K, ...kids: string[]) => k.col({ padding: '18px', gap: '12px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff' }, ...kids);
const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };
const line = (k: K, ...kids: string[]) => k.row({ gap: '8px', alignSelf: 'stretch' }, ...kids);

// 1. Contact (no Edit button): Email, Phone and Slack values in boxes, each with a real
// Email, Call or Message button after it; an "Email: …" line of text; an
// "Email" section heading over a toggle; a "Message history" heading.
function contactCard() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Contact — value boxes with Email / Call / Message buttons, Email as heading and label', 860, 760, T, (k) => {
    const t = k.t;
    const act = (w: string, ic: string) => k.is('button', k.name('Button', sec(k, w, { h: 40, lead: ic, isz: 14 })));
    return page(k,
      k.row({ gap: '14px', alignSelf: 'stretch' }, k.avatar('JP', 56), k.col({ gap: '2px' }, k.text('Jo Park', 22, { fontWeight: 700 }), k.text('Ops manager · Northwind', 14, { color: t.muted })), sp(k),
        k.is('button', k.name('Button', sec(k, 'Share', { lead: I.link, isz: 14 }))), k.is('maybe', k.name('More', ib(k, 'more', { box: 40, border: `1px solid ${t.line}` })))),
      lab(k, 'Email', line(k, fld(k, { value: 'jo.park@northwind.com', ...grow }), act('Email', 'mail'))),
      lab(k, 'Phone', line(k, fld(k, { value: '+1 415 555 0142', ...grow }), act('Call', I.phone))),
      lab(k, 'Slack', line(k, fld(k, { value: '@jo.park', ...grow }), act('Message', 'send'))),
      k.row({ gap: '6px' }, k.text('Email:', 13, { color: t.muted }), k.text('jo@northwind.com', 13), k.text('  ·  Call:', 13, { color: t.muted }), k.text('+1 415 555 0199', 13)),
      card(k, k.text('Email', 15, { fontWeight: 600 }),
        k.row({ alignSelf: 'stretch', gap: '12px' }, k.col({ flexGrow: 1 }, k.text('Marketing email', 14), k.text('Product news, once a month', 13, { color: t.muted })), k.is('maybe', k.name('Toggle', k.toggle(true))))),
      k.text('Message history', 15, { fontWeight: 600 }),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.icon('mail', 16, t.muted), k.text('Email sent · Your Q4 rates', 14), sp(k), k.text('2 days ago', 13, { color: t.muted })),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.icon(I.phone, 16, t.muted), k.text('Call · 12 min', 14), sp(k), k.text('Dec 1', 13, { color: t.muted })));
  });
}

// 2. Contacts table: column headers Name, Email, Phone, Message, Call in a
// grey header row (one with a sort arrow), a small Call button and a
// message icon in each row, a real search and New contact.
function contactsTable() {
  const T: Theme = { ...themes.light, primary: '#059669' };
  return frame('Contacts — Email / Message / Call as column headers, Call buttons in rows', 1100, 520, T, (k) => {
    const t = k.t;
    const w = ['220px', '260px', '180px', '110px', '110px'];
    const cell = (i: number, kid: string) => k.row({ width: w[i], flexShrink: 0, gap: '6px' }, kid);
    const head = k.row({ height: '40px', paddingInline: '16px', alignSelf: 'stretch', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}` },
      ...['Name', 'Email', 'Phone', 'Message', 'Call'].map((h, i) => cell(i, k.row({ gap: '4px' }, k.text(h, 12, { color: t.muted, fontWeight: 600 }), i === 1 ? k.icon('chevronDown', 12, t.muted) : ''))));
    const rowOf = (r: string[], i: number) => k.row({ height: '52px', paddingInline: '16px', alignSelf: 'stretch', borderTop: i ? `1px solid ${t.line}` : 'none' },
      cell(0, k.text(r[0], 14, { fontWeight: 500 })), cell(1, k.text(r[1], 14, { color: t.muted })), cell(2, k.text(r[2], 14, { color: t.muted, fontFamily: MONO })),
      cell(3, k.is('maybe', ib(k, 'send', { box: 30, border: `1px solid ${t.line}`, size: 14 }))),
      cell(4, k.is('button', k.name('Button', bx(k, 'Call', { h: 30, px: 10, size: 13, border: `1px solid ${t.line}`, lead: I.phone, isz: 12 })))));
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Contacts', 22, { fontWeight: 700 }), sp(k),
        k.is('search', k.name('Search', fld(k, { w: '260px', h: 36, ph: 'Search contacts', lead: 'search' }))), k.is('button', k.name('Button', pri(k, 'New contact', { h: 36, lead: 'plus', isz: 14 })))),
      k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}`, overflow: 'hidden' }, head,
        ...[['Jo Park', 'jo@northwind.com', '+1 415 555 0142'], ['Ana Lucía', 'ana@atelier.fr', '+33 6 12 34 56 78'], ['Rafael Ortiz', 'rafael@lantern.io', '+1 512 555 0110']].map(rowOf)));
  });
}

// 3. Inbox: tabs Overview, Email, Message, Call log; an Email / SMS
// segmented control; a channel card titled "Email" with a "Message" tag;
// a Compose button.
function inboxTabs() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Inbox — Email / Message / Call log as tabs, Email as a card title', 960, 600, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch' }, k.text('Ana Lucía', 22, { fontWeight: 700 }), sp(k), k.is('button', k.name('Button', pri(k, 'Compose', { lead: I.edit, isz: 14 })))),
      k.tabs(['Overview', 'Email', 'Message', 'Call log'], 1),
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Send as', 13, { color: t.muted }), k.segmented(['Email', 'SMS', 'Message'], 0)),
      card(k,
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.icon('mail', 16, t.muted), k.text('Email', 15, { fontWeight: 600 }), k.tag('Message', '#6d28d9', '#ede9fe'), sp(k), k.text('3 threads', 13, { color: t.muted })),
        ...['Re: Lyon showroom opening', 'Samples for spring', 'Invoice 2041'].map((s, i) => k.row({ gap: '10px', alignSelf: 'stretch', height: '36px', borderTop: `1px solid ${t.line}` }, k.text(s, 14, { fontWeight: i ? 400 : 600 }), sp(k), k.text(['10:42', 'Yesterday', 'Dec 1'][i], 13, { color: t.muted })))),
      card(k, k.row({ gap: '8px' }, k.icon(I.phone, 16, t.muted), k.text('Call', 15, { fontWeight: 600 })), k.text('No calls yet', 14, { color: t.muted })));
  });
}

// 4. Integrations: Slack connected with a real Disconnect; Google Drive
// with a "Disconnected 2 h ago" pill (bordered, dot) and a real Reconnect;
// a "Disconnecting…" pill; a log line "Disconnected by Maya".
function integrations() {
  const T: Theme = { ...themes.light, primary: '#0f172a' };
  return frame('Integrations — Disconnected 2 h ago pills beside a real Disconnect', 900, 640, T, (k) => {
    const t = k.t;
    const pill = (w: string, dot: string) => k.row({ gap: '6px', height: '30px', paddingInline: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, flexShrink: 0 }, k.dot(dot), k.text(w, 13));
    const app = (logo: string, name: string, sub: string, status: string, action: string) => k.row({ gap: '14px', alignSelf: 'stretch', padding: '16px', borderRadius: '12px', border: `1px solid ${t.line}` },
      k.row({ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: logo, justifyContent: 'center', flexShrink: 0 }, k.text(name[0], 16, { color: '#ffffff', fontWeight: 700 })),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(name, 15, { fontWeight: 600 }), k.text(sub, 13, { color: t.muted })), status, action);
    return page(k,
      k.text('Integrations', 22, { fontWeight: 700 }),
      app('#4a154b', 'Slack', 'Post alerts to #ops', pill('Connected', '#22c55e'), k.is('button', k.name('Button', sec(k, 'Disconnect', { h: 36, fg: '#b91c1c' })))),
      app('#1a73e8', 'Google Drive', 'Attach files from Drive', pill('Disconnected 2 h ago', '#ef4444'), k.is('button', k.name('Button', pri(k, 'Reconnect', { h: 36 })))),
      app('#24292f', 'GitHub', 'Link commits to tasks', pill('Disconnecting…', '#f59e0b'), ''),
      app('#ff7a59', 'HubSpot', 'Sync contacts', k.text('Disconnect requested', 13, { color: t.muted }), k.is('button', k.name('Button', sec(k, 'Cancel request', { h: 36 })))),
      hr(k),
      k.text('Activity', 14, { fontWeight: 600 }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.icon(I.history, 14, t.muted), k.text('Disconnected Google Drive · by Maya · 2 h ago', 13, { color: t.muted })));
  });
}

// 5. AI writer: a draft in a read-only card, a real Regenerate button, a
// "Regenerated 2 min ago" note, a "Regenerations left: 2" box, a version
// list whose rows read "Regenerate · v3", and a prompt field with →.
function aiWriter() {
  const T: Theme = { ...themes.light, primary: '#db2777' };
  return frame('AI writer — Regenerate button vs Regenerated / Regenerations left / version rows, → send', 900, 760, T, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      page(k,
        k.text('Product description', 22, { fontWeight: 700 }),
        k.col({ padding: '16px', gap: '8px', alignSelf: 'stretch', borderRadius: '12px', backgroundColor: '#fdf2f8' },
          k.text('Draft', 12, { color: t.muted, fontWeight: 600 }),
          para(k, 'A linen shirt cut loose through the body, washed soft so it feels worn-in from day one. Breathable, easy, made to be lived in.', 15, { color: t.text })),
        k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Regenerate', { lead: I.refresh, isz: 14 }))), k.is('button', k.name('Button', pri(k, 'Use this'))), sp(k), k.text('Regenerated 2 min ago', 13, { color: t.muted })),
        k.name('Quota', fld(k, { value: 'Regenerations left: 2 of 5', w: '260px', bg: '#f9fafb', size: 13 })),
        sp(k),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Prompt', fld(k, { h: 44, ph: 'Tell the AI what to change…', ...grow }))),
          k.is('button', k.name('Send', bx(k, '→', { h: 44, px: 16, bg: t.primary, fg: '#ffffff', size: 18 }))))),
      k.col({ width: '240px', padding: '24px 16px', gap: '6px', borderLeft: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        k.text('Versions', 13, { fontWeight: 600, color: t.muted }),
        ...['Regenerate · v3', 'Regenerate · v2', 'Original · v1'].map((v, i) => k.is('maybe', k.name('Version', k.row({ height: '34px', paddingInline: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: i === 0 ? '#ffffff' : 'transparent', border: i === 0 ? `1px solid ${t.line}` : 'none' }, k.text(v, 13), sp(k), k.text(['now', '2 min', '5 min'][i], 12, { color: t.faint })))))));
  });
}

// 6. Revenue report: a breadcrumb with → separators, a "Sep → Oct"
// compare box with a calendar, stat boxes "$48k → $52k", a status flow
// "Draft → Review → Published", and Export.
function reportArrows() {
  const T: Theme = { ...themes.light, primary: '#0369a1' };
  return frame('Report — breadcrumb →, Sep → Oct box, $48k → $52k stats, Draft → Review flow', 1000, 560, T, (k) => {
    const t = k.t;
    const stat = (label: string, value: string) => k.col({ gap: '6px', flexGrow: 1, flexBasis: '0px' }, k.text(label, 13, { color: t.muted }), fld(k, { value, size: 18, h: 48, bg: '#f8fafc' }));
    return page(k,
      k.row({ gap: '6px' }, k.is('maybe', k.text('Home', 13, { color: t.muted })), k.text('→', 13, { color: t.faint }), k.is('maybe', k.text('Reports', 13, { color: t.muted })), k.text('→', 13, { color: t.faint }), k.text('Revenue', 13)),
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Revenue', 24, { fontWeight: 700 }), sp(k),
        k.is('maybe', k.name('Compare', fld(k, { value: 'Sep → Oct', lead: 'calendar', w: '180px', h: 36, trail: 'chevronDown' }))),
        k.is('button', k.name('Button', pri(k, 'Export', { h: 36, lead: I.download, isz: 14 })))),
      k.row({ gap: '16px', alignSelf: 'stretch' }, stat('Revenue', '$48k → $52k'), stat('Orders', '1,204 → 1,310'), stat('Refund rate', '2.1% → 1.8%')),
      k.row({ gap: '10px' }, k.text('Status', 13, { color: t.muted }), k.tag('Draft', '#475569', '#f1f5f9'), k.text('→', 14, { color: t.faint }), k.tag('Review', '#92400e', '#fef3c7'), k.text('→', 14, { color: t.faint }), k.tag('Published', '#166534', '#dcfce7')),
      k.box({ alignSelf: 'stretch', flexGrow: 1, borderRadius: '10px', backgroundImage: 'linear-gradient(180deg,#e0f2fe,#ffffff)', border: `1px solid ${t.line}` }));
  });
}

// 7. Flights: From and To fields with a swap icon button, a date picker,
// Search flights →, and result cards reading "SFO → JFK" with Select →.
function flights() {
  const T: Theme = { ...themes.light, primary: '#1d4ed8', bg: '#f8fafc' };
  return frame('Flights — real From / To and Search →, result cards with SFO → JFK and Select →', 1000, 640, T, (k) => {
    const t = k.t;
    const result = (route: string, sub: string, price: string) => card(k, k.row({ gap: '16px', alignSelf: 'stretch' },
      k.col({ gap: '4px', flexGrow: 1 }, k.text(route, 18, { fontWeight: 700 }), k.text(sub, 13, { color: t.muted })), k.text(price, 18, { fontWeight: 700 }),
      k.is('button', k.name('Button', pri(k, 'Select →', { h: 36 })))));
    return page(k,
      k.row({ gap: '8px', alignSelf: 'stretch', padding: '16px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(0,0,0,.08)' },
        lab(k, 'From', k.is('field', k.name('Input', fld(k, { ph: 'City or airport', lead: I.pin }))), '', true),
        k.is('maybe', k.name('Swap', ib(k, I.swap, { box: 36, border: `1px solid ${t.line}`, r: 999, style: { marginTop: '22px' } }))),
        lab(k, 'To', k.is('field', k.name('Input', fld(k, { ph: 'City or airport', lead: I.pin }))), '', true),
        lab(k, 'Depart', k.is('maybe', k.name('Date picker', fld(k, { value: 'Fri, Dec 18', lead: 'calendar', w: '170px' })))),
        k.is('button', k.name('Button', pri(k, 'Search flights →', { style: { marginTop: '22px' } })))),
      k.text('Recent searches', 14, { fontWeight: 600 }),
      result('SFO → JFK', 'Nonstop · 5h 20m · Fri, Dec 18', '$248'),
      result('JFK → LHR', '1 stop · 9h 05m · Sat, Dec 19', '$612'));
  });
}

// 8. Settings overview: rows with › that open pages, "Learn more →", a
// "Pro plan →" box, a price box "$20 → $24 from Jan 1", an API URL box
// followed by a lone "→", and a real newsletter field with a → button.
function settingsLinks() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Settings — › rows, Learn more →, value boxes with → after, a real field with →', 760, 820, T, (k) => {
    const t = k.t;
    const nav = (w: string, v: string) => k.is('maybe', k.name('Row', k.row({ height: '52px', paddingInline: '16px', gap: '10px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` }, k.text(w, 15), sp(k), k.text(v, 14, { color: t.muted }), k.icon('chevronRight', 16, t.faint))));
    return page(k,
      k.text('Settings', 24, { fontWeight: 700 }),
      k.col({ alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}`, overflow: 'hidden' }, nav('Language', 'English'), nav('Country', 'United States'), nav('Time zone', 'Pacific Time')),
      k.row({ gap: '6px' }, para(k, 'Your plan renews on Jan 1.'), k.is('maybe', k.text('Learn more →', 14, { color: t.primary, fontWeight: 600 }))),
      lab(k, 'Plan', fld(k, { value: 'Pro plan', post: [k.text('→', 16, { color: t.muted })] })),
      lab(k, 'Price', fld(k, { value: '$20 → $24 / month from Jan 1', bg: '#f9fafb' })),
      lab(k, 'API base URL', k.row({ gap: '8px', alignSelf: 'stretch' }, fld(k, { value: 'https://api.northwind.io/v2', font: MONO, size: 13, bg: '#f9fafb', ...grow }), k.text('→', 18, { color: t.muted }))),
      hr(k),
      lab(k, 'Product updates', k.row({ alignSelf: 'stretch' },
        k.is('email', k.name('Input', fld(k, { ph: 'you@company.com', style: { flexGrow: 1, alignSelf: 'auto', borderRadius: '8px 0 0 8px' } }))),
        k.is('button', k.name('Subscribe', bx(k, '→', { h: 40, px: 14, r: 0, bg: t.primary, fg: '#ffffff', size: 16, style: { borderRadius: '0 8px 8px 0' } })))),
        k.text('Once a month. No spam.', 12, { color: t.muted })));
  });
}

// 9. Chinese admin: a "查询条件" heading over real order and customer
// fields with 查询 and 重置 buttons; a "筛选" side panel heading with a
// filter icon; a real 筛选 button in the toolbar; "查询结果 (128)"; a
// "最近查询 3 小时前" line; a 查询记录 list.
function chineseQuery() {
  const T: Theme = { ...themes.light, primary: '#1677ff', font: '"PingFang SC", "Microsoft YaHei", sans-serif' };
  return frame('订单 — 查询 / 筛选 as headings and as buttons', 1100, 640, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { r: 4, h: 32, size: 13, ...o });
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '220px', padding: '20px 16px', gap: '12px', borderRight: `1px solid ${t.line}`, backgroundColor: '#fafafa' },
        k.row({ gap: '6px' }, k.icon('filter', 14, t.muted), k.text('筛选', 15, { fontWeight: 600 })),
        k.text('状态', 13, { color: t.muted }), k.checkbox('待付款', true), k.checkbox('已发货'), k.checkbox('已完成'),
        hr(k),
        k.text('查询记录', 13, { color: t.muted }),
        ...['订单号 20481', '客户 王芳', '订单号 20476'].map((w) => k.is('maybe', k.row({ gap: '6px', height: '28px' }, k.icon(I.history, 13, t.faint), k.text(w, 13))))),
      k.col({ flexGrow: 1, padding: '20px 24px', gap: '16px' },
        k.text('查询条件', 15, { fontWeight: 600 }),
        k.row({ gap: '16px', alignSelf: 'stretch' },
          k.row({ gap: '8px' }, k.text('订单号', 13), k.is('field', k.name('输入框', F({ w: '200px', ph: '请输入订单号' })))),
          k.row({ gap: '8px' }, k.text('客户', 13), k.is('field', k.name('输入框', F({ w: '200px', ph: '请输入客户名称' })))),
          k.row({ gap: '8px' }, k.text('状态', 13), k.is('maybe', k.name('选择器', F({ w: '140px', ph: '全部', trail: 'chevronDown' }))))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('按钮', bx(k, '重置', { h: 32, px: 15, r: 4, size: 13, border: `1px solid ${t.line}` }))), k.is('button', k.name('按钮', bx(k, '查询', { h: 32, px: 15, r: 4, size: 13, bg: t.primary, fg: '#ffffff' })))),
        hr(k),
        k.row({ alignSelf: 'stretch', gap: '8px' }, k.text('查询结果 (128)', 15, { fontWeight: 600 }), k.text('最近查询 3 小时前', 12, { color: t.faint }), sp(k),
          k.is('button', k.name('按钮', bx(k, '筛选', { h: 32, px: 12, r: 4, size: 13, border: `1px solid ${t.line}`, lead: 'filter', isz: 13 }))),
          k.is('button', k.name('按钮', bx(k, '导出', { h: 32, px: 12, r: 4, size: 13, border: `1px solid ${t.line}`, lead: I.download, isz: 13 })))),
        k.col({ alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '4px' },
          ...[['订单号', '客户', '金额', '状态'], ['20481', '王芳', '¥1,280.00', '待付款'], ['20476', '李雷', '¥96.00', '已发货']].map((r, i) => k.row({ height: '40px', paddingInline: '12px', alignSelf: 'stretch', backgroundColor: i ? '#ffffff' : '#fafafa', borderTop: i ? `1px solid ${t.line}` : 'none' },
            ...r.map((c) => k.text(c, 13, { width: '180px', color: i ? t.text : t.muted, fontWeight: i ? 400 : 600 })))))));
  });
}

// 10. Members: a search with a filter icon button inside it, an invite
// field with a + icon button beside it, a share link with a copy icon, and
// rows "Role  Member ›" and "Workspace  Northwind →" that open pickers.
function iconsNearFields() {
  const T: Theme = { ...themes.light, primary: '#4338ca' };
  return frame('Members — icon buttons in and beside fields, picker rows with › and →', 820, 640, T, (k) => {
    const t = k.t;
    const pick = (label: string, value: string, arrow: string) => k.is('maybe', k.name('Picker', k.row({ height: '44px', paddingInline: '14px', gap: '10px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}` }, k.text(label, 14, { color: t.muted }), sp(k), k.text(value, 14), arrow === '→' ? k.text('→', 15, { color: t.muted }) : k.icon('chevronRight', 16, t.muted))));
    return page(k,
      k.text('Members', 22, { fontWeight: 700 }),
      k.is('search', k.name('Search', fld(k, { ph: 'Search members', lead: 'search', post: [k.is('maybe', k.name('Filter', ib(k, 'filter', { box: 28, size: 14 })))] }))),
      lab(k, 'Invite', k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('email', k.name('Input', fld(k, { ph: 'name@company.com', ...grow }))), k.is('button', k.name('Add', ib(k, 'plus', { box: 40, border: `1px solid ${t.line}`, color: t.text }))))),
      pick('Role', 'Member', '›'),
      pick('Workspace', 'Northwind', '→'),
      lab(k, 'Invite link', fld(k, { value: 'northwind.app/join/7F3K-Q9ZP', bg: '#f9fafb', font: MONO, size: 13, post: [k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 28, size: 14 })))] })),
      k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Send invites')))));
  });
}

// 11. Messaging: a "Messages" sidebar heading, a channel header with a
// Call icon, a profile popover with Message and Call buttons and an
// "Email" label above an address, and the composer "Message #general".
function messaging() {
  const T: Theme = { ...themes.dark, bg: '#1a1d21', field: '#222529', line: '#35373b', primary: '#1164a3' };
  return frame('Chat — Messages heading, popover with Message / Call and an Email label, composer, dark', 1000, 640, T, (k) => {
    const t = k.t;
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '220px', padding: '16px 10px', gap: '4px', backgroundColor: '#19171d', borderRight: `1px solid ${t.line}` },
        k.text('Messages', 15, { fontWeight: 700, paddingInline: '8px', paddingBlock: '6px' }),
        ...['# general', '# ops', '# random', 'Jo Park', 'Ana Lucía'].map((c, i) => k.is('maybe', k.row({ height: '28px', paddingInline: '8px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: i === 0 ? t.primary : 'transparent' }, k.text(c, 14, { color: i === 0 ? '#ffffff' : t.muted }))))),
      k.col({ flexGrow: 1, alignSelf: 'stretch', position: 'relative' },
        k.row({ height: '52px', paddingInline: '18px', gap: '10px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('# general', 16, { fontWeight: 700 }), sp(k), k.is('maybe', k.name('Call', ib(k, I.phone, { box: 30, color: t.muted })))),
        k.col({ flexGrow: 1, padding: '18px', gap: '14px', alignSelf: 'stretch' },
          k.row({ gap: '10px', alignItems: 'flex-start' }, k.avatar('JP', 32), k.col({ gap: '2px' }, k.row({ gap: '8px' }, k.text('Jo Park', 14, { fontWeight: 700 }), k.text('10:42', 12, { color: t.faint })), k.text('Trucks for Thursday are booked.', 14)))),
        k.col({ position: 'absolute', left: '60px', top: '110px', width: '280px', padding: '16px', gap: '10px', borderRadius: '10px', backgroundColor: '#222529', border: `1px solid ${t.line}`, boxShadow: '0 8px 24px rgba(0,0,0,.5)' },
          k.row({ gap: '10px' }, k.avatar('JP', 40), k.col({}, k.text('Jo Park', 15, { fontWeight: 700 }), k.text('Ops manager', 13, { color: t.muted }))),
          k.col({ gap: '2px' }, k.text('Email', 12, { color: t.muted }), k.text('jo@northwind.com', 14, { color: '#1d9bd1' })),
          k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('button', k.name('Button', bx(k, 'Message', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, style: { flexGrow: 1 } }))), k.is('button', k.name('Button', bx(k, 'Call', { h: 32, px: 12, size: 13, border: `1px solid ${t.line}`, lead: I.phone, isz: 13, style: { flexGrow: 1 } }))))),
        k.row({ padding: '0 18px 18px', alignSelf: 'stretch', gap: '8px' },
          k.is('field', k.name('Composer', fld(k, { h: 44, ph: 'Message #general', bg: t.field, border: `1px solid ${t.line}`, ...grow, post: [k.is('maybe', ib(k, I.paperclip, { box: 28, size: 15 }))] }))),
          k.is('button', k.name('Send', ib(k, 'send', { box: 44, bg: '#007a5a', color: '#ffffff', size: 18 }))))));
  });
}

// 12. Shipment tracking: a Shipped tag, a route "Berlin → Hamburg →
// Copenhagen", an "Email updates" row with a toggle, a reference box with
// "→" after it, a carrier link box with a boxed → that opens it, Message
// courier and Call support, and a real delivery note
// with Send.
function tracking() {
  const T: Theme = { ...themes.light, primary: '#c2410c' };
  return frame('Tracking — Shipped, Berlin → Hamburg route, reference box with →, Message courier', 820, 720, T, (k) => {
    const t = k.t;
    return page(k,
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Shipment NW-20481', 22, { fontWeight: 700 }), k.tag('Shipped', '#1d4ed8', '#dbeafe')),
      k.row({ gap: '10px' }, k.icon(I.train, 16, t.muted), k.text('Berlin', 15, { fontWeight: 600 }), k.text('→', 15, { color: t.faint }), k.text('Hamburg', 15, { fontWeight: 600 }), k.text('→', 15, { color: t.faint }), k.text('Copenhagen', 15, { color: t.muted })),
      lab(k, 'Reference', k.row({ gap: '8px', alignSelf: 'stretch' }, fld(k, { value: 'DHL 4829 1102 7736', font: MONO, size: 13, ...grow }), k.text('→', 16, { color: t.muted }))),
      lab(k, 'Carrier page', k.row({ gap: '8px', alignSelf: 'stretch' }, fld(k, { value: 'dhl.de/track/4829110277', bg: '#f9fafb', ...grow }), k.is('maybe', k.name('Open', bx(k, '→', { h: 40, px: 14, border: `1px solid ${t.line}`, size: 16 }))))),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.col({ flexGrow: 1 }, k.text('Email updates', 14, { fontWeight: 500 }), k.text('Email me at each stop', 13, { color: t.muted })), k.is('maybe', k.name('Toggle', k.toggle(true)))),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('button', k.name('Button', sec(k, 'Message courier', { lead: 'send', isz: 14 }))), k.is('button', k.name('Button', sec(k, 'Call support', { lead: I.phone, isz: 14 })))),
      hr(k),
      lab(k, 'Delivery note', k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'Leave with the neighbour at no. 14', ...grow }))), k.is('button', k.name('Button', pri(k, 'Send'))))));
  });
}
