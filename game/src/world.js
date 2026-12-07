// The Last Light — the game's world: state, rooms, hotspots and rules.
// Pure logic: no DOM, no canvas, no localStorage here, so the playtest can
// import this module in Node. The renderer only reads this state.

import { ITEMS, ROOMS } from './config.js';

export const BEST_KEY = 'last-light-best-moves';

const OPENING_MESSAGE =
  'The lamp is out, a ship is on the rocks, and the storm is getting worse. Search the cottage.';

// The full solution, as hotspot clicks. Each entry is one move: the room the
// player must be in, the hotspot to click, and the inventory item to have
// selected first (when one is needed).
export const SOLUTION = [
  { room: 'cottage', hot: 'oilcan' },
  { room: 'cottage', hot: 'matchbox' },
  { room: 'cottage', hot: 'cupboard' },
  { room: 'cottage', hot: 'chair' },
  { room: 'cottage', hot: 'cat', use: 'fish' },
  { room: 'cottage', hot: 'keyspot' },
  { room: 'cottage', hot: 'stairdoor', use: 'oil' },
  { room: 'cottage', hot: 'stairdoor' },
  { room: 'stairs', hot: 'lantern', use: 'matches' },
  { room: 'stairs', hot: 'steps' },
  { room: 'lamp', hot: 'lamp', use: 'oil' },
  { room: 'lamp', hot: 'lens', use: 'cloth' },
  { room: 'lamp', hot: 'cliffdoor' },
  { room: 'cliff', hot: 'bram', use: 'matches' },
  { room: 'cliff', hot: 'doorback' },
  { room: 'lamp', hot: 'winder', use: 'crank' },
  { room: 'lamp', hot: 'winder' },
  { room: 'lamp', hot: 'lamp', use: 'matches' },
];

// Same win, different order: fetch the crank before oiling and polishing.
export const ALT_SOLUTION = [
  { room: 'cottage', hot: 'oilcan' },
  { room: 'cottage', hot: 'matchbox' },
  { room: 'cottage', hot: 'cupboard' },
  { room: 'cottage', hot: 'chair' },
  { room: 'cottage', hot: 'cat', use: 'fish' },
  { room: 'cottage', hot: 'keyspot' },
  { room: 'cottage', hot: 'stairdoor', use: 'oil' },
  { room: 'cottage', hot: 'stairdoor' },
  { room: 'stairs', hot: 'lantern', use: 'matches' },
  { room: 'stairs', hot: 'steps' },
  { room: 'lamp', hot: 'cliffdoor' },
  { room: 'cliff', hot: 'bram', use: 'matches' },
  { room: 'cliff', hot: 'doorback' },
  { room: 'lamp', hot: 'lamp', use: 'oil' },
  { room: 'lamp', hot: 'lens', use: 'cloth' },
  { room: 'lamp', hot: 'winder', use: 'crank' },
  { room: 'lamp', hot: 'winder' },
  { room: 'lamp', hot: 'lamp', use: 'matches' },
];

export function newGame(storage) {
  let best = null;
  try {
    const raw = storage ? storage.getItem(BEST_KEY) : null;
    const n = raw === null || raw === undefined ? NaN : Number(raw);
    if (Number.isInteger(n) && n > 0) best = n;
  } catch {
    best = null;
  }
  return {
    screen: 'title',
    room: 'cottage',
    moves: 0,
    best,
    won: false,
    selected: null,
    hover: null,
    message: OPENING_MESSAGE,
    inv: [],
    taken: { oil: false, matches: false, fish: false, cloth: false },
    flags: {
      catFed: false,
      keyTaken: false,
      doorOiled: false,
      lanternLit: false,
      lampOiled: false,
      lensClean: false,
      crankGot: false,
      crankOn: false,
      crankWound: false,
      lampLit: false,
      bramMet: false,
    },
    storage: storage || null,
  };
}

export function startGame(state) {
  if (state.screen === 'title') {
    state.screen = 'play';
    state.message = OPENING_MESSAGE;
  }
}

export function restartGame(state) {
  const fresh = newGame(state.storage);
  fresh.best = state.best;
  fresh.screen = 'play';
  return fresh;
}

function has(state, item) {
  return state.inv.includes(item);
}

function take(state, item) {
  if (!has(state, item)) state.inv.push(item);
}

