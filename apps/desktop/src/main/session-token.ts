import { randomBytes, timingSafeEqual } from 'node:crypto';

export type SessionCredential = { value: string; expiresAt: number };

export function createSessionCredential(now = Date.now(), lifetimeMs = 8 * 60 * 60 * 1000): SessionCredential {
  return { value: randomBytes(32).toString('base64url'), expiresAt: now + lifetimeMs };
}

export function credentialMatches(record: SessionCredential, candidate: string, now = Date.now()): boolean {
  if (now >= record.expiresAt) return false;
  const expected = Buffer.from(record.value); const actual = Buffer.from(candidate);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
