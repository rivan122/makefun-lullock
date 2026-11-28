// Lullock — render: everything the player sees, drawn in code.
// A soft dusk sky, stars that wake as the night dims, seven moons on a
// ring, and the breathing circle at the close. No borrowed images.

import { CANVAS_HEIGHT, CANVAS_WIDTH, PIECE_RADIUS, RING_RADIUS, RING_X, RING_Y, WORDS } from './config.js';
import { rgba, skyAt } from './dimming.js';

/** Fixed stars, seeded once so the sky never twinkles or jumps. */
function makeStars() {
  let seed = 20261128;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 130; i++) {
    stars.push({
      x: next() * CANVAS_WIDTH,
      y: next() * CANVAS_HEIGHT * 0.72,
      r: 0.6 + next() * 1.5,
      twinkle: next() * Math.PI * 2,
    });
  }
  return stars;
}

const STARS = makeStars();

/** Draw the dusk sky, its stars and the soft hills at the bottom. */
function drawSky(ctx, dusk, time) {
  const sky = skyAt(dusk);
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, rgba(sky.top, 1));
  grad.addColorStop(0.62, rgba(sky.horizon, 1));
  grad.addColorStop(1, rgba(sky.haze, 1));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  for (const star of STARS) {
    const shimmer = 0.75 + 0.25 * Math.sin(time * 0.4 + star.twinkle);
    ctx.globalAlpha = sky.stars * shimmer;
    ctx.fillStyle = '#f4eedd';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Two low hills to rest the eye at the bottom of the frame.
  ctx.fillStyle = rgba(sky.haze, 0.85);
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_HEIGHT);
  ctx.quadraticCurveTo(320, 668, 640, 716);
  ctx.quadraticCurveTo(960, 762, CANVAS_WIDTH, 700);
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

