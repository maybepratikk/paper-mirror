// Blind set 18: languages and shapes not covered yet. Customer forms in
// Russian, Turkish, Polish, Vietnamese, Thai, Hebrew (right to left),
// Indonesian, Swedish and Ukrainian, each with real fields and Save beside
// read-only boxes that hold an empty state ("Нет данных", "Henüz bildirim
// yok", …) or a time ("3 saat önce", "вчера"), some grey like a
// placeholder. Then English stand-ins ("None", "Pending", "TBD", "∅", "…",
// "-"), dates in many formats, and Paper layer names in other languages
// on things that aren't buttons. Written without reading the detector. Only
// real buttons, fields, eyes and honest maybes are marked; everything else
// must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

type L = {
  key: string, title: string, sub: string, name: [string, string], phone: [string, string], company: [string, string],
  lastOrder: [string, string], seen: [string, string], created: [string, string], activity: [string, string], cancel: string, save: string,
  layout: 'drawer' | 'page' | 'mobile', rtl?: boolean, font?: string, nameKey?: string,
};

const LANGS: L[] = [
  { key: 'ru', title: 'Клиент', sub: 'Карточка клиента', name: ['Имя', 'Введите имя'], phone: ['Телефон', '+7 900 000-00-00'], company: ['Компания', 'Название компании'], lastOrder: ['Последний заказ', 'Нет данных'], seen: ['Последний визит', '3 часа назад'], created: ['Создан', 'вчера'], activity: ['Активность', 'Пока нет активности'], cancel: 'Отмена', save: 'Сохранить', layout: 'drawer', nameKey: 'Кнопка' },
  { key: 'tr', title: 'Müşteri', sub: 'Müşteri bilgileri', name: ['Ad Soyad', 'Adınızı girin'], phone: ['Telefon', '0 5xx xxx xx xx'], company: ['Şirket', 'Şirket adı'], lastOrder: ['Son sipariş', 'Henüz sipariş yok'], seen: ['Son görülme', '3 saat önce'], created: ['Oluşturuldu', 'dün'], activity: ['Bildirimler', 'Henüz bildirim yok'], cancel: 'İptal', save: 'Kaydet', layout: 'page', nameKey: 'Buton' },
  { key: 'pl', title: 'Klient', sub: 'Dane klienta', name: ['Imię i nazwisko', 'Wpisz imię i nazwisko'], phone: ['Telefon', '+48 000 000 000'], company: ['Firma', 'Nazwa firmy'], lastOrder: ['Ostatnie zamówienie', 'Brak danych'], seen: ['Ostatnio widziany', '3 godziny temu'], created: ['Utworzono', 'wczoraj'], activity: ['Aktywność', 'Brak aktywności'], cancel: 'Anuluj', save: 'Zapisz', layout: 'mobile', nameKey: 'Przycisk' },
  { key: 'vi', title: 'Khách hàng', sub: 'Thông tin khách hàng', name: ['Họ và tên', 'Nhập họ và tên'], phone: ['Số điện thoại', '0912 345 678'], company: ['Công ty', 'Tên công ty'], lastOrder: ['Đơn hàng gần nhất', 'Chưa có'], seen: ['Truy cập lần cuối', '3 giờ trước'], created: ['Ngày tạo', 'hôm qua'], activity: ['Hoạt động', 'Chưa có hoạt động nào'], cancel: 'Hủy', save: 'Lưu', layout: 'drawer', nameKey: 'Nút' },
  { key: 'th', title: 'ลูกค้า', sub: 'ข้อมูลลูกค้า', name: ['ชื่อ-นามสกุล', 'กรอกชื่อ-นามสกุล'], phone: ['เบอร์โทร', '08x-xxx-xxxx'], company: ['บริษัท', 'ชื่อบริษัท'], lastOrder: ['คำสั่งซื้อล่าสุด', 'ไม่มีข้อมูล'], seen: ['เข้าใช้ล่าสุด', '3 ชั่วโมงที่แล้ว'], created: ['สร้างเมื่อ', 'เมื่อวาน'], activity: ['กิจกรรม', 'ยังไม่มีกิจกรรม'], cancel: 'ยกเลิก', save: 'บันทึก', layout: 'page', font: 'Thonburi, Tahoma, sans-serif', nameKey: 'ปุ่ม' },
  { key: 'he', title: 'לקוח', sub: 'פרטי לקוח', name: ['שם מלא', 'הזן שם מלא'], phone: ['טלפון', '050-000-0000'], company: ['חברה', 'שם החברה'], lastOrder: ['הזמנה אחרונה', 'אין נתונים'], seen: ['נראה לאחרונה', 'לפני 3 שעות'], created: ['נוצר', 'אתמול'], activity: ['פעילות', 'אין פעילות עדיין'], cancel: 'ביטול', save: 'שמור', layout: 'drawer', rtl: true, nameKey: 'כפתור' },
  { key: 'id', title: 'Pelanggan', sub: 'Data pelanggan', name: ['Nama lengkap', 'Masukkan nama lengkap'], phone: ['Telepon', '0812-xxxx-xxxx'], company: ['Perusahaan', 'Nama perusahaan'], lastOrder: ['Pesanan terakhir', 'Belum ada'], seen: ['Terakhir dilihat', '3 jam yang lalu'], created: ['Dibuat', 'kemarin'], activity: ['Aktivitas', 'Belum ada aktivitas'], cancel: 'Batal', save: 'Simpan', layout: 'mobile', nameKey: 'Tombol' },
  { key: 'sv', title: 'Kund', sub: 'Kunduppgifter', name: ['Namn', 'Ange namn'], phone: ['Telefon', '070-123 45 67'], company: ['Företag', 'Företagsnamn'], lastOrder: ['Senaste order', 'Inga ordrar'], seen: ['Senast sedd', 'för 3 timmar sedan'], created: ['Skapad', 'igår'], activity: ['Aktivitet', 'Ingen aktivitet ännu'], cancel: 'Avbryt', save: 'Spara', layout: 'page', nameKey: 'Knapp' },
  { key: 'uk', title: 'Клієнт', sub: 'Картка клієнта', name: ["Ім'я", "Введіть ім'я"], phone: ['Телефон', '+380 00 000 0000'], company: ['Компанія', 'Назва компанії'], lastOrder: ['Останнє замовлення', 'Немає даних'], seen: ['Востаннє в мережі', '3 години тому'], created: ['Створено', 'вчора'], activity: ['Активність', 'Поки що немає активності'], cancel: 'Скасувати', save: 'Зберегти', layout: 'mobile', nameKey: 'Кнопка' },
];

