import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { BrandLogo } from '../components/BrandLogo';
import { BlurText } from '../components/reactbits/BlurText';
import { GagaPeek2D } from '../components/GagaPeek2D';
import { cn } from '../utils/cn';

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function LoginPage() {
  const { login, quickLoginAs, users, pendingCheckout } = useLMS();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error || 'Gagal masuk.');
      return;
    }
    if (res.user?.role === 'STUDENT' && pendingCheckout) {
      navigate('/orders');
    } else {
      navigate('/dashboard');
    }
  };

  const handleQuickLogin = (userId: string, role: string) => {
    quickLoginAs(userId);
    if (role === 'STUDENT' && pendingCheckout) {
      navigate('/orders');
    } else {
      navigate('/dashboard');
    }
  };

  const demoUsers = users.slice(0, 5);

  return (
    <div className="grid min-h-screen w-full bg-white lg:grid-cols-12">
      {/* Left Full-Bleed Brand Panel */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#071A45] via-[#0F3182] to-[#2563EB] px-5 pt-5 pb-0 text-white sm:px-10 sm:pt-7 lg:col-span-5 lg:min-h-screen lg:px-11 lg:pt-9 xl:col-span-6 xl:px-16 xl:pt-11">
        {/* Ambient Brand Glows & Dot Pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#14B8A6]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-[#F59E0B]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(ellipse at center, black 45%, transparent 90%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 45%, transparent 90%)',
          }}
        />

        {/* Top Brand Row */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" className="transition hover:opacity-90">
            <BrandLogo dark showTagline />
          </Link>
          <span className="hidden items-center gap-2 rounded-[14px_14px_14px_4px] border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-blue-50 backdrop-blur-md sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#14B8A6] shadow-[0_0_8px_#14B8A6]" />
            Portal LMS Resmi
          </span>
        </div>

        {/* Center Copy + Trust Chips */}
        <div className="relative z-10 mt-5 flex flex-col items-center text-center sm:mt-8 lg:mt-10">
          <h1 className="font-display text-2xl leading-[1.12] font-black tracking-tight sm:text-4xl xl:text-[2.75rem]">
            <BlurText
              text="Selamat Datang Kembali, Pejuang Esai!"
              highlightWords={['Pejuang', 'Esai!']}
              highlightClassName="text-[#F5B71A]"
              className="justify-center"
              delay={0.045}
            />
          </h1>

          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-blue-100/90 sm:mt-3.5 sm:text-[15px]">
            Masuk ke Gagasin.Aja LMS untuk melanjutkan bimbingan esai, cek status ACC QRIS, dan
            berdiskusi bersama mentor juara.
          </p>

          <div className="mt-4 hidden flex-wrap items-center justify-center gap-2.5 text-xs text-blue-50/90 sm:mt-5 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold backdrop-blur-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" />
              Mentoring 1-on-1 &amp; Batch
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold backdrop-blur-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#F5B71A]" />
              Verifikasi QRIS Transparan
            </span>
          </div>
        </div>

        {/* Bottom-Anchored 2D Gaga Peeking Up & Waving */}
        <div className="relative z-10 mt-3 -mb-5 flex justify-center sm:mt-4 sm:-mb-10 lg:mt-auto lg:-mb-12 xl:-mb-14">
          <GagaPeek2D className="max-w-[190px] sm:max-w-[340px] lg:max-w-[520px] xl:max-w-[570px]" />
        </div>
      </section>

      {/* Right Full-Bleed Login & Demo Workspace */}
      <section className="flex flex-col justify-between bg-white px-5 py-6 sm:px-10 lg:col-span-7 lg:min-h-screen lg:px-12 lg:py-8 xl:col-span-6 xl:px-20 xl:py-10">
        {/* Top Utility Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#D5DFEE] bg-[#FAF8F3] px-3.5 py-1.5 text-xs font-bold text-[#0B2358] transition hover:border-[#2563EB] hover:bg-[#EBF2FF] hover:text-[#1652D8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>

          <p className="text-xs font-medium text-[#52627A] sm:text-sm">
            Belum punya akun?{' '}
            <Link to="/register" className="font-extrabold text-[#2563EB] hover:underline">
              Daftar gratis
            </Link>
          </p>
        </div>

        {/* Main Centered Form Content */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto my-auto w-full max-w-[490px] py-6 sm:py-8 lg:py-6"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-[14px_14px_14px_4px] bg-[#EBF2FF] px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#1652D8] uppercase">
              <Sparkles className="h-3 w-3 text-[#F59E0B]" />
              Akses Dashboard LMS
            </span>
            <h2 className="mt-3 font-display text-2xl font-black tracking-tight text-[#0B2358] sm:text-[2rem]">
              Masuk ke Akun LMS
            </h2>
            <p className="mt-1.5 text-sm text-[#52627A]">
              Gunakan email &amp; kata sandi terdaftar untuk membuka ruang bimbinganmu.
            </p>
          </div>

          {pendingCheckout && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-2xl border border-[#2563EB]/25 bg-[#EBF2FF] px-4 py-3 text-xs font-bold text-[#1652D8]"
            >
              Pilihan paketmu tersimpan! Setelah masuk, kamu akan langsung diarahkan ke pembayaran
              QRIS.
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-[#0B2358] uppercase"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] py-3 pr-4 pl-10 text-base font-medium text-[#0B2358] transition placeholder:text-[#52627A]/70 focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-[#2563EB]/12 focus:outline-none sm:py-3.5 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-extrabold tracking-wide text-[#0B2358] uppercase"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] py-3 pr-11 pl-10 text-base font-medium text-[#0B2358] transition placeholder:text-[#52627A]/70 focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-[#2563EB]/12 focus:outline-none sm:py-3.5 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-[#52627A] transition hover:bg-[#EBF2FF] hover:text-[#2563EB] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#1652D8] active:scale-[0.99] cursor-pointer"
            >
              Masuk Sekarang
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* 1-Click Demo Accounts */}
          <div className="mt-8">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-[#E6EEF9]" />
              </div>
              <div className="relative flex flex-wrap items-center justify-center gap-1.5 bg-white px-3 text-center text-xs font-extrabold text-[#0B2358]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>Coba Instan Akun Demo</span>
                <code className="rounded-md bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#1652D8]">
                  gagasin123
                </code>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {demoUsers.map((u, idx) => {
                const isAdmin = u.role === 'ADMIN';
                const isMentor = u.role === 'MENTOR';
                const subtitle =
                  u.id === 'USR-STD-02'
                    ? 'Pelajar · Menunggu ACC'
                    : u.id === 'USR-STD-01'
                      ? 'Mahasiswa · LMS Aktif'
                      : isAdmin
                        ? 'Verifikasi & ACC bukti QRIS Raka Pratama'
                        : u.email;

                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickLogin(u.id, u.role)}
                    className={cn(
                      'group flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer',
                      idx === 0 && demoUsers.length % 2 === 1 && 'sm:col-span-2',
                      isAdmin
                        ? 'border-[#14B8A6]/35 bg-[#F0FDFA] hover:border-[#0B7A6B] hover:bg-[#CCFBF1]/60'
                        : 'border-[#D5DFEE] bg-[#FAF8F3] hover:border-[#2563EB] hover:bg-[#EBF2FF]'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-black',
                          isAdmin
                            ? 'bg-[#0B7A6B] text-white'
                            : isMentor
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'bg-[#DBEAFE] text-[#1652D8]'
                        )}
                      >
                        {getInitials(u.fullName)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-[#0B2358]">
                          {u.fullName}
                        </div>
                        <div className="truncate text-[11px] text-[#52627A]">{subtitle}</div>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-black ring-1',
                        isAdmin
                          ? 'bg-white text-[#0B7A6B] ring-[#14B8A6]/40'
                          : isMentor
                            ? 'bg-white text-[#92400E] ring-[#F59E0B]/40'
                            : 'bg-white text-[#2563EB] ring-[#D5DFEE]'
                      )}
                    >
                      {u.role}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#52627A]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#0B7A6B]" />
              <span>
                Tip: Login sebagai <strong>Admin</strong> untuk meng-ACC bukti QRIS milik Raka
                Pratama secara instan.
              </span>
            </p>
          </div>
        </motion.div>

        {/* Bottom Footer Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF9] pt-4 text-xs text-[#52627A]">
          <span>© 2026 Gagasin.Aja · Dari Gagasan Menjadi Karya.</span>
          <a
            href="https://wa.me/6289626369749"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[#0B7A6B] transition hover:text-[#2563EB]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Bantuan WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
