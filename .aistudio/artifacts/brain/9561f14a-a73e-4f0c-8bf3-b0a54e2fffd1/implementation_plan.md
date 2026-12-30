# AlgoLoka — Media Pembelajaran Interaktif Informatika SMP/MTs

Rencana pembangunan aplikasi media pembelajaran interaktif berbasis web untuk produk skripsi bidang Informatika jenjang SMP/MTs (Fase D), lengkap dengan materi bermodul, simulasi visual, sistem evaluasi *pre-test* & *post-test* dengan perhitungan *N-Gain* otomatis, akun pengguna serta rekap nilai daring, penyimpanan progres lokal di *browser*, dan halaman pendukung penelitian.

---

### Konfirmasi & Keputusan Penting Sebelum Membangun

> [!IMPORTANT]
> Sebelum mulai menulis kode, mohon periksa kembali pilihan awal di bawah ini. Jika ada sub-topik khusus atau format penelitian berbeda yang digunakan skripsimu, cukup beri catatan revisi sebelum menekan lanjut.

- **Keputusan Terkonfirmasi (Fase Tanya Jawab)**:
  - Bidang studi: **Informatika, Pemrograman, atau Teknologi**
  - Target pengguna: **Siswa SMP atau MTs**
  - Format utama: **Modul interaktif dengan kuis dan evaluasi**
  - Fitur pendukung skripsi: **Pre-test & post-test**, **akun pengguna & rekap nilai online**, **simpan progres lokal di browser**, serta **halaman profil peneliti, petunjuk, dan daftar pustaka**
- **Sub-Topik Awal (Rekomendasi Default)**: **Berpikir Komputasional, Algoritma (Flowchart), dan Dasar Pemrograman** (sesuai Kurikulum Merdeka Informatika Kelas VII–VIII). Jika skripsimu membahas sub-topik spesifik lain (misalnya Sistem Komputer, Jaringan Internet, Analisis Data, atau Python Dasar), beritahu agar seluruh modul dan bank soal langsung disesuaikan.
- **Layanan Cloud & Login (Persetujuan Setup)**: Setelah rencana ini disetujui, kamu akan diminta mengonfirmasi pengaktifan database **Firebase Firestore** dan **Login Google** agar akun siswa, rekap nilai daring, dan dasbor peneliti berjalan sungguhan (selain penyimpanan otomatis lokal di *browser*).
- **Identitas Peneliti & Data Siswa**: Halaman Profil Peneliti dan Daftar Pustaka akan dilengkapi template akademik yang rapi dan **dapat langsung diedit melalui panel Peneliti**, sehingga kamu bisa memasukkan nama, NIM, kampus, dosen pembimbing, dan referensi skripsimu tanpa mengubah kode.

---

### 1. Gambaran Umum & Konsep Inti

- **Apa yang Dibangun**: **AlgoLoka** adalah media pembelajaran web terstruktur yang memandu siswa SMP/MTs memahami logika pemrograman dari konsep paling dasar hingga studi kasus nyata, sembari merekam data hasil belajar yang siap diolah peneliti untuk laporan Bab IV skripsi.
- **Target Pengguna & Peran**:
  - **Siswa (SMP/MTs)**: Mengikuti alur belajar bertahap — mengerjakan *pre-test*, mempelajari 4 modul interaktif beserta simulator mini, menjawab kuis formatif per bab, mengerjakan *post-test*, dan melihat grafik perkembangan nilainya sendiri.
  - **Peneliti / Guru (Admin)**: Memantau daftar nilai seluruh siswa secara langsung (*real-time*), memfilter per kelas, melihat rata-rata *N-Gain* beserta kategori efektivitasnya, mengunduh data dalam format **CSV** (siap diimpor ke Excel atau SPSS), dan memperbarui informasi profil peneliti serta daftar pustaka.
- **Nilai Utama untuk Skripsi**: Menggabungkan pengalaman belajar interaktif yang ramah remaja dengan instrumen pengambilan data penelitian yang rapi, terstandar, dan tahan gangguan koneksi berkat sinkronisasi hibrida (*localStorage* + *cloud*).

---

### 2. Pengalaman Pengguna & Desain Visual

