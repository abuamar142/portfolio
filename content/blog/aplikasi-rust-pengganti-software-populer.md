---
title: "Aplikasi Rust yang Mulai Menggantikan Software Terkenal"
slug: aplikasi-rust-pengganti-software-populer
date: 2026-12-25
excerpt: "Pemutar musik, WhatsApp, File Explorer, sampai Photoshop: semuanya sekarang punya versi Rust yang gratis dan ringan. Ini yang menarik, apa kekurangannya, dan cara menghindari versi palsunya."
tags: [Rust, Tools, Open Source]
---

Pemutar YouTube Music yang unduhannya 14 MB. File manager yang membuang 20.000 file dalam 0,2 detik. Editor foto mirip Photoshop yang gratis.

Beberapa bulan terakhir, GitHub ramai oleh aplikasi seperti ini. Polanya sama: ambil software terkenal, tulis ulang dari nol dengan **Rust**, lalu bagikan gratis.

Ini beberapa yang paling menarik, lengkap dengan kekurangannya. Satu catatan dulu: angka performa di tulisan ini berasal dari pembuat aplikasinya, jadi anggap sebagai klaim, bukan hasil uji independen.

## Kenapa tiba-tiba banyak?

**Aplikasi desktop sekarang banyak yang sebenarnya browser.** Spotify dan banyak aplikasi lain menampilkan halaman web di dalam Chromium. Praktis untuk pembuatnya, tapi RAM kita yang membayar.

**Rust menawarkan jalan lain.** Hasilnya program native yang kecil, cepat, dan bahasanya mencegah banyak bug memori sejak kode dikompilasi.

**AI membuat penulisan ulang jauh lebih murah.** Proyek yang dulu butuh tim dan waktu bertahun-tahun sekarang bisa muncul dalam hitungan minggu. Ini juga alasan untuk berhati-hati: cepat jadi tidak sama dengan matang.

## Musik

### Aeri, untuk YouTube Music

