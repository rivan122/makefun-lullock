// Lullock — entry point: bring the night together and keep it moving.
// Each animation frame turns the chosen moon a little, deepens the dusk
// a little, breathes a little, and draws it all again. Nothing hurries.

import { createAudio as makeAudio, ensureAudio as wakeAudio, playChime, quietAudio, setPadLevel } from './audio.js';
import { createBreathing, startBreathing, updateBreathing } from './breathing.js';
import { aimDimmer, createDimmer, padLevelAt, updateDimmer } from './dimming.js';
import { createInput, updateInput } from './input.js';
import { allSettled, createPuzzle, updatePuzzle } from './puzzle.js';
import { render } from './render.js';
import { settledNow, shotFromAddress, stageShot } from './shots.js';

const scene = document.getElementById('scene');
const pen = scene.getContext('2d');

const night = createPuzzle();
const dusk = createDimmer();
const breathCue = createBreathing();
const sound = makeAudio();

let breathNow = { phase: 'in', progress: 0, breath: 0, done: false };
let settledBefore = 0;
let previousTick = performance.now();

/** Wipe the slate and open a fresh night from the beginning. */
function beginAgain() {
  const fresh = createPuzzle();
  night.moons = fresh.moons;
  night.selected = fresh.selected;
  night.turnVelocity = 0;
  night.settleFlash = 0;
  night.phase = 'puzzle';
  breathCue.running = false;
  breathCue.elapsed = 0;
  breathCue.breath = 0;
  breathCue.done = false;
  breathNow = { phase: 'in', progress: 0, breath: 0, done: false };
  dusk.current = 0;
  dusk.target = 0;
  settledBefore = 0;
}

const heldKeys = createInput(scene, night, {
  onGesture: () => wakeAudio(sound),
  onSettled: () => playChime(sound),
  onRestart: () => {
    if (night.phase === 'done') beginAgain();
  },
});

// A ?shot= address stages one still of the session for a screenshot.
const stagedShot = shotFromAddress();
if (stagedShot !== null) stageShot(stagedShot, night, dusk, breathCue);

/** A single frame of the night: play, dim, breathe, draw. */
function tick(now) {
  const step = Math.min(0.05, Math.max(0, (now - previousTick) / 1000));
  previousTick = now;
  const clock = now / 1000;

  if (night.phase === 'puzzle') {
    updateInput(night, heldKeys, step, { onSettled: () => playChime(sound) });
    updatePuzzle(night, step);
    const settled = settledNow(night);
    if (settled !== settledBefore) {
      settledBefore = settled;
      aimDimmer(dusk, settled);
    }
    if (allSettled(night)) {
      night.phase = 'breathing';
      startBreathing(breathCue);
    }
  } else if (night.phase === 'breathing') {
    breathNow = updateBreathing(breathCue, step);
    if (breathNow.done) {
      night.phase = 'done';
      quietAudio(sound);
    }
  }

  updateDimmer(dusk, step);
  setPadLevel(sound, padLevelAt(dusk.current), step);
  render(pen, { puzzle: night, dimmer: dusk, breathing: breathCue, breath: breathNow, time: clock });
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
