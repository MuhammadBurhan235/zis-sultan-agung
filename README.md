# ZIS Masjid Sultan Agung

Website pencatatan dan transparansi **Zakat, Infaq & Shodaqoh** Panitia ZIS Masjid Sultan Agung, RW 05, Kel. Cibodas Baru, Tangerang.

- **Publik / jamaah:** melihat total ZIS secara real-time (sudah terverifikasi atau masih menunggu), rekap per hari dan per RT, serta mengecek kuitansi sendiri. Nama disamarkan; jumlah jiwa dan nominal per kuitansi bisa dibaca publik.
- **Operator:** menyalin kuitansi biru dari 10 amil (uang & beras).
- **Pak Didik:** menginput berita acara harian, mencocokkan dengan kuitansi (rekonsiliasi), mengunci hari, dan mengatur periode.

Rencana lengkap ada di [`docs/PLAN-WEBSITE-ZAKAT.md`](docs/PLAN-WEBSITE-ZAKAT.md).

Teknologi: HTML + JavaScript biasa (tanpa build), di-host di **GitHub Pages**, data di **Firebase Firestore** + **Firebase Authentication** (paket gratis Spark).

---

## Checklist persiapan

Status dicek dari luar pada 25 Desember 2026. Tanda `[?]` berarti hanya bisa dilihat oleh pemilik akun Firebase.

**Software**
- [x] GitHub Pages aktif dan website tayang
- [x] Project Firebase dan `firebase-config.js` terisi
- [x] Firestore dibuat dan aturan keamanan (`firestore.rules`) diterbitkan
- [x] Login Email/Password aktif
- [x] Domain `muhammadburhan235.github.io` terdaftar di Authorized domains
- [?] Akun login Pak Didik dan Operator dibuat (langkah 2)
- [?] Dokumen `roles` untuk kedua akun dibuat (langkah 4)
- [ ] Pendaftaran akun sendiri dimatikan: **Authentication → Settings → User actions**, hapus centang **Enable create (sign-up)**

Cloudflare, Vercel, dan Supabase **tidak diperlukan**. Cloudflare baru berguna kalau nanti memakai domain sendiri.

**Isi website** (masuk sebagai Pak Didik)
- [ ] Tekan **Siapkan sekarang**
- [ ] Isi nama 10 amil dan nama operator
- [ ] Atur tanggal setiap hari pengumpulan, karena awalnya terisi mulai hari tombol itu ditekan
- [ ] Pastikan tarif fitrah dan liter beras per jiwa

**Uji coba** (pakai nama contoh)
- [ ] Operator mencatat 2–3 kuitansi, termasuk satu kuitansi beras
- [ ] Pak Didik mengisi berita acara: satu yang cocok dan satu yang sengaja berbeda
- [ ] Selesaikan selisih, lalu kunci hari itu
- [ ] Cek jumlahnya di halaman jamaah dari HP lain, tanpa login
- [ ] Coba catat kuitansi saat internet mati, lalu nyalakan lagi
- [ ] Hapus data uji: di **Firestore → Data**, hapus koleksi `kuitansi`, `ba`, `rekon`, `log`, dan `public`. **Jangan hapus `roles` dan `config`.** Setelah itu buka kunci hari yang tadi dikunci.

**Sebelum dibuka untuk jamaah**
- [ ] DKM setuju dengan data yang ditampilkan, termasuk nominal di Cek kuitansi dan jumlah jiwa per RT
- [ ] Berita acara ½ HVS dicetak untuk 10 amil
- [ ] QR code alamat website ditempel di masjid

**Belum ada di website**
- Ekspor rekap harian ke Excel. Paket gratis Firebase tidak mencadangkan data otomatis, jadi simpan kuitansi dan berita acara kertas.
- Kunci hari baru dijaga oleh tampilan, belum oleh aturan Firestore.

---

## Setup (sekali saja, ±20 menit)

