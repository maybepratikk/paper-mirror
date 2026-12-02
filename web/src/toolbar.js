import { bindDrag } from '@ui-sdk/core';

const toolbar = document.querySelector('.controls');
const storageKey = 'paper-mirror-toolbar';
let position = { x: 1, y: 1 };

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
  const left = viewport.offsetLeft + safe('left') + 12;
  const top = viewport.offsetTop + safe('top') + 12;
  return {
    left, top,
    // Exact, not rounded: the right edge must hold still while a button resizes.
    width: Math.max(0, viewport.width - toolbar.getBoundingClientRect().width - safe('left') - safe('right') - 24),
    height: Math.max(0, viewport.height - toolbar.offsetHeight - safe('top') - safe('bottom') - 24),
  };
}

function place() {
  const area = bounds();
  toolbar.style.left = area.left + position.x * area.width + 'px';
  toolbar.style.top = area.top + position.y * area.height + 'px';
  // Menus open below the toolbar when it's near the top of the screen.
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

// The toolbar is almost all buttons, so a drag may start on one: it becomes a
// drag once the pointer moves a few pixels (UI SDK's bindDrag), and the click
// it ends on is swallowed. A press on the bar itself drags at once.
const DRAG_SLOP = 4;
toolbar.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || !event.isPrimary) return;
  const rect = toolbar.getBoundingClientRect();
  const offset = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  const onButton = Boolean(event.target.closest('button'));
  if (!onButton) {
    event.preventDefault();
    toolbar.focus({ preventScroll: true });
    toolbar.classList.add('dragging');
  }
  bindDrag(toolbar, event, {
    threshold: onButton ? DRAG_SLOP : 0,
    onStart: () => { toolbar.classList.add('dragging'); },
    onMove: ({ x, y }) => move(x - offset.x, y - offset.y),
    onEnd: () => {
      if (!toolbar.classList.contains('dragging')) return;
      toolbar.classList.remove('dragging');
      save();
    },
  });
});
toolbar.addEventListener('keydown', (event) => {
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
visualViewport.addEventListener('resize', place);
visualViewport.addEventListener('scroll', place);
place();
