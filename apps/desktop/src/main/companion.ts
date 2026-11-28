import { app, BrowserWindow, clipboard, dialog, Menu, nativeImage, shell, Tray } from 'electron';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile, rename, mkdtemp } from 'node:fs/promises';
import { networkInterfaces, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import QRCode from 'qrcode';
import { createMirrorService } from '../../../mirror/service.mjs';

const PORT = 47831;
app.setName('Paper Mirror');
const smoke = process.argv.includes('--smoke-test');
let tray: Tray;
let pairing: BrowserWindow | null = null;
let service: Awaited<ReturnType<typeof createMirrorService>>;
let settings: { token: string; interval: number; address: string | null; welcomed: boolean };
let settingsPath: string;
let address: string | null = null;
let quitting = false;
let changingNetwork = false;

function networks() {
  return Object.entries(networkInterfaces()).flatMap(([name, entries]) =>
    (entries ?? []).filter((entry) => entry.family === 'IPv4' && !entry.internal
      && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address))
      .map((entry) => ({ name, address: entry.address })));
}

function desktopUrl() { return `http://localhost:${PORT}/`; }
function phoneUrl() { return address ? `http://${address}:${PORT}/#${settings.token}` : null; }

async function saveSettings() {
  await writeFile(settingsPath + '.tmp', JSON.stringify(settings), { mode: 0o600 });
  await rename(settingsPath + '.tmp', settingsPath);
}

async function openMirror() {
  try { await shell.openExternal(desktopUrl()); }
  catch { dialog.showErrorBox('Could not open the browser', 'Choose Copy Mac Link from the Paper Mirror menu and paste it into your browser.'); }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

async function showPairing() {
  const url = phoneUrl();
  if (!url) {
    await dialog.showMessageBox({ type: 'info', message: 'Choose a Wi-Fi or hotspot network', detail: 'Use Network in the Paper Mirror menu to select a private interface. Connect the phone to the same network.' });
    return;
  }
  if (pairing) { pairing.focus(); return; }
  const qr = await QRCode.toDataURL(url, { width: 264, margin: 2 });
  pairing = new BrowserWindow({
    width: 420, height: 510, resizable: false, title: 'Connect a Phone', autoHideMenuBar: true,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  pairing.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  pairing.webContents.on('will-navigate', (event) => event.preventDefault());
  pairing.on('closed', () => { pairing = null; });
  const page = `<!doctype html><html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>Connect a Phone</title>
    <style>body{margin:28px;font:14px -apple-system,sans-serif;text-align:center;color:#222}h1{font-size:20px}img{width:264px;height:264px}p{line-height:1.5;color:#666}code{display:block;font-size:12px;overflow-wrap:anywhere}small{color:#777}</style>
    <h1>Connect a phone</h1><p>Scan on the same trusted Wi-Fi or hotspot.</p><img src="${qr}" alt="Pairing QR code"><code>${escapeHtml(url.split('#')[0]!)}</code><p><small>The QR code grants preview access. Keep it private.</small></p></html>`;
  await pairing.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(page));
}

async function changeNetwork(next: string | null) {
  if (changingNetwork || next === address) return;
  changingNetwork = true;
  try {
    if (next && !networks().some((network) => network.address === next)) throw new Error('Interface unavailable');
    // Bind the new interface before releasing the old one.
    if (next) await service.listen(next, PORT);
    service.pause();
    if (address) await service.removeListener(address);
    address = next;
    settings.address = next;
    await saveSettings();
    pairing?.close();
  } catch {
    dialog.showErrorBox('Could not change network', 'The selected interface may be offline or the port may be in use. Your Mac viewer remains available.');
  } finally { changingNetwork = false; updateMenu(); }
}

function setLogin(enabled: boolean) {
  try {
    app.setLoginItemSettings({ openAtLogin: enabled });
    const state = app.getLoginItemSettings();
    if (enabled && (!state.openAtLogin || state.status === 'requires-approval')) {
      void dialog.showMessageBox({
        type: 'info', message: 'Check Login Items in System Settings',
        detail: 'macOS may require approval under General → Login Items & Extensions. Reliable automatic launch requires a signed and notarized release.',
      });
    }
  } catch { dialog.showErrorBox('Could not change login setting', 'Add Paper Mirror under System Settings → General → Login Items & Extensions.'); }
  updateMenu();
}

function updateMenu() {
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Mirror', click: () => void openMirror() },
    { label: 'Copy Mac Link', click: () => clipboard.writeText(desktopUrl()) },
    { label: 'Connect a Phone…', click: () => void showPairing() },
    { label: 'Copy Phone Link', enabled: Boolean(address), click: () => { const url = phoneUrl(); if (url) clipboard.writeText(url); } },
    { type: 'separator' },
    { label: 'Pause Updates', click: () => service.pause() },
    { label: 'Update Interval', submenu: [10, 20, 30, 60].map((seconds) => ({
      label: `${seconds} seconds`, type: 'radio' as const, checked: settings.interval === seconds,
      click: async () => { settings.interval = seconds; service.setInterval(seconds); await saveSettings(); updateMenu(); },
    })) },
    { label: 'Network', submenu: [
      { label: 'Mac Only', type: 'radio', checked: !address, click: () => void changeNetwork(null) },
      ...networks().map((network) => ({
        label: `${network.name} · ${network.address}`, type: 'radio' as const,
        checked: address === network.address, click: () => void changeNetwork(network.address),
      })),
    ] },
    { label: 'Refresh Network List', click: () => {
      if (address && !networks().some((network) => network.address === address)) void changeNetwork(null);
      else updateMenu();
    } },
    { type: 'separator' },
    { label: 'Launch at Login', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      enabled: app.isPackaged, click: (item) => setLogin(item.checked) },
    { label: 'Quit Paper Mirror', click: () => app.quit() },
  ]));
}

