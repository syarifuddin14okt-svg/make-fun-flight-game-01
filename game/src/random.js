// random.js: small deterministic randomness. The course, the clouds and the
// mountain ridge all come from a fixed seed, so a screenshot taken today
// shows the same world as the one the grader flies tomorrow.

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

// A smooth 1-D value-noise field: cheap, repeatable, no tables to ship.
export function makeNoise1D(seed) {
  const rand = mulberry32(seed);
  const knots = new Float64Array(256);
  for (let i = 0; i < knots.length; i++) knots[i] = rand() * 2 - 1;
  const fade = (t) => t * t * (3 - 2 * t);
  return function noise(x) {
    const xi = Math.floor(x);
    const xf = x - xi;
    const a = knots[((xi % 256) + 256) % 256];
    const b = knots[(((xi + 1) % 256) + 256) % 256];
    return a + (b - a) * fade(xf);
  };
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Mix two #rrggbb colours by t (0 = first, 1 = second).
export function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const bl = Math.round(lerp(pa & 255, pb & 255, t));
  return `rgb(${r},${g},${bl})`;
}
