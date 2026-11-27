// rings.js: the course — ten glowing gates slaloming north toward the
// runway island, plus the runway strip itself. Fly through a ring's
// centre and it bursts, banks the score and lights the next one.

import { COURSE, WORLD } from './config.js';
import { clamp } from './random.js';

export function buildCourse() {
  const rings = [];
  for (let i = 0; i < COURSE.ringCount; i++) {
    rings.push({
      index: i,
      x: 62 * Math.sin(i * 0.9),
      y: 58 + 26 * Math.sin(i * 0.7),
      z: COURSE.firstRingZ + i * COURSE.ringSpacing,
      radius: COURSE.ringRadius,
      passed: false,
      burst: 0,
    });
  }
  return rings;
}

export function nextRing(rings) {
  return rings.find((r) => !r.passed) ?? null;
}

// True when the plane crossed the ring's plane inside its circle.
export function checkRingCrossing(ring, prevZ, plane) {
  if (ring.passed) return false;
  if (prevZ >= ring.z || plane.z < ring.z) return false;
  const dx = plane.x - ring.x;
  const dy = plane.y - ring.y;
  return dx * dx + dy * dy < ring.radius * ring.radius * 0.85;
}

export function drawRunway(ctx, project, palette) {
  const hw = WORLD.runwayHalfWidth;
  const z0 = WORLD.runwayZ - WORLD.runwayLength / 2;
  const z1 = WORLD.runwayZ + WORLD.runwayLength / 2;
  const y = 12.6;
  const a = project(-hw, y, z0);
  const b = project(hw, y, z0);
  const c = project(hw, y, z1);
  const d = project(-hw, y, z1);
  if (!a || !b || !c || !d) return;
  ctx.fillStyle = '#2c3138';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.fill();
  // Centre dashes, marching away from the camera.
  ctx.fillStyle = '#f5f7fa';
  for (let z = z0 + 20; z < z1 - 10; z += 44) {
    const p1 = project(-1.2, y + 0.15, z);
    const p2 = project(1.2, y + 0.15, z);
    const p3 = project(1.2, y + 0.15, z + 22);
    const p4 = project(-1.2, y + 0.15, z + 22);
    if (!p1 || !p2 || !p3 || !p4) continue;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.closePath();
    ctx.fill();
  }
  // Threshold lights: green at the near end, red at the far end.
  for (const [zz, color] of [[z0 + 4, '#39e75f'], [z1 - 4, '#ff4d4d']]) {
    for (let x = -hw + 2; x <= hw - 2; x += 4) {
      const p = project(x, y + 0.3, zz);
      if (!p) continue;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.5, 2.4 * p.scale), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  void palette;
}

export function drawRings(ctx, project, rings, time) {
  // Far rings first so near ones paint over them.
  const sorted = [...rings].sort((a, b) => b.z - a.z);
  for (const ring of sorted) {
    const pt = project(ring.x, ring.y, ring.z);
    if (!pt || pt.scale <= 0) continue;
    const r = Math.max(3, ring.radius * pt.scale);
    if (pt.x < -r * 2 || pt.x > 1280 + r * 2 || pt.y < -r * 2 || pt.y > 720 + r * 2) continue;
    const pulse = 0.75 + 0.25 * Math.sin(time * 0.004 + ring.index);
    const burst = ring.burst > 0 ? ring.burst : 0;
    const alpha = ring.passed ? Math.max(0, 0.85 - burst * 1.4) : 1;
    const rr = r * (1 + burst * 0.9);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = ring.passed ? '#ffd166' : '#37e0ff';
    ctx.shadowBlur = 22 * pulse;
    ctx.strokeStyle = ring.passed ? '#ffd166' : '#37e0ff';
    ctx.lineWidth = Math.max(2, r * 0.10);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, rr, 0, Math.PI * 2);
    ctx.stroke();
    // The next ring gets a floating chevron so the eye finds it.
    if (!ring.passed && nextRing(rings) === ring) {
      const bob = Math.sin(time * 0.006) * 6;
      ctx.fillStyle = '#eafcff';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - rr - 14 + bob);
      ctx.lineTo(pt.x - 9, pt.y - rr - 28 + bob);
      ctx.lineTo(pt.x + 9, pt.y - rr - 28 + bob);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export function clampCourse(plane) {
  plane.x = clamp(plane.x, -640, 640);
  plane.y = clamp(plane.y, 16, 240);
}
