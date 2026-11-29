import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ClosedError, findPaperCli, PaperClient } from '../bridge/paper.mjs';

// A stand-in for Paper's `paper mcp` relay: JSON-RPC, one message per line.
function fakeCli(noFile: boolean | string = false) {
  const closedText = typeof noFile === 'string' ? noFile : 'Open a Paper file to use this tool.';
  const dir = mkdtempSync(join(tmpdir(), 'pm-cli-'));
  const path = join(dir, 'paper');
  writeFileSync(path, `#!/usr/bin/env node
if (process.argv[2] !== 'mcp') process.exit(2);
let buffer = '';
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  for (let end; (end = buffer.indexOf('\\n')) >= 0;) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id === undefined) continue;
    let result;
    if (message.method === 'initialize') result = { protocolVersion: '2025-03-26', capabilities: {} };
    else if (${Boolean(noFile)}) result = { content: [{ type: 'text', text: ${JSON.stringify(closedText)} }], isError: true };
    else result = { content: [
      { type: 'text', text: JSON.stringify({ file: { id: 'file1' }, contentHash: { tokens: 't' } }) },
      { type: 'text', text: JSON.stringify({ pageId: 'p1', nodeCount: 7, artboards: [{ id: 'a', name: 'Home', width: 390, height: 844, childCount: 2 }] }) },
    ] };
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }) + '\\n');
  }
});
`);
  chmodSync(path, 0o755);
  return path;
}

describe('Paper connection through the paper mcp relay', () => {
  it('talks JSON-RPC over the relay', async () => {
    const client = new PaperClient(() => true, { paperCli: fakeCli() });
    await client.connect();
    const info = await client.basicInfo();
    expect(info).toMatchObject({ fileId: 'file1', pageId: 'p1', nodeCount: 7 });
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

  it('finds the relay Paper Desktop installs, or none', () => {
    const home = mkdtempSync(join(tmpdir(), 'pm-home-'));
    expect(findPaperCli({ env: {}, home, platform: 'linux' })).toBeNull();
    expect(findPaperCli({ env: { PAPER_MIRROR_PAPER_CLI: '/x/paper' }, home })).toBe('/x/paper');
  });
});
