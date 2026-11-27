// game.js: the whole flight — state machine, physics, the 3-D camera
// and the frame renderer. One file owns the loop so the other modules
// stay small and single-purpose.

import { COURSE, PALETTES, PLANE, SHOT_PALETTES, VIEW, WORLD } from './config.js';
import { drawClouds, drawSky } from './sky.js';
import { terrainColor, terrainHeight } from './terrain.js';
import { drawJet, drawPlaneShadow } from './plane.js';
import { buildCourse, checkRingCrossing, clampCourse, drawRings, drawRunway, nextRing } from './rings.js';
import { drawCockpit, drawHud } from './hud.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { clamp, lerp } from './random.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const audio = createAudio();
  const input = createInput(canvas);
  const W = VIEW.width;
  const H = VIEW.height;
  const F = VIEW.focal;

  const state = {
    state: 'menu',
    camera: 'chase',
    palette: 'day',
    time: 0,
    score: 0,
    ringsPassed: 0,
    ringsTotal: COURSE.ringCount,
    throttle: 0.55,
    boostLeft: 0,
    boostCooldownLeft: 0,
    headingDeg: 0,
    message: '',
    messageUntil: 0,
    endLine: '',
    startTime: 0,
    plane: {
      x: 0, y: 62, z: 0,
      yaw: 0, pitch: 0, roll: 0,
      speed: 0,
    },
    rings: buildCourse(),
    shot: null,
  };

  function reset() {
    state.state = 'flying';
    state.score = 0;
    state.ringsPassed = 0;
    state.throttle = 0.55;
    state.boostLeft = 0;
    state.boostCooldownLeft = 0;
    state.headingDeg = 0;
    state.message = 'Thread the rings — the runway waits at the far island.';
    state.messageUntil = state.time + 5;
    state.plane = { x: 0, y: 62, z: 0, yaw: 0, pitch: 0, roll: 0, speed: PLANE.cruiseSpeed };
    state.rings = buildCourse();
    state.startTime = state.time;
  }

  function cameraBasis() {
    const p = state.plane;
    const cy = Math.cos(p.yaw);
    const sy = Math.sin(p.yaw);
    const cp = Math.cos(p.pitch);
    const sp = Math.sin(p.pitch);
    // Forward, right and up before roll.
    const fwd = { x: sy * cp, y: sp, z: cy * cp };
    let right = { x: cy, y: 0, z: -sy };
    let up = {
      x: -sy * sp,
      y: cp,
      z: -cy * sp,
    };
    // Apply the bank around the forward axis.
    const cr = Math.cos(p.roll);
    const sr = Math.sin(p.roll);
    const r2 = {
      x: right.x * cr - up.x * sr,
      y: right.y * cr - up.y * sr,
      z: right.z * cr - up.z * sr,
    };
    const u2 = {
      x: right.x * sr + up.x * cr,
      y: right.y * sr + up.y * cr,
      z: right.z * sr + up.z * cr,
    };
    right = r2;
    up = u2;
    return { fwd, right, up };
  }

  function makeProjector(camPos, basis) {
    return function project(x, y, z) {
      const dx = x - camPos.x;
      const dy = y - camPos.y;
      const dz = z - camPos.z;
      const cx = dx * basis.right.x + dy * basis.right.y + dz * basis.right.z;
      const cy = dx * basis.up.x + dy * basis.up.y + dz * basis.up.z;
      const cz = dx * basis.fwd.x + dy * basis.fwd.y + dz * basis.fwd.z;
      if (cz < 2) return null;
      return {
        x: W / 2 + (cx * F) / cz,
        y: H * 0.52 - (cy * F) / cz,
        scale: F / cz,
        depth: cz,
      };
    };
  }

  function update(dt) {
    const p = state.plane;
    if (state.state !== 'flying') return;
    const prevZ = p.z;

    // Steering: roll banks the jet, yaw follows the bank; pitch climbs.
    let targetRoll = 0;
    if (input.rollLeft) targetRoll = PLANE.maxRoll;
    if (input.rollRight) targetRoll = -PLANE.maxRoll;
    if (input.mouse.down && input.mouse.active) {
      const nx = (input.mouse.x / window.innerWidth - 0.5) * 2;
      const ny = (input.mouse.y / window.innerHeight - 0.5) * 2;
      targetRoll = clamp(-nx * PLANE.maxRoll, -PLANE.maxRoll, PLANE.maxRoll);
      p.pitch = clamp(p.pitch - ny * 0.35 * dt * 3, -PLANE.maxPitch, PLANE.maxPitch);
    }
    p.roll = lerp(p.roll, targetRoll, Math.min(1, dt * 5));
    p.yaw -= p.roll * PLANE.turnRate * dt;
    if (input.pitchUp) p.pitch = clamp(p.pitch + 0.6 * dt, -PLANE.maxPitch, PLANE.maxPitch);
    if (input.pitchDown) p.pitch = clamp(p.pitch - 0.6 * dt, -PLANE.maxPitch, PLANE.maxPitch);
    p.pitch = lerp(p.pitch, 0, Math.min(1, dt * 0.4));

    // Throttle and boost.
    if (input.throttleUp) state.throttle = clamp(state.throttle + 0.45 * dt, 0, 1);
    if (input.throttleDown) state.throttle = clamp(state.throttle - 0.45 * dt, 0, 1);
    state.boostCooldownLeft = Math.max(0, state.boostCooldownLeft - dt);
    if (input.boost && state.boostLeft <= 0 && state.boostCooldownLeft <= 0) {
      state.boostLeft = PLANE.boostSeconds;
      state.boostCooldownLeft = PLANE.boostCooldown + PLANE.boostSeconds;
    }
    state.boostLeft = Math.max(0, state.boostLeft - dt);
    const targetSpeed = lerp(PLANE.minSpeed, PLANE.maxSpeed, state.throttle)
      * (state.boostLeft > 0 ? PLANE.boostMultiplier : 1);
    p.speed = lerp(p.speed, targetSpeed, Math.min(1, dt * 0.8));

    // Move along the heading; pitch trades speed for altitude.
    const cp = Math.cos(p.pitch);
    p.x += Math.sin(p.yaw) * cp * p.speed * dt;
    p.z += Math.cos(p.yaw) * cp * p.speed * dt;
    p.y += Math.sin(p.pitch) * p.speed * dt;
    p.y -= (1 - state.throttle) * 4 * dt;
    clampCourse(p);
    state.headingDeg = ((-(p.yaw * 180) / Math.PI) % 360 + 360) % 360;

    // Rings.
    for (const ring of state.rings) {
      ring.burst = Math.max(0, ring.burst - dt);
      if (checkRingCrossing(ring, prevZ, p)) {
        ring.passed = true;
        ring.burst = 1;
        state.ringsPassed++;
        state.score += COURSE.ringScore;
        audio.ring();
        const nxt = nextRing(state.rings);
        state.message = nxt
          ? `Ring ${state.ringsPassed} of ${COURSE.ringCount} — +${COURSE.ringScore}! Next gate ahead.`
          : 'Final ring! Clear the threshold over the runway.';
        state.messageUntil = state.time + 4;
      }
    }

    // Mission complete: past the last ring and over the runway.
    if (state.ringsPassed >= COURSE.ringCount && p.z > WORLD.runwayZ - 60) {
      const elapsed = Math.max(1, Math.round(state.time - state.startTime));
      const bonus = Math.max(0, (420 - elapsed)) * COURSE.timeBonusPerSecond;
      state.score += bonus;
      state.state = 'complete';
      state.endLine = `All ten rings in ${elapsed}s — time bonus +${bonus}. Welcome home, pilot.`;
      audio.complete();
    }

    // Crash: terrain or a stall into the sea.
    const ground = terrainHeight(p.x, p.z);
    if (p.y <= ground + PLANE.crashMargin) {
      state.state = 'crashed';
      state.endLine = p.y <= WORLD.waterLevel + 2
        ? 'Ditched in the sea. The rescue boat is on its way.'
        : 'Clipped the terrain. The hills win this round.';
      audio.crash();
    }
    if (state.messageUntil < state.time) state.message = '';
  }

  function render() {
    const p = state.plane;
    const palette = PALETTES[state.palette];
    drawSky(ctx, W, H, state.palette, state.time);
    const basis = cameraBasis();
    let camPos;
    if (state.camera === 'cockpit') {
      camPos = {
        x: p.x + Math.sin(p.yaw) * 2,
        y: p.y + 1.2,
        z: p.z + Math.cos(p.yaw) * 2,
      };
    } else {
      const back = 26;
      const up = 7;
      camPos = {
        x: p.x - Math.sin(p.yaw) * back,
        y: p.y + up,
        z: p.z - Math.cos(p.yaw) * back,
      };
    }
    const project = makeProjector(camPos, basis);
    drawClouds(ctx, project, state.palette, state.time);

    // Terrain: far rows first, a grid of shaded quads.
    const step = WORLD.meshStep;
    const x0 = Math.floor((camPos.x - WORLD.terrainHalfWidth) / step) * step;
    const zStart = Math.max(0, Math.floor(camPos.z / step) * step);
    const rows = Math.ceil(WORLD.viewDistance / step);
    const cols = Math.ceil((WORLD.terrainHalfWidth * 2) / step);
    const grid = [];
    for (let r = rows; r >= 0; r--) {
      const z = zStart + r * step;
      const row = [];
      for (let c = 0; c <= cols; c++) {
        const x = x0 + c * step;
        const h = terrainHeight(x, z);
        row.push(project(x, h, z));
      }
      grid.push({ z, row });
    }
    for (let gi = 0; gi < grid.length - 1; gi++) {
      const far = grid[gi];
      const near = grid[gi + 1];
      for (let c = 0; c < cols; c++) {
        const a = far.row[c];
        const b = far.row[c + 1];
        const cc = near.row[c + 1];
        const d = near.row[c];
        if (!a || !b || !cc || !d) continue;
        const mx = x0 + (c + 0.5) * step;
        const mz = (far.z + near.z) / 2;
        const mh = terrainHeight(mx, mz);
        ctx.fillStyle = terrainColor(mx, mz, mh, mz - camPos.z, palette.haze);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(cc.x, cc.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fill();
      }
    }

    drawRunway(ctx, project, state.palette);
    drawRings(ctx, project, state.rings, state.time);

    if (state.camera === 'chase') {
      // The jet's shadow on the ground, then the jet itself.
      const ground = terrainHeight(p.x, p.z);
      const sh = project(p.x, ground + 0.6, p.z);
      if (sh) drawPlaneShadow(ctx, sh.x, sh.y, sh.scale, p.y - ground);
      const jetPt = project(
        p.x + Math.sin(p.yaw) * 4,
        p.y,
        p.z + Math.cos(p.yaw) * 4,
      );
      if (jetPt) {
        const size = 78 * Math.max(0.55, Math.min(1.3, jetPt.scale * 0.9));
        drawJet(ctx, W / 2, H * 0.60, size, p.roll * 0.9, state.boostLeft > 0 ? 1 : state.throttle * 0.45);
      }
      drawHud(ctx, W, H, state);
    } else {
      drawCockpit(ctx, W, H, state);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000 || 0.016);
    frame.last = now;
    if (!state.shot) state.time += dt;
    if (input.wasPressed('Enter') || (input.mouse.down && input.mouse.active && (state.state === 'menu' || state.state === 'complete' || state.state === 'crashed'))) {
      if (state.state !== 'flying') {
        audio.unlock();
        audio.click();
        reset();
      }
    }
    if (input.wasPressed('c') || input.wasPressed('C')) {
      state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
    }
    if (input.wasPressed('m') || input.wasPressed('M')) audio.setMuted(true);
    update(dt);
    audio.update(state.throttle, state.plane.speed, state.state === 'flying');
    render();
    input.endFrame();
    if (!state.shot) requestAnimationFrame(frame);
  }

  return {
    state,
    reset,
    start() {
      requestAnimationFrame(frame);
    },
    // Used by the screenshot states: freeze the world and paint one frame.
    paintOnce() {
      render();
    },
  };
}
