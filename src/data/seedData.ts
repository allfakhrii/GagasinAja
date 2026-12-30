import type {
  ChatMessage,
  ChatRoom,
  Competition,
  EssaySubmission,
  LearningResource,
  MentorshipProgram,
  Order,
  User,
} from '../types/lms';

// Sample QRIS receipt preview data SVG for initial demo pending order
export const DEMO_RECEIPT_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="420" height="540" viewBox="0 0 420 540">
  <rect width="420" height="540" rx="24" fill="#FAF8F3"/>
  <rect x="20" y="20" width="380" height="500" rx="18" fill="#FFFFFF" stroke="#D5DFEE" stroke-width="2"/>
  <rect x="20" y="20" width="380" height="92" rx="18" fill="#0B2358"/>
  <text x="210" y="60" fill="#FFFFFF" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">BUKTI TRANSFER QRIS</text>
  <text x="210" y="86" fill="#F5B71A" font-family="sans-serif" font-size="13" font-weight="600" text-anchor="middle">PEMBAYARAN BERHASIL ✓</text>
  <circle cx="210" cy="155" r="28" fill="#E6F7F4"/>
  <path d="M196 155 L206 165 L226 144" stroke="#0B7A6B" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="210" y="212" fill="#52627A" font-family="sans-serif" font-size="13" text-anchor="middle">Merchant Tujuan</text>
  <text x="210" y="236" fill="#0B2358" font-family="sans-serif" font-size="17" font-weight="700" text-anchor="middle">GAGASIN.AJA EDUKASI</text>
  <text x="210" y="280" fill="#52627A" font-family="sans-serif" font-size="13" text-anchor="middle">Total Pembayaran</text>
  <text x="210" y="314" fill="#2563EB" font-family="sans-serif" font-size="30" font-weight="800" text-anchor="middle">Rp72.000</text>
  <line x1="48" y1="346" x2="372" y2="346" stroke="#D5DFEE" stroke-dasharray="6 6"/>
  <text x="52" y="382" fill="#52627A" font-family="sans-serif" font-size="13">Pengirim</text>
  <text x="368" y="382" fill="#0B2358" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="end">Raka Pratama</text>
  <text x="52" y="414" fill="#52627A" font-family="sans-serif" font-size="13">Metode</text>
  <text x="368" y="414" fill="#0B2358" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="end">QRIS Nasional</text>
  <text x="52" y="446" fill="#52627A" font-family="sans-serif" font-size="13">Ref ID</text>
  <text x="368" y="446" fill="#0B2358" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="end">QRIS-GGS-20261229</text>
  <rect x="48" y="472" width="324" height="32" rx="10" fill="#EBF2FF"/>
  <text x="210" y="493" fill="#1652D8" font-family="sans-serif" font-size="12" font-weight="700" text-anchor="middle">Menunggu Validasi ACC Admin Gagasin.Aja</text>
</svg>
`)}`;

