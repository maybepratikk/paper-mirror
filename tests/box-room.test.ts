import { describe, expect, it } from 'vitest';
import { wordsRoom } from '../web/src/box-room.js';

// The box is its words plus 8px around them.
const box = (words: number) => words + 8;

describe('how tall the words in a comment box may grow', () => {
  it('as tall as they like where there’s room', () => {
    expect(wordsRoom({ point: 600, below: false, windowHeight: 982, boxHeight: box(120), wordsHeight: 120 })).toBe(200);
  });

  it('near the window’s top, only as tall as keeps the box off its point', () => {
    // A 500px window scrolled as far back as it goes: the point is 195px down,
    // and the box (208px at its tallest) opens above it.
    const words = wordsRoom({ point: 195, below: false, windowHeight: 500, boxHeight: box(200), wordsHeight: 200 });
    expect(box(words)).toBe(195 - 12);
    // Growing again from there doesn't take more.
    expect(wordsRoom({ point: 195, below: false, windowHeight: 500, boxHeight: box(words), wordsHeight: words })).toBe(words);
  });

  it('near the window’s bottom, for a box below its point', () => {
    const words = wordsRoom({ point: 380, below: true, windowHeight: 500, boxHeight: box(200), wordsHeight: 200 });
    expect(380 + box(words)).toBe(500 - 12);
  });

  it('counts the room the frame can still scroll back, above its point', () => {
    // Scrolled 140px down, a box opening above a point 56px down has that
    // much more: the frame scrolls back as the box grows, and the pin with it.
    expect(wordsRoom({ point: 56, below: false, back: 140, windowHeight: 500, boxHeight: box(36), wordsHeight: 36 })).toBe(56 + 140 - 12 - 8);
    // Below its point the frame doesn't move, so that's no help there.
    expect(wordsRoom({ point: 380, below: true, back: 140, windowHeight: 500, boxHeight: box(36), wordsHeight: 36 })).toBe(500 - 12 - 380 - 8);
  });

  it('never smaller than one line', () => {
    expect(wordsRoom({ point: 20, below: false, windowHeight: 500, boxHeight: box(200), wordsHeight: 200 })).toBe(36);
  });
});
