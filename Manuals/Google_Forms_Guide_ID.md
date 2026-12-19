# Membuat Google Form dengan Yukari Data Tools

[日本語](Google_Forms_Guide_JA.md) · [English](Google_Forms_Guide_EN.md) · Bahasa Indonesia

[Bagian bersama: desain kuesioner](#shared-guide) · [Bagian praktik: Buat formulir dengan Yukari Data Tools](#application-guide)

Bagian bersama ini sama dengan bagian pada [Panduan Penyusunan Kuesioner Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3/blob/main/Manuals/Questionnaire_Guide_ID.md#shared-guide). Jika Anda telah membacanya, langsung lanjutkan ke [bagian praktik](#application-guide).

<a name="shared-guide"></a>

## Bagian bersama — Desain dan pengelolaan kuesioner

Kelancaran diskusi dan kerja sama dapat dipengaruhi oleh siapa saja yang tergabung dalam satu tim. Belajar bersama sahabat terdekat belum tentu memberikan hasil terbaik.

Sebelum membentuk tim, mintalah setiap mahasiswa membayangkan, “Jika saya satu tim dengan orang ini, seberapa nyaman dan efektif saya bisa belajar?” Tanyakan juga motivasi dan waktu yang dapat mereka luangkan untuk kegiatan tersebut.

### 1. Sebelum memulai

#### Siapa saja yang mungkin tergabung dalam satu tim?

Siapkan daftar mahasiswa yang berpeluang bekerja dalam satu tim. Jika pembagian tim mencakup seluruh kelas, cantumkan semua mahasiswa di kelas tersebut. Jika Anda hanya membentuk kelompok kecil dalam tim tetap beranggotakan sepuluh mahasiswa, cukup cantumkan kesepuluh anggota tim itu.

#### Siapa yang mengelola jawaban?

Jawaban dapat memuat informasi pribadi yang ingin dirahasiakan mahasiswa. **Atur proses pembentukan tim agar pengelola dapat menjalankannya tanpa menelusuri hubungan pribadi antarmahasiswa.**

- Jika tersedia, gunakan sistem survei yang memverifikasi identitas melalui akun institusi. Jelaskan kepada mahasiswa cara Anda mengenali responden.
- Batasi jumlah pengelola jawaban sesedikit mungkin. Jaga kerahasiaan jawaban setiap mahasiswa, termasuk di antara para pengajar.
- Jangan mengirimkan salinan jawaban yang sudah diserahkan, bahkan kepada responden yang bersangkutan. Cegah kebocoran informasi, misalnya ketika orang lain mengintip layar perangkat.
- Gunakan ID unik untuk setiap mahasiswa dalam data perhitungan. Simpan daftar pasangan nama dan ID secara terpisah.
- Umumkan hanya susunan tim. Rahasiakan jawaban dan skor kecocokan.

Tentukan sejak awal tujuan survei, apakah pengisian bersifat sukarela, kaitannya dengan penilaian akademik, penanganan mahasiswa yang tidak mengisi, serta jangka waktu penyimpanan dan cara penghapusan data. Contoh kuesioner standar mengasumsikan bahwa jawaban hanya digunakan untuk pembentukan tim. Mintalah persetujuan terpisah dari setiap mahasiswa untuk penggunaan lain, termasuk penelitian.

### 2. Apa yang perlu ditanyakan?

#### Motivasi (`motivation`)

Sebutkan kegiatan yang dimaksud dan minta mahasiswa memilih jawaban yang paling sesuai dengan perasaan mereka saat ini. Untuk mendorong keterbukaan, ingatkan di dekat pertanyaan bahwa jawaban tidak memengaruhi nilai.

> **Contoh praktikum anatomi**  
> Sejauh mana Anda setuju dengan pernyataan “Saya menantikan praktikum anatomi dan ingin berusaha sebaik mungkin”?

#### Ketersediaan waktu (`time`)

Mahasiswa yang sangat termotivasi pun mungkin sulit tinggal lebih lama karena perjalanan pulang atau pekerjaan paruh waktu. Tanyakan ketersediaan waktu secara terpisah. Mahasiswa tidak perlu menjelaskan alasan pribadi.

Jika tim menentukan sendiri waktu selesai, gunakan jam selesai resmi sebagai acuan. Untuk tugas kelompok di luar kelas, Anda dapat menanyakan berapa banyak waktu yang bisa disisihkan setiap minggu.

> **Contoh praktikum anatomi**  
> Praktikum dijadwalkan selesai pukul 17.30, tetapi waktu selesai dapat berbeda menurut tim dan hari. Sampai pukul berapa Anda bisa mengikuti praktikum?

#### Preferensi untuk bekerja dalam satu tim

Mintalah mahasiswa membayangkan bekerja bersama setiap orang dalam daftar. Jelaskan arti “baik” dan “buruk” tepat sebelum menampilkan daftar.

> Bayangkan seberapa nyaman Anda dapat bekerja dan seberapa baik Anda dapat belajar bersama orang ini. Pusatkan perhatian pada pengalaman belajar Anda sendiri. Anda tidak perlu menilai kepribadian atau kemampuan orang tersebut.

Setiap mahasiswa menjawab secara mandiri untuk semua mahasiswa lainnya. Misalnya, A menjawab tentang pengalaman yang ia bayangkan jika bekerja bersama B, dan B menjawab tentang bekerja bersama A. Yukari menggunakan kedua jawaban untuk menghitung kecocokan pasangan tersebut.

### 3. Membuat formulir yang mudah diisi dan mengurangi kesalahan

Kuesioner ini menerapkan prinsip desain perilaku (behavioral design) berdasarkan pengalaman praktik selama lebih dari satu dekade. Petunjuk visual, termasuk emoji, sengaja digunakan untuk membantu responden mengisi kuesioner secara intuitif dan mengurangi kesalahan dalam memberikan jawaban, bukan sekadar sebagai hiasan.

#### Sertakan emoji wajah di samping angka

Jika mahasiswa menukar arti 5 dan 1, program akan menerima informasi yang berlawanan dengan maksudnya. Tambahkan emoji wajah pada setiap angka dan pertahankan urutan pilihan di semua halaman.

| 5 😀 | 4 🙂 | 3 😑 | 2 😰 | 1 😱 |
|---|---|---|---|---|
| Baik | Agak baik | Netral | Agak buruk | Buruk |

> **Pengalaman dalam praktikum anatomi**  
> Sebelum kami menambahkan emoji, setiap tahun ada sekitar satu mahasiswa yang tertukar dalam memahami arti 5 dan 1. Setelah emoji ditambahkan, kami tidak lagi menemukan kekeliruan tersebut.

Sebelum formulir dikirim, minta mahasiswa memeriksa kembali arti 5 dan 1. Jelaskan cara kembali ke halaman sebelumnya untuk memperbaiki jawaban.

#### Izinkan mahasiswa mengosongkan jawaban

Jelaskan bahwa pilihan yang kosong untuk seorang teman dihitung sebagai 3 (netral). Mahasiswa boleh melewati orang yang kurang mereka kenal. Pastikan setiap baris dalam daftar boleh dikosongkan.

Terlalu banyak skor 1 dan 2 dapat menyulitkan optimisasi. Sebagai pedoman, Anda dapat menyarankan agar jumlah skor 1 dan 2 secara keseluruhan dibatasi hingga sekitar 10–20% dari seluruh nama dalam daftar. Jika proporsinya lebih besar, tetap coba jalankan optimisasi dengan jawaban asli terlebih dahulu.

#### Jika daftar panjang

Urutkan nama agar mudah ditemukan, misalnya berdasarkan nomor induk mahasiswa. Untuk 100 mahasiswa, buat empat halaman berisi masing-masing 25 nama. Tandai rentang setiap halaman, misalnya “Mahasiswa ke-1 hingga ke-25”. Ulangi secara singkat arti pilihan dan jawaban kosong pada awal setiap halaman.

Uji formulir di ponsel sebelum membagikannya. Pastikan kedua ujung skala terlihat, mahasiswa dapat melanjutkan meskipun ada baris kosong, dan mereka dapat kembali untuk memperbaiki jawaban.

<a name="application-guide"></a>

## Bagian praktik — Yukari Data Tools

### Menyiapkan survei

1. Buka **2. Persiapan formulir** di Yukari Data Tools.
2. Muat daftar berkode yang disimpan pada Tab 1.
3. Pilih **Bahasa formulir**. Anda dapat memilihnya secara terpisah dari **Bahasa antarmuka**.
4. Isi pengaturan kegiatan dan survei. Kolom kosong menggunakan nilai bawaan.
5. Klik **Buka pratinjau**.
6. Periksa judul, petunjuk, judul penilaian, dan label mahasiswa.
7. Untuk survei per kelompok, pilih satu kelompok dan pastikan halaman penilaiannya terbuka.
8. Kembali ke Yukari Data Tools.

Simpan daftar berkode yang dipakai untuk membuat formulir. Berkas yang sama digunakan untuk mengonversi jawaban.

### A. Membuat formulir dari berkas .gs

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

### B. Membuat formulir dengan menyalin draf teks

#### B1. Judul dan bagian

1. Klik **Simpan draf formulir**.
2. Buka berkas `.txt` yang diunduh di editor teks.
3. Masuk dengan akun pengelola formulir dan buka [Google Forms](https://forms.google.com/).
4. Buat formulir kosong.
5. Tempel judul dari awal draf ke kolom judul formulir.
6. Tempel deskripsi halaman pertama ke kolom deskripsi pembuka.
7. Tambahkan satu bagian untuk setiap halaman berikutnya pada draf.
8. Tempel judul dan deskripsi setiap bagian ke kolom yang sesuai.

#### B2. Pertanyaan dan kisi penilaian

1. Tambahkan pertanyaan **Pilihan ganda** untuk setiap butir pilihan ganda dalam draf.
2. Tempel judul, deskripsi, dan pilihan jawaban ke kolom yang sesuai.
3. Aktifkan **Wajib** untuk butir yang ditandai wajib.
4. Tambahkan **Kisi pilihan ganda** untuk setiap kisi penilaian.
5. Tempel judul dan deskripsi kisi.
6. Salin **[Kolom]** sesuai urutan, termasuk angka dan emoji.
7. Salin **[Baris]**, satu label mahasiswa per baris.
8. Biarkan pengaturan wajib menjawab setiap baris dan pembatasan satu jawaban per kolom tetap nonaktif.

Gunakan judul penilaian dan label mahasiswa dari draf agar kolom CSV jawaban dapat dicocokkan dengan daftar berkode.

#### B3. Mengatur tujuan setiap bagian

1. Buka butir pilihan ganda yang memiliki tanda panah pada pilihan di draf.
2. Pada menu butir tersebut, pilih opsi untuk membuka bagian berdasarkan jawaban (**Go to section based on answer**).
3. Gunakan teks di sebelah kiri panah sebagai label pilihan.
4. Atur bagian di sebelah kanan panah sebagai tujuannya.
5. Jika draf memuat **[Setelah bagian ini]**, tetapkan tujuan itu di bagian bawah bagian terkait.
6. Untuk formulir per kelompok, pastikan tiap pilihan kelompok menuju bagian penilaiannya sendiri, lalu ke bagian konfirmasi.
7. Atur kedua jalur pada pemeriksaan penilaian terakhir.
8. Lanjutkan ke Bagian C.

[Panduan percabangan Google Forms](https://support.google.com/docs/answer/141062?hl=id)

### C. Memeriksa pengaturan dan menguji formulir sebelum dibagikan

#### C1. Akses dan pengaturan jawaban

1. Di pengaturan formulir, pilih pengumpulan alamat email **Terverifikasi**.
2. Nonaktifkan pengeditan, pengiriman salinan jawaban, ringkasan hasil, dan penyimpanan otomatis jawaban.
3. Biarkan batas satu jawaban tetap nonaktif agar pengiriman baru diperbolehkan. Yukari Data Tools memakai jawaban terakhir yang memenuhi syarat.
4. Batasi akses responden ke akun atau kelompok institusi yang dituju.

[Panduan publikasi dan akses responden](https://support.google.com/docs/answer/2839588?hl=id)

#### C2. Menguji formulir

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
