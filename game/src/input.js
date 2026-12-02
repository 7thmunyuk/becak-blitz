// Becak Blitz — keyboard + mouse. Steering is a vector every frame; honk, confirm,
// pause and restart are edge-triggered actions the main loop drains once per frame.
import { KEYS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;
export const ACTION_HONK = 8;

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let honkQueued = false;
  let clickQueued = false;
  let mouseX = 0;
  let mouseY = 0;

  function isHeld(list) {
    return list.some((code) => held.has(code));
  }

  function onKeyDown(event) {
    if (KEYS.up.includes(event.code) || KEYS.down.includes(event.code) || KEYS.left.includes(event.code)
      || KEYS.right.includes(event.code) || KEYS.honk.includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(event.code);
    if (KEYS.confirm.includes(event.code)) actions |= ACTION_CONFIRM;
    if (KEYS.pause.includes(event.code)) actions |= ACTION_PAUSE;
    if (KEYS.restart.includes(event.code)) actions |= ACTION_RESTART;
    if (KEYS.honk.includes(event.code)) {
      actions |= ACTION_HONK;
      honkQueued = true;
    }
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onMouseDown(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
    // A click honks while playing and confirms (starts / restarts) on the other screens.
    actions |= ACTION_HONK | ACTION_CONFIRM;
    honkQueued = true;
    clickQueued = true;
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mousemove', onMouseMove);

  return {
    /** Steering vector, each component in [-1, 1]. */
    direction() {
      let dx = 0;
      let dy = 0;
      if (isHeld(KEYS.left)) dx -= 1;
      if (isHeld(KEYS.right)) dx += 1;
      if (isHeld(KEYS.up)) dy -= 1;
      if (isHeld(KEYS.down)) dy += 1;
      if (dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
      }
      return { dx, dy };
    },
    /** True once when the honk key / click fired since the last read. */
    takeHonk() {
      const h = honkQueued;
      honkQueued = false;
      return h;
    },
    /** True once when the canvas was clicked since the last read. */
    takeClick() {
      const c = clickQueued;
      clickQueued = false;
      return c;
    },
    mouse() {
      return { x: mouseX, y: mouseY };
    },
    /** Drain the action bitmask (confirm / pause / restart / honk). */
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
  };
}
