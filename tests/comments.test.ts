import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanComment, createComments } from '../bridge/comments.mjs';
import { createBridge } from '../bridge/service.mjs';
import { createStore } from '../bridge/store.mjs';

const comment = (overrides = {}) => ({ id: 'c1', frame: '1A-0', frameName: 'Home', node: '1B-0', at: [0.2, 0.5], n: 1, text: 'Bigger title', state: 'draft', html: '<h1>Hi</h1>', label: 'Hi', ...overrides });

describe('comments for the agent', () => {
  it('keeps only the fields it knows, within limits, and drops empty or broken ones', () => {
    const cleaned = cleanComment({ ...comment(), text: '  Bigger title  ', extra: 'nope', at: [2, -1], state: 'weird' });
    expect(cleaned).toMatchObject({ id: 'c1', text: 'Bigger title', at: [1, 0], state: 'draft' });
    expect(cleaned).not.toHaveProperty('extra');
    expect(cleanComment(comment({ text: '   ' }))).toBeNull();
    expect(cleanComment(comment({ id: '../etc' }))).toBeNull();
    expect(cleanComment(null)).toBeNull();
  });

  it('saves them per Paper file and sends only the drafts, all at once', () => {
    const batches = [];
    const comments = createComments({ store: createStore(), onSent: (batch) => batches.push(batch) });
    comments.save('file-a', [comment(), comment({ id: 'c2', n: 2, state: 'sent', sentAt: 1 })]);
    comments.save('file-b', [comment({ id: 'c3' })]);
    const { comments: after, sent } = comments.send('file-a');
    expect(sent).toBe(1);
    expect(after.map((c) => c.state)).toEqual(['sent', 'sent']);
    expect(batches).toEqual([{ fileId: 'file-a', comments: [expect.objectContaining({ id: 'c1', state: 'sent' })] }]);
    expect(comments.list('file-b')[0].state).toBe('draft');
    expect(comments.send('file-a').sent).toBe(0); // nothing new to send
    expect(batches).toHaveLength(1);
  });

  it('keeps nothing on disk for a file without comments', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-comments-'));
    const comments = createComments({ store: createStore(dir) });
    comments.save('file-a', [comment()]);
    expect(readdirSync(dir)).toContain('comments-file-a.json');
    expect(createComments({ store: createStore(dir) }).list('file-a')).toHaveLength(1);
    comments.save('file-a', []);
    expect(readdirSync(dir)).not.toContain('comments-file-a.json');
  });
});

describe('the helper’s comment routes', () => {
  const site = 'https://mirror.example.com';
  let bridge;
  afterEach(async () => { await bridge?.close(); bridge = undefined; });
  async function start(onCommentsSent = () => {}) {
    bridge = createBridge({ sites: [site], paperFactory: () => ({ async connect() {}, async basicInfo() { throw new Error('closed'); }, async selection() { return { selectedNodes: [] }; } }), onCommentsSent });
    return `http://127.0.0.1:${await bridge.listen(0)}`;
  }

  it('lists, saves and sends a file’s comments for the mirror page', async () => {
    const sent = [];
    const base = await start((batch) => sent.push(batch));
    const headers = { Origin: site, 'Content-Type': 'application/json' };
    const saved = await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment() }) });
    expect((await saved.json()).comments).toHaveLength(1);
    // Another tab adds its own: neither overwrites the other.
    await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers, body: JSON.stringify({ comment: comment({ id: 'c9', n: 2 }) }) });
    await fetch(`${base}/comments?file=f1&id=c9`, { method: 'DELETE', headers });
    expect((await (await fetch(`${base}/comments?file=f1`, { headers })).json()).comments[0].text).toBe('Bigger title');
    const result = await (await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers })).json();
    expect(result.sent).toBe(1);
    expect(sent[0].comments[0].id).toBe('c1');
  });

  it('turns away other websites and bad file ids', async () => {
    const base = await start();
    const evil = { Origin: 'https://evil.example', 'Content-Type': 'application/json' };
    expect((await fetch(`${base}/comments?file=f1`, { headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments?file=f1`, { method: 'PUT', headers: evil, body: '{}' })).status).toBe(403);
    expect((await fetch(`${base}/comments?file=f1&id=c1`, { method: 'DELETE', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments/send?file=f1`, { method: 'POST', headers: evil })).status).toBe(403);
    expect((await fetch(`${base}/comments?file=../x`, { headers: { Origin: site } })).status).toBe(400);
  });
});

