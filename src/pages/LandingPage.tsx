import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Gift,
  Instagram,
  Lightbulb,
  MessageCircle,
  MessageSquare,
  PenTool,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tag,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import type { PackageCode, ParticipationMode } from '../types/lms';
import {
  BRAND_CONTACTS,
  buildWhatsappLink,
  calculateMultiPackageTotal,
  calculateProofreadingPrice,
  formatIDR,
} from '../utils/pricing';
import { FAQ_ITEMS } from '../data/seedData';
import { BrandLogo } from '../components/BrandLogo';
import { DynamicIslandNav } from '../components/DynamicIslandNav';
import { GagaMascot3D } from '../components/GagaMascot3D';
import { BlurText } from '../components/reactbits/BlurText';
import { ShinyText } from '../components/reactbits/ShinyText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { Magnet } from '../components/reactbits/Magnet';
import { CountUp } from '../components/reactbits/CountUp';
import { ClickSpark } from '../components/reactbits/ClickSpark';
import { AnimatedTabs } from '../components/reactbits/AnimatedTabs';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';
import { cn } from '../utils/cn';

const GAGA_QUOTES = [
  'Hai! Aku Gaga. Kalau kamu punya ide, ayo kita kembangkan bersama!',
  'Kita tidak kekurangan ide — kita hanya terlalu sering menunggu sampai merasa siap.',
  'Jangan langsung menulis solusi! Bedah dulu akar masalah agar argumenmu tajam!',
  'Bayangkan jika setiap ide punya tempat untuk tumbuh, bukan untuk dihakimi.',
];

const FOUR_VALUES = [
  {
    key: 'gagas',
    title: 'GAGAS',
    subtitle: 'Menemukan ide terbaik',
    desc: 'Menggali isu relevan, membedah akar masalah, dan memvalidasi apakah idemu unik serta layak menang di mata juri.',
    icon: Lightbulb,
    color: 'bg-[#14B8A6]',
    soft: 'bg-[#E6F7F4] text-[#0B7A6B]',
    spotlight: 'rgba(20, 184, 166, 0.16)',
  },
  {
    key: 'bahas',
    title: 'BAHAS',
    subtitle: 'Berdiskusi dari berbagai sudut pandang',
    desc: 'Mempertajam gagasan melalui mentoring bersama juara esai, diskusi kelompok, dan riset data kredibel.',
    icon: MessageSquare,
    color: 'bg-[#F59E0B]',
    soft: 'bg-[#FEF3C7] text-[#92400E]',
    spotlight: 'rgba(245, 158, 11, 0.16)',
  },
  {
    key: 'tulis',
    title: 'TULIS',
    subtitle: 'Menyusun gagasan menjadi tulisan',
    desc: 'Merangkai latar belakang, solusi aplikatif, visualisasi, serta sitasi ilmiah rapi sesuai kaidah EYD V.',
    icon: PenTool,
    color: 'bg-[#F43F5E]',
    soft: 'bg-rose-50 text-rose-700',
    spotlight: 'rgba(244, 63, 94, 0.14)',
  },
  {
    key: 'tuntas',
    title: 'TUNTAS',
    subtitle: 'Mewujudkan tulisan menjadi karya',
    desc: 'Proofreading menyeluruh, revisi terarah, penyusunan timeline, hingga naskahmu percaya diri di tahap submission!',
    icon: Trophy,
    color: 'bg-[#2563EB]',
    soft: 'bg-[#EBF2FF] text-[#1652D8]',
    spotlight: 'rgba(37, 99, 235, 0.16)',
  },
];

