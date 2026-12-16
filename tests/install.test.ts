import { describe, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { install, KEEP_EXIT_CODE, LABEL, macFiles, refreshNpmLauncher, TASK_NAME, windowsFiles, UPDATE_EXIT_CODE } from '../bridge/install.mjs';
import { MAC_UNINSTALL, startCommand } from '../bridge/commands.mjs';
import { powershell } from './powershell';

const site = 'https://example-mirror.vercel.app';
const temp = () => mkdtempSync(join(tmpdir(), "pm it's-"));
const WINDOWS = process.platform === 'win32';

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
    if (process.platform === 'darwin') execFileSync('plutil', ['-lint', plist]);
    expect(readFileSync(plist, 'utf8')).toContain('<key>RunAtLoad</key><true/>');
    // Windows has no executable bit, or sh, to check them with.
    if (WINDOWS) return;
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

  // The macOS launcher is a shell script; the next test runs Windows' own.
  it.skipIf(WINDOWS)("only takes a newer helper from npm (or one for a helper too broken to ask)", () => {
    // Runs the real launcher with a stand-in for npm and for both helpers.
    const started = (keep: string) => {
      const dir = temp();
      const bridge = (name: string, answer: string) => `#!/usr/bin/env node\nif (process.argv[2] === 'keep') { ${answer} }\nconsole.log('${name}', ...process.argv.slice(2));\n`;
      mkdirSync(join(dir, "npm/package"), { recursive: true });
      writeFileSync(join(dir, "npm/package/bridge.mjs"), bridge("from npm", ""));
      writeFileSync(join(dir, "npm-cli.cjs"), `require('child_process').execFileSync('tar', ['-czf', process.argv.at(-1) + '/pmirror-1.2.3.tgz', '-C', 'npm', 'package/bridge.mjs']);`);
      writeFileSync(join(dir, "bridge.mjs"), bridge("installed", keep));
      const { launcherScript } = macFiles({ site: null, dir, node: process.execPath, home: dir, npmCli: join(dir, "npm-cli.cjs") });
      const { stdout, status } = spawnSync("sh", ["-c", launcherScript], { encoding: "utf8" });
      expect(status).toBe(0);
      expect(existsSync(join(dir, ".update"))).toBe(false);
      return stdout.trim();
    };
    expect(started(`process.exit(process.argv[3] === '.update/pmirror-1.2.3.tgz' ? ${KEEP_EXIT_CODE} : 0)`)).toBe("installed --background");
    expect(started("process.exit(0)")).toBe("from npm --background");
    expect(started("throw new Error('broken')")).toBe("from npm --background");
  });

  it.runIf(WINDOWS)("only takes a newer helper from npm on Windows too (or one for a helper too broken to ask)", async () => {
    // Runs the real launcher in PowerShell, with a stand-in for npm and for both helpers.
    const started = async (keep: string) => {
      const dir = temp();
      const bridge = (name: string, answer: string) => `#!/usr/bin/env node\nif (process.argv[2] === 'keep') { ${answer} }\nconsole.log('${name}', ...process.argv.slice(2));\n`;
      mkdirSync(join(dir, "npm/package"), { recursive: true });
      writeFileSync(join(dir, "npm/package/bridge.mjs"), bridge("from npm", ""));
      // The launcher runs it in its folder. A path with a drive letter would
      // be read as another computer's by some tars.
      writeFileSync(join(dir, "npm-cli.cjs"), `const { relative } = require('path');\nrequire('child_process').execFileSync('tar', ['-czf', relative(process.cwd(), process.argv.at(-1)) + '/pmirror-1.2.3.tgz', '-C', 'npm', 'package/bridge.mjs']);`);
      writeFileSync(join(dir, "bridge.mjs"), bridge("installed", keep));
      const { launcher, launcherScript } = windowsFiles({ site: null, dir, node: process.execPath, npmCli: join(dir, "npm-cli.cjs") });
      writeFileSync(launcher, launcherScript);
      const { status, output } = await powershell(launcher);
      expect(status, output).toBe(0);
      expect(existsSync(join(dir, ".update"))).toBe(false);
      return readFileSync(join(dir, "bridge.log"), "utf8").replace(/^\uFEFF/, "").trim();
    };
    // Windows' launcher names the download without its folder.
    expect(await started(`process.exit(process.argv[3] === 'pmirror-1.2.3.tgz' ? ${KEEP_EXIT_CODE} : 0)`)).toBe("installed --background");
    expect(await started("process.exit(0)")).toBe("from npm --background");
    expect(await started("throw new Error('broken')")).toBe("from npm --background");
  }, 120_000);

  // For real: this changes what starts at sign-in, so only on a CI machine,
  // never on a PC that may have the helper installed.
  it.runIf(WINDOWS && process.env.GITHUB_ACTIONS === 'true')('installs at sign-in on Windows, and uninstalls, for real', async () => {
    const dir = temp();
    // A helper that stays running, as the real one does. Nothing answers at
    // the site, so the launcher keeps it.
    writeFileSync(join(dir, 'bridge.mjs'), "setInterval(() => {}, 1000);\n");
    const { method } = await install({ site: 'http://127.0.0.1:9', dir, node: process.execPath, platform: 'win32' });
    expect(['task', 'startup']).toContain(method);
    const { status, output } = await powershell(join(dir, 'uninstall.ps1'));
    expect(status, output).toBe(0);
    expect(output).toContain('Paper Mirror helper removed.');
    expect(existsSync(dir)).toBe(false);
    // Nothing is left to start at sign-in.
    const check = join(mkdtempSync(join(tmpdir(), 'pm-left-')), 'left.ps1');
    writeFileSync(check, `$task = Get-ScheduledTask -TaskName '${TASK_NAME}' -ErrorAction SilentlyContinue
$link = Test-Path (Join-Path ([Environment]::GetFolderPath('Startup')) '${TASK_NAME}.lnk')
Write-Output "$([bool]$task) $link"
`);
    expect((await powershell(check)).output.trim()).toBe('False False');
  }, 120_000);

  it("answers the launcher: keep the current helper unless npm's is newer", () => {
    const answer = (file: string) => spawnSync(process.execPath, ["--import", "data:text/javascript,globalThis.PAPER_MIRROR_VERSION='0.7.9'", "bridge/cli.mjs", "keep", file]).status;
    expect(answer(".update/pmirror-0.7.8.tgz")).toBe(KEEP_EXIT_CODE);
    expect(answer(".update/pmirror-0.7.9.tgz")).toBe(KEEP_EXIT_CODE);
    expect(answer(".update/pmirror-0.7.10.tgz")).toBe(0);
    expect(answer(".update/*.tgz")).toBe(0);
  });

  it("brings the launchers of older npm installs up to date", () => {
    const options = { site: null, dir: "/Users/a/.paper-mirror", node: "/x/node", home: "/Users/a", npmCli: "/x/npm-cli.js" };
    const mac = macFiles(options).launcherScript;
    const windows = windowsFiles(options).launcherScript;
    // The same launchers as 0.7.4 and earlier wrote them.
    const macBefore = mac.replace(/    # Keep the current helper if[^]*?(?=  fi\n)/, "    mv .update/package/bridge.mjs bridge.mjs\n");
    const windowsBefore = windows.replace(/\{\n\s+# Keep the current helper if[^]*?\n      \}/, "{ Move-Item -Force $New $Bridge }").replace("package\\bridge.mjs", "package\bridge.mjs");
    expect(macBefore).not.toContain("keep");
    expect(windowsBefore).not.toContain("keep");
    expect(windows).toContain(String.raw`Join-Path $Update 'package\bridge.mjs'`);
    for (const [before, after] of [[macBefore, mac], [windowsBefore, windows]]) {
      const first = before.replace("pack pmirror@latest --prefer-online", "pack paper-mirror@latest");
      expect(refreshNpmLauncher(before)).toBe(after);
      expect(refreshNpmLauncher(first)).toBe(after);
      expect(refreshNpmLauncher(after)).toBe(after);
    }
  });
});