function drop(state, item) {
  state.inv = state.inv.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

function saveBest(state) {
  if (state.best === null || state.moves < state.best) {
    state.best = state.moves;
    if (!state.storage) return;
    try {
      state.storage.setItem(BEST_KEY, String(state.moves));
    } catch {
      // storage unavailable: best is kept in memory only.
    }
  }
}

function win(state) {
  state.flags.lampLit = true;
  state.won = true;
  state.screen = 'end';
  state.selected = null;
  saveBest(state);
  state.message = 'The beam sweeps out across the storm, and the ship turns away from the rocks.';
}

// ---- hotspots ------------------------------------------------------------
// Each hotspot: { id, label, rect, when(state) } — `when` decides whether
// it is there at all right now. Hit-testing walks them in listed order.

function hs(id, label, rect, when) {
  return { id, label, rect, when: when || (() => true) };
}

export function hotspotsFor(state) {
  switch (state.room) {
    case 'cottage':
      return [
        hs('window', 'Rainy window', { x: 90, y: 110, w: 170, h: 200 }),
        hs('matchbox', 'Box of matches', { x: 300, y: 150, w: 140, h: 60 }, (s) => !s.taken.matches),
        hs('pip', 'Pip, the apprentice', { x: 360, y: 300, w: 90, h: 260 }),
        hs('oilcan', 'Oil can', { x: 470, y: 390, w: 260, h: 150 }, (s) => !s.taken.oil),
        hs('cupboard', 'Cupboard', { x: 790, y: 190, w: 130, h: 270 }, (s) => !s.taken.fish),
        hs('chair', 'Chair with a cloth', { x: 960, y: 400, w: 130, h: 150 }, (s) => !s.taken.cloth),
        hs('cat', 'The keeper\u2019s cat', { x: 1060, y: 470, w: 110, h: 100 }),
        hs('keyspot', 'Something brass', { x: 1060, y: 560, w: 110, h: 40 }, (s) => s.flags.catFed && !s.flags.keyTaken),
        hs('stairdoor', 'Stair door', { x: 1150, y: 150, w: 110, h: 410 }),
      ];
    case 'stairs':
      return [
        hs('lantern', 'Wall lantern', { x: 180, y: 140, w: 90, h: 130 }),
        hs('window', 'Rainy window', { x: 560, y: 120, w: 180, h: 210 }),
        hs('steps', 'Stairs up', { x: 380, y: 330, w: 520, h: 230 }),
        hs('down', 'Down to the cottage', { x: 40, y: 560, w: 140, h: 52 }),
      ];
    case 'lamp':
      return [
        hs('picture', 'Painting of a ship', { x: 90, y: 110, w: 150, h: 180 }),
        hs('logbook', 'Keeper\u2019s logbook', { x: 130, y: 430, w: 150, h: 70 }),
        hs('lens', 'The great lens', { x: 490, y: 90, w: 300, h: 300 }),
        hs('lamp', 'The lamp', { x: 540, y: 390, w: 200, h: 150 }),
        hs('winder', 'Winding mechanism', { x: 950, y: 330, w: 150, h: 220 }),
        hs('cliffdoor', 'Door to the cliff path', { x: 1150, y: 200, w: 110, h: 360 }),
        hs('down', 'Down to the stairs', { x: 40, y: 560, w: 140, h: 52 }),
      ];
    case 'cliff':
      return [
        hs('doorback', 'Door back inside', { x: 60, y: 250, w: 110, h: 310 }),
        hs('bram', 'Old Keeper Bram', { x: 180, y: 260, w: 120, h: 300 }),
        hs('gull', 'A gull', { x: 900, y: 140, w: 110, h: 60 }),
        hs('sea', 'The sea and the rocks', { x: 700, y: 420, w: 580, h: 140 }),
      ];
    default:
      return [];
  }
}

export function hotspotAt(state, x, y) {
  for (const h of hotspotsFor(state)) {
    if (!h.when(state)) continue;
    const r = h.rect;
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return h;
  }
  return null;
}

// ---- clicking ------------------------------------------------------------
// Every handled hotspot click is one move. Selecting an inventory item, or
// pressing Hint, is free.

export function clickInventory(state, itemId) {
  if (!has(state, itemId)) return;
  state.selected = state.selected === itemId ? null : itemId;
  state.message = state.selected
    ? `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb} Click where to use it.`
    : 'Put away.';
}

export function clickHotspot(state, id) {
  if (state.screen !== 'play') return false;
  const hot = hotspotsFor(state).find((h) => h.id === id && h.when(state));
  if (!hot) return false;
  state.moves += 1;
  const use = state.selected;
  state.selected = null;
  switch (state.room) {
    case 'cottage':
      return clickCottage(state, id, use);
    case 'stairs':
      return clickStairs(state, id, use);
    case 'lamp':
      return clickLamp(state, id, use);
    case 'cliff':
      return clickCliff(state, id, use);
    default:
      return false;
  }
}

function wrongUse(state, item, target) {
  if (!item) return false;
  state.message = `The ${ITEMS[item].name.toLowerCase()} does nothing to the ${target}.`;
  state.selected = item; // a failed try keeps the item in hand
  return true;
}

function clickCottage(state, id, use) {
  const f = state.flags;
  switch (id) {
    case 'oilcan':
      state.taken.oil = true;
      take(state, 'oil');
      state.message = 'Taken: the oil can. Heavy, and sloshing.';
      return true;
    case 'matchbox':
      state.taken.matches = true;
      take(state, 'matches');
      state.message = 'Taken: the box of matches. Mostly dry, good enough.';
      return true;
    case 'cupboard':
      state.taken.fish = true;
      take(state, 'fish');
      state.message = 'Taken: a smoked fish, wrapped in paper. The cat smells it at once.';
      return true;
    case 'chair':
      state.taken.cloth = true;
      take(state, 'cloth');
      state.message = 'Taken: the polishing cloth, soft as a sigh.';
      return true;
    case 'cat':
      if (use === 'fish') {
        f.catFed = true;
        drop(state, 'fish');
        state.message = 'The cat wolfs the fish, purrs like a kettle, and pads aside. Something brass glints on the floor where it sat.';
        return true;
      }
      if (use) return wrongUse(state, use, 'cat');
      state.message = f.catFed
        ? 'The cat purrs, full and content, and does not care about doors any more.'
        : 'The cat sits square in front of the stair door, tail curled around its paws. It will not move for nothing.';
      return true;
    case 'keyspot':
      f.keyTaken = true;
      take(state, 'key');
      state.message = 'Taken: a small brass key, still warm from the cat.';
      return true;
    case 'stairdoor':
      if (use === 'oil' && !f.doorOiled) {
        f.doorOiled = true;
        state.message = 'The oil hisses into the rusted hinges. The door gives a long, low groan — it will open now.';
        return true;
      }
      if (use) return wrongUse(state, use, 'stair door');
      if (!f.doorOiled) {
        state.message = 'The stair door is rusted shut. It will not budge — but oil loosens rust.';
        return true;
      }
      state.room = 'stairs';
      state.message = 'Up the dark stairs. It smells of salt and cold stone.';
      return true;
    case 'window':
      state.message = 'Rain hammers the glass. Out in the black, a ship\u2019s light bobs near the rocks.';
      return true;
    case 'pip':
      state.message = 'That\u2019s you, Pip. Cap on straight, boots laced, and a lamp to light before the ship finds the rocks.';
      return true;
    default:
      return false;
  }
}

function clickStairs(state, id, use) {
  const f = state.flags;
  switch (id) {
    case 'lantern':
      if (use === 'matches' && !f.lanternLit) {
        f.lanternLit = true;
        state.message = 'The lantern catches with a soft pop. Warm light climbs the steps.';
        return true;
      }
      if (use) return wrongUse(state, use, 'lantern');
      state.message = f.lanternLit
        ? 'The lantern burns steady, lighting the way up.'
        : 'A cold, dark lantern hangs on the wall. It needs a flame.';
      return true;
    case 'steps':
      if (!f.lanternLit) {
        state.message = 'Pitch dark up there. You would break your neck. Light the lantern first.';
        return true;
      }
      state.room = 'lamp';
      state.message = 'The lamp room. The great lens looms, grimy and dark, and the lamp below it stands dry.';
      return true;
    case 'down':
      state.room = 'cottage';
      state.message = 'Back in the cottage, where it is warm and the cat is pretending not to watch you.';
      return true;
    case 'window':
      state.message = 'Rain, and beyond it the sea, grey as slate.';
      return true;
    default:
      return false;
  }
}

function clickLamp(state, id, use) {
  const f = state.flags;
  switch (id) {
    case 'lamp':
      if (use === 'oil' && !f.lampOiled) {
        f.lampOiled = true;
        state.message = 'You fill the lamp. Oil glugs in, dark and shining, until the gauge reads full.';
        return true;
      }
      if (use === 'matches') {
        if (!f.lampOiled) {
          state.message = 'Nothing to light — the lamp is dry as a bone. Fill her with oil first.';
          return true;
        }
        if (!f.lensClean) {
          state.message = 'The wick catches, but the grimy lens swallows the light. Polish the lens first.';
          return true;
        }
        if (!f.crankWound) {
          state.message = 'The flame flares and dies — the mechanism is unwound and the wick starves. Wind the crank first.';
          return true;
        }
        win(state);
        return true;
      }
      if (use) return wrongUse(state, use, 'lamp');
      state.message = f.lampOiled
        ? 'The lamp is full of oil, waiting for a flame.'
        : 'The lamp stands dry. She needs oil before she will burn.';
      return true;
    case 'lens':
      if (use === 'cloth' && !f.lensClean) {
        f.lensClean = true;
        state.message = 'You polish until the great lens gleams, clear as spring water.';
        return true;
      }
      if (use) return wrongUse(state, use, 'lens');
      state.message = f.lensClean
        ? 'The lens gleams. When the lamp burns, its light will reach for miles.'
        : 'The great lens is grimy with salt and soot. It needs a good polish.';
      return true;
    case 'winder':
      if (use === 'crank' && !f.crankOn) {
        f.crankOn = true;
        drop(state, 'crank');
        state.message = 'The crank handle slots onto the winder with a satisfying clunk.';
        return true;
      }
      if (use) return wrongUse(state, use, 'winder');
      if (!f.crankOn) {
        state.message = 'The winding mechanism is missing its crank handle. Without it, nothing turns.';
        return true;
      }
      if (!f.crankWound) {
        f.crankWound = true;
        state.message = 'You wind and wind until the spring is taut and the gears hum. Wound.';
        return true;
      }
      state.message = 'The mechanism is wound tight, humming softly.';
      return true;
    case 'cliffdoor':
      state.room = 'cliff';
      state.message = 'Out onto the cliff path. The wind snatches at your cap, and the sea roars below.';
      return true;
    case 'down':
      state.room = 'stairs';
      state.message = 'Down the stairs, the lantern light fading behind you.';
      return true;
    case 'logbook':
      state.message = 'The logbook, in the keeper\u2019s crabbed hand: \u201cStorm rising. Lamp out. Send Pip.\u201d That\u2019s you.';
      return true;
    case 'picture':
      state.message = 'A painting of a three-masted ship in fair weather. Fair weather feels very far away tonight.';
      return true;
    default:
      return false;
  }
}

function clickCliff(state, id, use) {
  const f = state.flags;
  switch (id) {
    case 'bram':
      if (use === 'matches' && !f.crankGot) {
        f.crankGot = true;
        take(state, 'crank');
        state.message = '\u201cAh, a light!\u201d Bram puffs his pipe, sighs happily, and presses the crank handle into your hand. \u201cMind the lamp, Pip.\u201d';
        return true;
      }
      if (use) return wrongUse(state, use, 'Bram');
      f.bramMet = true;
      state.message = f.crankGot
        ? '\u201cThe crank\u2019s yours now, Pip. Go on — the lamp won\u2019t light itself.\u201d'
        : '\u201cThe crank?\u201d Bram pats his coat. \u201cAye, I\u2019ve got it. But an old man\u2019s pipe is cold, and I\u2019ve no light. A match would do wonders.\u201d';
      return true;
    case 'gull':
      state.message = 'A gull shrieks and wheels away into the rain.';
      return true;
    case 'sea':
      state.message = 'Below, the sea hammers the rocks. Somewhere out there, a ship is looking for a light that is not lit.';
      return true;
    case 'doorback':
      state.room = 'lamp';
      state.message = 'Back inside, out of the wind. The lamp room smells of oil and dust.';
      return true;
    default:
      return false;
  }
}

// ---- hint ---------------------------------------------------------------

export function hintFor(state) {
  const f = state.flags;
  if (!state.taken.oil) return 'Start with the oil can on the cottage table.';
  if (!state.taken.matches) return 'Matches are on the shelf. You will need a flame more than once.';
  if (!state.taken.fish) return 'Smoked fish waits in the cupboard — cats have their price.';
  if (!f.catFed) return 'The cat guards the stair door. Offer it the smoked fish.';
  if (!f.keyTaken) return 'Something brass glints on the floor where the cat was sitting.';
  if (!f.doorOiled) return 'The stair door is rusted shut. The oil can will loosen it.';
  if (state.room === 'cottage') return 'Through the stair door, up into the dark.';
  if (!f.lanternLit) return 'The stairs are pitch dark. Light the wall lantern with a match.';
  if (state.room === 'stairs') return 'Climb the stairs to the lamp room.';
  if (!f.lampOiled) return 'The lamp is dry. Fill her with oil.';
  if (!f.lensClean) return 'The lens is grimy. Polish it with the cloth.';
  if (!f.crankGot && state.room !== 'cliff') return 'The winding crank is missing. Old Bram walks the cliff path — he may have it.';
  if (!f.crankGot) return 'Bram misses his pipe. A match would win his favour.';
  if (f.crankGot && !f.crankOn && state.room !== 'lamp') return 'Take the crank back inside, to the lamp room.';
  if (!f.crankOn) return 'Fit the crank handle to the winder.';
  if (!f.crankWound) return 'Wind the crank — the mechanism needs turning.';
  return 'Everything is ready. Light the lamp with a match.';
}

export function clickHint(state) {
  if (state.screen !== 'play') return;
  state.message = `Hint: ${hintFor(state)}`;
}

export function roomName(state) {
  return ROOMS[state.room] || state.room;
}
