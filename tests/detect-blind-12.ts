// Blind set 12: grey-text traps next to real placeholders. Each form screen
// puts real fields (some with example-value placeholders like "Jane Doe",
// "you@company.com", "MM / YY", "+1 555 000 0000", some with no placeholder
// at all, some with a button inside) beside grey text that is not a field:
// helper captions, empty states, timestamps, footnotes, "Last saved", a
// disclaimer box, a quote block, a code snippet, a URL display with Copy, a
// read-only API key with Reveal and Copy, an address card, "No results"
// panels, inline hints, a cookie notice and recent-search chips. Written
// without reading the detector. Only real buttons, fields, eyes and honest
// maybes are marked; everything else must stay as drawn.
import { frame, themes, type Theme } from './detect-kit';
import { I, MONO, abs, av, bx, fld, hr, ib, lab, para, sp, type K } from './r3-kit';

export const blind = () => [
  profile(), webhooks(), payment(), searchEmpty(), footerCookie(), contactSales(), comments(), workspaceUrl(), emptyTraps(), invite(), twoFactor(), filters(), accountView(),
];

const help = (k: K, words: string) => k.text(words, 12, { color: k.t.muted });

// 1. Profile: "Jane Doe" and "you@company.com" placeholders, a Company field
// with no placeholder (label above an empty box), helper captions under every
// field, a bio with a counter, "Last saved 2 min ago" and a footnote.
function profile() {
  const T: Theme = { ...themes.light, primary: '#111827' };
  return frame('Profile — example placeholders beside helper captions', 720, 900, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 40, ...o });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 48px', gap: '20px' },
      k.col({ gap: '4px' }, k.text('Your profile', 24, { fontWeight: 700 }), k.text('This is how others will see you on the site.', 14, { color: t.muted })),
      k.row({ gap: '16px', alignSelf: 'stretch' }, av(k, 'JD', '#e5e7eb', '#6b7280', 56),
        k.col({ gap: '4px' }, k.row({ gap: '8px' }, k.is('button', k.name('Button/Secondary', bx(k, 'Upload photo', { h: 32, size: 13, border: `1px solid ${t.line}` }))), k.is('maybe', k.name('Button/Ghost', bx(k, 'Remove', { h: 32, size: 13, fg: t.muted })))),
          help(k, 'JPG, GIF or PNG. 1 MB max.'))),
      lab(k, 'Full name', k.is('field', k.name('Input', F({ ph: 'Jane Doe' }))), help(k, 'Use the name people know you by.')),
      lab(k, 'Email', k.is('email', k.name('Input', F({ ph: 'you@company.com' }))), help(k, 'We’ll never share your email with anyone else.')),
      lab(k, 'Company', k.is('field', k.name('Input', F({}))), help(k, 'Optional')),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Bio'),
        k.is('field', k.name('Textarea', k.col({ height: '100px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text('A few words about yourself', 14, { color: t.faint })))),
        k.row({ alignSelf: 'stretch' }, help(k, 'Brief description for your profile. URLs are hyperlinked.'), sp(k), k.text('0 / 160', 12, { color: t.faint }))),
      lab(k, 'Website', k.is('field', k.name('Input', F({ ph: 'example.com', pre: [k.text('https://', 14, { color: t.muted }), k.box({ width: '1px', height: '20px', backgroundColor: t.line })] })))),
      hr(k),
      k.row({ gap: '12px', alignSelf: 'stretch' }, k.icon(I.clock, 14, t.faint), k.text('Last saved 2 min ago', 13, { color: t.faint }), sp(k),
        k.is('button', k.name('Button/Secondary', bx(k, 'Cancel', { h: 38, border: `1px solid ${t.line}` }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Save changes', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.text('Changes to your name may take up to 24 hours to appear in search.', 12, { color: t.faint, whiteSpace: 'normal' }));
  });
}

// 2. Webhooks: a real "Endpoint URL" field with "Add endpoint" inside next
// to a read-only signing-URL display with Copy, a read-only secret with
// Reveal and Copy, a curl snippet box with a copy button, and timestamps.
function webhooks() {
  const T: Theme = { ...themes.light, primary: '#635bff' };
  return frame('Webhooks — URL display, secret and snippet beside a real field', 1000, 860, T, (k) => {
    const t = k.t;
    const readOnly = (words: string, ...after: string[]) => k.name('Read-only value', k.row({ height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', backgroundColor: '#f6f8fa', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      k.text(words, 13, { fontFamily: MONO, color: t.muted }), sp(k), ...after));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 48px', gap: '22px' },
      k.row({ gap: '8px' }, k.text('Developers', 14, { color: t.muted }), k.icon('chevronRight', 14), k.text('Webhooks', 14)),
      k.text('Webhooks', 26, { fontWeight: 700 }),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Endpoint URL'),
        k.is('field', k.name('Input/With button', fld(k, { h: 44, ph: 'https://example.com/webhooks/stripe', style: { paddingRight: '5px' },
          post: [k.is('button', k.name('Button/Primary', bx(k, 'Add endpoint', { h: 34, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 })))] }))),
        help(k, 'We’ll send a POST request with a JSON body for each event.')),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Your account’s event log URL'),
        k.row({ gap: '8px', alignSelf: 'stretch' }, readOnly('https://dashboard.example.com/acct_1Nf8a2/events'),
          k.is('button', k.name('Button/Copy', bx(k, 'Copy', { h: 40, size: 13, border: `1px solid ${t.line}`, lead: 'copy', isz: 14 }))))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.row({ gap: '8px' }, k.label('Signing secret'), k.name('Badge', bx(k, 'Live', { h: 18, px: 6, r: 4, size: 11, bg: '#dcfce7', fg: '#166534', weight: 600 }))),
        readOnly('whsec_••••••••••••••••••••••••3f9a',
          k.is('button', k.name('Button/Reveal', bx(k, 'Reveal', { h: 28, px: 10, r: 6, size: 12, bg: '#ffffff', border: `1px solid ${t.line}`, lead: 'eye', isz: 13 }))),
          k.is('button', k.name('Button/Copy', bx(k, 'Copy', { h: 28, px: 10, r: 6, size: 12, bg: '#ffffff', border: `1px solid ${t.line}`, lead: 'copy', isz: 13 })))),
        k.row({ gap: '16px' }, help(k, 'Created 14 Oct 2026'), help(k, 'Last used 3 hours ago'), k.is('maybe', k.text('Roll secret…', 12, { color: '#dc2626', fontWeight: 500 })))),
      k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('Test it with curl', 15, { fontWeight: 600 }),
        k.name('Code block', k.col({ padding: '14px 16px', gap: '4px', borderRadius: '10px', backgroundColor: '#0f172a', alignSelf: 'stretch', position: 'relative' },
          k.text('curl https://api.example.com/v1/webhook_endpoints \\', 13, { fontFamily: MONO, color: '#e2e8f0' }),
          k.text('  -u sk_demo_4eC39HqLyjWDarjtT1zdp7dc: \\', 13, { fontFamily: MONO, color: '#94a3b8' }),
          k.text('  -d url="https://example.com/webhooks/stripe" \\', 13, { fontFamily: MONO, color: '#94a3b8' }),
          k.text('  -d "enabled_events[]"="charge.succeeded"', 13, { fontFamily: MONO, color: '#94a3b8' }),
          k.box({ ...abs(0, 10, undefined, undefined, { right: '10px', left: 'auto' }) }, k.is('button', k.name('Copy', ib(k, 'copy', { box: 28, r: 6, border: '1px solid #334155', color: '#cbd5e1', size: 14 }))))))),
      k.col({ gap: '0px', alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
        ...[['charge.succeeded', '200 OK', '#166534', '#dcfce7', 'Dec 8, 09:41:07'], ['invoice.paid', '500 Error', '#991b1b', '#fee2e2', 'Dec 8, 09:12:55']].map(([ev, st, fg, bg, at], i) =>
          k.name('Event row', k.row({ height: '48px', paddingInline: '16px', gap: '12px', alignSelf: 'stretch', borderTop: i ? `1px solid ${t.line}` : 'none' },
            k.text(ev, 13, { fontFamily: MONO }), k.name('Status', bx(k, st, { h: 20, px: 6, r: 4, size: 11, bg, fg, weight: 600 })), sp(k), k.text(at, 12, { color: t.faint }), k.icon('chevronRight', 14, t.faint))))));
  });
}

// 3. Payment: card number "1234 1234 1234 1234", "MM / YY", "CVC" and
// "Jane Doe" placeholders, a saved address card with Change, a coupon field
// with Apply inside, a grey disclaimer box and a VAT footnote.
function payment() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Payment — card placeholders beside an address card and disclaimer', 1040, 820, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 44, ...o });
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'flex-start', padding: '36px 48px', gap: '40px' },
      k.col({ flexGrow: 1, gap: '18px' },
        k.text('Payment', 24, { fontWeight: 700 }),
        k.col({ gap: '8px', alignSelf: 'stretch' }, k.row({ alignSelf: 'stretch' }, k.text('Shipping to', 14, { fontWeight: 600 }), sp(k), k.is('maybe', k.text('Change', 13, { color: t.primary, fontWeight: 600 }))),
          k.name('Address card', k.row({ padding: '14px 16px', gap: '12px', borderRadius: '10px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}`, alignSelf: 'stretch', alignItems: 'flex-start' },
            k.icon(I.pin, 16, t.muted), k.col({ gap: '2px' }, k.text('Jane Doe', 14, { fontWeight: 500 }), k.text('221B Baker Street, Flat 2', 14, { color: t.muted }), k.text('London NW1 6XE, United Kingdom', 14, { color: t.muted }))))),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Card information'),
          k.col({ borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
            k.is('field', k.name('Card number', fld(k, { h: 44, ph: '1234 1234 1234 1234', border: 'none', bg: 'transparent', post: [k.name('Card brands', k.row({ gap: '4px' }, ...['VISA', 'MC', 'AMEX'].map((b) => bx(k, b, { h: 16, px: 4, r: 3, size: 9, border: `1px solid ${t.line}`, fg: t.muted, weight: 700 }))))] }))),
            k.row({ alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
              k.is('field', k.name('Expiry', fld(k, { h: 44, ph: 'MM / YY', border: 'none', bg: 'transparent', style: { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto', borderRight: `1px solid ${t.line}`, borderRadius: '0px' } }))),
              k.is('field', k.name('CVC', fld(k, { h: 44, ph: 'CVC', border: 'none', bg: 'transparent', trail: 'info', style: { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' } })))))),
        lab(k, 'Name on card', k.is('field', k.name('Input', F({ ph: 'Jane Doe' })))),
        k.checkbox('Billing address is the same as shipping', true),
        k.name('Disclaimer', k.row({ padding: '12px 14px', gap: '10px', borderRadius: '8px', backgroundColor: '#f3f4f6', alignSelf: 'stretch', alignItems: 'flex-start' },
          k.icon(I.shield, 16, t.muted), k.text('Your card is charged when the order ships. We store a token, never your full card number.', 13, { color: t.muted, whiteSpace: 'normal' , flexShrink: 1 })))),
      k.name('Summary', k.col({ width: '340px', padding: '24px', gap: '14px', borderRadius: '12px', backgroundColor: '#f9fafb', flexShrink: 0 },
        k.text('Order summary', 16, { fontWeight: 700 }),
        k.row({ alignSelf: 'stretch' }, k.text('Linen shirt × 2', 14, { color: t.muted }), sp(k), k.text('£98.00', 14)),
        k.row({ alignSelf: 'stretch' }, k.text('Shipping', 14, { color: t.muted }), sp(k), k.text('Free', 14, { color: '#15803d' })),
        k.is('field', k.name('Discount code', fld(k, { h: 42, ph: 'Gift card or discount code', style: { paddingRight: '4px' },
          post: [k.is('button', k.name('Button', bx(k, 'Apply', { h: 34, size: 13, bg: '#e5e7eb', weight: 600 })))] }))),
        hr(k),
        k.row({ alignSelf: 'stretch' }, k.text('Total', 16, { fontWeight: 700 }), sp(k), k.text('£98.00', 18, { fontWeight: 800 })),
        k.text('Prices include VAT where applicable.', 12, { color: t.faint }),
        k.is('button', k.name('Button/Primary', bx(k, 'Pay £98.00', { h: 48, w: '100%', bg: t.primary, fg: '#ffffff', size: 16, weight: 700, lead: 'lock', isz: 16 }))),
        k.text('By placing your order you agree to our Terms and Privacy Policy.', 11, { color: t.faint, whiteSpace: 'normal', textAlign: 'center' }))));
  });
}

// 4. Search: a search field with recent-search chips under it, an inline
// hint, a "No results" panel with grey text and Clear filters, and filter
// chips with counts.
function searchEmpty() {
  const T: Theme = { ...themes.light, primary: '#2563eb' };
  return frame('Search — recent chips, hint and a no-results panel', 960, 760, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 56px', gap: '14px' },
      k.text('Search your workspace', 22, { fontWeight: 700 }),
      k.is('search', k.name('Search', fld(k, { h: 48, r: 10, size: 16, value: 'flux capacitor', lead: 'search', ic: t.text, border: `2px solid ${t.primary}`,
        post: [k.is('maybe', k.name('Clear', ib(k, 'x', { box: 26, r: 999, bg: t.soft, size: 13 }))), k.name('Kbd', bx(k, '⌘K', { h: 22, px: 6, r: 4, size: 11, border: `1px solid ${t.line}`, fg: t.muted }))] }))),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.text('Recent', 12, { color: t.faint }),
        ...['invoices 2026', 'Q3 roadmap', 'from:@maya'].map((w) => k.name('Recent search', bx(k, w, { h: 26, px: 10, r: 999, size: 12, bg: t.soft, fg: t.muted, lead: I.history, trail: 'x', isz: 12 }))),
        sp(k), k.is('maybe', k.text('Clear history', 12, { color: t.muted }))),
      k.row({ gap: '6px' }, k.icon('info', 14, t.faint), k.text('Tip: use from:@name, in:#channel or before:2026-01-01 to narrow results.', 13, { color: t.faint })),
      k.row({ gap: '8px', paddingTop: '8px' }, k.chip('All 0', { selected: true }), k.chip('Messages 0'), k.chip('Files 0'), k.chip('People 0'), k.chip('Last 30 days', { trail: 'chevronDown' })),
      k.name('No results', k.col({ padding: '48px 24px', gap: '10px', borderRadius: '12px', border: `1px solid ${t.line}`, backgroundColor: '#fafafa', alignSelf: 'stretch', alignItems: 'center' },
        k.row({ width: '48px', height: '48px', borderRadius: '999px', backgroundColor: '#ffffff', border: `1px solid ${t.line}`, justifyContent: 'center' }, k.icon('search', 20, t.faint)),
        k.text('No results for “flux capacitor”', 16, { fontWeight: 600 }),
        k.text('Try a different spelling, fewer words, or remove some filters.', 14, { color: t.muted }),
        k.row({ gap: '8px', paddingTop: '6px' },
          k.is('button', k.name('Button/Secondary', bx(k, 'Clear filters', { h: 36, border: `1px solid ${t.line}`, bg: '#ffffff' }))),
          k.is('button', k.name('Button/Ghost', bx(k, 'Search all workspaces', { h: 36, fg: t.primary })))))),
      k.text('Searching 18,402 messages and 1,219 files · updated just now', 12, { color: t.faint }));
  });
}

// 5. A marketing footer: an email field with Subscribe inside, a cookie
// notice with Accept all / Reject all and a Manage preferences link, grey
// link columns, a copyright footnote and a language select.
function footerCookie() {
  const T: Theme = { ...themes.dark, primary: '#e11d48' };
  return frame('Footer — subscribe field beside a cookie notice and footnotes', 1200, 680, T, (k) => {
    const t = k.t;
    const colm = (h: string, items: string[]) => k.col({ gap: '10px', flexGrow: 1 }, k.text(h, 13, { fontWeight: 600 }), ...items.map((w) => k.text(w, 14, { color: t.muted })));
    return k.box({ position: 'relative', flexGrow: 1, alignSelf: 'stretch' },
      k.col({ ...abs(0, 0, 1200, 680), padding: '56px 64px', gap: '40px' },
        k.row({ gap: '48px', alignSelf: 'stretch', alignItems: 'flex-start' },
          k.col({ width: '420px', gap: '12px', flexShrink: 0 },
            k.text('Northwind', 22, { fontWeight: 800 }),
            k.text('Product notes, once a month. No spam, unsubscribe anytime.', 14, { color: t.muted, whiteSpace: 'normal' }),
            k.is('email', k.name('Newsletter input', fld(k, { h: 48, r: 999, ph: 'Enter your email', px: 20, style: { paddingRight: '5px' },
              post: [k.is('button', k.name('Subscribe', bx(k, 'Subscribe', { h: 38, r: 999, px: 18, bg: t.primary, fg: '#ffffff', weight: 600 })))] }))),
            k.text('By subscribing you agree to our Privacy Policy.', 12, { color: t.faint })),
          colm('Product', ['Features', 'Pricing', 'Changelog', 'Roadmap']), colm('Company', ['About', 'Careers', 'Press', 'Contact']), colm('Legal', ['Privacy', 'Terms', 'Cookies', 'DPA'])),
        hr(k),
        k.row({ gap: '16px', alignSelf: 'stretch' }, k.text('© 2026 Northwind Labs Ltd. Registered in England & Wales, no. 09876543.', 12, { color: t.faint }), sp(k),
          k.is('maybe', k.name('Language select', bx(k, 'English (UK)', { h: 32, size: 13, border: `1px solid ${t.line}`, lead: 'globe', trail: 'chevronDown', isz: 14 }))))),
      k.name('Cookie banner', k.row({ ...abs(320, 520, 560), padding: '16px 18px', gap: '14px', borderRadius: '14px', backgroundColor: '#1c1e21', border: `1px solid ${t.line}`, boxShadow: '0 12px 40px rgba(0,0,0,0.5)' },
        k.col({ gap: '4px', flexGrow: 1 }, k.text('We use cookies', 14, { fontWeight: 600 }),
          k.text('Essential cookies keep the site working. With your OK we also use analytics.', 12, { color: t.muted, whiteSpace: 'normal' }),
          k.is('maybe', k.text('Manage preferences', 12, { color: t.text, textDecoration: 'underline' }))),
        k.col({ gap: '8px', flexShrink: 0 },
          k.is('button', k.name('Button/Primary', bx(k, 'Accept all', { h: 34, size: 13, bg: '#ffffff', fg: '#111111', weight: 600, w: '120px' }))),
          k.is('button', k.name('Button/Secondary', bx(k, 'Reject all', { h: 34, size: 13, border: `1px solid ${t.line}`, w: '120px' })))))));
  });
}

// 6. Contact sales: label-above-empty-box fields with no placeholder at all,
// a "+1 555 000 0000" phone, a team-size select, a message textarea, a
// customer quote block beside the form, and small print.
function contactSales() {
  const T: Theme = { ...themes.warm, primary: '#9a3412' };
  return frame('Contact sales — empty boxes, example phone and a quote block', 1100, 800, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 42, r: 6, ...o });
    const row2 = (...kids: string[]) => k.row({ gap: '16px', alignSelf: 'stretch' }, ...kids);
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.col({ width: '440px', padding: '56px 48px', gap: '24px', backgroundColor: '#f0ebe3', flexShrink: 0 },
        k.text('Talk to sales', 32, { fontWeight: 700 }),
        k.text('Tell us about your team and we’ll get back to you within one business day.', 16, { color: t.muted, whiteSpace: 'normal', lineHeight: '24px' }),
        k.name('Quote', k.col({ gap: '12px', paddingLeft: '18px', borderLeft: `3px solid ${t.primary}` },
          k.icon(I.quote, 20, t.faint),
          k.text('“We replaced three tools with Northwind and our ops team finally sleeps on Sundays.”', 17, { fontStyle: 'italic', color: t.muted, whiteSpace: 'normal', lineHeight: '26px' }),
          k.row({ gap: '10px' }, av(k, 'RK', '#fed7aa', '#9a3412', 32), k.col({}, k.text('Rhea Kapoor', 14, { fontWeight: 600 }), k.text('COO, Lantern Freight', 13, { color: t.muted }))))),
        sp(k),
        k.text('Trusted by 2,400 teams', 12, { color: t.faint })),
      k.col({ flexGrow: 1, padding: '56px 48px', gap: '18px' },
        row2(lab(k, 'First name', k.is('field', k.name('Input', F({}))), '', true), lab(k, 'Last name', k.is('field', k.name('Input', F({}))), '', true)),
        lab(k, 'Work email', k.is('email', k.name('Input', F({ ph: 'name@company.com' })))),
        row2(lab(k, 'Company', k.is('field', k.name('Input', F({}))), '', true), lab(k, 'Team size', k.is('maybe', k.name('Select', F({ ph: 'Select…', trail: 'chevronsUpDown' }))), '', true)),
        lab(k, 'Phone', k.is('field', k.name('Input', F({ ph: '+1 555 000 0000' }))), k.text('Optional — only if you’d like a call.', 12, { color: t.muted })),
        k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('How can we help?'),
          k.is('field', k.name('Textarea', k.col({ height: '110px', padding: '10px 12px', borderRadius: '6px', border: `1px solid ${t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' })))),
        k.is('button', k.name('Button/Primary', bx(k, 'Send message', { h: 44, w: '100%', r: 6, bg: t.primary, fg: '#ffffff', weight: 600 }))),
        k.text('We process your data as described in our privacy notice. You can opt out at any time.', 12, { color: t.faint, whiteSpace: 'normal' })));
  });
}

// 7. Comments: a composer "Add a comment…" with Send inside, timestamps,
// "edited", a dashed "No replies yet" empty state, and Resolve.
function comments() {
  const T: Theme = { ...themes.light, primary: '#7c3aed' };
  return frame('Comments — composer with Send beside an empty-state box', 520, 820, T, (k) => {
    const t = k.t;
    const c = (ini: string, bg: string, who: string, at: string, body: string, extra = '') => k.name('Comment', k.row({ gap: '10px', alignSelf: 'stretch', alignItems: 'flex-start' }, av(k, ini, bg, '#111827', 28),
      k.col({ gap: '3px', flexGrow: 1 }, k.row({ gap: '6px' }, k.text(who, 13, { fontWeight: 600 }), k.text(at, 12, { color: t.faint }), extra ? k.text(extra, 12, { color: t.faint, fontStyle: 'italic' }) : ''),
        k.text(body, 14, { whiteSpace: 'normal' }), k.row({ gap: '12px' }, k.is('maybe', k.text('Reply', 12, { color: t.muted, fontWeight: 500 })), k.is('maybe', k.text('React', 12, { color: t.muted, fontWeight: 500 }))))));
    return k.col({ flexGrow: 1, alignSelf: 'stretch' },
      k.row({ height: '52px', paddingInline: '16px', gap: '8px', alignSelf: 'stretch', borderBottom: `1px solid ${t.line}` }, k.text('Comments', 15, { fontWeight: 700 }), k.name('Count', bx(k, '3', { h: 20, px: 6, r: 999, size: 11, bg: t.soft, fg: t.muted })), sp(k),
        k.is('button', k.name('Resolve', bx(k, 'Resolve', { h: 30, size: 13, border: `1px solid ${t.line}`, lead: 'check', isz: 14 }))), k.is('maybe', ib(k, 'more', { box: 30 }))),
      k.col({ padding: '16px', gap: '16px', alignSelf: 'stretch' },
        k.name('Quoted text', k.row({ padding: '8px 10px', borderLeft: '3px solid #fbbf24', backgroundColor: '#fffbeb', alignSelf: 'stretch' }, k.text('“…ship the onboarding checklist by Friday…”', 13, { color: '#92400e', fontStyle: 'italic' }))),
        c('MA', '#fbcfe8', 'Maya Abebe', '2h', 'Can we move this to next sprint? Design isn’t final.', 'edited'),
        c('TO', '#bfdbfe', 'Tomás Ortega', '1h', 'Fine by me. I’ll update the roadmap.'),
        c('YS', '#bbf7d0', 'Yuki Sato', '12 min', 'Agreed — I’ll leave a note for QA.')),
      k.col({ padding: '0 16px', gap: '8px', alignSelf: 'stretch' }, k.text('Thread on “Checklist v2”', 13, { fontWeight: 600 }),
        k.name('Empty state', k.col({ padding: '18px', gap: '4px', borderRadius: '10px', border: `1.5px dashed ${t.line}`, alignSelf: 'stretch', alignItems: 'center' },
          k.text('No replies yet', 14, { color: t.muted, fontWeight: 500 }), k.text('Start the conversation below.', 13, { color: t.faint })))),
      sp(k),
      k.col({ padding: '12px 16px 16px', gap: '6px', alignSelf: 'stretch', borderTop: `1px solid ${t.line}` },
        k.is('field', k.name('Comment input', fld(k, { h: 44, r: 10, ph: 'Add a comment…', style: { paddingRight: '5px' },
          post: [k.is('maybe', ib(k, I.smile, { box: 28, r: 6 })), k.is('button', k.name('Send', bx(k, 'Send', { h: 34, px: 14, size: 13, bg: t.primary, fg: '#ffffff', weight: 600 })))] }))),
        k.text('Press ⌘ + Enter to send · Markdown supported', 11, { color: t.faint })));
  });
}

// 8. Workspace URL: a field with a prefix and suffix, a counter, a grey info
// box that reads like a disclaimer, "Last changed by …", Save, and a danger
// zone with Delete workspace.
function workspaceUrl() {
  const T: Theme = { ...themes.light, primary: '#1d4ed8' };
  return frame('Workspace — URL field beside an info box and change log', 820, 760, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '36px 48px', gap: '20px' },
      k.text('Workspace settings', 22, { fontWeight: 700 }), k.tabs(['General', 'Members', 'Billing', 'Security'], 0),
      lab(k, 'Workspace name', k.is('field', k.name('Input', fld(k, { h: 40, value: 'Acme Robotics', post: [k.text('13/50', 12, { color: t.faint })] })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Workspace URL'),
        k.row({ alignSelf: 'stretch' },
          k.name('Prefix', k.row({ height: '40px', paddingInline: '12px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}`, borderRight: 'none', borderRadius: '8px 0 0 8px', flexShrink: 0 }, k.text('https://', 14, { color: t.muted }))),
          k.is('field', k.name('Input', fld(k, { h: 40, value: 'acme-robotics', r: 0, style: { flexGrow: 1, alignSelf: 'auto' } }))),
          k.name('Suffix', k.row({ height: '40px', paddingInline: '12px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}`, borderLeft: 'none', borderRadius: '0 8px 8px 0', flexShrink: 0 }, k.text('.northwind.app', 14, { color: t.muted })))),
        k.row({ gap: '6px' }, k.icon('check', 12, '#16a34a'), k.text('acme-robotics is available', 12, { color: '#16a34a' }))),
      k.name('Info box', k.row({ height: '44px', paddingInline: '12px', gap: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: '#f9fafb', alignSelf: 'stretch' },
        k.icon('info', 16, t.faint), k.text('Changing your URL will break existing links and bookmarks.', 14, { color: t.faint }))),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Last changed by Maya Abebe on 3 Nov 2026', 12, { color: t.faint }), sp(k),
        k.is('button', k.name('Button/Primary', bx(k, 'Save', { h: 36, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      hr(k),
      k.name('Danger zone', k.row({ padding: '16px', gap: '12px', borderRadius: '10px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', alignSelf: 'stretch' },
        k.col({ gap: '2px', flexGrow: 1 }, k.text('Delete workspace', 15, { fontWeight: 600, color: '#991b1b' }), k.text('All projects and files will be removed after 30 days.', 13, { color: '#b91c1c' })),
        k.is('button', k.name('Button/Danger', bx(k, 'Delete workspace', { h: 36, bg: '#dc2626', fg: '#ffffff', weight: 600 }))))));
  });
}

// 9. Empty states that look like fields: a dashed dropzone, a grey "No
// notifications" box, skeleton bars, a disabled field, and one real field
// with its button among them.
function emptyTraps() {
  const T: Theme = { ...themes.light, primary: '#0891b2' };
  return frame('New project — dropzone, skeletons and a disabled field', 760, 860, T, (k) => {
    const t = k.t;
    const skel = (w: string) => k.box({ height: '12px', width: w, borderRadius: '6px', backgroundColor: '#e5e7eb', flexShrink: 0 });
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 44px', gap: '18px' },
      k.text('New project', 22, { fontWeight: 700 }),
      lab(k, 'Project name', k.is('field', k.name('Input', fld(k, { h: 40, ph: 'e.g. Spring campaign' })))),
      lab(k, 'Project ID', k.name('Input/Disabled', fld(k, { h: 40, value: 'prj_auto_generated', bg: '#f3f4f6', color: t.faint, font: MONO, trail: 'lock', style: { opacity: 0.7 } })), k.text('Generated after you create the project.', 12, { color: t.muted })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Cover image'),
        k.name('Dropzone', k.col({ height: '120px', gap: '6px', borderRadius: '10px', border: `1.5px dashed ${t.line}`, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center' },
          k.icon('upload', 20, t.faint), k.text('Drop an image here, or click to browse', 14, { color: t.muted }), k.text('1600 × 900 recommended', 12, { color: t.faint })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Recent activity'),
        k.name('Empty', k.row({ height: '44px', paddingInline: '14px', gap: '10px', borderRadius: '8px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.icon('bell', 16, t.faint), k.text('No notifications yet', 14, { color: t.faint })))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Linked repositories'),
        k.name('Skeleton', k.col({ padding: '14px', gap: '10px', borderRadius: '8px', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
          k.row({ gap: '10px' }, k.box({ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#e5e7eb' }), k.col({ gap: '6px' }, skel('180px'), skel('120px'))),
          k.row({ gap: '10px' }, k.box({ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#e5e7eb' }), k.col({ gap: '6px' }, skel('220px'), skel('90px'))))),
        k.text('Loading repositories…', 12, { color: t.faint })),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Add a teammate'),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.is('email', k.name('Input', fld(k, { h: 40, ph: 'teammate@company.com', lead: 'mail', style: { flexGrow: 1, alignSelf: 'auto' } }))),
          k.is('button', k.name('Button/Secondary', bx(k, 'Add', { h: 40, border: `1px solid ${t.line}`, lead: 'plus', isz: 15 }))))),
      sp(k),
      k.row({ gap: '10px', alignSelf: 'flex-end' },
        k.is('button', k.name('Button/Ghost', bx(k, 'Cancel', { h: 40, fg: t.muted }))),
        k.name('Button/Disabled', bx(k, 'Create project', { h: 40, bg: '#e5e7eb', fg: '#9ca3af', weight: 600 }))));
  });
}

// 10. Invite teammates: a token field with email chips inside and "Add
// more…", a role select, Send invites, and pending invites with "Invited 3
// days ago", a Resend link and a Revoke button.
function invite() {
  const T: Theme = { ...themes.dark, primary: '#22c55e', onPrimary: '#052e16' };
  return frame('Invite — token field beside pending invites and timestamps', 640, 720, T, (k) => {
    const t = k.t;
    const token = (w: string) => k.name('Token', bx(k, w, { h: 24, px: 8, r: 6, size: 12, bg: t.soft, trail: 'x', isz: 12 }));
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '28px 32px', gap: '18px' },
      k.row({ alignSelf: 'stretch' }, k.text('Invite people to Atlas', 20, { fontWeight: 700 }), sp(k), k.is('maybe', ib(k, 'x', { box: 30 }))),
      k.col({ gap: '6px', alignSelf: 'stretch' }, k.label('Email addresses'),
        k.is('field', k.name('Token input', k.row({ minHeight: '44px', padding: '8px 10px', gap: '6px', flexWrap: 'wrap', borderRadius: '8px', border: `1px solid ${t.primary}`, backgroundColor: t.field, alignSelf: 'stretch' },
          token('lena@atlas.io'), token('omar@atlas.io'), k.text('Add more…', 14, { color: t.faint })))),
        k.text('Separate addresses with commas. Paste a list from a spreadsheet.', 12, { color: t.muted })),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('maybe', k.name('Select', fld(k, { h: 40, value: 'Member', trail: 'chevronDown', w: '160px' }))), sp(k),
        k.is('button', k.name('Button/Primary', bx(k, 'Send invites', { h: 40, bg: t.primary, fg: t.onPrimary, weight: 700 })))),
      hr(k),
      k.text('Pending invites', 14, { fontWeight: 600 }),
      ...[['priya@atlas.io', 'Invited 3 days ago', 'Admin'], ['dev+qa@atlas.io', 'Invited 2 weeks ago · expired', 'Member']].map(([e, w, role]) =>
        k.name('Invite row', k.row({ gap: '10px', alignSelf: 'stretch' },
          av(k, e[0].toUpperCase(), '#1c1e21', t.muted, 32),
          k.col({ gap: '2px', flexGrow: 1 }, k.text(e, 14), k.text(w, 12, { color: t.faint })),
          k.name('Role', bx(k, role, { h: 22, px: 8, r: 999, size: 11, border: `1px solid ${t.line}`, fg: t.muted })),
          k.is('maybe', k.text('Resend', 13, { color: t.primary, fontWeight: 500 })),
          k.is('button', k.name('Button/Ghost', bx(k, 'Revoke', { h: 30, px: 10, size: 13, border: `1px solid ${t.line}`, fg: '#f87171' })))))),
      sp(k),
      k.name('Invite link', k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Or share an invite link', 13, { color: t.muted }),
        k.row({ gap: '8px', alignSelf: 'stretch' },
          k.row({ height: '38px', paddingInline: '12px', borderRadius: '8px', backgroundColor: '#0d0f13', border: `1px solid ${t.line}`, flexGrow: 1 }, k.text('atlas.io/join/7Hq2-xK9p', 13, { color: t.muted, fontFamily: MONO })),
          k.is('button', k.name('Button/Secondary', bx(k, 'Copy link', { h: 38, size: 13, border: `1px solid ${t.line}`, lead: I.link, isz: 14 })))))));
  });
}

// 11. Two-factor setup: a QR, a secret-key display with Copy, a 6-digit code
// field with "123456", Verify, and a recovery-code grid of grey mono boxes
// with Download.
function twoFactor() {
  const T: Theme = { ...themes.light, primary: '#16a34a' };
  return frame('Two-factor — secret key and recovery codes beside a code field', 620, 900, T, (k) => {
    const t = k.t;
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 40px', gap: '18px' },
      k.text('Set up two-factor authentication', 22, { fontWeight: 700 }),
      k.row({ gap: '8px' }, k.name('Step', bx(k, 'Step 2 of 3', { h: 22, px: 8, r: 999, size: 11, bg: t.soft, fg: t.muted }))),
      k.text('1. Scan this QR code with your authenticator app.', 14),
      k.row({ gap: '18px', alignSelf: 'stretch' },
        k.name('QR', k.box({ width: '128px', height: '128px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundImage: 'repeating-linear-gradient(45deg,#111 0 5px,#fff 5px 9px)', flexShrink: 0 })),
        k.col({ gap: '8px', flexGrow: 1 }, k.text('Can’t scan it? Enter this key instead:', 13, { color: t.muted }),
          k.name('Secret key', k.row({ height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'stretch' }, k.text('JBSW Y3DP EHPK 3PXP', 14, { fontFamily: MONO, letterSpacing: '0.05em' }))),
          k.is('button', k.name('Button/Copy', bx(k, 'Copy key', { h: 32, size: 13, border: `1px solid ${t.line}`, lead: 'copy', isz: 14, style: { alignSelf: 'flex-start' } }))))),
      k.text('2. Enter the 6-digit code from the app.', 14),
      k.row({ gap: '10px', alignSelf: 'stretch' },
        k.is('field', k.name('Input/Code', fld(k, { h: 44, w: '200px', ph: '123456', size: 18, font: MONO }))),
        k.is('button', k.name('Button/Primary', bx(k, 'Verify', { h: 44, bg: t.primary, fg: '#ffffff', weight: 600 })))),
      k.text('Codes refresh every 30 seconds.', 12, { color: t.muted }),
      hr(k),
      k.row({ alignSelf: 'stretch' }, k.text('3. Save your recovery codes', 14, { fontWeight: 600 }), sp(k),
        k.is('button', k.name('Button/Secondary', bx(k, 'Download', { h: 32, size: 13, border: `1px solid ${t.line}`, lead: I.download, isz: 14 })))),
      k.name('Recovery codes', k.row({ gap: '8px', flexWrap: 'wrap', alignSelf: 'stretch' },
        ...['4f9k-2m1q', 'h7xp-0z3c', 'b2nd-qq81', 'r5tw-7yv0', 'u8ce-jm42', 'p1la-6gk9'].map((c) => k.row({ width: '170px', height: '36px', paddingInline: '12px', borderRadius: '6px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}` }, k.text(c, 14, { fontFamily: MONO, color: t.muted }))))),
      k.text('Each code works once. Store them somewhere safe — we can’t show them again.', 12, { color: t.faint, whiteSpace: 'normal' }));
  });
}

// 12. Order filters: Min/Max price fields with "$0" and "$1,000", date
// fields with "MM/DD/YYYY", "Showing 0 of 240", a Reset link, an Apply
// button, and an empty table panel.
function filters() {
  const T: Theme = { ...themes.light, primary: '#4f46e5' };
  return frame('Orders — price and date filters beside an empty table', 1180, 720, T, (k) => {
    const t = k.t;
    const F = (o: object) => fld(k, { h: 36, size: 13, ...o });
    return k.row({ flexGrow: 1, alignSelf: 'stretch', alignItems: 'stretch' },
      k.name('Filters', k.col({ width: '280px', padding: '24px 20px', gap: '16px', borderRight: `1px solid ${t.line}`, flexShrink: 0 },
        k.row({ alignSelf: 'stretch' }, k.text('Filters', 16, { fontWeight: 700 }), sp(k), k.is('maybe', k.text('Reset', 13, { color: t.primary }))),
        k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('Price', 13, { fontWeight: 600 }),
          k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.name('Input/Min', F({ ph: '$0', style: { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' } }))), k.text('–', 13, { color: t.faint }), k.is('field', k.name('Input/Max', F({ ph: '$1,000', style: { flexGrow: 1, flexBasis: '0px', alignSelf: 'auto' } })))),
          k.text('Average order: $84', 12, { color: t.faint })),
        k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('Order date', 13, { fontWeight: 600 }),
          k.is('field', k.name('Input/Date', F({ ph: 'MM/DD/YYYY', trail: 'calendar' }))), k.is('field', k.name('Input/Date', F({ ph: 'MM/DD/YYYY', trail: 'calendar' })))),
        k.col({ gap: '8px', alignSelf: 'stretch' }, k.text('Status', 13, { fontWeight: 600 }), k.checkbox('Paid', true), k.checkbox('Refunded'), k.checkbox('Disputed')),
        sp(k),
        k.is('button', k.name('Button/Primary', bx(k, 'Apply filters', { h: 38, w: '100%', bg: t.primary, fg: '#ffffff', weight: 600 }))))),
      k.col({ flexGrow: 1, padding: '24px 28px', gap: '14px' },
        k.row({ alignSelf: 'stretch', gap: '12px' }, k.text('Orders', 22, { fontWeight: 700 }), k.text('Showing 0 of 240', 13, { color: t.faint }), sp(k),
          k.is('search', k.name('Search', F({ w: '240px', ph: 'Search by order or email', lead: 'search' }))),
          k.is('button', k.name('Button/Secondary', bx(k, 'Export', { h: 36, size: 13, border: `1px solid ${t.line}`, lead: I.download, isz: 14 })))),
        k.row({ gap: '8px' }, k.text('Active:', 12, { color: t.faint }), ...['Price $500–$1,000', 'Disputed'].map((w) => k.name('Filter pill', bx(k, w, { h: 24, px: 8, r: 999, size: 12, bg: '#eef2ff', fg: '#3730a3', trail: 'x', isz: 12 })))),
        k.col({ alignSelf: 'stretch', borderRadius: '10px', border: `1px solid ${t.line}` },
          k.row({ height: '40px', paddingInline: '16px', gap: '0px', alignSelf: 'stretch', backgroundColor: '#f9fafb', borderBottom: `1px solid ${t.line}` },
            ...['Order', 'Customer', 'Date', 'Status', 'Total'].map((h) => k.row({ flexGrow: 1, flexBasis: '0px' }, k.text(h, 12, { color: t.muted, fontWeight: 600 })))),
          k.name('Empty table', k.col({ height: '260px', gap: '8px', alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center' },
            k.icon('filter', 22, t.faint), k.text('No orders match these filters', 15, { fontWeight: 600 }), k.text('Try widening the price range or clearing the date.', 13, { color: t.muted }),
            k.is('maybe', k.text('Clear all filters', 13, { color: t.primary, fontWeight: 600 })))))));
  });
}

// 13. Account details in view mode: each label sits right above a grey
// read-only box (account ID with a copy icon inside, region, plan, billing
// email, "Last synced 4 min ago", an empty "Recent activity" box), next to
// one real editable field and its Save button.
function accountView() {
  const T: Theme = { ...themes.light, primary: '#0f766e' };
  return frame('Account details — labelled read-only boxes beside one real field', 760, 900, T, (k) => {
    const t = k.t;
    const ro = (value: string, o: { mono?: boolean, copy?: boolean, icon?: string, tag?: string } = {}) => k.name('Read-only', k.row({ height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', backgroundColor: '#f9fafb', border: `1px solid ${t.line}`, alignSelf: 'stretch' },
      o.icon ? k.icon(o.icon, 16, t.faint) : '', k.text(value, 14, { color: t.muted, ...(o.mono ? { fontFamily: MONO, fontSize: '13px' } : {}) }),
      o.tag ? k.name('Badge', bx(k, o.tag, { h: 20, px: 6, r: 4, size: 11, bg: '#ccfbf1', fg: '#115e59', weight: 600 })) : '', k.box({ flexGrow: 1 }),
      o.copy ? k.is('maybe', k.name('Copy', ib(k, 'copy', { box: 24, r: 4, size: 14 }))) : ''));
    const two = (...kids: string[]) => k.row({ gap: '16px', alignSelf: 'stretch', alignItems: 'flex-start' }, ...kids);
    return k.col({ flexGrow: 1, alignSelf: 'stretch', padding: '32px 44px', gap: '18px' },
      k.col({ gap: '4px' }, k.text('Account details', 22, { fontWeight: 700 }), k.text('Only owners can change these. Contact support to move regions.', 14, { color: t.muted })),
      lab(k, 'Display name', k.is('field', k.name('Input', fld(k, { h: 40, ph: 'Acme Inc.' }))), help(k, 'Shown on invoices and invites.')),
      two(lab(k, 'Account ID', ro('acct_1Nf8a2QxZ7', { mono: true, copy: true }), '', true), lab(k, 'Region', ro('eu-central-1 (Frankfurt)', { icon: 'globe' }), '', true)),
      two(lab(k, 'Plan', ro('Business', { tag: 'Annual' }), '', true), lab(k, 'Created', ro('14 Oct 2026', { icon: 'calendar' }), '', true)),
      lab(k, 'Billing email', ro('billing@acme.example', { icon: 'mail' }), help(k, 'Change it under Billing.')),
      lab(k, 'Sync status', ro('Last synced 4 min ago', { icon: I.refresh })),
      lab(k, 'Recent activity', k.name('Empty state', k.row({ height: '40px', paddingInline: '12px', gap: '8px', borderRadius: '8px', backgroundColor: '#f9fafb', border: `1px dashed ${t.line}`, alignSelf: 'stretch' }, k.text('No activity in the last 30 days', 14, { color: t.faint })))),
      k.box({ flexGrow: 1 }),
      k.row({ gap: '10px', alignSelf: 'stretch' }, k.text('Last saved 2 min ago', 12, { color: t.faint }), k.box({ flexGrow: 1 }),
        k.is('button', k.name('Button/Primary', bx(k, 'Save', { h: 38, bg: t.primary, fg: '#ffffff', weight: 600 })))));
  });
}
