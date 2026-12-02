// Becak Blitz — tuning and constants. One place for every number the game balances on,
// so the world, renderer and autopilot all read the same truth.
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'becak-blitz-best';

// Logical field (3:2, matches the 1280x800 screenshots). The renderer scales it to the window.
export const FIELD = { width: 960, height: 640 };
// Road: three lanes. Sidewalks on both sides (passengers wait there, haltes stand there).
export const ROAD = { left: 240, right: 720, top: 0, bottom: 640 };
export const LANES = [320, 480, 640];
// Becak vertical band: it never leaves this strip (keeps the road readable).
export const BECAK_Y = { min: 180, max: 560 };

export const BECAK = {
  width: 54,
  height: 70,
  accel: 2000, // px/s^2 toward the held direction
  maxSpeed: 340, // px/s
  friction: 5.2, // per second, when no key is held
  hitShrink: 0.78, // hitbox is smaller than the sprite: forgiving collisions
};

export const SCROLL = { base: 215, perWave: 16, kopiBoost: 130 };

export const TRAFFIC = {
  // Spawn interval (seconds) shrinks as waves rise; speed rises too.
  spawnInterval: 0.55,
  spawnPerWave: -0.05,
  spawnMin: 0.28,
  speedPerWave: 0.08,
  // Chance a spawn also drops a second vehicle in another lane: a "wall" with one gap.
  wallChance: 0.45,
  // Kinds: oncoming (fast, down the screen) and same-direction (slow, drifting down).
  kinds: {
    car: { width: 62, height: 104, speed: 190, weight: 46, sameDir: false },
    bike: { width: 34, height: 62, speed: 260, weight: 34, sameDir: false, weave: true },
    bus: { width: 72, height: 168, speed: 90, weight: 20, sameDir: true },
  },
  colours: ['#e74c3c', '#3498db', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22'],
};

export const PASSENGER = { pickupRadius: 66, waitMax: 2, spawnInterval: 4.5 };
export const HALTE = { deliverRadius: 74, scrollFactor: 0.6 };
export const DELIVERIES_PER_WAVE = 3;

export const SCORE = {
  pickup: 10,
  deliver: 100,
  deliverPerWave: 0.5, // multiplier grows +0.5 per wave, capped at x3
  deliverCap: 3,
  nearMiss: 25,
  coin: 50,
  waveClear: 150,
};

export const HONK = { charges: 3, rechargeSeconds: 8, slowSeconds: 1.2, range: 210, slowFactor: 0.45 };
export const POWERUP = { spawnInterval: 14, kopiSeconds: 5 };
export const INVINCIBLE_SECONDS = 2;

export const KEYS = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  honk: ['Space'],
  confirm: ['Enter'],
  pause: ['KeyP'],
  restart: ['KeyR'],
  mute: ['KeyM'],
};
