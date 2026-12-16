// Blind set 28: saved versus editable, the last mile. Settings rows that
// are open (a box with its own Save / Cancel under it) beside closed ones
// whose value box is drawn exactly like the open one, closed by Edit, a
// pencil icon or "Update" at the far end; two open rows at once and one
// whose Save is far away; a password vault with saved logins beside an
// Add login form; API keys with Copy / Revoke and a done page; profile
// completion; saved addresses beside Add new address; Forget device rows;
// a form in a dark sidebar; inline rename with ✓; a review page with
// Change beside each heading; filled Material fields with a locked one;
// and an "Edit profile" page whose fields are all real.
// Written without reading the detector. Only real fields, buttons, eyes and
// honest maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  settingsRows(), twoOpen(), vault(), apiKeys(), completion(), addresses(), devices(), darkSidebar(), rename(), review(), filled(), editProfile(),
];

const pri = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 16, bg: k.t.primary, fg: '#ffffff', weight: 600, ...o });
const sec = (k: K, w: string, o: object = {}) => bx(k, w, { h: 40, px: 14, border: `1px solid ${k.t.line}`, bg: '#ffffff', ...o });
const ghost = (k: K, w: string, o: object = {}) => bx(k, w, { h: 36, px: 12, ...o });
const PENCIL = I.edit;
const SHARE = '<circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" />';
const LAPTOP = '<rect width="18" height="12" x="3" y="4" rx="2" /><path d="M2 20h20" />';

// 1. Profile settings: an open Display name row (a box with Save / Cancel
// right under it) beside closed rows whose value boxes are drawn exactly
// like it: Email closed by "Edit" at the far end, Phone by a pencil icon
// at the far end, Username by "Update" at the far end.
function settingsRows() {
  return frame('Settings rows — one open row with Save / Cancel under it, closed rows with look-alike boxes ended by Edit, a pencil, Update, Change URL under', 900, 760, themes.light, (k) => {
    const t = k.t;
    const closed = (label: string, value: string, end: string) => k.col({ gap: '8px', alignSelf: 'stretch', padding: '18px 0', borderBottom: `1px solid ${t.line}` },
      k.label(label), k.row({ gap: '12px', alignSelf: 'stretch' }, k.name('Input', fld(k, { value, style: { flexGrow: 1, alignSelf: 'auto' } })), end));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '0px' },
      k.text('Profile', 24, { fontWeight: 700, paddingBottom: '8px' }),
      k.col({ gap: '8px', alignSelf: 'stretch', padding: '18px 0', borderBottom: `1px solid ${t.line}` },
        k.label('Display name'), k.is('field', k.name('Input', fld(k, { value: 'Maya Chen', border: `2px solid ${t.primary}` }))),
        k.row({ gap: '8px' }, k.is('button', k.name('Button', pri(k, 'Save', { h: 36 }))), k.is('button', k.name('Button', ghost(k, 'Cancel'))))),
      closed('Email', 'maya@acme.com', k.is('maybe', k.name('Button', sec(k, 'Edit', { h: 36 })))),
      closed('Phone', '+1 415 555 0132', k.is('maybe', k.name('Edit', ib(k, PENCIL, { box: 36, border: `1px solid ${t.line}`, color: t.text })))),
      // "[box] Update" could read as an inline form, so that box is only a maybe.
      k.col({ gap: '8px', alignSelf: 'stretch', padding: '18px 0', borderBottom: `1px solid ${t.line}` },
        k.label('Username'), k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('maybe', k.name('Input', fld(k, { value: 'mayachen', style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('maybe', k.name('Button', sec(k, 'Update', { h: 36 }))))),
      k.col({ gap: '8px', alignSelf: 'stretch', padding: '18px 0' },
        k.label('Workspace URL'), k.name('Input', fld(k, { value: 'acme.relay.app' })),
        k.row({}, k.is('maybe', k.name('Button', sec(k, 'Change URL', { h: 36 }))))));
  });
}

// 2. Account: two rows open at once (Name with its own Save / Cancel, Bio
// with its own Save / Cancel), a Website box whose Save is the page's
// "Save all changes" far below, and a closed Handle box with "Change" at
// the far end of the heading above it.
function twoOpen() {
  return frame('Two open rows — Name and Bio each with Save / Cancel, a Website box saved far below, a closed Handle with Change on its heading', 900, 820, themes.light, (k) => {
    const t = k.t;
    const actions = () => k.row({ gap: '8px' }, k.is('button', k.name('Button', pri(k, 'Save', { h: 36 }))), k.is('button', k.name('Button', ghost(k, 'Cancel'))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '22px' },
      k.text('Account', 24, { fontWeight: 700 }),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.label('Name'), k.is('field', k.name('Input', fld(k, { value: 'Jo Park' }))), actions()),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.label('Bio'), k.is('field', k.name('Textarea', k.col({ height: '96px', padding: '12px', alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '8px' }, k.text('Product designer. Cyclist. Bad at chess.', 14)))), actions()),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.row({ alignSelf: 'stretch' }, k.label('Handle'), sp(k), k.is('maybe', k.name('Link', k.text('Change', 13, { color: t.primary, fontWeight: 600 })))),
        k.name('Input', fld(k, { value: '@jopark', pre: [k.text('acme.so/', 14, { color: t.muted })] }))),
      lab(k, 'Website', k.is('field', k.name('Input', fld(k, { value: 'https://jopark.design' })))),
      lab(k, 'Location', k.is('field', k.name('Input', fld(k, { ph: 'City, country' })))),
      sp(k), hr(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Discard'))), k.is('button', k.name('Button', pri(k, 'Save all changes')))));
  });
}

