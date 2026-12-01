import { animateIn, animateOut, bindLayer, position } from '@ui-sdk/core';

// Menus and tips open from their own toolbar button, 4px from the toolbar
// (above it, or below when the toolbar is near the top of the screen), and
// grow out of the button. Tips and the frame menu are centered on their
// button; the mode menu lines up with the button's right edge ("end").
// Always kept 12px inside the window.

const toolbar = document.querySelector('.controls');

// The button's column across the whole toolbar, so the 4px gap is measured
// from the toolbar's edge, not the button's.
const edgeOf = (trigger) => ({
  getBoundingClientRect() {
    const bar = toolbar.getBoundingClientRect();
    const button = trigger.getBoundingClientRect();
    return new DOMRect(button.left, bar.top, button.width, bar.height);
  },
});

export function place(pop, trigger, align = 'center') {
  return position(edgeOf(trigger), pop, () => ({
    side: toolbar.dataset.menuBelow === 'true' ? 'bottom' : 'top',
    align,
    sideOffset: 4,
    collisionPadding: 12,
  }));
}

// A menu: placed by its button, closed by Escape (focus goes back to the
// button), a press outside, or a click into the preview. It leaves faster
// than it arrives (see .popover in style.css).
export function createPopover(pop, trigger, { align = 'center', onToggle } = {}) {
  let open = false;
  let bound = null; // the layer and its placement, kept until the exit ends
  let motion = null;
  function show() {
    if (open) return;
    open = true;
    motion?.();
    if (!bound) {
      pop.hidden = false;
      bound = [
        bindLayer(pop, {
          topLayer: true,
          closeOnBlur: true,
          contains: (target) => trigger.contains(target),
          onDismiss: (reason) => { hide(); if (reason === 'escape-key') trigger.focus(); },
        }),
        place(pop, trigger, align),
      ];
    }
    motion = animateIn(pop);
    trigger.setAttribute('aria-expanded', 'true');
    onToggle?.(true);
  }
  function hide() {
    if (!open) return;
    open = false;
    motion?.();
    motion = animateOut(pop, () => {
      motion = null;
      for (const stop of bound) stop();
      bound = null;
      pop.hidden = true;
    });
    trigger.setAttribute('aria-expanded', 'false');
    onToggle?.(false);
  }
  return { show, hide, toggle: () => (open ? hide() : show()), get open() { return open; } };
}