export const blind = () => [...LANGS.map(customer), standIns(), dates(), foreignNames()];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const grow = { style: { flexGrow: 1, alignSelf: 'auto' } };

// 1–9. One customer form per language. Name, phone and company are real
// fields with placeholders; "last order" holds a grey empty state in the
// same kind of box, "last seen" a grey time, "created" a dark time; an
// activity box (tall, like a textarea) holds a grey "nothing yet". Cancel
// and Save.
function customer(l: L) {
  const hues: Record<string, string> = { ru: '#2563eb', tr: '#dc2626', pl: '#be123c', vi: '#059669', th: '#7c3aed', he: '#0369a1', id: '#ea580c', sv: '#0f766e', uk: '#1d4ed8' };
  const T: Theme = { ...themes.light, primary: hues[l.key], ...(l.font ? { font: l.font } : {}) };
  const width = l.layout === 'mobile' ? 390 : l.layout === 'drawer' ? 520 : 960;
  const height = l.layout === 'mobile' ? 844 : l.layout === 'drawer' ? 860 : 700;
  return frame(`${l.key} — customer form: real fields beside "${l.lastOrder[1]}", "${l.seen[1]}", "${l.created[1]}"`, width, height, T, (k) => {
    const t = k.t;
    const real = (f: [string, string], g = false) => lab(k, f[0], k.is('field', k.name('Input', fld(k, { ph: f[1] }))), '', g);
    const greyBox = (f: [string, string], g = false, o: object = {}) => lab(k, f[0], fld(k, { value: f[1], color: t.faint, ...o }), '', g);
    const darkBox = (f: [string, string], g = false) => lab(k, f[0], fld(k, { value: f[1], bg: '#f9fafb' }), '', g);
    const tall = k.col({ gap: '6px', alignSelf: 'stretch' }, k.label(l.activity[0]),
      k.col({ height: '96px', padding: '10px 12px', alignSelf: 'stretch', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff' }, k.text(l.activity[1], 14, { color: t.faint })));
    const buttons = k.row({ gap: '10px', alignSelf: 'stretch', ...(l.layout === 'mobile' ? {} : {}) }, l.layout === 'mobile' ? '' : sp(k),
      k.is('button', k.name(`${l.nameKey}/Secondary`, sec(k, l.cancel, l.layout === 'mobile' ? grow : {}))), k.is('button', k.name(`${l.nameKey}/Primary`, pri(k, l.save, l.layout === 'mobile' ? grow : {}))));
    const head = k.row({ alignSelf: 'stretch', gap: '12px' }, k.avatar('AK', 44), k.col({ gap: '2px' }, k.text(l.title, 20, { fontWeight: 700 }), k.text(l.sub, 13, { color: t.muted })), sp(k), l.layout === 'page' ? '' : k.is('maybe', ib(k, 'x', { box: 32 })));
    const dir = l.rtl ? { direction: 'rtl' } : {};
    if (l.layout === 'page') {
      return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px', ...dir },
        head,
        k.row({ gap: '24px', alignSelf: 'stretch', alignItems: 'flex-start' },
          k.col({ gap: '16px', flexGrow: 1, flexBasis: '0px' }, real(l.name), real(l.phone), real(l.company)),
          k.col({ gap: '16px', flexGrow: 1, flexBasis: '0px' }, greyBox(l.lastOrder), greyBox(l.seen, false, { lead: I.clock }), darkBox(l.created))),
        tall, sp(k), buttons);
    }
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: l.layout === 'mobile' ? '20px 16px' : '24px', gap: '16px', ...dir },
      head, hr(k),
      real(l.name), real(l.phone), real(l.company),
      l.layout === 'mobile' ? greyBox(l.lastOrder) + greyBox(l.seen) : k.row({ gap: '12px', alignSelf: 'stretch' }, greyBox(l.lastOrder, true), greyBox(l.seen, true)),
      darkBox(l.created), tall, sp(k), buttons);
  });
}

