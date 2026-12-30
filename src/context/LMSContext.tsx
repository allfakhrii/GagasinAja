import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ChatMessage,
  ChatRoom,
  Competition,
  EducationLevel,
  EssaySubmission,
  LearningResource,
  MentorshipProgram,
  Order,
  PackageCode,
  ParticipationMode,
  PendingCheckout,
  TeamMember,
  User,
} from '../types/lms';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_COMPETITIONS,
  INITIAL_MENTORSHIPS,
  INITIAL_ORDERS,
  INITIAL_RESOURCES,
  INITIAL_SUBMISSIONS,
  INITIAL_USERS,
} from '../data/seedData';
import { calculateMultiPackageTotal } from '../utils/pricing';

const STORAGE_KEY = 'gagasin_aja_lms_v1';

interface PersistedState {
  users: User[];
  currentUserId: string | null;
  orders: Order[];
  competitions: Competition[];
  resources: LearningResource[];
  submissions: EssaySubmission[];
  mentorships: MentorshipProgram[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
  pendingCheckout: PendingCheckout | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    users: INITIAL_USERS,
    currentUserId: null,
    orders: INITIAL_ORDERS,
    competitions: INITIAL_COMPETITIONS,
    resources: INITIAL_RESOURCES,
    submissions: INITIAL_SUBMISSIONS,
    mentorships: INITIAL_MENTORSHIPS,
    chatRooms: INITIAL_CHAT_ROOMS,
    chatMessages: INITIAL_CHAT_MESSAGES,
    pendingCheckout: null,
  };
}

