import { execFileSync, spawn } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PaperClient } from '../bridge/paper.mjs';
import { PREVIEW_HOSTS } from '../bridge/render.mjs';
import { readConfig, runCheck } from '../scripts/check-render.mjs';
import { ChromeError, findChrome, openChrome } from '../scripts/chrome.mjs';
import { hasBrowser } from './browser';
import { paperTools } from './fake-paper';

const script = fileURLToPath(new URL('../scripts/check-render.mjs', import.meta.url));
const WINDOWS = process.platform === 'win32';
// The temporary folder, as each system reads it.
const temp = (dir: string) => ({ TMPDIR: dir, TEMP: dir, TMP: dir });

// A stand-in for Paper's `paper mcp` relay that answers from a file (its frames,
// their JSX and its screenshots of them, errors to give, tools to hang on) and
// writes down every call, and when it's hung up on. A .cjs file, so it's run
// with Node.js, on Windows too.
const STANDIN = `const { appendFileSync, readFileSync } = require('node:fs');
if (process.argv[2] !== 'mcp') process.exit(2);
const state = () => JSON.parse(readFileSync(process.env.PAPER_STANDIN, 'utf8'));
const log = (entry) => appendFileSync(process.env.PAPER_STANDIN + '.calls', JSON.stringify(entry) + '\\n');
let buffer = '';
process.stdin.on('end', () => { log({ name: 'hung up' }); process.exit(0); });
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  for (let end; (end = buffer.indexOf('\\n')) >= 0;) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id === undefined) continue;
    const now = state();
    const text = (value) => ({ type: 'text', text: JSON.stringify(value) });
    const header = text({ file: { id: now.fileId ?? 'file1' }, contentHash: {} });
    let result;
    if (message.method === 'initialize') result = { protocolVersion: '2025-03-26', capabilities: {} };
    else if (message.method === 'tools/list') result = { tools: now.tools };
    else {
      const { name, arguments: args } = message.params;
      log({ name, args });
      if (now.hang?.includes(name)) continue;
      // Ctrl-C to the whole job: the relay quits at once, and the check hears it a moment later.
      if (now.quit === name) {
        require('node:child_process').spawn('sh', ['-c', 'sleep 0.05; kill -INT ' + process.ppid], { detached: true, stdio: 'ignore' }).unref();
        process.exit(0);
      }
      const error = now.errors?.[name + ':' + args.nodeId] ?? now.errors?.[name];
      const shot = now.screenshots?.[args.nodeId + '@' + args.scale] ?? now.screenshots?.[args.nodeId];
      if (error) result = { content: [{ type: 'text', text: error }], isError: true };
      else if (name === 'get_basic_info') result = { content: [header, text({ pageId: 'p1', nodeCount: 9, artboards: now.frames })] };
      else if (name === 'get_jsx') result = { content: [header, { type: 'text', text: now.jsx[args.nodeId] }] };
      else if (name === 'get_screenshot' && shot) result = { content: [header, { type: 'image', data: readFileSync(shot).toString('base64'), mimeType: 'image/jpeg' }] };
      else if (name === 'finish_working_on_nodes') result = { content: [header, text({})] };
      else result = { content: [{ type: 'text', text: 'Not in the stand-in: ' + name }], isError: true };
    }
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }) + '\\n');
  }
});
`;

