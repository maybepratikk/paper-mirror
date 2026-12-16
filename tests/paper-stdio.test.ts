import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ClosedError, findPaperCli, PaperClient } from '../bridge/paper.mjs';
import { paperTools } from './fake-paper';

// A stand-in for Paper's `paper mcp` relay: JSON-RPC, one message per line.
// `onEnd` is what it does when the client hangs up. A .cjs file, so it's run
// with Node.js, on Windows too.
function fakeCli(noFile: boolean | string = false, onEnd = '') {
  const closedText = typeof noFile === 'string' ? noFile : 'Open a Paper file to use this tool.';
  const dir = mkdtempSync(join(tmpdir(), 'pm-cli-'));
  const path = join(dir, 'paper.cjs');
  writeFileSync(path, `if (process.argv[2] !== 'mcp') process.exit(2);
let buffer = '';
process.stdin.on('end', () => { ${onEnd} });
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  for (let end; (end = buffer.indexOf('\\n')) >= 0;) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id === undefined) continue;
    let result;
    if (message.method === 'initialize') result = { protocolVersion: '2025-03-26', capabilities: {} };
    else if (message.method === 'tools/list') result = { tools: ${JSON.stringify(paperTools())} };
    else if (${Boolean(noFile)}) result = { content: [{ type: 'text', text: ${JSON.stringify(closedText)} }], isError: true };
    else result = { content: [
      { type: 'text', text: JSON.stringify({ file: { id: 'file1' }, contentHash: { tokens: 't' } }) },
      { type: 'text', text: JSON.stringify({ pageId: 'p1', nodeCount: 7, artboards: [{ id: 'a', name: 'Home', width: 390, height: 844, childCount: 2 }] }) },
    ] };
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }) + '\\n');
  }
});
`);
  return path;
}

describe('Paper connection through the paper mcp relay', () => {
  it('talks JSON-RPC over the relay', async () => {
    const client = new PaperClient(() => true, { paperCli: fakeCli() });
    await client.connect();
    const info = await client.basicInfo();
    expect(info).toMatchObject({ fileId: 'file1', pageId: 'p1', nodeCount: 7 });
    expect(await client.checkTools()).toEqual([]);
    client.close();
  });

  it('reports "no file open" as Paper being closed', async () => {
    const client = new PaperClient(() => true, { paperCli: fakeCli(true) });
    await client.connect();
    await expect(client.basicInfo()).rejects.toBeInstanceOf(ClosedError);
    client.close();
  });

  it('reports Paper Desktop quitting as Paper being closed', async () => {
    const client = new PaperClient(() => true, { paperCli: fakeCli("Paper Desktop isn't running. Tell the user to open it, then end your turn.") });
    await client.connect();
    await expect(client.basicInfo()).rejects.toBeInstanceOf(ClosedError);
    client.close();
  });

  // Paper takes the mirror's robot away when the relay says goodbye, which a
  // killed one can't.
  it('hangs up and lets the relay leave by itself', async () => {
    const left = join(mkdtempSync(join(tmpdir(), 'pm-left-')), 'left');
    const client = new PaperClient(() => true, { paperCli: fakeCli(false, `setTimeout(() => require('node:fs').writeFileSync(${JSON.stringify(left)}, ''), 100)`) });
    await client.connect();
    await client.close();
    expect(existsSync(left)).toBe(true);
    await expect(client.basicInfo()).rejects.toThrow('Paper API unavailable');
    await client.close(); // twice is fine
    await client.connect();
    expect(await client.basicInfo()).toMatchObject({ fileId: 'file1' });
    await client.close();
  });

  it('stops a relay that doesn’t leave', async () => {
    const client = new PaperClient(() => true, { paperCli: fakeCli(false, 'setInterval(() => {}, 1000)') });
    await client.connect();
    const started = Date.now();
    await client.close();
    expect(Date.now() - started).toBeGreaterThan(900);
  });

  it('finds the relay Paper Desktop installs, or none', () => {
    const home = mkdtempSync(join(tmpdir(), 'pm-home-'));
    expect(findPaperCli({ env: {}, home, platform: 'linux' })).toBeNull();
    expect(findPaperCli({ env: { PAPER_MIRROR_PAPER_CLI: '/x/paper' }, home })).toBe('/x/paper');
  });
});
