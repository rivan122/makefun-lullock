// Lullock — breathing: the closing cue. Slow breaths in and out,
// a few of them, then a quiet goodnight. Nothing to win or lose.

import { BREATH_COUNT, BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

/** A fresh breathing cue, not yet started. */
export function createBreathing() {
  return {
    running: false,
    elapsed: 0,
    breath: 0,
    done: false,
  };
}

/** Begin the cue: the first breath in starts now. */
export function startBreathing(breathing) {
  breathing.running = true;
  breathing.elapsed = 0;
  breathing.breath = 0;
  breathing.done = false;
}

/** One breath lasts in-seconds plus out-seconds. */
export function breathLength() {
  return BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
}

/**
 * Advance the cue by dt seconds. Returns what the circle should show:
 * whether this is a breath in or out, how far through it (0..1), which
 * breath of the night it is, and whether the cue has finished.
 */
export function updateBreathing(breathing, dt) {
  if (!breathing.running || breathing.done) {
    return { phase: 'in', progress: 0, breath: breathing.breath, done: breathing.done };
  }
  breathing.elapsed += dt;
  const total = BREATH_COUNT * breathLength();
  if (breathing.elapsed >= total) {
    breathing.done = true;
    breathing.breath = BREATH_COUNT;
    return { phase: 'out', progress: 1, breath: BREATH_COUNT, done: true };
  }
  const into = breathing.elapsed % breathLength();
  const breath = Math.floor(breathing.elapsed / breathLength());
  breathing.breath = breath;
  if (into < BREATH_IN_SECONDS) {
    return { phase: 'in', progress: into / BREATH_IN_SECONDS, breath, done: false };
  }
  return { phase: 'out', progress: (into - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS, breath, done: false };
}

/** Put the cue at a moment in its run (used to stage screenshots). */
export function setBreathingAt(breathing, elapsed) {
  breathing.running = true;
  breathing.elapsed = elapsed;
  breathing.breath = Math.min(BREATH_COUNT - 1, Math.floor(elapsed / breathLength()));
  breathing.done = false;
}
