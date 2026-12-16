import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The Agents menu's rows: the page's own code for them (app.js), run with the
// row component and everything around it made up.
const source = readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8');
const top = (pattern: RegExp) => pattern.exec(source)?.[0] ?? '';
const code = [top(/^const PLANS = [^\n]*/m), top(/^function renderAgents\(\)[\s\S]*?\n\}/m)].join('\n');

type Row = { state: string, name: string, status: string, action?: string };
function menu(agentsInfo, autopilot) {
  return new Function('agentsInfo', 'autopilot', `
    const rows = [], clicked = [];
    const agentRow = ({ onAction, ...row }) => ({ ...row, click: onAction });
    const connectAgent = (...args) => clicked.push(args);
    const parts = {};
    const $ = (selector) => (parts[selector] ??= { dataset: {}, textContent: '', replaceChildren: (...list) => rows.push(...list) });
    ${code}
    renderAgents();
    return { rows, clicked, label: parts['#agents-label'].textContent, dot: parts['#agent-dot'].dataset.state };
  `)(agentsInfo, autopilot) as { rows: (Row & { click?: () => void })[], clicked: unknown[][], label: string, dot: string };
}
const agent = (key, name, more = {}) => ({ key, name, installed: true, configured: false, runs: true, signedIn: true, background: false, live: [], ...more });
const off = { enabled: false, agent: null, name: null, available: false, running: false, step: null, error: null };
const on = (key, name, more = {}) => ({ ...off, enabled: true, agent: key, name, available: true, ...more });
const rowsOf = (result) => result.rows.map(({ name, state, status, action }) => ({ name, state, status, action }));

describe('the Agents menu', () => {
  it('has one row per installed agent, each with Connect, and no Autopilot row of its own', () => {
    const result = menu({ agents: [agent('claude', 'Claude Code'), agent('codex', 'Codex'), agent('gemini', 'Gemini CLI'), agent('cursor', 'Cursor', { installed: false, runs: false, signedIn: null })], others: [], waiting: false }, off);
    expect(rowsOf(result)).toEqual([
      { name: 'Claude Code', state: 'off', status: 'Installed, not connected', action: 'Connect' },
      { name: 'Codex', state: 'off', status: 'Installed, not connected', action: 'Connect' },
      { name: 'Gemini CLI', state: 'off', status: 'Installed, not connected', action: 'Connect' },
    ]);
    result.rows[1].click?.();
    expect(result.clicked).toEqual([['codex']]);
    expect([result.label, result.dot]).toEqual(['Connect an agent', 'none']);
  });

  it('says the connected agent is on and runs in the background on your own plan, with Disconnect', () => {
    const result = menu({ agents: [agent('claude', 'Claude Code', { configured: true }), agent('codex', 'Codex', { configured: true, background: true })], others: [], waiting: false }, on('codex', 'Codex'));
    expect(rowsOf(result)).toEqual([
      { name: 'Claude Code', state: 'off', status: 'Installed, not connected', action: 'Connect' },
      { name: 'Codex', state: 'ready', status: 'On. Send runs Codex for you, in the background. Uses your ChatGPT plan, only when you send.', action: 'Disconnect' },
    ]);
    result.rows[1].click?.();
    expect(result.clicked).toEqual([['codex', false]]);
    expect([result.label, result.dot]).toEqual(['Codex is on', 'ready']);
    // While it works, the step.
    const busy = menu({ agents: [agent('claude', 'Claude Code', { background: true })], others: [], waiting: false }, on('claude', 'Claude Code', { running: true, step: 'Editing in Paper' }));
    expect(rowsOf(busy)[0]).toMatchObject({ state: 'ready', status: 'Editing in Paper: Claude Code is making your changes in Paper.', action: 'Disconnect' });
  });

  it('says plainly when the agent that’s on is signed out, with Sign in', () => {
    const result = menu({ agents: [agent('claude', 'Claude Code', { signedIn: false, background: true }), agent('gemini', 'Gemini CLI', { signedIn: false, signsInInTerminal: true })], others: [], waiting: false }, on('claude', 'Claude Code', { available: false }));
    expect(rowsOf(result)).toEqual([
      { name: 'Claude Code', state: 'off', status: 'Sign in to Claude Code first', action: 'Sign in' },
      // Gemini CLI signs in in a terminal: Sign in opens one, on or not.
      { name: 'Gemini CLI', state: 'off', status: 'Sign in to Gemini CLI first', action: 'Sign in' },
    ]);
    result.rows[0].click?.();
    result.rows[1].click?.();
    expect(result.clicked).toEqual([['claude', true, 'sign-in'], ['gemini', true, 'sign-in']]);
    // Not ready: Send has nobody to run.
    expect(result.dot).toBe('none');
  });

  it('offers Connect on a signed-out Claude Code or Codex that isn’t on: it signs in too, in one click', () => {
    const result = menu({ agents: [agent('claude', 'Claude Code', { signedIn: false }), agent('codex', 'Codex', { signedIn: false })], others: [], waiting: false }, off);
    expect(rowsOf(result)).toEqual([
      { name: 'Claude Code', state: 'off', status: 'Installed, not connected', action: 'Connect' },
      { name: 'Codex', state: 'off', status: 'Installed, not connected', action: 'Connect' },
    ]);
    result.rows[1].click?.();
    expect(result.clicked).toEqual([['codex']]);
    // Then the helper has it on and signing in.
    const signing = menu({ agents: [agent('codex', 'Codex', { signedIn: false, signingIn: true, background: true })], others: [], waiting: false }, on('codex', 'Codex', { available: false }));
    expect(rowsOf(signing)).toEqual([{ name: 'Codex', state: 'off', status: 'Finish signing in in your browser', action: undefined }]);
  });

  it('says to finish signing in in the browser while its sign-in runs, then it’s on', () => {
    const signing = menu({ agents: [agent('codex', 'Codex', { signedIn: false, signingIn: true, background: true })], others: [], waiting: false }, on('codex', 'Codex', { available: false }));
    expect(rowsOf(signing)).toEqual([{ name: 'Codex', state: 'off', status: 'Finish signing in in your browser', action: undefined }]);
    expect(signing.dot).toBe('none');
    const done = menu({ agents: [agent('codex', 'Codex', { background: true })], others: [], waiting: false }, on('codex', 'Codex'));
    expect(rowsOf(done)[0]).toMatchObject({ state: 'ready', action: 'Disconnect' });
    expect([done.dot, done.label]).toEqual(['ready', 'Codex is on']);
  });

  it('shows an agent that’s open and waiting as waiting: it gets the comments first', () => {
    const waiting = [{ id: 's1', key: 'codex', name: 'Codex', waiting: true }];
    const result = menu({ agents: [agent('codex', 'Codex', { configured: true, background: true, live: waiting })], others: [], waiting: true }, on('codex', 'Codex'));
    expect(rowsOf(result)).toEqual([{ name: 'Codex', state: 'ready', status: 'Waiting for your comments', action: 'Disconnect' }]);
    expect(result.label).toBe('Codex is waiting');
  });

  it('connects an agent that can’t run in the background as before: its app picks the comments up', () => {
    const result = menu({ agents: [agent('cursor', 'Cursor', { runs: false, signedIn: null }), agent('codex', 'Codex', { runs: false, signedIn: null, configured: true })], others: [], waiting: false }, off);
    expect(rowsOf(result)).toEqual([
      { name: 'Cursor', state: 'off', status: 'Installed, not connected', action: 'Connect' },
      { name: 'Codex', state: 'off', status: 'Set up. Open Codex (restart it if it\'s open) to connect.', action: 'Disconnect' },
    ]);
  });
});
