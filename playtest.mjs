// The Last Light — automated playtest (Node 22, no dependencies).
// Imports the game's own world and render modules and plays it end to end:
// the full solution, an alternate order, wrong combinations, hints, shots
// and a renderer smoke test with a stubbed canvas context.
// Usage: node playtest.mjs — exits 0 only when every assertion passes.

import {
  newGame, startGame, restartGame, clickHotspot, clickInventory, clickHint,
  hintFor, hotspotsFor, hotspotAt, SOLUTION, ALT_SOLUTION,
} from './game/src/world.js';
import { drawGame, createScene, drawItemIcon } from './game/src/render.js';
import { applyShot } from './game/src/shots.js';
import { ITEM_ORDER } from './game/src/config.js';

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, label) {
  if (cond) {
    passed += 1;
  } else {
    failed += 1;
    failures.push(label);
    console.log(`FAIL: ${label}`);
  }
}

function eq(actual, expected, label) {
  assert(actual === expected, `${label} (got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)})`);
}

// A fresh game already on the play screen.
function freshPlay() {
  const state = newGame(null);
  startGame(state);
  return state;
}

// Play one scripted step: select the item when the step names one, then
// click the hotspot; the room must already be the step's room.
function playStep(state, step) {
  eq(state.room, step.room, `step ${step.hot}: in room ${step.room}`);
  if (step.use) {
    clickInventory(state, step.use);
    eq(state.selected, step.use, `step ${step.hot}: ${step.use} selected`);
  }
  const ok = clickHotspot(state, step.hot);
  assert(ok, `step ${step.hot}: hotspot handled`);
}

// ---- 1. fresh game -------------------------------------------------------

{
  const s = newGame(null);
  eq(s.screen, 'title', 'fresh: title screen');
  eq(s.room, 'cottage', 'fresh: cottage');
  eq(s.inv.length, 0, 'fresh: empty inventory');
  eq(s.moves, 0, 'fresh: 0 moves');
  eq(s.won, false, 'fresh: not won');
  eq(s.best, null, 'fresh: no best yet');
  assert(s.message.length > 10, 'fresh: opening message set');
  eq(clickHotspot(s, 'oilcan'), false, 'title screen ignores hotspot clicks');
  eq(s.moves, 0, 'title click adds no move');
  startGame(s);
  eq(s.screen, 'play', 'startGame opens play');
}

// ---- 2. the full solution -------------------------------------------------

{
  const s = freshPlay();
  for (const step of SOLUTION) playStep(s, step);
  eq(s.won, true, 'solution: won');
  eq(s.screen, 'end', 'solution: end screen');
  eq(s.moves, SOLUTION.length, `solution: moves == script length (${SOLUTION.length})`);
  eq(s.flags.lampLit, true, 'solution: lamp lit');
  eq(s.flags.lensClean, true, 'solution: lens clean');
  eq(s.flags.crankWound, true, 'solution: crank wound');
  eq(s.inv.length, 4, 'solution: 4 items left (fish eaten, crank on the winder)');
  assert(!s.inv.includes('fish'), 'solution: fish is gone');
  assert(!s.inv.includes('crank'), 'solution: crank left on the winder');
  eq(s.best, SOLUTION.length, 'solution: best saved');
}

// ---- 3. alternate order: crank first --------------------------------------

{
  const s = freshPlay();
  for (const step of ALT_SOLUTION) playStep(s, step);
  eq(s.won, true, 'alt order: won');
  eq(s.moves, ALT_SOLUTION.length, `alt order: moves == script length (${ALT_SOLUTION.length})`);
}

// ---- 4. wrong combinations change nothing --------------------------------

