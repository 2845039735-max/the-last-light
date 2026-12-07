// The Last Light — deterministic screenshot scenes. `?shot=start|play|end`
// stages a fixed state for the screenshot; any other value falls back to
// the title screen. The seed only steers the rain and the stars.

export function applyShot(state, name, seed) {
  switch (name) {
    case 'start':
      state.screen = 'title';
      state.room = 'cottage';
      break;
    case 'play': {
      // Mid-game, one match away from light: lamp full, lens clean, crank
      // fitted to the winder but not yet wound, lamp unlit.
      state.screen = 'play';
      state.room = 'lamp';
      state.inv = ['oil', 'matches', 'key', 'cloth', 'crank'];
      state.taken = { oil: true, matches: true, fish: true, cloth: true };
      state.flags.catFed = true;
      state.flags.keyTaken = true;
      state.flags.doorOiled = true;
      state.flags.lanternLit = true;
      state.flags.lampOiled = true;
      state.flags.lensClean = true;
      state.flags.crankGot = true;
      state.flags.crankOn = true;
      state.flags.crankWound = false;
      state.flags.lampLit = false;
      state.moves = 15;
      state.message = 'The lens gleams, the lamp is full, the crank is on. One match away from light.';
      break;
    }
    case 'end': {
      state.screen = 'end';
      state.room = 'lamp';
      state.won = true;
      state.inv = ['oil', 'matches', 'key', 'cloth'];
      state.taken = { oil: true, matches: true, fish: true, cloth: true };
      state.flags.catFed = true;
      state.flags.keyTaken = true;
      state.flags.doorOiled = true;
      state.flags.lanternLit = true;
      state.flags.lampOiled = true;
      state.flags.lensClean = true;
      state.flags.crankGot = true;
      state.flags.crankOn = true;
      state.flags.crankWound = true;
      state.flags.lampLit = true;
      state.moves = 18;
      state.message = 'The beam sweeps out across the storm, and the ship turns away from the rocks.';
      break;
    }
    default:
      state.screen = 'title';
      state.room = 'cottage';
      break;
  }
  return seed;
}

export function shotFromUrl(url) {
  const params = new URLSearchParams(url.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') ?? '', 10);
  return { shot, seed: Number.isFinite(seed) ? seed : 1 };
}