/** Draw one moon: a soft disc, its dark side shading the lit phase. */
function drawMoon(ctx, moon, selected, time, dusk) {
  const { x, y } = moon;
  const glow = moon.glow > 0 ? moon.glow : 0;

  if (moon.settled || glow > 0) {
    const strength = moon.settled ? 0.5 + glow * 0.35 : glow * 0.4;
    const halo = ctx.createRadialGradient(x, y, PIECE_RADIUS * 0.4, x, y, PIECE_RADIUS * 2.1);
    halo.addColorStop(0, `rgba(244, 214, 140, ${strength})`);
    halo.addColorStop(1, 'rgba(244, 214, 140, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, PIECE_RADIUS * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  if (selected && !moon.settled) {
    const pulse = 0.35 + 0.12 * Math.sin(time * 1.1);
    ctx.strokeStyle = `rgba(240, 228, 200, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, PIECE_RADIUS + 12, 0, Math.PI * 2);
    ctx.stroke();
  }

  // The lit face, warm and soft; it brightens a little as night falls.
  const face = 0.82 + dusk * 0.18;
  ctx.fillStyle = `rgba(240, ${Math.round(198 * face)}, 110, ${0.95})`;
  ctx.beginPath();
  ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  // The dark side: a shadow disc slid across by the phase, clipped to the
  // moon itself, so a new moon shows a sliver and a full moon its whole
  // face. The shadow is the sky's haze deepened toward night, never black.
  const sky = skyAt(dusk);
  const shadow = sky.haze.map((v) => Math.round(v + (42 - v) * 0.5));
  // The shadow slides off to the right as the phase grows: a new moon
  // keeps only a sliver of light, a full moon keeps its whole face.
  const offset = moon.phase * PIECE_RADIUS * 2.0;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = rgba(shadow, 0.85);
  ctx.beginPath();
  ctx.arc(x + offset, y, PIECE_RADIUS * 0.98, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The moon's own turn: a small warm crescent mark that must point upward.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(moon.turned);
  ctx.strokeStyle = 'rgba(120, 84, 40, 0.8)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -PIECE_RADIUS * 0.42, PIECE_RADIUS * 0.2, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();

  // Its constellation dots, drawn where they sit on the face.
  ctx.fillStyle = 'rgba(120, 84, 40, 0.75)';
  for (const [dx, dy] of moon.dots) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // A settled moon wears a small star above it.
  if (moon.settled) {
    ctx.fillStyle = 'rgba(250, 232, 170, 0.95)';
    drawStar(ctx, x, y - PIECE_RADIUS - 16, 7, time);
  }
}

/** A tiny four-point star, for settled moons and breath dots. */
function drawStar(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.5) * 0.12);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(1.5, -1.5, r, 0);
  ctx.quadraticCurveTo(1.5, 1.5, 0, r);
  ctx.quadraticCurveTo(-1.5, 1.5, -r, 0);
  ctx.quadraticCurveTo(-1.5, -1.5, 0, -r);
  ctx.fill();
  ctx.restore();
}

/** The ring the moons sit on, faint and unhurried. */
function drawRing(ctx, dusk) {
  ctx.strokeStyle = `rgba(238, 226, 200, ${0.16 + dusk * 0.14})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(RING_X, RING_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
}

/** Quiet text, centred, in a soft serif-free hand. */
function drawCentred(ctx, text, x, y, size, colour, weight = 400) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/**
 * Text ink that stays readable as the night dims: a soft dark plum
 * against the bright opening, a pale cream against the dim end.
 */
function inkAt(dusk, alpha) {
  const r = Math.round(74 + (250 - 74) * dusk);
  const g = Math.round(60 + (240 - 60) * dusk);
  const b = Math.round(96 + (220 - 96) * dusk);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** The breathing circle: it grows as the player breathes in, shrinks out. */
function drawBreathing(ctx, breath, dusk, time) {
  const sky = skyAt(dusk);
  ctx.fillStyle = rgba(sky.top, 0.45);
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const radius = breath.phase === 'in'
    ? 70 + 130 * breath.progress
    : 200 - 130 * breath.progress;
  const glow = ctx.createRadialGradient(RING_X, RING_Y, radius * 0.3, RING_X, RING_Y, radius * 1.5);
  glow.addColorStop(0, 'rgba(244, 214, 140, 0.35)');
  glow.addColorStop(1, 'rgba(244, 214, 140, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(RING_X, RING_Y, radius * 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(244, 226, 190, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(RING_X, RING_Y, radius, 0, Math.PI * 2);
  ctx.stroke();

  const word = breath.phase === 'in' ? WORDS.breathingIn : WORDS.breathingOut;
  drawCentred(ctx, word, RING_X, RING_Y - 8, 34, 'rgba(244, 232, 205, 0.95)');
  drawCentred(ctx, `breath ${Math.min(breath.breath + 1, 4)} of 4`, RING_X, RING_Y + 34, 18, 'rgba(244, 232, 205, 0.6)');

  // Four small stars, one lit per breath already taken.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < breath.breath ? 'rgba(250, 232, 170, 0.95)' : 'rgba(250, 232, 170, 0.3)';
    drawStar(ctx, RING_X - 54 + i * 36, RING_Y + 92, 6, time);
  }
}

/** The goodnight close: the dimmest sky, one line, and a way back. */
function drawGoodnight(ctx, dusk) {
  const sky = skyAt(dusk);
  ctx.fillStyle = rgba(sky.top, 0.55);
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawCentred(ctx, WORDS.goodnight, RING_X, RING_Y - 20, 44, 'rgba(244, 232, 205, 0.95)');
  drawCentred(ctx, WORDS.again, RING_X, RING_Y + 40, 19, 'rgba(244, 232, 205, 0.65)');
}

/**
 * Draw one frame. `view` carries the puzzle, dimmer, breathing cue and
 * the clock; the scene is the same from any of them, so a screenshot
 * staged with ?shot= shows the session as it truly plays.
 */
export function render(ctx, view) {
  const { puzzle, dimmer, breathing, breath, time } = view;
  const dusk = dimmer.current;

  drawSky(ctx, dusk, time);

  if (puzzle.phase === 'breathing' || puzzle.phase === 'done') {
    // The moons rest in their glow behind the breathing cue.
    drawRing(ctx, dusk);
    puzzle.moons.forEach((moon) => drawMoon(ctx, moon, false, time, dusk));
    if (puzzle.phase === 'breathing') drawBreathing(ctx, breath, dusk, time);
    else drawGoodnight(ctx, dusk);
    return;
  }

  drawRing(ctx, dusk);
  puzzle.moons.forEach((moon, i) => drawMoon(ctx, moon, i === puzzle.selected, time, dusk));

  const settled = puzzle.moons.filter((m) => m.settled).length;
  drawCentred(ctx, WORDS.title, RING_X, 70, 52, inkAt(dusk, 0.92), 500);
  drawCentred(ctx, WORDS.subtitle, RING_X, 110, 20, inkAt(dusk, 0.68));
  const chosen = puzzle.moons[puzzle.selected];
  const line = chosen.settled ? WORDS.settled : `turning ${chosen.name} — ${settled} of ${puzzle.moons.length} settled`;
  drawCentred(ctx, line, RING_X, 718, 20, inkAt(dusk, 0.68));
  drawCentred(ctx, WORDS.hint, RING_X, 750, 16, inkAt(dusk, 0.5));
}
