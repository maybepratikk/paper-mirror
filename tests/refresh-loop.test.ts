import { afterEach, describe, expect, it, vi } from 'vitest';
import { RefreshLoop } from '../bridge/refresh-loop.mjs';

afterEach(() => vi.useRealTimers());

describe('Paper refresh pacing', () => {
  it('does nothing until a viewer connects, then refreshes on the interval', async () => {
    vi.useFakeTimers();
    const update = vi.fn(async () => {});
    const loop = new RefreshLoop(update, 10_000);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(update).not.toHaveBeenCalled();
    loop.setActive(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(update).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(9_998);
    expect(update).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('stops as soon as the last viewer leaves', async () => {
    vi.useFakeTimers();
    const update = vi.fn(async () => {});
    const loop = new RefreshLoop(update, 10_000);
    loop.setActive(true);
    await vi.advanceTimersByTimeAsync(1);
    loop.setActive(false);
    expect(loop.allowed()).toBe(false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(update).toHaveBeenCalledTimes(1);
  });

  it('pauses and resumes with an immediate refresh', async () => {
    vi.useFakeTimers();
    const update = vi.fn(async () => {});
    const loop = new RefreshLoop(update, 10_000);
    loop.setActive(true);
    await vi.advanceTimersByTimeAsync(1);
    loop.pause();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(update).toHaveBeenCalledTimes(1);
    loop.resume();
    await vi.advanceTimersByTimeAsync(1);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('never overlaps refreshes, and reruns once if resumed mid-refresh', async () => {
    vi.useFakeTimers();
    let finish = () => {};
    let running = 0;
    let maxRunning = 0;
    const update = vi.fn(async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await new Promise<void>((resolve) => { finish = resolve; });
      running--;
    });
    const loop = new RefreshLoop(update, 10_000);
    loop.setActive(true);
    loop.pause();
    loop.resume();
    expect(update).toHaveBeenCalledTimes(1);
    finish();
    await vi.advanceTimersByTimeAsync(1);
    expect(update).toHaveBeenCalledTimes(2);
    expect(maxRunning).toBe(1);
    finish();
    loop.setActive(false);
  });
});
