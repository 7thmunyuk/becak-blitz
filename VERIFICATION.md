# Becak Blitz — Verification (2 Dec 2026, ~11:55 WIB)

Entry built by Moni's build session (Muse subagent). **NOT submitted** — parked
until Boss approves. This file records what was actually checked, with the
numbers, so the submit decision is made on evidence, not on claims.

## 1. The game runs (browser, real play)

- Served with `node serve.ts` → http://localhost:8080 (index 200, main.js 200).
- **4 screenshots taken in headless Chromium** (Playwright's cached
  chromium-1255 — the system `/opt/meta-chromium/chrome` refuses to start:
  "Hatch WebGL domain policy is required for browser startup"). Viewed by eye:
  - `1-start.jpg` — title screen, readable, becak + shops visible.
  - `2-play.jpg` — SCORE 330 top-centre, WAVE 1 top-right + 2 green delivery
    dots, 3 lives + 3 bells top-left, HALTE sign + green arrow, becak carrying
    a passenger, cars/bus/bike on the road.
  - `3-wave.jpg` — SCORE 915, WAVE 4, "PICKUP +10" popup, passenger waiting
    with "!" bubble, 2 lives (one hit honestly shown).
  - `4-end.jpg` — "GAME OVER", "SKOR AKHIR 330", "BEST 330",
    "WAVE 1 · 2 antar · 4 near-miss", "TEKAN R / KLIK UNTUK COBA LAGI".
- **Interactive CDP playtest** (keyboard events into the live page):
  Enter starts the game · steering moves the becak · Space honks (bells
  consumed 3→1) · P pauses ("JEDA", score frozen) · R restarts (score 0,
  3 lives, 3 bells) · **no console errors, no failed requests**.
  A blind-steered run lost a life in ~4 s — collisions fire in the real
  browser, not just in the sim.
- **Audio:** WebAudio synth, no audio files. The code runs without errors
  (no exceptions in the CDP session). Sound itself could not be heard in
  headless Chrome — not aurally verified.

## 2. Balance (Node sim harness, seed 1)

- **Critical bug found + fixed:** the becak object had no `width`/`height`,
  so `overlaps()` computed `NaN` and collisions never fired. Fixed by adding
  `width: BECAK.width, height: BECAK.height` to the becak object.
- After tuning (spawn 0.55 s, wall 0.45, cap 12+wave×2, car 190, bike 260,
  becak 340, near-miss window 40 px): good pilot ~46 s / score 915 / 3 hits;
  careless pilot dies in ~14 s. Accepted as playable and fair.

## 3. Polish fixes made after the first screenshots

- HUD backing pills (dark, 78 % alpha) behind lives/bells, score and wave —
  the scrolling shop signs no longer show through the HUD.
- Wave shot: the autopilot now steps until the post-hit flash wears off, so
  the capture shows the yellow becak clearly (the lost life stays visible
  in the HUD — the hit is not hidden).

## 4. Dossier + gate (checked locally — there is NO local grade for this

   program/v1 competition; the server grades after submission)

- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0.
  `out/dossier.json` 583,524 bytes (cap 1.5 MiB). Game block: 9 source files,
  51,716 bytes, 0 vendored, no assets. Sources in load order, index.html first.
- **Deterministic:** two runs produce byte-identical `dossier.json`,
  `game/` and `screenshots/`.
- Gate rules checked against `out/`:
  - game_files: 13 files total (game/ + screenshots/), 448 KB — under
    993 files / 48 MiB; index.html 896 bytes (cap 1 MiB); no symlinks.
  - references: **no network references** in `game/` (no http/https, fetch,
    CDN, external import — grepped, none found). Fully offline.
  - screenshots: 4 JPEGs, 91–108 KB each (cap 256 KiB), 1280×800
    (long side 1280, short side 800 ≥ 480), first by name = cover.
  - dossier_matches: dossier.json is what `buildDossier` just wrote.
  - js_parses: all 8 game modules import cleanly in Node.
  - vendor/makefun-game.ts byte-identical to the kit (sha256 verified
    earlier in the build).
- `main.ts` and the dossier-refusals block are the kit starter's, with only
  the header comment + log line changed to Becak Blitz.

