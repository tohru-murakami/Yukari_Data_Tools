# Panduan Mulai Cepat Yukari Data Tools

[日本語](Quick_Start_JA.md) · [English](Quick_Start_EN.md) · Bahasa Indonesia

## Persiapan untuk survei sebenarnya

### CSV daftar mahasiswa

1. Buka **1. Daftar mahasiswa**.
2. Klik **Unduh templat daftar mahasiswa**.
3. Masukkan satu mahasiswa per baris di bawah judul kolom. Atur nomor induk yang diawali nol sebagai teks di aplikasi lembar kerja.
4. Simpan berkas sebagai CSV dengan pengodean UTF-8.

| Kolom | Wajib | Isi |
|---|---|---|
| `studentID` | Ya | Nomor induk yang unik untuk setiap mahasiswa. |
| `name` | Ya | Nama mahasiswa. |
| `userName` | Ya | Identitas akun terautentikasi yang dicatat dalam CSV jawaban, misalnya alamat email akun terverifikasi di Google Forms. Setiap mahasiswa harus memiliki identitas yang berbeda. |
| `class` | Tidak | Identitas kelas, misalnya `C01`. Gunakan satu identitas kelas per berkas. |
| `group` | Tidak | Satu huruf kapital selain I dan O. Untuk menyusun tim di dalam kelompok yang sudah ada, isi kelompok untuk setiap mahasiswa dan pastikan tiap kelompok berisi 10 orang. Untuk membagi tim di seluruh kelas, hilangkan kolom ini atau kosongkan isinya. |
| `plus`, `minus` | Tidak | Isi `1` untuk mahasiswa yang termasuk dalam penyesuaian kecocokan positif atau negatif, dan `0` atau kosong untuk yang lain. |
| `shortDisplay` | Tidak | Label unik setiap mahasiswa untuk kisi penilaian. Isi semua baris jika kolom ini digunakan. Jika kolom dihilangkan, aplikasi membuat label secara otomatis. |

```csv
studentID,name,userName
001,Ana Sari,student001@example.edu
002,Rafi Putra,student002@example.edu
```

YDT menetapkan kode untuk perhitungan pada kolom `code`. Saat mengimpor daftar berkode atau tabel pemetaan kode, `ID` dan `Code` (tanpa membedakan huruf besar dan kecil) juga diterima sebagai nama lain untuk `code`. Sertakan hanya satu kolom tersebut. Kode ini sesuai dengan `ID` di Yukari 3, bukan nomor induk mahasiswa `studentID`.

### Formulir web dengan autentikasi

Gunakan layanan yang dapat membatasi akses ke akun yang berhak, mencatat identitas akun responden dalam CSV, serta menonaktifkan salinan jawaban, pengeditan jawaban, dan ringkasan hasil. Untuk survei per kelompok, layanan harus dapat mengarahkan responden ke bagian sesuai kelompok yang mereka pilih. Lihat [panduan Google Forms](Google_Forms_Guide_ID.md) jika Anda menggunakan layanan tersebut.

## Berlatih dengan data contoh

1. Buka `Yukari_Data_Tools.html` di peramban.
2. Pada **Bahasa antarmuka**, pilih **Bahasa Indonesia**.
3. Buat folder untuk menyimpan berkas latihan.

Mulailah dengan daftar awal pada Tab 1 dan gunakan daftar berkode yang baru disimpan pada tab berikutnya. Untuk latihan, gunakan CSV jawaban dan hasil Yukari 3 yang sudah disediakan. Daftar dan jawaban dengan akhiran _ID memakai nama fiktif Indonesia. Contoh jawaban menggunakan label formulir dalam bahasa Indonesia. Mengubah **Bahasa formulir** memengaruhi pratinjau dan ekspor, sementara CSV contoh tetap dapat dimuat.

Gunakan daftar mahasiswa dan CSV jawaban dengan akhiran bahasa yang sama (`_ID` di sini). Ketiga bahasa menggunakan CSV hasil Yukari 3 yang sama karena hasilnya mengidentifikasi mahasiswa dengan kode.

## A. Satu kelas berisi 127 mahasiswa

Gunakan berkas di `Sample Data/Single Class/`.

### Tab 1 · Daftar mahasiswa

1. Klik **1. Daftar mahasiswa**.
2. Seret `1-source_single_class_127_ID.csv` ke area daftar mahasiswa.
3. Pastikan **Pemberian kode mahasiswa** diatur ke **Urut nomor induk**.
4. Pastikan 127 mahasiswa telah dimuat.
5. Klik **Simpan daftar berkode**. Simpan `1-coded_single_class_127.csv` di folder latihan.

### Tab 2 · Persiapan formulir

1. Klik **2. Persiapan formulir**.
2. Seret daftar berkode yang baru disimpan ke area CSV daftar berkode.
3. Pilih **Bahasa Indonesia** pada **Bahasa formulir**.
4. Klik **Buka pratinjau**.
5. Periksa petunjuk dan halaman penilaian di tab baru.
6. Kembali ke Yukari Data Tools.
7. Klik **Simpan draf formulir** atau **Simpan skrip Google Forms**.

### Tab 3 · Konversi jawaban

1. Klik **3. Konversi jawaban**.
2. Pastikan **Daftar yang digunakan** menampilkan daftar berkode Anda.
3. Seret `3-source_responses_single_class_127_duplicates_ID.csv` ke area CSV jawaban.
4. Pastikan format tanggal diatur ke **Tahun/bulan/hari**.
5. Pilih **Waktu Jepang (UTC+9)**.
6. Kosongkan batas pengisian.
7. Pastikan 121 jawaban diterima, enam mahasiswa tidak memiliki jawaban yang memenuhi syarat, dan 27 jawaban duplikat dikecualikan.
8. Klik **Simpan CSV untuk Yukari 3**. Nama berkasnya adalah `3-yukari3_input_single_class_127.csv`.

