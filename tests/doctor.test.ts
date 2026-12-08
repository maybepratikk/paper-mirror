import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diagnose, report } from '../bridge/doctor.mjs';
import { ChangedError, ClosedError } from '../bridge/paper.mjs';
import { paperProblems } from '../bridge/paper-tools.mjs';
import { paperTools } from './fake-paper';

const json = (body, ok = true) => ({ ok, json: async () => body });
const offline = async () => { throw new Error('offline'); };

// A fake computer: Paper's state, what answers on the port, npm's latest
// version, and whether a login item is installed.
function setup({ paper = 'open', port = { app: 'paper-mirror', version: '1.0.0', viewers: 1 }, latest = '1.0.0', login = 'npm', platform = 'darwin', paperCli = '/x/paper', tools = paperTools() } = {}) {
  const home = mkdtempSync(join(tmpdir(), 'pm-doctor-'));
  const dataDir = join(home, '.paper-mirror');
  mkdirSync(join(home, 'Library', 'LaunchAgents'), { recursive: true });
  mkdirSync(dataDir, { recursive: true });
  if (login) {
    writeFileSync(join(home, 'Library', 'LaunchAgents', 'app.papermirror.helper.plist'), '<plist/>');
    if (login === 'npm') writeFileSync(join(dataDir, 'Paper Mirror Helper'), 'pack pmirror@latest --prefer-online');
    if (login === 'site') writeFileSync(join(dataDir, 'Paper Mirror Helper'), "SITE='https://mirror.example.com'");
  }
  let closed = false;
  const connectPaper = () => ({
    async connect() { if (paper === 'unreachable') throw new Error('Paper API unavailable'); },
    async basicInfo() { if (paper === 'closed') throw new ClosedError("Paper Desktop isn't running."); if (paper === 'changed') throw new ChangedError('Paper was updated'); return {}; },
    async checkTools() { return tools && paperProblems(tools); },
    close() { closed = true; },
  });
  const fetch = async (url) => {
    if (url.includes('/status')) {
      if (port === null) throw new Error('refused');
      if (port === 'html') return { ok: true, json: async () => { throw new SyntaxError('Unexpected token <'); } };
      return json(port);
    }
    if (latest === null) return offline();
    return json({ version: latest });
  };
  return { options: { version: '1.0.0', port: 47831, dataDir, platform, home, nodeVersion: 'v22.0.0', paperCli, connectPaper, fetch }, wasClosed: () => closed };
}
const run = async (options = {}) => {
  const { options: opts, wasClosed } = setup(options);
  const results = await diagnose(opts);
  return { results, texts: results.map((r) => `${r.status} ${r.text}`), wasClosed };
};

describe('pmirror doctor', () => {
  it('reports everything fine on a working setup, and closes its Paper connection', async () => {
    const { results, wasClosed } = await run();
    expect(results.every((r) => r.status === 'ok')).toBe(true);
    expect(report(results, '1.0.0')).toMatchObject({ problems: 0 });
    expect(report(results, '1.0.0').text).toContain('Everything Paper Mirror needs is in place.');
    expect(wasClosed()).toBe(true);
  });

  it('explains when Paper is closed or unreachable', async () => {
    expect((await run({ paper: 'closed' })).texts).toContain('fail Paper Desktop isn’t running, or has no design file open');
    expect((await run({ paper: 'unreachable' })).texts).toContain('fail Couldn’t reach Paper Desktop');
  });

  it('says when a Paper update changed something the mirror needs', async () => {
    expect((await run()).texts).toContain('ok Paper accepts everything Paper Mirror asks for');
    const tools = paperTools();
    tools.find(({ name }) => name === 'get_jsx').inputSchema.required.push('pageId');
    const changed = tools.filter(({ name }) => name !== 'get_screenshot');
    const { results, texts } = await run({ tools: changed });
    expect(texts).toContain('fail Paper changed get_jsx: it now needs “pageId”, so frames can’t be shown');
    expect(texts).toContain('fail Paper changed get_screenshot: it’s gone, so layers the preview can’t draw itself are left out');
    expect(results.find((result) => result.status === 'fail').fix).toContain('Update Paper Mirror');
    expect(report(results, '1.0.0').text).toContain('2 problems found.');
    // Also when Paper refuses even the first question.
    expect((await run({ paper: 'changed' })).texts).toContain('fail Paper Desktop was updated, and Paper Mirror can’t read it yet');
    expect((await run({ paper: 'changed', tools: changed })).texts).toContain('fail Paper changed get_jsx: it now needs “pageId”, so frames can’t be shown');
    expect((await run({ tools: null })).texts).toContain('warn Paper didn’t say which requests it accepts');
  });

  it('warns when Paper’s paper command is missing', async () => {
    expect((await run({ paperCli: null })).texts[1]).toMatch(/^warn Paper’s paper command wasn’t found/);
  });

  it('tells a missing helper from another app on the port', async () => {
    expect((await run({ port: null })).texts).toContain('warn No helper is running');
    expect((await run({ port: { hello: 'world' } })).texts).toContain('fail Port 47831 is used by another app');
    expect((await run({ port: 'html' })).texts).toContain('fail Port 47831 is used by another app');
  });

  it('checks the login item and where it updates from', async () => {
    expect((await run({ login: 'site' })).texts).toContain('ok Installed to start at login, updating from your site');
    expect((await run({ login: null })).texts).toContain('warn Not installed to start at login');
    expect((await run({ login: 'broken' })).texts).toContain('fail The login item is there but its launcher is missing');
    expect((await run({ platform: 'linux' })).texts.some((t) => t.includes('login'))).toBe(false);
  });

  it('compares the running helper with npm, and copes with being offline', async () => {
    expect((await run({ latest: '1.1.0' })).texts).toContain('warn 1.1.0 is available (running 1.0.0)');
    expect((await run({ latest: '1.0.0' })).texts).toContain('ok Up to date (1.0.0)');
    // Just after a release, npm can still answer with the version before it.
    expect((await run({ latest: '0.9.9' })).texts).toContain('ok Up to date (1.0.0)');
    expect((await run({ latest: null })).texts).toContain('warn Couldn’t reach npm to check for updates');
    const site = await run({ latest: '9.9.9', port: { app: 'paper-mirror', version: '1.0.0', viewers: 0, sites: ['https://mirror.example.com'] } });
    expect(site.texts).toContain('ok Updates come from https://mirror.example.com');
    expect(site.texts.some((t) => t.includes('9.9.9'))).toBe(false);
  });

  it('counts only real problems and shows each fix under its line', async () => {
    const { results } = await run({ paper: 'closed', port: { hello: 'world' }, latest: null });
    const { text, problems } = report(results, '1.0.0');
    expect(problems).toBe(2);
    expect(text).toContain('  ✗ Port 47831 is used by another app\n      Quit it, then run npx pmirror again.');
    expect(text).toContain('2 problems found.');
  });
});
