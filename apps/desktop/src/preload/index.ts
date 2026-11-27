import { contextBridge, ipcRenderer } from 'electron';
import type { HostMessage, ServerMessage } from '@paper-mirror/protocol';
contextBridge.exposeInMainWorld('paperMirror', {
  listNetworks: () => ipcRenderer.invoke('network:list'),
  startSession: (address: string) => ipcRenderer.invoke('session:start', address),
  stopSession: () => ipcRenderer.invoke('session:stop'),
  sendSignal: (message: HostMessage) => ipcRenderer.send('signal:send', message),
  onSignal: (callback: (message: ServerMessage) => void) => { const listener = (_event: Electron.IpcRendererEvent, message: ServerMessage) => callback(message); ipcRenderer.on('signal:message', listener); return () => ipcRenderer.removeListener('signal:message', listener); },
});
