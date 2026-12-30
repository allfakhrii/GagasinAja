# Gagasin.Aja — LMS & Pendampingan Esai Juara

> **GAGAS. BAHAS. TUNTAS.** — *Dari Gagasan Menjadi Karya.*

**Gagasin.Aja** adalah platform web **Learning Management System (LMS)** dan pendampingan lomba esai ilmiah tingkat nasional–internasional untuk pelajar (SMA/SMK/MA) dan mahasiswa Indonesia (*Pejuang Esai*).

Aplikasi ini menggabungkan landing page interaktif dengan alur berlangganan multi-paket via **QRIS**, mekanisme **Payment Gate & Validasi Admin ACC**, serta workspace multi-peran (**Student**, **Mentor**, dan **Admin**) untuk manajemen draf esai, jadwal mentoring, modul belajar, radar lomba, hingga ruang diskusi.

---

## Fitur Utama

### 1. Landing Page Interaktif & Maskot GAGA
- **Dynamic Island Navigation**, komponen interaktif bergaya *React Bits* (`BlurText`, `ShinyText`, `SpotlightCard`, `TiltedCard`, `Magnet`, `CountUp`, `ClickSpark`, `AnimatedTabs`), dan maskot interaktif **GAGA** (3D & 2D).
- **Kalkulator Harga Multi-Paket** real-time (bisa memilih 1 hingga 3 paket sekaligus, menghitung biaya proofreading berdasarkan jumlah halaman, mode Individu/Tim, serta validasi kode promo).
- **Radar Info Lomba Esai**, showcase paket layanan, FAQ, serta tombol konsultasi cepat ke WhatsApp resmi.

### 2. Alur Langganan QRIS & Payment Gate (Admin ACC)
1. **Checkout Multi-Paket:** Peserta memilih paket layanan, mengisi detail tim (khusus One on One Tim), dan menerapkan kode promo jika ada.
2. **Pembayaran QRIS & Upload Bukti:** Sistem menampilkan nominal akhir + kartu QRIS resmi, lalu peserta mengunggah foto bukti pembayaran (`JPG`/`PNG`/`WEBP`).
3. **Status `PENDING` (Payment Gate):** Sebelum diverifikasi admin, fitur LMS berbayar tetap terkunci. Peserta dapat mengganti bukti transfer atau membatalkan pesanan yang masih pending.
4. **Verifikasi Admin ACC:** Admin meninjau foto bukti pembayaran, memilih **Mentor Pendamping**, lalu menyetujui (`VERIFIED` / `ACTIVE`) atau menolak pesanan (`REJECTED`).
5. **Aktivasi Otomatis:** Begitu di-ACC Admin:
   - Akses LMS peserta otomatis terbuka sesuai paket yang dibeli.
   - Paket `REGULER_BATCH` atau `ONE_ON_ONE` otomatis membuat **Program Mentoring** dan **Timeline Milestone** awal.
   - Paket `ONE_ON_ONE` atau `PROOFREADING` otomatis membuka **Room Chat Privat** antara peserta dan mentor.

### 3. Dashboard Multi-Peran
| Peran | Kemampuan Utama |
| :--- | :--- |
| **Guest** | Menjelajah landing page, kalkulator multi-paket (tersimpan otomatis saat lanjut daftar/login), radar lomba, FAQ, registrasi, dan login. |
| **Student** | Checkout multi-paket & upload bukti QRIS, bookmark lomba, akses modul & template belajar, unggah draf & pantau kuota revisi di Ruang Esai, jadwal mentoring & timeline milestone, serta chat dengan mentor/forum kelas. |
| **Mentor** | Meninjau antrean draf esai peserta (memberi skor 0–100, feedback, & link koreksi), mengatur sesi mentoring (hingga 3 sesi @1 jam) & milestone, mengelola materi belajar, serta membalas chat. |
| **Admin** | Memeriksa & meng-ACC/menolak bukti bayar QRIS sekaligus menugaskan mentor, mengelola data kompetisi (CRUD), sumber belajar (CRUD), pengguna, dan room chat. |

---

## Paket Layanan & Kode Promo

