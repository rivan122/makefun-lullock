// Lullock — puzzle state: one slow rotating puzzle of seven moons.
// A moon settles when the player turns it to face its glow (straight up).
// There is no score, no timer and no fail state: a moon simply waits.

import {
  MOONS,
  RING_X,
  RING_Y,
  RING_RADIUS,
  SNAP_TOLERANCE,
  SETTLE_GLOW_SECONDS,
  TURN_EASE,
  TURN_SPEED,
} from './config.js';

/** One moon on the ring: its place, its turning, and whether it has settled. */
function makeMoon(def, index) {
  const angle = (index / MOONS.length) * Math.PI * 2 - Math.PI / 2;
  return {
    name: def.name,
    phase: def.phase,
    dots: def.dots,
    // Where the moon sits on the ring.
    x: RING_X + Math.cos(angle) * RING_RADIUS,
    y: RING_Y + Math.sin(angle) * RING_RADIUS,
    // How far the moon itself has been turned, and where it must point.
    turned: (index * 1.7 + 0.9) % (Math.PI * 2),
    target: def.target,
    settled: false,
    glow: 0,
  };
}

/** A fresh night: every moon unturned, none settled, the first moon chosen. */
export function createPuzzle() {
  return {
    moons: MOONS.map(makeMoon),
    selected: 0,
    turnVelocity: 0,
    turning: 0,
    settleFlash: 0,
    phase: 'puzzle', // 'puzzle' | 'breathing' | 'done'
  };
}

/** How many moons have settled into their glow. */
export function settledCount(puzzle) {
  let n = 0;
  for (const moon of puzzle.moons) if (moon.settled) n++;
  return n;
}

/** True once every moon has settled and the breathing cue may begin. */
export function allSettled(puzzle) {
  return settledCount(puzzle) === puzzle.moons.length;
}

/** The moon the player is turning now. */
export function selectedMoon(puzzle) {
  return puzzle.moons[puzzle.selected];
}

/** Choose the next moon around the ring (direction +1 or -1). */
export function chooseNeighbour(puzzle, direction) {
  const n = puzzle.moons.length;
  puzzle.selected = (puzzle.selected + direction + n) % n;
  puzzle.turnVelocity = 0;
}

/** Choose the moon nearest a point on the canvas, when one is close enough. */
export function chooseAt(puzzle, x, y) {
  let best = -1;
  let bestDistance = 78;
  puzzle.moons.forEach((moon, i) => {
    const d = Math.hypot(moon.x - x, moon.y - y);
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  });
  if (best >= 0) {
    puzzle.selected = best;
    puzzle.turnVelocity = 0;
  }
  return best;
}

/** The shortest signed turn from one angle to another. */
export function angleGap(from, to) {
  let gap = (to - from) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return gap;
}

/**
 * Turn the chosen moon for one frame. `direction` is -1, 0 or +1.
 * Speed eases in gently and never hurries; a moon near its glow is
 * drawn softly onto it, then settles with a glow of its own.
 */
export function turnSelected(puzzle, dt, direction) {
  const moon = selectedMoon(puzzle);
  if (moon.settled || puzzle.phase !== 'puzzle') return;
  const want = direction * TURN_SPEED;
  puzzle.turnVelocity += (want - puzzle.turnVelocity) * Math.min(1, TURN_EASE * dt);
  moon.turned += puzzle.turnVelocity * dt;
  const gap = angleGap(moon.turned, moon.target);
  if (Math.abs(gap) < SNAP_TOLERANCE && Math.abs(puzzle.turnVelocity) < TURN_SPEED * 0.6) {
    moon.turned = moon.target;
    moon.settled = true;
    moon.glow = SETTLE_GLOW_SECONDS;
    puzzle.turnVelocity = 0;
    puzzle.settleFlash = 1;
  }
}

/** Let glows and flashes fade out over time; call every frame. */
export function updatePuzzle(puzzle, dt) {
  for (const moon of puzzle.moons) {
    if (moon.glow > 0) moon.glow = Math.max(0, moon.glow - dt);
  }
  if (puzzle.settleFlash > 0) puzzle.settleFlash = Math.max(0, puzzle.settleFlash - dt * 0.8);
}

/** Settle a moon at once, without play (used to stage screenshots). */
export function settleMoonNow(puzzle, index) {
  const moon = puzzle.moons[index];
  moon.turned = moon.target;
  moon.settled = true;
  moon.glow = 0;
}
