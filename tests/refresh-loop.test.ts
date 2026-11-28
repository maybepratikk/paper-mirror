import { afterEach, describe, expect, it, vi } from 'vitest';
import { RefreshLoop } from '../apps/mirror/refresh-loop.mjs';

afterEach(() => vi.useRealTimers());

describe('MCP refresh pacing', () => {
  it('starts paused, refreshes immediately on resume, and respects the buffer', async () => {
    vi.useFakeTimers();
    const update = vi.fn(async () => {});
    const loop = new RefreshLoop(update, 10_000);
    const heartbeat = setInterval(() => loop.heartbeat(), 1000);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(update).not.toHaveBeenCalled();
    loop.resume();
    await vi.advanceTimersByTimeAsync(1);
    expect(update).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(9998);
    expect(update).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(update).toHaveBeenCalledTimes(2);
    loop.pause();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(update).toHaveBeenCalledTimes(2);
    clearInterval(heartbeat);
  });

  it('stops subsequent calls in an in-flight update and resumes without overlap', async () => {
    vi.useFakeTimers();
    let finish;
    let calls = 0;
    const loop = new RefreshLoop(async () => {
      calls++;
      await new Promise((resolve) => { finish = resolve; });
      if (loop.allowed()) calls++;
    });
    loop.resume();
    loop.pause();
    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(calls).toBe(1);
    loop.resume();
    expect(calls).toBe(2);
    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(calls).toBe(3);
    loop.pause();
  });

  it('requires resume after a viewer disappears without a close notification', async () => {
    vi.useFakeTimers();
    const update = vi.fn(async () => {});
    const loop = new RefreshLoop(update);
    loop.resume();
    await vi.advanceTimersByTimeAsync(12_000);
    expect(update).toHaveBeenCalledTimes(1);
    loop.heartbeat();
    expect(loop.paused).toBe(true);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(update).toHaveBeenCalledTimes(1);
    loop.resume();
    await vi.advanceTimersByTimeAsync(0);
    expect(update).toHaveBeenCalledTimes(2);
    loop.pause();
  });
});