export const INITIAL_USERS: User[] = [
  {
    id: 'USR-ADM-01',
    fullName: 'Tim Admin Gagasin Aja',
    email: 'admin@gagasin.aja',
    password: 'gagasin123',
    phoneWhatsapp: '089626369749',
    role: 'ADMIN',
    adminDivision: 'Operasional & Verifikasi QRIS',
    isActive: true,
    bookmarkedCompetitionIds: [],
    createdAt: '2026-07-03T08:00:00Z',
  },
  {
    id: 'USR-MNT-01',
    fullName: 'Kak Nadia Juara Esai',
    email: 'mentor@gagasin.aja',
    password: 'gagasin123',
    phoneWhatsapp: '081298765432',
    role: 'MENTOR',
    expertiseTags: ['Teknologi', 'Lingkungan', 'Kesehatan', 'Proofreading'],
    bio: 'Juara 1 Esai Nasional & Internasional, telah membimbing 120+ finalis dari SMA hingga Mahasiswa.',
    isActive: true,
    bookmarkedCompetitionIds: [],
    createdAt: '2026-07-03T08:10:00Z',
  },
  {
    id: 'USR-MNT-02',
    fullName: 'Kak Bagas Riset',
    email: 'bagas.mentor@gagasin.aja',
    password: 'gagasin123',
    phoneWhatsapp: '081355556666',
    role: 'MENTOR',
    expertiseTags: ['Ekonomi', 'Pendidikan', 'Kebijakan Publik', 'Riset Data'],
    bio: 'Finalis PIMNAS & Best Paper Esai Ilmiah, fokus pendampingan ketajaman argumen berbasis data.',
    isActive: true,
    bookmarkedCompetitionIds: [],
    createdAt: '2026-07-03T08:15:00Z',
  },
  {
    id: 'USR-STD-01',
    fullName: 'Wahyuni Salsabila',
    email: 'student@gagasin.aja',
    password: 'gagasin123',
    phoneWhatsapp: '085711112222',
    role: 'STUDENT',
    educationLevel: 'MAHASISWA',
    institution: 'Universitas Telkom',
    isActive: true,
    bookmarkedCompetitionIds: ['CMP-001', 'CMP-003'],
    createdAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'USR-STD-02',
    fullName: 'Raka Pratama',
    email: 'pelajar@gagasin.aja',
    password: 'gagasin123',
    phoneWhatsapp: '085733334444',
    role: 'STUDENT',
    educationLevel: 'PELAJAR',
    institution: 'SMAN 1 Bandung',
    isActive: true,
    bookmarkedCompetitionIds: ['CMP-002'],
    createdAt: '2026-12-10T10:30:00Z',
  },
];

export const INITIAL_COMPETITIONS: Competition[] = [
  {
    id: 'CMP-001',
    title: 'Lomba Esai Ilmiah Nusantara 2027',
    organizer: 'BEM KM Universitas Gadjah Mada',
    theme: 'Transformasi Digital & Ekonomi Hijau Berkelanjutan',
    targetLevel: 'MAHASISWA',
    scopeLevel: 'NASIONAL',
    fee: 35000,
    deadline: '2027-02-28',
    officialUrl: 'https://www.instagram.com/gagasinaja/',
    description:
      'Kompetisi esai ilmiah tingkat mahasiswa S1/D3/D4 seluruh Indonesia dengan total hadiah jutaan rupiah dan sertifikat nasional.',
    createdAt: '2026-12-02T09:00:00Z',
  },
  {
    id: 'CMP-002',
    title: 'National Youth Essay Olympiad (NYEO)',
    organizer: 'Kementerian Pemuda & Pendidikan',
    theme: 'Inovasi Pelajar untuk Indonesia Emas 2045',
    targetLevel: 'PELAJAR',
    scopeLevel: 'NASIONAL',
    fee: 0,
    deadline: '2027-03-15',
    officialUrl: 'https://www.instagram.com/gagasinaja/',
    description:
      'Kompetisi esai gratis khusus siswa SMA/SMK/MA sederajat tingkat nasional. Cocok untuk pemula maupun pejuang medali!',
    createdAt: '2026-12-04T09:00:00Z',
  },
  {
    id: 'CMP-003',
    title: 'ASEAN Sustainable Innovation Essay',
    organizer: 'ASEAN Youth Research Council',
    theme: 'Green Energy & Smart Community',
    targetLevel: 'UMUM',
    scopeLevel: 'INTERNASIONAL',
    fee: 75000,
    deadline: '2027-04-20',
    officialUrl: 'https://www.instagram.com/gagasinaja/',
    description:
      'Ajang esai berbahasa Inggris untuk pelajar dan mahasiswa se-Asia Tenggara dengan sesi presentasi finalis internasional.',
    createdAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'CMP-004',
    title: 'Festival Gagasan Muda & Teknologi Sosial',
    organizer: 'Forum Riset Mahasiswa Indonesia',
    theme: 'AI & Inklusi Pendidikan di Daerah 3T',
    targetLevel: 'MAHASISWA',
    scopeLevel: 'NASIONAL',
    fee: 0,
    deadline: '2027-02-18',
    officialUrl: 'https://www.instagram.com/gagasinaja/',
    description:
      'Lomba esai gratis bagi mahasiswa lintas jurusan untuk merumuskan solusi sosial-teknologi aplikatif.',
    createdAt: '2026-12-15T09:00:00Z',
  },
];

