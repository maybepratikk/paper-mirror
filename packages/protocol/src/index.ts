import { z } from 'zod';

export const PROTOCOL_VERSION = 1 as const;
const id = z.string().min(8).max(128);
const base = z.object({ v: z.literal(PROTOCOL_VERSION), type: z.string() });

export const viewerMessageSchema = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('join'), token: z.string().min(32).max(256), label: z.string().trim().min(1).max(80) }),
  base.extend({ type: z.literal('answer'), peerId: id, sdp: z.string().min(1).max(1_000_000) }),
  base.extend({ type: z.literal('ice'), peerId: id, candidate: z.string().max(16_384), sdpMid: z.string().nullable(), sdpMLineIndex: z.number().int().nonnegative().nullable() }),
  base.extend({ type: z.literal('pong'), peerId: id }),
]);
export const hostMessageSchema = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('approve'), peerId: id }),
  base.extend({ type: z.literal('reject'), peerId: id }),
  base.extend({ type: z.literal('offer'), peerId: id, sdp: z.string().min(1).max(1_000_000) }),
  base.extend({ type: z.literal('ice'), peerId: id, candidate: z.string().max(16_384), sdpMid: z.string().nullable(), sdpMLineIndex: z.number().int().nonnegative().nullable() }),
  base.extend({ type: z.literal('ping'), peerId: id }),
]);
export const serverMessageSchema = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('pending'), peerId: id }),
  base.extend({ type: z.literal('approved'), peerId: id, reconnectToken: z.string().min(32) }),
  base.extend({ type: z.literal('rejected'), code: z.enum(['host-rejected', 'viewer-limit', 'invalid-session']) }),
  base.extend({ type: z.literal('viewer-request'), peerId: id, label: z.string().max(80) }),
  base.extend({ type: z.literal('viewer-left'), peerId: id }),
  base.extend({ type: z.literal('offer'), peerId: id, sdp: z.string() }),
  base.extend({ type: z.literal('answer'), peerId: id, sdp: z.string() }),
  base.extend({ type: z.literal('ice'), peerId: id, candidate: z.string(), sdpMid: z.string().nullable(), sdpMLineIndex: z.number().nullable() }),
  base.extend({ type: z.literal('ping'), peerId: id }),
  base.extend({ type: z.literal('pong'), peerId: id }),
  base.extend({ type: z.literal('ended'), code: z.enum(['host-stopped', 'session-expired']) }),
  base.extend({ type: z.literal('error'), code: z.enum(['invalid-message', 'not-approved', 'peer-mismatch', 'rate-limited', 'server-error']) }),
]);
export type ViewerMessage = z.infer<typeof viewerMessageSchema>;
export type HostMessage = z.infer<typeof hostMessageSchema>;
export type ServerMessage = z.infer<typeof serverMessageSchema>;
export type CropRect = { x: number; y: number; width: number; height: number };
export const viewerTransitions = { joining: ['pending', 'error'], pending: ['connecting', 'ended', 'error'], connecting: ['live', 'reconnecting', 'ended', 'error'], live: ['reconnecting', 'ended', 'error'], reconnecting: ['connecting', 'ended', 'error'], ended: [], error: ['joining'] } as const;
export const hostTransitions = { idle: ['selecting'], selecting: ['preview', 'idle'], preview: ['sharing', 'idle'], sharing: ['stopping'], stopping: ['idle'] } as const;
export function canTransition<T extends Record<string, readonly string[]>>(map: T, from: keyof T, to: string): boolean { return map[from]!.includes(to as never); }
