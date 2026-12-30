import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GraduationCap, School } from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import type { EducationLevel } from '../types/lms';
import { BrandLogo } from '../components/BrandLogo';
import { cn } from '../utils/cn';

export function RegisterPage() {
  const { registerStudent, pendingCheckout } = useLMS();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>('MAHASISWA');
  const [institution, setInstitution] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    const res = registerStudent({
      fullName,
      email,
      password,
      phoneWhatsapp,
      educationLevel,
      institution,
    });
    if (!res.ok) {
      setError(res.error || 'Gagal mendaftar.');
      return;
    }
    navigate(pendingCheckout ? '/orders' : '/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#52627A] transition hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="mt-4 rounded-[24px] border border-[#D5DFEE] bg-white p-5 shadow-xl sm:mt-6 sm:rounded-[28px] sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EEF9] pb-5 sm:pb-6">
            <div>
              <BrandLogo showTagline />
              <h1 className="mt-3.5 font-display text-2xl font-black text-[#0B2358] sm:mt-4 sm:text-3xl">
                Daftar Akun Pejuang Esai
              </h1>
              <p className="mt-1 text-sm text-[#52627A]">
                Sudah punya akun?{' '}
                <Link to="/login" className="font-bold text-[#2563EB] hover:underline">
                  Masuk di sini
                </Link>
              </p>
            </div>
            {pendingCheckout && (
              <div className="rounded-2xl bg-[#FEF3C7] px-4 py-2.5 text-xs font-bold text-[#92400E]">
                {pendingCheckout.selectedPackages.length} paket menunggu di Checkout QRIS!
              </div>
            )}
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Level Selector */}
            <div>
              <label className="mb-2 block text-xs font-extrabold text-[#0B2358] uppercase">
                Jenjang Pendidikan
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setEducationLevel('PELAJAR')}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition cursor-pointer sm:flex-row sm:items-center sm:gap-3 sm:p-3.5',
                    educationLevel === 'PELAJAR'
                      ? 'border-[#2563EB] bg-[#EBF2FF] text-[#1652D8]'
                      : 'border-[#D5DFEE] bg-[#FAF8F3] text-[#0B2358]'
                  )}
                >
                  <School className="h-5 w-5 shrink-0" />
                  <div>
                    <div className="text-sm font-extrabold">Pelajar</div>
                    <div className="text-[11px] opacity-80">SMA / SMK / MA</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setEducationLevel('MAHASISWA')}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition cursor-pointer sm:flex-row sm:items-center sm:gap-3 sm:p-3.5',
                    educationLevel === 'MAHASISWA'
                      ? 'border-[#2563EB] bg-[#EBF2FF] text-[#1652D8]'
                      : 'border-[#D5DFEE] bg-[#FAF8F3] text-[#0B2358]'
                  )}
                >
                  <GraduationCap className="h-5 w-5 shrink-0" />
                  <div>
                    <div className="text-sm font-extrabold">Mahasiswa</div>
                    <div className="text-[11px] opacity-80">D3 / D4 / S1</div>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358] uppercase">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Nadya Putri"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-4 py-3 text-base font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358] uppercase">
                  {educationLevel === 'PELAJAR' ? 'Asal Sekolah' : 'Asal Universitas'}
                </label>
                <input
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder={educationLevel === 'PELAJAR' ? 'Contoh: SMAN 3 Bandung' : 'Contoh: Universitas Indonesia'}
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-4 py-3 text-base font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358] uppercase">
                  Email Aktif
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-4 py-3 text-base font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358] uppercase">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={phoneWhatsapp}
                  onChange={(e) => setPhoneWhatsapp(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-4 py-3 text-base font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358] uppercase">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-4 py-3 text-sm font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3.5 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition hover:bg-[#1652D8] cursor-pointer"
            >
              {pendingCheckout ? 'Daftar & Lanjut ke Pembayaran QRIS' : 'Buat Akun Sekarang'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
