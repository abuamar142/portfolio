/**
 * Wording that exists only in the CV, in both languages. The profile data holds
 * more detail than two pages can carry, so the CV keeps its own short version
 * here. Names, dates, contacts, education and skills still come from the data.
 */
export type Lang = 'en' | 'id'
export type Text = Record<Lang, string>

export const LABELS = {
  summary: { en: 'Summary', id: 'Ringkasan' },
  experience: { en: 'Experience', id: 'Pengalaman' },
  projects: { en: 'Selected projects', id: 'Proyek pilihan' },
  openSource: { en: 'Open source', id: 'Open source' },
  education: { en: 'Education', id: 'Pendidikan' },
  certificates: { en: 'Certifications', id: 'Sertifikat' },
  skills: { en: 'Skills', id: 'Keahlian' },
  gpa: { en: 'GPA', id: 'IPK' },
  allCertificates: { en: 'All certificates', id: 'Semua sertifikat' },
  story: { en: 'Project story', id: 'Cerita proyek' },
} satisfies Record<string, Text>

/** `project` is a title in the profile data; its story, once published, is linked. */
interface ProjectRef {
  project?: string
}

export interface JobCopy {
  position: Text
  points: (Text & ProjectRef)[]
  /** Replaces the technologies in the data. */
  technologies?: string[]
}

/** By `company | position` as stored in the profile data. */
export const JOBS: Record<string, JobCopy | undefined> = {
  'Experience Hub Indonesia | Software Engineer & COO': {
    position: { en: 'Software Engineer & COO', id: 'Software Engineer & COO' },
    points: [
      {
        en: 'Building a software house with Zaidan Fahmi, serving businesses, schools, public agencies and small companies.',
        id: 'Merintis software house bersama Zaidan Fahmi, untuk bisnis, sekolah, instansi, dan UMKM.',
      },
      {
        en: 'Run operations and projects while still writing code, including the company website.',
        id: 'Menangani operasional dan proyek, sambil tetap ikut menulis kode, termasuk situs perusahaannya.',
      },
    ],
  },
  'Ikavia Digital Nusantara | Mobile Engineer': {
    position: { en: 'Mobile Engineer', id: 'Mobile Engineer' },
    points: [
      {
        en: 'Main contributor to WACCA and WACCA Mitra, two Flutter apps for pickup-and-delivery laundry, both live on Google Play.',
        id: 'Kontributor utama WACCA dan WACCA Mitra, dua aplikasi Flutter untuk laundry antar-jemput yang sudah rilis di Google Play.',
        project: 'WACCA - Laundry Antar-Jemput',
      },
      {
        en: 'Built ordering, payment, chat, walk-in cashier, finance and notification features with BLoC and clean architecture.',
        id: 'Membangun fitur pesanan, pembayaran, chat, kasir walk-in, keuangan, dan notifikasi dengan BLoC dan clean architecture.',
      },
      {
        en: 'Set up automated builds for Firebase App Distribution and Play Console, and rebuilt the landing page in React.',
        id: 'Menyiapkan build otomatis ke Firebase App Distribution dan Play Console, serta menulis ulang landing page dengan React.',
      },
    ],
  },
  'Berijalan Technocenter | Fullstack JavaScript Developer (Freelance)': {
    position: {
      en: 'Full-Stack JavaScript Developer (Freelance)',
      id: 'Fullstack JavaScript Developer (Freelance)',
    },
    points: [
      {
        en: 'ACC Bid for ACC: full-stack JavaScript and the React Native app.',
        id: 'ACC Bid untuk ACC: fullstack JavaScript dan aplikasi React Native.',
      },
      {
        en: 'IDMS for Setir Kanan: React Native app. Teman Seva for Seva: full-stack JavaScript.',
        id: 'IDMS untuk Setir Kanan: aplikasi React Native. Teman Seva untuk Seva: fullstack JavaScript.',
      },
    ],
  },
  'Berijalan Technocenter | Fullstack JavaScript Developer (Magang)': {
    position: {
      en: 'Full-Stack JavaScript Developer (Internship)',
      id: 'Fullstack JavaScript Developer (Magang)',
    },
    points: [
      {
        en: 'Worked on the IDMS mobile app in React Native; trained in Spring Boot, Angular, system design and PL/SQL.',
        id: 'Mengerjakan aplikasi mobile IDMS dengan React Native; mempelajari Spring Boot, Angular, system design, dan PL/SQL.',
      },
    ],
    technologies: ['React Native', 'JavaScript', 'TypeScript', 'Spring Boot', 'Angular', 'PL/SQL'],
  },
  'Refactory | Full Stack Software Engineer (Magang)': {
    position: {
      en: 'Full-Stack Software Engineer (Internship)',
      id: 'Full-Stack Software Engineer (Magang)',
    },
    points: [
      {
        en: 'Built mobile (Flutter), web (React) and backend (Supabase, Raiden) parts of team projects.',
        id: 'Membangun bagian mobile (Flutter), web (React), dan backend (Supabase, Raiden) dalam proyek tim.',
      },
      {
        en: 'Wrote C4 models, database schemas and API contracts, and automated builds with GitHub Actions.',
        id: 'Menyusun C4 Model, skema database, dan API contract, serta mengotomatiskan build dengan GitHub Actions.',
      },
    ],
  },
  'Bangkit Academy led by Google, GoTo, & Traveloka | Mobile Development Cohort': {
    position: { en: 'Mobile Development Cohort', id: 'Peserta Mobile Development' },
    points: [
      {
        en: 'Graduated from a six-month Android program in Kotlin and Jetpack Compose; the final project was an app that detects coffee plant disease from photos.',
        id: 'Lulus program Android enam bulan dengan Kotlin dan Jetpack Compose; proyek akhirnya aplikasi pendeteksi penyakit tanaman kopi dari foto.',
      },
    ],
  },
  'PERMIKOMNAS Wilayah 8 - Yogyakarta | Bendahara Wilayah': {
    position: { en: 'Regional Treasurer', id: 'Bendahara Wilayah' },
    points: [
      {
        en: "Managed the student organisation's regional budget and financial reports.",
        id: 'Mengelola anggaran dan laporan keuangan organisasi mahasiswa tingkat wilayah.',
      },
    ],
    technologies: [],
  },
}

