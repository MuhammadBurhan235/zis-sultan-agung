# ZIS Masjid Sultan Agung

Website pencatatan dan transparansi **Zakat, Infaq & Shodaqoh** Panitia ZIS Masjid Sultan Agung, RW 05, Kel. Cibodas Baru, Tangerang.

- **Publik / jamaah:** melihat total ZIS secara real-time (sudah terverifikasi atau masih menunggu), rekap per hari dan per RT, serta mengecek kuitansi sendiri. Nama tidak ditampilkan.
- **Operator:** menyalin kuitansi biru dari 10 amil (uang & beras).
- **Pak Didik:** menginput berita acara harian, mencocokkan dengan kuitansi (rekonsiliasi), mengunci hari, dan mengatur periode.

Rencana lengkap ada di [`docs/PLAN-WEBSITE-ZAKAT.md`](docs/PLAN-WEBSITE-ZAKAT.md).

Teknologi: HTML + JavaScript biasa (tanpa build), di-host di **GitHub Pages**, data di **Firebase Firestore** + **Firebase Authentication** (paket gratis Spark).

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
Pak Didik masuk lewat tombol **Masuk panitia**, lalu tekan **Siapkan periode**. Setelah itu buka **Pengaturan** untuk mengisi nama 10 amil, nama operator, tanggal Hari 1–N, dan tarif fitrah.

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

## Catatan
- Website tetap bisa dipakai saat sinyal lemah: data disimpan dulu di perangkat lalu terkirim otomatis saat sinyal kembali.
- Kunci hari saat ini dijaga oleh tampilan website, belum oleh aturan Firestore.
- Kuota gratis Firestore (50.000 baca dan 20.000 tulis per hari) jauh di atas kebutuhan satu masjid.