{
  const s = freshPlay();
  clickInventory(s, 'oil');
  eq(s.selected, null, 'cannot select an item not yet owned');
  clickHotspot(s, 'oilcan');
  clickHotspot(s, 'matchbox');
  clickHotspot(s, 'cupboard');
  clickHotspot(s, 'chair');
  eq(s.inv.length, 4, 'took the four cottage items');
  // oil on the cat: nothing happens, oil stays in hand
  clickInventory(s, 'oil');
  const movesBefore = s.moves;
  clickHotspot(s, 'cat');
  eq(s.flags.catFed, false, 'oil on cat: cat not fed');
  eq(s.selected, 'oil', 'oil on cat: selection kept');
  eq(s.moves, movesBefore + 1, 'oil on cat: still counts as a click');
  // matches on the cat: same
  clickInventory(s, 'matches');
  clickHotspot(s, 'cat');
  eq(s.flags.catFed, false, 'matches on cat: cat not fed');
  // matches on the stair door: wrong use, door stays shut, matches stay in hand
  // (matches are already selected from the cat try above)
  clickHotspot(s, 'stairdoor');
  eq(s.flags.doorOiled, false, 'matches on door: door not oiled');
  eq(s.room, 'cottage', 'matches on door: still in cottage');
  eq(s.selected, 'matches', 'matches on door: selection kept');
  // the door itself, unoiled: stays shut
  clickInventory(s, 'matches'); // put the matches away
  clickHotspot(s, 'stairdoor');
  eq(s.room, 'cottage', 'unoiled door stays shut');
  // a hotspot in the wrong room is a no-op
  eq(clickHotspot(s, 'lantern'), false, 'lantern is not in the cottage');
}

// ---- 5. the cat, the key, the door ---------------------------------------

{
  const s = freshPlay();
  clickHotspot(s, 'oilcan');
  clickHotspot(s, 'matchbox');
  clickHotspot(s, 'cupboard');
  clickHotspot(s, 'chair');
  assert(hotspotAt(s, 1110, 580) === null, 'key spot hidden before the cat is fed');
  clickInventory(s, 'fish');
  clickHotspot(s, 'cat');
  eq(s.flags.catFed, true, 'fish feeds the cat');
  assert(!s.inv.includes('fish'), 'fish is gone after feeding');
  const key = hotspotAt(s, 1110, 580);
  assert(key !== null && key.id === 'keyspot', 'key spot appears after the cat moves');
  clickHotspot(s, 'keyspot');
  assert(s.inv.includes('key'), 'brass key taken');
  clickInventory(s, 'oil');
  clickHotspot(s, 'stairdoor');
  eq(s.flags.doorOiled, true, 'oil loosens the door');
  clickHotspot(s, 'stairdoor');
  eq(s.room, 'stairs', 'through the door to the stairs');
}

// ---- 6. dark stairs --------------------------------------------------------

{
  const s = freshPlay();
  for (const step of SOLUTION.slice(0, 8)) playStep(s, step);
  eq(s.room, 'stairs', 'at the stairs');
  clickHotspot(s, 'steps');
  eq(s.room, 'stairs', 'dark stairs block the climb');
  clickInventory(s, 'matches');
  clickHotspot(s, 'lantern');
  eq(s.flags.lanternLit, true, 'matches light the lantern');
  clickHotspot(s, 'steps');
  eq(s.room, 'lamp', 'lit stairs lead up');
  clickHotspot(s, 'down');
  eq(s.room, 'stairs', 'down returns to the stairs');
  clickHotspot(s, 'down');
  eq(s.room, 'cottage', 'down again returns to the cottage');
}

// ---- 7. lighting too early ------------------------------------------------

{
  const s = freshPlay();
  for (const step of SOLUTION.slice(0, 10)) playStep(s, step);
  eq(s.room, 'lamp', 'in the lamp room');
  clickInventory(s, 'matches');
  clickHotspot(s, 'lamp');
  eq(s.won, false, 'dry lamp cannot be lit');
  clickInventory(s, 'oil');
  clickHotspot(s, 'lamp');
  eq(s.flags.lampOiled, true, 'lamp filled');
  clickInventory(s, 'matches');
  clickHotspot(s, 'lamp');
  eq(s.won, false, 'grimy lens blocks the light');
  clickInventory(s, 'cloth');
  clickHotspot(s, 'lens');
  eq(s.flags.lensClean, true, 'lens polished');
  clickInventory(s, 'matches');
  clickHotspot(s, 'lamp');
  eq(s.won, false, 'unwound mechanism starves the flame');
  assert(s.message.includes('Wind'), 'early light names the missing step');
}

// ---- 8. Bram and the crank ------------------------------------------------