- **Alur Utama Pengguna**:
  1. **Beranda (Landing & Ringkasan Progres)**: Menampilkan tujuan pembelajaran, ilustrasi utama dunia informatika SMP, ringkasan 4 modul interaktif, tombol utama mulai belajar, serta indikator progres siswa saat ini (tersimpan otomatis).
  2. **Petunjuk & Persiapan**: Siswa membaca alur penggunaan singkat (Pre-Test → Modul 1–4 → Post-Test → Hasil Evaluasi), lalu melengkapi **Nama** dan **Kelas** (misal: `VIII-A`) jika menggunakan mode lokal atau saat pertama kali masuk dengan Google.
  3. **Pre-Test Diagnostik**: 10 soal pilihan ganda bernilai 0–100 dengan navigasi nomor soal, penanda soal terjawab, dan penguncian hasil awal sebagai tolok ukur penelitian.
  4. **Ruang Belajar Bermodul (Tata Letak 2 Zona)**:
     - *Bab 1 — Berpikir Komputasional*: Dekomposisi, pola, abstraksi, & aktivitas latihan klasifikasi interaktif.
     - *Bab 2 — Flowchart & Alur Kontrol*: Simulasi visual diagram alir interaktif dengan kontrol *Mulai*, *Langkah Berikutnya*, *Ulangi*, dan pilihan cabang kondisi (Ya/Tidak).
     - *Bab 3 — Variabel, Tipe Data & Logika*: Lab interaktif tempat siswa mengubah nilai variabel dan langsung melihat perubahan keluaran *pseudocode* serta hasil logika boolean.
     - *Bab 4 — Studi Kasus Pemrograman Sederhana*: Pelacakan baris kode langkah demi langkah pada kasus nyata kantin sekolah & penentu ketuntasan KKM.
     - Di akhir setiap bab tersedia **Kuis Formatif (5 soal)** dengan umpan balik dan pembahasan instan.
  5. **Post-Test & Rapor Perkembangan**: 10 soal evaluasi setara setelah siswa menyelesaikan modul. Sistem langsung menampilkan perbandingan **Pre-Test vs Post-Test**, selisih poin, skor **N-Gain**, dan kategori efektivitas Hake (*Tinggi / Sedang / Rendah*).
  6. **Dasbor Rekap Nilai (Khusus Peneliti)**: Ringkasan KPI kelas (jumlah responden, rata-rata Pre-Test, rata-rata Post-Test, rata-rata N-Gain), pencarian nama, filter kelas, tabel data rapi dengan angka sejajar (`tabular-nums`), serta tombol **Unduh CSV**.
  7. **Halaman Panduan, Profil Peneliti & Daftar Pustaka**: Tab rapi berisi petunjuk pemakaian bagi siswa & guru, identitas peneliti/pembimbing beserta Capaian Pembelajaran (CP), dan referensi APA.

- **Identitas Visual & Tema**:
  - *Arah Estetika*: Modern editorial edukatif — bersih, segar, terstruktur, dan nyaman dipakai di layar laptop laboratorium sekolah maupun tablet/ponsel siswa tanpa kesan kekanak-kanakan atau penuh elemen dekoratif berlebihan.
  - *Palet Warna (Proporsi 60-30-10)*:
    - **60% Latar Kanvas**: Putih keabu-abuan sangat lembut (`--bg-canvas: #F8FAFC`).
    - **30% Permukaan & Struktur**: Putih bersih (`--bg-surface: #FFFFFF`) dengan garis tepi tipis (`#E2E8F0`) dan teks slate gelap (`#0F172A` / `#475569`) berkontras tinggi.
    - **10% Aksen Interaksi**: Biru Azure (`#0284C7`) untuk tombol utama, tab aktif, dan penyorotan alur algoritma; hijau Emerald (`#059669`) untuk indikator selesai/jawaban benar; kuning Amber (`#D97706`) untuk kategori sedang/perhatian; merah Coral (`#DC2626`) untuk jawaban salah — selalu disertai ikon dan label teks agar ramah buta warna.
  - *Tipografi*: Pairing **Plus Jakarta Sans** (judul & navigasi yang tegas dan ramah), **DM Sans** (teks materi sangat mudah dibaca), serta **IBM Plex Mono** (`tabular-nums`) khusus untuk kode, *pseudocode*, angka soal, dan tabel nilai.
  - *Tata Letak & Navigasi*: Top bar ringkas 1 baris dengan 3 zona bersih — **Logo teks `AlgoLoka`** | **Tautan navigasi (`Beranda`, `Modul`, `Evaluasi`, `Panduan`, `Rekap`)** | **1 Tombol aksi utama (`Masuk` / Menu Akun)**. Tanpa *pill badge* statis berlebihan dan tanpa panel status tiruan.
  - *Umpan Balik & Ilustrasi*: Transisi interaksi cepat (≤200ms) saat berpindah langkah simulasi, umpan balik warna + teks setiap kali menjawab kuis, *empty state* yang ramah ketika belum ada data rekap, serta 4 ilustrasi edukatif khusus bertema informatika & algoritma yang di-generate khusus untuk beranda dan pengantar modul.

