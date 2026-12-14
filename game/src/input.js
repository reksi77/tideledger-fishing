// Keyboard and mouse, translated into three verbs the game understands:
// press (charge / hook / reel), release (cast / stop reeling), and commands.

export function attachInput(canvas, handlers) {
  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 720,
    };
  };

  canvas.addEventListener('pointermove', (event) => handlers.onAim(toGameCoords(event)));
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onPress(toGameCoords(event));
  });
  window.addEventListener('pointerup', () => handlers.onRelease());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space') { event.preventDefault(); handlers.onPress(null); }
    else handlers.onCommand(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') handlers.onRelease();
  });
}