{
  const s = freshPlay();
  for (const step of SOLUTION.slice(0, 12)) playStep(s, step);
  clickHotspot(s, 'cliffdoor');
  eq(s.room, 'cliff', 'out to the cliff path');
  clickHotspot(s, 'bram');
  eq(s.flags.bramMet, true, 'talking to Bram');
  eq(s.flags.crankGot, false, 'talk alone wins no crank');
  clickInventory(s, 'matches');
  clickHotspot(s, 'bram');
  eq(s.flags.crankGot, true, 'a match wins the crank');
  assert(s.inv.includes('crank'), 'crank handle in inventory');
  clickHotspot(s, 'doorback');
  eq(s.room, 'lamp', 'back inside');
  clickInventory(s, 'crank');
  clickHotspot(s, 'winder');
  eq(s.flags.crankOn, true, 'crank fitted');
  assert(!s.inv.includes('crank'), 'crank leaves the inventory once fitted');
  clickHotspot(s, 'winder');
  eq(s.flags.crankWound, true, 'crank wound');
}

// ---- 9. hints follow the puzzle -------------------------------------------

{
  const s = freshPlay();
  assert(hintFor(s).includes('oil can'), 'hint 1: oil can');
  clickHotspot(s, 'oilcan');
  assert(hintFor(s).includes('Matches'), 'hint 2: matches');
  clickHotspot(s, 'matchbox');
  clickHotspot(s, 'cupboard');
  clickHotspot(s, 'chair');
  assert(hintFor(s).includes('cat'), 'hint 3: the cat');
  clickInventory(s, 'fish');
  clickHotspot(s, 'cat');
  assert(hintFor(s).includes('brass'), 'hint 4: the brass key');
  clickHotspot(s, 'keyspot');
  assert(hintFor(s).includes('rusted'), 'hint 5: rusted door');
  clickInventory(s, 'oil');
  clickHotspot(s, 'stairdoor');
  clickHotspot(s, 'stairdoor');
  assert(hintFor(s).includes('lantern'), 'hint 6: lantern');
  clickInventory(s, 'matches');
  clickHotspot(s, 'lantern');
  clickHotspot(s, 'steps');
  assert(hintFor(s).includes('oil'), 'hint 7: fill the lamp');
  clickInventory(s, 'oil');
  clickHotspot(s, 'lamp');
  clickInventory(s, 'cloth');
  clickHotspot(s, 'lens');
  assert(hintFor(s).includes('Bram'), 'hint 8: Bram has the crank');
  clickHotspot(s, 'cliffdoor');
  clickInventory(s, 'matches');
  clickHotspot(s, 'bram');
  clickHotspot(s, 'doorback');
  assert(hintFor(s).includes('winder'), 'hint 9: fit the crank');
  clickInventory(s, 'crank');
  clickHotspot(s, 'winder');
  assert(hintFor(s).includes('Wind'), 'hint 10: wind the crank');
  clickHotspot(s, 'winder');
  assert(hintFor(s).includes('Light the lamp'), 'hint 11: light the lamp');
  clickHint(s);
  assert(s.message.startsWith('Hint:'), 'clickHint shows the hint');
}

// ---- 10. shots -------------------------------------------------------------

{
  const s = newGame(null);
  applyShot(s, 'start', 1);
  eq(s.screen, 'title', 'shot start: title');
  applyShot(s, 'play', 1);
  eq(s.screen, 'play', 'shot play: playing');
  eq(s.room, 'lamp', 'shot play: lamp room');
  eq(s.flags.lampOiled, true, 'shot play: lamp full');
  eq(s.flags.lensClean, true, 'shot play: lens clean');
  eq(s.flags.crankOn, true, 'shot play: crank on');
  eq(s.flags.crankWound, false, 'shot play: not wound');
  eq(s.flags.lampLit, false, 'shot play: not lit');
  eq(s.inv.length, 5, 'shot play: 5 inventory items');
  assert(s.message.includes('One match away'), 'shot play: message');
  applyShot(s, 'end', 1);
  eq(s.screen, 'end', 'shot end: end screen');
  eq(s.won, true, 'shot end: won');
  eq(s.moves, 18, 'shot end: 18 moves');
  applyShot(s, 'mystery', 1);
  eq(s.screen, 'title', 'unknown shot falls back to title');
}

// ---- 11. hotspots are well formed ------------------------------------------

