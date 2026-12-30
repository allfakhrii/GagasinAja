import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileEdit,
  History,
  Plus,
  Send,
  Star,
  X,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import type { PackageCode } from '../types/lms';
import { LMSLayout } from '../components/LMSLayout';
import { PaymentGate } from '../components/PaymentGate';
import { cn } from '../utils/cn';

export function SubmissionsPage() {
  const {
    currentUser,
    isLmsUnlocked,
    activePackages,
    submissions,
    competitions,
    createSubmission,
    reviewSubmission,
    submitRevision,
  } = useLMS();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [draftUrl, setDraftUrl] = useState('');
  const [pageCount, setPageCount] = useState(7);
  const [competitionId, setCompetitionId] = useState('');
  const [submissionType, setSubmissionType] = useState<PackageCode>(
    activePackages.includes('ONE_ON_ONE') ? 'ONE_ON_ONE' : 'PROOFREADING'
  );

  // Revision inline state
  const [revisingId, setRevisingId] = useState<string | null>(null);
  const [revUrl, setRevUrl] = useState('');
  const [revNote, setRevNote] = useState('');
  const [revPages, setRevPages] = useState(8);
  const [revError, setRevError] = useState<string | null>(null);

  // Mentor review inline state
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [score, setScore] = useState(85);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [reviewedFileUrl, setReviewedFileUrl] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'PERLU_REVISI' | 'SIAP_SUBMIT'>('PERLU_REVISI');

  if (!currentUser) return null;

  if (currentUser.role === 'STUDENT' && !isLmsUnlocked) {
    return (
      <LMSLayout
        title="Ruang Esai & Proofreading"
        subtitle="Unggah draf naskah, pantau skor review mentor, dan kirim revisi."
      >
        <PaymentGate featureName="Ruang Esai & Kuota Revisi" />
      </LMSLayout>
    );
  }

  const visibleSubmissions =
    currentUser.role === 'STUDENT'
      ? submissions.filter((s) => s.studentId === currentUser.id)
      : submissions;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createSubmission({
      title,
      draftUrl,
      pageCount,
      competitionId: competitionId || undefined,
      submissionType,
    });
    setTitle('');
    setDraftUrl('');
    setPageCount(7);
    setShowCreate(false);
  };

  const handleRevisionSubmit = (e: React.FormEvent, subId: string) => {
    e.preventDefault();
    setRevError(null);
    const res = submitRevision({
      submissionId: subId,
      draftUrl: revUrl,
      note: revNote,
      pageCount: revPages,
    });
    if (!res.ok) {
      setRevError(res.error || 'Kuota revisi habis.');
      return;
    }
    setRevisingId(null);
    setRevUrl('');
    setRevNote('');
  };

  const handleReviewSubmit = (e: React.FormEvent, subId: string) => {
    e.preventDefault();
    reviewSubmission({
      submissionId: subId,
      score,
      feedbackNotes,
      reviewedFileUrl,
      status: reviewStatus,
    });
    setReviewingId(null);
    setFeedbackNotes('');
    setReviewedFileUrl('');
  };

  return (
    <LMSLayout
      title="Ruang Esai, Review & Kuota Revisi"
      subtitle={
        currentUser.role === 'STUDENT'
          ? 'Unggah tautan draf Google Docs / Word untuk dikoreksi mentor & pantau sisa kuota revisimu.'
          : 'Tinjau draf esai peserta, berikan skor penilaian, catatan revisi, dan status kesiapan submit.'
      }
    >
      <div className="space-y-6">
        {currentUser.role === 'STUDENT' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#1652D8] cursor-pointer sm:w-auto"
            >
              {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showCreate ? 'Tutup Form' : 'Unggah Draf Esai Baru'}
            </button>
          </div>
        )}

        {showCreate && currentUser.role === 'STUDENT' && (
          <form onSubmit={handleCreate} className="rounded-[22px] border border-[#2563EB]/30 bg-white p-4 sm:p-6">
            <h3 className="font-display text-base font-black text-[#0B2358]">Kirim Draf Esai ke Mentor</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Judul Esai"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <input
                type="url"
                required
                placeholder="Tautan Google Docs / Drive Draf (pastikan akses Commenter/Editor)"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                className="rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <div>
                <label className="mb-1 block text-xs font-bold text-[#52627A]">Jumlah Halaman</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={pageCount}
                  onChange={(e) => setPageCount(Number(e.target.value) || 1)}
                  className="w-full rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#52627A]">Jenis Layanan</label>
                <select
                  value={submissionType}
                  onChange={(e) => setSubmissionType(e.target.value as PackageCode)}
                  className="w-full rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm font-bold"
                >
                  <option value="PROOFREADING">Proofreading (Kuota 1x Revisi)</option>
                  <option value="REGULER_BATCH">Tugas Kelas Reguler (Kuota 1x Revisi)</option>
                  <option value="ONE_ON_ONE">One on One (Kuota 2x Proofreading/Revisi)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#52627A]">Target Lomba (Opsional)</label>
                <select
                  value={competitionId}
                  onChange={(e) => setCompetitionId(e.target.value)}
                  className="w-full rounded-xl border border-[#C5D3EA] px-3.5 py-2.5 text-sm"
                >
                  <option value="">-- Pilih Lomba --</option>
                  {competitions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (DL: {c.deadline})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1652D8] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Kirim Draf untuk Review
            </button>
          </form>
        )}

        {visibleSubmissions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#C5D3EA] bg-white p-12 text-center">
            <FileEdit className="mx-auto h-10 w-10 text-[#2563EB]" />
            <h3 className="mt-3 font-display text-lg font-extrabold text-[#0B2358]">
              Belum Ada Draf Esai
            </h3>
            <p className="mt-1 text-sm text-[#52627A]">
              Klik tombol &ldquo;Unggah Draf Esai Baru&rdquo; untuk memulai proofreading bersama mentor.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {visibleSubmissions.map((sub) => (
              <div key={sub.id} className="rounded-[24px] border border-[#D5DFEE] bg-white p-4 shadow-xs sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#52627A]">{sub.id}</span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold',
                          sub.status === 'SIAP_SUBMIT'
                            ? 'bg-emerald-100 text-emerald-800'
                            : sub.status === 'PERLU_REVISI'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#EBF2FF] text-[#1652D8]'
                        )}
                      >
                        {sub.status.replaceAll('_', ' ')}
                      </span>
                      <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 text-[11px] font-bold text-[#0B2358] ring-1 ring-[#D5DFEE]">
                        {sub.pageCount} hal • Sisa Revisi: {sub.remainingRevisions}/{sub.maxRevisions}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-extrabold text-[#0B2358] sm:text-lg">
                      {sub.title}
                    </h3>
                    <p className="text-xs text-[#52627A]">
                      Penulis: <strong className="text-[#0B2358]">{sub.studentName}</strong> • Paket:{' '}
                      {sub.submissionType.replaceAll('_', ' ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={sub.draftUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D5DFEE] bg-[#FAF8F3] px-3.5 py-2 text-xs font-extrabold text-[#0B2358] hover:border-[#2563EB] sm:flex-none"
                    >
                      Buka Draf <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    {currentUser.role === 'STUDENT' && sub.remainingRevisions > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRevisingId(revisingId === sub.id ? null : sub.id);
                          setRevUrl(sub.draftUrl);
                          setRevPages(sub.pageCount);
                          setRevError(null);
                        }}
                        className="flex-1 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1652D8] cursor-pointer sm:flex-none"
                      >
                        Kirim Revisi ({sub.remainingRevisions})
                      </button>
                    )}

                    {(currentUser.role === 'MENTOR' || currentUser.role === 'ADMIN') && (
                      <button
                        type="button"
                        onClick={() => setReviewingId(reviewingId === sub.id ? null : sub.id)}
                        className="flex-1 rounded-xl bg-[#0B7A6B] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#085F53] cursor-pointer sm:flex-none"
                      >
                        Beri Skor &amp; Review
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Student Revision Form */}
                {revisingId === sub.id && (
                  <form
                    onSubmit={(e) => handleRevisionSubmit(e, sub.id)}
                    className="mt-4 rounded-2xl border border-[#2563EB]/30 bg-[#EBF2FF]/45 p-4"
                  >
                    <h4 className="font-display text-sm font-extrabold text-[#0B2358]">
                      Ajukan Draf Revisi (Mengurangi 1 Kuota Revisi)
                    </h4>
                    {revError && <p className="mt-1 text-xs font-bold text-rose-600">{revError}</p>}
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="url"
                        required
                        value={revUrl}
                        onChange={(e) => setRevUrl(e.target.value)}
                        placeholder="URL Draf Terbaru"
                        className="rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs sm:col-span-2"
                      />
                      <input
                        type="number"
                        min={1}
                        value={revPages}
                        onChange={(e) => setRevPages(Number(e.target.value) || 1)}
                        placeholder="Halaman"
                        className="rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs font-bold"
                      />
                      <input
                        required
                        value={revNote}
                        onChange={(e) => setRevNote(e.target.value)}
                        placeholder="Ringkasan perubahan yang sudah diperbaiki"
                        className="rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs sm:col-span-3"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mt-3 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                    >
                      Kirim Revisi Sekarang
                    </button>
                  </form>
                )}

                {/* Inline Mentor Review Form */}
                {reviewingId === sub.id && (
                  <form
                    onSubmit={(e) => handleReviewSubmit(e, sub.id)}
                    className="mt-4 rounded-2xl border border-[#0B7A6B]/30 bg-[#E6F7F4]/60 p-4"
                  >
                    <h4 className="font-display text-sm font-extrabold text-[#0B7A6B]">
                      Form Review &amp; Penilaian Mentor
                    </h4>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold">Skor (0–100)</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={score}
                          onChange={(e) => setScore(Number(e.target.value) || 0)}
                          className="w-full rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs font-extrabold"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold">Keputusan Status</label>
                        <select
                          value={reviewStatus}
                          onChange={(e) =>
                            setReviewStatus(e.target.value as 'PERLU_REVISI' | 'SIAP_SUBMIT')
                          }
                          className="w-full rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs font-bold"
                        >
                          <option value="PERLU_REVISI">Perlu Revisi</option>
                          <option value="SIAP_SUBMIT">Siap Submit Lomba</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold">Link File Koreksi (Opsional)</label>
                        <input
                          type="url"
                          value={reviewedFileUrl}
                          onChange={(e) => setReviewedFileUrl(e.target.value)}
                          placeholder="https://docs.google.com/..."
                          className="w-full rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <textarea
                        required
                        rows={3}
                        value={feedbackNotes}
                        onChange={(e) => setFeedbackNotes(e.target.value)}
                        placeholder="Tuliskan evaluasi ketajaman masalah, struktur gagasan, data, dan EYD..."
                        className="rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs sm:col-span-3"
                      />
                    </div>
                    <button
                      type="submit"
                      className="mt-3 rounded-xl bg-[#0B7A6B] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                    >
                      Simpan Review Mentor
                    </button>
                  </form>
                )}

                {/* Reviews & Revision History */}
                <div className="mt-5 grid gap-4 border-t border-[#E6EEF9] pt-4 lg:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B2358]">
                      <Star className="h-3.5 w-3.5 text-[#F59E0B]" />
                      Catatan Review Mentor ({sub.reviews.length})
                    </div>
                    {sub.reviews.length === 0 ? (
                      <p className="mt-2 text-xs text-[#52627A]">Menunggu penilaian mentor...</p>
                    ) : (
                      <div className="mt-2 space-y-2.5">
                        {sub.reviews.map((rev) => (
                          <div key={rev.id} className="rounded-xl bg-[#FAF8F3] p-3 text-xs">
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-[#0B2358]">{rev.mentorName}</span>
                              <span className="rounded-lg bg-[#2563EB] px-2 py-0.5 text-white">
                                Skor {rev.score}/100
                              </span>
                            </div>
                            <p className="mt-1.5 leading-relaxed text-[#43536B]">{rev.feedbackNotes}</p>
                            {rev.reviewedFileUrl && (
                              <a
                                href={rev.reviewedFileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1.5 inline-flex items-center gap-1 font-bold text-[#0B7A6B] hover:underline"
                              >
                                Buka Dokumen Koreksi <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B2358]">
                      <History className="h-3.5 w-3.5 text-[#2563EB]" />
                      Log Versi &amp; Revisi ({sub.revisionLogs.length})
                    </div>
                    <div className="mt-2 space-y-2">
                      {sub.revisionLogs.map((log) => (
                        <div key={log.version} className="flex items-start gap-2.5 rounded-xl bg-[#F2F5FA] p-3 text-xs">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B7A6B]" />
                          <div>
                            <div className="font-bold text-[#0B2358]">
                              Versi #{log.version} • {log.pageCount} halaman
                            </div>
                            <div className="text-[#52627A]">{log.note}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </LMSLayout>
  );
}
