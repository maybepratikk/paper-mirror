import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { helperSeen, pickLead, rememberHelper, setupLead } from '../web/src/helper-seen.js';

const app = readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8');

function storage() {
  const items = new Map<string, string>();
  return { items, getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => { items.set(key, String(value)); } };
}

afterEach(() => vi.unstubAllGlobals());

describe('a helper seen before, for the setup page', () => {
  it('is remembered once a helper answered, as one flag and nothing else', () => {
    const store = storage();
    vi.stubGlobal('localStorage', store);
    expect(helperSeen()).toBe(false);
    rememberHelper();
    expect(helperSeen()).toBe(true);
    expect([...store.items]).toEqual([['paper-mirror-helper-seen', '1']]);
  });

  it('reads as never when the browser blocks storage, and remembering then does nothing', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new DOMException('The operation is insecure.', 'SecurityError'); },
      setItem: () => { throw new DOMException('Quota exceeded', 'QuotaExceededError'); },
    });
    expect(() => rememberHelper()).not.toThrow();
    expect(helperSeen()).toBe(false);
  });

  it('reads as never when there is no storage at all', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(() => rememberHelper()).not.toThrow();
    expect(helperSeen()).toBe(false);
  });

  it('ignores anything else stored under its name', () => {
    const store = storage();
    store.items.set('paper-mirror-helper-seen', 'yes');
    vi.stubGlobal('localStorage', store);
    expect(helperSeen()).toBe(false);
  });
});

describe('what the setup page leads with', () => {
  it('the install line, the first time, as before', () => {
    expect(setupLead(false)).toEqual({ mode: 'install', again: false });
  });

  it('the line that starts the helper again, once one was seen', () => {
    expect(setupLead(true)).toEqual({ mode: 'once', again: true });
  });

  it('the install line when picked from the info card, with the first-time words', () => {
    expect(setupLead(true, 'install')).toEqual({ mode: 'install', again: false });
  });

  it('never says "again" to someone who never had a helper', () => {
    expect(setupLead(false, 'once')).toEqual({ mode: 'once', again: false });
  });
});

describe('when something answers on the helper’s port', () => {
  it('never says to start it again: a helper that won’t show this page, or another app, is running', () => {
    expect(setupLead(true, null, true)).toEqual({ mode: 'install', again: false });
    expect(setupLead(true, 'once', true)).toEqual({ mode: 'once', again: false });
  });

  // The page's own check, with a stand-in for what answers.
  const check = async (answer: () => Promise<any>) => {
    const seen: any = { setup: 0, connected: 0 };
    await new Function('fetch', 'seen', `
      const bridge = 'http://127.0.0.1:47831', previewSetup = false, previewSelect = false, servedByBridge = false, SITE_KEY = 'k', updatingUntil = 0;
      let checking = false, events, site = null, portTaken = 'unset';
      const showSetup = () => { seen.setup++; seen.answered = portTaken; }, connect = () => { seen.connected++; }, rememberHelper = () => {};
      const setTimeout = () => {};
      ${app.match(/async function check\(\) \{[\s\S]*?\n\}/)![0]}
      return check();`)(answer, seen);
    return seen;
  };

  it('tells the setup page, which then says what it says the first time', async () => {
    expect(await check(async () => { throw new TypeError('Failed to fetch'); })).toEqual({ setup: 1, connected: 0, answered: false });
    expect(await check(async () => ({ json: async () => ({ app: 'paper-mirror', allowed: false }) }))).toEqual({ setup: 1, connected: 0, answered: true });
    expect(await check(async () => ({ json: async () => ({ app: 'something-else' }) }))).toEqual({ setup: 1, connected: 0, answered: true });
    expect(await check(async () => ({ json: async () => { throw new SyntaxError('Unexpected token <'); } }))).toEqual({ setup: 1, connected: 0, answered: true });
    expect(app).toContain('setupLead(helperSeen(), setupChoice, portTaken)');
  });
});

describe('the info card’s toggle', () => {
  it('keeps nothing once you’re back on the line the page leads with, so a helper seen later still decides', () => {
    expect(pickLead(false)).toBe('once');
    expect(pickLead(false, 'once')).toBe(null);
    expect(pickLead(true)).toBe('install');
    expect(pickLead(true, 'install')).toBe(null);
  });

  it('is what the page’s toggle does', () => {
    const handler = /\$\('#mode-toggle'\)\.addEventListener\('click', \(\) => \{([\s\S]*?)\n\}\);/.exec(app)![1];
    let seen = false;
    const page = new Function('helperSeen', 'setupLead', 'pickLead', `
      let setupChoice = null, portTaken = false;
      const renderSetup = () => {};
      return { click: () => { ${handler} }, lead: () => setupLead(helperSeen(), setupChoice, portTaken) };`)(() => seen, setupLead, pickLead);
    page.click(); // first visit: to the line that runs it just this time
    page.click(); // and back
    seen = true; // a helper answered, then stopped
    expect(page.lead()).toEqual({ mode: 'once', again: true });
  });
});