export const INITIAL_RESOURCES: LearningResource[] = [
  {
    id: 'RES-001',
    title: 'Modul 1: Bongkar Strategi Juara Esai Nasional–Internasional',
    resourceType: 'MODULE',
    category: 'Strategi & Ideasi',
    description:
      'Jangan langsung menulis solusi! Pelajari cara membedah akar masalah dan mengubah ide biasa menjadi gagasan yang layak menang di mata juri.',
    fileUrl: 'https://linktr.ee/Gagasin.aja1',
    premiumOnly: false,
    moduleOrder: 1,
    durationMinutes: 35,
    createdAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'RES-002',
    title: 'Modul 2: Merancang Latar Belakang Tajam & Data Kredibel',
    resourceType: 'MODULE',
    category: 'Penulisan Ilmiah',
    description:
      'Teknik menyusun urgensi masalah berbasis data BPS, riset terbaru, dan jurnal bereputasi agar paragraf pembuka langsung mengunci perhatian juri.',
    fileUrl: 'https://linktr.ee/Gagasin.aja1',
    premiumOnly: true,
    moduleOrder: 2,
    durationMinutes: 45,
    createdAt: '2026-12-05T08:00:00Z',
  },
  {
    id: 'RES-003',
    title: 'Modul 3: Teknik Proofreading Mandiri & Sitasi Ilmiah (EYD V)',
    resourceType: 'MODULE',
    category: 'Penyuntingan',
    description:
      'Checklist keutuhan paragraf, kaidah EYD V, alur koherensi antar sub-bab, serta konsistensi daftar pustaka APA/IEEE.',
    fileUrl: 'https://linktr.ee/Gagasin.aja1',
    premiumOnly: true,
    moduleOrder: 3,
    durationMinutes: 30,
    createdAt: '2026-12-08T08:00:00Z',
  },
  {
    id: 'RES-004',
    title: 'Template Kerangka Esai Ilmiah Standar Nasional',
    resourceType: 'TEMPLATE',
    category: 'Template Naskah',
    description:
      'Template DOCX siap pakai lengkap dengan struktur judul memikat, pendahuluan, inovasi gagasan, proyeksi dampak, dan daftar pustaka.',
    fileUrl: 'https://linktr.ee/Gagasin.aja1',
    premiumOnly: false,
    formatType: 'DOCX',
    essayStyle: 'Ilmiah Nasional',
    createdAt: '2026-12-02T08:00:00Z',
  },
  {
    id: 'RES-005',
    title: 'Template Esai Bahasa Inggris (International Standard)',
    resourceType: 'TEMPLATE',
    category: 'Template Naskah',
    description:
      'Struktur esai argumentatif dan akademik berstandar internasional lengkap dengan bank frasa transisi akademik.',
    fileUrl: 'https://linktr.ee/Gagasin.aja1',
    premiumOnly: true,
    formatType: 'DOCX',
    essayStyle: 'Academic International',
    createdAt: '2026-12-09T08:00:00Z',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-GGS-1001',
    studentId: 'USR-STD-01',
    studentName: 'Wahyuni Salsabila',
    studentEmail: 'student@gagasin.aja',
    studentInstitution: 'Universitas Telkom',
    items: [
      {
        id: 'ITM-1001-1',
        packageCode: 'ONE_ON_ONE',
        packageLabel: '03. Kelas One on One (Individu)',
        participationMode: 'INDIVIDU',
        pageCount: 0,
        subtotal: 65000,
      },
      {
        id: 'ITM-1001-2',
        packageCode: 'REGULER_BATCH',
        packageLabel: '02. Kelas Reguler Mentoring / Batch',
        participationMode: 'INDIVIDU',
        pageCount: 0,
        subtotal: 20000,
      },
    ],
    promoCode: 'GAGASIN5K',
    discountAmount: 5000,
    totalAmount: 80000,
    orderStatus: 'ACTIVE',
    paymentStatus: 'VERIFIED',
    paymentMethod: 'QRIS',
    proofImageUrl: DEMO_RECEIPT_SVG,
    proofFileName: 'bukti-qris-wahyuni.png',
    notes: 'Target ikut Lomba Esai Ilmiah Nusantara 2027 (tema ekonomi hijau).',
    assignedMentorId: 'USR-MNT-01',
    assignedMentorName: 'Kak Nadia Juara Esai',
    verifiedBy: 'Tim Admin Gagasin Aja',
    verifiedAt: '2026-12-20T14:20:00Z',
    createdAt: '2026-12-20T11:00:00Z',
  },
  {
    id: 'ORD-GGS-1002',
    studentId: 'USR-STD-02',
    studentName: 'Raka Pratama',
    studentEmail: 'pelajar@gagasin.aja',
    studentInstitution: 'SMAN 1 Bandung',
    teamName: 'Garuda Muda',
    teamMembers: [
      { name: 'Raka Pratama', institution: 'SMAN 1 Bandung' },
      { name: 'Dina Aulia', institution: 'SMAN 1 Bandung' },
    ],
    items: [
      {
        id: 'ITM-1002-1',
        packageCode: 'ONE_ON_ONE',
        packageLabel: '03. Kelas One on One (Tim)',
        participationMode: 'TIM',
        pageCount: 0,
        subtotal: 80000,
      },
    ],
    promoCode: 'PEJUANG10',
    discountAmount: 8000,
    totalAmount: 72000,
    orderStatus: 'PENDING',
    paymentStatus: 'PENDING',
    paymentMethod: 'QRIS',
    proofImageUrl: DEMO_RECEIPT_SVG,
    proofFileName: 'bukti-qris-raka-tim.png',
    notes: 'Pengajuan langganan Tim untuk persiapan NYEO 2027. Sudah bayar via QRIS!',
    createdAt: '2026-12-28T16:40:00Z',
  },
];

