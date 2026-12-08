// How tall the words in a comment box may grow. The box stays on its point,
// touching its pin, on the side it opened (above the point, or below it near
// the frame's top), and the window ends 12px past it. Above the point, the
// frame scrolls back as the box grows (makeRoom), so the room it can still
// scroll back (back) counts too. Where there's less room than the box wants,
// the words scroll in the box, so it never covers its point.
// point: the point's y in the window; most: the words' own limit.
export function wordsRoom({ point, below, back = 0, windowHeight, boxHeight, wordsHeight, most = 200, least = 36 }) {
  const room = below ? windowHeight - 12 - point : point + Math.max(0, back) - 12;
  return Math.max(least, Math.min(most, wordsHeight + room - boxHeight));
}