export interface Entry extends ProjectRef {
  name: Text
  text: Text
  url: string
  technologies?: string[]
}

const same = (text: string): Text => ({ en: text, id: text })

export const PROJECTS: Entry[] = [
  {
    name: { en: 'MTsN 14 Jombang school platform', id: 'Sistem digital MTsN 14 Jombang' },
    text: {
      en: 'School website, RFID attendance that keeps recording while the internet is down, and one account for the portal, attendance, LMS and report system.',
      id: 'Situs madrasah, absensi RFID yang tetap mencatat saat internet putus, dan satu akun untuk portal, absensi, LMS, dan rapor.',
    },
    url: 'https://mtsn14jombang.sch.id',
    project: 'MTsN 14 Jombang - Absensi RFID dan SSO',
    technologies: ['Laravel', 'Filament', 'React', 'TypeScript', 'Hono'],
  },
  {
    name: same('PPRTQ Bagorwetan'),
    text: {
      en: 'Website of a Quran memorisation school, with a staff panel for students, recitation records and grades.',
      id: 'Situs pondok tahfidz, dengan panel pengurus untuk data santri, setoran hafalan, dan penilaian.',
    },
    url: 'https://pprtq-bagorwetan.experiencehub.id',
    project: 'PPRTQ Bagorwetan - Pondok Tahfidz',
    technologies: ['Rust', 'Axum', 'React', 'PostgreSQL'],
  },
  {
    name: same('SIKAT-Asrama'),
    text: {
      en: 'Dormitory management for a boarding school in Cilacap: card-scan attendance, leave permits, violation points and printable reports.',
      id: 'Tata kelola asrama Sekolah Rakyat di Cilacap: absensi scan kartu, izin keluar-pulang, poin pelanggaran, dan laporan siap cetak.',
    },
    url: '',
    project: 'SIKAT-Asrama - Tata Kelola Asrama',
    technologies: ['Laravel', 'Filament', 'PostgreSQL', 'Docker'],
  },
  {
    name: same('Tenun Ikat Medali Mas'),
    text: {
      en: 'Bilingual company site with a fabric catalogue, blog and admin panel for a weaving house in Kediri.',
      id: 'Situs dua bahasa dengan katalog kain, blog, dan panel admin untuk rumah tenun di Kediri.',
    },
    url: 'https://www.tenun-medalimas.store',
    project: 'Tenun Ikat Medali Mas - Katalog Kain',
    technologies: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL'],
  },
  {
    name: same('Runway'),
    text: {
      en: 'Status bar mod for Herdr that shows plan usage, pace and reset time for AI coding tools.',
      id: 'Mod status bar Herdr yang menampilkan pemakaian plan, pace, dan waktu reset untuk tool coding AI.',
    },
    url: 'https://github.com/abuamar142/herdr-runway',
    project: 'Runway',
    technologies: ['JavaScript', 'Python'],
  },
]