[Aeri](https://aerimusic.app/) (dulu bernama ytm-rs) adalah aplikasi YouTube Music untuk Windows, macOS, dan Linux. Yang paling menonjol adalah **lirik karaoke per kata**, termasuk romanisasi dan terjemahan untuk lagu Jepang atau Korea.

Menurut pembuatnya, Aeri memakai sekitar 130 MB memori saat memutar lagu, dibanding 496 MB untuk YouTube Music di Chrome. Ada juga fitur mendengarkan bersama sampai 16 orang dan pemindahan playlist dari Spotify.

**Yang perlu diketahui:** ini klien tidak resmi. Kalau YouTube mengubah sistemnya, pemutaran atau login bisa terganggu.

### Spotifast, untuk Spotify

[Spotifast](https://spotifast.rocks/) melakukan hal serupa untuk Spotify, dengan bonus nostalgia: equalizer sepuluh band dan **skin Winamp**.

**Yang perlu diketahui:** untuk memutar lagu tetap butuh Spotify Premium. Aplikasi ini tidak menghapus iklan dan tidak membuka fitur berbayar.

## HP dan laptop jadi satu: NectarLink

[NectarLink](https://nectarlink.org/) menghubungkan HP Android dengan PC. Notifikasi, SMS, telepon, file, clipboard, sampai layar HP bisa diakses dari laptop.

Pembuatnya bercerita ia lelah memakai tiga aplikasi sekaligus: Phone Link untuk notifikasi, KDE Connect untuk clipboard, dan LocalSend untuk file. Jadi ia membuat satu yang mengerjakan semuanya.

Bagian terbaiknya: **tanpa akun dan tanpa cloud**. Di jaringan yang sama, kedua perangkat berbicara langsung dan terenkripsi.

**Yang perlu diketahui:** versinya masih 0.1.7, dan versi macOS masih pratinjau. Aplikasi Android-nya dipasang lewat APK dan meminta izin yang luas, jadi aktifkan seperlunya saja.

## WhatsApp tanpa browser: ZapFast

[ZapFast](https://zapfast.rocks/) dibuat oleh orang yang sama dengan Spotifast. Dalam uji pembuatnya di Linux, aplikasi ini memakai sekitar 200 MB RAM saat diam, dibanding 1,13 GB untuk WhatsApp Web. Tampilannya tersedia dalam bahasa Indonesia, bahkan Jawa dan Sunda.

**Yang perlu diketahui, dan ini penting:** pembuatnya sendiri menulis bahwa aplikasi ini mungkin melanggar ketentuan WhatsApp, dan akun yang memakai klien tidak resmi **bisa dibatasi**. Jangan dipakai dengan nomor utama atau nomor kerja.

## Pengganti File Explorer: Arke dan rustyfiles

Kalau kamu pernah menunggu File Explorer menghapus ribuan file `node_modules`, dua proyek ini dibuat untukmu.

- **[Arke](https://github.com/Koimsurai/Arke)** untuk Windows. Dalam uji pembuatnya, mengirim sekitar 20.000 file ke Recycle Bin selesai dalam 0,2 detik, sedangkan File Explorer butuh 22 detik.
- **[rustyfiles](https://rustyfiles.com/)** untuk Windows dan macOS. Klaimnya, folder berisi 100.000 file terbuka dalam sekitar seperlima detik.

Keduanya punya tab, dua panel, dan pencarian cepat.

**Yang perlu diketahui:** antivirus kadang menandai aplikasi baru seperti ini. rustyfiles, misalnya, menjelaskan bahwa peringatan dari Microsoft Defender adalah salah deteksi. Masalahnya, versi palsunya juga ada. Saya bahas di bawah.

## Alat kreatif: PhotoCraft dan Concat

[PhotoCraft](https://github.com/storytold/photocraft) adalah yang paling ramai, dengan lebih dari 85 ribu bintang di GitHub. Ia meniru cara kerja Photoshop: layer, mask, adjustment layer, dan bisa membuka file PSD.

[Concat](https://concatapp.com/) mengincar pengguna CapCut. Ada caption otomatis, hapus latar, dan ekspor 4K, tanpa watermark dan tanpa akun. Semuanya diproses di perangkat sendiri.

**Yang perlu diketahui:** PhotoCraft menyebut dirinya masih alfa awal dan **belum bisa menggantikan Photoshop untuk kerja profesional harian**. Concat masih beta. Cocok untuk dicoba, belum untuk pekerjaan klien yang tenggatnya besok.

## Bukan cuma proyek hobi

Kalau hanya proyek kecil, ini bisa dianggap tren sesaat. Tapi nama besar juga bergerak ke arah yang sama:

- **Discord** meninggalkan Electron. Klien barunya, Phoenix, sebagian besar ditulis dengan Rust dan [sedang dibuka bertahap](https://www.heise.de/en/news/Discord-starts-early-access-to-new-Rust-based-client-11558758.html) untuk pelanggan Nitro.
- **OpenCode**, agen coding open source, juga [mengganti Electron](https://opencode.ai/changelog/v2.6.0) dengan aplikasi native berbasis Rust pada 17 Desember.
- **Linux 7.4** [menghapus driver Binder versi C](https://www.theregister.com/columnists/2026/12/12/rustifarians-or-crustacean-rust-grows-ever-more-important-in-linux/5316030) dan hanya memakai versi Rust. Binder adalah jalur komunikasi antaraplikasi di Android.

Tapi Rust bukan jaminan aman dari segala bug. Awal Desember, `sudo-rs`, pengganti `sudo` di Ubuntu, [mendapat perbaikan celah](https://ubuntu.com/security/notices/USN-9731-1) yang bisa membocorkan apakah sebuah file ada atau tidak. Itu kesalahan logika, dan tidak ada bahasa yang mencegah semuanya.

## Hati-hati, versi palsunya berisi malware

Ini bagian yang paling penting.

Aplikasi yang mendadak populer adalah umpan yang bagus. Contohnya bulan ini:

- Situs tiruan **Arke** dan sebuah repository GitHub palsunya [menyebarkan trojan](https://github.com/Koimsurai/Arke/issues/1034). Keduanya sudah diturunkan.
- Situs tiruan **rustyfiles** [dilaporkan memasang penambang kripto](https://github.com/gelenmedya/rustyfiles/issues/1204).
- Situs tiruan **WinRust**, pengganti taskbar Windows, [memasang pencuri password dan perekam ketikan](https://hol.org/blog/winrust-fake-site-malware). Situs palsunya sempat muncul di hasil teratas Google, dan aplikasi aslinya ikut diunduhkan supaya korban tidak curiga.

Cara mengurangi risikonya:

1. **Mulai dari repository GitHub resminya**, lalu ikuti tautan dari sana. Jangan mulai dari hasil pencarian.
2. **Periksa pemilik repository, bukan hanya namanya.** Salinan dengan nama dan deskripsi yang sama sangat mudah dibuat.
3. **Jangan menempelkan perintah ke PowerShell atau Terminal** dari komentar atau pesan orang asing.
4. **Coba dulu di perangkat atau akun yang tidak penting**, terutama untuk aplikasi yang meminta login.

## Mana yang layak dicoba dulu?

| Kebutuhan | Coba | Risiko utamanya |
| --- | --- | --- |
| YouTube Music | Aeri | Klien tidak resmi |
| Spotify | Spotifast | Butuh Premium |
| HP dan PC | NectarLink | Masih versi awal |
| File Explorer | Arke, rustyfiles | Banyak tiruan |
| Edit foto, video | PhotoCraft, Concat | Alfa dan beta |
| WhatsApp | ZapFast | Akun bisa dibatasi |

Kalau mau mulai dari yang risikonya paling kecil, pilih aplikasi yang tidak butuh login, misalnya file manager. Unduh dari sumber resminya, dan biarkan aplikasi lama tetap terpasang.

Tidak semua proyek ini akan bertahan. Banyak yang dikerjakan satu orang, dan umurnya baru hitungan bulan. Tapi arahnya jelas: pengguna mulai menuntut aplikasi yang ringan lagi, dan sekarang ada yang membuatnya.

*Versi dan angka di tulisan ini dicek pada 25 Desember 2026.*
