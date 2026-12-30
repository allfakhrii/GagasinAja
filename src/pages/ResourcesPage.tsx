import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Download, FileText, Lock, Plus, Trash2, X } from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { LMSLayout } from '../components/LMSLayout';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { AnimatedTabs } from '../components/reactbits/AnimatedTabs';
import { cn } from '../utils/cn';

export function ResourcesPage() {
  const { currentUser, resources, isLmsUnlocked, saveResource, deleteResource } = useLMS();
  const [tab, setTab] = useState('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    resourceType: 'MODULE' as 'MODULE' | 'TEMPLATE',
    category: 'Strategi & Ideasi',
    description: '',
    fileUrl: 'https://linktr.ee/Gagasin.aja1',
    premiumOnly: true,
    durationMinutes: 30,
    formatType: 'DOCX',
  });

  if (!currentUser) return null;

  const canManage = currentUser.role === 'ADMIN' || currentUser.role === 'MENTOR';
  const filtered = resources.filter((r) => tab === 'ALL' || r.resourceType === tab);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    saveResource(form);
    setShowAdd(false);
    setForm({
      title: '',
      resourceType: 'MODULE',
      category: 'Strategi & Ideasi',
      description: '',
      fileUrl: 'https://linktr.ee/Gagasin.aja1',
      premiumOnly: true,
      durationMinutes: 30,
      formatType: 'DOCX',
    });
  };

  return (
    <LMSLayout
      title="Pusat Sumber Belajar LMS"
      subtitle="Modul bongkar strategi esai juara dan template naskah ilmiah siap unduh."
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <AnimatedTabs
            layoutId="resource-tabs"
            activeId={tab}
            onChange={setTab}
            tabs={[
              { id: 'ALL', label: 'Semua Materi', badge: resources.length },
              {
                id: 'MODULE',
                label: 'Modul Belajar',
                badge: resources.filter((r) => r.resourceType === 'MODULE').length,
              },
              {
                id: 'TEMPLATE',
                label: 'Template Esai',
                badge: resources.filter((r) => r.resourceType === 'TEMPLATE').length,
              },
            ]}
          />

          {canManage && (
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#1652D8] cursor-pointer sm:w-auto"
            >
              {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showAdd ? 'Tutup Form' : 'Tambah Modul / Template'}
            </button>
          )}
        </div>

        {showAdd && canManage && (
          <form onSubmit={handleAdd} className="rounded-[22px] border border-[#2563EB]/30 bg-white p-6">
            <h3 className="font-display text-base font-black text-[#0B2358]">Tambah Sumber Belajar Baru</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Judul Modul / Template"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <select
                value={form.resourceType}
                onChange={(e) =>
                  setForm({ ...form, resourceType: e.target.value as 'MODULE' | 'TEMPLATE' })
                }
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm font-bold"
              >
                <option value="MODULE">Modul Belajar</option>
                <option value="TEMPLATE">Template Esai</option>
              </select>
              <input
                required
                placeholder="Kategori (Contoh: Penulisan Ilmiah)"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <input
                type="url"
                required
                placeholder="URL File / Google Drive"
                value={form.fileUrl}
                onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Deskripsi materi"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-[#0B2358]">
                <input
                  type="checkbox"
                  checked={form.premiumOnly}
                  onChange={(e) => setForm({ ...form, premiumOnly: e.target.checked })}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Khusus Peserta Terverifikasi (Premium)
              </label>
            </div>
            <button
              type="submit"
              className="mt-4 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1652D8] cursor-pointer"
            >
              Simpan Materi
            </button>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((res) => {
            const locked = res.premiumOnly && currentUser.role === 'STUDENT' && !isLmsUnlocked;
            return (
              <SpotlightCard
                key={res.id}
                className={cn('flex flex-col justify-between p-5', locked && 'opacity-85')}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold',
                          res.resourceType === 'MODULE'
                            ? 'bg-[#EBF2FF] text-[#1652D8]'
                            : 'bg-[#E6F7F4] text-[#0B7A6B]'
                        )}
                      >
                        {res.resourceType === 'MODULE' ? (
                          <BookOpen className="h-3 w-3" />
                        ) : (
                          <FileText className="h-3 w-3" />
                        )}
                        {res.resourceType === 'MODULE' ? 'MODUL' : 'TEMPLATE'}
                      </span>
                      <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 text-[11px] font-bold text-[#52627A]">
                        {res.category}
                      </span>
                      {res.premiumOnly ? (
                        <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                          PREMIUM
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                          GRATIS
                        </span>
                      )}
                    </div>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => deleteResource(res.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-lg font-extrabold text-[#0B2358]">
                    {res.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#52627A]">{res.description}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF9] pt-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#52627A]">
                    {res.durationMinutes ? (
                      <>
                        <Clock className="h-3.5 w-3.5" /> {res.durationMinutes} menit baca
                      </>
                    ) : (
                      <>Format: {res.formatType || 'DOCX'}</>
                    )}
                  </span>

                  {locked ? (
                    <Link
                      to="/orders"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF3C7] px-3 py-1.5 font-extrabold text-[#92400E] hover:bg-[#FDE68A]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Buka via QRIS
                    </Link>
                  ) : (
                    <a
                      href={res.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-1.5 font-extrabold text-white transition hover:bg-[#1652D8]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Buka Materi
                    </a>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </LMSLayout>
  );
}