### Tab 4 · Pemulihan hasil

1. Klik **4. Pemulihan hasil**.
2. Seret berkas contoh `4-yukari3_output_single_class_127.csv` ke area CSV hasil penyusunan tim.
3. Seret daftar berkode dari Tab 1 ke area CSV daftar berkode.
4. Pastikan pratinjau memuat semua 127 mahasiswa, termasuk yang tidak menjawab.
5. Klik **Simpan CSV daftar tim**. Nama berkasnya adalah `4-yukari3_teams_single_class_127.csv`.

## B. Kelas C01 dengan kelompok yang sudah ada

Gunakan berkas di `Sample Data/Groups to Teams/`. Dalam latihan ini Anda akan memulihkan daftar tim untuk Kelompok A.

### Tab 1 · Daftar mahasiswa

1. Klik **1. Daftar mahasiswa**.
2. Seret `1-source_groups_to_teams_C01_100_ID.csv` ke area daftar mahasiswa.
3. Pastikan **Pemberian kode mahasiswa** diatur ke **Urut nomor induk**.
4. Pastikan 100 mahasiswa dari kelas C01 telah dimuat.
5. Klik **Simpan daftar berkode**. Simpan `1-coded_groups_to_teams_C01_100.csv` di folder latihan.

### Tab 2 · Persiapan formulir

1. Klik **2. Persiapan formulir**.
2. Seret daftar berkode C01 yang baru disimpan ke area CSV daftar berkode.
3. Pilih **Bahasa Indonesia** pada **Bahasa formulir**.
4. Klik **Buka pratinjau**.
5. Pilih **Kelompok A**, lalu klik **Berikutnya**.
6. Pastikan halaman penilaian memuat 10 anggota Kelompok A.
7. Kembali ke Yukari Data Tools.
8. Klik **Simpan draf formulir** atau **Simpan skrip Google Forms**.

### Tab 3 · Konversi jawaban

1. Klik **3. Konversi jawaban**.
2. Pastikan **Daftar yang digunakan** menampilkan daftar berkode C01 Anda.
3. Seret `3-source_responses_groups_to_teams_C01_100_ID.csv` ke area CSV jawaban.
4. Pastikan format tanggal diatur ke **Hari/bulan/tahun (juga menerima tahun/bulan/hari)**.
5. Pilih **Waktu Indonesia Barat (WIB, UTC+7)**.
6. Masukkan `2026/12/17 11:00` sebagai batas pengisian.
7. Pastikan 93 jawaban diterima dan tujuh mahasiswa tidak memiliki jawaban yang memenuhi syarat.
8. Klik **Simpan CSV untuk A**. Nama berkasnya adalah `3-yukari3_input_groups_to_teams_C01_A_10.csv`.

### Tab 4 · Pemulihan hasil

1. Klik **4. Pemulihan hasil**.
2. Seret berkas contoh `4-yukari3_output_groups_to_teams_C01_A_10.csv` ke area CSV hasil penyusunan tim.
3. Seret daftar berkode seluruh kelas C01 ke area CSV daftar berkode.
4. Pastikan 10 anggota Kelompok A terbagi menjadi empat tim.
5. Klik **Simpan CSV daftar tim**. Nama berkasnya adalah `4-yukari3_teams_groups_to_teams_C01_A_10.csv`.

## Menggunakan data sendiri

1. Simpan daftar berkode pada Tab 1. Gunakan berkas yang sama sepanjang survei dan pembagian tim.
2. Buat dan uji survei dengan mengikuti [panduan Google Forms](Google_Forms_Guide_ID.md).
3. Unduh jawaban sebenarnya sebagai CSV.
4. Konversi jawaban dan simpan CSV masukan untuk Yukari 3 pada Tab 3.
5. Jalankan pembagian tim di [Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3), lalu ekspor CSV hasilnya. Untuk survei per kelompok, proses satu kelompok pada satu waktu.
6. Muat CSV hasil dan daftar berkode pada Tab 4, lalu simpan daftar tim yang dipulihkan.

Latihan memakai **Urut nomor induk** agar kode sesuai dengan hasil yang disediakan. Anda dapat memakai **Acak** untuk data sendiri. Nama kolom CSV dan nama berkas tetap sama saat bahasa antarmuka diganti.

## Mencegah tertukarnya daftar mahasiswa dengan AssignmentID

Saat Yukari Data Tools (YDT) menetapkan kode anonim, aplikasi menghasilkan pengenal penetapan acak (`AssignmentID`) yang tidak berasal dari nama atau nomor induk mahasiswa. Pengenal ini diteruskan dari daftar final ke CSV masukan Yukari 3, matriks kompatibilitas, dan CSV hasil pembagian kelompok. Untuk memulihkan nama, gunakan daftar final yang sama dengan yang disimpan saat penetapan kode. Jika pengenal berbeda, YDT memblokir pratinjau dan ekspor. Jika salah satu berkas menggunakan format lama tanpa pengenal, YDT menampilkan peringatan bahwa kecocokan belum diverifikasi. AssignmentID mencegah kesalahan pertukaran yang tidak disengaja; pengenal ini bukan tanda tangan digital. Gunakan versi kedua aplikasi yang kompatibel dan jangan mengubah pengenal secara manual.