{
  const seen = new Set();
  let total = 0;
  for (const room of ['cottage', 'stairs', 'lamp', 'cliff']) {
    const s = freshPlay();
    s.room = room;
    for (const h of hotspotsFor(s)) {
      total += 1;
      seen.add(h.id);
      assert(typeof h.label === 'string' && h.label.length > 0, `hotspot ${h.id}: has a label`);
      assert(h.rect.w > 0 && h.rect.h > 0, `hotspot ${h.id}: has a rect`);
      assert(h.rect.x >= 0 && h.rect.y >= 0, `hotspot ${h.id}: rect on screen`);
      assert(h.rect.x + h.rect.w <= 1280, `hotspot ${h.id}: rect fits width`);
      assert(h.rect.y + h.rect.h <= 624, `hotspot ${h.id}: rect stays above the inventory bar`);
    }
  }
  assert(total >= 20, `at least 20 hotspots across rooms (got ${total})`);
  assert(seen.size >= 20, `at least 20 distinct hotspot ids (got ${seen.size})`);
}

// ---- 12. restart and best moves ---------------------------------------------

{
  const storage = {
    data: {},
    getItem(k) { return this.data[k] ?? null; },
    setItem(k, v) { this.data[k] = v; },
  };
  const s = newGame(storage);
  eq(s.best, null, 'no best on first play');
  startGame(s);
  for (const step of SOLUTION) playStep(s, step);
  eq(storage.data['last-light-best-moves'], String(SOLUTION.length), 'best saved to storage');
  const s2 = newGame(storage);
  eq(s2.best, SOLUTION.length, 'best loads from storage');
  startGame(s2);
  // a slower win does not beat the best
  clickHotspot(s2, 'window');
  clickHotspot(s2, 'window');
  for (const step of SOLUTION) playStep(s2, step);
  eq(s2.best, SOLUTION.length, 'slower win keeps the old best');
  const s3 = restartGame(s2);
  eq(s3.screen, 'play', 'restart: playing');
  eq(s3.room, 'cottage', 'restart: back in the cottage');
  eq(s3.moves, 0, 'restart: moves reset');
  eq(s3.inv.length, 0, 'restart: inventory empty');
  eq(s3.flags.lampLit, false, 'restart: flags reset');
  eq(s3.best, SOLUTION.length, 'restart: best kept');
}

// ---- 13. renderer smoke test -----------------------------------------------

{
  const calls = new Set();
  const gradient = { addColorStop() {} };
  const ctx = {
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '', globalAlpha: 1,
    clearRect() { calls.add('clearRect'); },
    fillRect() { calls.add('fillRect'); },
    strokeRect() { calls.add('strokeRect'); },
    fillText() { calls.add('fillText'); },
    measureText(str) { calls.add('measureText'); return { width: String(str).length * 10 }; },
    beginPath() { calls.add('beginPath'); },
    moveTo() { calls.add('moveTo'); },
    lineTo() { calls.add('lineTo'); },
    arc() { calls.add('arc'); },
    arcTo() { calls.add('arcTo'); },
    quadraticCurveTo() { calls.add('quadraticCurveTo'); },
    ellipse() { calls.add('ellipse'); },
    closePath() { calls.add('closePath'); },
    fill() { calls.add('fill'); },
    stroke() { calls.add('stroke'); },
    save() { calls.add('save'); },
    restore() { calls.add('restore'); },
    translate() { calls.add('translate'); },
    scale() { calls.add('scale'); },
    createLinearGradient() { calls.add('createLinearGradient'); return gradient; },
    createRadialGradient() { calls.add('createRadialGradient'); return gradient; },
  };
  const scene = createScene(1);
  const title = newGame(null);
  drawGame(ctx, title, scene, 0);
  assert(calls.has('fillText'), 'render title: draws text');
  const play = freshPlay();
  for (const room of ['cottage', 'stairs', 'lamp', 'cliff']) {
    play.room = room;
    play.hover = null;
    drawGame(ctx, play, scene, 0);
  }
  assert(calls.has('arc'), 'render rooms: draws circles');
  play.hover = 'lamp';
  play.room = 'lamp';
  drawGame(ctx, play, scene, 0);
  const end = freshPlay();
  applyShot(end, 'end', 1);
  drawGame(ctx, end, scene, 0);
  for (const id of ITEM_ORDER) drawItemIcon(ctx, id, 0, 0, 48);
  assert(calls.has('ellipse'), 'render: draws ellipses');
}

// ---- report ------------------------------------------------------------------

console.log(`\nplaytest: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log('failures:', failures.join(' | '));
  process.exit(1);
}
