// Becak Blitz — screenshot scenes behind ?shot=start|play|wave|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by an
// autopilot (drive at the passenger, then at the halte, while dodging the traffic it can
// see), so the frame is what a short game really looks like and the same seed always
// gives the same frame. The end scene's pilot looks only a moment ahead, so it is caught
// out once the traffic thickens, as a hurried player is.
import { BECAK, FIELD, HONK, SCROLL, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const WAVE_SECONDS = 20;
const END_LIMIT_SECONDS = 300;
const HORIZON_PLAY = 0.7;
const HORIZON_END = 0.22;
const SAMPLE = 1 / 30;
const CANDIDATES = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [0, 1], [-1, 1], [1, 1]];

/** How fast the world scrolls at this wave (same formula the world uses). */
function scrollSpeed(state) {
  return SCROLL.base + (state.wave - 1) * SCROLL.perWave + (state.becak.kopi > 0 ? SCROLL.kopiBoost : 0);
}

/**
 * Seconds until the becak, moving in (dx, dy), runs into a vehicle; Infinity when it
 * never does inside `horizon`. The becak is assumed to reach 70% of its top speed in
 * the chosen direction (a conservative read of its acceleration), and each vehicle is
 * projected down the screen at its own rate.
 */
function timeToHit(state, dx, dy, horizon) {
  const b = state.becak;
  const scroll = scrollSpeed(state);
  const stepX = dx * BECAK.maxSpeed * 0.7 * SAMPLE;
  const stepY = dy * BECAK.maxSpeed * 0.7 * SAMPLE;
  let x = b.x;
  let y = b.y;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    x = Math.min(770, Math.max(190, x + stepX));
    y = Math.min(560, Math.max(180, y + stepY));
    for (const v of state.vehicles) {
      const rate = v.honked > 0 ? HONK.slowFactor : 1;
      const vy = v.y + (scroll + v.speed * (v.sameDir ? -0.55 : 1) * rate) * t;
      const vx = v.x + (v.weave ? Math.sin(state.time * 3 + v.phase) * 42 * t : 0);
      const aw = BECAK.width * BECAK.hitShrink;
      const ah = BECAK.height * BECAK.hitShrink;
      const bw = v.width * 0.88;
      const bh = v.height * 0.88;
      if (Math.abs(x - vx) * 2 < aw + bw && Math.abs(y - vy) * 2 < ah + bh) return t;
    }
  }
  return Infinity;
}

/**
 * Drive the becak: toward the halte while carrying, else toward the nearest waiting
 * passenger, else hold the middle — and, of the ways it could move, take the one that
 * stays clear of traffic the longest. `horizon` (seconds) is how far ahead it looks:
 * a short one is a careless driver. `blunder` is the chance each step it steers the
 * wrong way entirely (the end scene's hurried driver): with dense traffic, that is
 * what gets it caught.
 */
function autopilot(state, horizon, useHonk, blunder) {
  const b = state.becak;
  let tx = FIELD.width / 2;
  let ty = b.y;
  if (state.carrying && state.halte) {
    tx = state.halte.x;
    ty = state.halte.y;
  } else if (!state.carrying) {
    let best = null;
    let bestD = Infinity;
    for (const p of state.passengers) {
      if (p.state !== 'waiting') continue;
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    if (best) {
      tx = best.x;
      ty = best.y;
    }
  }
  // The wanted direction (toward the target), and the safest one.
  const wanted = [tx > b.x + 10 ? 1 : tx < b.x - 10 ? -1 : 0, ty > b.y + 10 ? 1 : ty < b.y - 10 ? -1 : 0];
  let best = wanted;
  let bestTime = timeToHit(state, wanted[0], wanted[1], horizon);
  for (const [dx, dy] of CANDIDATES) {
    if (dx === wanted[0] && dy === wanted[1]) continue;
    const time = timeToHit(state, dx, dy, horizon);
    if (time > bestTime) {
      bestTime = time;
      best = [dx, dy];
    }
  }
  let dx = best[0];
  let dy = best[1];

  let honk = false;
  if (useHonk && state.honkCharges > 0) {
    for (const v of state.vehicles) {
      if (v.y < b.y && v.y > b.y - 190 && Math.abs(v.x - b.x) < 60) {
        honk = true;
        break;
      }
    }
  }
  if (blunder > 0 && Math.random() < blunder) {
    dx = -dx;
    dy = -dy;
  }
  return { dx, dy, honk };
}

/**
 * Set `world` to the named scene (start, play, wave or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'wave') {
    world.setWave(3);
    for (let i = 0; i < WAVE_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_PLAY, true, 0), false) & EVENT_OVER) break;
    }
    // Let the post-hit flash wear off so the capture shows the becak clearly
    // (the lives lost stay visible in the HUD — the hit itself is not hidden).
    for (let i = 0; i < 180 && world.state.becak.invincible > 0; i += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_PLAY, true, 0), false) & EVENT_OVER) break;
    }
    // Settle: wait out any screen shake and let the halte scroll clear of the
    // top HUD zone, so the capture is clean (HUD pills unshifted, the halte
    // sign + ring not overlapping the lives pill). Bounded so a bad-luck run
    // cannot spin forever; a game over just ends the shot.
    for (let i = 0; i < 900; i += 1) {
      const s = world.state;
      const halteClear = !s.halte || s.halte.y > 170;
      if (s.shake <= 0 && halteClear) break;
      if (world.step(STEP, autopilot(s, HORIZON_PLAY, true, 0), false) & EVENT_OVER) break;
    }
    return { screen: world.state.lives === 0 ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'play') {
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_PLAY, true, 0), false) & EVENT_OVER) break;
    }
    return { screen: world.state.lives === 0 ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, HORIZON_END, false, 0.2), false) & EVENT_OVER) break;
    }
    const over = world.state.lives === 0;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  for (let i = 0; i < START_SECONDS / STEP; i += 1) {
    world.step(STEP, { dx: 0, dy: 0, honk: false }, true);
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
