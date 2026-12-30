export type UserRole = 'STUDENT' | 'MENTOR' | 'ADMIN';
export type EducationLevel = 'PELAJAR' | 'MAHASISWA';
export type PackageCode = 'PROOFREADING' | 'REGULER_BATCH' | 'ONE_ON_ONE';
export type ParticipationMode = 'INDIVIDU' | 'TIM';
export type OrderStatus = 'PENDING' | 'ACTIVE' | 'REJECTED';
export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  phoneWhatsapp: string;
  role: UserRole;
  educationLevel?: EducationLevel;
  institution?: string;
  expertiseTags?: string[];
  bio?: string;
  adminDivision?: string;
  isActive: boolean;
  bookmarkedCompetitionIds: string[];
  createdAt: string;
}

export interface TeamMember {
  name: string;
  institution: string;
}

export interface OrderItem {
  id: string;
  packageCode: PackageCode;
  packageLabel: string;
  participationMode: ParticipationMode;
  pageCount: number;
  subtotal: number;
}

export interface Order {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentInstitution?: string;
  teamName?: string;
  teamMembers?: TeamMember[];
  items: OrderItem[];
  promoCode?: string;
  discountAmount: number;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: 'QRIS';
  proofImageUrl: string;
  proofFileName: string;
  notes?: string;
  assignedMentorId?: string;
  assignedMentorName?: string;
  rejectionReason?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface Competition {
  id: string;
  title: string;
  organizer: string;
  theme: string;
  targetLevel: 'PELAJAR' | 'MAHASISWA' | 'UMUM';
  scopeLevel: 'NASIONAL' | 'INTERNASIONAL';
  fee: number;
  deadline: string;
  officialUrl: string;
  description: string;
  createdAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  resourceType: 'MODULE' | 'TEMPLATE';
  category: string;
  description: string;
  fileUrl: string;
  premiumOnly: boolean;
  moduleOrder?: number;
  durationMinutes?: number;
  formatType?: string;
  essayStyle?: string;
  createdAt: string;
}

export interface EssayReview {
  id: string;
  mentorId: string;
  mentorName: string;
  score: number;
  feedbackNotes: string;
  reviewedFileUrl?: string;
  createdAt: string;
}

export interface RevisionLog {
  version: number;
  draftUrl: string;
  note: string;
  pageCount: number;
  submittedAt: string;
}

export interface EssaySubmission {
  id: string;
  studentId: string;
  studentName: string;
  orderId?: string;
  competitionId?: string;
  mentorId?: string;
  title: string;
  draftUrl: string;
  pageCount: number;
  submissionType: PackageCode;
  remainingRevisions: number;
  maxRevisions: number;
  status: 'MENUNGGU_REVIEW' | 'PERLU_REVISI' | 'SIAP_SUBMIT';
  reviews: EssayReview[];
  revisionLogs: RevisionLog[];
  createdAt: string;
}

export interface MentorshipSession {
  id: string;
  sessionNumber: number;
  topic: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  status: 'TERJADWAL' | 'SELESAI';
}

export interface TimelineMilestone {
  id: string;
  stepName: string;
  targetDate: string;
  isCompleted: boolean;
}

export interface MentorshipProgram {
  id: string;
  orderId: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  programType: 'REGULER_BATCH' | 'ONE_ON_ONE';
  maxSessions: number;
  status: 'AKTIF' | 'SELESAI';
  sessions: MentorshipSession[];
  milestones: TimelineMilestone[];
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  roomName: string;
  roomType: 'MENTOR_DIRECT' | 'BATCH_CLASS' | 'PEJUANG_LOUNGE';
  requiredPackage: 'REGULER_BATCH' | 'ONE_ON_ONE' | 'PROOFREADING' | 'ANY_PAID';
  studentId?: string;
  mentorId?: string;
  description: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  sentAt: string;
  editedAt?: string;
}

export interface PendingCheckout {
  selectedPackages: PackageCode[];
  proofPages: number;
  oneOnOneMode: ParticipationMode;
  promoCode: string;
}