// 10. Integration settings in English: real endpoint, key and interval
// fields with Test connection and Save, beside status boxes reading
// "Pending", "None", "Empty", "0 items", "No data", "Unknown", "TBD", "∅",
// "…" and "-", some grey and some dark.
function standIns() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Integration — real fields beside Pending / None / TBD / ∅ / … / - boxes', 960, 760, T, (k) => {
    const t = k.t;
    const st = (label: string, value: string, grey: boolean) => lab(k, label, fld(k, { value, color: grey ? t.faint : t.text, ...(grey ? {} : { bg: '#f9fafb' }) }), '', true);
    const three = (...kids: string[]) => k.row({ gap: '14px', alignSelf: 'stretch' }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '16px' },
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.text('Warehouse sync', 22, { fontWeight: 700 }), k.tag('Pending', '#92400e', '#fef3c7')),
      k.text('Connection', 15, { fontWeight: 600 }),
      lab(k, 'Endpoint URL', k.is('field', k.name('Input', fld(k, { ph: 'https://' })))),
      k.row({ gap: '14px', alignSelf: 'stretch' },
        lab(k, 'API key', k.is('field', k.name('Input', fld(k, { ph: 'sk_live_…', font: MONO, size: 13 }))), '', true),
        lab(k, 'Sync every (minutes)', k.is('field', k.name('Input', fld(k, { value: '15' }))), '', true)),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Test connection'))), k.is('button', k.name('Button', pri(k, 'Save')))),
      hr(k),
      k.text('Status', 15, { fontWeight: 600 }),
      three(st('Last sync', 'Pending', true), st('Errors', 'None', true), st('Queue', 'Empty', true)),
      three(st('Records', '0 items', false), st('Last error', 'No data', true), st('Region', 'Unknown', true)),
      three(st('Next run', 'TBD', true), st('Diff', '∅', false), st('Checksum', '…', true)),
      three(st('Retries', '-', false), st('Owner', 'Unknown', false), st('Webhook', 'None', false)));
  });
}