async function main() {
  if (smoke) app.setPath('userData', await mkdtemp(join(tmpdir(), 'paper-mirror-smoke-')));
  if (!app.requestSingleInstanceLock()) { app.quit(); return; }
  app.on('second-instance', () => void openMirror());
  await app.whenReady();
  app.dock?.hide();
  const userData = app.getPath('userData');
  await mkdir(userData, { recursive: true, mode: 0o700 });
  settingsPath = join(userData, 'mirror-settings.json');
  settings = { token: randomBytes(32).toString('base64url'), interval: 10, address: null, welcomed: false };
  try {
    const stored = JSON.parse(await readFile(settingsPath, 'utf8'));
    if (/^[A-Za-z0-9_-]{43}$/.test(stored.token)) settings.token = stored.token;
    if ([10, 20, 30, 60].includes(stored.interval)) settings.interval = stored.interval;
    if (typeof stored.address === 'string') settings.address = stored.address;
    settings.welcomed = stored.welcomed === true;
  } catch { /* First run creates a new private bookmark credential. */ }
  await saveSettings();
  const assets = app.isPackaged ? join(process.resourcesPath, 'mirror') : resolve(__dirname, '../../../mirror');
  service = await createMirrorService({ token: settings.token, interval: settings.interval,
    assetsUrl: pathToFileURL(assets + '/'), localBootstrap: true });
  try { await service.listen('127.0.0.1', PORT); }
  catch {
    dialog.showErrorBox('Paper Mirror could not start', `Port ${PORT} is already in use. Quit any other Paper Mirror instance, then reopen this app.`);
    app.quit();
    return;
  }
  const selected = networks().find((network) => network.address === settings.address);
  if (selected) { try { await service.listen(selected.address, PORT); address = selected.address; } catch {} }
  const bitmap = Buffer.alloc(36 * 36 * 4);
  for (const [left, top, right, bottom] of [[3, 4, 23, 28], [13, 10, 33, 32]] as const) {
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        if (x < left + 2 || x >= right - 2 || y < top + 2 || y >= bottom - 2) bitmap[(y * 36 + x) * 4 + 3] = 255;
      }
    }
  }
  const icon = nativeImage.createFromBitmap(bitmap, { width: 36, height: 36, scaleFactor: 2 });
  icon.setTemplateImage(true);
  tray = new Tray(icon);
  tray.setToolTip('Paper Mirror');
  updateMenu();
  if (smoke) {
    const response = await fetch(`http://127.0.0.1:${PORT}/frame`, { headers: { Authorization: `Bearer ${settings.token}` } });
    if (response.status !== 202 || response.headers.get('X-Mirror-Paused') !== 'true') throw new Error('Paused server check failed');
    const local = await fetch(`http://localhost:${PORT}/local-session`);
    if ((await local.json()).token !== settings.token || icon.isEmpty()) throw new Error('Bookmark bootstrap or tray icon failed');
    const qrCheck = await QRCode.toDataURL(desktopUrl());
    if (!qrCheck.startsWith('data:image/png;base64,')) throw new Error('QR generation failed');
    const qa = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
    await qa.loadURL(desktopUrl());
    const rendered = await qa.webContents.executeJavaScript(`(async () => {
      await document.fonts.ready;
      return { title: document.title, toolbar: Boolean(document.querySelector('.controls')),
        label: document.querySelector('#toggle-label')?.textContent, font: document.fonts.check('12px Inter') };
    })()`);
    if (!rendered.toolbar || rendered.label !== 'Resume' || !rendered.font) throw new Error('Packaged viewer failed to render');
    qa.destroy();
    console.log('COMPANION_SMOKE_OK', JSON.stringify({ packaged: app.isPackaged, tray: !tray.isDestroyed(), paused: service.paused, port: PORT, viewer: rendered }));
    app.quit();
    return;
  }
  if (!app.getLoginItemSettings().wasOpenedAtLogin) await openMirror();
  if (!settings.welcomed) {
    settings.welcomed = true;
    await saveSettings();
    const result = await dialog.showMessageBox({
      type: 'question', message: 'Keep Paper Mirror ready at login?',
      detail: 'The menu bar app stays idle until you resume the browser preview. You can change this later in its menu.',
      buttons: ['Enable Launch at Login', 'Later'], defaultId: 0, cancelId: 1,
    });
    if (result.response === 0) setLogin(true);
  }
}

app.on('window-all-closed', () => { /* The menu bar companion owns the server lifetime. */ });
app.on('before-quit', (event) => {
  if (quitting || !service) return;
  event.preventDefault();
  quitting = true;
  pairing?.close();
  void service.close().finally(() => app.quit());
});
main().catch((error) => {
  console.error('Paper Mirror startup failed:', error instanceof Error ? error.message : 'Unknown error');
  if (!smoke) dialog.showErrorBox('Paper Mirror could not start', 'The local preview service could not be initialized. Quit and reopen the app.');
  app.exit(1);
});
