// The labelled frames for frame-detect: real-looking screens in five looks, full
// of things that look like buttons and fields but aren't (tags, chips, tabs,
// segments, pages, toasts, tooltips, alerts, list rows, code, chat bubbles).
import { frame, themes } from './detect-kit';

const { light, dark, warm, material, ios } = themes;

export const frames = () => [
  // As on the user's own sign-in screen: rings drawn with inset shadows.
  frame('sign in, dark, rings as shadows', 1440, 900, dark, (k) => k.col({ alignItems: 'center', paddingTop: '248px' },
    k.name('Form', k.col({ width: '320px', gap: '24px' },
      k.name('Heading', k.col({ gap: '16px' },
        k.name('Mark', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '7px', backgroundColor: '#1C1E21', boxShadow: '#FFFFFF1A 0px 0px 0px 1px inset' }, k.box({ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: '#F2F3F5' }))),
        k.col({ gap: '4px' }, k.text('Sign in', 22, { fontWeight: 600 }), k.text('Enter your dashboard password.', 14, { color: k.t.muted })))),
      k.name('Field', k.col({ gap: '8px' },
        k.name('Label row', k.row({ justifyContent: 'space-between' }, k.text('Password', 13, { fontWeight: 500 }), k.text('Forgot password?', 13, { color: k.t.muted }))),
        k.is('password', k.name('Input', k.row({ height: '32px', paddingLeft: '10px', paddingRight: '6px', backgroundColor: '#121417', borderRadius: '6px', boxShadow: '#51A2FF 0px 0px 0px 1px inset, #51A2FF2E 0px 0px 0px 3px' },
          k.name('Caret', k.box({ width: '1px', height: '16px', backgroundColor: '#F2F3F5', flexShrink: 0 })),
          k.name('Spacer', k.box({ flexGrow: 1 })),
          k.is('eye', k.name('Show', k.row({ width: '24px', height: '24px', justifyContent: 'center', borderRadius: '4px', flexShrink: 0 }, k.icon('eye', 16))))))))),
      k.name('Actions', k.row({},
        k.is('button', k.name('Primary', k.row({ flexGrow: 1, height: '32px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#1447E6', boxShadow: '#FFFFFF24 0px 1px 0px inset, #193CB8 0px 0px 0px 1px, #00000066 0px 1px 2px' }, k.text('Sign in', 13, { color: '#FFFFFF', fontWeight: 500 })))))))))),

  frame('sign in, light, placeholders only', 1200, 800, light, (k) => k.col({ alignItems: 'center', paddingTop: '120px' },
    k.col({ width: '360px', gap: '12px' },
      k.text('Welcome back', 28, { fontWeight: 600 }),
      k.text('Sign in to see your orders.', 15, { color: k.t.muted }),
      k.is('email', k.input({ placeholder: 'Email address', lead: 'mail' })),
      k.is('password', k.input({ placeholder: 'Password', lead: 'lock', trail: 'eye', trailBox: true })),
      k.row({ justifyContent: 'space-between' }, k.checkbox('Remember me'), k.text('Forgot password?', 14, { color: k.t.primary })),
      k.is('button', k.primary('Sign in', { w: '360px' })),
      k.row({ gap: '12px' }, k.box({ flexGrow: 1, height: '1px', backgroundColor: k.t.line }), k.text('or', 13, { color: k.t.muted }), k.box({ flexGrow: 1, height: '1px', backgroundColor: k.t.line })),
      k.is('button', k.outline('Continue with Google', { w: '360px', lead: 'globe' })),
      k.row({ justifyContent: 'center', gap: '4px' }, k.text('No account?', 14, { color: k.t.muted }), k.text('Sign up', 14, { color: k.t.primary, fontWeight: 500 }))))),

  frame('sign up, warm, labels and values', 1200, 900, warm, (k) => k.col({ alignItems: 'center', paddingTop: '80px' },
    k.col({ width: '400px', gap: '16px' },
      k.text('Create your account', 30),
      k.labelled('Full name', k.is('field', k.input({ value: 'Jane Cooper' }))),
      k.labelled('Work email', k.is('email', k.input({ value: 'jane@acme.com' }))),
      k.labelled('Password', k.is('password', k.input({ value: '••••••••••', trail: 'eyeOff' })), k.text('At least 8 characters.', 12, { color: k.t.muted })),
      k.checkbox('I agree to the terms', true),
      k.is('button', k.primary('Create account', { w: '400px', h: 44 })),
      k.row({ justifyContent: 'center', gap: '4px' }, k.text('Already have an account?', 14, { color: k.t.muted }), k.text('Log in', 14, { color: k.t.primary }))))),

  frame('material form with chips and a FAB', 1200, 900, material, (k) => k.col({ padding: '48px', gap: '24px', width: '1200px' },
    k.row({ justifyContent: 'space-between' }, k.text('New event', 28), k.is('button', k.primary('Compose', { h: 56, radius: 16, lead: 'plus' }))),
    k.col({ width: '480px', gap: '20px' },
      k.labelled('Title', k.is('field', k.input({ h: 56, radius: 4, value: 'Design review', ring: undefined }))),
      k.col({ gap: '4px' }, k.text('Location', 12, { color: k.t.primary }), k.is('field', k.input({ h: 56, under: true, value: 'Room 4B' }))),
      k.row({ gap: '8px' }, k.chip('Add to calendar', { radius: 8, lead: 'calendar' }), k.chip('Share', { radius: 8 })),
      k.chips(['Work', 'Personal', 'Family'], { radius: 8, selected: 0 }),
      k.row({ gap: '8px', justifyContent: 'flex-end' }, k.is('button', k.soft('Cancel', { radius: 999 })), k.is('button', k.primary('Save', { radius: 999 })))))),

  frame('filters, tags and a table', 1440, 900, light, (k) => k.col({ padding: '32px', gap: '20px' },
    k.row({ justifyContent: 'space-between' }, k.row({ gap: '8px' }, k.text('Invoices', 24, { fontWeight: 600 }), k.tag('Beta', '#7c3aed', '#ede9fe'), k.row({ width: '18px', height: '18px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#ef4444' }, k.text('3', 11, { color: '#fff' }))),
      k.row({ gap: '8px' }, k.is('button', k.outline('Filter', { h: 36, lead: 'filter' })), k.is('button', k.primary('Export', { h: 36, lead: 'upload' })))),
    k.chips(['All', 'Paid', 'Pending', 'Failed'], { selected: 0 }),
    k.row({ gap: '8px' }, k.chip('Design', { trail: 'x', h: 28 }), k.chip('Research', { trail: 'x', h: 28 })),
    k.row({ gap: '8px' }, k.chip('Work', { radius: 6 }), k.chip('Personal', { radius: 6 })),
    k.col({ alignSelf: 'stretch', border: `1px solid ${k.t.line}`, borderRadius: '8px' },
      ...[['INV-1042', 'Acme Corp', '$1,200.00', 'Paid', '#15803d', '#dcfce7'], ['INV-1043', 'Globex', '$640.00', 'Pending', '#b45309', '#fef3c7'], ['INV-1044', 'Initech', '$2,310.00', 'Failed', '#b91c1c', '#fee2e2']].map(([id, who, sum, state, hue, tint]) =>
        k.row({ height: '52px', paddingInline: '16px', gap: '16px', borderBottom: `1px solid ${k.t.line}` }, k.text(id, 14, { width: '120px', color: k.t.muted }), k.text(who, 14, { width: '240px' }), k.text(sum, 14, { width: '160px' }), k.tag(state, hue, tint), k.box({ flexGrow: 1 }), k.text('v2.1', 12, { color: k.t.muted })))),
    k.row({ gap: '8px' }, k.row({ height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: '#111827' }, k.text('New', 11, { color: '#fff', fontWeight: 600 })), k.row({ height: '24px', paddingInline: '10px', borderRadius: '999px', backgroundColor: '#111827' }, k.text('Pro', 12, { color: '#fff' }))))),

  frame('segments, tabs, pages and toggles', 1200, 900, light, (k) => k.col({ padding: '40px', gap: '24px' },
    k.segmented(['Monthly', 'Yearly']),
    k.segmented(['Day', 'Week', 'Month']),
    k.tabs(['Overview', 'Activity', 'Settings']),
    k.row({ padding: '4px', gap: '4px', borderRadius: '10px', backgroundColor: k.t.soft }, ...['All', 'Open', 'Closed', 'Merged'].map((w, i) => k.row({ height: '32px', paddingInline: '14px', justifyContent: 'center', borderRadius: '8px', backgroundColor: i === 1 ? '#fff' : 'transparent' }, k.text(w, 13)))),
    k.row({ gap: '6px' }, ...['Previous', '1', '2', '3', 'Next'].map((w, i) => k.row({ height: '32px', minWidth: '32px', paddingInline: '10px', justifyContent: 'center', borderRadius: '6px', border: `1px solid ${k.t.line}`, backgroundColor: i === 2 ? k.t.text : '#fff' }, k.text(w, 13, { color: i === 2 ? '#fff' : k.t.text })))),
    k.row({ gap: '12px' }, k.toggle(true), k.text('Email me about new orders')),
    k.row({ gap: '12px' }, k.toggle(false), k.text('Weekly summary')),
    k.checkbox('Show archived', true),
    k.row({ gap: '12px', paddingTop: '16px' }, k.is('button', k.ghost('Discard')), k.is('button', k.primary('Save changes'))))),

  frame('dashboard, dark, sidebar and stats', 1440, 900, dark, (k) => k.row({ alignItems: 'stretch', height: '900px' },
    k.col({ width: '240px', padding: '16px', gap: '4px', borderRight: `1px solid ${k.t.line}` },
      k.text('WORKSPACE', 11, { color: k.t.faint, letterSpacing: '0.06em', paddingInline: '10px', paddingBlock: '8px' }),
      ...[['home', 'Home', true], ['bell', 'Inbox', false], ['star', 'Projects', false], ['settings', 'Settings', false]].map(([i, w, on]) =>
        k.row({ height: '34px', gap: '10px', paddingInline: '10px', borderRadius: '6px', backgroundColor: on ? k.t.soft : 'transparent' }, k.icon(i as string, 16, on ? k.t.text : k.t.muted), k.text(w as string, 14, { color: on ? k.t.text : k.t.muted })))),
    k.col({ flexGrow: 1, padding: '24px', gap: '24px' },
      k.row({ justifyContent: 'space-between' }, k.text('Overview', 20, { fontWeight: 600 }),
        k.row({ gap: '8px' },
          k.is('maybe', k.row({ width: '260px', height: '32px', gap: '8px', paddingInline: '10px', borderRadius: '999px', border: `1px solid ${k.t.line}` }, k.icon('search', 14), k.text('Search…', 13, { color: k.t.faint }), k.box({ flexGrow: 1 }), k.row({ height: '20px', paddingInline: '5px', borderRadius: '4px', backgroundColor: k.t.soft }, k.text('⌘K', 11, { color: k.t.muted })))),
          k.is('maybe', k.outline('Last 30 days', { h: 32, trail: 'chevronDown', size: 13 })),
          k.is('button', k.primary('New project', { h: 32, lead: 'plus', size: 13 })),
          k.avatar('PS'))),
      k.row({ gap: '16px' }, ...[['Visitors', '2,131'], ['Pageviews', '11,906'], ['Time per visit', '2m 14s'], ['Bounce rate', '41%']].map(([l, v]) =>
        k.col({ flexGrow: 1, padding: '16px', gap: '6px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.text(l, 13, { color: k.t.muted }), k.text(v, 26, { fontWeight: 600 })))),
      k.row({ gap: '16px' }, ...['$12,400', '$9,870', '$3,120'].map((v) => k.row({ flexGrow: 1, height: '48px', paddingInline: '14px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.text(v, 16)))),
      k.col({ gap: '8px' }, k.text('Recent', 13, { color: k.t.muted }),
        ...['Order #1042 shipped to Leeds', 'Order #1041 delivered'].map((w) => k.row({ alignSelf: 'stretch', height: '44px', paddingInline: '14px', borderRadius: '8px', backgroundColor: k.t.soft }, k.text(w, 14))))))),

  frame('settings, labels beside', 1200, 900, light, (k) => k.col({ padding: '48px', gap: '20px', width: '760px' },
    k.text('Profile', 24, { fontWeight: 600 }),
    ...[['Display name', k.is('field', k.input({ value: 'Pratik', w: '420px' }))], ['Email', k.is('email', k.input({ value: 'p@example.com', w: '420px' }))],
      ['Language', k.input({ value: 'English', trail: 'chevronDown', w: '420px' })], ['Time zone', k.input({ value: 'London (GMT+1)', trail: 'chevronsUpDown', w: '420px' })]].map(([l, f]) =>
      k.row({ gap: '24px' }, k.text(l, 14, { width: '200px', color: k.t.muted, textAlign: 'right' }), f)),
    k.row({ gap: '24px', alignItems: 'flex-start' }, k.text('Bio', 14, { width: '200px', color: k.t.muted, textAlign: 'right' }),
      k.is('maybe', k.col({ width: '420px', height: '96px', padding: '10px 12px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.text('Designer in London.', 14)))),
    k.row({ gap: '12px', justifyContent: 'flex-end' }, k.is('button', k.outline('Cancel')), k.is('button', k.primary('Save'))))),

  frame('copy boxes, code, alerts, toasts, tooltips', 1200, 900, light, (k) => k.col({ padding: '48px', gap: '24px', width: '640px' },
    k.labelled('Share link', k.row({ height: '40px', gap: '8px', paddingLeft: '12px', paddingRight: '4px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.text('https://p-mirror.com/s/8f3k2', 14), k.box({ flexGrow: 1 }), k.is('button', k.soft('Copy', { h: 32 })))),
    k.labelled('Install', k.row({ height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: '#0b1020' }, k.text('npm i pmirror', 13, { color: '#e5e7eb', fontFamily: 'Menlo, monospace' }), k.box({ flexGrow: 1 }), k.icon('copy', 16, '#9ca3af'))),
    k.labelled('API key', k.row({ height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: k.t.soft }, k.text('sk-••••••••••••3f2a', 13, { fontFamily: 'Menlo, monospace' }))),
    k.row({ height: '44px', gap: '10px', paddingInline: '14px', borderRadius: '8px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }, k.icon('info', 16, '#1d4ed8'), k.text('Your trial ends in 3 days.', 14, { color: '#1d4ed8' })),
    k.row({ height: '44px', gap: '10px', paddingInline: '14px', borderRadius: '8px', backgroundColor: '#fffbeb' }, k.text('Payment failed. Check your card details.', 14, { color: '#b45309' })),
    k.row({ height: '44px', gap: '10px', paddingInline: '16px', borderRadius: '10px', backgroundColor: '#111827', alignSelf: 'flex-start' }, k.icon('check', 16, '#4ade80'), k.text('Link copied', 14, { color: '#fff' })),
    k.col({ alignItems: 'center', alignSelf: 'flex-start' }, k.row({ height: '28px', paddingInline: '8px', borderRadius: '6px', backgroundColor: '#111827' }, k.text('Copy link', 12, { color: '#fff' })), k.box({ width: '8px', height: '8px', backgroundColor: '#111827', rotate: '45deg', marginTop: '-4px' })),
    k.is('maybe', k.row({ height: '32px', paddingInline: '10px', borderRadius: '6px', backgroundColor: '#111827', alignSelf: 'flex-start' }, k.text('Copy link', 13, { color: '#fff' }))))),

  frame('pricing', 1440, 900, light, (k) => k.col({ padding: '64px', gap: '32px', alignItems: 'center' },
    k.row({ gap: '12px' }, k.segmented(['Monthly', 'Yearly'], 1), k.tag('Save 20%')),
    k.row({ gap: '24px', alignItems: 'stretch' }, ...[['Hobby', '$0', 'outline', 'Get started'], ['Pro', '$29/mo', 'primary', 'Start free trial'], ['Team', '$99/mo', 'outline', 'Contact sales']].map(([plan, price, style, cta], i) =>
      k.col({ width: '320px', padding: '28px', gap: '16px', borderRadius: '16px', border: `1px solid ${i === 1 ? k.t.primary : k.t.line}` },
        k.row({ justifyContent: 'space-between' }, k.text(plan, 18, { fontWeight: 600 }), i === 1 ? k.row({ height: '24px', paddingInline: '10px', borderRadius: '999px', backgroundColor: k.t.primary }, k.text('Most popular', 12, { color: '#fff' })) : ''),
        k.text(price, 36, { fontWeight: 700 }),
        ...['Unlimited frames', 'Comments', 'Prototypes'].map((f) => k.row({ gap: '8px' }, k.icon('check', 16, k.t.primary), k.text(f))),
        k.is('button', style === 'primary' ? k.primary(cta, { w: '264px' }) : k.outline(cta, { w: '264px' }))))))),

  frame('marketing header, hero and newsletter', 1440, 1000, warm, (k) => k.col({},
    k.row({ height: '72px', paddingInline: '80px', justifyContent: 'space-between' },
      k.row({ gap: '40px' }, k.text('Northwind', 20, { fontWeight: 700 }), k.row({ gap: '28px' }, ...['Product', 'Pricing', 'Customers', 'Docs'].map((w) => k.text(w, 15, { color: k.t.muted })))),
      k.row({ gap: '8px' }, k.is('button', k.ghost('Log in', { h: 40 })), k.is('button', k.primary('Sign up', { h: 40 })))),
    k.col({ alignItems: 'center', gap: '24px', paddingTop: '96px' },
      k.row({ height: '28px', gap: '6px', paddingInline: '12px', borderRadius: '999px', backgroundColor: '#ffedd5' }, k.text('New · Read the changelog', 13, { color: '#c2410c' }), k.icon('arrowRight', 14, '#c2410c')),
      k.text('Reimbursements without spreadsheets', 56, { fontWeight: 700 }),
      k.text('Snap a receipt and get paid back the same week.', 20, { color: k.t.muted }),
      k.row({ gap: '12px' }, k.is('button', k.primary('Get started', { h: 48, size: 16 })), k.is('button', k.outline('Book a demo', { h: 48, size: 16, trail: 'arrowRight' }))),
      k.row({ gap: '8px', paddingTop: '48px' }, k.is('email', k.input({ placeholder: 'you@company.com', w: '320px', h: 44 })), k.is('button', k.primary('Subscribe', { h: 44 })))))),

  frame('dialog', 1200, 800, light, (k) => k.col({ height: '800px', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(17,24,39,0.5)' },
    k.col({ width: '440px', padding: '24px', gap: '12px', borderRadius: '12px', backgroundColor: '#fff' },
      k.row({ justifyContent: 'space-between' }, k.text('Delete project?', 18, { fontWeight: 600 }), k.is('maybe', k.row({ width: '28px', height: '28px', justifyContent: 'center', borderRadius: '6px' }, k.icon('x', 16)))),
      k.text('This removes 24 frames and their comments.', 14, { color: k.t.muted }),
      k.row({ gap: '8px', justifyContent: 'flex-end', paddingTop: '12px' }, k.is('button', k.outline('Cancel', { h: 36 })), k.is('button', k.danger('Delete', { h: 36 })))))),

  frame('cookie banner and empty state', 1200, 900, light, (k) => k.col({ alignItems: 'center', gap: '16px', paddingTop: '160px' },
    k.box({ width: '96px', height: '96px', borderRadius: '24px', backgroundColor: k.t.soft }),
    k.text('No projects yet', 20, { fontWeight: 600 }),
    k.text('Projects keep your frames and comments together.', 14, { color: k.t.muted }),
    k.row({ gap: '12px' }, k.is('button', k.primary('Create project', { lead: 'plus' })), k.text('Learn more', 14, { color: k.t.primary })),
    k.row({ marginTop: '200px', width: '900px', padding: '16px 20px', gap: '16px', borderRadius: '12px', border: `1px solid ${k.t.line}` },
      k.text('We use cookies to keep you signed in.', 14, { flexGrow: 1 }), k.text('Settings', 14, { color: k.t.muted }), k.is('button', k.outline('Reject all', { h: 36 })), k.is('button', k.primary('Accept all', { h: 36 }))))),

  frame('iOS sign in with grouped cells and tab bar', 390, 844, ios, (k) => k.col({ height: '844px', paddingTop: '96px', paddingInline: '16px', gap: '20px' },
    k.text('Sign in', 34, { fontWeight: 700 }),
    k.col({ borderRadius: '12px', backgroundColor: '#fff' },
      k.is('maybe', k.row({ height: '44px', paddingInline: '16px', borderBottom: `0.5px solid ${k.t.line}` }, k.text('Email', 17, { width: '96px' }), k.text('name@example.com', 17, { color: k.t.faint }))),
      k.is('maybe', k.row({ height: '44px', paddingInline: '16px' }, k.text('Password', 17, { width: '96px' }), k.text('Required', 17, { color: k.t.faint })))),
    k.is('button', k.primary('Continue', { h: 50, radius: 12, size: 17, weight: 600, w: '358px' })),
    k.is('button', k.row({ height: '50px', width: '358px', gap: '8px', justifyContent: 'center', borderRadius: '12px', backgroundColor: '#000' }, k.text('Continue with Apple', 17, { color: '#fff', fontWeight: 600 }))),
    k.box({ flexGrow: 1 }),
    k.row({ height: '83px', justifyContent: 'space-around', borderTop: `0.5px solid ${k.t.line}`, backgroundColor: '#f9f9f9', marginInline: '-16px' },
      ...[['home', 'Home'], ['search', 'Search'], ['user', 'Profile']].map(([i, w], n) => k.col({ alignItems: 'center', gap: '2px', width: '80px' }, k.icon(i, 24, n === 0 ? k.t.primary : k.t.muted), k.text(w, 10, { color: n === 0 ? k.t.primary : k.t.muted })))))),

  frame('iOS list with search and segments', 390, 844, ios, (k) => k.col({ paddingTop: '60px', paddingInline: '16px', gap: '12px' },
    k.row({ justifyContent: 'space-between' }, k.text('Notes', 34, { fontWeight: 700 }), k.text('Edit', 17, { color: k.t.primary })),
    k.is('search', k.row({ height: '36px', gap: '6px', paddingInline: '8px', borderRadius: '10px', backgroundColor: '#e3e3e8', alignSelf: 'stretch' }, k.icon('search', 16, k.t.muted), k.text('Search', 17, { color: k.t.muted }))),
    k.segmented(['All', 'Shared']),
    k.col({ borderRadius: '12px', backgroundColor: '#fff' }, ...['Groceries', 'Trip to Lisbon', 'Book list', 'Gift ideas'].map((w) =>
      k.row({ height: '44px', paddingInline: '16px', justifyContent: 'space-between', borderBottom: `0.5px solid ${k.t.line}` }, k.text(w, 17), k.icon('chevronRight', 16, k.t.faint)))))),

  frame('chat, dark', 1200, 900, dark, (k) => k.col({ height: '900px', padding: '24px', gap: '6px' },
    k.text('Maya', 12, { color: k.t.muted }),
    k.row({ alignSelf: 'flex-start', height: '36px', paddingInline: '14px', borderRadius: '18px 18px 18px 4px', backgroundColor: k.t.soft }, k.text('Can you send the deck before the call?', 14)),
    k.row({ alignSelf: 'flex-start', height: '36px', paddingInline: '14px', borderRadius: '4px 18px 18px 18px', backgroundColor: k.t.soft }, k.text('The one with the new pricing', 14)),
    k.text('Leo', 12, { color: k.t.muted, paddingTop: '10px' }),
    k.row({ alignSelf: 'flex-start', height: '36px', paddingInline: '14px', borderRadius: '18px', backgroundColor: k.t.soft }, k.text('Sending it now, give me a minute', 14)),
    k.row({ gap: '6px' }, k.row({ height: '24px', paddingInline: '8px', gap: '4px', borderRadius: '999px', border: `1px solid ${k.t.line}` }, k.text('👍', 12), k.text('3', 12, { color: k.t.muted }))),
    k.box({ flexGrow: 1 }),
    k.is('field', k.row({ height: '48px', gap: '10px', paddingInline: '14px', borderRadius: '12px', border: `1px solid ${k.t.line}`, backgroundColor: k.t.field },
      k.icon('plus', 18), k.text('Message #design', 14, { color: k.t.faint }), k.box({ flexGrow: 1 }), k.icon('send', 18))))),

  frame('issue tracker, dark', 1440, 900, dark, (k) => k.col({ padding: '20px', gap: '12px' },
    k.row({ justifyContent: 'space-between' },
      k.row({ gap: '8px' }, k.text('Issues', 16, { fontWeight: 600 }), k.chip('Assignee: me', { trail: 'x', h: 26, radius: 6 }), k.chip('Priority: high', { trail: 'x', h: 26, radius: 6 })),
      k.is('button', k.primary('New issue', { h: 28, size: 13, lead: 'plus' }))),
    k.col({}, ...[['ENG-142', 'Fix caret in password field', 'Bug', '#f87171', 'rgba(248,113,113,0.15)'], ['ENG-143', 'Prototype links on Sonnet', 'Feature', '#a78bfa', 'rgba(167,139,250,0.15)'], ['ENG-144', 'Outline for agents', 'Improvement', '#60a5fa', 'rgba(96,165,250,0.15)']].map(([id, title, label, hue, tint]) =>
      k.row({ height: '40px', gap: '12px', paddingInline: '12px', borderBottom: `1px solid ${k.t.line}` }, k.icon('info', 14), k.text(id, 13, { color: k.t.muted, width: '72px', fontFamily: 'Menlo, monospace' }), k.text(title, 13, { flexGrow: 1 }), k.tag(label, hue, tint, { radius: 6 }), k.avatar('ML', 22)))))),

  frame('product page', 1440, 1000, light, (k) => k.row({ padding: '48px', gap: '48px', alignItems: 'flex-start' },
    k.box({ width: '600px', height: '600px', borderRadius: '16px', backgroundColor: k.t.soft }),
    k.col({ width: '480px', gap: '16px' },
      k.tag('Free shipping', '#1d4ed8', '#dbeafe'),
      k.text('Trail runner 2', 32, { fontWeight: 600 }),
      k.row({ gap: '8px' }, ...[1, 2, 3, 4, 5].map(() => k.icon('star', 16, '#f59e0b')), k.text('(128 reviews)', 14, { color: k.t.muted })),
      k.text('$129.00', 24),
      k.row({ gap: '8px' }, ...['S', 'M', 'L', 'XL'].map((s, i) => k.row({ width: '48px', height: '40px', justifyContent: 'center', borderRadius: '8px', border: `1px solid ${i === 1 ? k.t.text : k.t.line}` }, k.text(s, 14)))),
      k.row({ gap: '8px' }, ...['#111827', '#2563eb', '#dc2626'].map((c) => k.box({ width: '28px', height: '28px', borderRadius: '999px', backgroundColor: c }))),
      k.row({ width: '120px', height: '40px', justifyContent: 'space-between', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.text('−', 16), k.text('1', 14), k.text('+', 16)),
      k.is('button', k.primary('Add to cart', { h: 48, w: '480px', size: 16 })),
      k.is('button', k.outline('Buy now', { h: 48, w: '480px', size: 16 })),
      k.row({ gap: '8px' }, k.is('field', k.input({ placeholder: 'Discount code', w: '360px' })), k.is('button', k.outline('Apply')))))),

  frame('search results', 1440, 900, light, (k) => k.col({ padding: '32px', gap: '20px' },
    k.row({ gap: '8px' }, k.is('search', k.input({ value: 'running shoes', lead: 'search', trail: 'x', w: '560px', h: 44 })), k.is('button', k.primary('Search', { h: 44 }))),
    k.row({ justifyContent: 'space-between', width: '1100px' }, k.text('248 results', 14, { color: k.t.muted }), k.is('maybe', k.row({ height: '36px', gap: '6px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.text('Sort: Featured', 14), k.icon('chevronDown', 14)))),
    k.chips(['Men', 'Women', 'Trail', 'Road', 'Waterproof'], { h: 30, wrap: true }),
    k.row({ gap: '16px' }, ...['Trail runner 2', 'Road racer', 'Summit pro'].map((w) => k.col({ width: '260px', gap: '8px' }, k.box({ height: '200px', borderRadius: '12px', backgroundColor: k.t.soft }), k.text(w, 15), k.text('$129', 14, { color: k.t.muted })))))),

  // Paper's own way of drawing: a shape behind the words, laid out by hand.
  frame('drawn by hand, absolute positions', 800, 600, light, (k) => k.box({ position: 'relative', width: '800px', height: '600px' },
    k.text('Your email', 13, { position: 'absolute', left: '80px', top: '96px', fontWeight: 500 }),
    k.is('email', k.box({ position: 'absolute', left: '80px', top: '120px', width: '320px', height: '40px' },
      k.box({ position: 'absolute', left: '0px', top: '0px', width: '320px', height: '40px', borderRadius: '8px', border: `1px solid ${k.t.line}` }),
      k.text('you@example.com', 14, { position: 'absolute', left: '12px', top: '10px', color: k.t.faint }))),
    k.is('button', k.box({ position: 'absolute', left: '80px', top: '180px', width: '320px', height: '40px' },
      k.box({ position: 'absolute', left: '0px', top: '0px', width: '320px', height: '40px', borderRadius: '8px', backgroundColor: k.t.primary }),
      k.text('Continue', 14, { position: 'absolute', left: '0px', top: '10px', width: '320px', textAlign: 'center', color: '#fff', fontWeight: 500 }))),
    k.box({ position: 'absolute', left: '80px', top: '260px', width: '96px', height: '24px', borderRadius: '999px', backgroundColor: '#dcfce7' }),
    k.text('Verified', 12, { position: 'absolute', left: '80px', top: '264px', width: '96px', textAlign: 'center', color: '#15803d' }))),

  frame('gradients and glass', 1200, 800, dark, (k) => k.col({ height: '800px', padding: '64px', gap: '24px', backgroundImage: 'linear-gradient(135deg, #1e1b4b, #0f172a)' },
    k.is('button', k.row({ alignSelf: 'flex-start', height: '44px', paddingInline: '20px', justifyContent: 'center', borderRadius: '10px', backgroundImage: 'linear-gradient(90deg, #8b5cf6, #ec4899)' }, k.text('Upgrade to Pro', 15, { color: '#fff', fontWeight: 600 }))),
    k.is('button', k.row({ alignSelf: 'flex-start', height: '44px', gap: '8px', paddingInline: '18px', justifyContent: 'center', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.12)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)' }, k.icon('play', 14, '#fff'), k.text('Watch the film', 15, { color: '#fff' }))),
    k.row({ alignSelf: 'flex-start', height: '24px', paddingInline: '10px', borderRadius: '999px', backgroundColor: 'rgba(139,92,246,0.2)' }, k.text('Limited offer', 12, { color: '#c4b5fd' })))),

  frame('other languages', 1200, 800, light, (k) => k.col({ alignItems: 'center', paddingTop: '120px' },
    k.col({ width: '360px', gap: '14px' },
      k.text('Connexion', 28),
      k.labelled('Adresse e-mail', k.is('email', k.input({ placeholder: 'nom@exemple.fr' }))),
      k.labelled('Mot de passe', k.is('password', k.input({ value: '••••••••', trail: 'eye' }))),
      k.is('button', k.primary('Se connecter', { w: '360px' })),
      k.text('Mot de passe oublié ?', 14, { color: k.t.primary })))),

  frame('disabled and loading', 1200, 800, light, (k) => k.col({ padding: '64px', gap: '16px', width: '480px' },
    k.labelled('Team name', k.is('field', k.input({ value: 'Northwind' }))),
    k.box({ opacity: 0.5, alignSelf: 'stretch' }, k.labelled('Plan', k.input({ value: 'Pro (managed by your admin)' }))),
    k.row({ gap: '8px' }, k.box({ opacity: 0.45 }, k.primary('Delete team')), k.is('button', k.primary('Saving…', { lead: 'spinner' }))))),

  frame('dates and menus', 1200, 900, light, (k) => k.row({ padding: '48px', gap: '48px', alignItems: 'flex-start' },
    k.col({ width: '320px', gap: '16px' },
      k.labelled('Start date', k.is('field', k.input({ placeholder: 'MM/DD/YYYY', trail: 'calendar' }))),
      k.labelled('Time', k.input({ value: '09:30', trail: 'chevronDown' })),
      k.row({ gap: '4px', flexWrap: 'wrap', width: '308px' }, ...Array.from({ length: 14 }, (_, i) => k.row({ width: '40px', height: '40px', justifyContent: 'center', borderRadius: '8px', backgroundColor: i === 4 ? k.t.primary : 'transparent' }, k.text(String(i + 1), 14, { color: i === 4 ? '#fff' : k.t.text }))))),
    k.col({ width: '220px', padding: '6px', borderRadius: '10px', border: `1px solid ${k.t.line}`, backgroundColor: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' },
      ...['Edit', 'Duplicate', 'Archive', 'Delete'].map((w, i) => k.row({ height: '32px', paddingInline: '10px', borderRadius: '6px', backgroundColor: i === 0 ? k.t.soft : 'transparent' }, k.text(w, 14, { color: i === 3 ? '#dc2626' : k.t.text })))),
    k.col({ width: '520px', borderRadius: '12px', border: `1px solid ${k.t.line}` },
      k.is('search', k.row({ height: '48px', gap: '10px', paddingInline: '14px', borderBottom: `1px solid ${k.t.line}` }, k.icon('search', 16), k.text('Type a command or search…', 15, { color: k.t.faint }))),
      ...['New frame', 'Open file', 'Share'].map((w) => k.row({ height: '40px', paddingInline: '14px', justifyContent: 'space-between' }, k.text(w, 14), k.row({ height: '20px', paddingInline: '6px', borderRadius: '4px', backgroundColor: k.t.soft }, k.text('⌘N', 11, { color: k.t.muted }))))))),

  frame('summary with read-only values', 1200, 800, light, (k) => k.col({ padding: '48px', gap: '16px', width: '520px' },
    k.text('Billing', 20, { fontWeight: 600 }),
    k.labelled('Plan', k.is('maybe', k.row({ height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: k.t.soft }, k.text('Pro · $20 a month', 14)))),
    k.labelled('Billing email', k.is('maybe', k.row({ height: '40px', paddingInline: '12px', borderRadius: '8px', backgroundColor: k.t.soft }, k.text('billing@acme.com', 14)))),
    k.is('button', k.outline('Change plan', { h: 36 })))),

  frame('profile with tags and follow', 1200, 800, light, (k) => k.col({ padding: '48px', gap: '16px', width: '640px' },
    k.row({ gap: '16px' }, k.avatar('JC', 64), k.col({ gap: '4px' }, k.text('Jane Cooper', 22, { fontWeight: 600 }), k.text('Product designer · London', 14, { color: k.t.muted }))),
    k.row({ gap: '8px' }, k.is('button', k.row({ height: '32px', paddingInline: '16px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#111827' }, k.text('Follow', 14, { color: '#fff', fontWeight: 600 }))), k.is('button', k.outline('Message', { h: 32, radius: 999 })), k.tag('Open to work')),
    k.row({ gap: '8px', flexWrap: 'wrap' }, ...['Figma', 'Prototyping', 'Design systems', 'Research', 'Motion', 'Accessibility', 'Writing'].map((w) => k.row({ height: '28px', paddingInline: '12px', borderRadius: '999px', border: `1px solid ${k.t.line}` }, k.text(w, 13)))),
    k.row({ gap: '8px' }, ...['Share profile', 'Copy link', 'Report'].map((w) => k.chip(w, { radius: 8 }))))),

  frame('grey sentences in boxes', 1200, 900, light, (k) => k.col({ padding: '48px', gap: '20px', width: '720px' },
    k.text('Activity', 13, { color: k.t.muted }),
    k.row({ alignSelf: 'stretch', height: '44px', gap: '10px', paddingInline: '14px', borderRadius: '8px', border: `1px solid ${k.t.line}` }, k.icon('info', 16), k.text('Changes are saved automatically.', 14, { color: k.t.muted })),
    k.row({ alignSelf: 'stretch', height: '48px', paddingInline: '16px', borderRadius: '8px', backgroundColor: k.t.soft }, k.text('No results for this filter', 14, { color: k.t.muted })),
    k.col({ alignSelf: 'stretch', height: '120px', alignItems: 'center', justifyContent: 'center', borderRadius: '12px', border: `1px dashed ${k.t.line}` }, k.text('Drop files here', 14, { color: k.t.muted })),
    k.text('Results', 13, { color: k.t.muted }),
    k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '12px', borderRadius: '6px', border: `1px solid ${k.t.line}` }, k.text('Showing 1–20 of 248', 13, { color: k.t.muted })),
    k.row({ alignSelf: 'stretch', height: '40px', paddingInline: '12px', borderTop: `1px solid ${k.t.line}`, borderBottom: `1px solid ${k.t.line}` }, k.text('Last synced 2 minutes ago', 13, { color: k.t.muted })),
    k.labelled('Note', k.is('field', k.input({ placeholder: 'Add a note…' }))))),

  // An app's top bar: a line under it, a title, and a search box at its end.
  // The bar isn't a field with the search box as its end; the search box is one.
  frame('top bars with a title and a search box', 1200, 600, light, (k) => k.col({ alignSelf: 'stretch' },
    k.row({ alignSelf: 'stretch', height: '56px', paddingInline: '24px', gap: '12px', borderBottom: `1px solid ${k.t.line}` },
      k.text('Projects', 16, { fontWeight: 600 }), k.box({ flexGrow: 1 }),
      k.is('search', k.row({ width: '220px', height: '34px', gap: '8px', paddingInline: '12px', borderRadius: '8px', border: '1px solid transparent', backgroundColor: k.t.soft, flexShrink: 0 }, k.icon('search', 16), k.text('Search', 14, { color: k.t.faint })))),
    k.row({ alignSelf: 'stretch', height: '60px', paddingInline: '24px', gap: '12px', borderBottom: `1px solid ${k.t.line}` },
      k.text('Inbox', 18), k.box({ flexGrow: 1 }),
      k.is('search', k.row({ width: '260px', height: '36px', gap: '8px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${k.t.line}`, flexShrink: 0 }, k.icon('search', 16), k.text('acme', 14)))),
    k.col({ padding: '32px', gap: '16px', width: '480px' },
      k.labelled('Project name', k.is('field', k.input({ under: true, value: 'Website redesign' })))))),

  // Read-only "label over value" tiles, tinted with no line under them, beside
  // Material filled fields, whose line and theme-coloured label make them fields.
  frame('read-only tiles and filled fields', 1200, 800, material, (k) => {
    const filled = (label: string, value: string, ph = false) => k.col({ height: '56px', paddingInline: '16px', justifyContent: 'center', gap: '2px', borderRadius: '4px 4px 0 0', backgroundColor: '#e7e0ec', borderBottom: `2px solid ${k.t.primary}`, alignSelf: 'stretch', flexShrink: 0 },
      k.text(label, 12, { color: k.t.primary }), k.text(value, 16, { color: ph ? k.t.faint : k.t.text }));
    const tile = (label: string, value: string, fill: string) => k.col({ height: '56px', paddingInline: '16px', justifyContent: 'center', gap: '2px', borderRadius: '4px', backgroundColor: fill, alignSelf: 'stretch', flexShrink: 0 },
      k.text(label, 12, { color: k.t.muted }), k.text(value, 16));
    return k.col({ padding: '48px', gap: '20px', width: '560px' },
      k.text('Your order', 24),
      tile('Delivery estimate', 'Thursday, 10 December', '#f3edf7'),
      tile('Paid with', 'Visa ending 4242', '#eef2ff'),
      tile('Order number', 'NW-20418', '#f4f4f5'),
      k.is('email', filled('Email', 'ana@northwind.co')),
      k.is('field', filled('Full name', 'e.g. Ana Martins', true)));
  }),

  // A bar that says what was searched for, with a magnifier: a summary, not a
  // search. The search above it is one.
  frame('results bars with a magnifier', 1200, 700, light, (k) => k.col({ padding: '32px', gap: '16px', width: '760px' },
    k.is('search', k.input({ lead: 'search', value: 'running shoes' })),
    k.row({ alignSelf: 'stretch', height: '44px', gap: '10px', paddingInline: '14px', borderRadius: '8px', backgroundColor: k.t.soft },
      k.icon('search', 16), k.text('Results for “running shoes” in Sport', 14), k.box({ flexGrow: 1 }), k.text('248 items', 14, { color: k.t.muted })),
    k.row({ alignSelf: 'stretch', height: '44px', gap: '10px', paddingInline: '14px', borderRadius: '8px', backgroundColor: k.t.soft },
      k.icon('search', 16), k.text('Showing 248 results for “running shoes”', 14)),
    k.row({ alignSelf: 'stretch', height: '40px', gap: '10px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${k.t.line}` },
      k.icon('search', 16), k.text('Results for running shoes in Sport', 14)))),

  // Controls drawn switched off stay as drawn, also when named: faded, washed
  // out, grey on grey, or named so. A loading button, a little faded, works.
  frame('switched off, named or not', 1200, 800, light, (k) => k.col({ padding: '48px', gap: '16px', width: '520px' },
    k.labelled('Billing email', k.is('email', k.input({ value: 'billing@northwind.co', lead: 'mail' }))),
    k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Plan', 13, { fontWeight: 500, color: k.t.faint }),
      k.name('Input/Disabled', k.row({ height: '40px', gap: '8px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${k.t.line}`, backgroundColor: '#f9fafb', opacity: 0.7, alignSelf: 'stretch' }, k.text('Pro (annual)', 14, { color: k.t.faint }), k.box({ flexGrow: 1 }), k.icon('lock', 16)))),
    k.col({ gap: '6px', alignSelf: 'stretch' }, k.text('Workspace', 13, { fontWeight: 500 }),
      k.name('Input', k.box({ opacity: 0.7, alignSelf: 'stretch', display: 'flex' }, k.input({ value: 'northwind' })))),
    k.row({ gap: '10px' },
      k.name('Button/Primary', k.row({ height: '40px', paddingInline: '16px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#93c5fd', flexShrink: 0 }, k.text('Upgrade to Business', 14, { color: '#ffffff', fontWeight: 600 }))),
      k.name('Button', k.row({ height: '40px', paddingInline: '16px', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb', flexShrink: 0 }, k.text('Send invite', 14, { color: '#9ca3af', fontWeight: 500 }))),
      // Only its name says so: without names, it's a button like any.
      k.is('maybe', k.name('Button/Disabled', k.primary('Export')))),
    k.row({ gap: '10px' },
      k.is('button', k.name('Button/Secondary', k.outline('Cancel'))),
      k.is('button', k.row({ height: '40px', gap: '8px', paddingInline: '16px', justifyContent: 'center', borderRadius: '8px', backgroundColor: k.t.primary, opacity: 0.85, flexShrink: 0 }, k.icon('spinner', 16, '#ffffff'), k.text('Save', 14, { color: '#ffffff', fontWeight: 500 })))))),

  // Material's outlined fields: the label sits on the top line, on a patch of
  // the page that cuts it. A plan row with a bold badge on its line isn't one.
  frame('labels on the top line', 1200, 700, material, (k) => {
    const notched = (label: string, value: string) => k.box({ position: 'relative', height: '56px', alignSelf: 'stretch', flexShrink: 0 },
      k.row({ height: '56px', paddingInline: '16px', borderRadius: '4px', border: `1px solid ${k.t.line}` }, k.text(value, 16)),
      k.box({ position: 'absolute', left: '12px', top: '-9px', paddingInline: '4px', backgroundColor: k.t.bg }, k.text(label, 12, { color: k.t.muted })));
    return k.col({ padding: '48px', gap: '24px', width: '520px' },
      k.text('Shipping address', 24),
      k.is('field', notched('Street address', '221B Baker Street')),
      k.is('field', notched('City', 'London')),
      k.box({ position: 'relative', height: '56px', alignSelf: 'stretch', flexShrink: 0 },
        k.row({ height: '56px', paddingInline: '16px', borderRadius: '8px', border: `1px solid ${k.t.primary}` }, k.text('Team plan, £12 a seat', 16)),
        k.box({ position: 'absolute', left: '12px', top: '-10px', paddingInline: '6px', borderRadius: '4px', backgroundColor: k.t.primary }, k.text('Popular', 12, { color: '#ffffff', fontWeight: 600 }))));
  }),

  // A dialog over a dimmed page: the page's buttons, named or not, are under
  // the dimmed layer, so they stay as drawn. The dialog's work.
  frame('buttons under a dimmed modal', 1000, 700, light, (k) => k.box({ position: 'relative', width: '1000px', height: '700px' },
    k.col({ position: 'absolute', left: '0px', top: '0px', width: '1000px', height: '700px', padding: '32px', gap: '12px' },
      k.row({ gap: '12px' }, k.text('Repositories', 24, { fontWeight: 600 }), k.box({ flexGrow: 1 }), k.name('Button', k.primary('New repository'))),
      ...['acme/web', 'acme/api', 'acme/docs'].map((w) => k.row({ alignSelf: 'stretch', height: '56px', paddingInline: '16px', gap: '12px', borderBottom: `1px solid ${k.t.line}` }, k.text(w, 15, { fontWeight: 500 }), k.box({ flexGrow: 1 }), k.name('Button', k.outline('Open', { h: 32 }))))),
    k.box({ position: 'absolute', left: '0px', top: '0px', width: '1000px', height: '700px', backgroundColor: 'rgba(15,23,42,0.5)' }),
    k.col({ position: 'absolute', left: '280px', top: '170px', width: '440px', padding: '24px', gap: '16px', borderRadius: '14px', backgroundColor: '#ffffff', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' },
      k.text('Delete acme/web?', 18, { fontWeight: 700 }),
      k.labelled('Type acme/web to confirm', k.is('field', k.input({ placeholder: 'acme/web' }))),
      k.row({ gap: '8px', justifyContent: 'flex-end' }, k.is('button', k.name('Button', k.outline('Cancel'))), k.is('button', k.name('Button', k.danger('Delete repository'))))))),
  // Grey words in a box beside a real field: a link to copy, a note, a strip
  // about the plan. None asks for anything, so none is a field. A box of grey
  // words with a button right after it is a form of one line, and is one.
  frame('grey words in boxes, beside a real field', 1200, 800, light, (k) => {
    const link = '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />';
    return k.col({ padding: '48px', gap: '16px', width: '560px' },
      k.text('Share “Q3 review”', 22, { fontWeight: 600 }),
      k.labelled('Invite by email', k.row({ gap: '10px', alignSelf: 'stretch' }, k.is('email', k.input({ placeholder: 'name@company.com', w: '360px' })), k.is('button', k.primary('Invite')))),
      k.row({ gap: '8px', alignSelf: 'stretch' },
        k.name('Share link', k.row({ height: '40px', gap: '8px', paddingInline: '12px', borderRadius: '8px', backgroundColor: k.t.soft, flexGrow: 1 }, k.icon(link, 16), k.text('https://deck.to/s/q3-review', 14, { color: k.t.muted }))),
        k.is('maybe', k.outline('Copy link', { lead: 'copy' }))),
      k.name('Info box', k.row({ height: '40px', gap: '8px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${k.t.line}`, backgroundColor: '#ffffff', alignSelf: 'stretch' },
        k.text('Anyone with the link can view', 14, { color: k.t.faint }), k.box({ flexGrow: 1 }), k.icon('info', 16, k.t.faint))),
      k.row({ height: '30px', paddingInline: '12px', borderRadius: '999px', backgroundColor: k.t.soft, alignSelf: 'flex-start' }, k.text('Viewers can leave comments', 13, { color: '#374151', fontWeight: 500 })),
      k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('field', k.input({ placeholder: 'Paste a Paper link', w: '360px' })), k.is('button', k.outline('Import'))),
      k.labelled('Team', k.is('field', k.input({ placeholder: 'Company name' }))));
  }),

  // A place on a photo, in a glass pill, and a picker named so, by a field
  // and a button: neither is a field.
  frame('a trip search over a photo', 1200, 700, light, (k) => {
    const pin = '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />';
    return k.col({ alignSelf: 'stretch', flexGrow: 1, padding: '56px', gap: '20px', backgroundColor: '#1e293b', backgroundImage: 'linear-gradient(160deg, #0f766e 0%, #155e75 45%, #1e293b 100%)' },
      k.name('Pill', k.row({ height: '30px', gap: '6px', paddingInline: '12px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'flex-start' },
        k.icon(pin, 13, '#ffffff'), k.text('Madeira · Portugal', 13, { color: '#ffffff' }))),
      k.text('Islands worth the flight', 40, { color: '#ffffff', fontWeight: 700 }),
      k.name('Search bar', k.row({ gap: '4px', padding: '4px', borderRadius: '12px', backgroundColor: '#ffffff', alignSelf: 'flex-start' },
        k.is('field', k.name('Input/Destination', k.input({ placeholder: 'Where to?', lead: pin, w: '300px', h: 48 }))),
        k.name('DatePicker', k.row({ width: '260px', height: '48px', gap: '8px', paddingInline: '12px', borderRadius: '8px', backgroundColor: '#f3f4f6', flexShrink: 0 },
          k.icon('calendar', 16), k.text('Sat, Mar 14 — Tue, Mar 17', 14))),
        k.is('button', k.name('Button/Search', k.primary('Search', { h: 48 }))))));
  }),

  // A board with dashed rows to add a card: buttons or nothing, never fields.
  // The card being written below is a field.
  frame('a board with dashed add rows', 1200, 760, light, (k) => {
    const card = (title: string) => k.col({ padding: '12px', borderRadius: '8px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.12)', alignSelf: 'stretch' }, k.text(title, 14));
    const column = (title: string, ...rows: string[]) => k.col({ width: '280px', padding: '10px', gap: '8px', borderRadius: '12px', backgroundColor: '#f1f2f4', flexShrink: 0 }, k.text(title, 14, { fontWeight: 600 }), ...rows);
    const add = (words: string) => k.is('button', k.row({ height: '36px', gap: '6px', paddingInline: '8px', borderRadius: '6px', border: '1px dashed #c1c7d0', alignSelf: 'stretch' }, k.icon('plus', 14), k.text(words, 13, { color: k.t.muted })));
    return k.col({ padding: '32px', gap: '20px' },
      k.row({ gap: '12px', width: '1136px' }, k.text('Launch board', 22, { fontWeight: 700 }), k.box({ flexGrow: 1 }),
        k.is('search', k.input({ placeholder: 'Search cards', lead: 'search', w: '260px' })), k.is('button', k.primary('Share'))),
      k.row({ gap: '16px', alignItems: 'flex-start' },
        column('To do', card('Write the launch post'), card('Record the demo'), add('Add a card')),
        column('Doing', card('Fix the pin outline'), add('Add card')),
        column('Done', card('Ship the comments'),
          k.is('field', k.input({ placeholder: 'Enter a title for this card…' })),
          k.row({ gap: '8px' }, k.is('button', k.primary('Add card')), k.icon('x', 16)))));
  }),

  // Buttons with just an icon, where one is: a back arrow at the top left, a
  // toolbar, a filter after a field, a heart beside a button, a button floating
  // at the side. Icons that aren't: a quick action's circle over its words, a
  // feature's tinted tile, a list's grey tiles, an info row's, a view toggle in
  // its track, a status tick, pins on a map, an avatar before a field and a
  // select's chevron box.
  frame('buttons with just an icon, and icons that aren’t', 1200, 900, light, (k) => {
    const { t } = k;
    const ringed = (ic: string, size: number, radius = 999, style: object = {}, color = t.text) => k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: `${radius}px`, border: `1px solid ${t.line}`, backgroundColor: t.field, flexShrink: 0, ...style }, k.icon(ic, 16, color));
    const tile = (ic: string, bg: string, fg: string, size = 40) => k.row({ width: `${size}px`, height: `${size}px`, justifyContent: 'center', borderRadius: '10px', backgroundColor: bg, flexShrink: 0 }, k.icon(ic, 18, fg));
    const grid = '<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" />';
    const pin = (left: number, top: number, bg: string) => k.row({ position: 'absolute', left: `${left}px`, top: `${top}px`, width: '36px', height: '36px', justifyContent: 'center', borderRadius: '999px', backgroundColor: bg, border: '2px solid #ffffff', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }, k.icon('star', 16, '#ffffff'));
    return k.box({ position: 'relative', width: '1200px', height: '900px' }, k.row({ padding: '32px', gap: '48px', alignItems: 'flex-start' },
      k.col({ gap: '24px', width: '520px', flexShrink: 0 },
        k.row({ gap: '12px', alignSelf: 'stretch' }, k.is('button', ringed('arrowLeft', 40)), k.text('Order #4821', 20, { fontWeight: 600 }), k.box({ flexGrow: 1 }), k.is('maybe', ringed('bell', 40))),
        k.row({ gap: '6px' }, k.is('button', ringed('trash', 32, 6)), k.is('button', ringed('upload', 32, 6)), k.is('button', ringed('copy', 32, 6)), k.text('3 selected', 13, { color: t.muted, paddingLeft: '8px' })),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('search', k.input({ placeholder: 'Search orders', lead: 'search', w: '400px' })), k.is('button', ringed('filter', 40, 8))),
        k.row({ gap: '8px' }, k.is('button', k.primary('Add to bag', { h: 48, w: '240px' })), k.is('button', ringed('heart', 48, 8))),
        k.row({ gap: '8px', alignSelf: 'stretch' }, k.is('maybe', k.input({ placeholder: 'Quantity', w: '200px' })), ringed('chevronDown', 40, 8)),
        k.row({ gap: '10px', alignSelf: 'stretch' }, ringed('user', 36), k.is('field', k.input({ placeholder: 'Write a comment…', w: '340px' })), k.is('button', k.primary('Post'))),
        k.row({ justifyContent: 'space-between', alignSelf: 'stretch' }, ...[['send', 'Send'], ['upload', 'Request'], ['copy', 'Split'], ['more', 'More']].map(([ic, w]) =>
          k.is('maybe', k.col({ alignItems: 'center', gap: '8px', width: '72px' }, ringed(ic, 52, 999, {}, t.primary), k.text(w, 12, { fontWeight: 500 }))))),
        k.row({ gap: '12px' }, k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#16a34a', flexShrink: 0 }, k.icon('check', 16, '#ffffff')), k.text('Paid on 2 March', 14))),
      k.col({ gap: '20px', width: '560px', flexShrink: 0 },
        k.row({ gap: '12px', alignSelf: 'stretch' }, ...[['star', 'Favourites'], ['bell', 'Alerts'], ['globe', 'Worldwide']].map(([ic, w]) =>
          k.col({ gap: '10px', padding: '16px', borderRadius: '12px', border: `1px solid ${t.line}`, flexGrow: 1 }, tile(ic, '#dbeafe', '#2563eb', 44), k.text(w, 15, { fontWeight: 600 })))),
        k.col({ alignSelf: 'stretch' }, ...[['home', 'Home address'], ['mail', 'Email receipts'], ['lock', 'Privacy']].map(([ic, w]) =>
          k.row({ height: '56px', gap: '12px', alignSelf: 'stretch' }, tile(ic, t.soft, t.text), k.text(w, 15)))),
        ...[['calendar', 'Thursday, 18 March', '9:00 – 18:00'], ['home', 'Fort Mason Center', '2 Marina Blvd']].map(([ic, a, b]) =>
          k.row({ gap: '12px' }, ringed(ic, 40, 10), k.col({ gap: '2px' }, k.text(a, 14, { fontWeight: 500 }), k.text(b, 13, { color: t.muted })))),
        k.row({ padding: '3px', gap: '2px', borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'flex-start' },
          k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px', backgroundColor: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.15)' }, k.icon(grid, 16, t.text)),
          k.row({ width: '32px', height: '32px', justifyContent: 'center', borderRadius: '6px' }, k.icon('menu', 16, t.muted))),
        k.box({ position: 'relative', width: '560px', height: '260px', borderRadius: '12px', backgroundColor: '#e5efe0', flexShrink: 0 },
          pin(180, 60, '#ea4335'), pin(300, 130, '#1e8e3e'), pin(240, 180, '#f29900'),
          k.is('button', k.row({ position: 'absolute', right: '16px', bottom: '16px', width: '44px', height: '44px', justifyContent: 'center', borderRadius: '999px', backgroundColor: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }, k.icon('arrowRight', 18, t.primary)))))),
      k.is('button', k.row({ position: 'absolute', right: '32px', bottom: '32px', width: '56px', height: '56px', justifyContent: 'center', borderRadius: '999px', backgroundColor: t.primary, boxShadow: '0 6px 16px rgba(37,99,235,0.35)' }, k.icon('plus', 22, '#ffffff'))));
  }),

  // Fields with words before what's typed: a currency, "@", a web address's
  // start (in its own grey cell, or not), a country's code with a chevron to
  // pick it, and a label floating over what's typed. What's typed goes after
  // them. Not fields: a terminal's "$" line, a balance in big numbers, a price
  // on a button, a mention chip and a price in a table.
  frame('fields with words before what’s typed', 1200, 900, light, (k) => {
    const { t } = k;
    const ring = { height: '40px', gap: '8px', paddingInline: '12px', border: `1px solid ${t.line}`, borderRadius: '8px', backgroundColor: t.field, alignSelf: 'stretch' };
    const before = (lead: string, typed: string, o: { grey?: boolean, trail?: string, pick?: boolean } = {}) => k.row(ring,
      k.text(lead, 14, { color: t.muted }), o.pick ? k.icon('chevronDown', 14) : '', k.text(typed, 14, o.grey ? { color: t.faint } : {}), k.box({ flexGrow: 1 }), o.trail ? k.text(o.trail, 14, { color: t.muted }) : '');
    return k.row({ padding: '48px', gap: '64px', alignItems: 'flex-start' },
      k.col({ gap: '20px', width: '420px', flexShrink: 0 },
        k.text('Send a payment', 24, { fontWeight: 600 }),
        k.labelled('Amount', k.is('field', before('$', '1,250.00', { trail: 'USD' }))),
        k.labelled('Username', k.is('field', before('@', 'username', { grey: true }))),
        k.labelled('Website', k.is('field', k.row({ ...ring, paddingInline: '0px', gap: '0px', overflow: 'hidden' },
          k.row({ height: '38px', paddingInline: '12px', backgroundColor: t.soft, borderRight: `1px solid ${t.line}`, flexShrink: 0 }, k.text('https://', 14, { color: t.muted })),
          k.text('acme.com', 14, { paddingLeft: '12px' })))),
        k.labelled('Phone', k.is('field', before('🇬🇧 +44', '7700 900123', { pick: true }))),
        k.labelled('Profile address', k.is('field', before('acme.com/', 'pratik'))),
        k.is('field', k.col({ height: '52px', justifyContent: 'center', paddingInline: '12px', border: `1px solid ${t.line}`, borderRadius: '8px', backgroundColor: t.field, alignSelf: 'stretch' },
          k.text('Card number', 12, { color: t.muted }), k.text('4242 4242 4242 4242', 15))),
        k.is('button', k.primary('Send $1,250.00', { w: '420px' }))),
      k.col({ gap: '24px', width: '520px', flexShrink: 0 },
        k.col({ gap: '6px', padding: '20px', borderRadius: '12px', backgroundColor: t.soft, alignSelf: 'stretch' },
          k.text('Balance', 13, { color: t.muted }),
          k.row({ gap: '4px' }, k.text('$', 28, { fontWeight: 600 }), k.text('12,480.00', 28, { fontWeight: 600 }))),
        k.col({ gap: '4px', padding: '16px', borderRadius: '8px', backgroundColor: '#0f172a', alignSelf: 'stretch' },
          k.row({ gap: '8px' }, k.text('$', 13, { color: '#94a3b8', fontFamily: 'Menlo, monospace' }), k.text('npm install pmirror', 13, { color: '#e2e8f0', fontFamily: 'Menlo, monospace' }))),
        k.row({ gap: '8px' }, k.text('Ask', 14), k.row({ height: '24px', paddingInline: '8px', gap: '2px', borderRadius: '999px', backgroundColor: '#dbeafe' }, k.text('@', 13, { color: '#1d4ed8' }), k.text('pratik', 13, { color: '#1d4ed8', fontWeight: 500 })), k.text('to review it', 14)),
        k.col({ alignSelf: 'stretch' }, ...[['Seats', '€', '24.00'], ['Storage', '€', '8.00']].map(([a, c, v]) =>
          k.row({ height: '44px', gap: '8px', borderBottom: `1px solid ${t.line}`, alignSelf: 'stretch' }, k.text(a, 14), k.box({ flexGrow: 1 }), k.text(c, 14, { color: t.muted }), k.text(v, 14)))),
        k.is('button', k.row({ height: '40px', gap: '4px', paddingInline: '16px', justifyContent: 'center', borderRadius: '8px', backgroundColor: t.primary, alignSelf: 'flex-start' },
          k.text('$', 14, { color: t.onPrimary, fontWeight: 500 }), k.text('24 / month', 14, { color: t.onPrimary, fontWeight: 500 })))));
  }),
  // Boxes to write a few lines in: under a label, with grey words or what's
  // written, a count and a corner to drag, or grey words that ask with no
  // label. Not: a stat tile, a quote, a tinted note, a card with a shadow, a
  // dashed place to drop files and a command to copy, each under words too.
  frame('boxes to write a few lines in, and boxes that aren’t', 1200, 900, light, (k) => {
    const { t } = k;
    const area = (h: number, ...kids: string[]) => k.col({ position: 'relative', height: `${h}px`, padding: '12px', border: `1px solid ${t.line}`, borderRadius: '8px', backgroundColor: t.field, alignSelf: 'stretch' }, ...kids);
    const para = (words: string, style: object = {}) => k.text(words, 14, { whiteSpace: 'pre-wrap', width: '440px', ...style });
    const grip = '<path d="M21 13l-8 8M21 5L5 21" />';
    return k.row({ padding: '48px', gap: '64px', alignItems: 'flex-start' },
      k.col({ gap: '20px', width: '480px', flexShrink: 0 },
        k.text('Get in touch', 24, { fontWeight: 600 }),
        k.labelled('Message', k.is('field', area(120, k.text('Tell us what you need…', 14, { color: t.faint })))),
        k.labelled('Bio', k.is('field', area(104, para('Product designer in Lisbon. I draw maps and make tools for people who make things.'),
          k.text('84 / 160', 12, { color: t.faint, position: 'absolute', right: '28px', bottom: '8px' }),
          k.icon(grip, 10, t.faint, { position: 'absolute', right: '4px', bottom: '4px' })))),
        k.is('field', area(88, k.text('Add a note for the courier', 14, { color: t.faint }))),
        k.is('button', k.primary('Send message', { w: '480px' }))),
      k.col({ gap: '20px', width: '480px', flexShrink: 0 },
        k.col({ gap: '6px', height: '96px', padding: '16px', border: `1px solid ${t.line}`, borderRadius: '12px', alignSelf: 'stretch' },
          k.text('Visitors', 14, { color: t.muted }), k.text('2,131', 26, { fontWeight: 600 })),
        area(96, para('“The fastest way to see a design the way people will use it.”')),
        k.labelled('Before you start', k.col({ height: '80px', padding: '12px', border: '1px solid #bfdbfe', borderRadius: '8px', backgroundColor: '#eff6ff', alignSelf: 'stretch' },
          para('Have your order number ready. It’s in the email we sent you.', { color: '#1d4ed8' }))),
        k.labelled('Shipping address', k.col({ height: '96px', padding: '12px', borderRadius: '8px', backgroundColor: t.field, boxShadow: '0 1px 3px rgba(0,0,0,0.15)', alignSelf: 'stretch' },
          para('2200 Mission St, San Francisco, CA 94110'))),
        k.labelled('Attachments', k.col({ height: '88px', padding: '12px', border: `1px dashed ${t.line}`, borderRadius: '8px', alignSelf: 'stretch' }, k.text('Drop files here', 14, { color: t.faint }))),
        k.labelled('Install', k.col({ height: '72px', padding: '12px', border: `1px solid ${t.line}`, borderRadius: '8px', backgroundColor: t.soft, alignSelf: 'stretch' },
          k.text('npm install pmirror', 13, { fontFamily: 'Menlo, monospace' })))));
  }),

  // A settings page in view mode: a value in a grey box under each label (a
  // time, an empty state, a region, a date, an address, a link), beside real
  // fields with a placeholder or a typed name. A label alone doesn't make a field.
  frame('values in boxes under their labels, beside real fields', 1200, 1000, light, (k) => {
    const { t } = k;
    const shown = (words: string, o: { icon?: string, fill?: string, ring?: boolean, color?: string, h?: number } = {}) => k.row({ height: `${o.h ?? 40}px`, gap: '8px', paddingInline: '12px', borderRadius: '8px', backgroundColor: o.fill ?? '#f9fafb', ...(o.ring === false ? {} : { border: `1px solid ${t.line}` }), alignSelf: 'stretch' },
      o.icon ? k.icon(o.icon, 16, t.faint) : '', k.text(words, 14, { color: o.color ?? t.muted }));
    const clock = '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />';
    return k.row({ padding: '48px', gap: '48px', alignItems: 'flex-start' },
      k.col({ gap: '16px', width: '480px', flexShrink: 0 },
        k.text('Workspace', 22, { fontWeight: 700 }),
        k.labelled('Workspace name', k.is('field', k.input({ placeholder: 'Acme Inc.' }))),
        k.labelled('Owner', k.is('field', k.input({ value: 'Ana Martins' }))),
        k.labelled('Owner email', k.is('email', k.input({ placeholder: 'you@company.com' }))),
        k.labelled('Recent activity', shown('No notifications yet', { icon: 'bell', h: 44, color: t.faint })),
        k.labelled('Inbox', shown('Nothing here yet', { icon: 'info', fill: '#ffffff', color: t.faint })),
        k.is('button', k.primary('Save changes', { w: '480px' }))),
      k.col({ gap: '16px', width: '480px', flexShrink: 0 },
        k.text('Details', 22, { fontWeight: 700 }),
        k.labelled('Last change', shown('Updated 3 hours ago', { icon: clock })),
        k.labelled('Sync', shown('Last saved 2 min ago', { icon: clock, fill: '#f3f4f6', ring: false })),
        k.labelled('Region', shown('eu-central-1 (Frankfurt)', { icon: 'globe' })),
        k.labelled('Created', shown('14 Oct 2026', { icon: 'calendar' })),
        k.labelled('Billing email', shown('billing@northwind.co', { icon: 'mail' })),
        k.labelled('Dashboard', shown('https://dashboard.example.com/acct_1Nf8…', { fill: '#f6f8fa', ring: false }))));
  }),

  // A tag's drawing (a corner with a hole) in a code field isn't a magnifier:
  // the field is for a code, not a search. The search beside it has one.
  frame('codes with a tag, and a search', 1200, 600, light, (k) => {
    const { t } = k;
    const tag = '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r=".5" />';
    return k.col({ padding: '48px', gap: '16px', width: '440px' },
      k.text('Checkout', 22, { fontWeight: 700 }),
      k.labelled('Discount code', k.is('field', k.input({ lead: tag, placeholder: 'Enter code' }))),
      k.labelled('Gift card', k.is('field', k.row({ height: '46px', gap: '8px', paddingInline: '12px', borderRadius: '8px', border: `1px solid ${t.line}`, backgroundColor: t.field, alignSelf: 'stretch' },
        k.icon(tag, 16), k.text('Enter your code', 14, { color: t.faint }), k.box({ flexGrow: 1 }), k.text('Apply', 14, { color: t.primary, fontWeight: 600 })))),
      k.is('search', k.input({ lead: 'search', placeholder: 'Find a product' })),
      k.is('button', k.primary('Pay $48.00', { w: '440px' })));
  }),
];
