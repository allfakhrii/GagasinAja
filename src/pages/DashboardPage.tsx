import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  Lock,
  MessageCircle,
  QrCode,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { LMSLayout } from '../components/LMSLayout';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { formatIDR } from '../utils/pricing';
import { cn } from '../utils/cn';

export function DashboardPage() {
  const {
    currentUser,
    orders,
    submissions,
    mentorships,
    competitions,
    resources,
    users,
    isLmsUnlocked,
    activePackages,
    pendingOrdersCount,
    toggleUserActive,
  } = useLMS();

  if (!currentUser) return null;

  // STUDENT VIEW
  if (currentUser.role === 'STUDENT') {
    const myOrders = orders.filter((o) => o.studentId === currentUser.id);
    const mySubmissions = submissions.filter((s) => s.studentId === currentUser.id);
    const myPrograms = mentorships.filter((m) => m.studentId === currentUser.id);
    const activeProgram = myPrograms[0];
    const completedMilestones = activeProgram
      ? activeProgram.milestones.filter((m) => m.isCompleted).length
      : 0;
    const totalMilestones = activeProgram ? activeProgram.milestones.length : 0;
    const progressPct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
    const pendingOrder = myOrders.find((o) => o.paymentStatus === 'PENDING');

    return (
      <LMSLayout
        title={`Halo, ${currentUser.fullName}!`}
        subtitle={`${currentUser.educationLevel || 'Peserta'} • ${currentUser.institution || 'Pejuang Esai Gagasin.Aja'}`}
      >
        <div className="space-y-6">
          {/* Status Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'rounded-[24px] p-6 text-white shadow-lg',
              isLmsUnlocked
                ? 'bg-gradient-to-r from-[#0B2358] via-[#1652D8] to-[#0B7A6B]'
                : 'bg-gradient-to-r from-[#0B2358] to-[#1E3A8A]'
            )}
          >
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
              <div>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold',
                    isLmsUnlocked ? 'bg-emerald-400/20 text-emerald-200' : 'bg-[#F5B71A]/20 text-[#F5B71A]'
                  )}
                >
                  {isLmsUnlocked ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> AKSES LMS AKTIF &amp; TERVERIFIKASI
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> AKSES LMS BELUM AKTIF
                    </>
                  )}
                </span>
                <h2 className="mt-3 font-display text-2xl font-black">
                  {isLmsUnlocked
                    ? 'Siap Tuntaskan Karya Esai Juaramu!'
                    : pendingOrder
                    ? 'Bukti Pembayaran QRIS Sedang Diverifikasi Admin'
                    : 'Aktifkan Langgananmu via QRIS Sekarang'}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-blue-100">
                  {isLmsUnlocked
                    ? `Paket aktif: ${activePackages.join(', ').replaceAll('_', ' ')}. Akses modul premium, ruang esai, timeline mentoring, dan room chat mentor sudah terbuka penuh.`
                    : pendingOrder
                    ? `Pesanan ${pendingOrder.id} (${formatIDR(pendingOrder.totalAmount)}) sedang menunggu ACC Admin. Kamu juga bisa pindah peran ke Admin lewat tombol "Ganti Peran Demo" di pojok kanan atas untuk langsung mengetes proses ACC!`
                    : 'Pilih paket layanan mulai Rp20.000, bayar via QRIS, lalu upload bukti bayar agar Admin segera mengaktifkan ruang belajarmu.'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2.5">
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F5B71A] px-5 py-3 text-sm font-black text-[#0B2358] shadow-sm transition hover:bg-[#e8ab14]"
                >
                  <QrCode className="h-4 w-4" />
                  {isLmsUnlocked ? 'Tambah Paket' : pendingOrder ? 'Lihat Status QRIS' : 'Bayar QRIS Sekarang'}
                </Link>
                {isLmsUnlocked && (
                  <Link
                    to="/chat"
                    className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/25"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat Mentor
                  </Link>
                )}
              </div>
            </div>
          </motion.div>

          {/* Metrics Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Paket Aktif</span>
                <ShieldCheck className="h-4 w-4 text-[#0B7A6B]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#0B2358]">
                {activePackages.length}
              </div>
              <div className="mt-1 text-xs text-[#52627A]">
                {myOrders.length} total pengajuan order
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Progress Timeline</span>
                <CalendarClock className="h-4 w-4 text-[#2563EB]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#2563EB]">
                {progressPct}%
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EBF2FF]">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Draf Esai Dikirim</span>
                <FileEdit className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#0B2358]">
                {mySubmissions.length}
              </div>
              <div className="mt-1 text-xs text-[#52627A]">
                {mySubmissions.reduce((acc, s) => acc + s.remainingRevisions, 0)} kuota revisi tersisa
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Lomba Di-Bookmark</span>
                <Award className="h-4 w-4 text-[#F43F5E]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#0B2358]">
                {currentUser.bookmarkedCompetitionIds.length}
              </div>
              <div className="mt-1 text-xs text-[#52627A]">
                Dari {competitions.length} lomba terbuka
              </div>
            </SpotlightCard>
          </div>

          {/* Quick Shortcuts & Upcoming */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-[22px] border border-[#D5DFEE] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-[#0B2358]">
                    Pintasan Ruang Belajar
                  </h3>
                  <span className="text-xs font-bold text-[#52627A]">GAGAS. BAHAS. TUNTAS.</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      to: '/resources',
                      title: 'Modul & Template Esai',
                      desc: `${resources.length} bahan belajar & template DOCX`,
                      icon: BookOpen,
                      bg: 'bg-[#EBF2FF] text-[#2563EB]',
                    },
                    {
                      to: '/submissions',
                      title: 'Ruang Esai & Proofreading',
                      desc: 'Unggah draf, lihat skor & kirim revisi',
                      icon: FileEdit,
                      bg: 'bg-[#FEF3C7] text-[#92400E]',
                    },
                    {
                      to: '/mentorship',
                      title: 'Jadwal Mentoring & Timeline',
                      desc: 'Cek link Zoom & centang milestone',
                      icon: CalendarClock,
                      bg: 'bg-[#E6F7F4] text-[#0B7A6B]',
                    },
                    {
                      to: '/chat',
                      title: 'Room Chat Mentor & Lounge',
                      desc: 'Diskusi langsung dengan mentor & pejuang',
                      icon: MessageCircle,
                      bg: 'bg-rose-50 text-[#F43F5E]',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="group flex items-start gap-3.5 rounded-2xl border border-[#E4ECF8] bg-[#FAF8F3] p-4 transition hover:border-[#2563EB] hover:bg-white"
                      >
                        <div className={cn('rounded-xl p-2.5', item.bg)}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-display text-sm font-extrabold text-[#0B2358] group-hover:text-[#2563EB]">
                            {item.title}
                          </div>
                          <div className="mt-0.5 text-xs text-[#52627A]">{item.desc}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full rounded-[22px] border border-[#D5DFEE] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-[#0B2358]">
                    Lomba Pilihanmu
                  </h3>
                  <Link to="/competitions" className="text-xs font-bold text-[#2563EB] hover:underline">
                    Semua Lomba →
                  </Link>
                </div>
                <div className="mt-4 space-y-3">
                  {competitions.slice(0, 3).map((c) => (
                    <div key={c.id} className="rounded-xl border border-[#E6EEF9] bg-[#FAF8F3] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#EBF2FF] px-2 py-0.5 text-[10px] font-extrabold text-[#1652D8]">
                          {c.targetLevel}
                        </span>
                        <span className="text-[11px] font-bold text-[#52627A]">DL: {c.deadline}</span>
                      </div>
                      <div className="mt-1.5 font-display text-sm font-extrabold text-[#0B2358]">
                        {c.title}
                      </div>
                      <div className="text-xs text-[#52627A]">{c.organizer}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </LMSLayout>
    );
  }

  // MENTOR VIEW
  if (currentUser.role === 'MENTOR') {
    const queue = submissions.filter((s) => s.status === 'MENUNGGU_REVIEW');
    const myPrograms = mentorships.filter((m) => m.mentorId === currentUser.id);
    const upcomingSessions = myPrograms.flatMap((p) =>
      p.sessions
        .filter((s) => s.status === 'TERJADWAL')
        .map((s) => ({ ...s, studentName: p.studentName }))
    );

    return (
      <LMSLayout
        title={`Dashboard Mentor — ${currentUser.fullName}`}
        subtitle={currentUser.bio || 'Mentor & Reviewer Resmi Gagasin.Aja'}
      >
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Antrean Review Esai</span>
                <FileEdit className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#0B2358]">{queue.length}</div>
              <Link to="/submissions" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#2563EB]">
                Buka Ruang Review <ArrowRight className="h-3 w-3" />
              </Link>
            </SpotlightCard>

            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Program Mentee Aktif</span>
                <Users className="h-4 w-4 text-[#0B7A6B]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#0B7A6B]">{myPrograms.length}</div>
              <Link to="/mentorship" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#2563EB]">
                Kelola Jadwal &amp; Timeline <ArrowRight className="h-3 w-3" />
              </Link>
            </SpotlightCard>

            <SpotlightCard className="p-5">
              <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
                <span>Sesi Mendatang</span>
                <CalendarClock className="h-4 w-4 text-[#2563EB]" />
              </div>
              <div className="mt-2 font-display text-3xl font-black text-[#2563EB]">{upcomingSessions.length}</div>
              <Link to="/chat" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#2563EB]">
                Buka Room Chat <ArrowRight className="h-3 w-3" />
              </Link>
            </SpotlightCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[22px] border border-[#D5DFEE] bg-white p-6">
              <h3 className="font-display text-lg font-extrabold text-[#0B2358]">
                Jadwal Mentoring Mendatang
              </h3>
              {upcomingSessions.length === 0 ? (
                <p className="mt-4 text-sm text-[#52627A]">Belum ada sesi terjadwal.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {upcomingSessions.map((ses) => (
                    <div key={ses.id} className="rounded-xl border border-[#E6EEF9] bg-[#FAF8F3] p-4">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1652D8]">
                          Sesi #{ses.sessionNumber} • {ses.studentName}
                        </span>
                        <span className="text-xs font-bold text-[#0B7A6B]">{ses.scheduledAt}</span>
                      </div>
                      <div className="mt-2 font-display text-sm font-extrabold text-[#0B2358]">
                        {ses.topic}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[22px] border border-[#D5DFEE] bg-white p-6">
              <h3 className="font-display text-lg font-extrabold text-[#0B2358]">
                Draf Esai Terbaru Peserta
              </h3>
              <div className="mt-4 space-y-3">
                {submissions.slice(0, 4).map((sub) => (
                  <div key={sub.id} className="rounded-xl border border-[#E6EEF9] bg-[#FAF8F3] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#2563EB]">{sub.studentName}</span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                        {sub.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-sm font-extrabold text-[#0B2358]">
                      {sub.title}
                    </div>
                    <Link
                      to="/submissions"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0B7A6B] hover:underline"
                    >
                      Beri Skor &amp; Feedback →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </LMSLayout>
    );
  }

  // ADMIN VIEW
  const totalRevenue = orders
    .filter((o) => o.paymentStatus === 'VERIFIED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <LMSLayout
      title="Dashboard Admin — Operasional & ACC Pembayaran"
      subtitle="Validasi bukti QRIS peserta, tugaskan mentor, dan kelola seluruh ekosistem Gagasin.Aja LMS."
    >
      <div className="space-y-6">
        {pendingOrdersCount > 0 && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-[22px] border border-[#F59E0B]/40 bg-gradient-to-r from-[#FEF3C7] to-amber-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="rounded-2xl bg-[#F59E0B] p-3 text-white shadow-sm">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-black text-[#78350F]">
                  Ada {pendingOrdersCount} Pengajuan Bukti QRIS Menunggu ACC!
                </h2>
                <p className="text-xs font-semibold text-[#92400E]">
                  Segera periksa foto bukti bayar dan tugaskan mentor agar akses LMS peserta terbuka.
                </p>
              </div>
            </div>
            <Link
              to="/orders"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0B2358] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#1652D8]"
            >
              Verifikasi Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
              <span>Menunggu ACC QRIS</span>
              <QrCode className="h-4 w-4 text-[#F43F5E]" />
            </div>
            <div className="mt-2 font-display text-3xl font-black text-[#F43F5E]">
              {pendingOrdersCount}
            </div>
            <Link to="/orders" className="mt-1 inline-block text-xs font-bold text-[#2563EB] hover:underline">
              Buka Antrean ACC →
            </Link>
          </SpotlightCard>

          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
              <span>Pendapatan Tervalidasi</span>
              <TrendingUp className="h-4 w-4 text-[#0B7A6B]" />
            </div>
            <div className="mt-2 font-display text-2xl font-black text-[#0B7A6B]">
              {formatIDR(totalRevenue)}
            </div>
            <div className="mt-1 text-xs text-[#52627A]">
              {orders.filter((o) => o.paymentStatus === 'VERIFIED').length} transaksi ACC
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
              <span>Total Pengguna</span>
              <Users className="h-4 w-4 text-[#2563EB]" />
            </div>
            <div className="mt-2 font-display text-3xl font-black text-[#0B2358]">
              {users.length}
            </div>
            <div className="mt-1 text-xs text-[#52627A]">
              {users.filter((u) => u.role === 'STUDENT').length} Student • {users.filter((u) => u.role === 'MENTOR').length} Mentor
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#52627A]">
              <span>Lomba &amp; Modul Aktif</span>
              <Award className="h-4 w-4 text-[#F59E0B]" />
            </div>
            <div className="mt-2 font-display text-3xl font-black text-[#0B2358]">
              {competitions.length + resources.length}
            </div>
            <div className="mt-1 text-xs text-[#52627A]">
              {competitions.length} Lomba • {resources.length} Modul/Template
            </div>
          </SpotlightCard>
        </div>

        {/* User Management Table */}
        <div className="rounded-[22px] border border-[#D5DFEE] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#0B2358]">
                Manajemen Akun Pengguna
              </h3>
              <p className="text-xs text-[#52627A]">Kelola status aktif Student, Mentor, dan Admin.</p>
            </div>
            <UserCheck className="h-5 w-5 text-[#2563EB]" />
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6EEF9] text-xs font-extrabold text-[#52627A] uppercase">
                <tr>
                  <th className="py-3 pr-4">Nama &amp; Email</th>
                  <th className="py-3 pr-4">Peran</th>
                  <th className="py-3 pr-4">Instansi / Divisi</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4FA]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <div className="font-bold text-[#0B2358]">{u.fullName}</div>
                      <div className="text-xs text-[#52627A]">{u.email}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1652D8]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#52627A]">
                      {u.institution || u.adminDivision || (u.expertiseTags ? u.expertiseTags.slice(0, 2).join(', ') : '-')}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-extrabold',
                          u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                        )}
                      >
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {u.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u.id)}
                          className="rounded-lg border border-[#D5DFEE] px-3 py-1 text-xs font-bold text-[#0B2358] transition hover:bg-[#F2F5FA] cursor-pointer"
                        >
                          {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </LMSLayout>
  );
}
