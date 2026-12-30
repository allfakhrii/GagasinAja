---
name: react-interactive-motion
description: Pola implementasi React + Framer Motion + komponen bergaya React Bits (BlurText, ShinyText, SpotlightCard, TiltedCard, Magnet, CountUp, ClickSpark, AnimatedTabs) yang interaktif, ringan, dan aksesibel.
---

# React Interactive UI: Framer Motion & React Bits Patterns

## Prinsip Utama
1. **Hidup & Responsif, Tidak Mengganggu:** Animasi harus memperjelas hierarki, merespons kursor/klik dengan *spring physics* (`stiffness`, `damping`), dan tetap menjaga keterbacaan teks serta performa 60fps.
2. **Hormati Aksesibilitas:** Selalu hormati `prefers-reduced-motion` (melalui `<MotionConfig reducedMotion="user">` pada root aplikasi).
3. **Konsistensi Motif Gagasin.Aja:** Gunakan percikan warna brand (`#2563EB`, `#14B8A6`, `#F59E0B`, `#F43F5E`) dan speech-bubble badges (`rounded-[14px_14px_14px_4px]`).

## Daftar Komponen React Bits (`src/components/reactbits/`)
- **`BlurText`**: Animasi teks masuk kata-per-kata dengan transisi `filter: blur(8px) -> blur(0px)`, `y: 16 -> 0`, `opacity: 0 -> 1`. Cocok untuk headline utama Hero.
- **`ShinyText`**: Efek kilauan cahaya melintas halus pada badge kicker dan teks sorotan.
- **`SpotlightCard`**: Kartu interaktif dengan radial gradient spotlight yang mengikuti posisi mouse secara halus. Ideal untuk kartu Paket Layanan, Nilai Gaga, dan Kartu Dashboard.
- **`TiltedCard`**: Efek 3D perspective tilt berbasis `useMotionValue` + `useSpring` + `useTransform` dari Framer Motion. Cocok untuk showcase Maskot GAGA dan kartu QRIS.
- **`Magnet`**: Efek tarikan magnetik lembut saat kursor mendekati tombol CTA utama.
- **`CountUp`**: Animasi hitung naik angka saat masuk viewport untuk metrik, statistik, dan nominal kalkulator.
- **`ClickSpark`**: Percikan partikel warna-warni khas logo Gagasin.Aja setiap pengguna mengklik elemen interaktif.
- **`AnimatedTabs`**: Navigasi tab/pill dengan shared layout indicator (`layoutId`) dari Framer Motion.

## Pola Animasi Halaman & Modal
- Gunakan `AnimatePresence mode="wait"` untuk perpindahan tab dan buka/tutup modal (Lightbox Bukti Bayar, Form Tambah Lomba, Modal Preview QRIS).
- Gunakan `viewport={{ once: true, amount: 0.2 }}` pada section landing page agar animasi *scroll reveal* hanya diputar sekali dan tidak membuat halaman berkedip.
- Gunakan `canvas-confetti` saat momen perayaan (misalnya: pendaftaran/pengajuan pembayaran berhasil dikirim atau Admin meng-ACC pembayaran).
