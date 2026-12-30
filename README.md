# AlgoLoka

Media pembelajaran interaktif **Jaringan Komputer dan Internet** untuk SMP/MTs (Fase D) dengan pemisahan Portal Siswa dan Portal Guru/Admin.

## Fitur Utama

### Portal Siswa
- **Materi 6 Bab & Diagram Interaktif**: membahas dasar jaringan komputer, sejarah internet, klasifikasi PAN/LAN/MAN/WAN & IPv4, media transmisi, perangkat & topologi jaringan, serta keamanan digital.
- **Simulator Interaktif**:
  - Klasifikasi skala jaringan (PAN/LAN/MAN/WAN)
  - Garis waktu sejarah internet
  - Validator IPv4 & alur perjalanan paket web (DHCP, DNS, HTTPS)
  - Simulator pemilihan media transmisi (UTP, Fiber Optic, Wi-Fi)
  - Simulator topologi Star, Bus, dan Ring (uji kabel putus)
  - Simulasi pelacakan gangguan (troubleshooting DNS)
- **Pemanasan & Evaluasi**: kartu balik (*flashcard*), tebak cepat, kuis formatif per bab (dengan kunci materi selama kuis aktif), Pre-Test, Post-Test, dan perhitungan peningkatan belajar (N-Gain).
- **Peringkat Kelas & Tanya Guru**: papan peringkat per kelas, diskusi kelas, serta pesan pribadi langsung ke guru.
- **Mode Sensor Tangan (Opsional)**: navigasi kursor berbasis kamera menggunakan MediaPipe Hands (`@mediapipe/tasks-vision`).

### Portal Guru & Admin
- **Ringkasan & Rekap Nilai**: grafik perbandingan Pre-Test vs Post-Test, rata-rata N-Gain, filter per kelas, reset tes siswa, serta ekspor rekap CSV (format pemisah `;` untuk Excel Indonesia).
- **Manajemen Materi & Soal (CMS)**: kelola isi 6 bab materi dan bank soal Pre-Test, Post-Test, maupun kuis bab di Cloud Firestore.
- **Pesan & Diskusi**: balas pertanyaan pribadi siswa dan pantau ruang diskusi per kelas.

## Teknologi

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend & Autentikasi**: Firebase Authentication (Google Sign-In) & Cloud Firestore
- **Computer Vision (Opsional)**: MediaPipe Tasks Vision

## Menjalankan di Lokal

**Prasyarat:** Node.js (versi LTS) dan npm.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Pastikan konfigurasi Firebase sudah sesuai di `firebase-applet-config.json` dan aturan keamanan di `firestore.rules` telah di-publish pada project Firebase Anda.
3. Jalankan server development:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` di browser.

## Perintah Lainnya

- Cek tipe TypeScript: `npm run lint`
- Build produksi: `npm run build`
- Preview hasil build: `npm run preview`

## Catatan Deploy

- Saat deploy ke hosting (misal Vercel atau Firebase Hosting), pastikan domain publik telah didaftarkan di **Firebase Console -> Authentication -> Settings -> Authorized domains** agar Login Google berjalan normal.
