---
name: gagasin-lms-architecture
description: Arsitektur Full Platform Web App / LMS React untuk Gagasin.Aja dengan alur langganan QRIS, upload bukti bayar, validasi Admin ACC (Payment Gate), dan dashboard multi-peran (Student, Mentor, Admin).
---

# Arsitektur Gagasin.Aja Full LMS (React SPA)

## Model Bisnis (Non-POS / Subscription + QRIS Manual Verification)
- **TIDAK ada sistem kasir / POS offline.**
- Pengguna membeli/mengajukan paket layanan secara mandiri (bisa memilih 1 sampai 3 paket sekaligus dalam satu pesanan multi-paket).
- Pembayaran dilakukan melalui **QRIS resmi Gagasin.Aja** (nominal terhitung otomatis sesuai kalkulator & kode promo).
- Pengguna mengunggah **foto bukti pembayaran** (JPG/PNG/WEBP) pada form pengajuan.
- Status awal pesanan adalah **`PENDING`** — seluruh fitur LMS berbayar tetap **TERKUNCI (Payment Gate)**.
- **Admin** meninjau foto bukti pembayaran (dengan fitur zoom lightbox), memilih **Mentor Pendamping**, lalu menekan tombol **ACC & Aktifkan LMS** (`VERIFIED` / `ACTIVE`).
- Saat Admin meng-ACC:
  1. Akses LMS peserta otomatis terbuka sesuai paket yang dibeli.
  2. Jika mencakup `REGULER_BATCH` atau `ONE_ON_ONE`, sistem otomatis membuat **Program Mentoring** + daftar **Timeline Milestone** awal.
  3. Jika mencakup `ONE_ON_ONE` atau `PROOFREADING`, sistem otomatis membuat **Room Chat Privat (`MENTOR_DIRECT`)** antara peserta dan mentor yang ditugaskan.

## 4 Peran & Hak Akses
1. **Guest:** Landing page interaktif, kalkulator multi-paket (tersimpan sebagai `pendingCheckout` saat klik lanjut daftar/login), radar info lomba, FAQ, pendaftaran & login.
2. **Student (Pelajar / Mahasiswa):** Checkout multi-paket + QRIS + upload/ubah/batal bukti bayar, bentuk tim (`EssayTeam`) untuk One on One Tim, bookmark lomba, dan setelah di-ACC Admin: akses materi premium, Ruang Esai & kuota revisi (`1x` Proofreading/Batch, `2x` One on One), jadwal mentoring & timeline milestone, serta Room Chat Mentor & Forum Kelas.
3. **Mentor:** Melihat antrean draf esai peserta, memberi skor (0–100), feedback, dan link koreksi; menjadwalkan sesi mentoring (hingga 3 sesi @1 jam) dan timeline milestone; mengelola modul & template belajar; membalas Room Chat.
4. **Admin:** Memeriksa & meng-ACC/menolak bukti pembayaran QRIS sambil menugaskan mentor, mengelola kompetisi (CRUD), sumber belajar (CRUD), pengguna, dan room chat.

## Persistensi Data & Demo Mode
- Seluruh state domain (`users`, `orders`, `competitions`, `resources`, `submissions`, `mentorshipPrograms`, `chatRooms`, `chatMessages`) dikelola melalui `LMSContext` dan disimpan persisten di `localStorage` (`gagasin_lms_state_v1`).
- Sediakan akun demo bawaan (password `gagasin123`) untuk Admin, Mentor, dan Student serta fitur **Quick Demo Login** agar pengujian alur `Student -> QRIS -> Upload Bukti -> Admin ACC -> LMS Terbuka` berjalan mulus dalam hitungan detik.