// 11. Task: a real title and a due-date picker, then read-only boxes with
// dates in other shapes ("2026-12-08", "08.12.2026", "12/8", "Dec 8",
// "yesterday", "just now", "in 2 days", "Q4 2026"), and Save.
function dates() {
  const T: Theme = { ...themes.light, primary: '#0891b2' };
  return frame('Task — real title and due date beside read-only date boxes in many formats', 900, 760, T, (k) => {
    const t = k.t;
    const ro = (label: string, value: string, grey = false, o: object = {}) => lab(k, label, fld(k, { value, color: grey ? t.faint : t.text, bg: grey ? '#ffffff' : '#f9fafb', ...o }), '', true);
    const two = (a: string, b: string) => k.row({ gap: '14px', alignSelf: 'stretch' }, a, b);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '16px' },
      k.text('Edit task', 22, { fontWeight: 700 }),
      lab(k, 'Title', k.is('field', k.name('Input', fld(k, { value: 'Renew carrier contract' })))),
      two(lab(k, 'Due date', k.is('maybe', k.name('Date picker', fld(k, { value: '2026-12-08', lead: 'calendar' }))), '', true),
        lab(k, 'Notes', k.is('field', k.name('Input', fld(k, { ph: 'Anything to remember' }))), '', true)),
      hr(k),
      two(ro('Created', 'yesterday', true), ro('Last edited', 'just now', true)),
      two(ro('Contract signed', '08.12.2026'), ro('Sprint ends', '12/8')),
      two(ro('Next review', 'Dec 8'), ro('Renews', 'in 2 days', true)),
      two(ro('Roadmap target', 'Q4 2026'), ro('Synced', '2026-12-08 09:42 UTC', true, { font: MONO, size: 13 })),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save task')))));
  });
}

// 12. Plan page with Paper names in other languages: real buttons named
// "Bouton/Primaire", "Botão", "버튼"; a container named "按钮组" around two
// real buttons; the words inside a real button named "Knopf-Text"; and
// non-buttons named like buttons: a label "Bouton", a tag "Botão", a
// heading "बटन", a card "زر", a hint "按钮说明", an icon "Knopf-Icon".
function foreignNames() {
  const T: Theme = { ...themes.light, primary: '#9333ea' };
  return frame('Plan — foreign button names on labels, tags, a card and a button group', 900, 640, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 36px', gap: '18px' },
      k.row({ alignSelf: 'stretch', gap: '10px' }, k.name('बटन', k.text('Your plan', 22, { fontWeight: 700 })), k.name('Botão', k.tag('New', '#7e22ce', '#f3e8ff')), sp(k),
        k.is('button', k.name('Bouton/Primaire', pri(k, 'Upgrade')))),
      k.name('زر', k.col({ padding: '20px', gap: '10px', alignSelf: 'stretch', borderRadius: '12px', border: `1px solid ${t.line}` },
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.name('Bouton', k.text('Current plan', 13, { color: t.muted })), sp(k), k.name('Knopf-Icon', k.icon(I.shield, 16, t.muted))),
        k.text('Team · $48 / month', 18, { fontWeight: 600 }),
        k.name('按钮说明', para(k, 'Billed monthly. Next invoice on Jan 1, 2027.', 13)))),
      k.name('按钮组', k.row({ gap: '10px', alignSelf: 'flex-start' },
        k.is('button', k.name('버튼', sec(k, 'Change billing cycle'))),
        k.is('button', k.row({ height: '40px', paddingInline: '16px', borderRadius: '8px', border: `1px solid ${t.line}`, justifyContent: 'center', flexShrink: 0 }, k.name('Knopf-Text', k.text('Cancel plan', 14, { fontWeight: 500, color: '#b91c1c' })))))),
      hr(k),
      k.name('Bouton/Label', k.text('Seats', 15, { fontWeight: 600 })),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.name('Botão/Contador', fld(k, { value: '8 of 10 seats used', w: '260px', bg: '#f9fafb' })),
        k.is('button', k.name('Botão', sec(k, 'Add seats', { lead: 'plus', isz: 14 })))));
  });
}
