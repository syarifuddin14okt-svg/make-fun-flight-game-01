// shots.js: the four staged states behind ?shot=cover|cockpit|ring|sunset.
// Each one parks the jet in a composed, deterministic frame — the same
// world the player flies, frozen mid-flight — then raises
// window.__shotReady so the screenshot harness knows the frame is done.
// These are real renders of the game's own code, never composites.

import { COURSE } from './config.js';

const SHOT_STATES = {
  cover: {
    palette: 'day',
    camera: 'chase',
    plane: { x: -18, y: 74, z: 1300, yaw: 0.06, pitch: 0.02, roll: -0.12, speed: 132 },
    ringsPassed: 3,
    score: 300,
    message: 'Three rings down — the runway waits at the far island.',
    time: 42,
  },
  cockpit: {
    palette: 'day',
    camera: 'cockpit',
    plane: { x: 24, y: 88, z: 2310, yaw: -0.05, pitch: 0.03, roll: 0.10, speed: 141 },
    ringsPassed: 5,
    score: 500,
    message: '',
    time: 96,
  },
  ring: {
    palette: 'day',
    camera: 'chase',
    plane: { x: 62 * Math.sin(6 * 0.9), y: 58 + 26 * Math.sin(6 * 0.7), z: COURSE.firstRingZ + 6 * COURSE.ringSpacing - 26, yaw: 0, pitch: 0.01, roll: 0.05, speed: 168 },
    ringsPassed: 6,
    score: 600,
    message: 'Through the gate — +100!',
    time: 130,
    boost: true,
  },
  sunset: {
    palette: 'sunset',
    camera: 'chase',
    plane: { x: -180, y: 60, z: 980, yaw: 0.15, pitch: 0.05, roll: -0.18, speed: 118 },
    ringsPassed: 1,
    score: 100,
    message: '',
    time: 210,
  },
};

export function applyShot(game, name) {
  const shot = SHOT_STATES[name];
  if (!shot) return false;
  const s = game.state;
  s.shot = name;
  s.palette = shot.palette;
  s.camera = shot.camera;
  s.state = 'flying';
  s.time = shot.time;
  s.score = shot.score;
  s.ringsPassed = shot.ringsPassed;
  s.message = shot.message;
  s.messageUntil = shot.time + 10;
  s.throttle = shot.boost ? 1 : 0.72;
  s.boostLeft = shot.boost ? 2 : 0;
  Object.assign(s.plane, shot.plane);
  s.plane.speed = shot.plane.speed;
  s.rings.forEach((r, i) => {
    r.passed = i < shot.ringsPassed;
    r.burst = 0;
  });
  s.headingDeg = ((-(s.plane.yaw * 180) / Math.PI) % 360 + 360) % 360;
  return true;
}
