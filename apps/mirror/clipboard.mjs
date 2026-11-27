import { execFile } from 'node:child_process';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';
import { renderClipboardFrame } from './render.mjs';

const run = promisify(execFile);

export function parseClipboardTokens(css) {
  const tokens = [];
  for (const line of css.split(/\r?\n/)) {
    const match = line.match(/^\s*(--[\w-]+)\s*:\s*([^;{}]+?)\s*;?\s*$/);
    if (match) tokens.push({ name: match[1], value: match[2] });
  }
  if (!tokens.length) throw new Error('No CSS tokens found');
  return tokens;
}

export function startClipboardMode(onFrame) {
  const input = createInterface({ input: process.stdin, output: process.stdout });
  let tokens = [];
  let source = '';
  let busy = false;
  input.on('line', async (line) => {
    const command = line.trim();
    if (busy) return;
    if (command && command !== 'tokens') {
      console.log('Press Enter to import a frame, or type tokens to import a copied CSS theme.');
      return;
    }
    busy = true;
    try {
      const { stdout } = await run('/usr/bin/pbpaste', ['-Prefer', 'txt'], { maxBuffer: 4_000_000, timeout: 3000 });
      if (command === 'tokens') {
        const nextTokens = parseClipboardTokens(stdout);
        if (source) onFrame(renderClipboardFrame(source, nextTokens));
        tokens = nextTokens;
        console.log(`Loaded ${tokens.length} CSS tokens for this session.`);
      } else {
        onFrame(renderClipboardFrame(stdout, tokens));
        source = stdout;
        console.log('Preview updated. Copy again and press Enter to refresh.');
      }
    } catch {
      console.log(command === 'tokens'
        ? 'Could not read CSS tokens. Copy tokens from the Theme panel in Paper and try again.'
        : 'Could not read a frame. Select one frame in Paper, press Option+R, then press Enter here.');
    } finally {
      busy = false;
    }
  });
  return input;
}