export const INITIAL_SUBMISSIONS: EssaySubmission[] = [
  {
    id: 'SUB-001',
    studentId: 'USR-STD-01',
    studentName: 'Wahyuni Salsabila',
    orderId: 'ORD-GGS-1001',
    competitionId: 'CMP-001',
    mentorId: 'USR-MNT-01',
    title: 'EcoGrid AI: Optimasi Mikro-Jaringan Energi Terbarukan untuk Desa Wisata',
    draftUrl: 'https://docs.google.com/document/d/demo-ecogrid-draft',
    pageCount: 9,
    submissionType: 'ONE_ON_ONE',
    remainingRevisions: 1,
    maxRevisions: 2,
    status: 'PERLU_REVISI',
    reviews: [
      {
        id: 'REV-001',
        mentorId: 'USR-MNT-01',
        mentorName: 'Kak Nadia Juara Esai',
        score: 84,
        feedbackNotes:
          'Gagasan utama sangat kuat dan relevan dengan tema Ekonomi Hijau! Perlu mempertajam data konsumsi energi desa di paragraf 2 serta menambahkan tabel perbandingan biaya implementasi.',
        reviewedFileUrl: 'https://docs.google.com/document/d/demo-ecogrid-reviewed',
        createdAt: '2026-12-24T13:15:00Z',
      },
    ],
    revisionLogs: [
      {
        version: 1,
        draftUrl: 'https://docs.google.com/document/d/demo-ecogrid-draft',
        note: 'Draf pertama lengkap pendahuluan hingga penutup.',
        pageCount: 9,
        submittedAt: '2026-12-22T10:00:00Z',
      },
    ],
    createdAt: '2026-12-22T10:00:00Z',
  },
];

