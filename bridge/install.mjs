// "Install once": registers the helper to start at login, per user, without admin rights.
//   macOS: a LaunchAgent in ~/Library/LaunchAgents that runs a small launcher script.
//   Windows: a scheduled task at logon, or a Startup-folder shortcut if that's refused.
// The launcher re-downloads bridge.mjs from the site on every start, so redeploys
// reach installed helpers. Exit code 75 from the helper means "restart to update".
import { execFile } from 'node:child_process';
import { chmod, mkdir, writeFile } from 'node:fs/promises';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { MAC_UNINSTALL, WINDOWS_UNINSTALL } from './commands.mjs';

export const LABEL = 'app.papermirror.helper';
const TASK_NAME = 'Paper Mirror';
export const UPDATE_EXIT_CODE = 75;

const sh = (value) => `'${String(value).replace(/'/g, `'\\''`)}'`;
const ps = (value) => `'${String(value).replace(/['\u2018-\u201B]/g, '$&$&')}'`;
const xml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

export function macFiles({ site, dir, node, home }) {
  const launcher = join(dir, 'Paper Mirror Helper');
  const log = join(dir, 'bridge.log');
  const plistPath = join(home, 'Library', 'LaunchAgents', `${LABEL}.plist`);
  return {
    launcher,
    plistPath,
    launcherScript: `#!/bin/sh
# Paper Mirror helper for ${site}. Started at login by launchd.
DIR=${sh(dir)}
SITE=${sh(site)}
NODE=${sh(node)}
cd "$DIR" || exit 1
while :; do
  if [ -f bridge.log ] && [ "$(wc -c < bridge.log)" -gt 1048576 ]; then : > bridge.log; fi
  # Get the latest helper from the site. Keep the current one if offline.
  if curl -fsSL --proto '=https' --proto-redir '=https' --max-time 30 "$SITE/bridge.mjs" -o bridge.mjs.part && head -n 1 bridge.mjs.part | grep -q '^#!/usr/bin/env node'; then
    mv bridge.mjs.part bridge.mjs
  else
    rm -f bridge.mjs.part
  fi
  "$NODE" bridge.mjs --site "$SITE" --background
  code=$?
  [ "$code" -eq ${UPDATE_EXIT_CODE} ] || exit "$code"
done
`,
    uninstallScript: `#!/bin/sh
# Removes the Paper Mirror helper: stops it, removes the login item and its folder.
launchctl bootout "gui/$(id -u)/${LABEL}" 2>/dev/null
rm -f ${sh(plistPath)}
rm -rf ${sh(dir)}
echo "Paper Mirror helper removed."
`,
    plist: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${xml(launcher)}</string></array>
  <key>WorkingDirectory</key><string>${xml(dir)}</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>${xml(log)}</string>
  <key>StandardErrorPath</key><string>${xml(log)}</string>
</dict>
</plist>
`,
  };
}

export function windowsFiles({ site, dir, node }) {
  const launcher = join(dir, 'launcher.ps1');
  const args = `-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "${launcher}"`;
  return {
    launcher,
    registerPath: join(dir, 'register.ps1'),
    launcherScript: `# Paper Mirror helper for ${site}. Started at sign-in.
$Dir = ${ps(dir)}
$Site = ${ps(site)}
$Node = ${ps(node)}
$Log = Join-Path $Dir 'bridge.log'
$Bridge = Join-Path $Dir 'bridge.mjs'
$Part = "$Bridge.part"
Set-Location $Dir
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
while ($true) {
  if ((Test-Path $Log) -and (Get-Item $Log).Length -gt 1MB) { Clear-Content $Log }
  # Get the latest helper from the site. Keep the current one if offline.
  try {
    Invoke-WebRequest -Uri "$Site/bridge.mjs" -OutFile $Part -UseBasicParsing -TimeoutSec 30
    if ((Get-Content $Part -TotalCount 1) -eq '#!/usr/bin/env node') { Move-Item -Force $Part $Bridge } else { Remove-Item $Part }
  } catch { Remove-Item $Part -ErrorAction SilentlyContinue }
  & $Node $Bridge --site $Site --background 2>&1 | Out-File -Append -Encoding utf8 $Log
  $code = $LASTEXITCODE
  if ($code -eq ${UPDATE_EXIT_CODE}) { continue }
  if ($code -eq 0) { break }
  Start-Sleep -Seconds 30
}
`,
    registerScript: `$ErrorActionPreference = 'Stop'
$Dir = ${ps(dir)}
$LaunchArgs = ${ps(args)}
$User = "$env:USERDOMAIN\\$env:USERNAME"
try {
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $LaunchArgs -WorkingDirectory $Dir
  $trigger = New-ScheduledTaskTrigger -AtLogOn -User $User
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
  $principal = New-ScheduledTaskPrincipal -UserId $User -LogonType Interactive -RunLevel Limited
  Register-ScheduledTask -TaskName ${ps(TASK_NAME)} -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
  Start-ScheduledTask -TaskName ${ps(TASK_NAME)}
  Write-Output 'task'
} catch {
  # Some PCs don't let standard users create logon tasks. The Startup folder always works.
  $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Startup')) '${TASK_NAME}.lnk'))
  $shortcut.TargetPath = (Get-Command powershell.exe).Source
  $shortcut.Arguments = $LaunchArgs
  $shortcut.WorkingDirectory = $Dir
  $shortcut.WindowStyle = 7
  $shortcut.Save()
  Start-Process -FilePath powershell.exe -ArgumentList $LaunchArgs -WindowStyle Hidden
  Write-Output 'startup'
}
`,
    uninstallScript: `# Removes the Paper Mirror helper: stops it, removes the login item and its folder.
$Dir = ${ps(dir)}
Unregister-ScheduledTask -TaskName ${ps(TASK_NAME)} -Confirm:$false -ErrorAction SilentlyContinue
Remove-Item (Join-Path ([Environment]::GetFolderPath('Startup')) '${TASK_NAME}.lnk') -ErrorAction SilentlyContinue
Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='powershell.exe'" |
  Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -like "*$Dir*" -and $_.CommandLine -notlike '*uninstall.ps1*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 1
Remove-Item -Recurse -Force $Dir -ErrorAction SilentlyContinue
Write-Output 'Paper Mirror helper removed.'
`,
  };
}

const exec = promisify(execFile);
async function defaultRun(command, args) {
  const { stdout } = await exec(command, args, { windowsHide: true });
  return stdout.trim();
}

export async function install({ site, dir, node = process.execPath, platform = process.platform, home = homedir(), run = defaultRun }) {
  if (platform === 'darwin') {
    const files = macFiles({ site, dir, node, home });
    await mkdir(join(home, 'Library', 'LaunchAgents'), { recursive: true });
    await writeFile(files.launcher, files.launcherScript, { mode: 0o755 });
    await chmod(files.launcher, 0o755);
    await writeFile(join(dir, 'uninstall.sh'), files.uninstallScript, { mode: 0o755 });
    await writeFile(files.plistPath, files.plist, { mode: 0o644 });
    const domain = `gui/${userInfo().uid}`;
    await run('launchctl', ['bootout', `${domain}/${LABEL}`]).catch(() => {});
    await run('launchctl', ['bootstrap', domain, files.plistPath]);
    return { method: 'launchagent', uninstall: MAC_UNINSTALL };
  }
  if (platform === 'win32') {
    const files = windowsFiles({ site, dir, node });
    await writeFile(files.launcher, files.launcherScript);
    await writeFile(join(dir, 'uninstall.ps1'), files.uninstallScript);
    await writeFile(files.registerPath, files.registerScript);
    const method = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', files.registerPath]);
    return { method: method.includes('startup') ? 'startup' : 'task', uninstall: WINDOWS_UNINSTALL };
  }
  throw new Error('Starting at login is available on macOS and Windows. On Linux, use the start command instead.');
}