// 3. Vault: a list of logins; the chosen login's saved Username, Password
// and Website, drawn exactly like the form boxes, with copy and reveal
// inside and a pencil at the far end of its heading; Share and Copy
// password under it; and an Add login form with Save login.
function vault() {
  const T: Theme = { ...themes.light, primary: '#175ddc' };
  return frame('Vault — a saved login drawn like the Add login form next to it, copy / reveal inside, a pencil on the heading', 1200, 680, T, (k) => {
    const t = k.t;
    const item = (l: string, c: string, n: string, u: string, on = false) => k.row({ gap: '10px', height: '56px', paddingInline: '12px', alignSelf: 'stretch', borderRadius: '8px', backgroundColor: on ? '#eff6ff' : 'transparent' },
      k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '8px', backgroundColor: c, flexShrink: 0 }, k.text(l, 14, { color: '#ffffff', fontWeight: 700 })), k.col({}, k.text(n, 14, { fontWeight: 600 }), k.text(u, 12, { color: t.muted })));
    const tool = (ic: string, n: string) => k.is('maybe', k.name(n, ib(k, ic, { box: 28, r: 6, size: 15, color: t.muted })));
    return k.row({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ width: '280px', alignSelf: 'stretch', padding: '16px', gap: '4px', borderRight: `1px solid ${t.line}` },
        k.is('search', k.name('Search', fld(k, { ph: 'Search vault', lead: 'search', h: 36 }))), k.box({ height: '8px' }),
        item('G', '#111827', 'GitHub', 'maya@acme.com', true), item('F', '#2563eb', 'Figma', 'maya@acme.com'), item('S', '#16a34a', 'Stripe', 'billing@acme.com'), item('L', '#7c3aed', 'Linear', 'maya@acme.com')),
      k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '24px 28px', gap: '16px' },
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#111827' }, k.text('G', 18, { color: '#ffffff', fontWeight: 700 })),
          k.col({}, k.text('GitHub', 20, { fontWeight: 700 }), k.text('Login · edited 3 days ago', 12, { color: t.muted })), sp(k),
          k.is('maybe', k.name('Edit', ib(k, PENCIL, { box: 36, border: `1px solid ${t.line}`, color: t.text })))),
        lab(k, 'Username', k.name('Input', fld(k, { value: 'maya@acme.com', post: [tool('copy', 'Copy')] }))),
        lab(k, 'Password', k.name('Input', fld(k, { value: '••••••••••••', post: [tool('eye', 'Reveal'), tool('copy', 'Copy')] }))),
        lab(k, 'Website', k.name('Input', fld(k, { value: 'https://github.com/login', post: [tool(I.link, 'Open')] }))),
        k.row({ gap: '8px' }, k.is('maybe', k.name('Button', sec(k, 'Share', { h: 36, lead: SHARE, isz: 14 }))), k.is('maybe', k.name('Button', sec(k, 'Copy password', { h: 36, lead: 'copy', isz: 14 }))))),
      k.col({ width: '360px', alignSelf: 'stretch', padding: '24px', gap: '14px', backgroundColor: '#f9fafb', borderLeft: `1px solid ${t.line}` },
        k.text('Add login', 18, { fontWeight: 700 }),
        lab(k, 'Website', k.is('field', k.name('Input', fld(k, { ph: 'https://' })))),
        lab(k, 'Username', k.is('email', k.name('Input', fld(k, { value: 'maya@acme.com' })))),
        lab(k, 'Password', k.is('password', k.name('Input/Password', fld(k, { value: '••••••••', post: [k.is('eye', k.icon('eye', 16, t.muted))] })))),
        sp(k),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', ghost(k, 'Cancel', { h: 40 }))), k.is('button', k.name('Button', pri(k, 'Save login'))))));
  });
}

