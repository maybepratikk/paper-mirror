import { app, BrowserWindow, ipcMain, session } from 'electron';
import { networkInterfaces } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPrivateIPv4 } from '@paper-mirror/shared';
import { hostMessageSchema } from '@paper-mirror/protocol';
import { MirrorServer } from './server.js';

const here = dirname(fileURLToPath(import.meta.url));
let win: BrowserWindow | null = null;
let mirror: MirrorServer | null = null;

function viewerRoot() { return app.isPackaged ? join(process.resourcesPath, 'viewer') : resolve(here, '../../../viewer/dist'); }
function assertSender(event: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent) { if (!win || event.sender !== win.webContents || event.senderFrame !== win.webContents.mainFrame) throw new Error('Untrusted IPC sender.'); }
function interfaces() {
  return Object.entries(networkInterfaces()).flatMap(([name, values]) => (values ?? []).filter((v) => v.family === 'IPv4' && !v.internal && isPrivateIPv4(v.address)).map((v) => ({ name, address: v.address })));
}

async function createWindow() {
  win = new BrowserWindow({ width: 920, height: 780, minWidth: 720, minHeight: 620, title: 'Paper Mirror', backgroundColor: '#f2f2ef', webPreferences: { preload: join(here, '../preload/index.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, webSecurity: true } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());
  await win.loadFile(resolve(here, '../renderer/index.html'));
}

app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => callback(Boolean(win && wc === win.webContents && permission === 'display-capture')));
  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    if (!win || request.frame !== win.webContents.mainFrame || !request.userGesture || !request.videoRequested || request.audioRequested) callback(null);
    else callback(null);
  }, { useSystemPicker: true });
  ipcMain.handle('network:list', (e) => { assertSender(e); return interfaces(); });
  ipcMain.handle('session:start', async (e, address: unknown) => { assertSender(e); if (typeof address !== 'string' || !interfaces().some((n) => n.address === address)) throw new Error('Select an available private network.'); mirror = new MirrorServer(viewerRoot(), (m) => win?.webContents.send('signal:message', m)); return mirror.start(address); });
  ipcMain.on('signal:send', (e, value: unknown) => { assertSender(e); const parsed = hostMessageSchema.safeParse(value); if (parsed.success) mirror?.fromHost(parsed.data); });
  ipcMain.handle('session:stop', async (e) => { assertSender(e); await mirror?.stop(); mirror = null; });
  await createWindow();
});
app.on('window-all-closed', () => { void mirror?.stop(); app.quit(); });
