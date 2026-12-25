---
title: "Absensi RFID yang Tetap Mencatat Saat Internet Putus"
slug: absensi-rfid-saat-internet-putus
date: 2026-12-25
excerpt: "Menyimpan tap kartu saat offline itu mudah. Yang sulit: memastikan jamnya benar, tidak ada yang hilang diam-diam, dan data lama tidak merusak data hari ini."
tags: [Web, Studi Kasus, Offline]
---

Bayangkan jam 06.55 di gerbang madrasah. Siswa antre menempelkan kartu, lalu internet putus.

Kalau sistem absensinya menolak kartu, antrean berhenti. Kalau sistemnya diam-diam gagal, lebih parah lagi: siswa merasa sudah absen, tapi di rekap ia tidak tercatat.

Ini cerita tentang bagian itu di absensi RFID yang saya bangun untuk MTsN 14 Jombang. Versi pertamanya selesai dalam hitungan hari. Bagian offline-nya butuh lima kali perbaikan sampai saya puas.

## Gambaran singkat

Alatnya sengaja sederhana:

- **Reader RFID USB** yang bekerja seperti keyboard. Kartu ditempel, reader "mengetik" nomor kartu, lalu menekan Enter. Tidak perlu driver.
- **Kiosk** berupa halaman web di PC atau tablet.
- **Server** kecil dengan Bun, Hono, dan SQLite. Tidak ada layanan database terpisah.

Karena reader dianggap keyboard, halaman kiosk cukup mendengarkan ketikan. Karakter yang datang beruntun cepat dan ditutup Enter berarti kartu, bukan orang yang mengetik.

Masalahnya, kiosk membuka alamat publik yang lewat internet. Internet mati, jalur ke server ikut mati.

## Versi 1: simpan dulu, kirim nanti

Solusi pertama kelihatan jelas. Kalau pengiriman gagal karena jaringan, simpan nomor kartunya di `localStorage`, lalu kirim ulang saat koneksi pulih.

```ts
if (offline) setPending(enqueueScan(uid))
```

Pengiriman ulang dicoba saat browser mendeteksi koneksi kembali, dan setiap 30 detik. Server hanya menerima satu catatan per siswa per hari, jadi mengirim kartu yang sama dua kali tidak membuat data ganda.

Kiosk juga menampilkan jumlah tap yang masih menunggu. Petugas tahu ada yang belum terkirim, dan siswa tahu kartunya sudah dibaca.

Selesai? Belum.

## Masalah 1: jam yang salah

Versi pertama hanya mengirim **nomor kartu**. Server lalu mencatat jam saat data diterima.

Artinya, siswa yang tap jam 06.50 saat internet mati, dan datanya baru terkirim jam 07.40, tercatat **terlambat**. Padahal ia datang tepat waktu. Kalau internet pulih setelah jam absen ditutup, tapnya malah ditolak.

Perbaikannya: kirim juga jam saat kartu ditempel, dan server memakai jam itu.

Tapi jam dari perangkat tidak boleh dipercaya begitu saja, jadi server memberi batas:

```ts
const tapInstant = (at: number | undefined, received: Date): Date | null => {
  if (at === undefined) return received
  const receivedMs = received.getTime()
  return at < receivedMs - REPLAY_MAX_AGE_MS ? null : new Date(Math.min(at, receivedMs))
}
```

Tap dari masa depan dianggap terjadi sekarang. Tap yang lebih dari tiga hari ditolak.

## Masalah 2: jam perangkatnya sendiri meleset

Lalu bagaimana kalau jam di tabletnya salah? Selisih beberapa jam saja bisa memindahkan tap ke hari yang berbeda.

Untungnya, setiap jawaban server membawa jamnya di header `Date`. Selama masih online, kiosk mencatat selisih jamnya dengan jam server. Saat offline, selisih terakhir itu ikut disimpan bersama tap.

Selisihnya dicatat **saat tap**, bukan saat dikirim. Di antara keduanya, jam tablet bisa saja sudah dibetulkan otomatis.

## Masalah 3: internet yang tidak benar-benar mati

