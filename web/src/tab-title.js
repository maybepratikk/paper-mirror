// The browser tab is named after the frame on screen, like "Overview · Paper
// Mirror", so several mirror tabs can be told apart. With no frame on screen
// (setup, "Select a frame", a message) it is "Paper Mirror". The name is plain
// text, cleaned of line breaks and characters that would turn the title around.
export const APP_NAME = 'Paper Mirror';
const LONGEST = 60; // characters of the name: a tab shows far fewer anyway

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const characters = (text) => (segmenter ? [...segmenter.segment(text)].map(({ segment }) => segment) : [...text]);

// Line breaks, controls, the ones that turn text around, and characters that
// look like nothing (Braille and Hangul blanks) are a space. Other invisible
// ones go: zero-width spaces and joiners between words (word joiner, BOM),
// direction marks, soft hyphens, invisible maths operators, and old or unused
// formatting. Format characters you can see stay (Arabic number signs, the end
// of an ayah), and so do the joiners inside an emoji or a word and the tags
// that make a flag like England's. Nothing visible left: "Untitled frame".
const SPACES = /[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069\u115f\u1160\u2800\u3164\uffa0]/gu;
const INVISIBLE = /[\u00ad\u061c\u180e\u200b\u200e\u200f\u2060-\u2064\u206a-\u206f\ufeff\ufff9-\ufffb\u{1bca0}-\u{1bca3}\u{1d173}-\u{1d17a}\u{e0001}]/gu;
const EDGES = /^[\s\u200c\u200d]+|[\s\u200c\u200d]+$/gu;

// The frame's name, as the frame menu and the tab both show it.
export function frameName(name) {
  const plain = String(name ?? '').replace(SPACES, ' ').replace(INVISIBLE, '').replace(/\s+/g, ' ').replace(EDGES, '');
  return plain || 'Untitled frame';
}

export function frameTitle(name) {
  const plain = frameName(name);
  const all = characters(plain);
  return all.length <= LONGEST ? plain : `${all.slice(0, LONGEST - 1).join('').trimEnd()}…`;
}

// shown: the frame whose preview is on screen ({ name }), or null.
export function tabTitle(shown) {
  return shown ? `${frameTitle(shown.name)} · ${APP_NAME}` : APP_NAME;
}
