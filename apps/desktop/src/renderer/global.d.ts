import type { HostMessage, ServerMessage } from '@paper-mirror/protocol';
declare global { interface Window { paperMirror: { listNetworks(): Promise<{ name: string; address: string }[]>; startSession(address: string): Promise<{ url: string; port: number }>; stopSession(): Promise<void>; sendSignal(message: HostMessage): void; onSignal(callback: (message: ServerMessage) => void): () => void } } }
export {};
