// input.js — pointer, hover and the cursor that says what answers back.
// Hovering a hotspot shows its label beside the pointer and a pointer cursor;
// everywhere else the cursor is a plain arrow. Clicks go through puzzle.js,
// and Bram walks to the hotspot before he works on it.

import { hotspotAt } from './puzzle.js';

// Convert a pointer event to canvas coordinates (the canvas is 1280x720 and
// the stage is the same size, so this is a straight scale).
export function toCanvas(canvas, evt) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - r.left) / r.width) * 1280,
    y: ((evt.clientY - r.top) / r.height) * 720,
  };
}

// Wire the canvas. `hooks` supplies: onHover(hotspot|null, x, y), onClick(id).
// `getState` returns the live game state, so the hotspots follow Bram.
export function wireInput(canvas, getState, hooks) {
  canvas.addEventListener('pointermove', (evt) => {
    const p = toCanvas(canvas, evt);
    const hot = hotspotAt(getState(), p.x, p.y);
    canvas.style.cursor = hot ? 'pointer' : 'default';
    hooks.onHover(hot, evt.clientX, evt.clientY);
  });
  canvas.addEventListener('pointerleave', () => hooks.onHover(null, 0, 0));
  canvas.addEventListener('click', (evt) => {
    const p = toCanvas(canvas, evt);
    const hot = hotspotAt(getState(), p.x, p.y);
    if (hot) hooks.onClick(hot.id);
  });
  // Keyboard: 1-4 select an inventory slot, Esc clears the selection.
  window.addEventListener('keydown', (evt) => {
    if (evt.key === '1') hooks.onSelectSlot(0);
    else if (evt.key === '2') hooks.onSelectSlot(1);
    else if (evt.key === '3') hooks.onSelectSlot(2);
    else if (evt.key === '4') hooks.onSelectSlot(3);
    else if (evt.key === 'Escape') hooks.onSelectSlot(-1);
  });
}
