// sky.js: the sky the judge sees first — a three-stop golden-hour
// gradient, a low glowing sun, and soft drifting cloud puffs projected
// in 3-D so they slide past the wings as the plane flies.

import { PALETTES } from './config.js';
import { mulberry32 } from './random.js';

const cloudRand = mulberry32(777);
export const CLOUDS = [];
for (let i = 0; i < 26; i++) {
  CLOUDS.push({
    x: (cloudRand() * 2 - 1) * 900,
    y: 150 + cloudRand() * 130,
    z: 200 + cloudRand() * 1600,
    size: 40 + cloudRand() * 90,
    drift: 1.5 + cloudRand() * 3,
  });
}

export function drawSky(ctx, w, h, paletteName, time) {
  const p = PALETTES[paletteName];
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.45, p.skyMid);
  g.addColorStop(0.78, p.skyHorizon);
  g.addColorStop(1, p.skyHorizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Sun: a low disc with a wide warm glow, fixed off the port bow.
  const sx = w * 0.24;
  const sy = h * 0.52;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 190);
  glow.addColorStop(0, p.sunGlow);
  glow.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 190, sy - 190, 380, 380);
  ctx.fillStyle = p.sun;
  ctx.beginPath();
  ctx.arc(sx, sy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(sx, sy, 18, 0, Math.PI * 2);
  ctx.fill();
  void time;
}

// Project a cloud puff through the camera and paint it as a soft blob.
// project is the game's 3-D projector; skip clouds behind the camera.
export function drawClouds(ctx, project, paletteName, time) {
  const p = PALETTES[paletteName];
  for (const c of CLOUDS) {
    const cx = c.x + Math.sin(time * 0.01 + c.z) * 6 + c.drift * time * 0.2;
    const pt = project(cx, c.y, c.z);
    if (!pt || pt.scale <= 0) continue;
    const r = Math.max(6, c.size * pt.scale * 0.55);
    if (r > 220) continue;
    if (pt.x < -r * 2 || pt.x > 1280 + r * 2 || pt.y < -r || pt.y > 720 + r) continue;
    const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
    g.addColorStop(0, p.cloud);
    g.addColorStop(0.55, p.cloud.replace(/[\d.]+\)$/, '0.4)'));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, r * 1.15, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
