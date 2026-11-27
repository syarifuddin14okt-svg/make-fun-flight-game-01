// terrain.js: the island the course flies over. Height is a pure function
// of (x, z) — rolling green hills, a rocky ridge to the east, a sandy coast
// and open sea to the west, and one flat island at the far end carrying
// the runway. No textures, no assets: colour comes from height and slope.

import { WORLD } from './config.js';
import { clamp, lerp, makeNoise1D, mixHex } from './random.js';

const n1 = makeNoise1D(1337);
const n2 = makeNoise1D(9021);
const n3 = makeNoise1D(4242);

function ridge(x, z) {
  // A mountain spine east of the course, tallest near x = 520.
  const d = Math.abs(x - 520) / 260;
  const fall = Math.max(0, 1 - d * d);
  return 62 * fall * fall * (0.75 + 0.25 * n3(z * 0.004));
}

export function terrainHeight(x, z) {
  // Base rolling hills from two octaves of smooth noise.
  let h = 30
    + 16 * n1(x * 0.006 + z * 0.004)
    + 9 * n2(x * 0.016 - z * 0.011);
  // The west falls away into the sea.
  const sea = clamp((-x - 180) / 320, 0, 1);
  h = lerp(h, 2, sea * sea);
  // The east rises into the ridge.
  h += ridge(x, z);
  // Flatten the runway island so the strip sits on level ground.
  const dx = x - WORLD.runwayX;
  const dz = z - WORLD.runwayZ;
  const dist = Math.sqrt(dx * dx + dz * dz);
  const flat = clamp(1 - (dist - 180) / 140, 0, 1);
  h = lerp(h, 12, flat);
  return Math.max(2, h);
}

// Colour of the ground at (x, z) with height h, shaded by slope and
// hazed by distance. Returns an rgb() string.
export function terrainColor(x, z, h, distance, hazeColor) {
  let base;
  if (h < WORLD.waterLevel + 1.5) base = '#2e6fb0';
  else if (h < 14) base = '#d9c08a';
  else if (h < 42) base = mixHex('#4d8a3f', '#6da24a', (h - 14) / 28);
  else if (h < 68) base = mixHex('#8a7a68', '#6e6258', (h - 42) / 26);
  else base = '#eef2f5';
  // Per-quad variation from the noise field, so neighbouring quads never
  // share one flat colour and the hills read as ground, not plastic.
  const jitter = 0.94 + 0.10 * (0.5 + 0.5 * n1(x * 0.05 + z * 0.043));
  const shaded = shadeRgb(base, clamp(1 - Math.abs(terrainHeight(x + 24, z) - h) / 24 * 0.55, 0.62, 1) * jitter);
  // Distance haze melts the far hills into the horizon colour.
  const fog = clamp((distance - 320) / 1050, 0, 0.72);
  return mixRgb(shaded, hazeColor, fog);
}

function shadeRgb(color, f) {
  // Accepts '#rrggbb' or 'rgb(r,g,b)' and returns a shaded rgb() string.
  let r;
  let g;
  let b;
  if (color.startsWith('#')) {
    const p = parseInt(color.slice(1), 16);
    r = (p >> 16) & 255;
    g = (p >> 8) & 255;
    b = p & 255;
  } else {
    const m = color.match(/\d+/g);
    r = +m[0];
    g = +m[1];
    b = +m[2];
  }
  return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
}

function mixRgb(rgb, hex, t) {
  const m = rgb.match(/\d+/g);
  const p = parseInt(hex.slice(1), 16);
  const r = Math.round(lerp(+m[0], (p >> 16) & 255, t));
  const g = Math.round(lerp(+m[1], (p >> 8) & 255, t));
  const b = Math.round(lerp(+m[2], p & 255, t));
  return `rgb(${r},${g},${b})`;
}
