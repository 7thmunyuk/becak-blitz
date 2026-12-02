# EVALUASI v2 — Becak Blitz (2 Des 2026, ~11:20 WIB)

Evaluator: sesi evaluasi Mandor (subagent). Bounty "Make the best arcade game" ($100,
50 tempat berbayar, tutup 3 Des 03:00 WIB, T-1 3 Des 02:00 WIB).
Dasar evaluasi: RULES.txt (kriteria juri + cara judge membaca entri) + memainkan game
sendiri (Playwright/CDP, keyboard sungguhan) + membaca 4 screenshot + membaca kode.

## Cara juri menilai (dari RULES.txt — ini yang menentukan)

- Juri AI (z-ai/glm-5.3-flash) membandingkan 2 entri sekaligus dari **contact sheet
  screenshot** (cover BESAR di atas 768×480, 3 lainnya kecil di bawah) + outline source
  (nama file/fungsi, bukan kode penuh). Sheet menelan sebagian besar 1.536 token —
  **juri melihat game HAMPIR SELURUHNYA lewat screenshot**.
- Kriteria, paling penting dulu: (1) game arcade LENGKAP terlihat di screenshot
  (skor atas, nyawa di pojok, nomor wave, game over + skor akhir); (2) fun + depth
  (satu aturan 10 detik, eskalasi terbaca, skor membayar risiko); (3) feel + polish
  (restart instan, kontrol seketika, alasan jelas tiap kematian); (4) look +
  orisinalitas (sprite tebal terbaca, kontras tinggi, bukan tiruan); (5) struktur
  (source terbagi per file, satu job tiap file, nama jelas).
- Pelajaran November: Ember Clash rank 1251/1369+ → $0 (0W/3L). Pemenang Turkey:
  4–5 stage (kita 3) — kedalaman menang. Lapangan besar; "lengkap saja" TIDAK cukup.
  Target: masuk top-50 (50 tempat berbayar).

## Skor (0–100)

| Aspek | Skor | Alasan |
|---|---|---|
| Orisinalitas | 88 | Tema becak Jakarta asli (halte, warung, kopi/payung/koin) — bukan tiruan game kabinet. Loop inti (dodge + antar) memang pola arcade yang dikenal, tapi tema + mekanik (jemput→antar→klakson) membuatnya beda. |
| Kejelasan HUD | 82 | SEMUA elemen wajib ada + tebal: skor atas-tengah, nyawa + bel kiri-atas, wave + dot kanan-atas, game over + skor akhir. Kurang: cover adalah title (tanpa HUD) sehingga kesan pertama juri tidak menunjukkan game lengkap; shot wave berantakan di pojok kiri-atas (lihat bawah). |
| Daya tarik visual | 78 | Kontras tinggi (aspal gelap, becak kuning, toko warna-warni), gaya flat koheren. Kurang: seni datar (persegi polos, tanpa tekstur), becak kecil di layar, area aspal gelap luas. Bersih tapi tidak kaya. |
| Fun / balance | 84 | Aturan 10 detik jelas ("pick up — deliver — jangan nabrak!"); wave makin padat + cepat; near-miss +25 membayar risiko; klakson 3 charge + power-up + multiplier wave. Sim: pilot bagus ~46 dtk / skor ~915, ceroboh mati ~14 dtk — wajar. Main sendiri (keyboard): responsif, klakson jalan, game over + restart jalan, nol error JS (kecuali favicon 404, lihat bawah). |
| Kelengkapan | 92 | Title, play, jeda, game over, HUD, skor, wave, power-up, suara, restart instan — semua ada. Kurang: favicon 404 (sepele), shot wave berantakan. |
| **Rata-rata** | **~85** | **Menjanjikan, dengan 2 kelemahan presentasi yang bisa diperbaiki.** |

## Kelemahan yang ditemukan (jujur)

1. **Cover = title screen (PALING BERPENGARUH).** `1-start.jpg` adalah cover (pertama
   menurut nama) → juri melihatnya BESAR (768×480), sementara 3 shot gameplay kecil
   di bawah. Title tidak menunjukkan HUD sama sekali. Kriteria 1 (paling penting)
   dinilai dari screenshot — kesan pertama juri seharusnya game lengkap, bukan title.
   **Perbaikan:** jadikan shot gameplay sebagai cover (1-play.jpg).
