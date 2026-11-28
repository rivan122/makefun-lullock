# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock on make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rivan122/makefun-lullock/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rivan122/makefun-lullock/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A make.fun entry for [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

## The game

One slow rotating puzzle for winding down. Seven moons sit on a ring
against a dusk sky. Turn each moon — arrow keys or drag — until its
crescent mark points up and it settles into its glow. Every settled moon
deepens the dusk a notch and softens the pad of tones underneath. When
the last moon settles, the night is at its dimmest and a breathing
circle opens: breathe in for four seconds, out for six, four breaths,
then a quiet goodnight.

There is no score, no timer, no fail state and no fast action. The
whole point is a calm wind down.

## How to play

- **← →** turn the chosen moon; **↑ ↓** (or Tab) choose another moon.
- **Click** a moon to choose it; **drag** sideways to turn it.
- **R** begins a fresh night after the goodnight close.
- Sound is a soft WebAudio pad, made in code — no audio files. It
  starts on your first key press or click and fades as the night dims.

## Run it

Serve `game/` from any static server and open `index.html` in desktop
Chrome. No install, no network, no build step:

```sh
cd game && python3 -m http.server 8000
```

Screenshots are staged with `?shot=1` (bright opening), `?shot=2`
(mid-session, dimmed) and `?shot=3` (the breathing cue).

## Layout

- `game/index.html` — the page and its canvas.
- `game/src/config.js` — every number the game tunes by.
- `game/src/puzzle.js` — the seven moons, turning and settling.
- `game/src/input.js` — keyboard and mouse.
- `game/src/dimming.js` — the night deepening, smoothly.
- `game/src/audio.js` — the soft WebAudio pad and chime.
- `game/src/breathing.js` — the closing breathing cue.
- `game/src/render.js` — everything drawn, in code.
- `game/src/shots.js` — the `?shot=` staging hook.
- `game/src/main.js` — wiring and the frame loop.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` and
  writes `dossier.json` with `buildDossier`.

## License

MIT — see [LICENSE](LICENSE).
