import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import type { Order, PackageCode, ParticipationMode, TeamMember } from '../types/lms';
import { LMSLayout } from '../components/LMSLayout';
import { QrisCard } from '../components/QrisCard';
import { AnimatedTabs } from '../components/reactbits/AnimatedTabs';
import { DEMO_RECEIPT_SVG } from '../data/seedData';
import {
  calculateMultiPackageTotal,
  calculateProofreadingPrice,
  formatIDR,
} from '../utils/pricing';
import { cn } from '../utils/cn';

export function OrdersPage() {
  const {
    currentUser,
    orders,
    mentors,
    pendingCheckout,
    createOrder,
    updateOrderProof,
    cancelPendingOrder,
    verifyOrder,
  } = useLMS();

  // Student checkout form state
  const [selectedPackages, setSelectedPackages] = useState<PackageCode[]>(
    pendingCheckout?.selectedPackages?.length ? pendingCheckout.selectedPackages : ['REGULER_BATCH']
  );
  const [proofPages, setProofPages] = useState<number>(pendingCheckout?.proofPages || 7);
  const [oneOnOneMode, setOneOnOneMode] = useState<ParticipationMode>(
    pendingCheckout?.oneOnOneMode || 'INDIVIDU'
  );
  const [promoCode, setPromoCode] = useState<string>(pendingCheckout?.promoCode || '');
  const [teamName, setTeamName] = useState('');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { name: currentUser?.fullName || '', institution: currentUser?.institution || '' },
    { name: '', institution: '' },
  ]);
  const [notes, setNotes] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState<string>('');
  const [proofFileName, setProofFileName] = useState<string>('');
  const [formMsg, setFormMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Admin state
  const [adminFilter, setAdminFilter] = useState('PENDING');
  const [selectedMentorByOrder, setSelectedMentorByOrder] = useState<Record<string, string>>({});
  const [rejectReasonByOrder, setRejectReasonByOrder] = useState<Record<string, string>>({});
  const [zoomedProof, setZoomedProof] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    if (pendingCheckout) {
      setSelectedPackages(pendingCheckout.selectedPackages);
      setProofPages(pendingCheckout.proofPages);
      setOneOnOneMode(pendingCheckout.oneOnOneMode);
      setPromoCode(pendingCheckout.promoCode);
    }
  }, [pendingCheckout]);

  if (!currentUser) return null;

  const calc = calculateMultiPackageTotal({
    selectedPackages,
    proofPages,
    oneOnOneMode,
    promoCode,
  });

  const togglePackage = (code: PackageCode) => {
    setSelectedPackages((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, replaceOrderId?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (replaceOrderId) {
        updateOrderProof(replaceOrderId, dataUrl, file.name);
        setFormMsg({ type: 'success', text: `Bukti pembayaran ${replaceOrderId} berhasil diperbarui!` });
      } else {
        setProofImageUrl(dataUrl);
        setProofFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);
    const cleanedMembers = teamMembers.filter((m) => m.name.trim());
    const res = createOrder({
      selectedPackages,
      proofPages,
      oneOnOneMode,
      promoCode,
      teamName: oneOnOneMode === 'TIM' ? teamName : undefined,
      teamMembers: oneOnOneMode === 'TIM' ? cleanedMembers : undefined,
      proofImageUrl,
      proofFileName: proofFileName || 'bukti-qris.png',
      notes,
    });
    if (!res.ok) {
      setFormMsg({ type: 'error', text: res.error || 'Gagal membuat pengajuan.' });
      return;
    }
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    setFormMsg({
      type: 'success',
      text: `Pengajuan ${res.order?.id} berhasil dikirim! Admin akan segera memeriksa bukti QRIS-mu dan meng-ACC akses LMS.`,
    });
    setProofImageUrl('');
    setProofFileName('');
    setNotes('');
  };

  const handleAdminAcc = (order: Order) => {
    const mentorId = selectedMentorByOrder[order.id] || mentors[0]?.id;
    verifyOrder({ orderId: order.id, decision: 'VERIFIED', mentorId });
    confetti({ particleCount: 85, spread: 70, origin: { y: 0.65 } });
  };

  const handleAdminReject = (order: Order) => {
    verifyOrder({
      orderId: order.id,
      decision: 'REJECTED',
      rejectionReason: rejectReasonByOrder[order.id],
    });
  };

  // ADMIN VERIFICATION VIEW
  if (currentUser.role === 'ADMIN') {
    const filtered = orders.filter((o) => {
      if (adminFilter === 'ALL') return true;
      return o.paymentStatus === adminFilter;
    });

    return (
      <LMSLayout
        title="Verifikasi & ACC Pembayaran QRIS"
        subtitle="Periksa bukti transfer QRIS peserta, tugaskan mentor, lalu klik ACC untuk membuka Payment Gate LMS."
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AnimatedTabs
              layoutId="admin-order-tabs"
              activeId={adminFilter}
              onChange={setAdminFilter}
              tabs={[
                {
                  id: 'PENDING',
                  label: 'Menunggu ACC',
                  badge: orders.filter((o) => o.paymentStatus === 'PENDING').length,
                },
                {
                  id: 'VERIFIED',
                  label: 'Sudah ACC (Aktif)',
                  badge: orders.filter((o) => o.paymentStatus === 'VERIFIED').length,
                },
                {
                  id: 'REJECTED',
                  label: 'Ditolak',
                  badge: orders.filter((o) => o.paymentStatus === 'REJECTED').length,
                },
                { id: 'ALL', label: 'Semua', badge: orders.length },
              ]}
            />
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#C5D3EA] bg-white p-12 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#0B7A6B]" />
              <h3 className="mt-3 font-display text-lg font-extrabold text-[#0B2358]">
                Tidak Ada Pesanan di Kategori Ini
              </h3>
              <p className="mt-1 text-sm text-[#52627A]">Semua antrean pada tab ini sudah ditangani.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((order) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[24px] border border-[#D5DFEE] bg-white p-5 shadow-xs sm:p-6"
                >
                  <div className="grid gap-6 lg:grid-cols-12">
                    {/* Proof thumbnail with zoom */}
                    <div className="lg:col-span-3">
                      <button
                        type="button"
                        onClick={() =>
                          setZoomedProof({
                            url: order.proofImageUrl,
                            title: `Bukti QRIS ${order.id} — ${order.studentName}`,
                          })
                        }
                        className="group relative block w-full overflow-hidden rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3] cursor-pointer"
                      >
                        <img
                          src={order.proofImageUrl}
                          alt={`Bukti bayar ${order.id}`}
                          className="h-52 w-full object-contain p-1.5 transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-[#0B2358]/0 transition group-hover:bg-[#0B2358]/40">
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B2358] opacity-0 shadow-md transition group-hover:opacity-100">
                            <ZoomIn className="h-3.5 w-3.5" /> Perbesar Bukti
                          </span>
                        </div>
                      </button>
                      <div className="mt-1.5 truncate text-center text-[11px] font-semibold text-[#52627A]">
                        {order.proofFileName}
                      </div>
                    </div>

                    {/* Order Info & Admin Action */}
                    <div className="flex flex-col justify-between lg:col-span-9">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-extrabold text-[#1652D8]">
                              {order.id}
                            </span>
                            <span
                              className={cn(
                                'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold',
                                order.paymentStatus === 'VERIFIED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : order.paymentStatus === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-700'
                              )}
                            >
                              {order.paymentStatus === 'VERIFIED'
                                ? 'DI-ACC (LMS AKTIF)'
                                : order.paymentStatus === 'PENDING'
                                ? 'MENUNGGU ACC'
                                : 'DITOLAK'}
                            </span>
                            <span className="rounded-full bg-[#F2F5FA] px-2.5 py-0.5 text-[11px] font-bold text-[#52627A]">
                              QRIS
                            </span>
                          </div>
                          <div className="font-display text-2xl font-black text-[#2563EB]">
                            {formatIDR(order.totalAmount)}
                          </div>
                        </div>

                        <div className="mt-2">
                          <h3 className="font-display text-lg font-extrabold text-[#0B2358]">
                            {order.studentName}{' '}
                            <span className="text-sm font-semibold text-[#52627A]">
                              ({order.studentInstitution || order.studentEmail})
                            </span>
                          </h3>
                          {order.teamName && (
                            <div className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#E6F7F4] px-2.5 py-1 text-xs font-bold text-[#0B7A6B]">
                              <Users className="h-3.5 w-3.5" />
                              Tim {order.teamName}: {order.teamMembers?.map((m) => m.name).join(', ')}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {order.items.map((it) => (
                            <span
                              key={it.id}
                              className="rounded-xl border border-[#D5DFEE] bg-[#FAF8F3] px-3 py-1.5 text-xs font-bold text-[#0B2358]"
                            >
                              {it.packageLabel} • {formatIDR(it.subtotal)}
                            </span>
                          ))}
                          {order.promoCode && (
                            <span className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700">
                              Promo {order.promoCode} (-{formatIDR(order.discountAmount)})
                            </span>
                          )}
                        </div>

                        {order.notes && (
                          <p className="mt-2.5 rounded-xl bg-[#F2F5FA] px-3.5 py-2 text-xs text-[#43536B]">
                            <strong>Catatan Peserta:</strong> {order.notes}
                          </p>
                        )}
                      </div>

                      {order.paymentStatus === 'PENDING' ? (
                        <div className="mt-5 rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3] p-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[11px] font-extrabold text-[#0B2358] uppercase">
                                Tugaskan Mentor Pendamping
                              </label>
                              <select
                                value={selectedMentorByOrder[order.id] || mentors[0]?.id || ''}
                                onChange={(e) =>
                                  setSelectedMentorByOrder((prev) => ({
                                    ...prev,
                                    [order.id]: e.target.value,
                                  }))
                                }
                                className="w-full rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs font-bold text-[#0B2358]"
                              >
                                {mentors.map((m) => (
                                  <option key={m.id} value={m.id}>
                                    {m.fullName} ({m.expertiseTags?.slice(0, 2).join(', ')})
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-extrabold text-[#52627A] uppercase">
                                Alasan Jika Menolak (Opsional)
                              </label>
                              <input
                                type="text"
                                value={rejectReasonByOrder[order.id] || ''}
                                onChange={(e) =>
                                  setRejectReasonByOrder((prev) => ({
                                    ...prev,
                                    [order.id]: e.target.value,
                                  }))
                                }
                                placeholder="Contoh: Nominal QRIS kurang / foto buram"
                                className="w-full rounded-xl border border-[#C5D3EA] bg-white px-3 py-2 text-xs font-medium text-[#0B2358]"
                              />
                            </div>
                          </div>

                          <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleAdminAcc(order)}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B7A6B] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#085F53] cursor-pointer sm:w-auto"
                            >
                              <ShieldCheck className="h-4 w-4" />
                              ACC Pembayaran &amp; Buka Akses LMS
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdminReject(order)}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 cursor-pointer sm:w-auto"
                            >
                              <XCircle className="h-4 w-4" />
                              Tolak Bukti
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF9] pt-3 text-xs text-[#52627A]">
                          <span>
                            Diproses oleh <strong>{order.verifiedBy || 'Admin'}</strong>
                            {order.assignedMentorName && (
                              <> • Mentor: <strong className="text-[#0B7A6B]">{order.assignedMentorName}</strong></>
                            )}
                          </span>
                          {order.rejectionReason && (
                            <span className="font-bold text-rose-600">Alasan: {order.rejectionReason}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Lightbox Zoom Modal */}
        <AnimatePresence>
          {zoomedProof && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setZoomedProof(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2358]/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.94 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.94 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-sm font-extrabold text-[#0B2358]">
                    {zoomedProof.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setZoomedProof(null)}
                    className="rounded-xl bg-[#F2F5FA] p-2 text-[#0B2358] hover:bg-rose-100 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={zoomedProof.url}
                  alt={zoomedProof.title}
                  className="max-h-[75vh] w-full rounded-2xl object-contain"
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </LMSLayout>
    );
  }

  // STUDENT (AND MENTOR READ-ONLY) VIEW
  const myOrders = orders.filter((o) => o.studentId === currentUser.id);
  const proofInfo = calculateProofreadingPrice(proofPages);

  return (
    <LMSLayout
      title="Pengajuan Paket Langganan & Pembayaran QRIS"
      subtitle="Pilih 1–3 paket sekaligus, scan QRIS resmi Gagasin.Aja, lalu unggah bukti bayar untuk di-ACC Admin."
    >
      <div className="space-y-8">
        {formMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'rounded-2xl border px-5 py-4 text-sm font-bold',
              formMsg.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            )}
          >
            {formMsg.text}
          </motion.div>
        )}

        {/* Checkout Multi-Paket + QRIS (Mobile: 1. Paket -> 2. QRIS -> 3. Upload; Desktop: 2 kolom) */}
        <form onSubmit={handleSubmitOrder} className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Step 1: Select Packages */}
          <div className="rounded-[24px] border border-[#D5DFEE] bg-white p-4 sm:p-6 lg:col-span-7">
            <h2 className="font-display text-base font-black text-[#0B2358] sm:text-lg">
              1. Pilih Paket Layanan (Bisa Multi-Paket)
            </h2>

            <div className="mt-4 space-y-3">
              {/* 01 Proofreading */}
              <div
                className={cn(
                  'rounded-2xl border-2 p-3.5 transition sm:p-4',
                  selectedPackages.includes('PROOFREADING')
                    ? 'border-[#2563EB] bg-[#EBF2FF]/45'
                    : 'border-[#E4ECF8] bg-[#FAF8F3]'
                )}
              >
                <label className="flex cursor-pointer items-start justify-between gap-2.5 sm:items-center sm:gap-3">
                  <span className="flex items-start gap-2.5 sm:items-center sm:gap-3">
                    <input
                      type="checkbox"
                      checked={selectedPackages.includes('PROOFREADING')}
                      onChange={() => togglePackage('PROOFREADING')}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#2563EB] sm:mt-0"
                    />
                    <div>
                      <div className="font-display text-sm font-extrabold text-[#0B2358]">
                        01. Proofreading Naskah (1x Revisi)
                      </div>
                      <div className="text-xs text-[#52627A]">{proofInfo.tierLabel}</div>
                    </div>
                  </span>
                  <span className="shrink-0 font-display text-sm font-black text-[#2563EB] sm:text-base">
                    {formatIDR(proofInfo.price)}
                  </span>
                </label>

                {selectedPackages.includes('PROOFREADING') && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#D5DFEE] pt-3">
                    <label className="text-xs font-bold text-[#0B2358]">Jumlah Halaman:</label>
                    <input
                      type="range"
                      min={1}
                      max={35}
                      value={Math.min(35, proofPages)}
                      onChange={(e) => setProofPages(Number(e.target.value))}
                      className="min-w-32 flex-1 accent-[#2563EB]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={proofPages}
                      onChange={(e) => setProofPages(Math.max(1, Number(e.target.value) || 1))}
                      className="w-18 rounded-lg border border-[#C5D3EA] bg-white px-2.5 py-1 text-xs font-extrabold"
                    />
                  </div>
                )}
              </div>

              {/* 02 Kelas Reguler */}
              <label
                className={cn(
                  'flex cursor-pointer items-start justify-between gap-2.5 rounded-2xl border-2 p-3.5 transition sm:items-center sm:gap-3 sm:p-4',
                  selectedPackages.includes('REGULER_BATCH')
                    ? 'border-[#F59E0B] bg-[#FEF3C7]/45'
                    : 'border-[#E4ECF8] bg-[#FAF8F3]'
                )}
              >
                <span className="flex items-start gap-2.5 sm:items-center sm:gap-3">
                  <input
                    type="checkbox"
                    checked={selectedPackages.includes('REGULER_BATCH')}
                    onChange={() => togglePackage('REGULER_BATCH')}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#F59E0B] sm:mt-0"
                  />
                  <div>
                    <div className="font-display text-sm font-extrabold text-[#0B2358]">
                      02. Kelas Reguler Mentoring / Batch
                    </div>
                    <div className="text-xs text-[#52627A]">
                      Materi terstruktur, tugas submission, forum kelas lifetime &amp; Lounge Pejuang
                    </div>
                  </div>
                </span>
                <span className="shrink-0 font-display text-sm font-black text-[#92400E] sm:text-base">
                  Rp20.000
                </span>
              </label>

              {/* 03 One on One */}
              <div
                className={cn(
                  'rounded-2xl border-2 p-3.5 transition sm:p-4',
                  selectedPackages.includes('ONE_ON_ONE')
                    ? 'border-[#0B7A6B] bg-[#E6F7F4]/55'
                    : 'border-[#E4ECF8] bg-[#FAF8F3]'
                )}
              >
                <label className="flex cursor-pointer items-start justify-between gap-2.5 sm:items-center sm:gap-3">
                  <span className="flex items-start gap-2.5 sm:items-center sm:gap-3">
                    <input
                      type="checkbox"
                      checked={selectedPackages.includes('ONE_ON_ONE')}
                      onChange={() => togglePackage('ONE_ON_ONE')}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#0B7A6B] sm:mt-0"
                    />
                    <div>
                      <div className="font-display text-sm font-extrabold text-[#0B2358]">
                        03. Kelas One on One Intensif
                      </div>
                      <div className="text-xs text-[#52627A]">
                        3x sesi @1 jam, timeline submission, 2x proofreading &amp; Room Chat Privat Mentor
                      </div>
                    </div>
                  </span>
                  <span className="shrink-0 font-display text-sm font-black text-[#0B7A6B] sm:text-base">
                    {oneOnOneMode === 'TIM' ? 'Rp80.000' : 'Rp65.000'}
                  </span>
                </label>

                {selectedPackages.includes('ONE_ON_ONE') && (
                  <div className="mt-3 space-y-3 border-t border-[#C6E8E2] pt-3">
                    <div className="flex gap-2">
                      {(['INDIVIDU', 'TIM'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setOneOnOneMode(mode)}
                          className={cn(
                            'flex-1 rounded-xl border px-2.5 py-2 text-xs font-extrabold transition cursor-pointer sm:px-3',
                            oneOnOneMode === mode
                              ? 'border-[#0B7A6B] bg-[#0B7A6B] text-white'
                              : 'border-[#D5DFEE] bg-white text-[#0B2358]'
                          )}
                        >
                          {mode === 'INDIVIDU' ? 'Individu — Rp65rb' : 'Tim — Rp80rb'}
                        </button>
                      ))}
                    </div>

                    {oneOnOneMode === 'TIM' && (
                      <div className="space-y-2.5 rounded-xl bg-white p-3 ring-1 ring-[#D5DFEE] sm:p-3.5">
                        <input
                          type="text"
                          required
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          placeholder="Nama Tim Lomba (Contoh: Tim Garuda Inovasi)"
                          className="w-full rounded-lg border border-[#C5D3EA] px-3 py-2 text-xs font-bold"
                        />
                        {teamMembers.map((m, idx) => (
                          <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={m.name}
                              onChange={(e) =>
                                setTeamMembers((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, name: e.target.value } : item
                                  )
                                )
                              }
                              placeholder={`Nama Anggota ${idx + 1}`}
                              className="rounded-lg border border-[#C5D3EA] px-2.5 py-2 text-xs"
                            />
                            <input
                              type="text"
                              value={m.institution}
                              onChange={(e) =>
                                setTeamMembers((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, institution: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Sekolah / Kampus"
                              className="rounded-lg border border-[#C5D3EA] px-2.5 py-2 text-xs"
                            />
                          </div>
                        ))}
                        {teamMembers.length < 3 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTeamMembers((prev) => [...prev, { name: '', institution: '' }])
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0B7A6B] hover:underline cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" /> Tambah Anggota Ke-3
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Promo & Notes */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B2358]">
                  Kode Promo (PEJUANG10 / GAGASIN5K)
                </label>
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Opsional"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm font-bold uppercase focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-xs"
                />
                {calc.promoNote && (
                  <span className="mt-1 inline-block text-[11px] font-bold text-[#0B7A6B]">
                    ✓ {calc.promoNote}
                  </span>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B2358]">
                  Target Lomba / Catatan
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Persiapan lomba esai UGM bulan depan"
                  className="w-full rounded-xl border border-[#C5D3EA] bg-[#FAF8F3] px-3.5 py-2.5 text-sm font-medium focus:border-[#2563EB] focus:bg-white focus:outline-none sm:text-xs"
                />
              </div>
            </div>
          </div>

          {/* Right Column (Desktop) / Step 2 (Mobile): Live QRIS Card & Invoice Summary */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-5 lg:row-span-2">
            <QrisCard amount={calc.finalTotal} />

            <div className="rounded-[22px] border border-[#D5DFEE] bg-white p-4 sm:p-5">
              <h3 className="font-display text-sm font-extrabold text-[#0B2358] uppercase">
                Rincian Tagihan
              </h3>
              <div className="mt-3 space-y-2 text-sm">
                {calc.items.map((it) => (
                  <div key={it.packageCode} className="flex justify-between gap-2 text-[#43536B]">
                    <span>{it.packageLabel}</span>
                    <span className="shrink-0 font-bold text-[#0B2358]">{formatIDR(it.subtotal)}</span>
                  </div>
                ))}
                {calc.discountAmount > 0 && (
                  <div className="flex justify-between gap-2 font-bold text-[#0B7A6B]">
                    <span>Diskon ({calc.promoApplied})</span>
                    <span className="shrink-0">-{formatIDR(calc.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E6EEF9] pt-2.5 font-display text-lg font-black text-[#2563EB]">
                  <span>Total QRIS</span>
                  <span>{formatIDR(calc.finalTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 (Desktop) / Step 3 (Mobile): Upload Bukti Pembayaran QRIS */}
          <div className="rounded-[24px] border border-[#D5DFEE] bg-white p-4 sm:p-6 lg:col-span-7">
            <h2 className="font-display text-base font-black text-[#0B2358] sm:text-lg">
              2. Unggah Bukti Pembayaran QRIS
            </h2>
            <p className="mt-1 text-xs text-[#52627A]">
              Setelah scan QRIS, unggah screenshot bukti berhasil agar Admin dapat meng-ACC akunmu.
            </p>

            <div className="mt-4">
              {proofImageUrl ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#D5DFEE] bg-[#FAF8F3] p-4 sm:flex-row">
                  <img
                    src={proofImageUrl}
                    alt="Pratinjau bukti bayar"
                    className="h-32 w-28 rounded-xl border border-[#D5DFEE] object-cover"
                  />
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      <Check className="h-3 w-3" /> Bukti Siap Dikirim
                    </div>
                    <div className="mt-1.5 truncate text-sm font-bold text-[#0B2358]">
                      {proofFileName}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProofImageUrl('');
                        setProofFileName('');
                      }}
                      className="mt-2 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Hapus &amp; ganti gambar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C5D3EA] bg-[#FAF8F3] p-6 text-center transition hover:border-[#2563EB] hover:bg-[#EBF2FF]/40 sm:p-7">
                    <Upload className="h-8 w-8 text-[#2563EB]" />
                    <span className="mt-2 font-display text-sm font-extrabold text-[#0B2358]">
                      Klik untuk pilih foto bukti bayar QRIS
                    </span>
                    <span className="mt-0.5 text-xs text-[#52627A]">
                      Format JPG, PNG, atau WEBP
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e)}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setProofImageUrl(DEMO_RECEIPT_SVG);
                      setProofFileName(`bukti-qris-${Date.now().toString().slice(-4)}.png`);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EBF2FF] px-3.5 py-2.5 text-xs font-extrabold text-[#1652D8] transition hover:bg-blue-100 cursor-pointer sm:w-auto sm:py-2"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    Gunakan Contoh Struk QRIS Demo (tes cepat)
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={calc.finalTotal <= 0}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2563EB] px-4 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-600/20 transition hover:bg-[#1652D8] disabled:opacity-50 cursor-pointer"
            >
              <QrCode className="h-4 w-4 shrink-0" />
              Ajukan Langganan ({formatIDR(calc.finalTotal)})
            </button>
          </div>
        </form>

        {/* Order History */}
        <div className="rounded-[24px] border border-[#D5DFEE] bg-white p-4 sm:p-6">
          <h2 className="font-display text-lg font-black text-[#0B2358]">
            Riwayat Pengajuan &amp; Status ACC
          </h2>
          {myOrders.length === 0 ? (
            <p className="mt-3 text-sm text-[#52627A]">Belum ada pengajuan pesanan.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {myOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E4ECF8] bg-[#FAF8F3] p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={order.proofImageUrl}
                      alt={order.id}
                      className="h-16 w-14 shrink-0 rounded-xl border border-[#D5DFEE] object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-[#1652D8]">
                          {order.id}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold',
                            order.paymentStatus === 'VERIFIED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.paymentStatus === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-700'
                          )}
                        >
                          {order.paymentStatus === 'VERIFIED' ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> DI-ACC • LMS AKTIF
                            </>
                          ) : order.paymentStatus === 'PENDING' ? (
                            <>
                              <Clock className="h-3 w-3" /> MENUNGGU ACC ADMIN
                            </>
                          ) : (
                            'DITOLAK • UNGGAH ULANG'
                          )}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-[#0B2358]">
                        {order.items.map((i) => i.packageLabel).join(' + ')}
                      </div>
                      <div className="text-xs text-[#52627A]">
                        Total: <strong>{formatIDR(order.totalAmount)}</strong>
                        {order.assignedMentorName && (
                          <> • Mentor: <strong className="text-[#0B7A6B]">{order.assignedMentorName}</strong></>
                        )}
                      </div>
                      {order.rejectionReason && (
                        <div className="mt-1 text-xs font-bold text-rose-600">
                          Catatan Admin: {order.rejectionReason}
                        </div>
                      )}
                    </div>
                  </div>

                  {order.paymentStatus !== 'VERIFIED' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5DFEE] bg-white px-3 py-2 text-xs font-bold text-[#0B2358] hover:border-[#2563EB]">
                        <ImageIcon className="h-3.5 w-3.5 text-[#2563EB]" />
                        Ganti Bukti
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, order.id)}
                          className="hidden"
                        />
                      </label>
                      {order.paymentStatus === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => cancelPendingOrder(order.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Batalkan
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </LMSLayout>
  );
}