// 4. API keys: a Key name field with Create key; two saved keys, each a
// masked box with Copy / Revoke right under it; and a "Your new key"
// panel: the full key in a box with Copy beside it and a Done button.
function apiKeys() {
  return frame('API keys — Create key, saved masked keys with Copy / Revoke under them, a new-key panel with Copy and Done', 960, 720, themes.light, (k) => {
    const t = k.t;
    const MONO = 'JetBrains Mono, Menlo, monospace';
    const saved = (n: string, v: string, when: string) => k.col({ gap: '8px', alignSelf: 'stretch', padding: '16px 0', borderBottom: `1px solid ${t.line}` },
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text(n, 14, { fontWeight: 600 }), k.text(when, 12, { color: t.muted })),
      k.name('Input', fld(k, { value: v, font: MONO, bg: '#ffffff' })),
      k.row({ gap: '8px' }, k.is('maybe', k.name('Button', sec(k, 'Copy', { h: 32, size: 13, lead: 'copy', isz: 13 }))), k.is('maybe', k.name('Button', sec(k, 'Revoke', { h: 32, size: 13, fg: '#dc2626' })))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '16px' },
      k.text('API keys', 24, { fontWeight: 700 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Key name'),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'e.g. Production server', style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', pri(k, 'Create key'))))),
      k.col({ gap: '10px', alignSelf: 'stretch', padding: '18px', borderRadius: '12px', border: '1px solid #bbf7d0', backgroundColor: '#f0fdf4' },
        k.text('Your new key', 15, { fontWeight: 700, color: '#166534' }), k.text('Copy it now. You won’t see it again.', 13, { color: '#166534' }),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.name('Input', fld(k, { value: 'sk_demo_51Hx9QeL2kT8vN3pR7wYz', font: MONO, style: { flexGrow: 1, alignSelf: 'auto' } })), k.is('maybe', k.name('Button', sec(k, 'Copy', { lead: 'copy', isz: 14 })))),
        k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Done', { h: 36, px: 16, bg: '#166534', fg: '#ffffff', weight: 600 }))))),
      saved('Staging', 'sk_test_••••••••••••••••4f2a', 'Created Nov 2 · last used today'),
      saved('CI', 'sk_live_••••••••••••••••9c71', 'Created Oct 14 · never used'));
  });
}

