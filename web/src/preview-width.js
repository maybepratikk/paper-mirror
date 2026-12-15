// Responsive mode: the preview at a width of its own (a phone's, a tablet's),
// centred in the window, so the frame reflows the way it would on that screen.
// The frame's own script lays it out at whatever width its preview has
// (bridge/frame-narrow.mjs), so a new width asks Paper for nothing. The width
// is kept for this tab only: another tab fills its window.
const KEY = 'paper-mirror-width';
export const NARROWEST = 320;
// The widths in the Screen width menu; a drag snaps to them.
export const DEVICES = [{ name: 'Phone', width: 390 }, { name: 'Tablet', width: 768 }, { name: 'Desktop', width: 1280 }];
export const deviceAt = (width) => DEVICES.find((device) => device.width === width);
let chosen = null; // in px; null fills the window

// Narrower than a small phone becomes one; nothing (or 0) fills the window again.
const valid = (px) => (Number.isFinite(px) && px > 0 ? Math.max(NARROWEST, Math.round(px)) : null);

export const previewWidth = () => chosen;
// The width the preview has on screen: never more than the window's.
export const shownWidth = () => (chosen ? Math.min(chosen, innerWidth) : innerWidth);

// keep: false while you drag, so the tab only keeps where you let go.
export function setPreviewWidth(px, { keep = true } = {}) {
  const next = valid(px);
  if (keep) try { if (next) sessionStorage.setItem(KEY, String(next)); else sessionStorage.removeItem(KEY); } catch {}
  if (next === chosen) return;
  chosen = next;
  const root = document.documentElement;
  if (chosen) root.style.setProperty('--preview-width', chosen + 'px'); else root.style.removeProperty('--preview-width');
  root.toggleAttribute('data-preview-width', Boolean(chosen));
  dispatchEvent(new Event('previewwidth'));
}

// A reload keeps the tab's width. ?width=375 in the address asks for one.
export function startPreviewWidth(search = location.search) {
  const asked = Number(new URLSearchParams(search).get('width'));
  let kept = null;
  try { kept = Number(sessionStorage.getItem(KEY)) || null; } catch {}
  if (asked || kept) setPreviewWidth(asked || kept);
}