---

### 3. Keputusan Produk & Pertimbangan Utama

- **Keputusan 1: Penyimpanan Hibrida (Lokal + Firebase Firestore)**
  - *Pendekatan Dipilih*: Progres belajar, jawaban draf kuis, dan hasil tes otomatis tersimpan ke `localStorage` setiap kali siswa berinteraksi; saat siswa masuk dengan akun Google, seluruh data langsung disinkronkan ke **Cloud Firestore** untuk masuk ke rekap nilai peneliti.
  - *Mengapa*: Lab komputer sekolah sering mengalami koneksi tidak stabil atau siswa memakai mode uji coba cepat tanpa akun. Mode hibrida menjamin nol data hilang sekaligus tetap memenuhi kebutuhan rekap daring lintas perangkat.
  - *Alternatif yang Dilewati*: Hanya *localStorage* (peneliti tidak bisa melihat rekap seluruh siswa dari satu dasbor) atau hanya online (siswa kehilangan progres bila koneksi terputus di tengah ujian).

- **Keputusan 2: Akses Berbasis Peran (Siswa vs Peneliti)**
  - *Pendekatan Dipilih*: Login menggunakan Google (Firebase Auth). Akun pemilik/email peneliti otomatis ditetapkan sebagai pengelola yang berhak membuka **Dasbor Rekap Nilai**, mengunduh CSV, dan mengedit profil peneliti; siswa lain otomatis hanya dapat melihat dan mengubah datanya sendiri.
  - *Mengapa*: Melindungi privasi nilai siswa sesuai standar keamanan data serta mencegah siswa mengintip skor atau mengubah kunci jawaban milik teman.

- **Keputusan 3: Perhitungan N-Gain & Ekspor CSV di Sisi Klien**
  - *Pendekatan Dipilih*: Rumus *Normalized Gain* Hake (`g = (Post − Pre) / (100 − Pre)`) dihitung otomatis dengan penanganan kasus batas (saat nilai Pre = 100), dan hasil dapat diekspor langsung menjadi file `.csv` UTF-8.
  - *Mengapa*: Mempercepat analisis statistik deskriptif skripsi tanpa perlu server tambahan atau konversi format manual.

- **Keputusan 4: Materi & Simulasi Fokus pada 4 Bab Inti**
  - *Pendekatan Dipilih*: Empat modul mendalam dengan aktivitas interaktif nyata di setiap bab, dilengkapi navigasi tahap yang jelas.
  - *Mengapa*: Jauh lebih efektif untuk pemahaman siswa SMP dan penilaian validator ahli materi dibandingkan banyak halaman teks panjang yang pasif.

---

### 4. Arsitektur Teknis & Strategi Data

- **Diagram Arsitektur Sistem**:

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         PENGGUNA (BROWSER)                           │
│           Siswa SMP/MTs          │         Peneliti / Guru           │
└──────────────────┬───────────────┴───────────────────┬───────────────┘
                   │                                   │
┌──────────────────▼───────────────────────────────────▼───────────────┐
│                   ANTARMUKA REACT (AlgoLoka SPA)                     │
│  ┌─────────────┐ ┌──────────────┐ ┌───────────────┐ ┌─────────────┐  │
│  │  Beranda &  │ │ Ruang Modul  │ │  Evaluasi     │ │ Rekap &     │  │
│  │  Panduan /  │ │ & Simulator  │ │  Pre/Post &   │ │ Ekspor CSV  │  │
│  │  Profil     │ │  Interaktif  │ │  Kuis Bab     │ │ (Peneliti)  │  │
│  └──────┬──────┘ └──────┬───────┘ └───────┬───────┘ └──────┬──────┘  │
└─────────┼───────────────┼─────────────────┼────────────────┼─────────┘
          │               │                 │                │