// Made-up frames: a card, a row of three tiles, and a phone screen of text.
const card = (pad: number, inside = '') => `(<div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '${pad}px', backgroundColor: '#F4F5F7', width: '320px', height: '200px' }}>
  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#FFFFFF', boxShadow: '0px 4px 12px rgba(0,0,0,0.12)' }}>
    <span style={{ fontSize: '18px', fontWeight: 700, color: '#111111' }}>{'Weekly report'}</span>
  </div>
  <div style={{ display: 'flex', gap: '4px', height: '40px', borderRadius: '8px', backgroundColor: '#3B6CF6' }}>${inside}</div>
</div>)`;
const tiles = (spacing: number) => `(<div style={{ display: 'flex', gap: '12px', padding: '16px', backgroundColor: '#FFFFFF', width: '360px', height: '120px' }}>
  ${['Orders', 'Customers', 'Products'].map((name) => `<div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px', border: '1px solid #E2E8F0', borderRadius: '8px', flexGrow: 1 }}>
    <span style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', letterSpacing: '${spacing}em' }}>{'1,284'}</span>
    <span style={{ fontSize: '12px', color: '#64748B', letterSpacing: '${spacing}em' }}>{'${name}'}</span>
  </div>`).join('\n')}
</div>)`;
const phone = (font: string, pad: number) => `(<div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '${pad}px', backgroundColor: '#F4F5F7', width: '390px', height: '844px', fontFamily: '${font}' }}>
  <span style={{ fontSize: '22px', fontWeight: 700, color: '#111111' }}>{'Inbox'}</span>
  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '16px', borderRadius: '12px', backgroundColor: '#FFFFFF' }}>
    <span style={{ fontSize: '17px', fontWeight: 700, color: '#111111' }}>{'Weekly report'}</span>
    <p style={{ margin: 0, fontSize: '15px', lineHeight: '22px', color: '#333333' }}>{'Revenue grew 12% this week. Three invoices are overdue and two customers asked for a call.'}</p>
  </div>
  <p style={{ margin: 0, fontSize: '15px', lineHeight: '22px', color: '#333333' }}>{'Your team closed 18 tickets, opened 4, and the median first reply time dropped to 2 hours 14 minutes.'}</p>
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '48px', borderRadius: '8px', backgroundColor: '#3B6CF6' }}>
    <span style={{ fontSize: '16px', fontWeight: 600, color: '#FFFFFF' }}>{'Open report'}</span>
  </div>
</div>)`;
const FRAMES = [
  { id: '1-0', name: 'Card', width: 320, height: 200, childCount: 2 },
  { id: '2-0', name: 'Tiles', width: 360, height: 120, childCount: 3 },
  { id: '3-0', name: 'Phone', width: 390, height: 844, childCount: 4 },
  { id: '4-0', name: 'Nudged', width: 390, height: 844, childCount: 4 },
];

