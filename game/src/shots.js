// Lullock — shots: stage the session for screenshots.
// ?shot=1  the bright opening, puzzle near its start (the cover)
// ?shot=2  mid-session, four moons settled, the night visibly dimmed
// ?shot=3  the breathing cue, mid-breath, at the dimmest dusk
// With no ?shot the game opens as a player would find it.

import { setBreathingAt, startBreathing } from './breathing.js';
import { setDimmerNow } from './dimming.js';
import { allSettled, settleMoonNow, settledCount } from './puzzle.js';

/** Read the shot number from the page's address, or null. */
export function shotFromAddress() {
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot'));
  return shot >= 1 && shot <= 3 ? shot : null;
}

/** Arrange the puzzle, dimmer and breathing cue for one staged shot. */
export function stageShot(shot, puzzle, dimmer, breathing) {
  if (shot === 1) {
    // The bright opening: nothing settled, the ring full and waiting.
    setDimmerNow(dimmer, 0);
    return;
  }
  if (shot === 2) {
    // Mid-session: four moons in their glow, the night half dimmed.
    for (let i = 0; i < 4; i++) settleMoonNow(puzzle, i);
    setDimmerNow(dimmer, 0.55);
    return;
  }
  if (shot === 3) {
    // The close: every moon settled, the dimmest dusk, a breath in.
    puzzle.moons.forEach((moon, i) => settleMoonNow(puzzle, i));
    setDimmerNow(dimmer, 1);
    puzzle.phase = 'breathing';
    startBreathing(breathing);
    // Two seconds into the first breath in: the circle half grown.
    setBreathingAt(breathing, 2);
    return;
  }
}

/** True when the session has reached the breathing cue on its own. */
export function sessionComplete(puzzle) {
  return allSettled(puzzle);
}

/** How far the night has dimmed for the settled count, for the main loop. */
export function settledNow(puzzle) {
  return settledCount(puzzle);
}
