import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { install, LABEL, macFiles, windowsFiles, UPDATE_EXIT_CODE } from '../bridge/install.mjs';
import { MAC_UNINSTALL, startCommand } from '../bridge/commands.mjs';

const site = 'https://example-mirror.vercel.app';
const temp = () => mkdtempSync(join(tmpdir(), "pm it's-"));

describe('install at login', () => {
  it('registers a macOS LaunchAgent without touching the real system (fake launchctl)', async () => {
    const home = temp();
    const dir = join(home, '.paper-mirror');
    mkdirSync(dir, { recursive: true });
    const calls = [];
    const result = await install({ site, dir, node: join(dir, 'node/bin/node'), platform: 'darwin', home, run: async (cmd, args) => { calls.push([cmd, ...args]); return ''; } });
    expect(result).toEqual({ method: 'launchagent', uninstall: MAC_UNINSTALL });
    const plist = join(home, 'Library/LaunchAgents', `${LABEL}.plist`);
    expect(calls.map((c) => c.slice(0, 2))).toEqual([['launchctl', 'bootout'], ['launchctl', 'bootstrap']]);
    expect(calls[1][3]).toBe(plist);
    execFileSync('plutil', ['-lint', plist]);
    expect(readFileSync(plist, 'utf8')).toContain('<key>RunAtLoad</key><true/>');
    const launcher = join(dir, 'Paper Mirror Helper');
    expect(statSync(launcher).mode & 0o111).not.toBe(0);
    execFileSync('sh', ['-n', launcher]);
    execFileSync('sh', ['-n', join(dir, 'uninstall.sh')]);
  });

  it('quotes paths with spaces and apostrophes safely in the launcher', () => {
    const { launcherScript } = macFiles({ site, dir: "/Users/o'neil/My Stuff/.paper-mirror", node: '/x/node', home: '/Users/o\'neil' });
    expect(launcherScript).toContain(`DIR='/Users/o'\\''neil/My Stuff/.paper-mirror'`);
    expect(launcherScript).toContain(`[ "$code" -eq ${UPDATE_EXIT_CODE} ]`);
  });

  it('writes the Windows launcher, uninstaller, and registration script', async () => {
    const dir = temp();
    const calls = [];
    const result = await install({ site, dir, node: 'C:\\pm\\node.exe', platform: 'win32', run: async (cmd, args) => { calls.push([cmd, ...args]); return 'startup'; } });
    expect(result.method).toBe('startup');
    expect(calls[0][0]).toBe('powershell.exe');
    for (const file of ['launcher.ps1', 'uninstall.ps1', 'register.ps1']) expect(existsSync(join(dir, file))).toBe(true);
    const { registerScript, launcherScript } = windowsFiles({ site, dir: "C:\\Users\\o'neil\\pm", node: 'C:\\pm\\node.exe' });
    expect(registerScript).toContain("$Dir = 'C:\\Users\\o''neil\\pm'");
    expect(registerScript).toContain('New-ScheduledTaskTrigger -AtLogOn');
    expect(registerScript).toContain('GetFolderPath(\'Startup\')');
    expect(registerScript).not.toMatch(/\$Args\b/);
    expect(launcherScript).toContain(`if ($code -eq ${UPDATE_EXIT_CODE}) { continue }`);
  });

  it('refuses other platforms with a clear message', async () => {
    await expect(install({ site, dir: temp(), platform: 'linux' })).rejects.toThrow(/macOS and Windows/);
  });

  it('builds the commands the setup page shows', () => {
    expect(startCommand('mac', site, true)).toBe(`curl -fsSL ${site}/install | sh`);
    expect(startCommand('windows', site, false)).toBe(`powershell -c "irm ${site}/start.ps1 | iex"`);
  });

  it("shows npm commands on the helper's own page, never a localhost script URL", () => {
    for (const os of ["mac", "windows"]) {
      expect(startCommand(os, null, true)).toBe("npx pmirror install");
      expect(startCommand(os, null, false)).toBe("npx pmirror");
    }
  });

  it("updates npm installs from npm, with no site", () => {
    const mac = macFiles({ site: null, dir: "/Users/a/.paper-mirror", node: "/x/node", home: "/Users/a", npmCli: "/x/npm-cli.js" }).launcherScript;
    expect(mac).toContain("pack pmirror@latest");
    expect(mac).toContain(`"\$NODE" bridge.mjs --background`);
    expect(mac).not.toContain("--site");
    expect(mac).not.toContain("curl");
    const win = windowsFiles({ site: null, dir: "C:\\pm", node: "C:\\pm\\node.exe", npmCli: "C:\\npm-cli.js" }).launcherScript;
    expect(win).toContain("pack pmirror@latest");
    expect(win).not.toContain("--site");
  });
});
