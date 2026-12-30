import React, { useState } from 'react';
import { CheckCircle2, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import type { EducationLevel } from '../types/lms';
import { LMSLayout } from '../components/LMSLayout';

export function ProfilePage() {
  const { currentUser, activePackages, isLmsUnlocked, updateProfile } = useLMS();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState(currentUser?.phoneWhatsapp || '');
  const [institution, setInstitution] = useState(currentUser?.institution || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    currentUser?.educationLevel || 'MAHASISWA'
  );
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [newPassword, setNewPassword] = useState('');
  const [saved, setSaved] = useState(false);

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      phoneWhatsapp,
      institution: currentUser.role === 'STUDENT' ? institution : currentUser.institution,
      educationLevel: currentUser.role === 'STUDENT' ? educationLevel : currentUser.educationLevel,
      bio: currentUser.role === 'MENTOR' ? bio : currentUser.bio,
      ...(newPassword.trim().length >= 6 ? { password: newPassword.trim() } : {}),
    });
    setNewPassword('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <LMSLayout
      title="Profil & Pengaturan Akun"
      subtitle="Perbarui identitas diri, asal sekolah/kampus, nomor WhatsApp, dan keamanan akun."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="rounded-[24px] border border-[#D5DFEE] bg-white p-5 text-center sm:p-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EBF2FF] text-[#2563EB]">
              <UserIcon className="h-10 w-10" />
            </div>
            <h2 className="mt-4 font-display text-xl font-black text-[#0B2358]">
              {currentUser.fullName}
            </h2>
            <p className="text-xs font-semibold text-[#52627A]">{currentUser.email}</p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-[#EBF2FF] px-3 py-1 text-xs font-extrabold text-[#1652D8]">
                {currentUser.role}
              </span>
              {currentUser.role === 'STUDENT' && (
                <span className="rounded-full bg-[#E6F7F4] px-3 py-1 text-xs font-extrabold text-[#0B7A6B]">
                  {isLmsUnlocked ? 'LMS Aktif' : 'Belum Aktif'}
                </span>
              )}
            </div>

            {currentUser.role === 'STUDENT' && (
              <div className="mt-5 rounded-2xl bg-[#FAF8F3] p-4 text-left">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B2358]">
                  <ShieldCheck className="h-4 w-4 text-[#0B7A6B]" />
                  Paket Langganan Aktif
                </div>
                {activePackages.length === 0 ? (
                  <p className="mt-1 text-xs text-[#52627A]">Belum ada paket yang di-ACC Admin.</p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activePackages.map((pkg) => (
                      <span
                        key={pkg}
                        className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#1652D8] ring-1 ring-[#D5DFEE]"
                      >
                        {pkg.replaceAll('_', ' ')}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-[24px] border border-[#D5DFEE] bg-white p-5 sm:p-6 lg:col-span-8"
        >
          <h3 className="font-display text-lg font-black text-[#0B2358]">Edit Data Profil</h3>

          {saved && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Perubahan profil berhasil disimpan!
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358]">Nama Lengkap</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358]">Nomor WhatsApp</label>
              <input
                required
                value={phoneWhatsapp}
                onChange={(e) => setPhoneWhatsapp(e.target.value)}
                className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            {currentUser.role === 'STUDENT' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358]">Jenjang</label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                    className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm font-bold"
                  >
                    <option value="PELAJAR">Pelajar (SMA/SMK/MA)</option>
                    <option value="MAHASISWA">Mahasiswa</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358]">
                    Asal Sekolah / Universitas
                  </label>
                  <input
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </>
            )}

            {currentUser.role === 'MENTOR' && (
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358]">Bio Mentor</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-extrabold text-[#0B2358]">
                Ganti Kata Sandi Baru (Kosongkan jika tidak ingin mengubah)
              </label>
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#1652D8] cursor-pointer sm:w-auto"
          >
            <Save className="h-4 w-4" />
            Simpan Perubahan
          </button>
        </form>
      </div>
    </LMSLayout>
  );
}