// 5. Profile completion: a progress bar, a mix of filled and empty fields,
// a shaded Email box with a "Verified" tag right after it, Upload photo,
// Skip for now and Save and continue.
function completion() {
  return frame('Profile completion — half-filled fields, a verified email box with a tag after it, Save and continue', 760, 760, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '18px' },
      k.text('Finish your profile', 24, { fontWeight: 700 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.row({ alignSelf: 'stretch' }, k.text('60% complete', 13, { fontWeight: 600 }), sp(k), k.text('3 of 5 steps', 13, { color: t.muted })),
        k.box({ height: '8px', alignSelf: 'stretch', borderRadius: '4px', backgroundImage: `linear-gradient(90deg,${t.primary} 60%,#e5e7eb 60%)` })),
      k.row({ gap: '14px' }, av(k, 'AL', '#d1fae5', '#065f46', 56), k.is('button', k.name('Button', sec(k, 'Upload photo', { h: 36, lead: 'upload', isz: 14 })))),
      lab(k, 'Full name', k.is('field', k.name('Input', fld(k, { value: 'Ana Lucía Ortega' })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Email'),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.name('Input', fld(k, { value: 'ana@northwind.io', bg: '#f9fafb', color: t.muted, style: { flexGrow: 1, alignSelf: 'auto' } })),
          k.row({ height: '24px', gap: '4px', paddingInline: '8px', borderRadius: '12px', backgroundColor: '#dcfce7', flexShrink: 0 }, k.icon('check', 12, '#166534'), k.text('Verified', 12, { color: '#166534', fontWeight: 600 })))),
      k.row({ gap: '14px', alignSelf: 'stretch' }, lab(k, 'Job title', k.is('field', k.name('Input', fld(k, { ph: 'e.g. Product manager' }))), '', true), lab(k, 'Company', k.is('field', k.name('Input', fld(k, { value: 'Northwind' }))), '', true)),
      lab(k, 'Phone', k.is('field', k.name('Input', fld(k, { ph: '+1 555 000 0000' })))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('maybe', k.name('Button', ghost(k, 'Skip for now', { h: 40 }))), sp(k), k.is('button', k.name('Button', pri(k, 'Save and continue')))));
  });
}