export const INITIAL_MENTORSHIPS: MentorshipProgram[] = [
  {
    id: 'MTP-001',
    orderId: 'ORD-GGS-1001',
    studentId: 'USR-STD-01',
    studentName: 'Wahyuni Salsabila',
    mentorId: 'USR-MNT-01',
    mentorName: 'Kak Nadia Juara Esai',
    programType: 'ONE_ON_ONE',
    maxSessions: 3,
    status: 'AKTIF',
    sessions: [
      {
        id: 'SES-001',
        sessionNumber: 1,
        topic: 'Brainstorming & Validasi Kelayakan Gagasan',
        scheduledAt: '2026-12-21 19:30 WIB',
        durationMinutes: 60,
        meetingLink: 'https://meet.google.com/gagasin-sesi-1',
        status: 'SELESAI',
      },
      {
        id: 'SES-002',
        sessionNumber: 2,
        topic: 'Bedah Struktur Argumen, Data BPS & Visualisasi Solusi',
        scheduledAt: '2026-12-30 19:30 WIB',
        durationMinutes: 60,
        meetingLink: 'https://meet.google.com/gagasin-sesi-2',
        status: 'TERJADWAL',
      },
    ],
    milestones: [
      {
        id: 'MLS-001',
        stepName: 'Finalisasi Judul & Peta Masalah (Gagas)',
        targetDate: '2026-12-21',
        isCompleted: true,
      },
      {
        id: 'MLS-002',
        stepName: 'Riset Data Pendukung & Kerangka Solusi (Bahas)',
        targetDate: '2026-12-25',
        isCompleted: true,
      },
      {
        id: 'MLS-003',
        stepName: 'Penulisan Draf Lengkap & Proofreading 1 (Tulis)',
        targetDate: '2027-01-05',
        isCompleted: false,
      },
      {
        id: 'MLS-004',
        stepName: 'Revisi Final, Cek Sitasi & Submit Lomba (Tuntas)',
        targetDate: '2027-01-15',
        isCompleted: false,
      },
    ],
    createdAt: '2026-12-20T14:25:00Z',
  },
];

