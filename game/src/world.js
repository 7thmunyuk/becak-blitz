// Becak Blitz — the world: state, spawning, movement, collisions, scoring.
// The becak drives down a Jakarta street (the world scrolls toward it). Traffic comes
// at it; passengers wait on the sidewalks; a halte marks where to deliver them.
import {
  BECAK,
  BECAK_Y,
  FIELD,
  HALTE,
  HONK,
  INVINCIBLE_SECONDS,
  LANES,
  LIVES,
  PASSENGER,
  POWERUP,
  ROAD,
  SCORE,
  SCROLL,
  TRAFFIC,
  DELIVERIES_PER_WAVE,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;
export const EVENT_DELIVER = 8;
export const EVENT_NEAR_MISS = 16;
export const EVENT_COIN = 32;
export const EVENT_POWER = 64;
export const EVENT_WAVE = 128;
export const EVENT_HONK = 256;
export const EVENT_SHIELD = 512;

const KIND_KEYS = Object.keys(TRAFFIC.kinds);
const POWER_KINDS = ['kopi', 'payung', 'koin'];

function kindWeight(kind) {
  return TRAFFIC.kinds[kind].weight;
}

export function createWorld(random) {
  const state = {};
  reset();

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.deliveries = 0;
    state.time = 0;
    state.scroll = 0;
    state.over = false;
    state.shake = 0;
    state.becak = {
      x: FIELD.width / 2,
      y: 480,
      width: BECAK.width,
      height: BECAK.height,
      vx: 0,
      vy: 0,
      tilt: 0,
      invincible: 0,
      shield: false,
      kopi: 0,
    };
    state.vehicles = [];
    state.passengers = [];
    state.powerups = [];
    state.popups = [];
    state.halte = null;
    state.halteRetry = 0;
    state.honkCharges = HONK.charges;
    state.honkRecharge = 0;
    state.spawnTimer = 1.2;
    state.passengerTimer = 1.5;
    state.powerupTimer = POWERUP.spawnInterval;
    state.carrying = null; // the onboard passenger, or null
    state.stats = { nearMisses: 0, pickups: 0, deliveries: 0, honks: 0 };
  }

  /** Jump straight to a wave (screenshot staging). */
  function setWave(n) {
    state.wave = n;
  }

  function popup(x, y, text, color) {
    state.popups.push({ x, y, text, ttl: 1.1, color: color ?? '#ffffff' });
  }

  function deliverMultiplier() {
    return Math.min(SCORE.deliverCap, 1 + (state.wave - 1) * SCORE.deliverPerWave);
  }

  function scrollSpeed() {
    return SCROLL.base + (state.wave - 1) * SCROLL.perWave + (state.becak.kopi > 0 ? SCROLL.kopiBoost : 0);
  }

  function spawnInterval() {
    return Math.max(
      TRAFFIC.spawnMin,
      TRAFFIC.spawnInterval + (state.wave - 1) * TRAFFIC.spawnPerWave,
    );
  }

  function pickKind() {
    let total = 0;
    for (const k of KIND_KEYS) total += kindWeight(k);
    let roll = random.next() * total;
    for (const k of KIND_KEYS) {
      roll -= kindWeight(k);
      if (roll <= 0) return k;
    }
    return 'car';
  }

  function spawnVehicle() {
    const cap = 12 + state.wave * 2;
    if (state.vehicles.length >= cap) return;
    spawnOne();
    // Wall: a second vehicle in another lane at the same time, leaving one gap.
    if (random.chance(TRAFFIC.wallChance) && state.vehicles.length < cap) spawnOne();
  }

  function spawnOne() {
    const kind = pickKind();
    const spec = TRAFFIC.kinds[kind];
    const lane = random.pick(LANES) + random.range(-34, 34);
    // Fairness: never drop a vehicle on top of the becak or into a crowded lane top.
    for (const v of state.vehicles) {
      if (v.y < 150 && Math.abs(v.x - lane) < 110) return;
    }
    if (Math.abs(lane - state.becak.x) < 120 && state.becak.y > 420) return;
    const speed = spec.speed * (1 + (state.wave - 1) * TRAFFIC.speedPerWave) * random.range(0.85, 1.15);
    state.vehicles.push({
      kind,
      x: lane,
      y: -spec.height,
      width: spec.width,
      height: spec.height,
      speed,
      sameDir: spec.sameDir,
      weave: !!spec.weave,
      phase: random.range(0, Math.PI * 2),
      color: random.pick(TRAFFIC.colours),
      honked: 0,
      nearMissed: false,
      prevY: -spec.height,
    });
  }

  function spawnPassenger() {
    const waiting = state.passengers.filter((p) => p.state === 'waiting').length;
    if (waiting >= PASSENGER.waitMax) return;
    const side = random.chance(0.5) ? 'left' : 'right';
    state.passengers.push({
      x: side === 'left' ? 205 : FIELD.width - 205,
      y: random.range(70, 190),
      side,
      state: 'waiting',
      color: random.pick(['#2ecc71', '#f1c40f', '#e67e22', '#9b59b6', '#1abc9c']),
      bob: random.range(0, Math.PI * 2),
    });
  }

  function spawnHalte() {
    // The halte stands on the opposite sidewalk from where the passenger waited:
    // delivering means crossing the traffic. It scrolls down slowly so it can be reached.
    const side = state.carrying && state.carrying.side === 'left' ? 'right' : 'left';
    state.halte = {
      x: side === 'left' ? 205 : FIELD.width - 205,
      y: 60,
      side,
      active: true,
    };
  }

  function spawnPowerup() {
    const kind = random.pick(POWER_KINDS);
    state.powerups.push({
      kind,
      x: random.pick(LANES) + random.range(-50, 50),
      y: -40,
      active: true,
      bob: random.range(0, Math.PI * 2),
    });
  }

  function overlaps(a, b, shrinkA, shrinkB) {
    const aw = a.width * shrinkA;
    const ah = a.height * shrinkA;
    const bw = b.width * shrinkB;
    const bh = b.height * shrinkB;
    return Math.abs(a.x - b.x) * 2 < aw + bw && Math.abs(a.y - b.y) * 2 < ah + bh;
  }

  function step(dt, input, demo) {
    let events = 0;
    if (state.over) return events;
    state.time += dt;
    const b = state.becak;
    const scroll = scrollSpeed();

    // --- Steering (demo mode weaves gently on its own) ---
    let dx = input.dx;
    let dy = input.dy;
    if (demo) {
      dx = Math.sin(state.time * 0.9) * 0.55;
      dy = Math.sin(state.time * 0.5) * 0.2;
    }
    b.vx += dx * BECAK.accel * dt;
    b.vy += dy * BECAK.accel * dt;
    const drag = Math.exp(-BECAK.friction * dt);
    if (dx === 0) b.vx *= drag;
    if (dy === 0) b.vy *= drag;
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > BECAK.maxSpeed) {
      b.vx = (b.vx / speed) * BECAK.maxSpeed;
      b.vy = (b.vy / speed) * BECAK.maxSpeed;
    }
    b.x = Math.min(770, Math.max(190, b.x + b.vx * dt));
    b.y = Math.min(BECAK_Y.max, Math.max(BECAK_Y.min, b.y + b.vy * dt));
    b.tilt = (b.vx / BECAK.maxSpeed) * 0.16;
    if (b.invincible > 0) b.invincible -= dt;
    if (b.kopi > 0) b.kopi -= dt;
    if (state.shake > 0) state.shake -= dt;
    state.scroll += scroll * dt;

    // --- Honk: traffic ahead slows and nudges aside ---
    if (input.honk && !demo && state.honkCharges > 0) {
      state.honkCharges -= 1;
      state.stats.honks += 1;
      events |= EVENT_HONK;
      for (const v of state.vehicles) {
        if (v.y < b.y && Math.abs(v.x - b.x) < HONK.range) {
          v.honked = HONK.slowSeconds;
          v.x += (v.x < b.x ? -1 : 1) * 26;
        }
      }
    }
    if (state.honkCharges < HONK.charges) {
      state.honkRecharge += dt;
      if (state.honkRecharge >= HONK.rechargeSeconds) {
        state.honkCharges += 1;
        state.honkRecharge = 0;
      }
    }

    // --- Spawning ---
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnVehicle();
      state.spawnTimer = spawnInterval() * random.range(0.8, 1.2);
    }
    state.passengerTimer -= dt;
    if (state.passengerTimer <= 0) {
      spawnPassenger();
      state.passengerTimer = PASSENGER.spawnInterval * random.range(0.8, 1.3);
    }
    state.powerupTimer -= dt;
    if (state.powerupTimer <= 0) {
      spawnPowerup();
      state.powerupTimer = POWERUP.spawnInterval * random.range(0.9, 1.4);
    }

    // --- Vehicles move, weave, get honked, pass the becak ---
    for (const v of state.vehicles) {
      const rate = v.honked > 0 ? HONK.slowFactor : 1;
      if (v.honked > 0) v.honked -= dt;
      const down = scroll + v.speed * (v.sameDir ? -0.55 : 1) * rate;
      v.prevY = v.y;
      v.y += down * dt;
      if (v.weave) v.x += Math.sin(state.time * 3 + v.phase) * 42 * dt;
      // Near-miss: crossed the becak's line close by without touching it.
      if (!v.nearMissed && v.prevY <= b.y && v.y > b.y && !demo) {
        const gap = Math.abs(v.x - b.x) - (v.width + b.width) / 2;
        if (gap >= 0 && gap < 40) {
          v.nearMissed = true;
          state.score += SCORE.nearMiss;
          state.stats.nearMisses += 1;
          popup(b.x, b.y - 70, `NEAR MISS! +${SCORE.nearMiss}`, '#f1c40f');
          events |= EVENT_NEAR_MISS;
        }
      }
    }
    state.vehicles = state.vehicles.filter((v) => v.y < FIELD.height + 160);

    // --- Passengers on the sidewalk scroll down; pickup when close ---
    for (const p of state.passengers) {
      p.y += scroll * dt;
      p.bob += dt * 4;
    }
    state.passengers = state.passengers.filter((p) => p.y < FIELD.height + 60);
    if (!demo && !state.carrying) {
      for (const p of state.passengers) {
        if (p.state !== 'waiting') continue;
        const d = Math.hypot(p.x - b.x, p.y - b.y);
        if (d < PASSENGER.pickupRadius) {
          p.state = 'onboard';
          state.carrying = p;
          state.score += SCORE.pickup;
          state.stats.pickups += 1;
          popup(b.x, b.y - 70, `PICKUP +${SCORE.pickup}`, '#2ecc71');
          events |= EVENT_PICKUP;
          state.halteRetry = 0.4;
          break;
        }
      }
    }

    // --- Halte: spawn after pickup, scroll down slowly, deliver on arrival ---
    if (state.carrying && !state.halte) {
      state.halteRetry -= dt;
      if (state.halteRetry <= 0) spawnHalte();
    }
    if (state.halte) {
      const h = state.halte;
      h.y += scroll * HALTE.scrollFactor * dt;
      if (!demo && state.carrying) {
        const d = Math.hypot(h.x - b.x, h.y - b.y);
        if (d < HALTE.deliverRadius) {
          const mult = deliverMultiplier();
          const gained = Math.round(SCORE.deliver * mult);
          state.score += gained;
          state.stats.deliveries += 1;
          state.deliveries += 1;
          popup(b.x, b.y - 70, `DELIVERED +${gained}`, '#2ecc71');
          events |= EVENT_DELIVER;
          state.passengers = state.passengers.filter((p) => p !== state.carrying);
          state.carrying = null;
          state.halte = null;
          if (state.deliveries >= DELIVERIES_PER_WAVE) {
            state.score += SCORE.waveClear;
            state.wave += 1;
            state.deliveries = 0;
            popup(FIELD.width / 2, FIELD.height / 2 - 40, `WAVE ${state.wave}! +${SCORE.waveClear}`, '#f1c40f');
            events |= EVENT_WAVE;
          }
        }
      }
      if (h.y > FIELD.height + 60) {
        state.halte = null;
        state.halteRetry = 1.5;
      }
    }

    // --- Power-ups ---
    for (const p of state.powerups) {
      p.y += scroll * dt;
      p.bob += dt * 3;
      if (!demo) {
        const d = Math.hypot(p.x - b.x, p.y - b.y);
        if (d < 52) {
          p.active = false;
          if (p.kind === 'kopi') {
            b.kopi = POWERUP.kopiSeconds;
            popup(b.x, b.y - 70, 'KOPI! SPEED UP', '#e67e22');
          } else if (p.kind === 'payung') {
            b.shield = true;
            popup(b.x, b.y - 70, 'PAYUNG! SHIELD', '#3498db');
          } else {
            state.score += SCORE.coin;
            popup(b.x, b.y - 70, `COIN +${SCORE.coin}`, '#f1c40f');
            events |= EVENT_COIN;
          }
          events |= EVENT_POWER;
        }
      }
    }
    state.powerups = state.powerups.filter((p) => p.active && p.y < FIELD.height + 60);

    // --- Collisions (demo mode never crashes) ---
    if (!demo) {
      for (const v of state.vehicles) {
        if (!overlaps(b, v, BECAK.hitShrink, 0.88)) continue;
        if (b.shield) {
          b.shield = false;
          popup(b.x, b.y - 70, 'SHIELD!', '#3498db');
          events |= EVENT_SHIELD;
          v.y = FIELD.height + 200; // the hit vehicle is gone
          continue;
        }
        if (b.invincible > 0) continue;
        state.lives -= 1;
        state.shake = 0.45;
        b.invincible = INVINCIBLE_SECONDS;
        v.y = FIELD.height + 200;
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          events |= EVENT_OVER;
        }
        break;
      }
    }

    // --- Popups float up and fade ---
    for (const p of state.popups) {
      p.ttl -= dt;
      p.y -= 26 * dt;
    }
    state.popups = state.popups.filter((p) => p.ttl > 0);

    return events;
  }

  return { state, reset, setWave, step };
}
