import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { useLMS } from '../context/LMSContext';
import { LMSLayout } from '../components/LMSLayout';
import { PaymentGate } from '../components/PaymentGate';
import { cn } from '../utils/cn';

export function MentorshipPage() {
  const {
    currentUser,
    isLmsUnlocked,
    mentorships,
    addMentorshipSession,
    toggleSessionStatus,
    addMilestone,
    toggleMilestone,
    deleteMilestone,
  } = useLMS();

  const [sessionFormByProg, setSessionFormByProg] = useState<
    Record<string, { topic: string; scheduledAt: string; meetingLink: string }>
  >({});
  const [milestoneFormByProg, setMilestoneFormByProg] = useState<
    Record<string, { stepName: string; targetDate: string }>
  >({});

  if (!currentUser) return null;

  if (currentUser.role === 'STUDENT' && !isLmsUnlocked) {
    return (
      <LMSLayout
        title="Mentoring & Timeline Pengerjaan"
        subtitle="Jadwal pertemuan 1-on-1 dan target milestone hingga submission lomba."
      >
        <PaymentGate featureName="Jadwal Mentoring & Timeline" />
      </LMSLayout>
    );
  }

  const visiblePrograms =
    currentUser.role === 'STUDENT'
      ? mentorships.filter((m) => m.studentId === currentUser.id)
      : currentUser.role === 'MENTOR'
      ? mentorships.filter((m) => m.mentorId === currentUser.id)
      : mentorships;

  const canManage = currentUser.role === 'MENTOR' || currentUser.role === 'ADMIN';

  const handleAddSession = (e: React.FormEvent, progId: string) => {
    e.preventDefault();
    const f = sessionFormByProg[progId];
    if (!f?.topic || !f?.scheduledAt) return;
    addMentorshipSession(progId, {
      topic: f.topic,
      scheduledAt: f.scheduledAt,
      durationMinutes: 60,
      meetingLink: f.meetingLink || 'https://meet.google.com/gagasin-session',
    });
    setSessionFormByProg((prev) => ({
      ...prev,
      [progId]: { topic: '', scheduledAt: '', meetingLink: '' },
    }));
  };

  const handleAddMilestone = (e: React.FormEvent, progId: string) => {
    e.preventDefault();
    const f = milestoneFormByProg[progId];
    if (!f?.stepName || !f?.targetDate) return;
    addMilestone(progId, f.stepName, f.targetDate);
    setMilestoneFormByProg((prev) => ({
      ...prev,
      [progId]: { stepName: '', targetDate: '' },
    }));
  };

  return (
    <LMSLayout
      title="Mentoring & Timeline Milestone"
      subtitle="Pantau jadwal 3x pertemuan @1 jam bersama mentor dan progres target pengerjaan esai."
    >
      {visiblePrograms.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#C5D3EA] bg-white p-12 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-[#2563EB]" />
          <h3 className="mt-3 font-display text-lg font-extrabold text-[#0B2358]">
            Belum Ada Program Mentoring Aktif
          </h3>
          <p className="mt-1 text-sm text-[#52627A]">
            Program mentoring otomatis terbentuk saat pesanan Kelas Reguler atau One on One di-ACC oleh Admin.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {visiblePrograms.map((prog) => {
            const doneCount = prog.milestones.filter((m) => m.isCompleted).length;
            const pct =
              prog.milestones.length > 0
                ? Math.round((doneCount / prog.milestones.length) * 100)
                : 0;
            const sf = sessionFormByProg[prog.id] || { topic: '', scheduledAt: '', meetingLink: '' };
            const mf = milestoneFormByProg[prog.id] || { stepName: '', targetDate: '' };

            return (
              <div
                key={prog.id}
                className="rounded-[24px] border border-[#D5DFEE] bg-white p-4 shadow-xs sm:rounded-[26px] sm:p-6"
              >
                {/* Header & Progress Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EEF9] pb-4 sm:pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#E6F7F4] px-3 py-0.5 text-[11px] font-extrabold text-[#0B7A6B]">
                        {prog.programType.replaceAll('_', ' ')}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#52627A]">
                        Order: {prog.orderId}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-black text-[#0B2358] sm:text-xl">
                      {prog.studentName} × {prog.mentorName}
                    </h2>
                  </div>

                  <div className="w-full sm:max-w-xs">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span className="text-[#52627A]">Progres Menuju Submission</span>
                      <span className="text-[#2563EB]">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#EBF2FF]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  {/* Sessions */}
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#0B2358]">
                      <Video className="h-4 w-4 text-[#2563EB]" />
                      Jadwal Pertemuan ({prog.sessions.length}/{prog.maxSessions} sesi @60 mnt)
                    </h3>

                    <div className="mt-3 space-y-3">
                      {prog.sessions.map((ses) => (
                        <div
                          key={ses.id}
                          className="rounded-2xl border border-[#E4ECF8] bg-[#FAF8F3] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-lg bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1652D8]">
                              Sesi #{ses.sessionNumber} • {ses.durationMinutes} mnt
                            </span>
                            <span
                              className={cn(
                                'rounded-full px-2.5 py-0.5 text-[10px] font-extrabold',
                                ses.status === 'SELESAI'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              )}
                            >
                              {ses.status}
                            </span>
                          </div>
                          <div className="mt-2 font-display text-sm font-extrabold text-[#0B2358]">
                            {ses.topic}
                          </div>
                          <div className="mt-1 text-xs font-semibold text-[#52627A]">
                            Jadwal: {ses.scheduledAt}
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <a
                              href={ses.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1652D8]"
                            >
                              Masuk Meeting <ExternalLink className="h-3 w-3" />
                            </a>
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => toggleSessionStatus(prog.id, ses.id)}
                                className="rounded-lg border border-[#D5DFEE] bg-white px-3 py-1.5 text-xs font-bold text-[#0B2358] hover:bg-[#F2F5FA] cursor-pointer"
                              >
                                {ses.status === 'SELESAI' ? 'Tandai Terjadwal' : 'Tandai Selesai'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {canManage && prog.sessions.length < prog.maxSessions && (
                      <form
                        onSubmit={(e) => handleAddSession(e, prog.id)}
                        className="mt-4 space-y-2 rounded-2xl border border-dashed border-[#C5D3EA] p-4"
                      >
                        <div className="text-xs font-extrabold text-[#0B2358]">
                          + Jadwalkan Sesi Baru
                        </div>
                        <input
                          required
                          placeholder="Topik Sesi (Contoh: Finalisasi Data & Argumen)"
                          value={sf.topic}
                          onChange={(e) =>
                            setSessionFormByProg((prev) => ({
                              ...prev,
                              [prog.id]: { ...sf, topic: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-[#C5D3EA] px-3 py-2 text-xs"
                        />
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            required
                            placeholder="Waktu (Contoh: 2027-01-10 19:30 WIB)"
                            value={sf.scheduledAt}
                            onChange={(e) =>
                              setSessionFormByProg((prev) => ({
                                ...prev,
                                [prog.id]: { ...sf, scheduledAt: e.target.value },
                              }))
                            }
                            className="rounded-xl border border-[#C5D3EA] px-3 py-2 text-xs"
                          />
                          <input
                            placeholder="Link Meet / Zoom"
                            value={sf.meetingLink}
                            onChange={(e) =>
                              setSessionFormByProg((prev) => ({
                                ...prev,
                                [prog.id]: { ...sf, meetingLink: e.target.value },
                              }))
                            }
                            className="rounded-xl border border-[#C5D3EA] px-3 py-2 text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-xl bg-[#0B7A6B] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Tambah Sesi
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Timeline Milestones */}
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#0B2358]">
                      <CalendarClock className="h-4 w-4 text-[#0B7A6B]" />
                      Timeline Pengerjaan ({doneCount}/{prog.milestones.length} tuntas)
                    </h3>

                    <div className="mt-3 space-y-2.5">
                      {prog.milestones.map((ms) => (
                        <div
                          key={ms.id}
                          className={cn(
                            'flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition',
                            ms.isCompleted
                              ? 'border-emerald-200 bg-emerald-50/70'
                              : 'border-[#E4ECF8] bg-[#FAF8F3]'
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => toggleMilestone(prog.id, ms.id)}
                            className="flex flex-1 items-center gap-3 text-left cursor-pointer"
                          >
                            {ms.isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0B7A6B]" />
                            ) : (
                              <Circle className="h-5 w-5 shrink-0 text-[#94A3B8]" />
                            )}
                            <div>
                              <div
                                className={cn(
                                  'text-sm font-bold',
                                  ms.isCompleted ? 'text-emerald-900 line-through' : 'text-[#0B2358]'
                                )}
                              >
                                {ms.stepName}
                              </div>
                              <div className="text-[11px] font-semibold text-[#52627A]">
                                Target: {ms.targetDate}
                              </div>
                            </div>
                          </button>

                          {canManage && (
                            <button
                              type="button"
                              onClick={() => deleteMilestone(prog.id, ms.id)}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {canManage && (
                      <form
                        onSubmit={(e) => handleAddMilestone(e, prog.id)}
                        className="mt-4 flex flex-col gap-2 rounded-2xl border border-dashed border-[#C5D3EA] p-3.5 sm:flex-row sm:flex-wrap"
                      >
                        <input
                          required
                          placeholder="Tambah target milestone baru..."
                          value={mf.stepName}
                          onChange={(e) =>
                            setMilestoneFormByProg((prev) => ({
                              ...prev,
                              [prog.id]: { ...mf, stepName: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-[#C5D3EA] px-3 py-2 text-xs sm:min-w-44 sm:flex-1"
                        />
                        <input
                          type="date"
                          required
                          value={mf.targetDate}
                          onChange={(e) =>
                            setMilestoneFormByProg((prev) => ({
                              ...prev,
                              [prog.id]: { ...mf, targetDate: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-[#C5D3EA] px-3 py-2 text-xs sm:w-auto"
                        />
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer sm:w-auto"
                        >
                          + Tambah
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </LMSLayout>
  );
}
