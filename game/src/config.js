// Lullock — configuration: one place for every number the game tunes by.
// Nothing here moves fast: every pace below is deliberately slow.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The ring the moons sit on.
export const RING_X = 640;
export const RING_Y = 420;
export const RING_RADIUS = 230;
export const PIECE_RADIUS = 46;

// Turning: a gentle pace, with a soft ease in and out of motion.
export const TURN_SPEED = 0.85; // radians per second at full key hold
export const TURN_EASE = 6.0; // how quickly turning speed settles
export const SNAP_TOLERANCE = 0.14; // radians: close enough to settle
export const SETTLE_GLOW_SECONDS = 1.6;

// The seven moons of one night. Each carries a name, the share of its
// face lit, a target angle it must be turned to, and a small constellation
// of dots drawn on its face so every moon is distinct at a glance.
export const MOONS = [
  { name: 'New Ember', phase: 0.08, target: -Math.PI / 2, dots: [[-12, -8], [4, -14], [12, 6]] },
  { name: 'First Sliver', phase: 0.22, target: -Math.PI / 2, dots: [[-10, 10], [2, -4], [14, -10]] },
  { name: 'Half Lantern', phase: 0.5, target: -Math.PI / 2, dots: [[-14, 0], [0, -12], [10, 12]] },
  { name: 'Growing Glow', phase: 0.68, target: -Math.PI / 2, dots: [[-6, -14], [12, -2], [-12, 12]] },
  { name: 'Nearly Full', phase: 0.86, target: -Math.PI / 2, dots: [[-12, -6], [6, 10], [14, 8]] },
  { name: 'Full Hush', phase: 1.0, target: -Math.PI / 2, dots: [[-8, 8], [8, -10], [0, 14]] },
  { name: 'Waning Sigh', phase: 0.78, target: -Math.PI / 2, dots: [[-14, 8], [-2, -12], [12, 4]] },
];

// Dusk: how dark the night gets as moons settle. Dusk 0 is the bright
// opening, dusk 1 the dimmest end before the breathing cue.
export const DUSK_PER_MOON = 1 / MOONS.length;
export const DUSK_LERP_RATE = 0.25; // per second: the darkening never jumps

// The sky, from the bright opening to the dim end. Each stop is
// [top colour, horizon colour, star brightness, ground haze].
export const SKY_BRIGHT = {
  top: [112, 130, 178],
  horizon: [214, 196, 214],
  stars: 0.12,
  haze: [226, 214, 228],
};
export const SKY_DIM = {
  top: [16, 20, 44],
  horizon: [52, 54, 88],
  stars: 0.95,
  haze: [38, 40, 66],
};

// Breathing cue: slow breaths in and out, a few of them, then goodnight.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 4;

// Sound: a soft pad that fades as the night dims.
export const PAD_START_LEVEL = 0.16;
export const PAD_END_LEVEL = 0.045;
export const CHIME_LEVEL = 0.12;

// The words on screen. Short, quiet, and never a score, a timer or a fail.
export const WORDS = {
  title: 'Lullock',
  subtitle: 'a bedtime puzzle — turn each moon into its glow',
  hint: '← → turn the chosen moon · click a moon to choose it · ↑ ↓ choose another · no hurry',
  settled: 'settled — the night deepens',
  breathingIn: 'breathe in',
  breathingOut: 'breathe out',
  goodnight: 'goodnight.',
  again: 'press R to begin again, whenever you like',
};
