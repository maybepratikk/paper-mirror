// Whether a frame is shown at its design width (F) is remembered for each frame,
// in this browser: the ids of the ones that are, up to the last 200.
const KEY = 'paper-mirror-fit';
const KEPT = 200;
let ids = []; // also here, for browsers that don't let a page store anything

function saved() {
  try {
    // Up to 0.7.3 it was one setting for all frames, "1" or "0".
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    ids = Array.isArray(list) ? list : [];
  } catch {}
  return ids;
}

export const atDesignWidth = (id) => saved().includes(id);

export function keepDesignWidth(id, on) {
  ids = saved().filter((other) => other !== id);
  if (on) ids = [...ids, id].slice(-KEPT);
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch {}
}
