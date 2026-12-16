import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GET } from '../api/start.js';
import { windowsFiles } from '../bridge/install.mjs';
import { powershell } from './powershell';

const WINDOWS = process.platform === 'win32';

const fetchScript = (headers, os = 'mac') => GET(new Request(`https://x/api/start?os=${os}`, { headers }));

describe('start scripts', () => {
  it('writes the requesting site into the Mac script, which is valid shell', async () => {
    const response = await fetchScript({ host: 'example-mirror.vercel.app' });
    const script = await response.text();
    expect(script).toContain("SITE='https://example-mirror.vercel.app'");
    expect(script.trimEnd().endsWith('main "$@"')).toBe(true);
    const file = join(mkdtempSync(join(tmpdir(), 'pm-')), 'start.sh');
    writeFileSync(file, script);
    if (!WINDOWS) execFileSync('sh', ['-n', file]);
  });

  it('writes the site into the Windows script', async () => {
    const script = await (await fetchScript({ host: 'example-mirror.vercel.app' }, 'windows')).text();
    expect(script).toContain("$Site = 'https://example-mirror.vercel.app'");
    expect(script).toContain('"`n"');
    expect(script).toContain("-replace '\\.zip$', ''");
  });

  it('install mode always uses the private Node.js copy and registers at login', async () => {
    const mac = await (await GET(new Request('https://x/api/start?os=mac&mode=install', { headers: { host: 'a.vercel.app' } }))).text();
    expect(mac).toContain('if [ "1" != "1" ]');
    expect(mac).toContain('--site "$SITE" --install');
    const file = join(mkdtempSync(join(tmpdir(), 'pm-')), 'install.sh');
    writeFileSync(file, mac);
    if (!WINDOWS) execFileSync('sh', ['-n', file]);
    const windows = await (await GET(new Request('https://x/api/start?os=windows&mode=install', { headers: { host: 'a.vercel.app' } }))).text();
    expect(windows).toContain('if ($system -and $false)');
    expect(windows).toContain('--site $Site --install');
  });

  it('uses http for a local dev site and refuses hosts that could inject shell', async () => {
    expect(await (await fetchScript({ host: 'localhost:3000' })).text()).toContain("SITE='http://localhost:3000'");
    expect((await fetchScript({ host: "evil.com';rm -rf ~;'" })).status).toBe(400);
    expect((await fetchScript({ host: 'a.com', 'x-forwarded-host': 'b.com$(id)' })).status).toBe(400);
  });
});

// The scripts themselves, run by Windows PowerShell.
describe.runIf(WINDOWS)('Windows scripts in PowerShell', () => {
  it('are all valid PowerShell', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'pm-ps-'));
    const site = 'https://example-mirror.vercel.app';
    const scripts = {
      'start.ps1': await (await GET(new Request('https://x/api/start?os=windows', { headers: { host: 'a.vercel.app' } }))).text(),
      'install.ps1': await (await GET(new Request('https://x/api/start?os=windows&mode=install', { headers: { host: 'a.vercel.app' } }))).text(),
      ...Object.fromEntries(Object.entries(windowsFiles({ site, dir: "C:\\Users\\o'neil\\pm", node: 'C:\\pm\\node.exe' })).filter(([key]) => key.endsWith('Script')).map(([key, script]) => [`site-${key}.ps1`, script])),
      'npm-launcherScript.ps1': windowsFiles({ site: null, dir: 'C:\\pm', node: 'C:\\pm\\node.exe', npmCli: 'C:\\npm\\npm-cli.js' }).launcherScript,
    };
    expect(Object.keys(scripts)).toHaveLength(6);
    for (const [name, script] of Object.entries(scripts)) writeFileSync(join(dir, name), script);
    const check = join(dir, 'check.ps1');
    writeFileSync(check, `$bad = 0
Get-ChildItem -Path $PSScriptRoot -Filter *.ps1 | Where-Object Name -ne 'check.ps1' | ForEach-Object {
  $errors = $null
  [System.Management.Automation.Language.Parser]::ParseFile($_.FullName, [ref]$null, [ref]$errors) | Out-Null
  foreach ($e in $errors) { Write-Output "$($_.Name): $($e.Message)"; $bad++ }
}
exit $bad
`);
    const { status, output } = await powershell(check);
    expect(output.trim()).toBe('');
    expect(status).toBe(0);
    rmSync(dir, { recursive: true, force: true });
  }, 60_000);

  // A site on this computer serves a stand-in helper that writes down how it
  // was started, and with which Node.js.
  async function serve(helper: string | null) {
    const server = createServer((request, response) => {
      if (request.url === '/bridge.mjs' && helper) response.end(helper);
      else { response.statusCode = 404; response.end('Not found'); }
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    return { host: `127.0.0.1:${(server.address() as import('node:net').AddressInfo).port}`, close: () => new Promise((done) => server.close(done)) };
  }
  const HELPER = "import { writeFileSync } from 'node:fs';\nwriteFileSync(new URL('./started.json', import.meta.url), JSON.stringify({ node: process.execPath, args: process.argv.slice(2) }));\n";
  const run = async (mode: string, helper: string | null, prepare = (_dir: string) => {}) => {
    const site = await serve(helper);
    const dir = mkdtempSync(join(tmpdir(), "pm it's-"));
    const home = join(dir, 'home');
    mkdirSync(home);
    prepare(home);
    try {
      const script = await (await GET(new Request(`https://x/api/start?os=windows${mode}`, { headers: { host: site.host } }))).text();
      expect(script).toContain(`$Site = 'http://${site.host}'`);
      const file = join(dir, 'start.ps1');
      writeFileSync(file, script);
      const { status, output } = await powershell(file, { PAPER_MIRROR_HOME: home });
      const started = existsSync(join(home, 'started.json')) ? JSON.parse(readFileSync(join(home, 'started.json'), 'utf8')) : null;
      return { status, output, started, site: `http://${site.host}`, home };
    } finally {
      await site.close();
    }
  };

  it('starts the helper from the site with Node.js 20 or newer', async () => {
    const { status, output, started, site } = await run('', HELPER);
    expect(status, output).toBe(0);
    expect(started.args).toEqual(['--site', site]);
  }, 150_000);

  it('installs with its own copy of Node.js, never the system one', async () => {
    const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
    // A copy it downloaded before.
    const { status, output, started, site, home } = await run('&mode=install', HELPER, (home) => {
      mkdirSync(join(home, `node-v24.0.0-win-${arch}`));
      copyFileSync(process.execPath, join(home, `node-v24.0.0-win-${arch}`, 'node.exe'));
    });
    expect(status, output).toBe(0);
    expect(started.args).toEqual(['--site', site, '--install']);
    expect(started.node.toLowerCase()).toBe(join(home, `node-v24.0.0-win-${arch}`, 'node.exe').toLowerCase());
  }, 150_000);

  it('fails, and starts nothing, when the site has no helper', async () => {
    const { status, started } = await run('', null);
    expect(status).not.toBe(0);
    expect(started).toBe(null);
  }, 150_000);
});
