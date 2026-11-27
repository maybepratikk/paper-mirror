import { describe, expect, it } from 'vitest';
import { canTransition, hostTransitions, viewerMessageSchema, viewerTransitions } from '@paper-mirror/protocol';
import { cropPixels, isPrivateIPv4, normalizeCrop } from '@paper-mirror/shared';
import { createSessionCredential, credentialMatches } from '../apps/desktop/src/main/session-token';

describe('session credentials', () => {
  it('generates at least 256 bits and expires', () => {
    const credential = createSessionCredential(1_000, 500);
    expect(Buffer.from(credential.value, 'base64url')).toHaveLength(32);
    expect(credentialMatches(credential, credential.value, 1_499)).toBe(true);
    expect(credentialMatches(credential, credential.value, 1_500)).toBe(false);
    expect(credentialMatches(credential, `${credential.value}x`, 1_200)).toBe(false);
  });
});

describe('protocol', () => {
  it('rejects malformed and oversized joins', () => {
    expect(viewerMessageSchema.safeParse({ v: 1, type: 'join', token: 'short', label: 'Phone' }).success).toBe(false);
    expect(viewerMessageSchema.safeParse({ v: 2, type: 'join', token: 'x'.repeat(43), label: 'Phone' }).success).toBe(false);
  });
  it('enforces state transitions', () => {
    expect(canTransition(hostTransitions, 'idle', 'selecting')).toBe(true);
    expect(canTransition(hostTransitions, 'idle', 'sharing')).toBe(false);
    expect(canTransition(viewerTransitions, 'pending', 'connecting')).toBe(true);
    expect(canTransition(viewerTransitions, 'ended', 'joining')).toBe(false);
  });
});

describe('crop math', () => {
  it('normalizes reverse drag and maps to pixels', () => {
    const crop = normalizeCrop(800, 600, 200, 100, 1000, 800);
    expect(crop).toEqual({ x: .2, y: .125, width: .6, height: .625 });
    expect(cropPixels(crop, 2000, 1600)).toEqual({ sx: 400, sy: 200, sw: 1200, sh: 1000 });
  });
});

describe('private interface selection', () => {
  it('accepts RFC1918 addresses only', () => {
    expect(isPrivateIPv4('192.168.1.2')).toBe(true); expect(isPrivateIPv4('10.2.3.4')).toBe(true); expect(isPrivateIPv4('172.31.4.2')).toBe(true);
    expect(isPrivateIPv4('172.32.0.1')).toBe(false); expect(isPrivateIPv4('8.8.8.8')).toBe(false); expect(isPrivateIPv4('127.0.0.1')).toBe(false);
  });
});
