// The Last Light — shared constants for the game.
// Logical field is 1280x720; the canvas scales it to the window.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const BAR_H = 96; // inventory strip at the bottom
export const MSG_H = 84; // message line at the top (two lines tall)
export const PLAY_TOP = MSG_H;
export const PLAY_H = VIEW_H - BAR_H - MSG_H;

export const ROOMS = {
  cottage: 'The Keeper\u2019s Cottage',
  stairs: 'The Stairwell',
  lamp: 'The Lamp Room',
  cliff: 'The Cliff Path',
};

// Every item the player can carry. `icon` is drawn by render.js.
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', blurb: 'A dented can of lamp oil.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, mostly dry.' },
  fish: { id: 'fish', name: 'Smoked fish', blurb: 'Salty, smoky, and very tempting to a cat.' },
  key: { id: 'key', name: 'Brass key', blurb: 'Small, brass, and warm from the cat.' },
  cloth: { id: 'cloth', name: 'Polishing cloth', blurb: 'Soft cloth, for glass that must gleam.' },
  crank: { id: 'crank', name: 'Crank handle', blurb: 'The winding crank for the lamp mechanism.' },
};

export const ITEM_ORDER = ['oil', 'matches', 'fish', 'key', 'cloth', 'crank'];

export const COLORS = {
  night: '#101827',
  nightDeep: '#0a101d',
  wallWood: '#4a3626',
  wallWoodDark: '#3a2a1d',
  floorWood: '#5d4128',
  stone: '#3c4454',
  stoneDark: '#2c3340',
  gold: '#e8b93c',
  goldDim: '#b98a24',
  cream: '#f2e7c9',
  ink: '#1c2433',
  panel: '#1d2739',
  panelEdge: '#3d4a63',
  sea: '#16324a',
  sky: '#1d2f4d',
  lensClean: '#bfe6f5',
  lensDirty: '#5d6a72',
  flame: '#ffb52e',
  messageBg: '#1d2739',
  hintBg: '#2a2113',
};
