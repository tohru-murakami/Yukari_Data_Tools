# Membuat Google Form dengan Yukari Data Tools

[日本語](Google_Forms_Guide_JA.md) · [English](Google_Forms_Guide_EN.md) · Bahasa Indonesia

Kuesioner ini menerapkan prinsip desain perilaku (behavioral design) berdasarkan pengalaman praktik selama lebih dari satu dekade. Petunjuk visual, termasuk emoji, sengaja digunakan untuk membantu responden mengisi kuesioner secara intuitif dan mengurangi kesalahan dalam memberikan jawaban, bukan sekadar sebagai hiasan. Untuk penjelasan lebih lanjut tentang dasar desain ini, lihat [Panduan Penyusunan Kuesioner Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3/blob/main/Manuals/Questionnaire_Guide_ID.md).

## Menyiapkan survei

1. Buka **2. Persiapan formulir** di Yukari Data Tools.
2. Muat daftar berkode yang disimpan pada Tab 1.
3. Pilih **Bahasa formulir**. Anda dapat memilihnya secara terpisah dari **Bahasa antarmuka**.
4. Isi pengaturan kegiatan dan survei. Kolom kosong menggunakan nilai bawaan.
5. Klik **Buka pratinjau**.
6. Periksa judul, petunjuk, judul penilaian, dan label mahasiswa.
7. Untuk survei per kelompok, pilih satu kelompok dan pastikan halaman penilaiannya terbuka.
8. Kembali ke Yukari Data Tools.

Simpan daftar berkode yang dipakai untuk membuat formulir. Berkas yang sama digunakan untuk mengonversi jawaban.

## A. Membuat formulir dari berkas .gs

1. Klik **Simpan skrip Google Forms**.
2. Buka berkas `.gs` yang diunduh di editor teks.
3. Salin seluruh isi berkas.
4. Masuk dengan akun Google yang akan mengelola formulir dan buka [Apps Script](https://script.google.com/).
5. Buat proyek baru.
6. Ganti kode bawaan di editor dengan skrip yang disalin.
7. Simpan proyek.
8. Pilih `createYukariForm` pada pemilih fungsi.
9. Klik tombol untuk menjalankan fungsi (**Run**).
10. Jika diminta memberi izin, pilih akun pengelola formulir dan periksa izin yang diminta.
11. Buka log eksekusi (**Execution log**).
12. Buka URL edit formulir yang muncul di log.
13. Periksa pertanyaan dan bagian formulir, lalu lanjutkan ke Bagian C.

Setiap eksekusi membuat formulir baru yang belum dipublikasikan. Untuk mengubah formulir yang sudah dibuat, buka URL editnya. [Log eksekusi Apps Script](https://developers.google.com/apps-script/guides/logging)

## B. Membuat formulir dengan menyalin draf teks

### B1. Judul dan bagian

1. Klik **Simpan draf formulir**.
2. Buka berkas `.txt` yang diunduh di editor teks.
3. Masuk dengan akun pengelola formulir dan buka [Google Forms](https://forms.google.com/).
4. Buat formulir kosong.
5. Tempel judul dari awal draf ke kolom judul formulir.
6. Tempel deskripsi halaman pertama ke kolom deskripsi pembuka.
7. Tambahkan satu bagian untuk setiap halaman berikutnya pada draf.
8. Tempel judul dan deskripsi setiap bagian ke kolom yang sesuai.

### B2. Pertanyaan dan kisi penilaian

1. Tambahkan pertanyaan **Pilihan ganda** untuk setiap butir pilihan ganda dalam draf.
2. Tempel judul, deskripsi, dan pilihan jawaban ke kolom yang sesuai.
3. Aktifkan **Wajib** untuk butir yang ditandai wajib.
4. Tambahkan **Kisi pilihan ganda** untuk setiap kisi penilaian.
5. Tempel judul dan deskripsi kisi.
6. Salin **[Kolom]** sesuai urutan, termasuk angka dan emoji.
7. Salin **[Baris]**, satu label mahasiswa per baris.
8. Biarkan pengaturan wajib menjawab setiap baris dan pembatasan satu jawaban per kolom tetap nonaktif.

Gunakan judul penilaian dan label mahasiswa dari draf agar kolom CSV jawaban dapat dicocokkan dengan daftar berkode.

### B3. Mengatur tujuan setiap bagian

1. Buka butir pilihan ganda yang memiliki tanda panah pada pilihan di draf.
2. Pada menu butir tersebut, pilih opsi untuk membuka bagian berdasarkan jawaban (**Go to section based on answer**).
3. Gunakan teks di sebelah kiri panah sebagai label pilihan.
4. Atur bagian di sebelah kanan panah sebagai tujuannya.
5. Jika draf memuat **[Setelah bagian ini]**, tetapkan tujuan itu di bagian bawah bagian terkait.
6. Untuk formulir per kelompok, pastikan tiap pilihan kelompok menuju bagian penilaiannya sendiri, lalu ke bagian konfirmasi.
7. Atur kedua jalur pada pemeriksaan penilaian terakhir.
8. Lanjutkan ke Bagian C.

[Panduan percabangan Google Forms](https://support.google.com/docs/answer/141062?hl=id)

## C. Memeriksa pengaturan dan menguji formulir sebelum dibagikan

### C1. Akses dan pengaturan jawaban

1. Di pengaturan formulir, pilih pengumpulan alamat email **Terverifikasi**.
2. Nonaktifkan pengeditan, pengiriman salinan jawaban, ringkasan hasil, dan penyimpanan otomatis jawaban.
3. Biarkan batas satu jawaban tetap nonaktif agar pengiriman baru diperbolehkan. Yukari Data Tools memakai jawaban terakhir yang memenuhi syarat.
4. Batasi akses responden ke akun atau kelompok institusi yang dituju.

[Panduan publikasi dan akses responden](https://support.google.com/docs/answer/2839588?hl=id)

### C2. Menguji formulir

1. Buka pratinjau dan pastikan nilai 5 dan 1 tampil dengan emoji dan urutan yang benar.
2. Untuk survei per kelompok, pilih kelompok dan periksa halaman penilaian yang terbuka.
3. Uji jalur peninjauan ulang dan pastikan formulir kembali ke bagian yang ditentukan.
4. Publikasikan formulir dengan akses terbatas untuk akun uji.
5. Buka tautan responden dengan akun uji.
6. Ikuti jalur konfirmasi lainnya dan kirim satu jawaban uji.
7. Pastikan responden tidak menerima tautan pengeditan, salinan jawaban, atau akses ke ringkasan hasil.
8. Unduh CSV jawaban dan cocokkan alamat email yang tercatat dengan `userName` dalam daftar berkode.
9. Keluarkan jawaban uji sebelum membuka akses untuk mahasiswa.
10. Bagikan tautan responden kepada mahasiswa.

[Panduan unduh jawaban Google Forms](https://support.google.com/docs/answer/139706?hl=id)
