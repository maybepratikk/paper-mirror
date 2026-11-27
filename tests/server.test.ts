import { afterEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { resolve } from 'node:path';
import { MirrorServer } from '../apps/desktop/src/main/server';
import type { ServerMessage } from '@paper-mirror/protocol';

let server: MirrorServer | null = null;
afterEach(async () => { await server?.stop(); server = null; });

function nextMessage(socket: WebSocket): Promise<ServerMessage> {
  return new Promise((resolveMessage, reject) => { const timer = setTimeout(() => reject(new Error('Message timeout')), 2_000); socket.once('message', (data) => { clearTimeout(timer); resolveMessage(JSON.parse(data.toString())); }); });
}

describe('signaling server', () => {
  it('requires approval, rejects a second viewer, and ends on stop', async () => {
    const hostMessages: ServerMessage[] = []; server = new MirrorServer(resolve('apps/viewer/dist'), (message) => hostMessages.push(message));
    const session = await server.start('127.0.0.1'); const parsed = new URL(session.url); const token = parsed.hash.slice(1); const origin = parsed.origin;
    const first = new WebSocket(`ws://${parsed.host}/signal`, { origin }); await new Promise<void>((ok) => first.once('open', () => ok()));
    first.send(JSON.stringify({ v: 1, type: 'join', token, label: 'Test iPhone' })); const pending = await nextMessage(first); expect(pending.type).toBe('pending'); expect(hostMessages[0]?.type).toBe('viewer-request');
    const second = new WebSocket(`ws://${parsed.host}/signal`, { origin }); await new Promise<void>((ok) => second.once('open', () => ok())); second.send(JSON.stringify({ v: 1, type: 'join', token, label: 'Second phone' })); expect(await nextMessage(second)).toMatchObject({ type: 'rejected', code: 'viewer-limit' });
    if (pending.type !== 'pending') throw new Error('Unexpected response'); server.fromHost({ v: 1, type: 'approve', peerId: pending.peerId }); expect((await nextMessage(first)).type).toBe('approved');
    const ended = nextMessage(first); await server.stop(); server = null; expect(await ended).toMatchObject({ type: 'ended', code: 'host-stopped' });
  });
});
