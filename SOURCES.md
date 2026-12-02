# Becak Blitz — Sources

An original arcade game for make.fun's **"Make the best arcade game"** bounty
($100, 50 paid places). Built 2 Dec 2026 by Moni's build session (Muse subagent)
for the 7thmunyuk account. **Not submitted yet** — parked until Boss approves.

## The game

Drive a becak (pedicab) down a busy Jakarta street. Pick up passengers waiting
on the sidewalk, deliver them to the next halte (bus stop), dodge cars,
motorbikes and buses. Honk (Space / click) to slow the traffic ahead of you.
Three lives, waves that get denser and faster, power-ups (Kopi = speed,
Payung = shield, Koin = +50).

- **Controls:** Arrows / WASD steer · Space / click honk (3 charges, recharge
  1 per 8 s) · P pause · R instant restart · Enter / click start · M mute.
- **Scoring:** pickup +10 · deliver +100 × wave multiplier (×1, +0.5/wave,
  cap ×3) · near-miss +25 · coin +50 · wave clear (3 deliveries) +150.
- **Lives:** 3 (becak icons top-left). Crash = −1 life + 2 s invincibility +
  screen shake. 0 lives = game over (final score + best + wave + stats).
- **HUD:** score top-centre · lives + honk bells top-left · wave + delivery
  dots top-right · popups (+25, PICKUP +10, …) in the field.
- **Look:** dark asphalt, yellow lane dashes, green sidewalks with colourful
  shops (WARUNG / BAKSO / SOTO / KOPI / ES TEH / NASI / MIE / JAMU), yellow
  becak with a red canopy — all drawn in code on one canvas, no image assets.
  Sound is synthesised WebAudio (engine hum, honk, chime, fanfare, crash,
  whoosh, jingle) — no audio files.

## Files (one job each)

| File | Job |
|---|---|
| `game/index.html` | Page: canvas + status line, loads `src/main.js` |
| `game/src/config.js` | Every tuning number (speeds, scores, waves, keys) |
| `game/src/random.js` | Seeded RNG (mulberry32) — same seed, same game |
| `game/src/world.js` | State, spawning, stepping, collisions, scoring |
| `game/src/input.js` | Keyboard + mouse, turns presses into actions |
| `game/src/render.js` | Canvas drawing: road, shops, vehicles, HUD, 4 screens |
| `game/src/audio.js` | WebAudio synth: engine, honk, chimes, crash, jingle |
| `game/src/shots.js` | `?shot=start\|play\|wave\|end` — real play, autopilot-steered |
| `game/src/main.js` | Boot, fixed 1/60 s loop, screens, best score |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `serve.ts` | Local server (`node serve.ts` → http://localhost:8080) |
| `vendor/makefun-game.ts` | make.fun library, byte-identical to the kit (never edited) |
| `shots.json` | The 4 screenshot scenes (`?shot=…&seed=1`) |
| `DESIGN.md` | The design (concept, controls, scoring, waves, look) |

## Screenshots (real renders, 1280×800 JPEG, seed 1)

**Order (v2, after evaluation): the gameplay shot is the COVER (first by name) —
the judge's contact sheet shows the cover large, so the cover must show the
complete game (score/lives/wave), not the title.**

| File | Shows |
|---|---|
| `screenshots/1-play.jpg` | Gameplay (COVER): SCORE 330, WAVE 1, 3 lives, halte + passenger aboard |
| `screenshots/2-wave.jpg` | Wave 4: SCORE 915, "PICKUP +10", passenger waiting, 2 lives left (retaken v2 — clean HUD, no shake shift, halte clear of the lives pill) |
| `screenshots/3-start.jpg` | Title screen: BECAK BLITZ, controls, "TEKAN ENTER / KLIK UNTUK MAIN" |
| `screenshots/4-end.jpg` | Game over: "SKOR AKHIR 330", BEST 330, WAVE 1 · 2 antar · 4 near-miss |

## Balance (measured in Node sims, seed 1)

- Good autopilot (0.7 s horizon): ~46 s per run, score ~915, 3 hits.
- Careless autopilot (0.22 s horizon, 20 % blunders): dies in ~14 s.
- Collisions verified live: a blind-steered browser run lost a life in ~4 s.

## How to run

```sh
node serve.ts          # http://localhost:8080 — play in a desktop browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in
```

## Bounty

- https://make.fun/bounty/best-arcade-game-20261201-2000
- Closes 3 Dec 2026 03:00 WIB; submit by 3 Dec 2026 02:00 WIB (T-1 rule).
- Repo: https://github.com/7thmunyuk/becak-blitz (public, MIT).
