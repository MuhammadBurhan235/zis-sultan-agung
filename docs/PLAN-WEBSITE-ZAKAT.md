# Plan Website Pengelolaan ZIS — Masjid Sultan Agung

> **Panitia Penerimaan Zakat, Infaq & Shodaqoh (ZIS) Masjid Sultan Agung — RW 05, Kel. Cibodas Baru, Tangerang**
>
> Dokumen perencanaan website **responsive** untuk mencatat dan memverifikasi penerimaan ZIS yang **cukup dikelola 2 orang** (Operator Pencatat & Pak Didik sebagai Verifikator), dengan **halaman publik** yang transparan agar muzakki dan mustahik bisa melihat serta merasakan manfaat zakat.
>
> Disusun berdasarkan sketsa alur & UI, foto **Bukti Pembayaran ZIS** (kertas biru), dan penjelasan alur kerja panitia.

---

## Daftar Isi

1. [Ringkasan Alur Kerja](#1-ringkasan-alur-kerja)
2. [Interpretasi Sketsa](#2-interpretasi-sketsa)
3. [Tujuan & Prinsip](#3-tujuan--prinsip)
4. [Peran Pengguna](#4-peran-pengguna)
5. [Dokumen Sumber: Kuitansi Biru & Berita Acara](#5-dokumen-sumber-kuitansi-biru--berita-acara)
6. [Alur Data & Rekonsiliasi (Double Entry)](#6-alur-data--rekonsiliasi-double-entry)
7. [Peta Halaman (Sitemap)](#7-peta-halaman-sitemap)
8. [Rancangan UI per Halaman](#8-rancangan-ui-per-halaman)
9. [Desain Responsive](#9-desain-responsive)
10. [Model Data](#10-model-data)
11. [Transparansi & Privasi](#11-transparansi--privasi)
12. [Fitur Kesadaran (Awareness) Zakat](#12-fitur-kesadaran-awareness-zakat)
13. [Tech Stack](#13-tech-stack)
14. [Keamanan](#14-keamanan)
15. [Roadmap Pengerjaan](#15-roadmap-pengerjaan)
16. [SOP Harian Panitia](#16-sop-harian-panitia)
17. [Pertanyaan Terbuka](#17-pertanyaan-terbuka)

---

## 1. Ringkasan Alur Kerja

```
 Muzakki ──bayar──▶ 10 AMIL ZAKAT (masing-masing 1 buku kuitansi, No. mulai 001)
                     │  loket: ba'da Zuhur · ba'da Ashar · Tarawih
                     │  menulis Kuitansi Biru (Bukti Pembayaran ZIS)
                     │
          ┌──────────┴───────────────────────────┐
          ▼                                      ▼
  Tumpukan kuitansi biru                 Berita Acara harian (½ HVS:
  diserahkan ke OPERATOR                 tanggal + jumlah Rp) + uang
  (1 orang pencatat)                     diserahkan ke PAK DIDIK ±21.00–22.00
          │                                      │
  Input DETAIL per kuitansi              Input TOTAL Rp per amil
  (uang + beras)                         (uang saja, beras tidak masuk BA)
          │                                      │
          └──────────────┐      ┌────────────────┘
                         ▼      ▼
                  ⚖️  SISTEM MEMBANDINGKAN
             (per amil, per hari: Cocok / Selisih)
                         │
             ┌───────────┴───────────┐
             ▼                       ▼
     Panel Panitia             Halaman Publik
   (detail + rekonsiliasi)   (total real-time & terverifikasi)
```

Inti sistem adalah **double entry (input ganda dari dua sumber berbeda)**:

| | **Operator Pencatat** | **Pak Didik (Verifikator)** |
|---|---|---|
| Sumber | Kuitansi biru (lembar per muzakki) | Berita acara dari tiap amil |
| Tingkat detail | Rinci: per kuitansi, nama muzakki, jiwa, fitrah uang/beras, maal, infaq | Ringkas: **tanggal + jumlah Rupiah** per amil per hari |
| Hasil | **Total uang versi kuitansi** | **Total uang versi berita acara** |

Jika kedua total **sama → ✅ Cocok**. Jika berbeda → **⚠️ Selisih** dan ditelusuri sampai ketemu penyebabnya.

> **Beras** tidak ikut dicocokkan dengan berita acara. Fisik beras diserahkan ke Pak Didik, tetapi **hitungannya hanya dari kuitansi** (kuitansi beras difoto dan dikirim ke grup WhatsApp panitia). Lihat [5.3](#53-zakat-fitrah-beras).

### 1.1 Ritme Harian

| Waktu | Kegiatan |
|---|---|
| Ba'da Zuhur | Loket amil buka (sesi 1) |
| Ba'da Ashar | Loket amil buka (sesi 2) |
| Ba'da Tarawih | Loket amil buka (sesi 3) |
| Sepanjang hari | Foto kuitansi **beras** dikirim amil ke grup WhatsApp |
| **±21.00–22.00** | Setoran harian (**1× sehari**): amil menyerahkan kuitansi ke Operator, lalu berita acara + uang + beras ke Pak Didik |
| Malam itu / esok pagi | Operator input kuitansi, Pak Didik input berita acara, rekonsiliasi, **kunci hari** |

Karena setoran baru terjadi sekitar pukul 21.00–22.00, data publik paling banyak bergerak **malam hari**. "Hari" di sistem ditentukan oleh **tanggal setoran**, bukan jam input, jadi input lewat tengah malam tetap masuk ke hari yang benar.

---

## 2. Interpretasi Sketsa

| Bagian sketsa | Interpretasi (sudah dikonfirmasi) |
|---|---|
| Tab **"Penerima Zakat"** + banyak kotak kecil □□□□□ | Para **amil zakat** yang menerima zakat dari muzakki. Setiap kotak = satu amil / tumpukan kuitansinya. |
| Kotak-kotak tersambung ke satu bar panjang | Semua kuitansi biru dari para amil **dihimpun dan diinput oleh 1 Operator**. |
| Tab **"Pak Didik"** → bar diarsir → beberapa kotak | Pak Didik menerima **berita acara** dari setiap amil dan menginput totalnya. |
| Dua jalur bertemu di **2 kotak bersebelahan** di bawah | **Dua versi data disandingkan dan dibandingkan** (rekonsiliasi). |
| Tab ketiga **"Bang Rizky"** | **Bukan bagian alur utama.** Hanya **cadangan / support** bila Operator atau Pak Didik berhalangan (lihat [Peran Pengguna](#4-peran-pengguna)). |
| *"Orang-orang luar selain panitia bisa melihat total"* | Publik hanya melihat **angka total/agregat**. |
| **Menu Data** → *"Real time data masuk"* | Data tampil real-time setiap ada input. |
| **Interface**: *Penerima (total)*, *Hari (total)* | Ringkasan **total per amil** dan **total per hari**. |
| Tabel *Penerima 1, Penerima 2, …* + kolom **Check** + ikon di kanan | Tabel rekonsiliasi: **satu baris per amil**, kolom angka dari kedua versi, kolom **Check = status cocok/selisih**, ikon untuk detail/koreksi. |
| Tab bawah **Hari 1 – Hari 5 →** | Navigasi per hari pengumpulan. |

---

## 3. Tujuan & Prinsip

**Tujuan**
1. Mendigitalkan **kuitansi biru** tanpa mengubah kebiasaan para amil di lapangan (amil tetap menulis di kertas).
2. **Verifikasi silang** otomatis antara kuitansi dan berita acara, sehingga selisih uang langsung ketahuan pada hari yang sama.
3. Bisa dioperasikan penuh oleh **2 orang** (1 Operator + Pak Didik) dari HP maupun laptop, untuk **10 amil**.
4. **Halaman publik** yang menampilkan total secara real-time sebagai bentuk akuntabilitas kepada jamaah.
5. Menumbuhkan **kesadaran** jamaah akan dampak zakat.

**Prinsip**
- **Ikuti kertas yang sudah ada.** Urutan form = urutan kolom di kuitansi biru, jadi operator tinggal "menyalin".
- **Sistem yang menghitung.** Jiwa × tarif, jumlah total, dan selisih dihitung otomatis. Manusia tidak perlu menjumlah.
- **Dua sumber, satu kebenaran.** Angka dianggap sah setelah kedua versi cocok.
- **Transparan tapi menjaga martabat.** Angka dibuka, identitas muzakki & mustahik dilindungi.

---

## 4. Peran Pengguna

| Peran | Akses | Tugas |
|---|---|---|
| **Operator Pencatat** (1 orang, login; **siapa saja**, ditentukan kemudian) | Input & edit kuitansi, lihat rekap. | Menyalin setiap kuitansi biru (uang & beras) ke sistem. Akun dibuat **per peran** (mis. `operator`), dan nama orangnya cukup diisi/diganti oleh Pak Didik di Pengaturan. |
| **Pak Didik — Verifikator / Bendahara** (login) | Input berita acara, lihat rekonsiliasi, tandai selisih selesai, **kunci hari**, kelola data amil & pengaturan. | Mencocokkan, menelusuri selisih, menutup hari. |
| **Bang Rizky — Cadangan / Support** (akun nonaktif secara default) | Akun diaktifkan Pak Didik hanya saat dibutuhkan. Saat aktif, mendapat hak akses peran yang **digantikan** (Operator *atau* Verifikator), bukan keduanya. | Menggantikan sementara bila salah satu dari 2 pengelola berhalangan, serta membantu teknis (mis. reset password, ekspor data). |
| **Amil zakat** (**10 orang**, tanpa akun) | — | Membuka loket (ba'da Zuhur, Ashar, Tarawih), menulis kuitansi di **buku masing-masing (No. mulai 001)**, mengirim foto kuitansi beras ke grup WhatsApp, lalu sekitar 21.00–22.00 menyerahkan kuitansi ke Operator dan berita acara + uang + beras ke Pak Didik. *(Opsional fase lanjut: amil lihat rekap dirinya via link khusus.)* |
| **Publik / jamaah** (tanpa login) | Dashboard total, laporan per hari, edukasi. | — |
| **Muzakki** (tanpa login) | Cek kuitansi via **No. Bukti + RT**. | Memastikan setorannya tercatat & terverifikasi. |

> **Pemisahan tugas (segregation of duties):** Operator tidak menginput berita acara, dan Pak Didik tidak menginput kuitansi. Dengan begitu kedua angka benar-benar independen. Semua perubahan tercatat di **log aktivitas**. Aturan yang sama berlaku untuk cadangan: pada satu hari yang sama, Bang Rizky hanya boleh mengisi **satu** sisi (kuitansi *atau* berita acara), dan setiap input darinya diberi label *"diinput oleh cadangan"* di log.

---

## 5. Dokumen Sumber: Kuitansi Biru & Berita Acara

### 5.1 Kuitansi Biru — "Bukti Pembayaran ZIS"

Field yang ada di kertas dan dipetakan ke sistem:

| Di kertas | Field sistem | Catatan |
|---|---|---|
| Bukti Pembayaran ZIS **No.** | `no_bukti` | Setiap amil (10 orang) memegang buku sendiri yang **dimulai dari 001**, sehingga nomor pasti berulang antar amil. Kunci unik = **amil + no_bukti** (+ `no_buku` bila seorang amil memakai buku kedua). Disimpan sebagai angka agar `011`, `11`, dan `34` terbaca konsisten. |
| **Tgl.** | `tanggal` | Default = tanggal hari aktif. |
| **Sudah Terima Dari** | `nama_pembayar` | Kepala keluarga / perwakilan. |
| Alamat (baris kedua) | `alamat` | Mis. nama jalan/blok + nomor. |
| **Rt. / Rw.** | `rt`, `rw` | Ada muzakki dari luar RW 05, jadi RW tetap disimpan. |
| a. Zakat Fitrah — … **Jiwa × 3½ Liter** | `fitrah_beras_jiwa`, `fitrah_beras_liter` | Liter dihitung otomatis = jiwa × 3,5. **Satu-satunya sumber hitungan beras** (tidak ada di berita acara). |
| a. Zakat Fitrah — … **Jiwa × Rp …** | `fitrah_uang_jiwa`, `tarif_per_jiwa`, `fitrah_uang` | Tarif **diset di awal periode** (mis. Rp 47.000/jiwa) dan **bisa diubah** di tengah jalan dengan tanggal mulai berlaku. Tarif terisi otomatis sesuai tanggal kuitansi dan **disimpan di setiap kuitansi**, sehingga perubahan tarif tidak mengubah kuitansi lama. |
| Tabel **Nama Muzaki** 1–10 | `kuitansi_muzakki[]` | Daftar jiwa yang dizakati. Jumlah nama sebaiknya = jumlah jiwa (sistem memberi peringatan jika beda). |
| b. **Zakat Maal** | `maal` | Rupiah. |
| c. **Infaq & Shodaqoh** | `infaq` | Rupiah. |
| **Jumlah** | `jumlah_tertulis` | Diketik sesuai kertas. Sistem menghitung `jumlah_hitung` = fitrah_uang + maal + infaq, lalu **memberi peringatan jika berbeda** (contoh: ada kuitansi dengan angka jumlah yang dicoret & dikoreksi). |
| Panitia ZIS – MSA (nama & ttd) | `amil_id` | Dipilih dari daftar amil. |
| *(foto kuitansi)* | `foto_url` | Opsional untuk kuitansi uang. **Disarankan untuk kuitansi beras**, karena fotonya memang sudah dikirim ke grup WhatsApp. |

**Contoh perhitungan** (dari pola kuitansi, nama disamarkan):

| No. | Jiwa | Fitrah (Rp) | Infaq (Rp) | Jumlah hitung | Jumlah tertulis | Status |
|---|---|---|---|---|---|---|
| 011 | 2 × 47.000 | 94.000 | 1.000 | 95.000 | 95.000 *(dikoreksi dari 94.000)* | ✅ |
| 016 | 5 × 47.000 | 235.000 | 15.000 | 250.000 | 250.000 | ✅ |
| 34 | 4 × 47.000 | 188.000 | 62.000 | 250.000 | 250.000 | ✅ |

> Catatan: pada kuitansi kertas, posisi angka infaq kadang tertulis tepat di atas baris "Zakat Maal". Form digital harus jelas memisahkan **Maal** dan **Infaq** supaya operator tidak salah kolom, dan setiap kuitansi bisa ditandai *"perlu dikonfirmasi ke amil"*.

### 5.2 Berita Acara Harian per Amil

**Format yang berlaku saat ini:** setengah lembar HVS berisi **tanggal + jumlah Rupiah**, diserahkan **1× sehari** sekitar pukul 21.00–22.00 bersama uangnya. Beras **tidak** dicatat di berita acara.

Sistem mengikuti format ini apa adanya. Yang diinput Pak Didik cukup:

| Field | Wajib | Catatan |
|---|---|---|
| Amil | ✅ | Dipilih dari 10 amil. |
| Tanggal | ✅ | Sesuai yang tertulis di BA. |
| Jumlah Rupiah | ✅ | Total uang (fitrah uang + maal + infaq) yang diserahkan. |
| Foto BA | opsional | Arsip bukti. |

Agar seragam, sistem bisa mencetak **template ½ HVS (2 BA per lembar)**:

```
┌──────────────────────────────────────────────┐
│ BERITA ACARA SETORAN ZIS — MASJID SULTAN AGUNG│
│ Nama Amil : ____________________             │
│ Tanggal   : ___ / ___ / ______               │
│ Jumlah    : Rp ______________________        │
│ (No. kuitansi terakhir hari ini: ____ )  ← opsional
│                                              │
│ Amil (ttd)            Diterima Pak Didik (ttd)│
└──────────────────────────────────────────────┘
```

Baris *"No. kuitansi terakhir"* bersifat **opsional**. Jika diisi, sistem bisa langsung tahu bila ada kuitansi yang belum diinput, tetapi tanpa baris ini pun rekonsiliasi tetap berjalan.

### 5.3 Zakat Fitrah Beras

Alur saat ini:
1. Muzakki membayar beras → amil menulis kuitansi (jiwa × 3½ liter).
2. Amil **memfoto kuitansi beras dan mengirimnya ke grup WhatsApp** panitia.
3. Fisik beras diserahkan ke Pak Didik, tetapi **tidak** tercatat di berita acara.
4. Total beras = **jumlah dari kuitansi**.

Di sistem:
- Operator menginput kuitansi beras seperti kuitansi lain, baik dari **foto di grup** (bisa langsung siang hari) maupun dari kertas fisik saat setoran malam. Kuitansi yang sudah masuk dari foto tidak akan terinput dua kali, karena sistem memeriksa amil + no_bukti.
- Beras tampil sebagai **kolom informasi** di rekonsiliasi (tanpa status ✅/⚠️), karena tidak ada pembandingnya.
- Di halaman publik, beras diberi keterangan *"berdasarkan kuitansi"*.
- **Saran (opsional):** di akhir periode, Pak Didik mencatat **total beras fisik** (liter/karung) sebelum dibagikan, lalu sistem membandingkannya dengan total kuitansi sebagai pengecekan akhir.

---

## 6. Alur Data & Rekonsiliasi (Double Entry)

```mermaid
flowchart TD
    M[Muzakki] -->|bayar| A1[Amil 1]
    M -->|bayar| A2[Amil 2]
    M -->|bayar| An[Amil n]

    A1 -->|kuitansi biru| OP[Operator Pencatat]
    A2 -->|kuitansi biru| OP
    An -->|kuitansi biru| OP

    A1 -->|BA tanggal + Rp, uang, beras| PD[Pak Didik]
    A2 -->|BA tanggal + Rp, uang, beras| PD
    An -->|BA tanggal + Rp, uang, beras| PD

    A1 -.->|foto kuitansi beras| WA[Grup WhatsApp]
    WA -.->|input kuitansi beras| OP

    OP -->|input detail per kuitansi| DB[(Database)]
    PD -->|input total Rp per amil| DB

    DB --> R{Rekonsiliasi uang<br/>per amil per hari}
    R -->|sama| OK[✅ Cocok]
    R -->|beda| SEL[⚠️ Selisih → telusuri]
    SEL -->|koreksi + catatan| R
    OK --> LOCK[🔒 Pak Didik kunci hari]

    DB -- realtime --> PUB[Halaman Publik]
    LOCK -- angka terverifikasi --> PUB
```

### 6.1 Aturan Pencocokan

Untuk setiap **(hari, amil)**:

| Status | Kondisi |
|---|---|
| ⏳ **Belum lengkap** | Baru ada salah satu: kuitansi saja, atau berita acara saja. |
| ✅ **Cocok** | Σ (fitrah uang + maal + infaq) seluruh kuitansi amil pada tanggal itu = **jumlah Rp di berita acara**. |
| ⚠️ **Selisih** | Ada perbedaan. Ditampilkan besarnya selisih (Rp), lebih atau kurang. |
| ✔️ **Cocok setelah koreksi** | Selisih sudah ditelusuri, dikoreksi, dan diberi catatan penyebab. |
| 🔒 **Dikunci** | Hari sudah ditutup Pak Didik. Perubahan setelahnya wajib alasan dan tercatat. |

Pencocokan juga dilakukan di level **hari** (total 10 amil) dan **uang fisik** (opsional: Pak Didik input uang yang benar-benar diterima/disetor ke bank). **Beras tidak direkonsiliasi harian** (lihat 5.3).

### 6.2 Penelusuran Selisih

Saat status ⚠️, sistem membantu dengan:
- Daftar kuitansi amil tsb. pada hari itu, diurutkan berdasarkan nomor, dengan **deteksi nomor yang loncat**. Karena setiap buku dimulai dari 001 dan berlanjut antar hari, sistem tahu nomor terakhir kemarin (mis. 018), sehingga hari ini seharusnya mulai dari 019. Nomor yang hilang (mis. ada 022 dan 024, tetapi 023 tidak ada) berarti kemungkinan kuitansi belum diinput atau batal.
- Kuitansi **batal/rusak** bisa ditandai *batal* (nomor tetap tercatat, nilai 0) supaya tidak dianggap hilang.
- Kuitansi yang `jumlah_tertulis ≠ jumlah_hitung`.
- Kuitansi yang **tanggalnya** masuk ke hari lain.
- Kemungkinan **nomor ganda** (kuitansi terinput dua kali).
- Kuitansi **beras** yang tidak sengaja terisi nominal uang (atau sebaliknya).

Penyebab umum yang bisa dipilih saat menutup selisih: *kuitansi belum diinput*, *salah ketik operator*, *salah hitung di berita acara*, *salah tanggal/hari*, *uang kurang/lebih*, *lainnya (catatan)*.

### 6.3 Dua Mode Kerja

Mendukung dua cara yang disebutkan:

1. **Mode Input Ganda (direkomendasikan)** — Operator & Pak Didik menginput **secara independen**, dan sistem membandingkan otomatis. Pak Didik tidak melihat angka operator sebelum menyimpan berita acara (*blind entry*) supaya pencocokan jujur.
2. **Mode Crosscheck** — Hanya operator yang menginput. Pak Didik membuka rekap per amil dan mencentang **✓ sesuai berita acara** atau menandai selisih. Lebih cepat, tetapi verifikasinya lebih lemah.

Mode dipilih di **Pengaturan** dan bisa diganti kapan saja.

---

## 7. Peta Halaman (Sitemap)

```
PUBLIK
/                         Beranda: dashboard transparansi (total real-time)
/laporan                  Laporan per hari (Hari 1 … Hari N), per jenis, per RT
/cek                      Cek kuitansi (No. Bukti + RT) → tercatat & terverifikasi?
/edukasi                  Zakat fitrah/maal/infaq, 8 asnaf, kalkulator zakat
/tentang                  Profil Masjid Sultan Agung, DKM, panitia, kontak, rekening/QRIS

PANITIA (login)
/panitia                  Dashboard: ringkasan hari ini + status rekonsiliasi
/panitia/kuitansi         [Operator] Input & daftar kuitansi biru (tab per hari)
/panitia/berita-acara     [Pak Didik] Input berita acara per amil (tab per hari)
/panitia/rekonsiliasi     Tabel per amil: versi kuitansi vs versi BA, Check, kunci hari
/panitia/penyaluran       (Fase lanjut) data mustahik & checklist penyaluran
/panitia/laporan          Rekap & ekspor Excel/PDF, cetak template berita acara ½ HVS
/panitia/pengaturan       Periode, hari, tarif fitrah (+ riwayat perubahan), 10 amil & bukunya, nama operator, mode kerja, log
```

---

## 8. Rancangan UI per Halaman

### 8.1 Rekonsiliasi — tampilan inti (sesuai sketsa tabel)

**Desktop / tablet**
```
┌──────────────────────────────────────────────────────────────────────────┐
│ Rekonsiliasi · Hari 2 (21 Mar)     Total kuitansi Rp 12.450.000          │
│                                    Total berita acara Rp 12.400.000      │
│                                    Selisih  −Rp 50.000   ⚠️ 1 amil       │
├────────────┬──────────┬──────────────┬──────────────┬──────────┬───────┬─┤
│ Amil       │ No.      │ Versi        │ Versi Berita │ Selisih  │ Check │ │
│            │ kuitansi │ Kuitansi (Rp)│ Acara (Rp)   │          │       │ │
├────────────┼──────────┼──────────────┼──────────────┼──────────┼───────┼─┤
│ Amil 1     │ 001–018  │ 3.250.000    │ 3.250.000    │ 0        │  ✅   │›│
│ Amil 2     │ 015–036  │ 4.100.000    │ 4.150.000    │ −50.000  │  ⚠️   │›│
│ Amil 3     │ 009–023  │ 2.800.000    │ —            │ —        │  ⏳   │›│
│ … s.d. Amil 10                                                         │ │
├────────────┴──────────┴──────────────┴──────────────┴──────────┴───────┴─┤
│ Ringkasan: Fitrah 186 jiwa · Maal Rp… · Infaq Rp…                        │
│ Beras (dari kuitansi, info): 15 jiwa · 52,5 L                           │
│                                              [🔒 Kunci Hari 2]           │
├──────────────────────────────────────────────────────────────────────────┤
│ [Hari 1 ✅] [Hari 2 ⚠️] [Hari 3] [Hari 4] [Hari 5]  →                     │
└──────────────────────────────────────────────────────────────────────────┘
```
- Tab hari menampilkan **ikon status** agar langsung terlihat hari mana yang belum beres.
- Klik baris (›) membuka **detail amil**: daftar kuitansi di sisi kiri dan berita acara di sisi kanan, ditambah alat penelusuran selisih (6.2).
- Tombol **Kunci Hari** hanya aktif jika semua amil ✅/✔️ (atau Pak Didik menulis alasan).

### 8.2 Input Kuitansi (Operator) — form mengikuti kertas biru

```
┌───────────────────────────────────────────────┐
│ Hari 2 · Amil: [Amil 2 ▾] (tetap terpilih)    │
│ Sumber: (•) Kertas  ( ) Foto grup WA          │
├───────────────────────────────────────────────┤
│ No. Bukti  [ 017 ]  ← saran otomatis: no+1    │
│ Tanggal    [21/03/2026]                       │
│ Terima dari [__________________]              │
│ Alamat      [__________________] RT[__] RW[05]│
│                                               │
│ a. Zakat Fitrah                               │
│    Beras : [_] jiwa × 3,5 L  = 0 L            │
│    Uang  : [4] jiwa × Rp 47.000 = Rp 188.000  │
│            (tarif otomatis sesuai tanggal)    │
│    Nama muzakki:                              │
│     1 [__________]  2 [__________]  + tambah  │
│ b. Zakat Maal        Rp [__________]          │
│ c. Infaq & Shodaqoh  Rp [ 62.000 ]            │
│ ───────────────────────────────────────────── │
│ Jumlah (hitung sistem)   Rp 250.000           │
│ Jumlah (tertulis)        Rp [250.000] ✅ sama │
│ 📷 Foto kuitansi (opsional)                   │
│ [Simpan & lanjut kuitansi berikutnya ⏎]       │
└───────────────────────────────────────────────┘
```

Fitur kecepatan untuk operator:
- **Amil & hari tetap terpilih** saat memproses satu tumpukan kuitansi.
- **No. bukti otomatis +1** dari kuitansi terakhir **amil tersebut** (melanjutkan nomor hari sebelumnya).
- **Enter** = pindah field / tambah nama muzakki berikutnya. **Simpan & lanjut** langsung mengosongkan form.
- Autocomplete **alamat & RT** dari data tahun/hari sebelumnya.
- Peringatan: nomor ganda (termasuk yang sudah diinput dari foto grup), jumlah tertulis ≠ hitungan, jumlah nama ≠ jumlah jiwa, tarif berbeda dari pengaturan.
- Penghitung di atas: *"Tumpukan Amil 2: 22 kuitansi · Rp 4.100.000"* supaya operator bisa mencocokkan langsung dengan jumlah lembar fisik.

### 8.3 Input Berita Acara (Pak Didik)

```
┌───────────────────────────────────────────────┐
│ Berita Acara · Hari 2                         │
├──────────────┬────────────┬──────────────┬────────┤
│ Amil         │ Tanggal BA │ Jumlah (Rp)  │ Status │
├──────────────┼────────────┼──────────────┼────────┤
│ Amil 1       │ 21/03      │ [3.250.000]  │ ✅     │
│ Amil 2       │ 21/03      │ [4.150.000]  │ ⚠️     │
│ Amil 3       │ 21/03      │ [         ]  │ ⏳     │
│ … Amil 10    │            │              │        │
└──────────────┴────────────┴──────────────┴────────┘
  ▸ Opsional: No. kuitansi terakhir · 📷 Foto BA
```
- Bentuk **tabel isi-cepat** sesuai BA ½ HVS: 10 baris (satu per amil), tanggal terisi otomatis, cukup ketik jumlah Rupiah.
- Pada mode input ganda, status baru muncul **setelah disimpan**.

### 8.4 Dashboard Panitia

- Kartu: total hari ini (versi kuitansi & versi BA), jumlah kuitansi, jumlah jiwa, beras (liter).
- Daftar **"Perlu tindakan"**: amil belum setor BA, selisih belum diselesaikan, kuitansi bertanda.
- Aktivitas terbaru (real-time): *"Operator input kuitansi 017 – Amil 2 – Rp 250.000"*.

### 8.5 Beranda Publik — Dashboard Transparansi

```
┌────────────────────────────────────────────────┐
│ 🕌 ZIS Masjid Sultan Agung     [Cek Kuitansi]  │
│    RW 05 · Kel. Cibodas Baru                   │
├────────────────────────────────────────────────┤
│ ● LIVE  diperbarui 10:42                       │
│                                                │
│ Total ZIS terkumpul      Rp 48.250.000         │
│  ├ Zakat Fitrah (uang)   Rp 39.480.000 (840 jiwa)│
│  ├ Zakat Fitrah (beras)  294 liter   (84 jiwa)*│
│  ├ Zakat Maal            Rp  5.200.000         │
│  └ Infaq & Shodaqoh      Rp  3.570.000         │
│                                                │
│ ✅ Terverifikasi: Rp 45.100.000 (Hari 1–3)      │
│ ⏳ Menunggu verifikasi: Rp 3.150.000 (Hari 4)   │
│                                                │
│ Grafik per hari ▁▃▅▇▆   Sebaran per RT ▦▦▦     │
│                                                │
│ "Alhamdulillah, 924 jiwa telah menunaikan      │
│  zakat fitrah melalui Masjid Sultan Agung."    │
│ * beras berdasarkan kuitansi                   │
└────────────────────────────────────────────────┘
```
- Angka **real-time** dari input operator, dengan label jelas mana yang **sudah terverifikasi** (hari dikunci) dan mana yang **menunggu**.
- Tidak menampilkan nama muzakki maupun nama amil per nominal.

### 8.6 Laporan Publik per Hari & Cek Kuitansi

- **/laporan**: tab Hari 1 … N, berisi total per jenis, jumlah jiwa, jumlah kuitansi, status verifikasi, rekap per RT (tanpa nama).
- **/cek**: muzakki memasukkan **No. Bukti + RT + tanggal** (tanggal diperlukan karena 10 buku sama-sama dimulai dari 001), lalu sistem menampilkan *"✅ Tercatat pada Hari 2 · 4 jiwa · Rp 250.000 · Terverifikasi"*. Nama tidak ditampilkan penuh (mis. `I***n Y***`).

---

## 9. Desain Responsive

| Breakpoint | Lebar | Perilaku |
|---|---|---|
| **Mobile** | < 640px | Tabel rekonsiliasi menjadi **kartu per amil** (angka dua versi + badge status besar). Tab hari bisa **digeser horizontal**. Navigasi panitia memakai **bottom bar**. Form kuitansi satu kolom dengan keyboard numerik untuk angka. |
| **Tablet** | 640–1024px | Tabel ringkas; kolom rincian bisa dibuka. Cocok untuk Pak Didik di meja verifikasi. |
| **Desktop** | > 1024px | Layout penuh seperti sketsa. Disarankan untuk operator yang menginput banyak kuitansi (keyboard lebih cepat). |

- Target sentuh ≥ 44 px, teks dasar 16 px, angka total besar & kontras tinggi.
- Format Rupiah otomatis (`250000` → `250.000`) saat mengetik.
- **PWA** + **mode offline ringan** untuk form kuitansi: data disimpan dulu di perangkat lalu tersinkron saat sinyal kembali (masjid sering ramai/sinyal lemah).
- Halaman publik ringan (< 200 KB awal), mendukung mode gelap.

---

## 10. Model Data

```mermaid
erDiagram
    PERIODE ||--o{ HARI : memiliki
    AMIL ||--o{ KUITANSI : menulis
    AMIL ||--o{ BERITA_ACARA : menyerahkan
    HARI ||--o{ KUITANSI : berisi
    HARI ||--o{ BERITA_ACARA : berisi
    KUITANSI ||--o{ KUITANSI_MUZAKKI : mencakup
    PENGGUNA ||--o{ KUITANSI : menginput
    PENGGUNA ||--o{ BERITA_ACARA : menginput
    HARI ||--o{ REKONSILIASI : menghasilkan
    AMIL ||--o{ REKONSILIASI : dicocokkan

    PERIODE ||--o{ TARIF : memiliki
    PERIODE { uuid id string nama int tahun_hijriah float liter_per_jiwa string mode_kerja }
    TARIF { uuid id uuid periode_id int rp_per_jiwa date berlaku_mulai }
    HARI { uuid id int urutan date tanggal string status }
    AMIL { uuid id string kode string nama int no_buku int no_awal bool aktif }
    PENGGUNA { uuid id string nama string peran }
    KUITANSI { uuid id uuid hari_id uuid amil_id string no_bukti date tanggal string sumber string nama_pembayar string alamat string rt string rw int fitrah_beras_jiwa float fitrah_beras_liter int fitrah_uang_jiwa int tarif_per_jiwa int fitrah_uang int maal int infaq int jumlah_tertulis int jumlah_hitung bool perlu_konfirmasi bool batal string foto_url uuid diinput_oleh timestamp dibuat_pada bool dihapus }
    KUITANSI_MUZAKKI { uuid id uuid kuitansi_id int urutan string nama }
    BERITA_ACARA { uuid id uuid hari_id uuid amil_id date tanggal int jumlah_rp int no_terakhir string foto_url uuid diinput_oleh }
    REKONSILIASI { uuid id uuid hari_id uuid amil_id string status int selisih string penyebab string catatan uuid diselesaikan_oleh timestamp waktu }
    CEK_BERAS_FISIK { uuid id uuid periode_id float liter_fisik string catatan }
    LOG_AKTIVITAS { uuid id uuid pengguna_id string aksi string tabel uuid data_id json sebelum json sesudah string alasan timestamp waktu }
```

- Kunci unik kuitansi: `(periode, amil_id, no_buku, no_bukti)`.
- `sumber` = `kertas` / `foto_grup`. `tarif_per_jiwa` diambil dari `TARIF` yang berlaku pada tanggal kuitansi, lalu disimpan permanen di kuitansi.
- `jumlah_hitung` adalah **kolom terhitung** (`fitrah_uang + maal + infaq`).
- Nilai rekonsiliasi dihitung lewat **view** `v_rekonsiliasi(hari, amil)` yang menjumlah kuitansi dan menyandingkannya dengan berita acara. Tabel `REKONSILIASI` hanya menyimpan keputusan/catatan penyelesaian.

**View publik** (tanpa data pribadi):
- `v_publik_total` — total per jenis, jiwa, liter, terverifikasi vs menunggu.
- `v_publik_harian` — per hari: total, jumlah kuitansi, status.
- `v_publik_rt` — total & jumlah jiwa per RT/RW.
- `fn_cek_kuitansi(no_bukti, rt, tanggal)` — hanya mengembalikan status, jiwa, jumlah, dan nama tersamar.

---

## 11. Transparansi & Privasi

**Dibuka ke publik**
- Total ZIS real-time per jenis (fitrah uang, fitrah beras, maal, infaq) dan jumlah jiwa.
- **Status verifikasi** per hari (✅ terverifikasi / ⏳ menunggu). Publik melihat bahwa angka benar-benar dicek dua orang.
- Rekap per hari & per RT/RW.
- Laporan akhir (PDF) setelah periode selesai, termasuk ringkasan penyaluran.

**Tidak dibuka**
- Nama & alamat muzakki, nominal per keluarga.
- Kinerja/nominal per amil (hanya untuk internal panitia, agar tidak menjadi bahan perbandingan antar amil).
- Data pribadi mustahik.

**Mekanisme kepercayaan**
- Double entry + rekonsiliasi harian.
- Foto kuitansi & berita acara tersimpan sebagai bukti.
- **Log aktivitas**: siapa mengubah apa, kapan, dan alasannya.
- **Kunci hari**: angka yang sudah diverifikasi tidak bisa diubah diam-diam.
- Cek mandiri oleh muzakki di `/cek`.

---

## 12. Fitur Kesadaran (Awareness) Zakat

1. **Kalimat dampak otomatis** — *"Alhamdulillah, 924 jiwa telah menunaikan zakat fitrah melalui Masjid Sultan Agung. Insya Allah menjadi bekal lebaran bagi keluarga yang membutuhkan di sekitar RW 05."*
2. **Konversi dampak** — 1 jiwa = 3,5 liter beras / Rp 47.000 ≈ kebutuhan makan pokok beberapa hari untuk satu orang.
3. **Progres per RT** (tanpa nominal per keluarga) — semangat berbagi antar lingkungan.
4. **Edukasi** — perbedaan zakat fitrah, zakat maal, infaq & shodaqoh; 8 asnaf; waktu & kadar zakat fitrah; **kalkulator zakat**. Tambahkan doa yang tercetak di kuitansi: *"Semoga Allah memberikan pahala kepadamu…"*.
5. **Cerita penyaluran** (fase lanjut) — dokumentasi pembagian dengan izin dan tanpa wajah mustahik.
6. **Kartu terima kasih digital** dari halaman `/cek` untuk dibagikan ke WhatsApp (tanpa nominal).
7. **Laporan akhir** dibagikan ke grup WhatsApp jamaah, papan pengumuman, dan disampaikan saat pengumuman Jumat / malam takbiran.
8. **QR code** di meja amil dan di kuitansi (stempel/stiker) yang mengarah ke halaman publik & `/cek`.

---

## 13. Tech Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | **Next.js (React) + Tailwind CSS** | Responsive, cepat dibuat, halaman publik ringan (SSR/ISR). |
| Backend & DB | **Supabase** (PostgreSQL + Auth + Realtime + Storage) | Realtime bawaan, login 2 pengguna, Row Level Security, view SQL untuk rekonsiliasi, gratis untuk skala masjid. |
| Offline | IndexedDB (mis. Dexie) + antrean sinkron | Input kuitansi tetap jalan saat sinyal lemah. |
| Grafik | Recharts | Grafik per hari & per RT. |
| Ekspor | SheetJS (Excel), print CSS / react-pdf | Rekap harian, laporan akhir, template berita acara. |
| Hosting | **Vercel** (free tier) | Deploy otomatis dari GitHub. |
| PWA | next-pwa | Install di HP panitia. |

**Alternatif tanpa developer:** Google Sheets (2 sheet: *Kuitansi* & *Berita Acara*) + Google Form + sheet *Rekonsiliasi* dengan rumus `SUMIFS`, lalu halaman publik membaca sheet ringkasan. Kekurangannya: audit & kontrol akses lebih lemah, tidak real-time, dan tidak bisa offline.

---

## 14. Keamanan

- 2 akun utama dengan **peran berbeda** (Operator, Verifikator) + 1 akun cadangan nonaktif. Hak akses ditegakkan di database (RLS), bukan hanya di tampilan.
- Publik hanya bisa membaca **view agregat** dan fungsi `/cek` (dengan rate limit).
- *Soft delete*. Data hari yang dikunci hanya bisa diubah dengan alasan, dan tercatat di log.
- Backup otomatis harian + tombol **ekspor Excel** di akhir setiap hari.
- Password kuat / OTP email, HTTPS (otomatis).
- Foto kuitansi disimpan di storage **privat** (hanya panitia).

---

## 15. Roadmap Pengerjaan

| Fase | Durasi | Hasil |
|---|---|---|
| **0. Konfirmasi** | 2–3 hari | Nama 10 amil, tarif fitrah awal, jumlah hari, penunjukan operator, sisa pertanyaan terbuka. |
| **1. Fondasi** | 1 minggu | Repo, Supabase, skema DB, login 2 peran, layout responsive, pengaturan (periode, hari, amil, tarif). |
| **2. Input Kuitansi (Operator)** | 1 minggu | Form ala kertas biru, validasi & hitung otomatis, daftar kuitansi per hari/amil, mode offline. |
| **3. Berita Acara & Rekonsiliasi** | 1 minggu | Input BA cepat, tabel rekonsiliasi per amil (sesuai sketsa), detail & penelusuran selisih, kunci hari, log. |
| **4. Halaman Publik** | 1 minggu | Dashboard real-time + status verifikasi, laporan per hari, `/cek`, QR code. |
| **5. Laporan & Awareness** | 3–5 hari | Ekspor Excel/PDF, template BA cetak, edukasi & kalkulator, kalimat dampak. |
| **6. Uji coba** | 3–5 hari | Simulasi memakai **kuitansi tahun lalu**: operator & Pak Didik input paralel, cek alur selisih. |
| **7. Go-live** | Ramadan | Dipakai pada periode pengumpulan. Laporan akhir dipublikasikan setelah Idul Fitri. |
| **8. Fase lanjut** | — | Modul penyaluran ke mustahik, portal amil, pembayaran QRIS/transfer. |

**MVP minimum** (jika waktu mepet): Fase 1 + 2 + 3, lalu kartu total publik dari Fase 4.

---

## 16. SOP Harian Panitia

**Sebelum periode**
- [ ] Daftarkan **10 amil** beserta buku kuitansinya (semua mulai No. 001).
- [ ] Tunjuk **Operator** dan isi namanya di Pengaturan.
- [ ] Atur periode, jumlah hari, **tarif fitrah awal** (Rp/jiwa) & 3,5 liter/jiwa.
- [ ] Cetak template **berita acara ½ HVS** untuk tiap amil.
- [ ] Tempel QR code halaman publik di masjid & bagikan ke grup jamaah.

**Setiap hari**
1. **Ba'da Zuhur, Ashar, Tarawih:** amil membuka loket dan menulis kuitansi biru seperti biasa. Kuitansi **beras** difoto dan dikirim ke grup WhatsApp. *(Opsional: Operator mulai menginput kuitansi beras dari foto.)*
2. **±21.00–22.00:** amil menyerahkan **tumpukan kuitansi** ke Operator, lalu **berita acara (½ HVS) + uang + beras** ke Pak Didik.
3. Operator menginput semua kuitansi per amil (cocokkan jumlah lembar fisik dengan penghitung di layar).
4. Pak Didik menginput jumlah Rupiah dari 10 berita acara.
5. *(Jika tarif berubah besok, Pak Didik mengubahnya di Pengaturan dengan tanggal mulai berlaku.)*
6. Buka **Rekonsiliasi** dan selesaikan semua ⚠️ (hubungi amil bila perlu, malam itu atau esok sebelum loket Zuhur).
7. Pak Didik menekan **🔒 Kunci Hari**. Angka hari itu menjadi "terverifikasi" di halaman publik.
8. Ekspor rekap harian (Excel/PDF) sebagai arsip.

**Setelah periode**
- [ ] Pastikan semua hari terkunci.
- [ ] *(Opsional)* Catat total beras fisik dan bandingkan dengan total beras dari kuitansi.
- [ ] Ekspor laporan akhir dan serahkan ke DKM.
- [ ] Publikasikan laporan & kalimat dampak ke jamaah.

---

## 17. Pertanyaan Terbuka

**Sudah terjawab**

| # | Topik | Keputusan |
|---|---|---|
| 1 | Operator | Belum ditentukan, bisa siapa saja. Akun dibuat per peran dan nama diisi belakangan. Bang Rizky hanya cadangan/support. |
| 2 | Amil & buku | **10 amil**, masing-masing memegang buku kuitansi sendiri mulai **No. 001**. |
| 3 | Beras | Masih diterima. Fisik diserahkan ke Pak Didik, **tidak** masuk berita acara, dan dihitung dari kuitansi (foto di grup WhatsApp). |
| 4 | Tarif fitrah | **Diset di awal**, bisa berubah (dengan tanggal berlaku). |
| 5 | Format BA | ½ lembar HVS: **tanggal + jumlah Rupiah**. |
| 6 | Frekuensi setor | **1× sehari**, sekitar 21.00–22.00, setelah loket ba'da Zuhur, Ashar, dan Tarawih. |

**Masih terbuka**

1. Apakah ada pembayaran **transfer/QRIS** yang tidak melalui amil? Jika ada, siapa yang mencatat?
2. Apakah **penyaluran ke mustahik** juga ingin dicatat di sistem pada tahap awal, atau cukup penerimaan dulu?
3. Bolehkah publik melihat rekap **per RT**? Apakah perlu persetujuan DKM untuk data yang dipublikasikan?
4. Domain yang diinginkan (mis. `zis-sultanagung.id` atau gratis `zis-sultanagung.vercel.app`)?
5. Berapa **jumlah hari** pengumpulan (sketsa: Hari 1–5 →)?
6. Bolehkah amil menambahkan baris opsional *"No. kuitansi terakhir"* di BA ½ HVS agar kuitansi yang terlewat mudah ketahuan?
7. Apakah Operator boleh mulai menginput kuitansi beras **dari foto di grup WhatsApp** pada siang hari, atau tunggu kertas fisik malam hari?