┌─────────▼───────────────▼─────────────────▼────────────────▼─────────┐
│                LAPISAN STATE & SINKRONISASI HIBRIDA                  │
│   ┌───────────────────────────┐    ┌──────────────────────────────┐  │
│   │  Penyimpanan Lokal        │◄──►│  Firebase Auth + Firestore   │  │
│   │  (localStorage - offline) │    │  (Akun Google & Cloud Sync)  │  │
│   └───────────────────────────┘    └──────────────┬───────────────┘  │
└───────────────────────────────────────────────────┼──────────────────┘
                                                    │
┌───────────────────────────────────────────────────▼──────────────────┐
│                 ATURAN KEAMANAN & KOLEKSI FIRESTORE                  │
│  • users/{uid}           → Profil dasar & kelas (isolasi per user)   │
│  • progress/{uid}        → Modul selesai, skor kuis, pre/post, NGain │
│  • submissions/{id}      → Riwayat pengerjaan tes untuk audit skor   │
│  • appSettings/profile   → Info profil peneliti & daftar pustaka     │
└──────────────────────────────────────────────────────────────────────┘
```

- **Model Data Utama**:
  - **Profil Siswa (`users`)**: UID, nama lengkap, kelas (mis. VII-A/VIII-B), peran (`student` atau `admin` terverifikasi di aturan keamanan), waktu pembuatan.
  - **Progres & Nilai (`progress`)**: Daftar ID modul selesai, skor terbaik kuis per bab, skor & jawaban *pre-test*, skor & jawaban *post-test*, nilai *N-Gain*, kategori Hake, dan waktu pembaruan terakhir.
  - **Riwayat Pengumpulan (`submissions`)**: Catatan terpisah tiap pengerjaan *pre-test*, kuis bab, atau *post-test* untuk validasi riwayat pengambilan data penelitian.
  - **Pengaturan Skripsi (`appSettings`)**: Judul skripsi, nama peneliti, NIM, program studi, institusi, dosen pembimbing, daftar capaian pembelajaran, serta daftar pustaka — dapat dibaca publik dan hanya dapat diubah oleh peneliti/admin.

- **Pemetaan Interaksi ke Perubahan State**:
  - **Pilih jawaban kuis / tes**: Memperbarui state jawaban sementara → menyimpan draf otomatis ke `localStorage` → validasi kelengkapan saat klik **Kumpulkan Jawaban** → hitung skor, tampilkan pembahasan & pembaruan grafik *N-Gain*, lalu kirim pembaruan ke Firestore jika akun terhubung.
  - **Jalankan Simulator Flowchart / Lab Variabel**: Kontrol tombol (`Mulai`, `Langkah Berikutnya`, `Reset`) serta slider/input memicu penyorotan node aktif, teks penjelasan kontekstual, dan perubahan nilai variabel secara instan tanpa jeda.
  - **Filter & Ekspor di Dasbor Peneliti**: Input pencarian dan pilihan kelas memfilter tabel secara lokal dari data Firestore yang dibatasi kueri teraman; tombol **Unduh CSV** menghasilkan file `.csv` langsung dari baris terfilter atau seluruh responden.
  - **Login / Logout & Pemulihan Error**: Jika siswa belajar secara lokal lalu login Google, sistem menawarkan sinkronisasi progres lokal ke cloud tanpa menimpa skor cloud yang sudah lebih lengkap; seluruh operasi database dibungkus *error boundary* dan pesan berbahasa Indonesia yang jelas.

- **Catatan Keamanan & Aturan Akses**:
  - Menggunakan **Firebase Security Rules** ketat: siswa hanya bisa membaca dan memperbarui profil serta progresnya sendiri (tidak dapat mengubah peran menjadi admin atau memodifikasi skor setelah tes dikunci di sisi aturan), sementara peneliti terverifikasi dapat membaca rekap nilai siswa dan memperbarui pengaturan profil peneliti.
