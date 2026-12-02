# DESIGN — BECAK BLITZ (Make the best arcade game, $100)

**Bounty:** https://make.fun/bounty/best-arcade-game-20261201-2000 — $100, 50 paid places, no house bar.
**Closes:** 3 Des 03:00 WIB; submit by 3 Des 02:00 WIB (T-1). **Build started:** 2 Des ~10:55 WIB.
**Todoist claim:** `6j6W386rxwV2WrQj` (MakeFun / Dikerjakan, Moni). **Kit:** `~/workspace/makefun-x/kit-arcade/` (downloaded once, 2 Des).
**Repo (to create at scaffold):** `7thmunyuk/becak-blitz` (public, MIT) — authenticated GitHub user is 7thmunyuk.

## Concept (original — not a copy of any cabinet game)
**BECAK BLITZ — Antar penumpang di jalanan Jakarta.** Top-down vertical scroller.
You drive a becak (pedicab) down a busy Jakarta street. Passengers wait on the sidewalk:
drive up to one to pick them up, then deliver them to the next halte (stop) for points.
Dodge cars, motorbikes and buses. Honk (bell) to make traffic ahead slow down.
Near-misses pay bonus points — risk pays.

**One rule in 10 seconds:** pick up → deliver → don't crash. **Depth:** waves get denser
and faster, honk charges are limited, near-miss + delivery combos multiply the score.

## Controls
- **Arrow keys / WASD** — steer the becak (smooth acceleration, free 2D movement on the road).
- **Space or mouse click** — honk the bell (traffic ahead slows briefly; 3 charges, recharge over time).
- **P** pause · **R** instant restart · **Enter / click** start · **M** mute.
- Mouse click also works on the title / game-over buttons (start / restart).

## Rules & scoring
| Action | Points |
|---|---|
| Pick up a passenger | +10 |
| Deliver to halte | +100 × wave multiplier (×1 wave 1, +0.5 per wave, cap ×3) |
| Near-miss (pass within 14 px of a vehicle, no crash) | +25 + "NEAR MISS!" popup |
| Coin pickup | +50 |
| Wave clear (deliver 3 passengers) | +150 bonus, next wave |

- **Lives:** 3 (becak icons, top-left). Crash = −1 life, 2 s invincibility (flashing), screen shake.
  0 lives = game over (final score + best score + wave reached).
- **Waves:** wave = "shift". Deliver 3 passengers → wave clear → next wave: traffic denser
  (+12% spawn rate, +8% speed per wave), more passengers waiting. Wave number top-right.
- **Power-ups** (spawn on the road, rare): Kopi (coffee) = +speed 5 s · Payung (umbrella) =
  shield, one free hit · Koin = +50.
- **Honk:** 3 charges shown as bell icons; recharge 1 per 8 s (max 3). Honk slows every
  vehicle in a cone ahead for 1.2 s and nudges them sideways slightly.

## HUD (must be readable in screenshots — judge criterion 1)
- **Score top-centre**, big white bold with dark outline.
- **Lives top-left** (3 becak icons) + honk charges (bell icons) beneath.
- **Wave top-right** ("WAVE 2") + deliveries this wave (3 dots).
- **Combo / popup text** centre (NEAR MISS! +25, DELIVERED +200).
- **Game over screen:** "GAME OVER", final score big, best score, wave reached, "Press R / click to retry".

## Look (judge criterion 4 — bold, readable, signature)
- Dark asphalt road (#23262e) with bright yellow lane dashes, green sidewalks,
  colourful shops (WARUNG, BAKSO, SOTO signs) scrolling on both sides.
- Yellow becak with red canopy (the brightest thing on screen), red/blue/orange cars,
  green passengers, white halte flag. High contrast; the eye follows the becak.
- All art drawn on canvas by code (no image assets). All sound synthesised with
  WebAudio (engine hum, two-tone honk, pickup chime, delivery fanfare, crash thud,
  near-miss whoosh, game-over jingle). No network, no external files.

## Feel (judge criterion 3)
- Same-frame steering (fixed 1/60 s steps, no input lag). Instant restart (R).
- Every death has a clear reason: the car you hit flashes red + "CRASH!" + shake.
- Near-miss whoosh + popup makes risk feel rewarding.

## Structure (judge criterion 5 — one job per file)
```
game/index.html        — canvas + status line + module script
game/src/config.js     — constants: field, becak, tuning, colours, keys
game/src/random.js     — seeded RNG (deterministic screenshots)
game/src/world.js      — state, spawning, step, collisions, events, scoring
game/src/input.js      — keyboard + mouse, actions, steering vector, honk
game/src/render.js     — canvas drawing: road, becak, traffic, HUD, screens
game/src/audio.js      — WebAudio synth: engine, honk, chime, fanfare, crash
game/src/shots.js      — screenshot staging (?shot=start|play|wave|end) + autopilot
game/src/main.js       — boot + fixed-step loop + screens + best score
shots.json             — 4 screenshots: 1-start, 2-play, 3-wave, 4-end
serve.ts               — kit starter (unchanged) — serve game/ on :8080
main.ts                — entrypoint: copy game/ + screenshots/ to /output, write dossier.json
vendor/makefun-game.ts — kit copy, byte-identical (sha256 dc671875…6129)
LICENSE                — MIT (kit starter)
```

## Screenshots (4, 1280×800 JPEG, each ≤256 KiB — gate caps)
| # | File | Scene (?shot) | Must show |
|---|---|---|---|
| 1 | 1-play.jpg | play (~26 s autopilot) | COVER — Score top, lives corner, wave 1, passenger onboard |
| 2 | 2-wave.jpg | wave (staged wave 3, dense traffic) | Score top, lives, WAVE 4, busy traffic, honk |
| 3 | 3-start.jpg | start (title over attract mode) | Title BECAK BLITZ, becak, road, best score |
| 4 | 4-end.jpg | end (autopilot short horizon → crash) | GAME OVER + final score + best + wave reached |

**Order (v2):** gameplay is the cover (first by name) — the judge's contact sheet
shows the cover large, so the cover must show the complete game, not the title.

## Risks
- Autopilot for screenshots must actually deliver a passenger (play shot) and actually
  crash out (end shot) — test both; tune horizons if needed.
- Transcript gate: this build session started after the bounty opened (1 Des 20:00) ✓.
  Code must be written by the agent in this session (no copying other entries) ✓.
  main.ts needs ≥1 authored line; files revised in ≥2 messages (natural during build).
- Submit is PARKED until Boss approves. T-1 = 3 Des 02:00 WIB (Boss may be asleep —
  decision needed at handover).