export interface LMSContextValue {
  users: User[];
  currentUser: User | null;
  orders: Order[];
  competitions: Competition[];
  resources: LearningResource[];
  submissions: EssaySubmission[];
  mentorships: MentorshipProgram[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
  pendingCheckout: PendingCheckout | null;
  // Computed access helpers
  isLmsUnlocked: boolean;
  activePackages: PackageCode[];
  pendingOrdersCount: number;
  mentors: User[];
  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User };
  quickLoginAs: (userId: string) => void;
  registerStudent: (data: {
    fullName: string;
    email: string;
    password: string;
    phoneWhatsapp: string;
    educationLevel: EducationLevel;
    institution: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (data: Partial<Pick<User, 'fullName' | 'phoneWhatsapp' | 'institution' | 'educationLevel' | 'bio' | 'password'>>) => void;
  setPendingCheckout: (checkout: PendingCheckout | null) => void;
  // Orders & QRIS Admin ACC
  createOrder: (payload: {
    selectedPackages: PackageCode[];
    proofPages: number;
    oneOnOneMode: ParticipationMode;
    promoCode?: string;
    teamName?: string;
    teamMembers?: TeamMember[];
    proofImageUrl: string;
    proofFileName: string;
    notes?: string;
  }) => { ok: boolean; order?: Order; error?: string };
  updateOrderProof: (orderId: string, proofImageUrl: string, proofFileName: string) => void;
  cancelPendingOrder: (orderId: string) => void;
  verifyOrder: (payload: {
    orderId: string;
    decision: 'VERIFIED' | 'REJECTED';
    mentorId?: string;
    rejectionReason?: string;
  }) => void;
  // Competitions
  toggleBookmark: (competitionId: string) => void;
  saveCompetition: (comp: Omit<Competition, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteCompetition: (id: string) => void;
  // Resources
  saveResource: (res: Omit<LearningResource, 'id' | 'createdAt'> & { id?: string }) => void;
  deleteResource: (id: string) => void;
  // Submissions
  createSubmission: (data: {
    title: string;
    draftUrl: string;
    pageCount: number;
    competitionId?: string;
    submissionType: PackageCode;
  }) => void;
  reviewSubmission: (data: {
    submissionId: string;
    score: number;
    feedbackNotes: string;
    reviewedFileUrl?: string;
    status: 'PERLU_REVISI' | 'SIAP_SUBMIT';
  }) => void;
  submitRevision: (data: {
    submissionId: string;
    draftUrl: string;
    note: string;
    pageCount: number;
  }) => { ok: boolean; error?: string };
  // Mentorship
  addMentorshipSession: (
    programId: string,
    session: { topic: string; scheduledAt: string; durationMinutes: number; meetingLink: string }
  ) => void;
  toggleSessionStatus: (programId: string, sessionId: string) => void;
  addMilestone: (programId: string, stepName: string, targetDate: string) => void;
  toggleMilestone: (programId: string, milestoneId: string) => void;
  deleteMilestone: (programId: string, milestoneId: string) => void;
  // Chat
  sendMessage: (roomId: string, content: string) => void;
  editMessage: (messageId: string, newContent: string) => void;
  deleteMessage: (messageId: string) => void;
  // Admin user management & demo reset
  toggleUserActive: (userId: string) => void;
  resetDemoData: () => void;
}

const LMSContext = createContext<LMSContextValue | null>(null);

export function LMSProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const mentors = useMemo(
    () => state.users.filter((u) => u.role === 'MENTOR' && u.isActive),
    [state.users]
  );

  const activePackages = useMemo<PackageCode[]>(() => {
    if (!currentUser) return [];
    if (currentUser.role !== 'STUDENT') {
      return ['PROOFREADING', 'REGULER_BATCH', 'ONE_ON_ONE'];
    }
    const verifiedOrders = state.orders.filter(
      (o) => o.studentId === currentUser.id && o.paymentStatus === 'VERIFIED' && o.orderStatus === 'ACTIVE'
    );
    const set = new Set<PackageCode>();
    verifiedOrders.forEach((o) => o.items.forEach((it) => set.add(it.packageCode)));
    return Array.from(set);
  }, [currentUser, state.orders]);

  const isLmsUnlocked = useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role !== 'STUDENT') return true;
    return activePackages.length > 0;
  }, [currentUser, activePackages]);

  const pendingOrdersCount = useMemo(
    () => state.orders.filter((o) => o.paymentStatus === 'PENDING').length,
    [state.orders]
  );

  const login: LMSContextValue['login'] = (email, password) => {
    const found = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Email atau kata sandi tidak cocok.' };
    }
    if (!found.isActive) {
      return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Admin.' };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    return { ok: true, user: found };
  };

  const quickLoginAs: LMSContextValue['quickLoginAs'] = (userId) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
  };

  const registerStudent: LMSContextValue['registerStudent'] = (data) => {
    const exists = state.users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase());
    if (exists) {
      return { ok: false, error: 'Email sudah terdaftar. Silakan masuk menggunakan akunmu.' };
    }
    const newUser: User = {
      id: `USR-STD-${Date.now().toString().slice(-4)}`,
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      phoneWhatsapp: data.phoneWhatsapp.trim(),
      role: 'STUDENT',
      educationLevel: data.educationLevel,
      institution: data.institution.trim(),
      isActive: true,
      bookmarkedCompetitionIds: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const updateProfile: LMSContextValue['updateProfile'] = (data) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...data } : u)),
    }));
  };

  const setPendingCheckout: LMSContextValue['setPendingCheckout'] = (checkout) => {
    setState((prev) => ({ ...prev, pendingCheckout: checkout }));
  };

  const createOrder: LMSContextValue['createOrder'] = (payload) => {
    if (!currentUser) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };
    if (payload.selectedPackages.length === 0) {
      return { ok: false, error: 'Pilih minimal 1 paket layanan.' };
    }
    if (!payload.proofImageUrl) {
      return { ok: false, error: 'Unggah foto bukti pembayaran QRIS terlebih dahulu.' };
    }

    const calc = calculateMultiPackageTotal({
      selectedPackages: payload.selectedPackages,
      proofPages: payload.proofPages,
      oneOnOneMode: payload.oneOnOneMode,
      promoCode: payload.promoCode,
    });

    const orderId = `ORD-GGS-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderId,
      studentId: currentUser.id,
      studentName: currentUser.fullName,
      studentEmail: currentUser.email,
      studentInstitution: currentUser.institution,
      teamName: payload.oneOnOneMode === 'TIM' ? payload.teamName?.trim() : undefined,
      teamMembers: payload.oneOnOneMode === 'TIM' ? payload.teamMembers : undefined,
      items: calc.items.map((it, idx) => ({
        ...it,
        id: `${orderId}-ITM-${idx + 1}`,
      })),
      promoCode: calc.promoApplied ?? undefined,
      discountAmount: calc.discountAmount,
      totalAmount: calc.finalTotal,
      orderStatus: 'PENDING',
      paymentStatus: 'PENDING',
      paymentMethod: 'QRIS',
      proofImageUrl: payload.proofImageUrl,
      proofFileName: payload.proofFileName,
      notes: payload.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      pendingCheckout: null,
    }));

    return { ok: true, order: newOrder };
  };

  const updateOrderProof: LMSContextValue['updateOrderProof'] = (orderId, proofImageUrl, proofFileName) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.paymentStatus !== 'VERIFIED'
          ? {
              ...o,
              proofImageUrl,
              proofFileName,
              paymentStatus: 'PENDING',
              orderStatus: 'PENDING',
              rejectionReason: undefined,
            }
          : o
      ),
    }));
  };

  const cancelPendingOrder: LMSContextValue['cancelPendingOrder'] = (orderId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => !(o.id === orderId && o.paymentStatus === 'PENDING')),
    }));
  };

  const verifyOrder: LMSContextValue['verifyOrder'] = ({ orderId, decision, mentorId, rejectionReason }) => {
    if (!currentUser || currentUser.role !== 'ADMIN') return;

    setState((prev) => {
      const targetOrder = prev.orders.find((o) => o.id === orderId);
      if (!targetOrder) return prev;

      const assignedMentor =
        prev.users.find((u) => u.id === mentorId && u.role === 'MENTOR') ??
        prev.users.find((u) => u.role === 'MENTOR');

      const updatedOrders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        if (decision === 'VERIFIED') {
          return {
            ...o,
            orderStatus: 'ACTIVE' as const,
            paymentStatus: 'VERIFIED' as const,
            assignedMentorId: assignedMentor?.id,
            assignedMentorName: assignedMentor?.fullName,
            verifiedBy: currentUser.fullName,
            verifiedAt: new Date().toISOString(),
            rejectionReason: undefined,
          };
        }
        return {
          ...o,
          orderStatus: 'REJECTED' as const,
          paymentStatus: 'REJECTED' as const,
          verifiedBy: currentUser.fullName,
          verifiedAt: new Date().toISOString(),
          rejectionReason: rejectionReason?.trim() || 'Bukti pembayaran belum terbaca jelas. Silakan unggah ulang.',
        };
      });

      let updatedMentorships = [...prev.mentorships];
      let updatedRooms = [...prev.chatRooms];
      let updatedMessages = [...prev.chatMessages];

      if (decision === 'VERIFIED' && assignedMentor) {
        const hasOneOnOne = targetOrder.items.some((i) => i.packageCode === 'ONE_ON_ONE');
        const hasBatch = targetOrder.items.some((i) => i.packageCode === 'REGULER_BATCH');
        const hasProofreading = targetOrder.items.some((i) => i.packageCode === 'PROOFREADING');

        if (hasOneOnOne || hasBatch) {
          const existsProg = updatedMentorships.some((m) => m.orderId === targetOrder.id);
          if (!existsProg) {
            const today = new Date();
            const addDays = (d: number) => {
              const dt = new Date(today);
              dt.setDate(dt.getDate() + d);
              return dt.toISOString().slice(0, 10);
            };
            updatedMentorships = [
              {
                id: `MTP-${Date.now().toString().slice(-4)}`,
                orderId: targetOrder.id,
                studentId: targetOrder.studentId,
                studentName: targetOrder.studentName,
                mentorId: assignedMentor.id,
                mentorName: assignedMentor.fullName,
                programType: hasOneOnOne ? 'ONE_ON_ONE' : 'REGULER_BATCH',
                maxSessions: hasOneOnOne ? 3 : 2,
                status: 'AKTIF',
                sessions: [
                  {
                    id: `SES-${Date.now().toString().slice(-4)}`,
                    sessionNumber: 1,
                    topic: 'Kickoff & Bedah Ide Gagasan Utama',
                    scheduledAt: `${addDays(3)} 19:30 WIB`,
                    durationMinutes: 60,
                    meetingLink: 'https://meet.google.com/gagasin-kickoff',
                    status: 'TERJADWAL',
                  },
                ],
                milestones: [
                  {
                    id: `MLS-${Date.now()}-1`,
                    stepName: 'Eksplorasi Masalah & Validasi Ide (Gagas)',
                    targetDate: addDays(4),
                    isCompleted: false,
                  },
                  {
                    id: `MLS-${Date.now()}-2`,
                    stepName: 'Penyusunan Kerangka & Riset Data (Bahas)',
                    targetDate: addDays(9),
                    isCompleted: false,
                  },
                  {
                    id: `MLS-${Date.now()}-3`,
                    stepName: 'Penulisan Draf Lengkap & Review Mentor (Tulis)',
                    targetDate: addDays(16),
                    isCompleted: false,
                  },
                  {
                    id: `MLS-${Date.now()}-4`,
                    stepName: 'Finalisasi Proofreading & Submission Lomba (Tuntas)',
                    targetDate: addDays(22),
                    isCompleted: false,
                  },
                ],
                createdAt: new Date().toISOString(),
              },
              ...updatedMentorships,
            ];
          }
        }

        if (hasOneOnOne || hasProofreading) {
          const existingRoom = updatedRooms.find(
            (r) =>
              r.roomType === 'MENTOR_DIRECT' &&
              r.studentId === targetOrder.studentId &&
              r.mentorId === assignedMentor.id
          );
          if (!existingRoom) {
            const roomId = `CRM-DIR-${Date.now().toString().slice(-4)}`;
            updatedRooms = [
              {
                id: roomId,
                roomName: `Privat: ${targetOrder.studentName} × ${assignedMentor.fullName}`,
                roomType: 'MENTOR_DIRECT',
                requiredPackage: hasOneOnOne ? 'ONE_ON_ONE' : 'PROOFREADING',
                studentId: targetOrder.studentId,
                mentorId: assignedMentor.id,
                description: `Room pendampingan privat untuk pesanan ${targetOrder.id}.`,
                createdAt: new Date().toISOString(),
              },
              ...updatedRooms,
            ];
            updatedMessages = [
              ...updatedMessages,
              {
                id: `MSG-${Date.now()}`,
                roomId,
                senderId: assignedMentor.id,
                senderName: assignedMentor.fullName,
                senderRole: 'MENTOR',
                content: `Halo ${targetOrder.studentName}! Pembayaranmu (${targetOrder.id}) sudah di-ACC Admin 🎉 Selamat datang di Gagasin.Aja LMS. Yuk mulai ceritakan lomba & ide esaimu di sini!`,
                sentAt: new Date().toISOString(),
              },
            ];
          }
        }
      }

      return {
        ...prev,
        orders: updatedOrders,
        mentorships: updatedMentorships,
        chatRooms: updatedRooms,
        chatMessages: updatedMessages,
      };
    });
  };

  const toggleBookmark: LMSContextValue['toggleBookmark'] = (competitionId) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const exists = u.bookmarkedCompetitionIds.includes(competitionId);
        return {
          ...u,
          bookmarkedCompetitionIds: exists
            ? u.bookmarkedCompetitionIds.filter((id) => id !== competitionId)
            : [...u.bookmarkedCompetitionIds, competitionId],
        };
      }),
    }));
  };

  const saveCompetition: LMSContextValue['saveCompetition'] = (comp) => {
    setState((prev) => {
      if (comp.id) {
        return {
          ...prev,
          competitions: prev.competitions.map((c) => (c.id === comp.id ? { ...c, ...comp } : c)),
        };
      }
      const created: Competition = {
        ...comp,
        id: `CMP-${Date.now().toString().slice(-4)}`,
        createdAt: new Date().toISOString(),
      };
      return { ...prev, competitions: [created, ...prev.competitions] };
    });
  };

  const deleteCompetition: LMSContextValue['deleteCompetition'] = (id) => {
    setState((prev) => ({
      ...prev,
      competitions: prev.competitions.filter((c) => c.id !== id),
    }));
  };

  const saveResource: LMSContextValue['saveResource'] = (res) => {
    setState((prev) => {
      if (res.id) {
        return {
          ...prev,
          resources: prev.resources.map((r) => (r.id === res.id ? { ...r, ...res } : r)),
        };
      }
      const created: LearningResource = {
        ...res,
        id: `RES-${Date.now().toString().slice(-4)}`,
        createdAt: new Date().toISOString(),
      };
      return { ...prev, resources: [created, ...prev.resources] };
    });
  };

  const deleteResource: LMSContextValue['deleteResource'] = (id) => {
    setState((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  };

  const createSubmission: LMSContextValue['createSubmission'] = (data) => {
    if (!currentUser) return;
    const maxRevisions = data.submissionType === 'ONE_ON_ONE' ? 2 : 1;
    const userOrder = state.orders.find(
      (o) => o.studentId === currentUser.id && o.paymentStatus === 'VERIFIED'
    );
    const created: EssaySubmission = {
      id: `SUB-${Date.now().toString().slice(-4)}`,
      studentId: currentUser.id,
      studentName: currentUser.fullName,
      orderId: userOrder?.id,
      competitionId: data.competitionId || undefined,
      mentorId: userOrder?.assignedMentorId ?? 'USR-MNT-01',
      title: data.title.trim(),
      draftUrl: data.draftUrl.trim(),
      pageCount: Math.max(1, data.pageCount),
      submissionType: data.submissionType,
      remainingRevisions: maxRevisions,
      maxRevisions,
      status: 'MENUNGGU_REVIEW',
      reviews: [],
      revisionLogs: [
        {
          version: 1,
          draftUrl: data.draftUrl.trim(),
          note: 'Pengumpulan draf awal.',
          pageCount: Math.max(1, data.pageCount),
          submittedAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      submissions: [created, ...prev.submissions],
    }));
  };

  const reviewSubmission: LMSContextValue['reviewSubmission'] = (data) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) => {
        if (s.id !== data.submissionId) return s;
        return {
          ...s,
          status: data.status,
          reviews: [
            {
              id: `REV-${Date.now().toString().slice(-4)}`,
              mentorId: currentUser.id,
              mentorName: currentUser.fullName,
              score: Math.min(100, Math.max(0, data.score)),
              feedbackNotes: data.feedbackNotes.trim(),
              reviewedFileUrl: data.reviewedFileUrl?.trim() || undefined,
              createdAt: new Date().toISOString(),
            },
            ...s.reviews,
          ],
        };
      }),
    }));
  };

  const submitRevision: LMSContextValue['submitRevision'] = (data) => {
    const target = state.submissions.find((s) => s.id === data.submissionId);
    if (!target) return { ok: false, error: 'Draf tidak ditemukan.' };
    if (target.remainingRevisions <= 0) {
      return { ok: false, error: 'Kuota revisi untuk naskah ini sudah habis.' };
    }
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) => {
        if (s.id !== data.submissionId) return s;
        return {
          ...s,
          draftUrl: data.draftUrl.trim(),
          pageCount: Math.max(1, data.pageCount),
          remainingRevisions: Math.max(0, s.remainingRevisions - 1),
          status: 'MENUNGGU_REVIEW',
          revisionLogs: [
            ...s.revisionLogs,
            {
              version: s.revisionLogs.length + 1,
              draftUrl: data.draftUrl.trim(),
              note: data.note.trim() || 'Revisi berdasarkan masukan mentor.',
              pageCount: Math.max(1, data.pageCount),
              submittedAt: new Date().toISOString(),
            },
          ],
        };
      }),
    }));
    return { ok: true };
  };

  const addMentorshipSession: LMSContextValue['addMentorshipSession'] = (programId, session) => {
    setState((prev) => ({
      ...prev,
      mentorships: prev.mentorships.map((m) => {
        if (m.id !== programId) return m;
        return {
          ...m,
          sessions: [
            ...m.sessions,
            {
              id: `SES-${Date.now().toString().slice(-4)}`,
              sessionNumber: m.sessions.length + 1,
              topic: session.topic.trim(),
              scheduledAt: session.scheduledAt.trim(),
              durationMinutes: session.durationMinutes || 60,
              meetingLink: session.meetingLink.trim(),
              status: 'TERJADWAL',
            },
          ],
        };
      }),
    }));
  };

  const toggleSessionStatus: LMSContextValue['toggleSessionStatus'] = (programId, sessionId) => {
    setState((prev) => ({
      ...prev,
      mentorships: prev.mentorships.map((m) =>
        m.id === programId
          ? {
              ...m,
              sessions: m.sessions.map((s) =>
                s.id === sessionId
                  ? { ...s, status: s.status === 'SELESAI' ? 'TERJADWAL' : 'SELESAI' }
                  : s
              ),
            }
          : m
      ),
    }));
  };

  const addMilestone: LMSContextValue['addMilestone'] = (programId, stepName, targetDate) => {
    setState((prev) => ({
      ...prev,
      mentorships: prev.mentorships.map((m) =>
        m.id === programId
          ? {
              ...m,
              milestones: [
                ...m.milestones,
                {
                  id: `MLS-${Date.now().toString().slice(-4)}`,
                  stepName: stepName.trim(),
                  targetDate,
                  isCompleted: false,
                },
              ],
            }
          : m
      ),
    }));
  };

  const toggleMilestone: LMSContextValue['toggleMilestone'] = (programId, milestoneId) => {
    setState((prev) => ({
      ...prev,
      mentorships: prev.mentorships.map((m) =>
        m.id === programId
          ? {
              ...m,
              milestones: m.milestones.map((ms) =>
                ms.id === milestoneId ? { ...ms, isCompleted: !ms.isCompleted } : ms
              ),
            }
          : m
      ),
    }));
  };

  const deleteMilestone: LMSContextValue['deleteMilestone'] = (programId, milestoneId) => {
    setState((prev) => ({
      ...prev,
      mentorships: prev.mentorships.map((m) =>
        m.id === programId
          ? { ...m, milestones: m.milestones.filter((ms) => ms.id !== milestoneId) }
          : m
      ),
    }));
  };

  const sendMessage: LMSContextValue['sendMessage'] = (roomId, content) => {
    if (!currentUser || !content.trim()) return;
    const msg: ChatMessage = {
      id: `MSG-${Date.now().toString().slice(-5)}`,
      roomId,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderRole: currentUser.role,
      content: content.trim(),
      sentAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, chatMessages: [...prev.chatMessages, msg] }));
  };

  const editMessage: LMSContextValue['editMessage'] = (messageId, newContent) => {
    if (!newContent.trim()) return;
    setState((prev) => ({
      ...prev,
      chatMessages: prev.chatMessages.map((m) =>
        m.id === messageId
          ? { ...m, content: newContent.trim(), editedAt: new Date().toISOString() }
          : m
      ),
    }));
  };

  const deleteMessage: LMSContextValue['deleteMessage'] = (messageId) => {
    setState((prev) => ({
      ...prev,
      chatMessages: prev.chatMessages.filter((m) => m.id !== messageId),
    }));
  };

  const toggleUserActive: LMSContextValue['toggleUserActive'] = (userId) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u)),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: INITIAL_USERS,
      currentUserId: null,
      orders: INITIAL_ORDERS,
      competitions: INITIAL_COMPETITIONS,
      resources: INITIAL_RESOURCES,
      submissions: INITIAL_SUBMISSIONS,
      mentorships: INITIAL_MENTORSHIPS,
      chatRooms: INITIAL_CHAT_ROOMS,
      chatMessages: INITIAL_CHAT_MESSAGES,
      pendingCheckout: null,
    });
  };

  return (
    <LMSContext.Provider
      value={{
        users: state.users,
        currentUser,
        orders: state.orders,
        competitions: state.competitions,
        resources: state.resources,
        submissions: state.submissions,
        mentorships: state.mentorships,
        chatRooms: state.chatRooms,
        chatMessages: state.chatMessages,
        pendingCheckout: state.pendingCheckout,
        isLmsUnlocked,
        activePackages,
        pendingOrdersCount,
        mentors,
        login,
        quickLoginAs,
        registerStudent,
        logout,
        updateProfile,
        setPendingCheckout,
        createOrder,
        updateOrderProof,
        cancelPendingOrder,
        verifyOrder,
        toggleBookmark,
        saveCompetition,
        deleteCompetition,
        saveResource,
        deleteResource,
        createSubmission,
        reviewSubmission,
        submitRevision,
        addMentorshipSession,
        toggleSessionStatus,
        addMilestone,
        toggleMilestone,
        deleteMilestone,
        sendMessage,
        editMessage,
        deleteMessage,
        toggleUserActive,
        resetDemoData,
      }}
    >
      {children}
    </LMSContext.Provider>
  );
}

export function useLMS() {
  const ctx = useContext(LMSContext);
  if (!ctx) {
    throw new Error('useLMS must be used within LMSProvider');
  }
  return ctx;
}
