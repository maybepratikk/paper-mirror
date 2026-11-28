import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GET } from '../api/start.js';

const fetchScript = (headers, os = 'mac') => GET(new Request(`https://x/api/start?os=${os}`, { headers }));

describe('start scripts', () => {
  it('writes the requesting site into the Mac script, which is valid shell', async () => {
    const response = await fetchScript({ host: 'example-mirror.vercel.app' });
    const script = await response.text();
    expect(script).toContain("SITE='https://example-mirror.vercel.app'");
    expect(script.trimEnd().endsWith('main "$@"')).toBe(true);
    const file = join(mkdtempSync(join(tmpdir(), 'pm-')), 'start.sh');
    writeFileSync(file, script);
    execFileSync('sh', ['-n', file]);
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
    execFileSync('sh', ['-n', file]);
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
