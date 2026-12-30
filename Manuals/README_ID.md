![Yukari Data Tools](../Developer/Images/yukari-data-tools-banner.png)

*Tohru Murakami bertanggung jawab atas konsep banner, arahan revisi, dan pemilihan gambar akhir. [Catatan pembuatan gambar (bahasa Jepang)](../Developer/Images/README.md)*

# Yukari Data Tools

[日本語](../README.md) · [English](README_EN.md) · [Bahasa Indonesia](README_ID.md)

**Versi: 3.1.0+261230.0** — [Riwayat perubahan](../CHANGELOG.md). Gunakan versi Yukari 3 dan Yukari Data Tools yang sesuai untuk mencegah tertukarnya daftar mahasiswa melalui AssignmentID.

Yukari Data Tools adalah aplikasi peramban untuk menyiapkan survei preferensi tim mahasiswa dan mengolah jawabannya. Aplikasi ini memberikan kode kepada setiap mahasiswa dan mengekspor data survei untuk [Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3), yang menghitung pembagian tim. Daftar berkode kemudian digunakan untuk mengembalikan nomor induk dan nama mahasiswa pada hasil pembagian.

## Coba dengan daftar contoh

1. Di GitHub, pilih **Code → Download ZIP**, lalu ekstrak arsipnya.
2. Buka **Yukari_Data_Tools.html** dari folder hasil ekstraksi di peramban komputer. Tidak perlu memasang aplikasi.
3. Pilih Bahasa Indonesia sebagai bahasa antarmuka. Pilih **Daftar mahasiswa → Coba daftar contoh** dan pastikan 127 mahasiswa ditampilkan.
4. Ikuti [Panduan Mulai Cepat](Quick_Start_ID.md) untuk berlatih menyiapkan formulir, mengonversi jawaban, dan memulihkan hasil. Berkas contoh memuat daftar mahasiswa, jawaban, dan pembagian tim yang bersifat sintetis.

## Gunakan data kelas Anda

Bahasa antarmuka dan bahasa formulir dapat dipilih secara terpisah.

1. **Daftar mahasiswa** — Buat daftar berkode dari CSV daftar mahasiswa.
2. **Persiapan formulir** — Tinjau survei dan simpan draf atau skrip Google Forms.
3. **Konversi jawaban** — Cocokkan jawaban dengan daftar mahasiswa, lalu simpan CSV untuk Yukari 3. Tim dapat disusun untuk seluruh kelas atau di dalam setiap kelompok yang sudah ada.
4. **Pemulihan hasil** — Cocokkan hasil optimisasi Yukari 3 dengan daftar berkode, tinjau hasilnya, lalu simpan daftar tim.

**Panduan mulai cepat** · [日本語](Quick_Start_JA.md) · [English](Quick_Start_EN.md) · [Bahasa Indonesia](Quick_Start_ID.md)

[Panduan Google Forms](Google_Forms_Guide_ID.md) — Petunjuk pembuatan formulir menggunakan Apps Script atau secara manual.

- [Data contoh](<../Sample Data/>) — Satu kelas berisi 127 mahasiswa dan kelas berisi 100 mahasiswa yang terbagi dalam kelompok yang sudah ada.
- [Dokumentasi pengembangan dan kode sumber (bahasa Inggris)](../Developer/)

## Lingkungan penggunaan dan privasi

Buka berkas HTML lokal di peramban komputer. Pemuatan daftar, persiapan formulir, konversi jawaban, dan pemulihan hasil diproses di perangkat Anda. Pembuatan dan distribusi Google Forms serta pengumpulan jawaban memerlukan koneksi internet. Uji peramban dan formulir sebelum mengumpulkan jawaban yang sebenarnya.

Jaga kerahasiaan daftar asli, tabel pemetaan kode, dan berkas CSV jawaban. Batasi akses kepada petugas yang berwenang dan berikan petugas pembagian tim berkas CSV untuk perhitungan yang tidak memuat nama, nomor induk mahasiswa, atau alamat surel. Jika menggunakan Google Forms, periksa pembatasan akses responden dan pengaturan agar responden tidak dapat melihat jawaban yang telah dikirim. Bagikan hanya daftar tim yang dipilih kepada mahasiswa.

## Latar belakang, sitasi, dan lisensi

Metode Yukari telah diteliti dalam pembentukan tim praktikum diseksi anatomi. Yukari Data Tools mendukung pengolahan kuesioner dan penyusunan daftar tim untuk Yukari 3. Kutip artikel berikut untuk menjelaskan metode tersebut. Catat versi atau commit Yukari Data Tools dan Yukari 3 beserta pengaturan yang digunakan.

Arsip perangkat lunak (versi 3.1.0+261230.0): [DOI: 10.5281/zenodo.25783334](https://doi.org/10.5281/zenodo.25783334).

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

Yukari Data Tools didistribusikan dengan [Lisensi MIT](../LICENSE).

Copyright (c) 2026 Tohru Murakami
