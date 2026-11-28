// The one-line start commands shown on the setup page fetch these scripts.
// Each uses Node.js 22+ if it's installed; otherwise it downloads a private copy
// of Node.js from nodejs.org, checks its SHA-256, and keeps it in a folder in the
// user's home. Then it fetches this site's bridge.mjs and runs it.

const NODE_MAJOR = 24;

// install: always use the private Node.js copy (a login item must not break when
// the system Node.js is upgraded or removed), then register it to start at login.
export function macScript(site, { install = false } = {}) {
  return `#!/bin/sh
# Paper Mirror helper for ${site}${install ? ' (install to start at login)' : ''}
# Everything runs inside main so a partly downloaded script never runs.
set -eu

main() {
  SITE='${site}'
  DIR="\${PAPER_MIRROR_HOME:-$HOME/.paper-mirror}"
  mkdir -p "$DIR"
  chmod 700 "$DIR"

  case "$(uname -s)" in
    Darwin) os=darwin ;;
    Linux) os=linux ;;
    *) echo "Paper Mirror supports macOS, Windows, and Linux."; exit 1 ;;
  esac
  case "$(uname -m)" in
    arm64|aarch64) arch=arm64 ;;
    x86_64|amd64) arch=x64 ;;
    *) echo "This processor isn't supported: $(uname -m)"; exit 1 ;;
  esac

  node_bin=""
  if [ "${install ? 1 : '\${PAPER_MIRROR_PRIVATE_NODE:-}'}" != "1" ] && command -v node >/dev/null 2>&1; then
    major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
    if [ "$major" -ge 22 ] 2>/dev/null; then node_bin=$(command -v node); fi
  fi

  if [ -z "$node_bin" ]; then
    for candidate in "$DIR"/node-v*-"$os"-"$arch"/bin/node; do
      if [ -x "$candidate" ]; then node_bin="$candidate"; fi
    done
  fi

  if [ -z "$node_bin" ]; then
    echo "Downloading a private copy of Node.js (one time only)..."
    base="https://nodejs.org/dist/latest-v${NODE_MAJOR}.x"
    suffix="-$os-$arch.tar.gz"
    line=$(curl -fsSL "$base/SHASUMS256.txt" | awk -v s="$suffix" '{ n = length($2); m = length(s); if (n > m && substr($2, n - m + 1) == s) { print $1 " " $2; exit } }')
    sum=\${line%% *}
    file=\${line#* }
    if [ -z "$line" ] || [ -z "$file" ]; then echo "Couldn't find a Node.js download for $os-$arch."; exit 1; fi
    curl -fL --progress-bar "$base/$file" -o "$DIR/$file.part"
    if command -v shasum >/dev/null 2>&1; then actual=$(shasum -a 256 "$DIR/$file.part" | awk '{print $1}')
    else actual=$(sha256sum "$DIR/$file.part" | awk '{print $1}'); fi
    if [ "$actual" != "$sum" ]; then rm -f "$DIR/$file.part"; echo "The Node.js download didn't match its checksum. Try again."; exit 1; fi
    tar -xzf "$DIR/$file.part" -C "$DIR"
    rm -f "$DIR/$file.part"
    node_bin="$DIR/\${file%.tar.gz}/bin/node"
  fi

  curl -fsSL "$SITE/bridge.mjs" -o "$DIR/bridge.mjs.part"
  mv "$DIR/bridge.mjs.part" "$DIR/bridge.mjs"
  exec "$node_bin" "$DIR/bridge.mjs" --site "$SITE"${install ? ' --install' : ''}
}

main "$@"
`;
}

export function windowsScript(site, { install = false } = {}) {
  return `# Paper Mirror helper for ${site}${install ? ' (install to start at login)' : ''}
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $Site = '${site}'
  $Dir = if ($env:PAPER_MIRROR_HOME) { $env:PAPER_MIRROR_HOME } else { Join-Path $env:LOCALAPPDATA 'paper-mirror' }
  New-Item -ItemType Directory -Force -Path $Dir | Out-Null
  $arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64') { 'arm64' } else { 'x64' }

  $node = $null
  $system = Get-Command node -ErrorAction SilentlyContinue
  if ($system -and ${install ? '$false' : "$env:PAPER_MIRROR_PRIVATE_NODE -ne '1'"}) {
    try { if ([int](& $system.Source -p "process.versions.node.split('.')[0]") -ge 22) { $node = $system.Source } } catch {}
  }
  if (-not $node) {
    $existing = Get-ChildItem -Path $Dir -Directory -Filter "node-v*-win-$arch" -ErrorAction SilentlyContinue |
      Where-Object { Test-Path (Join-Path $_.FullName 'node.exe') } | Sort-Object Name | Select-Object -Last 1
    if ($existing) { $node = Join-Path $existing.FullName 'node.exe' }
  }
  if (-not $node) {
    Write-Host 'Downloading a private copy of Node.js (one time only)...'
    $base = 'https://nodejs.org/dist/latest-v${NODE_MAJOR}.x'
    $sums = [string](Invoke-WebRequest -Uri "$base/SHASUMS256.txt" -UseBasicParsing).Content
    $line = $sums -split "\`n" | Where-Object { $_ -match "^([0-9a-f]{64})\\s+(node-v[0-9.]+-win-$arch\\.zip)$" } | Select-Object -First 1
    if (-not $line) { throw "Couldn't find a Node.js download for Windows $arch." }
    $null = $line -match "^([0-9a-f]{64})\\s+(\\S+)$"
    $sum = $Matches[1]; $file = $Matches[2]
    $zip = Join-Path $Dir $file
    Invoke-WebRequest -Uri "$base/$file" -OutFile $zip -UseBasicParsing
    if ((Get-FileHash -Path $zip -Algorithm SHA256).Hash -ne $sum) { Remove-Item $zip; throw "The Node.js download didn't match its checksum. Try again." }
    Expand-Archive -Path $zip -DestinationPath $Dir -Force
    Remove-Item $zip
    $node = Join-Path (Join-Path $Dir ($file -replace '\\.zip$', '')) 'node.exe'
  }

  $bridge = Join-Path $Dir 'bridge.mjs'
  Invoke-WebRequest -Uri "$Site/bridge.mjs" -OutFile "$bridge.part" -UseBasicParsing
  Move-Item -Force "$bridge.part" $bridge
  & $node $bridge --site $Site${install ? ' --install' : ''}
}
`;
}

// Only a plain host (and optional port) may be written into a script.
export function siteFromRequest(request) {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '';
  if (!/^[A-Za-z0-9.-]+(:\d{1,5})?$/.test(host)) return null;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const forwarded = request.headers.get('x-forwarded-proto');
  const protocol = forwarded === 'http' || forwarded === 'https' ? forwarded : local ? 'http' : 'https';
  return `${protocol}://${host}`;
}