// 6. Checkout: two saved addresses as radio cards, each with Edit at its
// far end; an open "Add new address" with fields and Save address; and
// Continue to payment.
function addresses() {
  return frame('Checkout — saved address radio cards with Edit, Add new address fields with Save address, Continue', 900, 820, themes.light, (k) => {
    const t = k.t;
    const radio = (on: boolean) => k.row({ width: '18px', height: '18px', borderRadius: '999px', border: on ? `5px solid ${t.primary}` : `1px solid ${t.faint}`, flexShrink: 0 });
    const card = (on: boolean, n: string, a: string) => k.is('maybe', k.name('Radio card', k.row({ gap: '12px', alignSelf: 'stretch', padding: '16px', alignItems: 'flex-start', borderRadius: '10px', border: on ? `2px solid ${t.primary}` : `1px solid ${t.line}` },
      radio(on), k.col({ gap: '2px', flexGrow: 1 }, k.text(n, 14, { fontWeight: 600 }), para(k, a, 13)), k.is('maybe', k.name('Link', k.text('Edit', 13, { color: t.primary, fontWeight: 600 }))))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '16px' },
      k.text('Shipping address', 22, { fontWeight: 700 }),
      card(true, 'Maya Chen', '1 Market St, Apt 4B, San Francisco, CA 94105'),
      card(false, 'Maya Chen (work)', '500 Howard St, Floor 3, San Francisco, CA 94105'),
      k.col({ gap: '12px', alignSelf: 'stretch', padding: '18px', borderRadius: '10px', border: `1px solid ${t.line}` },
        k.row({ gap: '10px' }, radio(false), k.text('Add a new address', 14, { fontWeight: 600 })),
        lab(k, 'Full name', k.is('field', k.name('Input', fld(k, { ph: 'Full name' })))),
        lab(k, 'Address', k.is('field', k.name('Input', fld(k, { value: '2140 Folsom St' })))),
        k.row({ gap: '12px', alignSelf: 'stretch' }, lab(k, 'City', k.is('field', k.name('Input', fld(k, { value: 'San Francisco' }))), '', true), lab(k, 'Postcode', k.is('field', k.name('Input', fld(k, { ph: '94110' }))), '', true)),
        k.row({ alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Save address'))))),
      sp(k),
      k.is('button', k.name('Button', pri(k, 'Continue to payment', { h: 48, style: { alignSelf: 'stretch' } }))));
  });
}

// 7. Security: device rows each with its own outlined Forget button, one
// "This device" row without one, Forget all other devices, and a
// recovery email field with Save.
function devices() {
  return frame('Devices — Forget per device row, Forget all other devices, a recovery email with Save', 900, 640, themes.light, (k) => {
    const t = k.t;
    const dev = (n: string, m: string, end: string) => k.row({ gap: '14px', alignSelf: 'stretch', padding: '14px 0', borderBottom: `1px solid ${t.line}` },
      k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '10px', backgroundColor: '#f3f4f6', flexShrink: 0 }, k.icon(LAPTOP, 18, t.text)),
      k.col({ gap: '2px', flexGrow: 1 }, k.text(n, 14, { fontWeight: 600 }), k.text(m, 13, { color: t.muted })), end);
    const forget = () => k.is('button', k.name('Button', sec(k, 'Forget', { h: 36 })));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '6px' },
      k.text('Signed-in devices', 22, { fontWeight: 700, paddingBottom: '8px' }),
      dev('MacBook Pro · Chrome', 'San Francisco · Active now', k.row({ height: '24px', paddingInline: '10px', borderRadius: '12px', backgroundColor: '#dcfce7' }, k.text('This device', 12, { color: '#166534', fontWeight: 600 }))),
      dev('iPhone 15 · Safari', 'San Francisco · 2 hours ago', forget()),
      dev('Windows PC · Edge', 'Austin · Nov 30', forget()),
      dev('iPad · App', 'Lisbon · Oct 12', forget()),
      k.row({ alignSelf: 'stretch', paddingTop: '10px' }, k.is('button', k.name('Button', sec(k, 'Forget all other devices', { fg: '#dc2626' })))),
      k.box({ height: '18px' }),
      k.text('Recovery email', 16, { fontWeight: 700 }),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('email', k.name('Input', fld(k, { value: 'maya.chen@gmail.com', style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', pri(k, 'Save')))));
  });
}

// 8. Dark sidebar: a search, a quick-add task field with Add, an invite
// field with a → send button, nav rows and a workspace switcher, beside a
// light page with a project name field and Save.
function darkSidebar() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Dark sidebar — search, quick-add field with Add, invite field with →, a workspace switcher; a light form with Save', 1100, 700, T, (k) => {
    const t = k.t;
    const dk = { bg: '#1e293b', border: '1px solid #334155', color: '#f1f5f9', phColor: '#64748b', ic: '#94a3b8' };
    const nav = (ic: string, w: string, on = false) => k.is('maybe', k.name('Nav', k.row({ height: '36px', gap: '10px', paddingInline: '10px', alignSelf: 'stretch', borderRadius: '6px', backgroundColor: on ? '#1e293b' : 'transparent' }, k.icon(ic, 16, on ? '#ffffff' : '#94a3b8'), k.text(w, 14, { color: on ? '#ffffff' : '#cbd5e1' }))));
    return k.row({ flexGrow: 1, alignSelf: 'stretch' },
      k.col({ width: '280px', alignSelf: 'stretch', padding: '16px', gap: '12px', backgroundColor: '#0f172a' },
        k.is('maybe', k.name('Workspace switcher', k.row({ height: '44px', gap: '10px', paddingInline: '10px', alignSelf: 'stretch', borderRadius: '8px', border: '1px solid #334155' },
          k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#4f46e5' }, k.text('A', 12, { color: '#ffffff', fontWeight: 700 })), k.text('Acme Inc', 14, { color: '#f1f5f9', fontWeight: 600 }), sp(k), k.icon('chevronsUpDown', 14, '#94a3b8')))),
        k.is('search', k.name('Search', fld(k, { ph: 'Search', lead: 'search', h: 36, ...dk }))),
        nav('home', 'Home', true), nav('bell', 'Inbox'), nav(I.layers, 'Projects'),
        k.box({ height: '1px', backgroundColor: '#1e293b', alignSelf: 'stretch' }),
        k.text('Quick add', 12, { color: '#94a3b8', fontWeight: 600 }),
        k.row({ gap: '6px', alignSelf: 'stretch' }, k.is('field', k.name('Input', fld(k, { ph: 'New task…', h: 36, ...dk, style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Button', bx(k, 'Add', { h: 36, px: 14, bg: '#4f46e5', fg: '#ffffff', weight: 600 })))),
        sp(k),
        k.text('Invite your team', 12, { color: '#94a3b8', fontWeight: 600 }),
        k.row({ gap: '6px', alignSelf: 'stretch' }, k.is('email', k.name('Input', fld(k, { ph: 'teammate@acme.com', h: 36, ...dk, style: { flexGrow: 1, alignSelf: 'auto' } }))), k.is('button', k.name('Send', ib(k, 'arrowRight', { box: 36, bg: '#4f46e5', color: '#ffffff' }))))),
      k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '18px' },
        k.text('Project settings', 24, { fontWeight: 700 }),
        lab(k, 'Project name', k.is('field', k.name('Input', fld(k, { value: 'Website refresh' })))),
        lab(k, 'Description', k.is('field', k.name('Textarea', k.col({ height: '100px', padding: '12px', alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '8px' }, k.text('New marketing site for the spring launch.', 14))))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', pri(k, 'Save'))))));
  });
}

// 9. Docs: the open doc's title turned into a box with a solid ✓ and a ×
// beside it; other docs listed as words with pencils; a read-only
// "Untitled" title with a pencil next to it in a card.
function rename() {
  return frame('Inline rename — a title turned into a box with a solid ✓ and ×, other titles with pencils, a read-only Untitled', 1000, 560, themes.light, (k) => {
    const t = k.t;
    const doc = (n: string, m: string) => k.row({ gap: '10px', alignSelf: 'stretch', height: '48px', borderBottom: `1px solid ${t.line}` }, k.icon(I.file, 16, t.muted), k.text(n, 14, { fontWeight: 500 }), k.is('maybe', k.name('Rename', ib(k, PENCIL, { box: 28, size: 13, color: t.faint }))), sp(k), k.text(m, 13, { color: t.muted }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 40px', gap: '18px' },
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.is('field', k.name('Input', fld(k, { value: 'Q4 planning — draft 2', size: 20, h: 44, caret: true, border: `2px solid ${t.primary}`, w: '420px' }))),
        k.is('button', k.name('Confirm', ib(k, 'check', { box: 40, bg: t.primary, color: '#ffffff', size: 18 }))),
        k.is('maybe', k.name('Cancel', ib(k, 'x', { box: 40, border: `1px solid ${t.line}`, color: t.text, size: 18 }))), sp(k),
        k.is('button', k.name('Button', sec(k, 'Share', { h: 36 })))),
      k.text('Recent', 13, { color: t.muted, fontWeight: 600 }),
      doc('Hiring plan 2027', 'Edited 2 h ago'), doc('Brand voice', 'Edited yesterday'), doc('Offsite agenda', 'Edited Nov 30'),
      k.row({ gap: '10px', padding: '16px', alignSelf: 'stretch', borderRadius: '10px', border: `1px dashed ${t.line}` },
        k.icon(I.file, 16, t.muted), k.text('Untitled', 16, { fontWeight: 600, color: t.muted }), k.icon(PENCIL, 14, t.faint), sp(k), k.text('Just now', 13, { color: t.muted })));
  });
}

// 10. Review page: sections whose headings have "Change" right after the
// heading words (not at the far end), values shown in boxes, a
// declaration checkbox and Submit application.
function review() {
  return frame('Review — value boxes under headings with Change right beside the heading words, Submit application', 820, 820, themes.light, (k) => {
    const t = k.t;
    const head = (w: string) => k.row({ gap: '12px', alignSelf: 'stretch' }, k.text(w, 17, { fontWeight: 700 }), k.is('maybe', k.name('Link', k.text('Change', 14, { color: t.primary, fontWeight: 600, textDecoration: 'underline' }))));
    const val = (l: string, v: string) => lab(k, l, k.name('Input', fld(k, { value: v })), '', true);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 48px', gap: '16px' },
      k.text('Check your answers', 26, { fontWeight: 700 }), para(k, 'Make sure everything is right before you send your application.', 15),
      head('Personal details'),
      k.row({ gap: '14px', alignSelf: 'stretch' }, val('First name', 'Ana Lucía'), val('Last name', 'Ortega')),
      k.row({ gap: '14px', alignSelf: 'stretch' }, val('Date of birth', '14 / 03 / 1991'), val('Phone', '+44 7700 900123')),
      head('Address'),
      k.row({ gap: '14px', alignSelf: 'stretch' }, val('Street', '22 Fenwick Road'), val('Postcode', 'SE15 4HW')),
      head('Employment'),
      k.row({ gap: '14px', alignSelf: 'stretch' }, val('Employer', 'Northwind Ltd'), val('Annual income', '£48,000')),
      sp(k),
      k.checkbox('I confirm these details are correct'),
      k.is('button', k.name('Button', pri(k, 'Submit application', { h: 48 }))));
  });
}

// 11. Material form: filled fields with a tinted top and an underline; a
// locked Account ID field drawn the same with a lock and a helper "Can't
// be changed"; Cancel / Save.
function filled() {
  const T: Theme = themes.material;
  return frame('Material filled fields — every field tinted, one locked Account ID drawn the same with a lock, Save', 640, 640, T, (k) => {
    const t = k.t;
    const mf = (label: string, value: string, o: { lock?: boolean, ph?: boolean } = {}) => k.col({ height: '56px', padding: '8px 16px 0', gap: '2px', alignSelf: 'stretch', borderRadius: '4px 4px 0 0', backgroundColor: '#e7e0ec', borderBottom: `1px solid ${t.muted}`, flexShrink: 0 },
      k.text(label, 12, { color: t.muted }), k.row({ alignSelf: 'stretch', gap: '8px' }, k.text(value, 16, { color: o.ph ? t.faint : t.text }), sp(k), o.lock ? k.icon('lock', 18, t.muted) : ''));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 32px', gap: '18px' },
      k.text('Edit account', 24, {}),
      k.is('field', k.name('Text field', mf('Full name', 'Jo Park'))),
      k.is('field', k.name('Text field', mf('Team', 'Platform'))),
      k.col({ gap: '4px', alignSelf: 'stretch' }, k.name('Text field', mf('Account ID', 'acct_8F2K19', { lock: true })), k.text('Can’t be changed. Contact support.', 12, { color: t.muted, paddingLeft: '16px' })),
      k.is('field', k.name('Text field', mf('Pronouns', 'Optional', { ph: true }))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', bx(k, 'Cancel', { h: 40, px: 20, r: 20, fg: t.primary, weight: 600 }))), k.is('button', k.name('Button', bx(k, 'Save', { h: 40, px: 24, r: 20, bg: t.primary, fg: '#ffffff', weight: 600 })))));
  });
}

// 12. An "Edit profile" page: every box here is a real field, with Cancel
// and Save changes. (The word Edit is in the title only.)
function editProfile() {
  return frame('Edit profile page — every box is a real field under an "Edit profile" title, Save changes', 760, 720, themes.light, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 48px', gap: '18px' },
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('maybe', k.name('Back', ib(k, 'arrowLeft', { box: 36, color: t.text, size: 18 }))), k.text('Edit profile', 24, { fontWeight: 700 })),
      k.row({ gap: '14px' }, av(k, 'JP', '#bfdbfe', '#1e3a8a', 64), k.is('button', k.name('Button', sec(k, 'Change photo', { h: 36 }))), k.is('maybe', k.name('Button', ghost(k, 'Remove', { fg: '#dc2626' })))),
      k.row({ gap: '14px', alignSelf: 'stretch' }, lab(k, 'First name', k.is('field', k.name('Input', fld(k, { value: 'Jo' }))), '', true), lab(k, 'Last name', k.is('field', k.name('Input', fld(k, { value: 'Park' }))), '', true)),
      lab(k, 'Email', k.is('email', k.name('Input', fld(k, { value: 'jo@acme.com' })))),
      lab(k, 'Job title', k.is('field', k.name('Input', fld(k, { value: 'Product designer' })))),
      lab(k, 'About', k.is('field', k.name('Textarea', k.col({ height: '100px', padding: '12px', alignSelf: 'stretch', border: `1px solid ${t.line}`, borderRadius: '8px' }, k.text('I design calm software.', 14))))),
      sp(k),
      k.row({ gap: '8px', alignSelf: 'stretch' }, sp(k), k.is('button', k.name('Button', sec(k, 'Cancel'))), k.is('button', k.name('Button', pri(k, 'Save changes')))));
  });
}