describe.skipIf(!hasBrowser)('npm run check:render against a stand-in Paper', () => {
  let folder: string;
  let chrome: Awaited<ReturnType<typeof openChrome>>;
  let state: Record<string, unknown>;
  const files = () => ({ state: join(folder, 'state.json'), list: join(folder, 'list.json'), out: join(folder, 'out') });
  const save = (change: Record<string, unknown>) => {
    state = { ...state, ...change };
    writeFileSync(files().state, JSON.stringify(state));
    rmSync(files().state + '.calls', { force: true });
  };
  const calls = () => (existsSync(files().state + '.calls') ? readFileSync(files().state + '.calls', 'utf8').trim().split('\n').map((line) => JSON.parse(line)) : []);
  // Runs the check: `list` is the frames, or the whole list. `until` is called
  // with each piece of output, with the running process.
  function check(list: string[] | object, { args = [] as string[], env = {} as Record<string, string>, until = (_output: string, _running: ReturnType<typeof spawn>) => {} } = {}) {
    writeFileSync(files().list, JSON.stringify(Array.isArray(list) ? { frames: list } : list));
    const running = spawn(process.execPath, [script, '--config', files().list, '--out', files().out, ...args], { env: { ...process.env, PAPER_MIRROR_PAPER_CLI: join(folder, 'paper.cjs'), PAPER_STANDIN: files().state, ...env } });
    let output = '';
    const started = Date.now();
    running.stdout.on('data', (chunk) => { output += chunk; until(output, running); });
    return new Promise<{ code: number | null, output: string, seconds: number }>((done) => running.on('exit', (code) => done({ code, output, seconds: (Date.now() - started) / 1000 })));
  }
  // Paper's screenshot of a frame, made the way Paper makes them: a JPEG.
  async function jpeg(from: string | null, to: string, size = '') {
    const data = await chrome.run(async (src: string | null, wide: string) => {
      let canvas: OffscreenCanvas;
      if (src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
        canvas.getContext('2d')!.drawImage(image, 0, 0);
      } else {
        const [width, height] = wide.split('x').map(Number);
        canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext('2d')!;
        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
      }
      const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
      return new Promise<string>((done) => { const reader = new FileReader(); reader.onload = () => done(String(reader.result).split(',')[1]); reader.readAsDataURL(blob); });
    }, [from && `data:image/png;base64,${readFileSync(from).toString('base64')}`, size]);
    writeFileSync(to, Buffer.from(data, 'base64'));
  }
  const paperShots = () => ({ '1-0': join(folder, 'card.jpg'), '2-0': join(folder, 'tiles-drifted.jpg'), '3-0': join(folder, 'phone.jpg'), '4-0': join(folder, 'nudged.jpg') });
  const ours = { '1-0': card(16), '2-0': tiles(0), '3-0': phone('Arial', 24), '4-0': phone('Helvetica', 24) };

  beforeAll(async () => {
    folder = mkdtempSync(join(tmpdir(), 'pm-render-check-'));
    writeFileSync(join(folder, 'paper.cjs'), STANDIN);
    chrome = await openChrome();
    // Paper's screenshots are built from the same frames, drawn as the mirror
    // draws them: the card as it is, the tiles with 0.05em more letter-spacing
    // (1 px a letter), the phone screen in Helvetica (the mirror then draws it
    // in Arial), and it again with everything 0.25 px over.
    for (const [name, size] of [['blank-1', '640x400'], ['blank-2', '720x240'], ['blank-3', '780x1688'], ['small-1', '320x200']]) await jpeg(null, join(folder, `${name}.jpg`), size);
    state = { tools: paperTools(), frames: FRAMES };
    save({ jsx: { '1-0': card(16), '2-0': tiles(0.05), '3-0': phone('Helvetica', 24), '4-0': phone('Helvetica', 24.25) }, screenshots: { '1-0': join(folder, 'blank-1.jpg'), '2-0': join(folder, 'blank-2.jpg'), '3-0': join(folder, 'blank-3.jpg'), '4-0': join(folder, 'blank-3.jpg') } });
    expect((await check(['Card', 'Tiles', 'Phone', 'Nudged'])).code).toBe(1);
    for (const [from, to] of [['01-card', 'card'], ['02-tiles', 'tiles-drifted'], ['03-phone', 'phone'], ['04-nudged', 'nudged']]) await jpeg(join(files().out, from, 'ours.png'), join(folder, `${to}.jpg`));
    save({ jsx: ours, screenshots: paperShots() });
  }, 180_000);
  afterAll(async () => {
    await chrome?.close();
    rmSync(folder, { recursive: true, force: true });
  });

  it('passes a frame that matches Paper’s screenshot, and leaves the pictures and a report', async () => {
    save({});
    const { code, output } = await check(['Card']);
    expect(output).toMatch(/✓ Card: 0(\.\d+)?% differs/);
    expect(output).toContain('Every frame matches Paper.');
    expect(code).toBe(0);
    for (const file of ['paper.jpg', 'ours.png', 'diff.png', 'overlay.png']) expect(existsSync(join(files().out, '01-card', file))).toBe(true);
    // What an earlier run left is gone: only this run's frames are there, and
    // the file that lists them.
    expect(readdirSync(files().out).sort()).toEqual(['.render-check', '01-card', 'index.html']);
    expect(readFileSync(join(files().out, 'index.html'), 'utf8')).toContain('all 1 frames match Paper');
  }, 60_000);

  it('fails when a frame drifted, says how with both scores, and only reads Paper', async () => {
    save({});
    const { code, output } = await check(['Card', 'Tiles']);
    expect(code).toBe(1);
    expect(output).toMatch(/✓ Card/);
    expect(output).toMatch(/✗ Tiles: \d+(\.\d+)?% differs, and \d+(\.\d+)?% of its worst spot\n(\s+.+\n)*?\s+\d+(\.\d+)?% of one spot differs \(10% allowed\)/);
    expect(output).toContain('Comparing 2 frames with Paper’s screenshots: 4 counted Paper calls, and 1 more for each layer the mirror shows as Paper’s picture (up to 4 a frame).');
    expect(output).toContain('4 counted Paper calls (get_jsx 2, get_screenshot 2). Nothing in Paper was changed. The file open in Paper is file1.');
    expect(output).toContain('1 of 2 frames drifted from Paper.');
    expect(readFileSync(join(files().out, 'index.html'), 'utf8')).toContain('1 of 2 frames drifted');
    expect(new Set(calls().map(({ name }) => name))).toEqual(new Set(['get_basic_info', 'get_jsx', 'get_screenshot', 'finish_working_on_nodes', 'hung up']));
  }, 60_000);

  it('fails Arial drawn for Helvetica on a phone screen, and passes text a quarter of a pixel over', async () => {
    save({});
    const { code, output } = await check(['Phone', 'Nudged']);
    expect(output).toMatch(/✓ Nudged: /);
    // Helvetica is a macOS font: elsewhere Chrome may draw Arial for it.
    if (process.platform !== 'darwin') return;
    expect(output).toMatch(/✗ Phone: [^\n]*\n(\s+[^\n]*\n)*?\s+\d+(\.\d+)?% of one spot differs \(10% allowed\)/);
    expect(code).toBe(1);
  }, 60_000);

  it('says what it needs when there’s no list, or a frame isn’t in Paper', async () => {
    save({});
    const missing = spawn(process.execPath, [script, '--config', join(folder, 'none.json'), '--out', files().out]);
    let output = '';
    missing.stdout.on('data', (chunk) => { output += chunk; });
    expect(await new Promise((done) => missing.on('exit', done))).toBe(1);
    expect(output).toContain('Copy render-check.example.json to render-check.json and put your frames in it.');
    const result = await check(['Card', 'Profile']);
    expect(result.code).toBe(1);
    expect(result.output).toMatch(/✗ Profile\n\s+There’s no frame “Profile” on the page you’re viewing in Paper\./);
  }, 60_000);

  it('won’t write the report into a folder it didn’t make, or a file, and asks Paper nothing then', async () => {
    save({});
    const yours = join(folder, 'yours');
    mkdirSync(join(yours, '01-my-invoices'), { recursive: true });
    writeFileSync(join(yours, '01-my-invoices', 'tax.pdf'), 'mine');
    writeFileSync(join(yours, '12-notes.md'), 'mine');
    writeFileSync(join(yours, 'index.html'), 'mine');
    for (const out of [yours, join(yours, '12-notes.md')]) {
      const { code, output } = await check(['Card'], { args: ['--out', out] });
      expect(code).toBe(1);
      expect(output).toMatch(/has other things in it, so the report won’t go there|is a file/);
      expect(output).toContain('Nothing was asked of Paper.');
    }
    expect(readdirSync(yours).sort()).toEqual(['01-my-invoices', '12-notes.md', 'index.html']);
    expect(readFileSync(join(yours, '01-my-invoices', 'tax.pdf'), 'utf8')).toBe('mine');
    expect(calls()).toEqual([]);
  }, 60_000);

  it('replaces only what its last run left in its folder', async () => {
    save({});
    const out = join(folder, 'ours');
    await check(['Card', 'Tiles'], { args: ['--out', out] });
    writeFileSync(join(out, 'notes.md'), 'mine');
    mkdirSync(join(out, '07-mine'));
    await check(['Tiles'], { args: ['--out', out] });
    expect(readdirSync(out).sort()).toEqual(['.render-check', '01-tiles', '07-mine', 'index.html', 'notes.md']);
  }, 60_000);

  it('writes its report in place of links in its folder, never through them', async (context) => {
    save({});
    const out = join(folder, 'linked');
    const outside = join(folder, 'outside');
    mkdirSync(join(outside, 'frame'), { recursive: true });
    writeFileSync(join(outside, 'frame', 'ours.png'), 'not the check’s');
    writeFileSync(join(outside, 'page.html'), 'not the check’s');
    // Windows links a folder with a junction, and a file only for an
    // administrator or in Developer Mode.
    try { symlinkSync(join(outside, 'page.html'), join(folder, 'can-link'), 'file'); } catch (error) {
      if (WINDOWS && (error as NodeJS.ErrnoException).code === 'EPERM') return context.skip();
      throw error;
    }
    await check(['Tiles'], { args: ['--out', out] });
    symlinkSync(join(outside, 'frame'), join(out, '01-card'), 'junction');
    rmSync(join(out, 'index.html'));
    symlinkSync(join(outside, 'page.html'), join(out, 'index.html'), 'file');
    const { code } = await check(['Card'], { args: ['--out', out] });
    expect(code).toBe(0);
    expect(readdirSync(join(outside, 'frame'))).toEqual(['ours.png']);
    expect(readFileSync(join(outside, 'frame', 'ours.png'), 'utf8')).toBe('not the check’s');
    expect(readFileSync(join(outside, 'page.html'), 'utf8')).toBe('not the check’s');
    expect(lstatSync(join(out, '01-card')).isDirectory()).toBe(true);
    expect(readdirSync(join(out, '01-card')).sort()).toEqual(['diff.png', 'ours.png', 'overlay.png', 'paper.jpg']);
    expect(readFileSync(join(out, 'index.html'), 'utf8')).toContain('all 1 frames match Paper');
  }, 60_000);

  it('stops when Paper’s limit is reached, and still writes the report and the calls it used', async () => {
    save({ errors: { 'get_screenshot:2-0': 'MCP limit reached for this week' } });
    const { code, output } = await check(['Card', 'Tiles', 'Card']);
    expect(code).toBe(1);
    expect(output).toMatch(/✓ Card: .*\n\s+✗ Tiles\n\s+Not checked\.\n/);
    expect(output).toContain('✗ MCP limit reached for this week. Paper’s counted calls are used up until it resets them, also for the live mirror.');
    expect(output).toContain('3 counted Paper calls (get_jsx 2, get_screenshot 1). Nothing in Paper was changed.');
    expect(output).toContain('1 of 3 frames were compared before it stopped.');
    const report = readFileSync(join(files().out, 'index.html'), 'utf8');
    expect(report).toContain('stopped, with 2 of 3 frames not checked');
    expect(existsSync(join(files().out, '01-card', 'diff.png'))).toBe(true);
    save({ errors: undefined });
  }, 60_000);

  it('says how many counted calls it plans, and stops before going over --max-calls', async () => {
    save({});
    const { code, output } = await check(['Card', 'Tiles', 'Card'], { args: ['--max-calls', '5'] });
    expect(code).toBe(1);
    expect(output).toContain('Comparing 3 frames with Paper’s screenshots: 6 counted Paper calls');
    expect(output).toContain('--max-calls 5: it stops before going over, after 2 frames at most, or sooner when frames have layers shown as Paper’s pictures.');
    expect(output).toContain('✗ It stopped at --max-calls 5: a frame takes 2.');
    expect(output).toContain('4 counted Paper calls (get_jsx 2, get_screenshot 2).');
  }, 60_000);

  it('spends only get_jsx on a frame the mirror can’t draw, and says which layers are Paper’s own pictures', async () => {
    const widgets = [1, 2, 3, 4, 5].map((i) => `<Widget${i} id="9-${i}" style={{ width: '40px', height: '40px' }} />`).join('');
    save({ jsx: { ...ours, '1-0': '(<div style={{ ', '2-0': card(16, widgets) }, screenshots: { ...paperShots(), '2-0': join(folder, 'card.jpg'), ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`9-${i}`, join(folder, 'small-1.jpg')])) } });
    state.frames = [{ ...FRAMES[0] }, { ...FRAMES[1], width: 320, height: 200 }];
    save({});
    const { output } = await check(['Card', 'Tiles']);
    expect(output).toMatch(/✗ Card\n\s+The mirror can’t draw this frame \(on screen it shows Paper’s picture of it\), so it isn’t compared\./);
    expect(output).toMatch(/4 layers are shown as Paper’s own pictures \(\d+% of the frame\): there, Paper is compared with itself\./);
    expect(output).toContain('1 more layer the mirror can’t draw had no picture (Paper gives 4 a frame), and is drawn as the mirror can.');
    // Card: get_jsx. Tiles: get_jsx, 4 layers' pictures and the frame's.
    expect(output).toContain('7 counted Paper calls (get_jsx 2, get_screenshot 5).');
    state.frames = FRAMES;
    save({ jsx: ours, screenshots: paperShots() });
  }, 60_000);

  it('stops before a frame’s layer pictures when they would go over --max-calls, having spent only its get_jsx', async () => {
    const widgets = [1, 2, 3, 4, 5].map((i) => `<Widget${i} id="9-${i}" style={{ width: '40px', height: '40px' }} />`).join('');
    save({ jsx: { ...ours, '1-0': card(16, widgets) }, screenshots: { ...paperShots(), ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`9-${i}`, join(folder, 'small-1.jpg')])) } });
    const { code, output } = await check(['Card', 'Tiles'], { args: ['--max-calls', '5'] });
    expect(code).toBe(1);
    expect(output).toMatch(/✗ Card\n\s+Not checked\./);
    expect(output).toContain('✗ It stopped at --max-calls 5: “Card” takes 6, with 4 layers shown as Paper’s pictures.');
    expect(output).toContain('1 counted Paper call (get_jsx 1).');
    expect(calls().filter(({ name }) => name === 'get_screenshot')).toEqual([]);
    save({ jsx: ours, screenshots: paperShots() });
  }, 60_000);

  it('names the host of an image the mirror leaves out on that frame’s line and in the report, and scores it as before', async () => {
    const card16 = (src: string) => card(16, `<img${src} style={{ width: '40px', height: '40px' }} />`);
    // The mirror leaves the image out, as on screen: the frame scores as it
    // does with no picture there at all.
    save({ jsx: { ...ours, '1-0': card16('') } });
    const before = await check(['Card']);
    expect(before.output).not.toContain('left out');
    save({ jsx: { ...ours, '1-0': card16(' src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Example.jpg"') } });
    const { code, output } = await check(['Card']);
    const line = /\n {2}[✓✗] Card[^\n]*\n/;
    expect(output.match(line)?.[0]).toBe(before.output.match(line)?.[0]);
    expect(code).toBe(before.code);
    expect(output).toMatch(/[✓✗] Card[^\n]*\n(\s+[^\n]*\n)*?\s+An image from upload\.wikimedia\.org is left out, as the mirror leaves it out: it shows only images from Paper\.\n/);
    expect(readFileSync(join(files().out, 'index.html'), 'utf8')).toContain('An image from upload.wikimedia.org is left out, as the mirror leaves it out');
    save({ jsx: ours });
  }, 60_000);

  it('fails Paper’s screenshot at another scale, or of another shape', async () => {
    save({ screenshots: { ...paperShots(), '1-0': join(folder, 'small-1.jpg'), '2-0': join(folder, 'card.jpg') } });
    const { output } = await check(['Card', 'Tiles']);
    expect(output).toContain('Paper’s screenshot is at 1x, not 2x. To compare this frame at 1x, give it "scale": 1 in the list.');
    expect(output).toContain('Paper’s screenshot is 640 × 400 px, which isn’t this frame (360 × 120) at 2x, so it can’t be compared.');
    save({ screenshots: paperShots() });
  }, 60_000);

  it('stops once when another file is open, before any counted call', async () => {
    save({});
    const { code, output } = await check({ file: 'file2', frames: ['Card', 'Tiles'] });
    expect(code).toBe(1);
    expect(output.match(/Another file is open in Paper/g)).toHaveLength(1);
    expect(output).toContain('✗ Another file is open in Paper, not file2: open the one in the list, and run it again.');
    expect(output).toContain('0 counted Paper calls. Nothing in Paper was changed. The file open in Paper is file1.');
  }, 60_000);

  it('says to open Paper Desktop when Paper isn’t answering', async () => {
    writeFileSync(join(folder, 'gone.cjs'), 'process.exit(3);\n');
    const { code, output } = await check(['Card'], { env: { PAPER_MIRROR_PAPER_CLI: join(folder, 'gone.cjs') } });
    expect(code).toBe(1);
    expect(output).toContain('✗ Paper isn’t answering (Paper API unavailable). Open Paper Desktop, with the file the list is for, and run it again.');
  }, 60_000);

  it('stops at the first call Paper doesn’t answer, instead of waiting on every frame', async () => {
    save({ hang: ['get_screenshot'] });
    const { code, output, seconds } = await check(['Card', 'Tiles', 'Card']);
    expect(code).toBe(1);
    expect(output).toContain('✗ Paper stopped answering (no answer in 15 s). Open Paper Desktop');
    expect(output).toContain('1 counted Paper call (get_jsx 1), and 1 more Paper didn’t answer, which it may have counted.');
    expect(seconds).toBeLessThan(30);
    save({ hang: undefined });
  }, 90_000);

  it('stops when Paper doesn’t answer as a frame is let go, instead of waiting on every frame', async () => {
    save({ hang: ['finish_working_on_nodes'] });
    const { code, output, seconds } = await check(['Card', 'Tiles', 'Card']);
    expect(code).toBe(1);
    expect(output).toMatch(/✓ Card: /);
    expect(output).toContain('✗ Paper stopped answering (no answer in 15 s). Open Paper Desktop');
    expect(output).toContain('1 of 3 frames were compared before it stopped.');
    expect(calls().filter(({ name }) => name === 'finish_working_on_nodes')).toHaveLength(1);
    expect(seconds).toBeLessThan(30);
    save({ hang: undefined });
  }, 90_000);

  it('says so when Paper doesn’t answer as the last frame is let go, though nothing came after it to stop', async () => {
    save({ hang: ['finish_working_on_nodes'] });
    const { code, output } = await check(['Card']);
    expect(code).toBe(0);
    expect(output).toMatch(/✓ Card: /);
    expect(output).toContain('Paper didn’t answer when the last frame was let go (no answer in 15 s): the mirror’s marks may stay on it until Paper drops them.');
    expect(output).toContain('Every frame matches Paper.');
    expect(readFileSync(join(files().out, 'index.html'), 'utf8')).toContain('the mirror’s marks may stay on it until Paper drops them.');
    save({ hang: undefined });
  }, 90_000);

  // Ctrl-C, Ctrl-\ or closing the terminal reach Paper's relay too, which can
  // quit before the check hears it.
  it.skipIf(WINDOWS)('says it was stopped, not that Paper stopped answering, when Ctrl-C ends Paper’s relay first', async () => {
    save({ quit: 'get_screenshot' });
    const { code, output } = await check(['Card', 'Tiles']);
    expect(code).toBe(130);
    expect(output).toContain('✗ Stopped.');
    expect(output).not.toContain('Paper stopped answering');
    expect(readFileSync(join(files().out, 'index.html'), 'utf8')).not.toContain('Paper stopped answering');
    save({ quit: undefined });
  }, 60_000);

  // A shell script stands in for Chrome, and Windows can't run one.
  it.skipIf(WINDOWS)('lets Chrome look up only the hosts a preview loads from', async () => {
    save({});
    writeFileSync(join(folder, 'noting-chrome'), `#!/bin/sh\nprintf '%s\\n' "$@" > "${join(folder, 'chrome-args')}"\nexec "${findChrome()}" "$@"\n`, { mode: 0o755 });
    const { code, output } = await check(['Card'], { env: { CHROME_PATH: join(folder, 'noting-chrome') } });
    expect(output).toMatch(/✓ Card: /);
    expect(code).toBe(0);
    expect(readFileSync(join(folder, 'chrome-args'), 'utf8').split('\n')).toContain(`--host-resolver-rules=MAP * ~NOTFOUND${['127.0.0.1', ...PREVIEW_HOSTS].map((host) => `, EXCLUDE ${host}`).join('')}`);
  }, 60_000);

  // A shell script stands in for Chrome, and Windows can't run one.
  it.skipIf(WINDOWS)('stops with the reason when Chrome dies, closes Paper, and leaves no Chrome profile', async () => {
    save({});
    const temporary = mkdtempSync(join(folder, 'tmp-'));
    // Chrome, ended without warning 6 s in.
    writeFileSync(join(folder, 'dying-chrome'), `#!/bin/sh\n"${findChrome()}" "$@" &\nchrome=$!\nsleep 6\nkill -9 $chrome\nwait $chrome\n`, { mode: 0o755 });
    const { code, output, seconds } = await check(Array(40).fill('Card'), { env: { CHROME_PATH: join(folder, 'dying-chrome'), ...temp(temporary) } });
    expect(code).toBe(1);
    expect(output).toContain('✗ Chrome stopped, so the rest weren’t checked.');
    expect(output).toMatch(/\d+ of 40 frames were compared before it stopped\./);
    expect(seconds).toBeLessThan(40);
    expect(calls().at(-1)).toEqual({ name: 'hung up' });
    expect(readdirSync(temporary).filter((name) => name.startsWith('pmirror-check-'))).toEqual([]);
  }, 90_000);

  // Windows can't ask a process to stop: kill ends it there and then. Chrome
  // is in a process group of its own, so closing the terminal (SIGHUP) or
  // Ctrl-\ (SIGQUIT) reaches only the check, which takes it down.
  it.skipIf(WINDOWS).each([['SIGTERM', 143], ['SIGHUP', 129], ['SIGQUIT', 131]] as const)('closes Chrome and Paper and takes the profile away on %s', async (name, number) => {
    save({});
    const temporary = mkdtempSync(join(folder, 'tmp-'));
    // Once: a second one ends it at once, as a second Ctrl-C does.
    let sent = false;
    const { code, seconds } = await check(Array(40).fill('Card'), {
      env: temp(temporary),
      until: (output, running) => { if (!sent && output.includes('✓ Card')) { sent = true; running.kill(name); } },
    });
    expect(code).toBe(number);
    expect(seconds).toBeLessThan(30);
    expect(calls().at(-1)).toEqual({ name: 'hung up' });
    expect(readdirSync(temporary).filter((name) => name.startsWith('pmirror-check-'))).toEqual([]);
    let running = '';
    try { running = execFileSync('pgrep', ['-f', temporary]).toString(); } catch { /* none */ }
    expect(running).toBe('');
  }, 90_000);

  // Killed outright, it can run nothing: Chrome quits by itself as its pipe
  // closes, and Paper's relay as its input does. Only Chrome's profile is left
  // in the temporary folder.
  it.skipIf(WINDOWS)('leaves no Chrome running when it’s killed outright, only Chrome’s profile', async () => {
    save({});
    const temporary = mkdtempSync(join(folder, 'tmp-'));
    const { code } = await check(Array(40).fill('Card'), {
      env: temp(temporary),
      until: (output, running) => { if (output.includes('✓ Card')) running.kill('SIGKILL'); },
    });
    expect(code).toBe(null);
    const running = () => { try { return execFileSync('pgrep', ['-f', temporary]).toString(); } catch { return ''; } };
    for (const at = Date.now(); (running() || calls().at(-1)?.name !== 'hung up') && Date.now() - at < 10_000;) await new Promise((done) => setTimeout(done, 100));
    expect(running()).toBe('');
    expect(calls().at(-1)).toEqual({ name: 'hung up' });
    expect(readdirSync(temporary).filter((name) => name.startsWith('pmirror-check-'))).toHaveLength(1);
  }, 90_000);

  // A bug in the check itself, put in from outside: as the first frame is
  // printed, something throws where nothing catches it.
  it.each([['an exception', "setImmediate(() => { throw new Error('boom'); })"], ['a promise rejected', "void Promise.reject(new Error('boom'))"]])('stops on %s nothing caught, closes Chrome and Paper, and still writes the report', async (_kind, fault) => {
    save({});
    const temporary = mkdtempSync(join(folder, 'tmp-'));
    const bug = join(folder, 'bug.mjs');
    writeFileSync(bug, `const write = process.stdout.write.bind(process.stdout);
let once = false;
process.stdout.write = (chunk, ...rest) => {
  const written = write(chunk, ...rest);
  if (!once && String(chunk).includes('✓ Card')) { once = true; ${fault}; }
  return written;
};
`);
    const { code, output, seconds } = await check(Array(40).fill('Card'), { env: { ...temp(temporary), NODE_OPTIONS: `--import=${pathToFileURL(bug).href}` } });
    expect(code).toBe(1);
    expect(output).toContain('✗ It stopped on an error in the check: boom');
    expect(output).toMatch(/\d+ of 40 frames were compared before it stopped\./);
    expect(readFileSync(join(files().out, 'index.html'), 'utf8')).toContain('It stopped on an error in the check: boom');
    expect(seconds).toBeLessThan(30);
    expect(calls().at(-1)).toEqual({ name: 'hung up' });
    expect(readdirSync(temporary).filter((name) => name.startsWith('pmirror-check-'))).toEqual([]);
  }, 90_000);

  it('stops at the first frame with a shader when the shaders’ script isn’t built, before its layer pictures, and doesn’t call it drift', async () => {
    // With two layers the mirror can't draw, which Paper's pictures would stand in for.
    const widgets = [1, 2].map((i) => `<Widget${i} id="9-${i}" style={{ width: '40px', height: '40px' }} />`).join('');
    const shader = `/** @paper-design/shaders-react@0.0.82 */\nimport { MeshGradient } from '@paper-design/shaders-react';\n\n(<div style={{ width: '320px', height: '200px' }}><MeshGradient id="1-1" colors={['#ff0080', '#7928ca']} style={{ width: 320, height: 200 }} />${widgets}</div>)`;
    save({ jsx: { ...ours, '1-0': shader }, screenshots: { ...paperShots(), '9-1': join(folder, 'small-1.jpg'), '9-2': join(folder, 'small-1.jpg') } });
    const before = process.env.PAPER_STANDIN;
    process.env.PAPER_STANDIN = files().state;
    try {
      const { results, calls: counted, stopped } = await runCheck({
        config: readConfig(JSON.stringify({ frames: ['Card', 'Tiles'] })),
        runtime: null,
        paperFactory: (canRead: () => boolean, options: object) => new PaperClient(canRead, { ...options, paperCli: join(folder, 'paper.cjs') }),
      });
      expect(stopped).toBe('This frame has a Paper shader, and the shaders’ script isn’t built: run npm run build first.');
      expect(results.map(({ reasons }) => reasons)).toEqual([['Not checked.']]);
      expect(counted).toEqual({ get_jsx: 1 });
    } finally {
      process.env.PAPER_STANDIN = before;
      save({ jsx: ours, screenshots: paperShots() });
    }
  }, 60_000);
});

