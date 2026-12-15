// Whether this browser has reached a helper before. Then the setup page leads
// with the line that starts it again: it has only stopped, and needs no
// reinstall. Kept in this browser as one flag, nothing about a design. A browser
// that doesn't let the page store anything sees the first-time setup page.
const KEY = 'paper-mirror-helper-seen';

export function helperSeen() {
  try { return globalThis.localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function rememberHelper() {
  try { globalThis.localStorage.setItem(KEY, '1'); } catch {}
}

// What the setup page leads with: the install line, or for a browser that
// reached a helper before, the line that starts it again. choice: the other
// line, picked from the info card's toggle. answered: something answers on the
// helper's port (a helper that won't show this page, or another app), so it
// hasn't just stopped: the page says what it says the first time.
export function setupLead(seen, choice = null, answered = false) {
  const returning = seen && !answered;
  const mode = choice ?? (returning ? 'once' : 'install');
  return { mode, again: returning && mode === 'once' };
}

// The info card's toggle: the other line. Back on the one the page leads with
// anyway, nothing is kept, so a helper seen later still decides.
export function pickLead(seen, choice = null, answered = false) {
  const other = setupLead(seen, choice, answered).mode === 'install' ? 'once' : 'install';
  return other === setupLead(seen, null, answered).mode ? null : other;
}
