// Lullock — audio: soft sine-pad tones made with WebAudio only,
// no audio files, nothing loud. The pad fades as the night dims;
// a settled moon earns one quiet chime.

import { CHIME_LEVEL } from './config.js';

/** A pad that starts silent and is only ever created after a gesture. */
export function createAudio() {
  return {
    context: null,
    padGain: null,
    started: false,
    level: 0,
  };
}

/** Build the pad on the first gesture (browsers require one). Safe to call often. */
export function ensureAudio(audio) {
  if (audio.started) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    // Three slow sines: a root, its fifth and its octave, through one gain.
    const tones = [110.0, 164.81, 220.0];
    for (const freq of tones) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
    }
    audio.context = ctx;
    audio.padGain = gain;
    audio.started = true;
  } catch (err) {
    // Silence is a fine fallback for a bedtime game.
    audio.started = false;
  }
}

/** Ease the pad toward a level; call every frame once audio has started. */
export function setPadLevel(audio, level, dt) {
  if (!audio.started || !audio.padGain) return;
  audio.level += (level - audio.level) * Math.min(1, dt * 1.2);
  try {
    audio.padGain.gain.setTargetAtTime(audio.level, audio.context.currentTime, 0.4);
  } catch (err) {
    // The pad simply stays where it is.
  }
}

/** One quiet chime, two soft notes fading out over a few seconds. */
export function playChime(audio) {
  if (!audio.started) return;
  try {
    const now = audio.context.currentTime;
    for (const [freq, when] of [[523.25, 0], [783.99, 0.18]]) {
      const osc = audio.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = audio.context.createGain();
      gain.gain.setValueAtTime(0, now + when);
      gain.gain.linearRampToValueAtTime(CHIME_LEVEL, now + when + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + when + 2.4);
      osc.connect(gain);
      gain.connect(audio.context.destination);
      osc.start(now + when);
      osc.stop(now + when + 2.6);
    }
  } catch (err) {
    // A missed chime is no loss.
  }
}

/** Fade the pad fully out at the goodnight close. */
export function quietAudio(audio) {
  if (!audio.started || !audio.padGain) return;
  try {
    audio.padGain.gain.setTargetAtTime(0, audio.context.currentTime, 1.2);
  } catch (err) {
    // Nothing to do.
  }
}