describe.skipIf(!hasBrowser)('the Chrome check:render drives', () => {
  it('fails a request it doesn’t answer in time, and every waiting one at once when it dies, and takes its profile away', async () => {
    const chrome = await openChrome(findChrome(), { wait: 1000 });
    const profile = chrome.process.spawnargs.find((arg) => arg.startsWith('--user-data-dir='))!.split('=')[1];
    await expect(chrome.run(() => new Promise(() => {}))).rejects.toThrow(new ChromeError('Chrome didn’t answer in 1 s'));
    const waiting = chrome.run(() => new Promise(() => {}), [], 60_000);
    const started = Date.now();
    chrome.process.kill('SIGKILL');
    await expect(waiting).rejects.toThrow(ChromeError);
    expect(Date.now() - started).toBeLessThan(5000);
    await expect(chrome.run(() => 1)).rejects.toThrow('Chrome stopped');
    await chrome.close();
    expect(existsSync(profile)).toBe(false);
  }, 60_000);

  // Its own services (Google sign-in, Safe Browsing and the like) reach
  // nothing, and neither does a page, but for the hosts it's given. (With no
  // network, Google isn't reached either way.)
  it('reaches no host on the internet but those it’s given', async () => {
    const chrome = await openChrome(findChrome(), { hosts: ['example.com'] });
    try {
      const reached = await chrome.run(async () => {
        try {
          await fetch('https://www.google.com/', { mode: 'no-cors', cache: 'no-store' });
          return true;
        } catch {
          return false;
        }
      }, [], 30_000);
      expect(reached).toBe(false);
      expect(chrome.process.spawnargs).toContain('--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE example.com');
    } finally {
      await chrome.close();
    }
  }, 60_000);

  it('takes its profile away when Chrome doesn’t start', async () => {
    const temporary = mkdtempSync(join(tmpdir(), 'pm-chrome-'));
    const before = { ...process.env };
    Object.assign(process.env, temp(temporary));
    try {
      // Node.js, given Chrome's options, quits at once.
      await expect(openChrome(process.execPath)).rejects.toThrow('Chrome didn’t start');
      expect(readdirSync(temporary).filter((name) => name.startsWith('pmirror-check-'))).toEqual([]);
    } finally {
      for (const name of Object.keys(temp(''))) {
        if (before[name] === undefined) delete process.env[name]; else process.env[name] = before[name];
      }
      rmSync(temporary, { recursive: true, force: true });
    }
  }, 60_000);
});