2. **Shot wave berantakan di pojok kiri-atas.** Di `3-wave.jpg`, HUD tertekan ke tepi
   atas (terukur: pill skor di y≈8 bukan y≈15 — sisa screen shake saat capture) dan
   papan HALTE + cincin hijau menumpuk di atas pill nyawa. Terlihat berantakan.
   **Perbaikan:** staging wave menunggu shake==0 DAN halte tidak di zona HUD atas
   (halte.y > 170), lalu retake shot-nya.
3. **Favicon 404 (sepele).** Tidak ada favicon → 2 console error di playtestku
   (build sebelumnya mengklaim "nol error" — itu karena CDP tidak mencatat favicon).
   Tidak memengaruhi juri/gate, tapi gampang diperbaiki.
   **Perbaikan:** favicon data-URI di index.html.
4. **Bukan kelemahan (sengaja TIDAK diubah):** teks Indonesia ("SKOR AKHIR", "TEKAN
   ENTER") — juri multilingual, artinya jelas, dan ini bagian dari orisinalitas.
   Becak kecil — mengubah ukuran = mengubah hitbox + balance; becak sudah jadi
   benda paling terang di layar. Balance — sim + playtest bilang wajar.

## Keputusan

**MENJANJIKAN, tapi perbaiki dulu.** Game-nya kuat (konsep + lengkap + orisinal);
kelemahan #1 dan #2 adalah presentasi, bukan game, dan keduanya langsung memengaruhi
cara juri membaca entri. Risikonya rendah (rename + retake shot + favicon), waktunya
cukup (~15 jam ke T-1). Jadi: PERBAIKI, uji ulang, push.

## Perbaikan yang dilakukan (v2)

1. **Cover = gameplay.** Urutan screenshot diubah: `1-play.jpg` (dulu 2-play),
   `2-wave.jpg` (dulu 3-wave, retake bersih), `3-start.jpg` (dulu 1-start),
   `4-end.jpg` (tetap). `shots.json` diperbarui mengikuti nama baru.
2. **Shot wave bersih.** `game/src/shots.js` — staging wave kini menunggu
   `state.shake === 0` DAN (tidak ada halte ATAU `halte.y > 170`) sebelum capture
   (bounded, max 900 langkah; autopilot tetap 0.7 s horizon). Shot di-retake dari
   `?shot=wave&seed=1`, diverifikasi visual: HUD tidak tertekan, halte tidak
   menumpuk pill nyawa.
3. **Favicon.** `game/index.html` — `<link rel="icon" href="data:image/svg+xml,...">`
   (kotak kuning + huruf B merah). Console error favicon hilang.
4. **Dokumen diperbarui:** SOURCES.md, VERIFICATION.md, DESIGN.md (nama screenshot baru).

## Verifikasi ulang (setelah perbaikan) — SELESAI, semua centang

- [x] Playtest CDP (keyboard sungguhan): mulai, setir, klakson, jeda, restart — nol
      console error, nol request gagal. (Game over skor 50, 6 klakson.)
- [x] 4 screenshot dilihat langsung (cover = gameplay: skor/nyawa/wave terbaca besar;
      wave bersih — pill skor terukur y=15, halte di bawah HUD; title; game over).
- [x] `main.ts` jalan, exit 0; dossier deterministik (2 run byte-identik — `out/` ==
      `out2/`); gate lokal lolos (file, referensi, screenshot, dossier_matches,
      js_parses). Dossier 545.014 byte.
- [x] Push ke https://github.com/7thmunyuk/becak-blitz (commit baru, pesan jelas).
- [x] TIDAK submit — tetap parkir sampai Boss setuju.

## Catatan untuk submit (tetap berlaku)

- Submit PARKIR sampai Boss setuju. T-1 = 3 Des 02:00 WIB.
- Transcript gate: sesi ini + sesi build + sesi induk — usage rows dilampirkan
  top-level agent saat bundling (`bundle --muse-usage`).
