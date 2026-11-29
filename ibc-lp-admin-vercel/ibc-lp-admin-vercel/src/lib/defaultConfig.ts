import { LPContent, TrackingConfig } from './types';

export const DEFAULT_SECTION_ORDER = [
  'hero',
  'pain',
  'solution',
  'proof',
  'faq',
  'closing',
];

export const BUILTIN_SECTION_LABELS: Record<string, { icon: string; name: string }> = {
  hero: { icon: '🚀', name: 'Hero (Judul & CTA Utama)' },
  pain: { icon: '🔥', name: 'Masalah (3 Kartu Pain)' },
  solution: { icon: '⚡', name: 'Solusi (6 Poin & Metrik)' },
  proof: { icon: '🏆', name: 'Bukti Sosial & Testimoni' },
  faq: { icon: '❓', name: 'FAQ (Tanya Jawab)' },
  closing: { icon: '📝', name: 'Closing, Form & P.S.' },
};

export const DEFAULT_CONTENT: LPContent = {
  slug: 'default',
  lpName: 'LP Utama — Bisnis IBC & Enagic',
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  hiddenSections: [],
  customBlocks: [],

  marqueeText:
    '✦ BISNIS TERARAH & TERSISTEM ✦ MUDAH DIDUPLIKASI ✦ SANGAT MINIM RISIKO ✦ FREE SESI MENTORING ✦ TERBUKTI OLEH RIBUAN ORANG',
  brandTitle: 'Internasional Business Community',
  brandSubtitle: 'Enagic Global Partner',
  ctaButtonText: 'Ambil Peluang, Sekarang!',

  heroEyebrow: '✧ KHUSUS YANG SERIUS INGIN UBAH NASIB FINANSIAL',
  heroTitle: 'Stop Bakar Waktu & Uang Buat Coba-Coba Usaha Sendiri!',
  heroSubhook:
    'Tumpangi Sistem Bisnis Teruji yang Sudah Mengubah Hidup Ribuan Orang — Sangat Minim Risiko & Free Mentoring!',
  heroLead:
    'Gaji habis sebelum akhir bulan, tapi mau mulai usaha takut gagal? Anda tidak perlu mulai dari nol. Di sini semuanya sudah terarah, tersistem, dan tinggal diduplikasi — didukung fondasi perusahaan Jepang Enagic yang kokoh sejak 1974.',
  heroTrustItems: [
    'Terarah & Tersistem',
    'Sangat Minim Risiko',
    'Free Sesi Mentoring',
    'Terbukti Ribuan Orang',
  ],
  heroBadgeTopTitle: 'Fondasi Global',
  heroBadgeTopValue: 'Enagic — Est. 1974',
  heroBadgeBottomTitle: 'Sudah Terbukti',
  heroBadgeBottomValue: 'Ribuan Mitra Bertumbuh',

  painEyebrow: '✦ JUJUR PADA DIRI SENDIRI',
  painTitle: 'Mau Sampai Kapan Kerja Keras Tapi',
  painTitleHighlight: 'Hidup Jalan di Tempat?',
  painCards: [
    {
      num: '01 / FAKTA PAHIT',
      title: 'Gaji Cuma Numpang Lewat',
      desc: 'Berangkat pagi pulang malam bertahun-tahun, tapi tanggal tua selalu megap-megap. Cicilan jalan terus, tabungan segitu-gitu aja.',
    },
    {
      num: '02 / JEBAKAN PEMULA',
      title: 'Nekat Usaha Sendiri = Rawan Boncos',
      desc: '9 dari 10 pemula gagal bukan karena malas, tapi karena jalan tanpa sistem, tanpa mentor, dan nekat trial-error pakai modal sendiri.',
    },
    {
      num: '03 / BIAYA MENUNDA',
      title: 'Makin Ditunda, Makin Berat',
      desc: 'Harga kebutuhan naik tiap tahun, tenaga makin berkurang. Kalau hari ini Anda tidak ambil langkah berbeda, tahun depan nasib Anda akan persis sama!',
    },
  ],

  solutionEyebrow: '✦ KENAPA HARUS MULAI DI SINI?',
  solutionTitle: 'Jangan Ciptakan Roda Baru.',
  solutionTitleHighlight: 'Duplikasi Saja Sistem yang Sudah Terbukti!',
  solutionSubhead:
    'Bersama IBC dan perusahaan global Enagic Jepang, semua hambatan terbesar pemula langsung dipangkas habis:',
  benefits: [
    {
      tag: '01 // TERARAH',
      title: 'Langkah Jelas dari Hari Pertama',
      desc: 'Anti bingung. Tinggal ikut peta jalan praktis yang bisa dikerjakan di sela waktu kerja.',
    },
    {
      tag: '02 // TERSISTEM',
      title: 'Fondasi Enagic Jepang (1974)',
      desc: 'Tidak kerja sendirian. Tumpangi ekosistem global di 29 negara yang sudah teruji 50+ tahun.',
    },
    {
      tag: '03 // BISA DIDUPLIKASI',
      title: 'Tinggal Contek Pola Suksesnya',
      desc: 'Tidak perlu jago jualan. Polanya simpel dan mudah ditiru siapa saja dari nol.',
    },
    {
      tag: '04 // SANGAT MINIM RISIKO',
      title: 'Tanpa Sewa & Stok Menumpuk',
      desc: 'Bebas drama sewa ruko, gaji pegawai, atau barang kedaluwarsa. Risiko terpangkas drastis.',
    },
    {
      tag: '05 // FREE SESI MENTORING',
      title: 'Dibimbing Langsung Praktisi',
      desc: 'Tidak dilepas sendiri. Dapatkan Free Sesi Mentoring bersama mentor yang sudah terbukti hasilnya.',
    },
    {
      tag: '06 // TERBUKTI RIBUAN ORANG',
      title: 'Bukan Teori, Tapi Bukti Nyata',
      desc: 'Sudah mengubah hidup ribuan orang dari berbagai profesi biasa menjadi luar biasa.',
    },
  ],
  metrics: [
    { target: '1974', suffix: '', label: 'Tahun Berdiri' },
    { target: '50', suffix: '+', label: 'Tahun Teruji' },
    { target: '29', suffix: '', label: 'Negara Global' },
    { target: '1000', suffix: '+', label: 'Mitra Terbantu' },
  ],

  proofEyebrow: '✦ BUKAN JANJI KOSONG — INI BUKTINYA',
  proofTitle: 'Mereka Memulai dari',
  proofTitleHighlight: 'Nol. Sekarang Giliran Anda!',
  proofSubhead:
    'Jika guru SDN, petani karet, konsultan, hingga perawat bisa tembus puluhan juta berkat sistem yang bisa diduplikasi ini — apa lagi alasan Anda untuk ragu?',
  proofCards: [
    {
      imageUrl: '/images/proof-1.jpg',
      bigNumber: 'Rp39 Juta',
      name: 'Ibu Eka Dianawati & Bpk. Sispiadi',
      role: 'Guru SDN & Petani Karet',
      source: '@enagicindonesia',
    },
    {
      imageUrl: '/images/proof-2.jpg',
      bigNumber: 'Rp39 Juta',
      name: 'Bpk. Nur Fajri & Ibu Silvi Hidayati',
      role: 'Konsultan Teknik & Perawat',
      source: '@enagicindonesia',
    },
  ],
  proofDisclaimer:
    'Disclaimer: Pencapaian di atas adalah bukti nyata mitra yang dipublikasikan Enagic Indonesia, bukan skema kaya instan tanpa usaha. Hasil setiap orang bergantung pada keseriusan belajar, duplikasi sistem, dan konsistensi eksekusi.',

  faqEyebrow: '✦ JAWABAN JUJUR & TO THE POINT',
  faqTitle: 'Masih Ragu Karena',
  faqTitleHighlight: '3 Hal Ini?',
  faqs: [
    {
      question: 'Saya sibuk kerja & tidak punya pengalaman bisnis sama sekali, bisa ikut?',
      answer:
        'Sangat bisa! Justru sistem ini dibuat agar pemula tidak perlu pusing meraba-raba. Anda tinggal ikuti alurnya, duplikasi polanya, dan dibimbing langsung lewat sesi mentoring.',
    },
    {
      question: 'Apakah masuk Grup WA & ikut Free Sesi Mentoring langsung wajib keluar uang?',
      answer:
        '100% TIDAK! Masuk Grup WA dan mengikuti sesi pengenalan & mentoring awal sepenuhnya GRATIS. Pelajari dulu sistemnya sampai benar-benar paham, baru Anda putuskan sendiri.',
    },
    {
      question: 'Kenapa disebut sangat minim risiko?',
      answer:
        'Karena Anda tidak terbebani biaya operasional besar seperti sewa tempat, gaji karyawan, riset produk dari nol, maupun risiko stok barang menumpuk. Anda langsung menumpang pada sistem bisnis global Enagic yang sudah terbukti lebih dari 50 tahun.',
    },
  ],

  closingEyebrow: '✦ KUOTA KLOTER PEKAN INI TERBATAS',
  closingTitle: 'Siap Ubah Hidup?',
  closingTitleHighlight: 'Ambil Peluang, Sekarang!',
  closingSubhead: 'Isi form 15 detik di samping, langsung dapat:',
  valueStack: [
    { title: 'Grup WA Eksklusif IBC', desc: 'Peta jalan bisnis terarah & tersistem.' },
    { title: 'FREE Sesi Mentoring', desc: 'Dibimbing langsung praktisi dari nol.' },
    { title: 'Pola Siap Duplikasi', desc: 'Minim risiko & terbukti ribuan orang.' },
  ],
  priceBadgeText: '100% GRATIS',
  priceBadgeSub: '• Kuota Mentoring Dibatasi Per Kloter',

  formBadge: 'Butuh 15 Detik • 100% Gratis',
  formTitle: 'Amankan Slot Free Mentoring Anda',
  riskReversalText: '🔒 100% Gratis & Bebas Risiko. Tidak ada kewajiban membeli apa pun.',
  psText:
    'Mengisi form ini cuma butuh 15 detik dan 100% gratis. Tidak ada ruginya Anda masuk dan melihat langsung sistem yang sudah mengubah hidup ribuan orang. Tapi menundanya hari ini berarti Anda rela membiarkan kondisi finansial Anda tetap sama tahun depan!',
  footerCopyright:
    '© 2026 Internasional Business Community (IBC). Independent Distributor Partner of Enagic Indonesia.',
  footerDisclaimer:
    'Seluruh informasi dan ilustrasi pencapaian bersifat edukatif serta bukan jaminan penghasilan instan. Hasil setiap mitra bergantung pada proses belajar, duplikasi sistem, dan konsistensi masing-masing.',
  mobileStickyTitle: 'Mau Bisnis Tersistem & Minim Risiko?',
  mobileStickySub: 'Klaim Free Mentoring 100% Gratis',
};