describe('the agent picking comments up', () => {
  const draft = (id, n = 1) => comment({ id, n });

  it('waits for a send, hands each batch over once, and removes what it resolves', async () => {
    const changes = [];
    const comments = createComments({ store: createStore(), onChange: (change) => changes.push(change) });
    comments.save('f1', [draft('a'), draft('b', 2)]);
    const waiting = comments.wait(5000);
    setTimeout(() => comments.send('f1'), 10);
    const batch = await waiting;
    expect(batch.map((c) => c.id)).toEqual(['a', 'b']);
    expect(batch[0]).toMatchObject({ file: 'f1', state: 'sent' });
    expect(await comments.wait(20)).toEqual([]); // already picked up
    expect(comments.open().map((c) => c.id)).toEqual(['a', 'b']);
    expect(comments.resolve(['a'])).toBe(1);
    // Resolved comments are done: they're removed, pins and all.
    expect(comments.list('f1').map((c) => c.id)).toEqual(['b']);
    expect(changes.at(-1)).toMatchObject({ fileId: 'f1', comments: [expect.objectContaining({ id: 'b' })] });
    expect(comments.open().map((c) => c.id)).toEqual(['b']);
  });

  it('gives comments sent before the agent asked at once, across files', async () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [draft('a')]);
    comments.save('f2', [draft('b')]);
    comments.send('f1');
    comments.send('f2');
    expect((await comments.wait(5000)).map((c) => c.file)).toEqual(['f1', 'f2']);
  });
});

describe('pmirror mcp', () => {
  it('introduces itself, lists its tools, and passes the agent’s calls to the helper', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const calls = [];
    const fetch = async (url, options = {}) => {
      calls.push([new URL(url).pathname, options.method ?? 'GET', options.body ?? null]);
      const body = url.includes('/agent/wait') ? { comments: [{ ...comment(), file: 'f1', sentAt: 1 }] } : url.includes('resolve') ? { resolved: 1 } : { comments: [] };
      return { ok: true, json: async () => body };
    };
    const mcp = createMcp({ port: 1, version: '9.9.9', fetch });
    const init = await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
    expect(init.result).toMatchObject({ serverInfo: { name: 'pmirror', version: '9.9.9' }, capabilities: { tools: {} } });
    expect(init.result.instructions).toContain('wait_for_comments');
    const tools = (await mcp.handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).result.tools.map((tool) => tool.name);
    expect(tools).toEqual(['wait_for_comments', 'list_comments', 'resolve_comments']);
    const waited = (await mcp.handle({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'wait_for_comments', arguments: {} } })).result;
    expect(waited.structuredContent.comments[0]).toMatchObject({ id: 'c1', comment: 'Bigger title', paperFileId: 'f1', layer: { nodeId: '1B-0' }, frame: { name: 'Home' } });
    await mcp.handle({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'resolve_comments', arguments: { ids: ['c1'] } } });
    expect(calls.at(-1)).toEqual(['/agent/resolve', 'POST', JSON.stringify({ ids: ['c1'] })]);
    expect(await mcp.handle({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull();
  });

  it('says how to start Paper Mirror when the helper isn’t running', async () => {
    const { createMcp } = await import('../bridge/mcp.mjs');
    const mcp = createMcp({ port: 1, version: '1', fetch: async () => { throw new Error('refused'); } });
    const result = (await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_comments', arguments: {} } })).result;
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('npx pmirror');
  });
});

describe('waking the agent (channel)', () => {
  it('announces each send without picking the comments up', async () => {
    const comments = createComments({ store: createStore() });
    comments.save('f1', [comment({ id: 'a' })]);
    const next = comments.nextSend(5000);
    setTimeout(() => comments.send('f1'), 10);
    expect(await next).toBe(1);
    expect((await comments.wait(20)).map((c) => c.id)).toEqual(['a']); // still there for the agent
  });

  it('declares the channel and words the event', async () => {
    const { createMcp, channelEvent } = await import('../bridge/mcp.mjs');
    const init = await createMcp({ port: 1, version: '1', fetch: async () => ({ ok: true, json: async () => ({}) }) }).handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    expect(init.result.capabilities.experimental).toEqual({ 'claude/channel': {} });
    expect(channelEvent(2)).toMatchObject({ method: 'notifications/claude/channel', params: { meta: { comments: '2' } } });
  });
});

describe('autopilot', () => {
  const { EventEmitter } = require('node:events');
  function fakeSpawn(script) {
    const calls = [];
    const spawn = (bin, args) => {
      const child = new EventEmitter();
      child.stdout = new EventEmitter(); child.stdout.setEncoding = () => {};
      child.stderr = new EventEmitter(); child.stderr.setEncoding = () => {};
      child.kill = () => child.emit('close', 1);
      calls.push({ bin, args });
      setTimeout(() => script(child), 5);
      return child;
    };
    return { spawn, calls };
  }

  it('runs Claude Code on send with only Paper and pmirror, and shows its steps', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const seen = [];
    const { spawn, calls } = fakeSpawn((child) => {
      child.stdout.emit('data', JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'mcp__paper__write_html' }] } }) + '\n');
      comments.resolve(['a']);
      child.emit('close', 0);
    });
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude', notify: (s) => seen.push(s) });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    expect(calls).toHaveLength(0); // off by default
    pilot.setEnabled(true);
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(calls[0].args).toEqual(expect.arrayContaining(['--strict-mcp-config', '--allowedTools', 'mcp__paper,mcp__pmirror']));
    // None of Claude Code's own tools: no commands, files or web.
    const after = (flag) => calls[0].args[calls[0].args.indexOf(flag) + 1];
    expect(after('--tools')).toBe('');
    expect(after('--disallowedTools').split(',')).toEqual(expect.arrayContaining(['Bash', 'Read', 'Glob', 'Grep', 'Edit', 'Write', 'WebFetch', 'WebSearch']));
    expect(seen.map((s) => s.step)).toContain('Editing in Paper');
    expect(seen.at(-1)).toMatchObject({ running: false, error: null });
    expect(comments.list('f1')).toEqual([]);
  });

  it('puts what it didn’t resolve back as drafts', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => child.emit('close', 1));
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(comments.list('f1')[0]).toMatchObject({ state: 'draft', sentAt: null });
    expect(pilot.status().error).toContain('drafts');
  });

  it('asks to update a Claude Code that is too old to turn its own tools off', async () => {
    const { createAutopilot } = await import('../bridge/autopilot.mjs');
    const store = createStore();
    store.saveSettings({ autopilot: true });
    const comments = createComments({ store, onSent: () => pilot.sent() });
    const { spawn } = fakeSpawn((child) => { child.stderr.emit('data', "error: unknown option '--tools'\n"); child.emit('close', 1); });
    const pilot = createAutopilot({ comments, store, spawn, claude: () => '/bin/claude' });
    comments.save('f1', [comment({ id: 'a' })]);
    comments.send('f1');
    await new Promise((r) => setTimeout(r, 30));
    expect(pilot.status().error).toBe('Update Claude Code to use Autopilot. Your comments are back as drafts');
    expect(comments.list('f1')[0].state).toBe('draft');
  });
});

