// Skyline Run — a golden-hour flight game.
// config.js: every tunable number in one place, so the rest of the game
// reads like a flight manual instead of a pile of magic constants.

export const VIEW = {
  width: 1280,
  height: 720,
  // focal length in pixels for the perspective projection (about a 70 deg
  // vertical field of view at 720p).
  focal: 512,
};

export const WORLD = {
  // The course runs north (+z). The runway island waits at the far end.
  runwayZ: 4200,
  runwayX: 0,
  runwayLength: 420,
  runwayHalfWidth: 14,
  waterLevel: 9,
  terrainHalfWidth: 700,
  viewDistance: 1400,
  meshStep: 45,
};

export const PLANE = {
  // Speeds are world units per second; one unit is roughly a metre.
  minSpeed: 55,
  cruiseSpeed: 120,
  maxSpeed: 185,
  boostMultiplier: 1.35,
  boostSeconds: 3,
  boostCooldown: 6,
  climbRate: 26,
  sinkRate: 18,
  turnRate: 0.55,
  maxRoll: 0.85,
  maxPitch: 0.42,
  minAltitude: 16,
  maxAltitude: 240,
  crashMargin: 2.5,
};

export const COURSE = {
  ringCount: 10,
  firstRingZ: 420,
  ringSpacing: 380,
  ringRadius: 17,
  ringScore: 100,
  timeBonusPerSecond: 5,
};

export const PALETTES = {
  day: {
    skyTop: '#2f5fa8',
    skyMid: '#7fb2e0',
    skyHorizon: '#ffd9a0',
    sun: '#fff3c4',
    sunGlow: 'rgba(255, 214, 130, 0.55)',
    haze: '#e8c9a0',
    cloud: 'rgba(255, 252, 246, 0.92)',
  },
  sunset: {
    skyTop: '#2c2a5e',
    skyMid: '#b6546e',
    skyHorizon: '#ff9e56',
    sun: '#ffe9b0',
    sunGlow: 'rgba(255, 150, 80, 0.6)',
    haze: '#f2a56e',
    cloud: 'rgba(255, 214, 190, 0.9)',
  },
};

export const SHOT_PALETTES = {
  cover: 'day',
  cockpit: 'day',
  ring: 'day',
  sunset: 'sunset',
};