export const DEFAULT_TRACKING: TrackingConfig = {
  waGroupUrl: 'https://chat.whatsapp.com/GANTI_DENGAN_LINK_GRUP_WA_ANDA',
  adminWhatsapp: '6281234567890',
  autoRedirectGroup: true,
  metaPixelId: '',
  metaCapiToken: '',
  tiktokPixelId: '',
  ga4Id: '',
  followUpTemplates: [
    {
      label: 'Sapaan Awal (Cek Masuk Grup)',
      message:
        'Halo Kak {nama}, salam kenal saya Admin IBC. Terima kasih sudah mendaftar untuk klaim Free Sesi Mentoring. Apakah Kakak sudah berhasil masuk ke Grup WA Eksklusif IBC? Jika belum, ini linknya ya Kak: {grup}',
    },
    {
      label: 'Follow-Up H+1 (Tanya Kendala)',
      message:
        'Halo Kak {nama}, apa kabar? Kemarin Kakak sempat isi fokus utamanya: "{alasan}". Untuk sesi Free Mentoring terdekat sudah kami siapkan jadwalnya, Kakak lebih nyaman ikut sesi Siang atau Malam?',
    },
    {
      label: 'Reminder H-0 (Jadwal Mentoring)',
      message:
        'Halo Kak {nama}, mengingatkan hari ini jadwal Free Sesi Mentoring IBC akan segera dimulai. Pastikan Kakak sudah mengamankan waktunya ya agar tidak ketinggalan materi peta jalan bisnisnya!',
    },
  ],
};
