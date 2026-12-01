export function createInput(canvas, dimensions) {
  const held = new Set(), pressed = new Set();
  const mouse = { x: dimensions.width / 2, y: dimensions.height / 2, clicked: false, active: false };
  addEventListener('keydown', event => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code)) event.preventDefault();
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
  });
  addEventListener('keyup', event => held.delete(event.code));
  addEventListener('blur', () => { held.clear(); pressed.clear(); });
  canvas.addEventListener('mousemove', event => {
    const box = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - box.left) / box.width * dimensions.width;
    mouse.y = (event.clientY - box.top) / box.height * dimensions.height;
    mouse.active = true;
  });
  canvas.addEventListener('mousedown', event => {
    if (event.button === 0) mouse.clicked = true;
    canvas.focus();
  });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  return {
    mouse,
    down: (...keys) => keys.some(k => held.has(k)),
    take: key => { const value = pressed.has(key); pressed.delete(key); return value; },
    clear: () => { pressed.clear(); mouse.clicked = false; },
  };
}