| No | Paket Layanan | Skema Harga | Benefit Utama |
| :---: | :--- | :--- | :--- |
| **01** | **Proofreading** (`PROOFREADING`) | • ≤ 7 hal: **Rp20.000**<br>• 8–12 hal: **Rp35.000**<br>• 13–15 hal: **Rp40.000**<br>• ≥ 16 hal: **Rp40.000 + Rp1.000/hal** | Pemeriksaan & penyempurnaan naskah + 1x revisi, room chat mentor. |
| **02** | **Kelas Reguler / Batch** (`REGULER_BATCH`) | **Rp20.000** / orang (Online) | Pemaparan materi, tugas praktik & submission, forum diskusi akses lifetime, Grup Pejuang. |
| **03** | **Kelas One on One** (`ONE_ON_ONE`) | • Individu: **Rp65.000**<br>• Tim: **Rp80.000** | Room chat eksklusif mentor, 3x pertemuan @1 jam, pendampingan hingga submission, timeline, 2x proofreading. |

**Kode Promo Tersedia:**
- `PEJUANG10` — Diskon **10%** dari total transaksi.
- `GAGASIN5K` — Potongan langsung **Rp5.000**.

---

## Tech Stack

- **Framework & Build Tool:** [React 19](https://react.dev/), [TypeScript 5.8](https://www.typescriptlang.org/), [Vite 6](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`), `clsx`, `tailwind-merge`
- **Routing:** [React Router DOM v7](https://reactrouter.com/)
- **Animasi & Visual:** [Framer Motion](https://motion.dev/), [Three.js](https://threejs.org/), [Lucide React](https://lucide.dev/), `canvas-confetti`
- **State & Persistensi:** React Context API (`LMSContext`) dengan persistensi `localStorage` (`gagasin_aja_lms_v1`)

---

## Struktur Proyek

```text
GagasinAja/
├── public/
│   └── assets/                # Aset gambar maskot Gaga & poster resmi
├── src/
│   ├── components/
│   │   ├── reactbits/         # Komponen animasi & interaksi UI (BlurText, SpotlightCard, dll.)
│   │   ├── BrandLogo.tsx
│   │   ├── DynamicIslandNav.tsx
│   │   ├── FloatingWhatsApp.tsx
│   │   ├── GagaMascot3D.tsx
│   │   ├── GagaPeek2D.tsx
│   │   ├── LMSLayout.tsx
│   │   ├── PaymentGate.tsx
│   │   └── QrisCard.tsx
│   ├── context/
│   │   └── LMSContext.tsx     # State global, auth, order, & persistensi localStorage
│   ├── data/
│   │   └── seedData.ts        # Data awal (akun demo, lomba, materi, order, chat)
│   ├── pages/
│   │   ├── LandingPage.tsx    # Halaman utama & kalkulator paket
│   │   ├── LoginPage.tsx      # Login & Quick Demo Login
│   │   ├── RegisterPage.tsx   # Pendaftaran peserta baru
│   │   ├── DashboardPage.tsx  # Ringkasan LMS sesuai peran
│   │   ├── OrdersPage.tsx     # Checkout QRIS, upload bukti, & panel ACC Admin
│   │   ├── CompetitionsPage.tsx # Radar & bookmark lomba esai
│   │   ├── ResourcesPage.tsx  # Modul & template belajar
│   │   ├── SubmissionsPage.tsx # Ruang Esai, kuota revisi, & penilaian mentor
│   │   ├── MentorshipPage.tsx # Jadwal sesi mentoring & timeline milestone
│   │   ├── ChatPage.tsx       # Room chat privat mentor & forum kelas
│   │   └── ProfilePage.tsx    # Profil pengguna & pengaturan akun
│   ├── types/
│   │   └── lms.ts             # Definisi tipe TypeScript domain LMS
│   ├── utils/
│   │   ├── cn.ts              # Helper className Tailwind
│   │   └── pricing.ts         # Kalkulator harga paket, promo, & link WhatsApp
│   ├── App.tsx                # Konfigurasi routing & auth guard
│   ├── index.css              # Konfigurasi Tailwind & tema warna/tipografi
│   └── main.tsx               # Entry point React
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- [Node.js](https://nodejs.org/) versi **18+** (disarankan LTS 20/22)
- `npm` (bawaan Node.js)

### Langkah Instalasi

1. **Clone repositori**
   ```bash
   git clone <url-repositori-github-kamu>
   cd GagasinAja
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka browser dan akses `http://localhost:5173`.

### Skrip yang Tersedia

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan Vite di port `5173`. |
| `npm run build` | Melakukan pengecekan tipe TypeScript (`tsc -b`) lalu build produksi ke folder `dist/`. |
| `npm run preview` | Menjalankan preview lokal dari hasil build produksi. |

---

## Akun Demo & Pengujian Alur LMS

Halaman `/login` menyediakan tombol **Quick Demo Login** untuk berpindah peran secara instan. Semua akun demo menggunakan password yang sama: **`gagasin123`**.

| Peran | Nama | Email | Kondisi Awal |
| :--- | :--- | :--- | :--- |
| **Admin** | Tim Admin Gagasin Aja | `admin@gagasin.aja` | Akses penuh, ada 1 order `PENDING` siap diverifikasi ACC. |
| **Mentor** | Kak Nadia Juara Esai | `mentor@gagasin.aja` | Mendampingi peserta aktif, antrean review esai & chat tersedia. |
| **Mentor** | Kak Bagas Riset | `bagas.mentor@gagasin.aja` | Mentor bidang Ekonomi, Pendidikan, Kebijakan Publik, & Riset Data. |
| **Student (Aktif)** | Wahyuni Salsabila | `student@gagasin.aja` | Paket **One on One + Batch** sudah `ACTIVE` (LMS terbuka penuh). |
| **Student (Pending)** | Raka Pratama | `pelajar@gagasin.aja` | Pesanan **One on One Tim** masih `PENDING` (Payment Gate aktif). |

> **Tips Uji Alur End-to-End:**
> 1. Login sebagai **Raka Pratama** (`pelajar@gagasin.aja`) untuk melihat tampilan **Payment Gate** saat pesanan masih menunggu verifikasi.
> 2. Login sebagai **Admin** (`admin@gagasin.aja`), buka menu **Pesanan & ACC (`/orders`)**, cek bukti QRIS milik Raka, pilih mentor, lalu klik **ACC & Aktifkan LMS**.
> 3. Login kembali sebagai **Raka Pratama** — fitur LMS, Program Mentoring, dan Room Chat Mentor otomatis terbuka.
>
> *Catatan:* Karena seluruh data disimpan secara lokal di browser pada `localStorage` dengan key `gagasin_aja_lms_v1`, kamu dapat mereset data demo kapan saja dengan menghapus key tersebut melalui DevTools browser.

---

## Daftar Route Aplikasi

| Path | Akses | Deskripsi |
| :--- | :--- | :--- |
| `/` | Publik | Landing page resmi, maskot Gaga, kalkulator harga, & FAQ. |
| `/login` | Publik | Masuk akun & Quick Demo Login. |
| `/register` | Publik | Registrasi akun Student baru. |
| `/dashboard` | Auth | Ringkasan aktivitas & statistik sesuai peran. |
| `/orders` | Auth | Checkout paket QRIS, riwayat transaksi, & panel verifikasi ACC Admin. |
| `/competitions` | Auth | Radar info lomba esai, filter, bookmark, & CRUD lomba (Admin). |
| `/resources` | Auth | Modul pembelajaran & template naskah esai. |
| `/submissions` | Auth | Ruang Esai, submit draf, tracking revisi, & feedback mentor. |
| `/mentorship` | Auth | Jadwal sesi bimbingan & timeline milestone. |
| `/chat` | Auth | Room chat privat bersama mentor & forum diskusi kelas. |
| `/profile` | Auth | Pengaturan profil & data akun pengguna. |

---

## Kontak Resmi Gagasin.Aja

- **WhatsApp:** [+62 896-2636-9749](https://wa.me/6289626369749)
- **Instagram:** [@gagasinaja](https://www.instagram.com/gagasinaja/)
- **Linktree:** [linktr.ee/Gagasin.aja1](https://linktr.ee/Gagasin.aja1)
