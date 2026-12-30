import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { LMSLayout } from '../components/LMSLayout';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { AnimatedTabs } from '../components/reactbits/AnimatedTabs';
import { formatIDR } from '../utils/pricing';
import { cn } from '../utils/cn';

export function CompetitionsPage() {
  const { currentUser, competitions, toggleBookmark, saveCompetition, deleteCompetition } = useLMS();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('ALL');
  const [freeOnly, setFreeOnly] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    title: '',
    organizer: '',
    theme: '',
    targetLevel: 'MAHASISWA' as 'PELAJAR' | 'MAHASISWA' | 'UMUM',
    scopeLevel: 'NASIONAL' as 'NASIONAL' | 'INTERNASIONAL',
    fee: 0,
    deadline: '2027-05-01',
    officialUrl: 'https://www.instagram.com/gagasinaja/',
    description: '',
  });

  if (!currentUser) return null;

  const filtered = competitions.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.organizer.toLowerCase().includes(q) ||
      c.theme.toLowerCase().includes(q);
    const matchLevel = level === 'ALL' || c.targetLevel === level;
    const matchFree = !freeOnly || c.fee <= 0;
    return matchSearch && matchLevel && matchFree;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    saveCompetition(form);
    setShowAdd(false);
    setForm({
      title: '',
      organizer: '',
      theme: '',
      targetLevel: 'MAHASISWA',
      scopeLevel: 'NASIONAL',
      fee: 0,
      deadline: '2027-05-01',
      officialUrl: 'https://www.instagram.com/gagasinaja/',
      description: '',
    });
  };

  return (
    <LMSLayout
      title="Radar Info Lomba Esai"
      subtitle="Cari kompetisi esai nasional & internasional, filter jenjang, dan simpan lomba incaranmu."
    >
      <div className="space-y-6">
        {/* Filter Toolbar */}
        <div className="flex flex-col gap-3 rounded-[22px] border border-[#D5DFEE] bg-white p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:min-w-60 sm:flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul lomba, penyelenggara, atau tema..."
              className="w-full rounded-xl border border-[#D5DFEE] bg-[#FAF8F3] py-2.5 pr-4 pl-10 text-base focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <AnimatedTabs
            layoutId="comp-level-tabs"
            activeId={level}
            onChange={setLevel}
            tabs={[
              { id: 'ALL', label: 'Semua' },
              { id: 'PELAJAR', label: 'Pelajar' },
              { id: 'MAHASISWA', label: 'Mahasiswa' },
              { id: 'UMUM', label: 'Umum' },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFreeOnly((v) => !v)}
              className={cn(
                'flex-1 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold transition cursor-pointer sm:flex-none',
                freeOnly
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-[#D5DFEE] bg-[#FAF8F3] text-[#0B2358]'
              )}
            >
              {freeOnly ? '✓ Hanya Lomba Gratis' : 'Filter Gratis'}
            </button>

            {currentUser.role === 'ADMIN' && (
              <button
                type="button"
                onClick={() => setShowAdd((v) => !v)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#1652D8] cursor-pointer sm:flex-none"
              >
                {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {showAdd ? 'Tutup Form' : 'Tambah Lomba'}
              </button>
            )}
          </div>
        </div>

        {/* Admin Add Form */}
        {showAdd && currentUser.role === 'ADMIN' && (
          <form
            onSubmit={handleAdd}
            className="rounded-[22px] border border-[#2563EB]/30 bg-white p-6 shadow-sm"
          >
            <h3 className="font-display text-base font-black text-[#0B2358]">Tambah Info Lomba Baru</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Judul Kompetisi"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Penyelenggara (Contoh: BEM UI)"
                value={form.organizer}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Tema Utama"
                value={form.theme}
                onChange={(e) => setForm({ ...form, theme: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <select
                value={form.targetLevel}
                onChange={(e) =>
                  setForm({ ...form, targetLevel: e.target.value as 'PELAJAR' | 'MAHASISWA' | 'UMUM' })
                }
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm font-bold"
              >
                <option value="PELAJAR">Pelajar</option>
                <option value="MAHASISWA">Mahasiswa</option>
                <option value="UMUM">Umum</option>
              </select>
              <select
                value={form.scopeLevel}
                onChange={(e) =>
                  setForm({ ...form, scopeLevel: e.target.value as 'NASIONAL' | 'INTERNASIONAL' })
                }
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm font-bold"
              >
                <option value="NASIONAL">Nasional</option>
                <option value="INTERNASIONAL">Internasional</option>
              </select>
              <input
                type="number"
                min={0}
                placeholder="Biaya Pendaftaran (0 jika gratis)"
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: Number(e.target.value) || 0 })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <input
                type="url"
                required
                placeholder="URL Buku Panduan / Info Resmi"
                value={form.officialUrl}
                onChange={(e) => setForm({ ...form, officialUrl: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Deskripsi singkat kompetisi"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
            </div>
            <button
              type="submit"
              className="mt-4 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1652D8] cursor-pointer"
            >
              Simpan Kompetisi
            </button>
          </form>
        )}

        {/* List */}
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((comp) => {
            const bookmarked = currentUser.bookmarkedCompetitionIds.includes(comp.id);
            return (
              <SpotlightCard key={comp.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1652D8]">
                        {comp.targetLevel}
                      </span>
                      <span className="rounded-full bg-[#E6F7F4] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B7A6B]">
                        {comp.scopeLevel}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold',
                          comp.fee <= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-[#FAF8F3] text-[#52627A]'
                        )}
                      >
                        {comp.fee <= 0 ? 'GRATIS' : formatIDR(comp.fee)}
                      </span>
                    </div>

                    {currentUser.role === 'STUDENT' && (
                      <button
                        type="button"
                        onClick={() => toggleBookmark(comp.id)}
                        className={cn(
                          'rounded-xl p-2 transition cursor-pointer',
                          bookmarked
                            ? 'bg-[#FEF3C7] text-[#F59E0B]'
                            : 'bg-[#FAF8F3] text-[#52627A] hover:text-[#2563EB]'
                        )}
                        title={bookmarked ? 'Hapus dari bookmark' : 'Simpan lomba'}
                      >
                        {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    )}

                    {currentUser.role === 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => deleteCompetition(comp.id)}
                        className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="Hapus lomba"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-lg font-extrabold text-[#0B2358]">
                    {comp.title}
                  </h3>
                  <p className="text-xs font-bold text-[#2563EB]">{comp.organizer}</p>
                  <p className="mt-1 text-xs font-semibold text-[#0B7A6B]">Tema: {comp.theme}</p>
                  <p className="mt-2 text-sm text-[#52627A]">{comp.description}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF9] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0B2358]">
                    <Award className="h-4 w-4 text-[#F59E0B]" />
                    Deadline: {comp.deadline}
                  </span>
                  <a
                    href={comp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-extrabold text-[#2563EB] hover:underline"
                  >
                    Info Resmi <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </LMSLayout>
  );
}