export function LandingPage() {
  const { currentUser, competitions, setPendingCheckout } = useLMS();
  const navigate = useNavigate();

  const [selectedPackages, setSelectedPackages] = useState<PackageCode[]>(['REGULER_BATCH']);
  const [proofPages, setProofPages] = useState(7);
  const [oneOnOneMode, setOneOnOneMode] = useState<ParticipationMode>('INDIVIDU');
  const [promoCode, setPromoCode] = useState('');
  const [compFilter, setCompFilter] = useState('ALL');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null);
  const [copiedPromo, setCopiedPromo] = useState<string | null>(null);

  const proofInfo = calculateProofreadingPrice(proofPages);
  const calc = calculateMultiPackageTotal({
    selectedPackages,
    proofPages,
    oneOnOneMode,
    promoCode,
  });

  const togglePackage = (code: PackageCode) => {
    setSelectedPackages((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const handleProceedCheckout = () => {
    const chosen: PackageCode[] =
      selectedPackages.length > 0 ? selectedPackages : ['REGULER_BATCH'];
    setPendingCheckout({
      selectedPackages: chosen,
      proofPages,
      oneOnOneMode,
      promoCode,
    });
    if (currentUser) {
      navigate('/orders');
    } else {
      navigate('/register');
    }
  };

  const handleCopyPromo = (code: string) => {
    setPromoCode(code);
    navigator.clipboard?.writeText(code);
    setCopiedPromo(code);
    setTimeout(() => setCopiedPromo(null), 1800);
  };

  const filteredCompetitions = competitions.filter((c) => {
    if (compFilter === 'PELAJAR') return c.targetLevel === 'PELAJAR';
    if (compFilter === 'MAHASISWA') return c.targetLevel === 'MAHASISWA';
    if (compFilter === 'GRATIS') return c.fee <= 0;
    return true;
  });

  return (
    <ClickSpark className="min-h-screen bg-[#FAF8F3] text-[#0B2358]">
      {/* DYNAMIC ISLAND NAVBAR */}
      <DynamicIslandNav selectedPackageCount={selectedPackages.length} />

      {/* HERO SECTION WITH ORGANIC POSTER BLOBS & INTERACTIVE GAGA MASCOT */}
      <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-20 pb-12 sm:pt-28 lg:h-screen lg:pt-20 lg:pb-12">
        {/* Organic Poster Corner Blobs */}
        <svg
          className="pointer-events-none absolute -top-4 -left-6 h-28 w-28 opacity-75 sm:h-52 sm:w-52 sm:opacity-90 lg:h-60 lg:w-60"
          viewBox="0 0 240 220"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 0H218C186 42 138 38 110 82C86 120 82 178 0 206V0Z"
            fill="#2563EB"
          />
        </svg>
        <svg
          className="pointer-events-none absolute -top-2 right-0 h-20 w-36 opacity-80 sm:h-32 sm:w-64 sm:opacity-95 lg:h-36 lg:w-72"
          viewBox="0 0 260 130"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 0H260V74C212 82 152 76 102 54C64 38 38 24 18 0Z"
            fill="#F5B71A"
          />
          <path
            d="M196 92L210 80M206 108L224 104M180 84L184 68"
            stroke="#2563EB"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
        <svg
          className="pointer-events-none absolute bottom-0 left-0 h-28 w-36 opacity-60 sm:h-44 sm:w-52 sm:opacity-80"
          viewBox="0 0 260 220"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 118C46 114 88 132 126 156C166 182 198 198 238 220H0V118Z"
            fill="#14B8A6"
          />
        </svg>
        <svg
          className="pointer-events-none absolute right-0 bottom-0 h-32 w-36 opacity-65 sm:h-48 sm:w-56 sm:opacity-90"
          viewBox="0 0 280 230"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M98 226C124 196 144 176 158 142C176 98 214 58 276 42"
            stroke="#F5B71A"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="10 10"
          />
          <path
            d="M280 62C224 72 196 116 178 164C164 198 134 218 96 230H280V62Z"
            fill="#F43F5E"
          />
        </svg>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-[#D5DFEE] bg-white/95 px-3.5 py-1.5 shadow-xs sm:rounded-full sm:px-4"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F59E0B] sm:h-4 sm:w-4" />
                <ShinyText
                  text="PELATIHAN BONGKAR STRATEGI ESAI JUARA NASIONAL–INTERNASIONAL"
                  className="text-[10px] leading-snug tracking-wide sm:text-xs"
                />
              </motion.div>

              <h1 className="mt-4 font-display text-[2rem] leading-[1.08] font-black tracking-tight text-[#0B2358] sm:mt-5 sm:text-5xl lg:text-[3.5rem]">
                <BlurText
                  text="Dari Gagasan Biasa Menjadi Karya Pemenang."
                  highlightWords={['Gagasan', 'Pemenang']}
                  highlightClassName="text-[#2563EB]"
                />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="mt-4 max-w-2xl text-sm leading-relaxed text-[#43536B] sm:mt-5 sm:text-lg"
              >
                Platform LMS &amp; pendampingan lomba esai ilmiah dari nol untuk{' '}
                <strong className="text-[#0B2358]">Pelajar (SMA/SMK/MA)</strong> dan{' '}
                <strong className="text-[#0B2358]">Mahasiswa</strong>. Pilih paket, bayar mudah via{' '}
                <strong className="text-[#2563EB]">QRIS</strong>, tunggu ACC Admin, lalu akses modul,
                ruang revisi, timeline mentoring, dan chat mentor dalam satu tempat.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="mt-6 grid grid-cols-1 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5"
              >
                <Magnet className="w-full sm:w-auto">
                  <a
                    href="#paket-layanan"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:bg-[#1652D8] sm:w-auto"
                  >
                    Pilih Paket Layanan
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Magnet>

                <div className="grid grid-cols-2 gap-2.5 sm:contents">
                  <Magnet strength={0.18} className="w-full sm:w-auto">
                    <Link
                      to={currentUser ? '/dashboard' : '/login'}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#0B2358] bg-white px-4 py-3 text-xs font-extrabold text-[#0B2358] transition hover:bg-[#0B2358] hover:text-white sm:w-auto sm:px-6 sm:text-sm"
                    >
                      {currentUser ? 'Ruang LMS' : 'Coba Demo LMS'}
                    </Link>
                  </Magnet>

                  <a
                    href="#free-workshop"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#FEF3C7] px-4 py-3 text-xs font-extrabold text-[#92400E] transition hover:bg-[#FDE68A] sm:w-auto sm:text-sm"
                  >
                    <Gift className="h-4 w-4 shrink-0" />
                    Pelatihan Gratis
                  </a>
                </div>
              </motion.div>

              {/* Animated Metrics */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="mt-7 grid max-w-xl grid-cols-3 gap-2.5 border-t border-[#D5DFEE] pt-5 sm:mt-9 sm:gap-4 sm:pt-6"
              >
                <div>
                  <div className="font-display text-xl font-black text-[#2563EB] sm:text-3xl">
                    <CountUp to={120} suffix="+" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#52627A] sm:text-xs">Finalis &amp; Juara Esai</div>
                </div>
                <div>
                  <div className="font-display text-xl font-black text-[#0B7A6B] sm:text-3xl">
                    Rp<CountUp to={20} suffix="rb" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#52627A] sm:text-xs">Mulai Paket Layanan</div>
                </div>
                <div>
                  <div className="font-display text-xl font-black text-[#F59E0B] sm:text-3xl">
                    <CountUp to={100} suffix="%" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#52627A] sm:text-xs">Terpusat di LMS</div>
                </div>
              </motion.div>
            </div>

            {/* Right Interactive 3D Gaga Mascot (Real Three.js WebGL!) */}
            <div className="lg:col-span-5">
              <GagaMascot3D
                onOpenSheet={() =>
                  setPreviewImage({
                    src: '/assets/slide-maskot.png',
                    title: 'Brand Sheet Resmi Maskot GAGA',
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 hidden justify-center lg:flex">
          <a
            href="#nilai-gaga"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#D5DFEE] bg-white/90 px-4 py-1.5 text-xs font-bold text-[#43536B] shadow-xs backdrop-blur-sm transition hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            <span>Eksplorasi 4 Nilai Gaga</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </a>
        </div>
      </section>

      {/* SECTION 4 NILAI GAGA */}
      <section id="nilai-gaga" className="scroll-mt-20 border-y border-[#D5DFEE] bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FF] px-3 py-1 text-xs font-extrabold text-[#1652D8]">
                FILOSOFI PENDAMPINGAN
              </span>
              <h2 className="mt-2 font-display text-2xl font-black text-[#0B2358] sm:text-4xl">
                4 Nilai Gaga Menuju Esai Juara
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#52627A] sm:text-base">
                Kami menemani setiap langkahmu — dari ide mentah di kepala hingga karya ilmiah siap kirim.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setPreviewImage({
                  src: '/assets/mockup-maskot.png',
                  title: 'Ekspresi, Aktivitas & Konsep Merchandise Maskot GAGA',
                })
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5DFEE] bg-[#FAF8F3] px-4 py-2.5 text-xs font-extrabold text-[#0B2358] transition hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer sm:w-auto"
            >
              <Sparkles className="h-4 w-4 text-[#F59E0B]" />
              Galeri Maskot &amp; Merch Gaga
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {FOUR_VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={val.key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <SpotlightCard spotlightColor={val.spotlight} className="h-full p-5 hover:-translate-y-1 hover:shadow-md sm:p-6">
                    <div className="flex items-center justify-between">
                      <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm', val.color)}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-extrabold', val.soft)}>
                        Tahap 0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-black text-[#0B2358]">{val.title}</h3>
                    <p className="mt-1 text-xs font-bold text-[#2563EB]">{val.subtitle}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#52627A]">{val.desc}</p>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION PAKET LAYANAN & KALKULATOR MULTI-PAKET */}
      <section id="paket-layanan" className="scroll-mt-20 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-1.5 font-display text-xs font-black tracking-wide text-white shadow-md shadow-blue-600/20 sm:px-6 sm:py-2 sm:text-base">
              PAKET LAYANAN GAGASIN.AJA
            </div>
            <h2 className="mt-3.5 font-display text-2xl font-black text-[#0B2358] sm:mt-4 sm:text-4xl">
              Pilih Pendampingan Sesuai Kebutuhanmu
            </h2>
            <p className="mt-2 text-sm text-[#52627A] sm:text-base">
              Centang 1 hingga 3 paket sekaligus — estimasi biaya dihitung otomatis dan bisa langsung dibayar via QRIS.
            </p>
            <button
              type="button"
              onClick={() =>
                setPreviewImage({
                  src: '/assets/poster.jpeg',
                  title: 'Poster Resmi Paket Layanan Gagasin.Aja',
                })
              }
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB] hover:underline cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Lihat Poster Resmi Layanan
            </button>
          </div>

          <div className="mt-9 grid gap-5 sm:mt-12 sm:gap-6 lg:grid-cols-3">
            {/* 01 PROOFREADING */}
            <SpotlightCard
              spotlightColor="rgba(37, 99, 235, 0.14)"
              className={cn(
                'flex flex-col justify-between p-4 transition-all sm:p-6',
                selectedPackages.includes('PROOFREADING') && 'border-[#2563EB] ring-2 ring-[#2563EB]/25 shadow-lg'
              )}
            >
              <div>
                <div className="flex items-center gap-3.5 rounded-2xl bg-[#EBF2FF] p-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px_14px_14px_4px] bg-[#2563EB] font-display text-lg font-black text-white shadow-sm">
                    01
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-black text-[#1652D8]">PROOFREADING</h3>
                    <p className="text-xs font-semibold text-[#52627A]">Pemeriksaan &amp; penyempurnaan naskah</p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-[#52627A]">
                  Pemeriksaan struktur argumen, kaidah EYD V, koherensi paragraf, dan penyempurnaan naskah ilmiahmu.
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-[#D5DFEE]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0B2358] text-white">
                      <tr>
                        <th className="px-3.5 py-2.5 font-bold">Jumlah Halaman</th>
                        <th className="px-3.5 py-2.5 text-right font-bold">Harga</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6EEF9] bg-white font-semibold">
                      <tr className={proofPages <= 7 ? 'bg-[#EBF2FF]/70 text-[#1652D8]' : ''}>
                        <td className="px-3.5 py-2">Maksimal 7 halaman</td>
                        <td className="px-3.5 py-2 text-right font-extrabold">Rp20.000</td>
                      </tr>
                      <tr className={proofPages >= 8 && proofPages <= 12 ? 'bg-[#EBF2FF]/70 text-[#1652D8]' : ''}>
                        <td className="px-3.5 py-2">8–12 halaman</td>
                        <td className="px-3.5 py-2 text-right font-extrabold">Rp35.000</td>
                      </tr>
                      <tr className={proofPages >= 13 && proofPages <= 15 ? 'bg-[#EBF2FF]/70 text-[#1652D8]' : ''}>
                        <td className="px-3.5 py-2">13–15 halaman</td>
                        <td className="px-3.5 py-2 text-right font-extrabold">Rp40.000</td>
                      </tr>
                      <tr className={proofPages >= 16 ? 'bg-[#EBF2FF]/70 text-[#1652D8]' : ''}>
                        <td className="px-3.5 py-2">16 halaman ke atas</td>
                        <td className="px-3.5 py-2 text-right font-extrabold">Rp40rb + Rp1rb/hal</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Interactive Page Calculator */}
                <div className="mt-4 rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3] p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0B2358]">
                    <label htmlFor="proofSlider">Simulasi Jumlah Halaman</label>
                    <span className="rounded-lg bg-white px-2.5 py-0.5 text-[#2563EB] ring-1 ring-[#D5DFEE]">
                      {proofPages} halaman
                    </span>
                  </div>
                  <input
                    id="proofSlider"
                    type="range"
                    min={1}
                    max={35}
                    value={Math.min(35, proofPages)}
                    onChange={(e) => setProofPages(Number(e.target.value))}
                    className="mt-2.5 w-full accent-[#2563EB] cursor-pointer"
                  />
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={proofPages}
                      onChange={(e) => setProofPages(Math.max(1, Number(e.target.value) || 1))}
                      className="w-20 rounded-xl border border-[#C5D3EA] bg-white px-3 py-1.5 text-sm font-extrabold text-[#0B2358]"
                    />
                    <div className="text-right">
                      <div className="font-display text-xl font-black text-[#2563EB]">
                        {formatIDR(proofInfo.price)}
                      </div>
                      <div className="text-[11px] font-semibold text-[#52627A]">{proofInfo.tierLabel}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 rounded-xl bg-[#FEF3C7]/80 px-3.5 py-2.5 text-xs text-[#92400E]">
                  <strong>Fasilitas:</strong> 1 kali revisi + Room Chat Reviewer. Biaya tambahan Rp1.000 berlaku mulai halaman ke-16.
                </div>
              </div>

              <button
                type="button"
                onClick={() => togglePackage('PROOFREADING')}
                className={cn(
                  'mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition cursor-pointer',
                  selectedPackages.includes('PROOFREADING')
                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                    : 'border-[#D5DFEE] bg-white text-[#0B2358] hover:border-[#2563EB]'
                )}
              >
                {selectedPackages.includes('PROOFREADING') ? (
                  <>
                    <Check className="h-4 w-4" /> Paket Proofreading Dipilih
                  </>
                ) : (
                  'Pilih Paket Proofreading'
                )}
              </button>
            </SpotlightCard>

            {/* 02 KELAS REGULER */}
            <SpotlightCard
              spotlightColor="rgba(245, 158, 11, 0.16)"
              className={cn(
                'flex flex-col justify-between p-4 transition-all sm:p-6',
                selectedPackages.includes('REGULER_BATCH') && 'border-[#F59E0B] ring-2 ring-[#F59E0B]/30 shadow-lg'
              )}
            >
              <div>
                <div className="flex items-center gap-3.5 rounded-2xl bg-[#FEF3C7] p-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px_14px_14px_4px] bg-[#F59E0B] font-display text-lg font-black text-white shadow-sm">
                    02
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-black text-[#92400E]">KELAS REGULER / BATCH</h3>
                    <p className="text-xs font-semibold text-[#92400E]/80">Mentoring esai berkelompok</p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-[#52627A]">
                  Kelas pendampingan esai secara berkelompok dengan materi dan tugas terstruktur untuk mengembangkan gagasan menjadi karya.
                </p>

                <div className="mt-5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#1652D8] p-4 text-white shadow-md shadow-blue-600/20">
                  <div>
                    <div className="text-[11px] font-bold tracking-wider text-blue-100 uppercase">Investasi Belajar</div>
                    <div className="font-display text-3xl font-black">Rp20.000</div>
                  </div>
                  <div className="rounded-xl bg-white/15 px-3 py-1.5 text-right text-xs font-bold">
                    <div>Per orang</div>
                    <div className="text-[#F5B71A]">• Online LMS</div>
                  </div>
                </div>

                <div className="mt-5">
                  <span className="inline-block rounded-full bg-[#F5B71A] px-3 py-1 text-xs font-black text-[#0B2358]">
                    Fasilitas:
                  </span>
                  <ul className="mt-3 space-y-2.5 text-sm font-medium text-[#0B2358]">
                    {[
                      'Pemaparan materi & modul penulisan terstruktur',
                      'Tugas praktik dan pengumpulan draf (submission)',
                      'Forum diskusi kelas dengan akses lifetime di LMS',
                      'Grup Pejuang sebagai wadah berbagi info & partner tim',
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => togglePackage('REGULER_BATCH')}
                className={cn(
                  'mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition cursor-pointer',
                  selectedPackages.includes('REGULER_BATCH')
                    ? 'border-[#F59E0B] bg-[#F59E0B] text-white shadow-sm'
                    : 'border-[#D5DFEE] bg-white text-[#0B2358] hover:border-[#F59E0B]'
                )}
              >
                {selectedPackages.includes('REGULER_BATCH') ? (
                  <>
                    <Check className="h-4 w-4" /> Kelas Reguler Dipilih
                  </>
                ) : (
                  'Pilih Paket Kelas Reguler'
                )}
              </button>
            </SpotlightCard>

            {/* 03 KELAS ONE ON ONE */}
            <SpotlightCard
              spotlightColor="rgba(20, 184, 166, 0.16)"
              className={cn(
                'flex flex-col justify-between p-4 transition-all sm:p-6',
                selectedPackages.includes('ONE_ON_ONE') && 'border-[#14B8A6] ring-2 ring-[#14B8A6]/30 shadow-lg'
              )}
            >
              <div>
                <div className="flex items-center gap-3.5 rounded-2xl bg-[#E6F7F4] p-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px_14px_14px_4px] bg-[#0B7A6B] font-display text-lg font-black text-white shadow-sm">
                    03
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-black text-[#0B7A6B]">KELAS ONE ON ONE</h3>
                    <p className="text-xs font-semibold text-[#0B7A6B]/80">Intensif personal atau tim</p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-[#52627A]">
                  Program pendampingan intensif secara personal maupun tim untuk menyusun dan menyelesaikan esai hingga tahap submission.
                </p>

                {/* Individu / Tim Switch */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOneOnOneMode('INDIVIDU')}
                    className={cn(
                      'rounded-2xl border-2 p-2.5 text-left transition cursor-pointer sm:p-3',
                      oneOnOneMode === 'INDIVIDU'
                        ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-sm'
                        : 'border-[#D5DFEE] bg-[#FAF8F3] text-[#0B2358] hover:border-[#2563EB]'
                    )}
                  >
                    <div className="text-[10px] font-bold opacity-85 sm:text-[11px]">INDIVIDU</div>
                    <div className="font-display text-lg font-black sm:text-xl">Rp65.000</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOneOnOneMode('TIM')}
                    className={cn(
                      'rounded-2xl border-2 p-2.5 text-left transition cursor-pointer sm:p-3',
                      oneOnOneMode === 'TIM'
                        ? 'border-[#0B7A6B] bg-[#0B7A6B] text-white shadow-sm'
                        : 'border-[#D5DFEE] bg-[#FAF8F3] text-[#0B2358] hover:border-[#0B7A6B]'
                    )}
                  >
                    <div className="text-[10px] font-bold opacity-85 sm:text-[11px]">TIM (2–3 ORANG)</div>
                    <div className="font-display text-lg font-black sm:text-xl">Rp80.000</div>
                  </button>
                </div>

                <div className="mt-5">
                  <span className="inline-block rounded-full bg-[#F5B71A] px-3 py-1 text-xs font-black text-[#0B2358]">
                    Fasilitas Eksklusif:
                  </span>
                  <ul className="mt-3 space-y-2.5 text-sm font-medium text-[#0B2358]">
                    {[
                      'Room Chat Privat eksklusif langsung bersama Mentor',
                      '3 kali pertemuan, masing-masing berdurasi 1 jam',
                      'Pendampingan terarah hingga tahap submission lomba',
                      'Penyusunan timeline pengerjaan hingga submission',
                      '2 kali proofreading naskah mendalam',
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B7A6B]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => togglePackage('ONE_ON_ONE')}
                className={cn(
                  'mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition cursor-pointer',
                  selectedPackages.includes('ONE_ON_ONE')
                    ? 'border-[#0B7A6B] bg-[#0B7A6B] text-white shadow-sm'
                    : 'border-[#D5DFEE] bg-white text-[#0B2358] hover:border-[#0B7A6B]'
                )}
              >
                {selectedPackages.includes('ONE_ON_ONE') ? (
                  <>
                    <Check className="h-4 w-4" /> One on One ({oneOnOneMode}) Dipilih
                  </>
                ) : (
                  'Pilih Paket One on One'
                )}
              </button>
            </SpotlightCard>
          </div>

          {/* STICKY / DOCKED MULTI-PAKET SUMMARY BAR */}
          <motion.div
            layout
            className="mt-7 rounded-[24px] border border-[#0B2358]/10 bg-[#0B2358] p-4 text-white shadow-2xl shadow-blue-950/20 sm:mt-8 sm:rounded-[26px] sm:p-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-wider text-[#F5B71A] uppercase sm:text-xs">
                  <QrCode className="h-4 w-4 shrink-0" />
                  Ringkasan Multi-Paket (Bayar QRIS • ACC Admin)
                </div>
                {calc.items.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                    {calc.items.map((it) => (
                      <span
                        key={it.packageCode}
                        className="rounded-xl bg-white/12 px-2.5 py-1 text-[11px] font-bold text-white sm:px-3 sm:text-xs"
                      >
                        {it.packageLabel} • {formatIDR(it.subtotal)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-blue-200 sm:text-sm">
                    Belum ada paket dipilih. Centang minimal 1 paket di atas untuk melihat estimasi biaya.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="relative w-full sm:w-48">
                  <Tag className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-blue-300" />
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Kode promo: PEJUANG10"
                    className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pr-3 pl-9 text-sm font-bold text-white placeholder:text-blue-200/70 focus:border-[#F5B71A] focus:outline-none sm:text-xs"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-2.5 sm:block sm:py-2 sm:text-right">
                  <div className="text-[11px] font-semibold text-blue-200">
                    {calc.promoNote ? calc.promoNote : 'Total Estimasi QRIS'}
                  </div>
                  <div className="flex items-baseline justify-end gap-2">
                    {calc.discountAmount > 0 && (
                      <span className="text-xs text-blue-300 line-through">
                        {formatIDR(calc.grossTotal)}
                      </span>
                    )}
                    <span className="font-display text-xl font-black text-[#F5B71A] sm:text-2xl">
                      {formatIDR(calc.finalTotal)}
                    </span>
                  </div>
                </div>

                <Magnet strength={0.2} className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleProceedCheckout}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F5B71A] px-6 py-3.5 text-sm font-black text-[#0B2358] shadow-md transition hover:bg-[#eab015] cursor-pointer sm:w-auto"
                  >
                    Lanjut Bayar QRIS
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Magnet>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FREE PELATIHAN & PROMO DISKON (FROM IG @GAGASINAJA) */}
      <section id="free-workshop" className="pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Free Pelatihan */}
            <SpotlightCard
              spotlightColor="rgba(37, 99, 235, 0.16)"
              className="border-[#2563EB]/25 bg-gradient-to-br from-[#EBF2FF] via-white to-[#FAF8F3] p-5 sm:p-7"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-extrabold text-white">
                <Gift className="h-3.5 w-3.5" />
                FREE PELATIHAN ESAI JUARA
              </span>
              <h3 className="mt-3 font-display text-xl font-black text-[#0B2358] sm:text-2xl">
                Dari Ide Biasa Menjadi Karya Pemenang
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#43536B]">
                Masih bingung mulai dari mana? Ikuti sesi workshop online gratis Gagasin.Aja via Zoom — cocok untuk pelajar &amp; mahasiswa pemula yang ingin memahami formula esai juara.
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <a
                  href={buildWhatsappLink('Halo Kak! Saya mau daftar FREE Pelatihan Esai Juara Gagasin.Aja.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#1652D8] sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  Daftar Free Workshop via WA
                </a>
                <a
                  href={BRAND_CONTACTS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5DFEE] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B2358] transition hover:border-[#2563EB] sm:w-auto"
                >
                  <Instagram className="h-4 w-4 text-[#F43F5E]" />
                  Pantau Jadwal di @gagasinaja
                </a>
              </div>
            </SpotlightCard>

            {/* Cara Dapatkan Diskon */}
            <SpotlightCard
              spotlightColor="rgba(244, 63, 94, 0.14)"
              className="border-[#F59E0B]/30 bg-gradient-to-br from-[#FEF3C7]/60 via-white to-rose-50/40 p-5 sm:p-7"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F43F5E] px-3 py-1 text-xs font-extrabold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                PROMO PEJUANG ESAI
              </span>
              <h3 className="mt-3 font-display text-xl font-black text-[#0B2358] sm:text-2xl">
                Cara Dapatkan Diskon Layanan
              </h3>
              <ol className="mt-3 space-y-1.5 text-sm font-semibold text-[#43536B]">
                <li>1. Follow Instagram resmi <strong className="text-[#0B2358]">@gagasinaja</strong></li>
                <li>2. Share poster layanan ke Instagram Story &amp; tag 5 teman pejuangmu</li>
                <li>3. Gunakan kode promo di kalkulator saat pengajuan QRIS!</li>
              </ol>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {['PEJUANG10', 'GAGASIN5K'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCopyPromo(code)}
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#0B2358]/30 bg-white px-4 py-2 text-xs font-black text-[#0B2358] transition hover:border-[#2563EB] hover:text-[#2563EB] cursor-pointer"
                  >
                    <Tag className="h-3.5 w-3.5 text-[#F43F5E]" />
                    <span>{code}</span>
                    <span className="rounded-md bg-[#EBF2FF] px-1.5 py-0.5 text-[10px] text-[#1652D8]">
                      {copiedPromo === code ? 'Dipakai ✓' : code === 'PEJUANG10' ? '10% OFF' : 'Rp5rb OFF'}
                    </span>
                  </button>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* ALUR LANGGANAN QRIS -> ACC ADMIN -> LMS */}
      <section id="alur-pendaftaran" className="scroll-mt-20 border-y border-[#D5DFEE] bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7F4] px-3 py-1 text-xs font-extrabold text-[#0B7A6B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              ALUR LANGGANAN &amp; PAYMENT GATE
            </span>
            <h2 className="mt-2 font-display text-2xl font-black text-[#0B2358] sm:text-4xl">
              4 Langkah Mudah Mengaktifkan LMS
            </h2>
            <p className="mt-2 text-sm text-[#52627A] sm:text-base">
              Tanpa sistem kasir rumit — cukup bayar QRIS, unggah bukti transfer, dan Admin langsung meng-ACC akunmu.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Buat Akun & Pilih Paket',
                desc: 'Daftar sebagai Pelajar atau Mahasiswa, lalu pilih 1 sampai 3 paket layanan sekaligus.',
                icon: Users,
              },
              {
                num: '02',
                title: 'Scan & Bayar via QRIS',
                desc: 'Lakukan pembayaran sesuai nominal kalkulator ke QRIS resmi Gagasin.Aja.',
                icon: QrCode,
              },
              {
                num: '03',
                title: 'Upload Bukti & ACC Admin',
                desc: 'Unggah screenshot bukti bayar. Admin memverifikasi & menugaskan Mentor terbaik.',
                icon: ShieldCheck,
              },
              {
                num: '04',
                title: 'Akses Full Gagasin LMS',
                desc: 'Modul premium, ruang esai & revisi, timeline mentoring, dan Room Chat Mentor terbuka!',
                icon: BookOpenCheck,
              },
            ].map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.08 }}
                  className="relative rounded-[22px] border border-[#D5DFEE] bg-[#FAF8F3] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-black text-[#2563EB]/25">
                      {step.num}
                    </span>
                    <div className="rounded-xl bg-white p-2.5 text-[#2563EB] shadow-xs ring-1 ring-[#D5DFEE]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold text-[#0B2358]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52627A]">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RADAR INFO LOMBA */}
      <section id="radar-lomba" className="scroll-mt-20 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#92400E]">
                <Award className="h-3.5 w-3.5" />
                RADAR INFO LOMBA ESAI
              </span>
              <h2 className="mt-2 font-display text-2xl font-black text-[#0B2358] sm:text-4xl">
                Peluang Kompetisi Terbaru
              </h2>
              <p className="mt-1.5 text-sm text-[#52627A]">
                Temukan lomba nasional &amp; internasional yang bisa kamu targetkan bersama mentor.
              </p>
            </div>
            <div className="w-full md:w-auto">
              <AnimatedTabs
                layoutId="landing-comp-tabs"
                activeId={compFilter}
                onChange={setCompFilter}
                tabs={[
                  { id: 'ALL', label: 'Semua' },
                  { id: 'PELAJAR', label: 'Pelajar' },
                  { id: 'MAHASISWA', label: 'Mahasiswa' },
                  { id: 'GRATIS', label: 'Gratis' },
                ]}
              />
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:mt-8 md:grid-cols-2">
            {filteredCompetitions.map((comp) => (
              <SpotlightCard key={comp.id} className="p-4 hover:shadow-md sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1652D8]">
                    {comp.targetLevel}
                  </span>
                  <span className="rounded-full bg-[#E6F7F4] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B7A6B]">
                    {comp.scopeLevel}
                  </span>
                  {comp.fee <= 0 ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      GRATIS
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 text-[11px] font-bold text-[#52627A] ring-1 ring-[#D5DFEE]">
                      {formatIDR(comp.fee)}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-base font-extrabold text-[#0B2358] sm:text-lg">
                  {comp.title}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-[#2563EB]">{comp.organizer}</p>
                <p className="mt-2 text-sm text-[#52627A]">{comp.description}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF9] pt-3 text-xs">
                  <span className="font-bold text-[#0B2358]">Deadline: {comp.deadline}</span>
                  <Link
                    to={currentUser ? '/competitions' : '/register'}
                    className="inline-flex items-center gap-1 font-extrabold text-[#2563EB] hover:underline"
                  >
                    {currentUser ? 'Bookmark & Detail' : 'Daftar & Ikuti'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="scroll-mt-20 border-t border-[#D5DFEE] bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FF] px-3 py-1 text-xs font-extrabold text-[#1652D8]">
              TANYA GAGA (FAQ)
            </span>
            <h2 className="mt-2 font-display text-2xl font-black text-[#0B2358] sm:text-4xl">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="mt-7 space-y-3 sm:mt-9">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left font-display text-sm font-extrabold text-[#0B2358] cursor-pointer sm:gap-4 sm:px-5 sm:py-4 sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 shrink-0 text-[#2563EB] transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        <div className="border-t border-[#D5DFEE]/80 bg-white px-4 py-3.5 text-xs leading-relaxed text-[#52627A] sm:px-5 sm:py-4 sm:text-sm">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0B2358] pt-12 pb-22 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo dark showTagline />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-blue-200">
                Platform pendampingan lomba esai dari nol untuk pelajar &amp; mahasiswa Indonesia.
                Konsultasi Ide • Review Essay • Submit hingga tuntas menjadi karya pemenang.
              </p>
              <div className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-1.5 font-display text-xs font-extrabold tracking-widest text-[#F5B71A]">
                GAGAS. BAHAS. TUNTAS.
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="font-display text-sm font-extrabold tracking-wider text-[#F5B71A] uppercase">
                Navigasi
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-blue-100">
                <li><a href="#nilai-gaga" className="hover:text-white">4 Nilai Gaga</a></li>
                <li><a href="#paket-layanan" className="hover:text-white">Paket &amp; Kalkulator</a></li>
                <li><a href="#radar-lomba" className="hover:text-white">Radar Info Lomba</a></li>
                <li><Link to="/login" className="hover:text-white">Masuk Gagasin LMS</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="font-display text-sm font-extrabold tracking-wider text-[#F5B71A] uppercase">
                Kontak Resmi
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm text-blue-100">
                <li>
                  <a
                    href={BRAND_CONTACTS.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4 text-[#14B8A6]" />
                    WhatsApp: {BRAND_CONTACTS.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND_CONTACTS.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white"
                  >
                    <Instagram className="h-4 w-4 text-[#F43F5E]" />
                    Instagram: {BRAND_CONTACTS.instagramHandle}
                  </a>
                </li>
                <li>
                  <a
                    href={BRAND_CONTACTS.linktreeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4 text-[#F5B71A]" />
                    linktr.ee/Gagasin.aja1
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-blue-200/80">
            © {new Date().getFullYear()} Gagasin.Aja LMS · Dibangun dengan React, Framer Motion &amp; React Bits.
          </div>
        </div>
      </footer>

      <FloatingWhatsApp />

      {/* LIGHTBOX MODAL FOR POSTER / MASCOT SHEETS */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2358]/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className="font-display text-base font-extrabold text-[#0B2358]">
                  {previewImage.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="rounded-xl bg-[#F2F5FA] p-2 text-[#0B2358] hover:bg-rose-100 hover:text-rose-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <img
                src={previewImage.src}
                alt={previewImage.title}
                className="max-h-[76vh] w-full rounded-2xl object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ClickSpark>
  );
}