describe('agents', () => {
  it('knows who is connected and waiting, and forgets them after they go', async () => {
    const { createAgentRegistry, agentKey } = await import('../bridge/agents.mjs');
    expect([agentKey('claude-code'), agentKey('codex-mcp-client'), agentKey('cursor-vscode'), agentKey('zed')]).toEqual(['claude', 'codex', 'cursor', 'other']);
    const registry = createAgentRegistry();
    registry.hello('session-1', 'claude-code', '2.1');
    const listening = registry.opened('session-1', 'listen');
    expect(registry.list()).toMatchObject([{ key: 'claude', waiting: false }]);
    const waiting = registry.opened('session-1', 'wait');
    expect(registry.waiting()).toBe(true);
    waiting();
    listening();
    expect(registry.waiting()).toBe(false);
    expect(registry.list()).toHaveLength(1); // a grace period before it's gone
  });

  it('finds installed agents and connects one to Paper Mirror', async () => {
    const { scanAgents, connectAgent } = await import('../bridge/agents.mjs');
    const { mkdirSync, readFileSync, writeFileSync } = await import('node:fs');
    const home = mkdtempSync(join(tmpdir(), 'pm-agents-'));
    mkdirSync(join(home, '.codex'));
    writeFileSync(join(home, '.codex', 'config.toml'), 'model = "x"\n');
    expect(scanAgents({ home })).toMatchObject({ codex: { installed: true, configured: false }, cursor: { installed: false } });
    connectAgent('codex', { command: 'node', args: ['/b.mjs', 'mcp'], home });
    connectAgent('codex', { command: 'node', args: ['/b.mjs', 'mcp'], home }); // twice: still one entry
    const toml = readFileSync(join(home, '.codex', 'config.toml'), 'utf8');
    expect(toml.match(/\[mcp_servers\.pmirror\]/g)).toHaveLength(1);
    expect(toml).toContain('model = "x"');
    connectAgent('cursor', { command: 'node', args: ['/b.mjs', 'mcp'], home });
    expect(scanAgents({ home })).toMatchObject({ codex: { configured: true }, cursor: { installed: true, configured: true } });
    const { disconnectAgent } = await import('../bridge/agents.mjs');
    disconnectAgent('codex', { home });
    disconnectAgent('cursor', { home });
    expect(scanAgents({ home })).toMatchObject({ codex: { configured: false }, cursor: { configured: false } });
    expect(readFileSync(join(home, '.codex', 'config.toml'), 'utf8')).toContain('model = "x"');
  });
});