export const INITIAL_CHAT_ROOMS: ChatRoom[] = [
  {
    id: 'CRM-DIRECT-01',
    roomName: 'Privat: Wahyuni Salsabila × Kak Nadia',
    roomType: 'MENTOR_DIRECT',
    requiredPackage: 'ONE_ON_ONE',
    studentId: 'USR-STD-01',
    mentorId: 'USR-MNT-01',
    description: 'Room pendampingan privat One on One untuk penyusunan hingga submission esai.',
    createdAt: '2026-12-20T14:20:00Z',
  },
  {
    id: 'CRM-BATCH-01',
    roomName: 'Ruang Diskusi Kelas Reguler (Akses Lifetime)',
    roomType: 'BATCH_CLASS',
    requiredPackage: 'REGULER_BATCH',
    mentorId: 'USR-MNT-01',
    description: 'Forum diskusi kelas berkelompok bersama Kak Nadia & sesama peserta Kelas Reguler Mentoring.',
    createdAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'CRM-PEJUANG-01',
    roomName: 'Lounge Pejuang Esai LMS Gagasin.Aja',
    roomType: 'PEJUANG_LOUNGE',
    requiredPackage: 'ANY_PAID',
    mentorId: 'USR-MNT-02',
    description: 'Ruang berbagi gagasan, cari partner tim lomba, dan tanya jawab antar pejuang esai terverifikasi.',
    createdAt: '2026-12-01T08:00:00Z',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'MSG-001',
    roomId: 'CRM-DIRECT-01',
    senderId: 'USR-MNT-01',
    senderName: 'Kak Nadia Juara Esai',
    senderRole: 'MENTOR',
    content:
      'Halo Wahyuni! Selamat bergabung di One on One Gagasin.Aja 🎉 Catatan review draf EcoGrid AI sudah Kakak unggah di menu Ruang Esai ya. Kalau ada bagian yang bikin bingung, langsung tanya di sini!',
    sentAt: '2026-12-24T13:20:00Z',
  },
  {
    id: 'MSG-002',
    roomId: 'CRM-DIRECT-01',
    senderId: 'USR-STD-01',
    senderName: 'Wahyuni Salsabila',
    senderRole: 'STUDENT',
    content:
      'Siap Kak Nadia! Terima kasih banyak feedback-nya, super detail. Aku lagi cari data rasio elektrifikasi dari BPS untuk memperkaya paragraf kedua.',
    sentAt: '2026-12-24T14:02:00Z',
  },
  {
    id: 'MSG-003',
    roomId: 'CRM-BATCH-01',
    senderId: 'USR-MNT-01',
    senderName: 'Kak Nadia Juara Esai',
    senderRole: 'MENTOR',
    content:
      'Halo pejuang esai Kelas Reguler! Selamat datang di Gagasin LMS. Silakan perkenalkan diri, asal kampus/sekolah, dan tema lomba yang sedang diincar ya! 💡',
    sentAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'MSG-004',
    roomId: 'CRM-PEJUANG-01',
    senderId: 'USR-MNT-02',
    senderName: 'Kak Bagas Riset',
    senderRole: 'MENTOR',
    content:
      'Selamat datang di Lounge Pejuang Gagasin.Aja! Jangan tunggu merasa sempurna untuk mulai menulis — lempar ide mentahmu di sini, ayo kita bahas bareng! 🚀',
    sentAt: '2026-12-12T10:15:00Z',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Bagaimana cara mendaftar dan mengaktifkan akses Gagasin.Aja LMS?',
    answer:
      'Cukup pilih 1 atau beberapa paket layanan di kalkulator, buat akun Pelajar/Mahasiswa, lakukan pembayaran lewat QRIS resmi Gagasin.Aja, lalu unggah foto bukti transfer. Setelah Admin memvalidasi (ACC) pembayaranmu, seluruh ruang belajar, modul premium, mentoring, dan chat mentor otomatis terbuka!',
  },
  {
    question: 'Apakah saya bisa mengambil lebih dari satu paket sekaligus?',
    answer:
      'Bisa banget! Kamu dapat menggabungkan Proofreading, Kelas Reguler/Batch, dan Kelas One on One dalam satu transaksi QRIS sekaligus. Kamu juga bisa pakai kode promo PEJUANG10 (diskon 10%) atau GAGASIN5K (potongan Rp5.000).',
  },
  {
    question: 'Apakah pemula yang belum pernah ikut lomba esai bisa bergabung?',
    answer:
      'Sangat bisa! Sesuai slogan kami "Gagas. Bahas. Tuntas.", mentor Gagasin.Aja akan mendampingimu dari nol — mulai dari membedah tema lomba, menemukan ide yang layak menang, menyusun struktur ilmiah, hingga revisi akhir sebelum submit.',
  },
  {
    question: 'Bagaimana perhitungan biaya layanan Proofreading jika naskah lebih dari 15 halaman?',
    answer:
      'Tarif Proofreading sangat transparan: ≤7 halaman Rp20.000, 8–12 halaman Rp35.000, 13–15 halaman Rp40.000. Mulai halaman ke-16 dikenakan tambahan Rp1.000 per halaman. Sudah termasuk fasilitas 1 kali revisi!',
  },
  {
    question: 'Apa beda Kelas One on One Individu (Rp65.000) dan Tim (Rp80.000)?',
    answer:
      'Keduanya mendapatkan 3x pertemuan @1 jam, pendampingan hingga submission, penyusunan timeline, 2x proofreading, dan room chat privat mentor. Mode Tim cocok untuk kamu yang mendaftar lomba berkelompok (2–3 orang) agar seluruh anggota tim bisa ikut berdiskusi dan terdaftar di sistem.',
  },
  {
    question: 'Bagaimana jika saya butuh konsultasi cepat sebelum memilih paket?',
    answer:
      'Kamu bisa langsung chat Contact Person resmi Gagasin.Aja via WhatsApp di +62 896-2636-9749 atau cek informasi pelatihan gratis di Instagram @gagasinaja!',
  },
];
