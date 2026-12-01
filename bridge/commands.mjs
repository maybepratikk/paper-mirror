// Commands shown on the setup page and printed by the helper. No Node.js imports,
// so the browser page can share them.
export const MAC_UNINSTALL = 'sh ~/.paper-mirror/uninstall.sh';
export const WINDOWS_UNINSTALL = 'powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\\paper-mirror\\uninstall.ps1"';

export const NPM_UNINSTALL = 'npx pmirror uninstall';

// A Vercel site serves its own start and install scripts. The helper's own page
// (localhost, from npm) has none: its commands are npm's, the same on every OS.
export function startCommand(os, origin, install) {
  if (!origin) return install ? 'npx pmirror install' : 'npx pmirror';
  const path = install ? 'install' : 'start';
  return os === 'windows'
    ? `powershell -c "irm ${origin}/${path}.ps1 | iex"`
    : `curl -fsSL ${origin}/${path} | sh`;
}
