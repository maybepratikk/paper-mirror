// "Install once": registers the helper to start at login, per user, without admin rights.
//   macOS: a LaunchAgent in ~/Library/LaunchAgents that runs a small launcher script.
//   Windows: a scheduled task at logon, or a Startup-folder shortcut if that's refused.
// The launcher refreshes bridge.mjs on every start, so updates reach installed
// helpers: from the site (Vercel installs) or from npm (npm installs, site null). Exit code 75 from the helper means "restart to update".
import { execFile } from 'node:child_process';
import { chmod, mkdir, writeFile } from 'node:fs/promises';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { MAC_UNINSTALL, WINDOWS_UNINSTALL } from './commands.mjs';

export const LABEL = 'app.papermirror.helper';
export const TASK_NAME = 'Paper Mirror';
export const UPDATE_EXIT_CODE = 75;
// The installed helper's answer to `bridge.mjs keep <package>` when that package
// from npm isn't newer.
export const KEEP_EXIT_CODE = 76;

// What the launchers of npm installs do with the helper they downloaded. After a
// release, npm still gives out the old version for a few minutes, so they ask
// the current helper first.
const MAC_REPLACE = `    # Keep the current helper if this one isn't newer.
    "$NODE" bridge.mjs keep .update/*.tgz >/dev/null 2>&1
    [ "$?" -eq ${KEEP_EXIT_CODE} ] || mv .update/package/bridge.mjs bridge.mjs
`;
const WINDOWS_REPLACE = `{
        # Keep the current helper if this one isn't newer.
        & $Node $Bridge keep $Tgz.Name *> $null
        if ($LASTEXITCODE -ne ${KEEP_EXIT_CODE}) { Move-Item -Force $New $Bridge }
      }`;

// The launcher of an older npm install, as this version would write it. Older
// ones got the package by its first name (paper-mirror), trusted npm's
// short-lived cache, or took whatever version npm answered with. On Windows, they
// looked for the download under a name with a backspace in it and never found it.
export const refreshNpmLauncher = (script) => script
  .replaceAll('pack paper-mirror@latest', 'pack pmirror@latest')
  .replaceAll('pack pmirror@latest --silent', 'pack pmirror@latest --prefer-online --silent')
  .replace(/^    mv \.update\/package\/bridge\.mjs bridge\.mjs\n/m, () => MAC_REPLACE)
  .replace("'package\bridge.mjs'", () => "'package\\bridge.mjs'")
  .replace(/(?<=-eq '#!\/usr\/bin\/env node'\) ){ Move-Item -Force \$New \$Bridge }/, () => WINDOWS_REPLACE);

const sh = (value) => `'${String(value).replace(/'/g, `'\\''`)}'`;
const ps = (value) => `'${String(value).replace(/['\u2018-\u201B]/g, '$&$&')}'`;
const xml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

