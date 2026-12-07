// The Last Light — a tiny seeded random generator, so the rain and the
// stars are the same on every load for a given seed (screenshots stay
// deterministic, and the game never needs Math.random).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A field of rain drops for a room: fixed positions from the seed, so the
// first rendered frame is identical every time. `count` drops inside the
// rectangle (x0, y0, w, h); each drop is { x, y, len, speed, slant }.
export function makeRain(seed, count, x0, y0, w, h) {
  const rand = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x: x0 + rand() * w,
      y: y0 + rand() * h,
      len: 10 + rand() * 16,
      speed: 260 + rand() * 180,
      slant: 0.12 + rand() * 0.1,
    });
  }
  return drops;
}

// A field of stars for the cliff sky, same idea.
export function makeStars(seed, count, x0, y0, w, h) {
  const rand = mulberry32(seed + 777);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({ x: x0 + rand() * w, y: y0 + rand() * h, r: 0.6 + rand() * 1.6, tw: rand() * Math.PI * 2 });
  }
  return stars;
}
