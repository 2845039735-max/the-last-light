// The Last Light — bootstrap. Sizes the canvas to the window (letterboxed
// to the logical 1280x720 field), wires input, runs the render loop, and
// stages deterministic screenshot scenes from ?shot=&seed=.

import { VIEW_W, VIEW_H } from './config.js';
import { newGame } from './world.js';
import { drawGame, createScene } from './render.js';
import { bindInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

const state = newGame(storage);
const { shot, seed } = shotFromUrl(window.location);
if (shot) applyShot(state, shot, seed);
const scene = createScene(seed);

let lastMessage = '';
function announce() {
  if (state.message !== lastMessage) {
    lastMessage = state.message;
    status.textContent = state.message;
  }
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const ww = window.innerWidth;
  const wh = window.innerHeight;
  const scale = Math.min(ww / VIEW_W, wh / VIEW_H);
  const w = Math.floor(VIEW_W * scale);
  const h = Math.floor(VIEW_H * scale);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  canvas.style.left = `${Math.floor((ww - w) / 2)}px`;
  canvas.style.top = `${Math.floor((wh - h) / 2)}px`;
  canvas.width = Math.floor(VIEW_W * dpr);
  canvas.height = Math.floor(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resize();
window.addEventListener('resize', resize);

let start = null;
let ready = false;
function frame(now) {
  if (start === null) start = now;
  const time = (now - start) / 1000;
  drawGame(ctx, state, scene, time);
  announce();
  if (!ready) {
    ready = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

bindInput(canvas, state, () => {
  drawGame(ctx, state, scene, 0);
  announce();
});
requestAnimationFrame(frame);