export const OPEN_SOURCE: Entry[] = [
  {
    name: same('MixMusic'),
    text: {
      en: 'Six merged pull requests, including control over HTTP, YouTube search and podcast playback order.',
      id: 'Enam pull request digabung, termasuk kontrol lewat HTTP, pencarian YouTube, dan urutan putar podcast.',
    },
    url: 'https://github.com/fzn0x/mixmusic',
  },
  {
    name: same('Noctalia'),
    text: {
      en: 'Author of the Murattal and QR Share plugins; fixed search in the Portctl plugin.',
      id: 'Pembuat plugin Murattal dan QR Share; memperbaiki pencarian di plugin Portctl.',
    },
    url: 'https://github.com/noctalia-dev/community-plugins',
  },
  {
    name: same('Streak'),
    text: {
      en: 'Added habit duplication to the Flutter habit tracker, released in 2.1.0.',
      id: 'Menambah fitur duplikat habit di aplikasi Flutter ini, dirilis di versi 2.1.0.',
    },
    url: 'https://github.com/InlitX/streak',
  },
  {
    name: same('Mochy Desktop'),
    text: {
      en: 'Fixed copy and paste on Wayland, released in 1.0.7.',
      id: 'Memperbaiki salin-tempel di Wayland, dirilis di versi 1.0.7.',
    },
    url: 'https://github.com/ryukeicii/Mochy-Desktop',
  },
  {
    name: same('libfprint'),
    text: {
      en: 'Ported a driver for an unsupported ELAN fingerprint sensor and reported the findings upstream.',
      id: 'Mem-porting driver untuk sensor sidik jari ELAN yang belum didukung dan melaporkan temuannya ke upstream.',
    },
    url: 'https://github.com/abuamar142/libfprint-elanmoc2',
  },
]

/** Certificates worth the space, by title in the data, in print order. */
export const CERTIFICATES: Record<string, Text> = {
  'Graduation Certificate - Bangkit 2024 (Mobile Development - Android)': {
    en: 'Bangkit 2024 Graduate, Mobile Development (Android)',
    id: 'Lulusan Bangkit 2024, Mobile Development (Android)',
  },
  'Belajar Pengembangan Aplikasi Android Intermediate': {
    en: 'Intermediate Android App Development',
    id: 'Belajar Pengembangan Aplikasi Android Intermediate',
  },
  'Belajar Penerapan Machine Learning untuk Android': {
    en: 'Applied Machine Learning for Android',
    id: 'Belajar Penerapan Machine Learning untuk Android',
  },
  'Belajar Prinsip Pemrograman SOLID': {
    en: 'SOLID Programming Principles',
    id: 'Belajar Prinsip Pemrograman SOLID',
  },
  'English for Business Communication': {
    en: 'English for Business Communication',
    id: 'English for Business Communication',
  },
}
