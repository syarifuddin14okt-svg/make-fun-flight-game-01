// input.js: keyboard and mouse, kept in one small object the game reads
// each frame. Arrow keys / WASD steer, W/S work the throttle, Space
// boosts, C swaps the camera, M mutes, Enter starts and restarts.

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { down: false, x: 0, y: 0, active: false };
  let pressed = new Set();

  function keyName(e) {
    return e.key.length === 1 ? e.key.toLowerCase() : e.key;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    const k = keyName(e);
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => {
    keys.clear();
    mouse.down = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    mouse.down = true;
    mouse.active = true;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    mouse.down = false;
  });
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (mouse.down) mouse.active = true;
  });

  return {
    get pitchUp() { return keys.has('ArrowUp') || keys.has('w'); },
    get pitchDown() { return keys.has('ArrowDown') || keys.has('s'); },
    get rollLeft() { return keys.has('ArrowLeft') || keys.has('a'); },
    get rollRight() { return keys.has('ArrowRight') || keys.has('d'); },
    get throttleUp() { return keys.has('w') || keys.has('Shift'); },
    get throttleDown() { return keys.has('s') || keys.has('Control'); },
    get boost() { return keys.has(' '); },
    get mouse() { return mouse; },
    wasPressed(name) { return pressed.has(name); },
    endFrame() { pressed.clear(); },
  };
}