export function macFiles({ site, dir, node, home, npmCli }) {
  const launcher = join(dir, 'Paper Mirror Helper');
  const log = join(dir, 'bridge.log');
  const plistPath = join(home, 'Library', 'LaunchAgents', `${LABEL}.plist`);
  return {
    launcher,
    plistPath,
    launcherScript: `#!/bin/sh
# Paper Mirror helper for ${site ?? 'localhost (from npm)'}. Started at login by launchd.
DIR=${sh(dir)}
${site ? `SITE=${sh(site)}` : `NPM=${sh(npmCli)}`}
NODE=${sh(node)}
cd "$DIR" || exit 1
while :; do
  if [ -f bridge.log ] && [ "$(wc -c < bridge.log)" -gt 1048576 ]; then : > bridge.log; fi
${site ? `  # Get the latest helper from the site. Keep the current one if offline.
  if curl -fsSL --proto '=https' --proto-redir '=https' --max-time 30 "$SITE/bridge.mjs" -o bridge.mjs.part && head -n 1 bridge.mjs.part | grep -q '^#!/usr/bin/env node'; then
    mv bridge.mjs.part bridge.mjs
  else
    rm -f bridge.mjs.part
  fi
  "$NODE" bridge.mjs --site "$SITE" --background` : `  # Get the latest helper from npm (checked against the registry's hash). Keep the current one if offline.
  rm -rf .update && mkdir .update
  if "$NODE" "$NPM" pack pmirror@latest --prefer-online --silent --pack-destination .update >/dev/null 2>&1 && tar -xzf .update/*.tgz -C .update package/bridge.mjs 2>/dev/null && head -n 1 .update/package/bridge.mjs | grep -q '^#!/usr/bin/env node'; then
${MAC_REPLACE}  fi
  rm -rf .update
  "$NODE" bridge.mjs --background`}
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

export function windowsFiles({ site, dir, node, npmCli }) {
  const launcher = join(dir, 'launcher.ps1');
  const args = `-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "${launcher}"`;
  return {
    launcher,
    registerPath: join(dir, 'register.ps1'),
    launcherScript: `# Paper Mirror helper for ${site ?? 'localhost (from npm)'}. Started at sign-in.
$Dir = ${ps(dir)}
${site ? `$Site = ${ps(site)}` : `$Npm = ${ps(npmCli)}`}
$Node = ${ps(node)}
$Log = Join-Path $Dir 'bridge.log'
$Bridge = Join-Path $Dir 'bridge.mjs'
$Part = "$Bridge.part"
Set-Location $Dir
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
while ($true) {
  if ((Test-Path $Log) -and (Get-Item $Log).Length -gt 1MB) { Clear-Content $Log }
${site ? `  # Get the latest helper from the site. Keep the current one if offline.
  try {
    Invoke-WebRequest -Uri "$Site/bridge.mjs" -OutFile $Part -UseBasicParsing -TimeoutSec 30
    if ((Get-Content $Part -TotalCount 1) -eq '#!/usr/bin/env node') { Move-Item -Force $Part $Bridge } else { Remove-Item $Part }
  } catch { Remove-Item $Part -ErrorAction SilentlyContinue }
  & $Node $Bridge --site $Site --background 2>&1 | Out-File -Append -Encoding utf8 $Log` : `  # Get the latest helper from npm (checked against the registry's hash). Keep the current one if offline.
  $Update = Join-Path $Dir '.update'
  try {
    Remove-Item -Recurse -Force $Update -ErrorAction SilentlyContinue
    New-Item -ItemType Directory $Update | Out-Null
    & $Node $Npm pack pmirror@latest --prefer-online --silent --pack-destination $Update *> $null
    $Tgz = Get-ChildItem $Update -Filter *.tgz | Select-Object -First 1
    if ($Tgz) {
      tar -xzf $Tgz.FullName -C $Update package/bridge.mjs
      $New = Join-Path $Update 'package\\bridge.mjs'
      if ((Test-Path $New) -and (Get-Content $New -TotalCount 1) -eq '#!/usr/bin/env node') ${WINDOWS_REPLACE}
    }
  } catch { }
  Remove-Item -Recurse -Force $Update -ErrorAction SilentlyContinue
  & $Node $Bridge --background 2>&1 | Out-File -Append -Encoding utf8 $Log`}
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

export async function install({ site = null, dir, npmCli = null, node = process.execPath, platform = process.platform, home = homedir(), run = defaultRun }) {
  if (platform === 'darwin') {
    const files = macFiles({ site, dir, node, home, npmCli });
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
    const files = windowsFiles({ site, dir, node, npmCli });
    await writeFile(files.launcher, files.launcherScript);
    await writeFile(join(dir, 'uninstall.ps1'), files.uninstallScript);
    await writeFile(files.registerPath, files.registerScript);
    const method = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', files.registerPath]);
    return { method: method.includes('startup') ? 'startup' : 'task', uninstall: WINDOWS_UNINSTALL };
  }
  throw new Error('Starting at login is available on macOS and Windows. On Linux, use the start command instead.');
}
