// Lullock — dimming: the night deepens a notch per settled moon,
// smoothly and never in a jump, from the bright opening to the dim end.

import { DUSK_LERP_RATE, DUSK_PER_MOON, PAD_END_LEVEL, PAD_START_LEVEL, SKY_BRIGHT, SKY_DIM } from './config.js';

/** A dimmer holds the night's current dusk (0 bright, 1 dimmest). */
export function createDimmer() {
  return { current: 0, target: 0 };
}

/** The dusk a given number of settled moons calls for. */
export function duskForSettled(settled) {
  return Math.min(1, settled * DUSK_PER_MOON);
}

/** Aim the dimmer at a settled count; the current dusk follows slowly. */
export function aimDimmer(dimmer, settled) {
  dimmer.target = duskForSettled(settled);
}

/** Ease the current dusk toward its target; call every frame. */
export function updateDimmer(dimmer, dt) {
  const gap = dimmer.target - dimmer.current;
  dimmer.current += gap * Math.min(1, DUSK_LERP_RATE * dt * 4);
  if (Math.abs(dimmer.target - dimmer.current) < 0.001) dimmer.current = dimmer.target;
}

/** Put the dimmer at a dusk at once (used to stage screenshots). */
export function setDimmerNow(dimmer, dusk) {
  dimmer.current = dusk;
  dimmer.target = dusk;
}

/** Blend one channel of the sky between its bright and dim values. */
function blendChannel(bright, dim, dusk) {
  return Math.round(bright + (dim - bright) * dusk);
}

/** The sky colours and star brightness at the current dusk. */
export function skyAt(dusk) {
  const mix = (b, d) => b.map((v, i) => blendChannel(v, d[i], dusk));
  return {
    top: mix(SKY_BRIGHT.top, SKY_DIM.top),
    horizon: mix(SKY_BRIGHT.horizon, SKY_DIM.horizon),
    haze: mix(SKY_BRIGHT.haze, SKY_DIM.haze),
    stars: SKY_BRIGHT.stars + (SKY_DIM.stars - SKY_BRIGHT.stars) * dusk,
  };
}

/** How loud the pad should be at the current dusk: it quiets as night falls. */
export function padLevelAt(dusk) {
  return PAD_START_LEVEL + (PAD_END_LEVEL - PAD_START_LEVEL) * dusk;
}

/** A soft colour string from a channel array, at an opacity. */
export function rgba(channels, alpha) {
  return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`;
}
