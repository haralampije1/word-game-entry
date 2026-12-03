// Letter Alchemy - Input Handling
// Keyboard and pointer input. Held keys give movement direction; one-shot presses
// (confirm, rotate) are queued as bit flags and taken once by the loop.

export const ACTION_CONFIRM = 1;  // Start game / restart
export const ACTION_ROTATE = 2;   // Rotate element
export const ACTION_DROP = 4;     // Hard drop

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const ROTATE = new Set(['ArrowUp', 'KeyW', 'KeyR']);
const DROP = new Set(['ArrowDown', 'KeyS']);

export function createInput(target) {
  let left = false;
  let right = false;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (ROTATE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_ROTATE;
    } else if (DROP.has(event.code)) {
      if (!event.repeat) actions |= ACTION_DROP;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_CONFIRM;
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}