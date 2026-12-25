---
title: "5 Kabar Teknologi Akhir 2026 yang Perlu Diketahui Developer"
slug: kabar-teknologi-developer-desember-2026
date: 2026-12-25
excerpt: "Editor AI yang bisa diretas hanya dengan membuka folder, paket Python resmi yang dibajak, 548 celah kernel dalam sehari, dan dua kabar lain. Plus apa yang sebaiknya kamu lakukan."
tags: [Berita, Keamanan, AI]
---

Menjelang tahun baru biasanya kabar teknologi sepi. Tahun ini tidak.

Saya pilih lima yang dampaknya terasa untuk pekerjaan developer, bukan yang paling heboh. Di setiap kabar ada bagian **yang bisa dilakukan**, karena berita tanpa tindakan cuma menambah cemas.

## 1. Membuka folder saja bisa menjalankan kode jahat

Pada 21 Desember, Pluto Security [melaporkan](https://pluto.security/blog/ai-ides-zero-click-rce/) bahwa beberapa editor AI masih membawa celah lama dari VS Code, yaitu CVE-2026-70094.

Lewat celah ini, sebuah repository bisa menjalankan program **begitu foldernya dibuka**, sebelum editor sempat bertanya "Do you trust the authors?".

Microsoft sudah memperbaikinya di VS Code 1.145.3 pada 10 November. Masalahnya, banyak editor AI adalah turunan VS Code dan harus memasukkan perbaikan itu sendiri. Status per 21 Desember menurut laporan tersebut:

- **Sudah diperbaiki:** VS Code 1.145.3 dan Devin Desktop 3.17.16.
- **Masih rentan saat diuji:** Google Antigravity 2.8.0, Grok Build 3.34.14, dan Positron 2026.11.1-4.
- **Belum dipastikan:** Kiro 1.7.25 sudah memuat komponen yang diperbaiki, tapi belum diuji ulang.

**Yang bisa dilakukan:** perbarui editormu hari ini. Untuk repository dari orang yang tidak kamu kenal, baca dulu di browser atau buka di mesin virtual.

## 2. Paket Python resmi dibajak lewat bot-nya sendiri

Pada 22 Desember, `pymilvus` versi 3.0.6 di PyPI ternyata [berisi pencuri kredensial](https://research.jfrog.com/post/pymilvus-pypi-compromise/). Ini SDK resmi untuk database vektor Milvus, dengan sekitar 3,3 juta unduhan per bulan.

Yang membuatnya menarik: ini bukan paket tiruan. Penyerang menguasai **akun bot CI** proyek itu, mendorong kode langsung ke `master`, lalu sistem rilis resminya yang membangun dan menerbitkan paket tersebut.

Yang diincar adalah kredensial AWS, Azure, Kubernetes, Git, dan juga konfigurasi alat AI seperti Claude Code, Codex, dan Gemini.

Untungnya, kode pencurinya punya bug. Menurut JFrog, ia gagal sebelum sempat mengirim data. Itu keberuntungan, bukan perlindungan.

**Yang bisa dilakukan:**

- Jalankan `pip show pymilvus`. Kalau versinya 3.0.6, hapus, pasang versi yang bersih, lalu ganti semua kredensial di mesin itu.
- Periksa repository-mu sendiri: akun bot mana yang boleh mendorong kode ke branch utama tanpa review?

## 3. 548 celah kernel Linux diumumkan dalam sehari

Pada 22 Desember, tim kernel Linux [menerbitkan 548 nomor CVE](https://lists.openwall.net/linux-cve-announce/2026/12/22/) sekaligus.

Angkanya terdengar mengerikan, tapi ada konteksnya. Tim kernel memang memberi nomor CVE untuk hampir setiap perbaikan bug, dan nomor itu baru keluar **setelah** perbaikannya tersedia. Hari itu juga bukan rekor: 3 Desember lebih banyak.

Yang patut diperhatikan adalah CVE-2026-146388 di driver TUN. Bug ini sudah ada sejak 2012 dan memungkinkan pengguna lokal membaca memori kernel.

**Yang bisa dilakukan:** kalau kamu mengelola VPS, pasang pembaruan keamanan dan **reboot**. Kernel baru tidak aktif sebelum server dinyalakan ulang, dan langkah ini yang paling sering terlupa. Cocokkan dengan pengumuman distro-mu, karena nomor versinya bisa berbeda dari versi resmi kernel.

## 4. Kode makin cepat ditulis, tapi tidak makin cepat diperiksa

Sonar [mensurvei 1.026 developer dan manajer engineering](https://www.sonarsource.com/blog/state-of-code-developer-survey-report-2027) yang memakai alat AI di pekerjaannya. Hasilnya:

- **76%** mengaku menghasilkan kode AI lebih cepat daripada kemampuan mereka memeriksanya.
- Yang **selalu** memeriksa kode AI sebelum commit turun dari 48% menjadi 39%.

Perlu diingat, Sonar menjual alat pemeriksa kode, jadi mereka berkepentingan dengan kesimpulan ini. Tapi arahnya masuk akal.

Ini juga nyambung dengan dua kabar pertama. Kalau kode dan dependensi masuk lebih cepat daripada yang sempat dibaca, celah seperti itu makin mudah lolos.

**Yang bisa dilakukan:** minta AI membuat perubahan yang kecil, supaya masih masuk akal untuk dibaca. Dan tulis tes untuk kasus yang aneh, bukan hanya untuk jalur yang mulus. Soal ini saya ceritakan di [tulisan tentang absensi RFID](/blogs/absensi-rfid-saat-internet-putus).

## 5. Rust pindah dari eksperimen ke produksi

Linux 7.4 dirilis 20 Desember, dan di versi ini driver **Binder** versi C [dihapus sepenuhnya](https://www.theregister.com/columnists/2026/12/12/rustifarians-or-crustacean-rust-grows-ever-more-important-in-linux/5316030). Yang tersisa hanya versi Rust.

Binder menangani komunikasi antaraplikasi di Android. Pengelola kernel Greg Kroah-Hartman menulis bahwa versi Rust ini akan dipakai di beberapa miliar perangkat.

Supaya tidak berlebihan: Rust masih sebagian sangat kecil dari kernel, sekitar 0,22% di versi 7.4-rc2. Tapi ini bukan lagi percobaan di pinggiran.

Di sisi aplikasi, gelombangnya malah lebih ramai. Discord meninggalkan Electron, dan muncul puluhan pengganti software terkenal yang ditulis dengan Rust. Saya bahas terpisah di [Aplikasi Rust yang Mulai Menggantikan Software Terkenal](/blogs/aplikasi-rust-pengganti-software-populer).

**Yang bisa dilakukan:** kalau sudah lama penasaran dengan Rust, libur akhir tahun waktu yang pas. Mulai dari menulis ulang satu skrip kecil yang sering kamu pakai.

## Benang merahnya

Tiga dari lima kabar ini bercerita tentang hal yang sama: **kepercayaan yang diwariskan**. Kita percaya pada editor, editor percaya pada VS Code. Kita percaya pada paket resmi, paket itu percaya pada bot-nya.

Tidak mungkin memeriksa semuanya sendiri. Tapi tiga kebiasaan ini sudah menutup banyak risiko:

1. Perbarui editor dan server secara rutin.
2. Jangan simpan kredensial yang tidak perlu di laptop.
3. Anggap kode orang lain sebagai kode asing sampai dibaca.

*Status dan nomor versi di tulisan ini dicek pada 25 Desember 2026. Sebagian mungkin sudah berubah saat kamu membacanya.*
