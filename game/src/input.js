// Lullock — input: keyboard and mouse, both slow by design.
// Arrow keys turn the chosen moon; a drag turns it too; a click chooses.
// Nothing here is timed, counted or punished.

import { chooseAt, chooseNeighbour, turnSelected } from './puzzle.js';

/**
 * Wire the canvas up. `hooks` is what the game does with input:
 * onGesture (first pointer or key, to wake the audio),
 * onSettled (a moon just settled, for its chime) and
 * onRestart (the player pressed R at the goodnight close).
 * Returns the per-frame key state the main loop reads.
 */
export function createInput(canvas, puzzle, hooks) {
  const keys = { left: false, right: false };
  let dragging = false;
  let lastX = 0;

  const wake = () => hooks.onGesture();

  window.addEventListener('keydown', (event) => {
    if (event.repeat && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) return;
    wake();
    if (event.key === 'ArrowLeft') {
      keys.left = true;
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      keys.right = true;
      event.preventDefault();
    } else if (event.key === 'ArrowUp' || event.key === 'Tab') {
      chooseNeighbour(puzzle, -1);
      event.preventDefault();
    } else if (event.key === 'ArrowDown') {
      chooseNeighbour(puzzle, 1);
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') keys.left = false;
    if (event.key === 'ArrowRight') keys.right = false;
  });

  const pointOf = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  canvas.addEventListener('pointerdown', (event) => {
    wake();
    const at = pointOf(event);
    if (chooseAt(puzzle, at.x, at.y) >= 0) {
      dragging = true;
      lastX = at.x;
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const at = pointOf(event);
    const dx = at.x - lastX;
    lastX = at.x;
    // A drag turns the moon directly, at the same gentle pace as the keys.
    const before = puzzle.moons.filter((m) => m.settled).length;
    turnSelected(puzzle, Math.abs(dx) / 240, dx >= 0 ? 1 : -1);
    if (puzzle.moons.filter((m) => m.settled).length > before) hooks.onSettled();
  });

  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });

  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });

  return keys;
}

/** Turn the chosen moon from the held keys; call every frame. */
export function updateInput(puzzle, keys, dt, hooks) {
  const direction = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (direction === 0) {
    turnSelected(puzzle, dt, 0);
    return;
  }
  const before = puzzle.moons.filter((m) => m.settled).length;
  turnSelected(puzzle, dt, direction);
  if (puzzle.moons.filter((m) => m.settled).length > before) hooks.onSettled();
}
