import type { SearchItem } from './search'

interface StaticSurface {
  to: string
  title: string
  subtitle: string
  /** Extra words that should find this surface. */
  aliases: string[]
}

const SECTIONS: StaticSurface[] = [
  { to: '/#about', title: 'About', subtitle: 'Tentang', aliases: ['tentang', 'bio', 'profil', 'profile'] },
  {
    to: '/#experiences',
    title: 'Experience',
    subtitle: 'Pengalaman',
    aliases: ['pengalaman', 'kerja', 'work', 'career', 'karier'],
  },
  {
    to: '/#projects',
    title: 'Projects',
    subtitle: 'Proyek',
    aliases: ['proyek', 'portofolio', 'portfolio', 'karya'],
  },
  {
    to: '/#skills',
    title: 'Skills',
    subtitle: 'Keahlian',
    aliases: ['keahlian', 'skill', 'stack', 'teknologi'],
  },
  {
    to: '/#education',
    title: 'Education',
    subtitle: 'Pendidikan',
    aliases: ['pendidikan', 'kuliah', 'kampus', 'sekolah'],
  },
  {
    to: '/#achievements',
    title: 'Achievements',
    subtitle: 'Pencapaian',
    aliases: ['pencapaian', 'sertifikat', 'penghargaan', 'certificate', 'award'],
  },
  {
    to: '/#contact',
    title: 'Contact',
    subtitle: 'Kontak',
    aliases: ['kontak', 'email', 'hubungi', 'hire', 'kerja sama'],
  },
]

const PAGES: StaticSurface[] = [
  { to: '/explore', title: 'Explore', subtitle: 'Jelajahi', aliases: ['jelajahi', 'katalog', 'index', 'daftar'] },
  { to: '/news', title: 'Kabar teknologi', subtitle: 'Berita harian', aliases: ['news', 'berita', 'kabar'] },
  { to: '/blogs', title: 'Blog', subtitle: 'Catatan', aliases: ['catatan', 'tulisan', 'artikel', 'posts'] },
  { to: '/quotes', title: 'Quotes', subtitle: 'Kutipan', aliases: ['kutipan', 'kata mutiara', 'quote'] },
  { to: '/snippets', title: 'Snippets', subtitle: 'Cuplikan', aliases: ['cuplikan', 'kode', 'code', 'vault'] },
  { to: '/links', title: 'Link Archive', subtitle: 'Arsip Tautan', aliases: ['arsip', 'tautan', 'bookmark', 'referensi'] },
  { to: '/feedback', title: 'Feedback', subtitle: 'Masukan', aliases: ['masukan', 'saran', 'kritik', 'pesan'] },
  {
    to: '/qr',
    title: 'QR Maker',
    subtitle: 'QR code generator',
    aliases: ['qr', 'qrcode', 'barcode', 'scan', 'qr code'],
  },
  {
    to: '/remove-bg',
    title: 'Background Remover',
    subtitle: 'Hapus latar foto',
    aliases: ['hapus latar', 'background', 'bg', 'removebg', 'foto'],
  },
  {
    to: '/json',
    title: 'JSON Formatter',
    subtitle: 'Format & validasi JSON',
    aliases: ['json', 'format', 'beautify', 'minify', 'validator', 'prettify'],
  },
  {
    to: '/base64',
    title: 'Base64',
    subtitle: 'Encode / decode Base64',
    aliases: ['base64', 'encode', 'decode', 'b64', 'base64url'],
  },
  {
    to: '/hash',
    title: 'Hash',
    subtitle: 'SHA-1 / 256 / 384 / 512',
    aliases: ['hash', 'sha', 'sha256', 'checksum', 'digest', 'md5'],
  },
  {
    to: '/tebak-kata',
    title: 'Tebak Kata',
    subtitle: 'Game anagram multiplayer',
    aliases: ['game', 'permainan', 'tebak', 'anagram', 'kata', 'skor', 'room', 'multiplayer'],
  },
  {
    to: '/waktu',
    title: 'Waktu',
    subtitle: 'Jam, timer, stopwatch, pomodoro',
    aliases: ['waktu', 'alat waktu', 'time tools', 'alat bantu waktu'],
  },
  {
    to: '/waktu?mode=clock',
    title: 'Jam',
    subtitle: 'Waktu sekarang & zona waktu',
    aliases: ['jam', 'clock', 'waktu sekarang', 'jam sekarang', 'zona waktu', 'timezone'],
  },
  {
    to: '/waktu?mode=timer',
    title: 'Timer',
    subtitle: 'Hitung mundur dengan alarm',
    aliases: ['timer', 'countdown', 'hitung mundur', 'pengatur waktu', 'alarm'],
  },
  {
    to: '/waktu?mode=stopwatch',
    title: 'Stopwatch',
    subtitle: 'Pengukur waktu & catatan lap',
    aliases: ['stopwatch', 'lap', 'putaran', 'split', 'pengukur waktu'],
  },
  {
    to: '/waktu?mode=pomodoro',
    title: 'Pomodoro',
    subtitle: 'Sesi fokus, istirahat & daftar tugas',
    aliases: ['pomodoro', 'fokus', 'focus', 'istirahat', 'break', 'tugas', 'task', 'todo', 'checklist'],
  },
  {
    to: '/uuid',
    title: 'UUID',
    subtitle: 'Generator UUID v4',
    aliases: ['uuid', 'guid', 'uuidv4', 'id generator'],
  },
  {
    to: '/timestamp',
    title: 'Timestamp',
    subtitle: 'Unix ↔ tanggal',
    aliases: ['timestamp', 'unix', 'epoch', 'tanggal', 'date', 'waktu', 'time'],
  },
  {
    to: '/jwt',
    title: 'JWT Decoder',
    subtitle: 'Baca header & payload',
    aliases: ['jwt', 'token', 'bearer', 'decode token', 'jose'],
  },
]

function toItem(surface: StaticSurface, index: number, kind: SearchItem['kind']): SearchItem {
  return {
    id: `static-${kind}-${index}`,
    kind,
    title: surface.title,
    subtitle: surface.subtitle,
    to: surface.to,
    body: surface.aliases.join(' '),
    tags: surface.aliases,
  }
}

/** The landing sections and pages, so a tool is found by name and not only in a post. */
export function staticItems(): SearchItem[] {
  return [
    ...SECTIONS.map((surface, i) => toItem(surface, i, 'section')),
    ...PAGES.map((surface, i) => toItem(surface, i, 'page')),
  ]
}