### 1. Buat project Firebase
1. Buka https://console.firebase.google.com → **Add project** → beri nama, mis. `zis-sultan-agung`. Google Analytics boleh dimatikan.
2. Di halaman project, klik ikon **Web (`</>`)** → beri nama aplikasi → **Register app**.
3. Salin isi `firebaseConfig` yang muncul ke file [`firebase-config.js`](firebase-config.js) di repo ini, menggantikan semua nilai `ISI_...`.
   Nilai ini memang aman untuk website publik, karena keamanan data diatur oleh aturan di langkah 3.

### 2. Aktifkan Firestore dan login
1. Menu **Build → Firestore Database → Create database** → pilih lokasi `asia-southeast2 (Jakarta)` → mulai dalam **production mode**.
2. Menu **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
3. Tab **Users → Add user**: buat akun untuk **Operator** dan **Pak Didik** (email + kata sandi). Akun cadangan (Bang Rizky) boleh dibuat juga.
4. Catat **User UID** masing-masing akun (kolom UID di daftar Users).

### 3. Pasang aturan keamanan
Menu **Firestore Database → Rules** → hapus isinya, tempel seluruh isi file [`firestore.rules`](firestore.rules) → **Publish**.

### 4. Beri peran ke setiap akun
Menu **Firestore Database → Data → Start collection**:
- Collection ID: `roles`
- Document ID: **UID** akun (dari langkah 2.4)
- Field: `role` (string) = `operator` atau `didik`

Ulangi untuk setiap akun. Akun cadangan cukup diberi peran saat dibutuhkan (ubah `role` menjadi `operator` atau `didik`), lalu hapus dokumennya setelah selesai.

### 5. Daftarkan domain website di Firebase
Menu **Authentication → Settings → Authorized domains → Add domain**: `muhammadburhan235.github.io`

### 6. Aktifkan GitHub Pages
Di repo GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
Setelah 1–2 menit website tersedia di:

**https://muhammadburhan235.github.io/zis-sultan-agung/**

### 7. Mulai periode
Pak Didik masuk lewat tombol **Masuk panitia**, lalu tekan **Siapkan sekarang**. Setelah itu buka **Pengaturan** untuk mengisi nama 10 amil, nama operator, tanggal Hari 1–N, dan tarif fitrah.

---

## Pembagian akses

| Data | Publik | Operator | Pak Didik |
|---|---|---|---|
| Ringkasan publik (`public`) | baca | baca, tulis | baca, tulis |
| Kuitansi (`kuitansi`) | – | baca, **tulis** | baca |
| Berita acara (`ba`), penyelesaian selisih (`rekon`) | – | baca | baca, **tulis** |
| Pengaturan & kunci hari (`config`) | – | baca | baca, **tulis** |
| Log aktivitas (`log`) | – | baca, tambah | baca, tambah |

Operator tidak bisa menulis berita acara, dan Pak Didik tidak bisa menulis kuitansi. Dengan begitu kedua angka benar-benar berasal dari dua orang yang berbeda.

## Aplikasi (PWA)
Website bisa dipasang di HP dan laptop lewat bagian **Pasang di layar HP** di bawah halaman jamaah. File yang terlibat: `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable.png`, `apple-touch-icon.png`. Semuanya harus berada di folder yang sama dengan `index.html`.

Kalau mengubah `app.js`, naikkan angka `?v=` di `index.html` dan `sw.js`, serta nama `CACHE` di `sw.js`.

## Catatan
- Kalau akun bisa masuk tetapi belum punya peran, website menampilkan kode UID-nya. Pakai kode itu sebagai Document ID di koleksi `roles`.
- Website tetap bisa dipakai saat sinyal lemah: data disimpan dulu di perangkat lalu terkirim otomatis saat sinyal kembali.
- Kuota gratis Firestore (50.000 baca dan 20.000 tulis per hari) jauh di atas kebutuhan satu masjid.
