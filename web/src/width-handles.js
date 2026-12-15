// The handles on both edges of a preview narrower than the window: drag
// either one and the preview stays centred, so both edges follow. A drag
// snaps to the device widths, shows the width at the top and where the
// device widths are, and a double-click fills the window again. The width
// changes at most once a frame, and the tab only keeps where you let go.
import { DEVICES, NARROWEST, deviceAt, previewWidth, setPreviewWidth, shownWidth } from './preview-width.js';

const SNAP = 8;

export function bindWidthHandles({ onStart = () => {}, onEnd = () => {} } = {}) {
  const make = (className, extra = {}) => Object.assign(document.createElement('div'), { className, ...extra });
  const label = make('width-label');
  const ticks = DEVICES.flatMap(({ width }) => ['left', 'right'].map((side) => {
    const tick = make('width-tick', { hidden: true, innerHTML: `<span>${width}</span>` });
    Object.assign(tick.dataset, { width, side });
    return tick;
  }));
  // The menu is the way to change the width without a mouse.
  const handles = ['left', 'right'].map((side) => {
    const handle = make('width-handle', { hidden: true });
    handle.dataset.side = side;
    handle.setAttribute('aria-hidden', 'true');
    return handle;
  });
  for (const el of [label, ...ticks, ...handles]) el.setAttribute('aria-hidden', 'true');
  document.body.append(label, ...ticks, ...handles);
  const preview = () => document.querySelector('#design:not([hidden])');

  let labelTimer;
  function showLabel(width, hold = false) {
    const device = deviceAt(width);
    label.innerHTML = `${width} px${device ? ` <span>· ${device.name}</span>` : ''}`;
    label.toggleAttribute('data-on', true);
    clearTimeout(labelTimer);
    if (!hold) labelTimer = setTimeout(() => label.removeAttribute('data-on'), 900);
  }
  function showTicks(on) {
    const box = preview()?.getBoundingClientRect();
    for (const tick of ticks) {
      const width = Number(tick.dataset.width);
      tick.hidden = !on || !box || width >= innerWidth;
      if (tick.hidden) continue;
      tick.style.left = innerWidth / 2 + (tick.dataset.side === 'right' ? width : -width) / 2 + 'px';
      tick.style.top = box.top + 'px';
      tick.toggleAttribute('data-snapped', width === shownWidth());
    }
  }
  function place() {
    const box = preview()?.getBoundingClientRect();
    const narrowed = Boolean(box && previewWidth() && shownWidth() < innerWidth);
    for (const handle of handles) {
      handle.hidden = !narrowed && handle !== drag?.handle;
      if (handle.hidden || !box) continue;
      const right = handle.dataset.side === 'right';
      handle.style.left = (right ? Math.min(box.right + 4, innerWidth - 20) : Math.max(box.left - 20, 4)) + 'px';
      handle.style.top = Math.round(box.top + box.height / 2 - 36) + 'px';
    }
    if (box) Object.assign(label.style, { left: innerWidth / 2 + 'px', top: box.top + 12 + 'px' });
  }

  let drag = null;
  for (const handle of handles) {
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      onStart();
      handle.toggleAttribute('data-dragging', true);
      document.documentElement.classList.add('resizing-preview');
      drag = { handle, x: event.clientX, from: shownWidth(), sign: handle.dataset.side === 'right' ? 1 : -1, width: shownWidth(), frame: 0 };
      showTicks(true);
      showLabel(drag.width, true);
    });
    // Where the pointer is now, snapped to a device width when it's close.
    const follow = (event) => {
      const width = Math.round(Math.max(NARROWEST, Math.min(innerWidth, drag.from + 2 * drag.sign * (event.clientX - drag.x))));
      const near = DEVICES.find((device) => device.width < innerWidth && Math.abs(device.width - width) <= SNAP);
      drag.width = near ? near.width : width;
    };
    handle.addEventListener('pointermove', (event) => {
      if (drag?.handle !== handle) return;
      follow(event);
      drag.frame ||= requestAnimationFrame(() => {
        drag.frame = 0;
        setPreviewWidth(drag.width, { keep: false });
        showLabel(drag.width, true);
        showTicks(true);
      });
    });
    // Let go: where the pointer is then, or where it was before it was taken away.
    const end = (event) => {
      if (drag?.handle !== handle) return;
      if (event.type === 'pointerup') follow(event);
      cancelAnimationFrame(drag.frame);
      const { width } = drag;
      drag = null;
      handle.removeAttribute('data-dragging');
      document.documentElement.classList.remove('resizing-preview');
      setPreviewWidth(width >= innerWidth ? null : width);
      showTicks(false);
      showLabel(width);
      place();
      onEnd();
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('dblclick', () => setPreviewWidth(null));
  }

  addEventListener('previewwidth', place);
  addEventListener('resize', place);
  // Shown, hidden, or another preview taking over.
  new MutationObserver(place).observe(document.querySelector('main'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  place();
  return { showLabel };
}
