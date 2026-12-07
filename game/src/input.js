// The Last Light — pointer and keyboard input. The canvas is scaled to fit
// the window with letterboxing; this module converts client coordinates back
// to the game's logical 1280x720 field and routes clicks to the world.

import { VIEW_W, VIEW_H, BAR_H, ITEM_ORDER } from './config.js';
import { hotspotAt, clickHotspot, clickInventory, clickHint, startGame, restartGame } from './world.js';

export const HINT_BUTTON = { x: 1140, y: 17, w: 120, h: 42 };

export function invSlotRect(i) {
  return { x: 24 + i * 132, y: VIEW_H - BAR_H + 30, w: 120, h: 56 };
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

// Logical coordinates of a pointer event on the canvas.
export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2;
  const oy = (rect.height - VIEW_H * scale) / 2;
  return {
    x: (clientX - rect.left - ox) / scale,
    y: (clientY - rect.top - oy) / scale,
  };
}

// What the pointer is over right now: a hotspot id, '__hint', '__inv_<id>',
// or null. Used for hover highlights and the cursor.
export function hoverAt(state, x, y) {
  if (state.screen !== 'play') return null;
  if (inRect(x, y, HINT_BUTTON)) return '__hint';
  for (let i = 0; i < ITEM_ORDER.length; i++) {
    if (inRect(x, y, invSlotRect(i))) return `__inv_${ITEM_ORDER[i]}`;
  }
  const hot = hotspotAt(state, x, y);
  return hot ? hot.id : null;
}

export function clickAt(state, x, y) {
  if (state.screen === 'title') {
    startGame(state);
    return true;
  }
  if (state.screen === 'end') {
    const next = restartGame(state);
    Object.assign(state, next);
    return true;
  }
  if (inRect(x, y, HINT_BUTTON)) {
    clickHint(state);
    return true;
  }
  for (let i = 0; i < ITEM_ORDER.length; i++) {
    if (inRect(x, y, invSlotRect(i))) {
      clickInventory(state, ITEM_ORDER[i]);
      return true;
    }
  }
  const hot = hotspotAt(state, x, y);
  if (hot) {
    clickHotspot(state, hot.id);
    return true;
  }
  return false;
}

export function bindInput(canvas, state, onChange) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    const next = hoverAt(state, p.x, p.y);
    if (next !== state.hover) {
      state.hover = next;
      onChange();
    }
    canvas.style.cursor = next ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    clickAt(state, p.x, p.y);
    onChange();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'h' || event.key === 'H') {
      clickHint(state);
      onChange();
    }
  });
}
