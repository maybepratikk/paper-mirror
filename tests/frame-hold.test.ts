import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The page's own handlers for the helper's state and frame events (app.js),
// run with everything around them made up.
const source = readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8');
const handler = (type: string) => new RegExp(`  events\\.addEventListener\\('${type}', [\\s\\S]*?\\n  \\}\\);`).exec(source)![0];
const top = (pattern: RegExp) => pattern.exec(source)?.[0] ?? '';
const code = [
  top(/^function takeFrame\([\s\S]*?\n\}/m),
  top(/^let held = [^\n]*/m),
  top(/^const sameFrame = [^\n]*/m),
  top(/^function holdFrame\([\s\S]*?\n\}/m),
  top(/^function releaseFrame\([\s\S]*?\n\}/m),
  handler('state'),
  handler('frame'),
].join('\n');

function page() {
  return new Function(`
    let updated = false, updatingUntil = 0, quietUpdate = false, paused = false, autoPaused = false, mode = 'live', usage = null, notice = null,
      frames = [], target = null, update = null, follows = false, resumedAt = 0, html, etag, frameId, fitted = false, move = null, returnTo = null,
      trail = [], commentFile = 'file-1', commenting = false, composing = null, shown = null;
    const did = [], heard = {}, messages = {};
    const events = { addEventListener: (type, then) => { heard[type] = then; } };
    const showEmpty = () => did.push('nothing selected'), showMessage = () => {}, renderToolbar = () => {}, renderTitle = () => {}, renderFrames = () => {};
    const receiveAutopilot = () => {}, receiveAgents = () => {}, receiveSettings = () => {}, loadNames = () => {};
    const loadComments = (file) => did.push('comments of ' + file), syncComments = () => did.push('pins of ' + target?.nodeId);
    const atDesignWidth = () => false, dropOverlay = () => {}, renderFit = () => {}, pushToPhone = () => {};
    const showFrame = ({ top }) => did.push('shows ' + html + (top ? ' from the top' : ''));
    ${code}
    return {
      send: (type, data) => heard[type]({ data: JSON.stringify(data) }),
      open: () => { composing = {}; },
      // The box closes; the frame Paper has is let in a moment later (let in).
      closing: () => { composing = null; },
      letIn: () => { if (typeof releaseFrame === 'function') releaseFrame(); },
      close: () => { composing = null; if (typeof releaseFrame === 'function') releaseFrame(); },
      get target() { return target?.nodeId ?? null; },
      get frames() { return frames.map((frame) => frame.nodeId); },
      get html() { return html; },
      did,
    };
  `)();
}

const frame = (nodeId: string, fileId = 'file-1') => ({ fileId, nodeId, name: nodeId });
const select = (mirror: any, nodeId: string, fileId = 'file-1') => mirror.send('state', { state: 'ready', target: frame(nodeId, fileId), frames: [frame(nodeId, fileId)] });

describe('a comment box that’s open', () => {
  it('keeps its frame while Paper selects another, and shows that one when it closes', () => {
    const mirror = page();
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home', etag: 1 });
    mirror.open();
    // Live follows Paper to Settings at once.
    select(mirror, 'settings');
    mirror.send('frame', { html: 'Settings', etag: 2 });
    expect([mirror.target, mirror.frames, mirror.html]).toEqual(['home', ['home'], 'Home']);
    mirror.did.length = 0;
    mirror.close();
    expect([mirror.target, mirror.frames, mirror.html]).toEqual(['settings', ['settings'], 'Settings']);
    expect(mirror.did).toEqual(['shows Settings from the top']);
  });

  it('still has the frame Paper selected when it’s let in, though the helper said so again after the box closed', () => {
    const mirror = page();
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home', etag: 1 });
    mirror.open();
    select(mirror, 'settings');
    mirror.send('frame', { html: 'Settings', etag: 2 });
    mirror.closing();
    // Live says where Paper is every so often.
    select(mirror, 'settings');
    expect([mirror.target, mirror.html]).toEqual(['home', 'Home']);
    mirror.letIn();
    expect([mirror.target, mirror.html]).toEqual(['settings', 'Settings']);
  });

  it('shows a frame Paper selects at once when no box is open', () => {
    const mirror = page();
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home', etag: 1 });
    select(mirror, 'settings');
    mirror.send('frame', { html: 'Settings', etag: 2 });
    expect([mirror.target, mirror.html]).toEqual(['settings', 'Settings']);
  });

  it('takes updates to its own frame again when Paper comes back to it', () => {
    const mirror = page();
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home', etag: 1 });
    mirror.open();
    select(mirror, 'settings');
    mirror.send('frame', { html: 'Settings', etag: 2 });
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home, edited', etag: 3 });
    expect([mirror.target, mirror.html]).toEqual(['home', 'Home, edited']);
    mirror.did.length = 0;
    mirror.close();
    expect([mirror.target, mirror.html, mirror.did]).toEqual(['home', 'Home, edited', []]);
  });

  it('keeps its frame when nothing is selected in Paper, and empties the mirror once it closes', () => {
    const mirror = page();
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home', etag: 1 });
    mirror.open();
    mirror.send('state', { state: 'select', target: null, frames: [] });
    expect([mirror.target, mirror.did.includes('nothing selected')]).toEqual(['home', false]);
    mirror.close();
    expect([mirror.target, mirror.did.includes('nothing selected')]).toEqual([null, true]);
  });

  it('loads the comments of another file once it closes', () => {
    const mirror = page();
    select(mirror, 'home');
    mirror.send('frame', { html: 'Home', etag: 1 });
    mirror.open();
    select(mirror, 'cover', 'file-2');
    expect(mirror.did).not.toContain('comments of file-2');
    mirror.close();
    expect(mirror.did).toContain('comments of file-2');
    expect(mirror.target).toBe('cover');
  });
});