Internet yang putus total itu kasus mudah. Yang menyebalkan adalah koneksi yang **menggantung**: permintaan terkirim, tapi jawabannya tidak pernah datang.

Tanpa batas waktu, kiosk berhenti di layar "Memeriksa kartu", dan antrean siswa ikut berhenti. Sekarang setiap scan diberi waktu 8 detik. Lewat dari itu, tap masuk antrean seperti saat offline.

Hal yang sama berlaku kalau server sedang sibuk atau error. Dari sisi siswa tidak ada bedanya: kartunya sudah ditempel, jadi harus tercatat.

## Masalah 4: antrean yang menimpa dirinya sendiri

Bug ini tidak terlihat saat dites sendirian.

Saat koneksi pulih, kiosk membaca antrean, mengirim satu per satu, lalu menulis kembali sisanya. Kalau ada siswa yang tap **di tengah proses itu**, tap barunya masuk antrean, lalu tertimpa oleh daftar lama.

Solusinya: setelah selesai mengirim, baca ulang antrean dan buang hanya yang benar-benar sudah diproses.

```ts
const remaining = readQueue().filter((item) => !processed.has(scanKey(item)))
```

Satu baris, tapi bedanya antara "tersimpan" dan "kadang hilang".

## Masalah 5: ditolak tanpa ada yang tahu

Saat online, kartu yang tidak dikenal langsung memunculkan pesan di layar. Petugas melihat, lalu menanganinya.

Saat kartu itu dikirim dari antrean, tidak ada siapa pun yang melihat pesannya. Server menolak, antrean menghapusnya, selesai. Orang di gerbang tidak pernah tahu.

Sekarang tap yang ditolak pindah ke daftar terpisah di layar kiosk, lengkap dengan jam dan alasannya. Daftar itu tetap di sana sampai petugas menghapusnya.

Menurut saya ini perbaikan yang paling penting. **Gagal itu wajar. Gagal diam-diam yang berbahaya.**

## Kasus aneh yang ikut dijaga

Begitu data bisa datang terlambat, urutan kejadian tidak bisa lagi dianggap rapi. Beberapa yang akhirnya punya tes sendiri:

- **Tap kemarin yang baru terkirim pagi ini** harus masuk ke tanggal kemarin, bukan jadi absen masuk hari ini.
- **Tap masuk yang tiba setelah tap pulang** tetap mengisi jam masuk, dan status terlambatnya dihitung ulang.
- **Siswa yang sudah ditandai sakit atau izin** tidak boleh berubah jadi hadir karena tap yang datang belakangan.

Proyek ini punya 237 tes otomatis, dan semua kasus di atas ada di dalamnya. Mencobanya dengan tangan setiap kali ada perubahan hampir tidak mungkin.

## Yang masih kurang

Sistemnya belum sempurna, dan saya lebih suka jujur soal itu:

- Antrean hanya ada di perangkat kiosk. Kalau tabletnya rusak sebelum sempat mengirim, petugas harus mengisi manual.
- Halaman kiosk harus sudah terbuka sebelum internet putus. Tap yang tersimpan tetap aman, tapi halamannya tidak bisa dimuat ulang saat offline.

## Yang saya pelajari

**Fitur offline itu soal waktu, bukan soal penyimpanan.** Menyimpan data hanya sebagian kecil pekerjaannya. Sisanya menjawab pertanyaan: ini terjadi kapan, menurut jam siapa, dan apa yang sudah berubah sejak itu?

**Pengiriman ulang harus aman.** Kalau mengirim dua kali bisa merusak data, setiap gangguan jaringan jadi risiko. Aturan "satu catatan per siswa per hari" di database membuat semuanya jauh lebih tenang.

**Tampilkan yang gagal.** Tulisan "3 tap menunggu koneksi" di layar kiosk lebih menenangkan daripada layar bersih yang ternyata menyembunyikan masalah.

Dan yang paling sederhana: orang di gerbang tidak peduli internetnya mati. Mereka hanya mau kartunya terbaca, lalu masuk kelas.
