const toolbar = document.querySelector('.controls');
const handle = toolbar;
const storageKey = 'paper-mirror-toolbar';
let position = { x: 1, y: 1 };
let drag;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) {
    position = { x: Math.max(0, Math.min(1, saved.x)), y: Math.max(0, Math.min(1, saved.y)) };
  }
} catch { /* The toolbar remains usable when browser storage is unavailable. */ }

function bounds() {
  const viewport = window.visualViewport;
  const style = getComputedStyle(toolbar);
  const safe = (edge) => Number.parseFloat(style.getPropertyValue('--safe-' + edge)) || 0;
  const left = (viewport?.offsetLeft ?? 0) + safe('left') + 12;
  const top = (viewport?.offsetTop ?? 0) + safe('top') + 12;
  return {
    left, top,
    width: Math.max(0, (viewport?.width ?? innerWidth) - toolbar.offsetWidth - safe('left') - safe('right') - 24),
    height: Math.max(0, (viewport?.height ?? innerHeight) - toolbar.offsetHeight - safe('top') - safe('bottom') - 24),
  };
}

function place() {
  const area = bounds();
  toolbar.style.left = area.left + position.x * area.width + 'px';
  toolbar.style.top = area.top + position.y * area.height + 'px';
  toolbar.style.right = 'auto';
  toolbar.style.bottom = 'auto';
  // The options menu opens toward the middle of the screen.
  toolbar.dataset.menuAlign = position.x > 0.5 ? 'end' : 'start';
  toolbar.dataset.menuBelow = String(area.top + position.y * area.height < 280);
}

function move(left, top) {
  const area = bounds();
  position = {
    x: area.width ? Math.max(0, Math.min(1, (left - area.left) / area.width)) : 0,
    y: area.height ? Math.max(0, Math.min(1, (top - area.top) / area.height)) : 0,
  };
  place();
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(position)); } catch {}
}

// The toolbar is almost all buttons, so a drag may start on one: it becomes a drag
// once the pointer moves a few pixels, and then the button's click is swallowed.
const DRAG_SLOP = 4;
function startDrag() {
  drag.active = true;
  handle.setPointerCapture(drag.id);
  toolbar.classList.add('dragging');
}
handle.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || !event.isPrimary) return;
  const rect = toolbar.getBoundingClientRect();
  drag = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top, startX: event.clientX, startY: event.clientY, active: false };
  const button = event.target.closest('button');
  // Keep receiving moves even when the pointer leaves the button (for example over the preview).
  if (button) { button.setPointerCapture(event.pointerId); return; }
  event.preventDefault();
  handle.focus({ preventScroll: true });
  startDrag();
});
handle.addEventListener('pointermove', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  if (!drag.active) {
    if (event.buttons === 0) { drag = undefined; return; }
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_SLOP) return;
    startDrag();
  }
  move(event.clientX - drag.x, event.clientY - drag.y);
});
function swallowClick(event) { event.stopPropagation(); event.preventDefault(); }
function finish(event) {
  if (!drag || event.pointerId !== drag.id) return;
  // A button hands its capture to the toolbar when a drag starts; that isn't the end.
  if (event.type === 'lostpointercapture' && event.target !== handle) return;
  const moved = drag.active;
  drag = undefined;
  if (!moved) return;
  toolbar.classList.remove('dragging');
  save();
  toolbar.addEventListener('click', swallowClick, { capture: true, once: true });
  setTimeout(() => toolbar.removeEventListener('click', swallowClick, { capture: true }));
}
handle.addEventListener('pointerup', finish);
handle.addEventListener('pointercancel', finish);
handle.addEventListener('lostpointercapture', finish);
handle.addEventListener('keydown', (event) => {
  if (event.target !== toolbar) return;
  if (event.key === 'Home') {
    event.preventDefault();
    position = { x: 1, y: 1 };
    place();
    save();
    return;
  }
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!direction) return;
  event.preventDefault();
  const step = event.shiftKey ? 40 : 10;
  const rect = toolbar.getBoundingClientRect();
  move(rect.left + direction[0] * step, rect.top + direction[1] * step);
  save();
});
new ResizeObserver(place).observe(toolbar);
addEventListener('resize', place);
visualViewport?.addEventListener('resize', place);
visualViewport?.addEventListener('scroll', place);
place();
