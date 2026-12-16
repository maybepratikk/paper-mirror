import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Send with nobody to take the comments, then an agent connected to run in the
// background (Autopilot): the page's own code for it (app.js), run with
// everything around it made up.
const source = readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8');
const top = (pattern: RegExp) => pattern.exec(source)?.[0] ?? '';
const code = [
  top(/^function sendTarget\(\)[\s\S]*?\n\}/m),
  top(/^let sendOnceOn = [^\n]*/m),
  top(/^let turningOn = [^\n]*/m),
  top(/^function receiveAutopilot\([\s\S]*?\n\}/m),
  top(/^async function sendComments\([\s\S]*?\n\}/m),
  top(/^function agentsMenuToggled\([\s\S]*?\n\}/m),
  top(/^async function connectAgent\([\s\S]*?\n\}/m),
].join('\n');

function page() {
  return new Function(`
    let autopilot = { enabled: false, available: true, running: false }, agentsInfo = { agents: [], others: [], waiting: false };
    let commentFile = 'f1', comments = [{ id: 'c1', state: 'draft' }], composing = null, sending = false;
    const bridge = 'http://helper', activity = { textContent: '' }, sent = [];
    const renderAgents = () => {}, renderSend = () => {}, syncComments = () => {}, saveComment = () => {}, persist = async () => {}, receiveAgents = () => {};
    // Connect: the helper answers when the test says, with Autopilot on.
    let answer = () => {};
    const fetch = async (url) => {
      if (url.endsWith('/agents/connect')) return new Promise((done) => { answer = () => done({ ok: true, json: async () => ({ ...agentsInfo, autopilot: { ...autopilot, enabled: true, agent: 'claude', name: 'Claude Code' } }) }); });
      // The menu opened: the helper asks the agents whether they're signed in.
      if (url.includes('/agents')) return { ok: true, json: async () => agentsInfo };
      sent.push(url);
      return { ok: true, json: async () => ({ comments: comments.map((c) => ({ ...c, state: 'sent' })) }) };
    };
    // The Agents menu: open or closed.
    const agentsPopover = { open: false };
    const setAgentsMenu = (open) => { if (agentsPopover.open === open) return; agentsPopover.open = open; if (typeof agentsMenuToggled === 'function') agentsMenuToggled(open); };
    ${code}
    return {
      send: () => sendComments(),
      turnOn: () => { void connectAgent('claude'); },
      answer: async () => { answer(); await new Promise((done) => setTimeout(done)); },
      // The helper says what Autopilot is to every tab.
      heard: async (status) => { receiveAutopilot({ ...autopilot, ...status }); await new Promise((done) => setTimeout(done)); },
      menu: setAgentsMenu,
      get menuOpen() { return agentsPopover.open; },
      show: (fileId) => { commentFile = fileId; },
      sent,
    };
  `)();
}

describe('Send with nobody to take the comments', () => {
  it('opens the Agents menu, and sends once an agent is connected there', async () => {
    const mirror = page();
    await mirror.send();
    expect([mirror.menuOpen, mirror.sent]).toEqual([true, []]);
    mirror.turnOn();
    await mirror.answer();
    expect(mirror.sent).toEqual(['http://helper/comments/send?file=f1']);
    // The helper says it's on again (to every tab): nothing more goes.
    await mirror.heard({ enabled: true });
    expect(mirror.sent).toHaveLength(1);
  });

  it('sends though the menu closed before the helper said the agent is on', async () => {
    const mirror = page();
    await mirror.send();
    mirror.turnOn();
    mirror.menu(false);
    await mirror.answer();
    expect(mirror.sent).toEqual(['http://helper/comments/send?file=f1']);
  });

  it('sends once when the helper says the agent is on before it answers Connect', async () => {
    const mirror = page();
    await mirror.send();
    mirror.turnOn();
    await mirror.heard({ enabled: true });
    await mirror.answer();
    expect(mirror.sent).toEqual(['http://helper/comments/send?file=f1']);
  });

  it('forgets it once the menu closes', async () => {
    const mirror = page();
    await mirror.send();
    mirror.menu(false);
    // Opened later from the plug, and connected there.
    mirror.menu(true);
    mirror.turnOn();
    await mirror.answer();
    expect(mirror.sent).toEqual([]);
  });

  it('doesn’t send another file’s comments', async () => {
    const mirror = page();
    await mirror.send();
    mirror.show('f2');
    mirror.turnOn();
    await mirror.answer();
    expect(mirror.sent).toEqual([]);
  });

  it('waits while the agent can’t run: on, but not found or signed out', async () => {
    const mirror = page();
    await mirror.send();
    await mirror.heard({ enabled: true, available: false });
    expect(mirror.sent).toEqual([]);
    await mirror.heard({ available: true });
    expect(mirror.sent).toEqual(['http://helper/comments/send?file=f1']);
  });
});
