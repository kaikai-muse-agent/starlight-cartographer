// Keyboard and mouse input. Keys are read as a held set every frame; discrete
// actions (open log, open upgrades, confirm, pause, mute) are taken once per press
// through takeActions so a held key never double-fires a panel.
export const ACTION_THRUST = 1;
export const ACTION_BRAKE = 2;
export const ACTION_TURN_LEFT = 4;
export const ACTION_TURN_RIGHT = 8;
export const ACTION_SCAN = 16;
export const ACTION_SPECTRO = 32;
export const ACTION_SAMPLE = 64;
export const ACTION_LOG = 128;
export const ACTION_UPGRADES = 256;
export const ACTION_ATLAS = 512;
export const ACTION_CONFIRM = 1024;
export const ACTION_PAUSE = 2048;
export const ACTION_MUTE = 4096;
export const ACTION_RESCUE = 8192;
export const ACTION_PROBE = 16384;
export const ACTION_GRAVIMETER = 32768;
export const ACTION_REFINE = 65536;

const KEY_ACTIONS = {
  ArrowUp: ACTION_THRUST,
  KeyW: ACTION_THRUST,
  Space: ACTION_BRAKE,
  ArrowLeft: ACTION_TURN_LEFT,
  KeyA: ACTION_TURN_LEFT,
  ArrowRight: ACTION_TURN_RIGHT,
  KeyD: ACTION_TURN_RIGHT,
  Digit1: ACTION_SCAN,
  Digit2: ACTION_SPECTRO,
  Digit3: ACTION_SAMPLE,
  Digit4: ACTION_PROBE,
  Digit5: ACTION_GRAVIMETER,
  KeyF: ACTION_REFINE,
  KeyL: ACTION_LOG,
  KeyU: ACTION_UPGRADES,
  KeyT: ACTION_ATLAS,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
  KeyR: ACTION_RESCUE,
};

/** Keys that must not scroll the page while the game has focus. */
const HANDLED_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let mouse = { x: 0, y: 0, clicked: false, button: 0 };

  function onKeyDown(event) {
    if (HANDLED_KEYS.has(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  }
  function onKeyUp(event) {
    held.delete(event.code);
  }
  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 1280;
    mouse.y = ((event.clientY - rect.top) / rect.height) * 720;
  }
  function onMouseDown(event) {
    onMouseMove(event);
    mouse.clicked = true;
    mouse.button = event.button;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    /** The held movement/action bits for this frame. */
    heldActions() {
      let bits = 0;
      for (const code of held) bits |= KEY_ACTIONS[code] ?? 0;
      return bits;
    },
    /** Discrete actions pressed since the last call, consumed once. */
    takeActions() {
      let bits = 0;
      for (const code of pressed) bits |= KEY_ACTIONS[code] ?? 0;
      pressed.clear();
      return bits;
    },
    /** The mouse position in logical 1280x720 coordinates, and whether it clicked. */
    takeMouse() {
      const out = { ...mouse };
      mouse.clicked = false;
      return out;
    },
    mousePos() {
      return { x: mouse.x, y: mouse.y };
    },
  };
}