## 5. Repo

- https://github.com/7thmunyuk/becak-blitz (public, MIT, main branch,
  created 2026-12-02T03:44:23Z — after the competition opened).
- Authenticated GitHub user verified as `7thmunyuk` with push access.
- Local folder was never a git repo; pushed via the GitHub API (single
  commit with all files). Commit `7e3bdde18eef3aefbabd6252b5b6f14248c3e48e`
  (2 Dec 2026 10:56 WIB), parent = initial commit, 21 files verified on
  GitHub (sizes match local). vendor/makefun-game.ts byte-identical to the
  kit (sha256 `dc671875…f4376129`, 56,282 bytes).

## 6. What is still open (needs Boss / parent, NOT this session)

- **Submit is PARKED.** The submit needs Boss's approval (Sye's rule) and
  the T-1 time is 3 Dec 2026 02:00 WIB — Boss may be asleep. Decision
  needed: does the autonomous rule cover the submit, or park the entry?
- **Transcript gate:** this build ran as a Muse subagent, so the session's
  usage rows must be attached by the top-level agent when it bundles
  (`bundle --muse-usage`), per RULES.txt. The subagent cannot bundle/submit.
- **No local grade exists** for this competition — the real grade happens on
  the server after submission. Nothing here guarantees a rank, only that
  the entry passes the file gate as far as it can be checked locally.

## 7. v2 — Evaluasi + perbaikan (2 Des 2026, ~11:20 WIB; sesi evaluator terpisah)

Boss memerintahkan evaluasi (11:02 WIB): kalau kurang menjanjikan, perbaiki.
Hasil evaluasi lengkap: `EVALUASI-v2.md` (skor: orisinalitas 88, HUD 82, visual
78, fun/balance 84, kelengkapan 92 — rata-rata ~85, "menjanjikan dengan catatan").

**Yang diperbaiki (3 hal):**
1. **Cover = gameplay.** Urutan screenshot diubah — `1-play.jpg` (gameplay, dulu
   2-play) jadi cover, `2-wave.jpg` (retake bersih), `3-start.jpg` (dulu 1-start),
   `4-end.jpg` (tetap). Alasan: contact sheet juri menampilkan cover BESAR; cover
   title tidak menunjukkan HUD sama sekali. `shots.json` diperbarui.
2. **Shot wave bersih.** `game/src/shots.js` — staging wave kini menunggu
   `state.shake <= 0` DAN halte di luar zona HUD atas (`halte.y > 170`) sebelum
   capture (bounded 900 langkah). Shot lama berantakan: HUD tertekan ke tepi atas
   (pill skor terukur y≈8 bukan y≈15 — sisa screen shake) + papan HALTE + cincin
   hijau menumpuk pill nyawa. Shot baru terukur: pill skor di y=15 (benar), halte
   di bawah HUD, tidak tumpang tindih. Diverifikasi visual.
3. **Favicon.** `game/index.html` — favicon data-URI (kotak kuning + huruf B merah).
   Playtest sebelumnya mencatat 2 console error favicon 404 (bukan dari game).

**Verifikasi ulang v2:**
- Playtest CDP (keyboard sungguhan, setelah perbaikan): game over skor 50, 6
  klakson, **nol console error, nol request gagal**.
- 4 screenshot dilihat langsung (cover = gameplay, wave bersih, title, game over).
- `main.ts` 2 run → `out/` dan `out2/` byte-identik (**deterministik**).
  `out/dossier.json` 545.014 byte (dulu 583.524 — wave shot baru lebih kecil).
- Gate lokal lolos: 13 file (game/ + screenshots/), 52.590 + 367.150 byte;
  index.html 1.211 byte; **nol referensi jaringan** (satu-satunya match grep adalah
  namespace `http://www.w3.org/2000/svg` DI DALAM data-URI favicon — bukan load
  jaringan); 4 JPEG 1280×800 (68–108 KB); vendor byte-identik dengan kit
  (sha256 `dc671875…f4376129`).
- Push ke repo yang sama (commit baru) — lihat riwayat commit di GitHub.
- **TIDAK submit** — tetap parkir sampai Boss setuju.
