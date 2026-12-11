<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo/gaya-logo-terbalik.svg">
    <img src="public/logo/gaya-logo-utama.svg" width="340" alt="GAYA — Style & Beauty">
  </picture>
</p>

<h1 align="center">GAYA</h1>

<p align="center">
  <b>Style &amp; Beauty</b> · <i>Gayamu, ceritamu.</i><br>
  Etalase afiliasi make up &amp; pakaian — dikurasi dengan pelan, ditampilkan dengan jujur.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss" alt="Tailwind CSS 4">
</p>

---

## Daftar Isi

- [Tentang GAYA](#tentang-gaya)
- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Arsitektur](#arsitektur)
- [Struktur Proyek](#struktur-proyek)
- [Menjalankan Lokal](#menjalankan-lokal)
- [Konfigurasi](#konfigurasi)
- [Setup Layanan](#setup-layanan)
- [Konten Blog](#konten-blog)
- [Skrip yang Tersedia](#skrip-yang-tersedia)
- [Disclosure Afiliasi](#disclosure-afiliasi)

## Tentang GAYA

GAYA adalah etalase produk afiliasi untuk **make up dan pakaian** dengan
target perempuan Gen Z dan ibu-ibu. Pengunjung tidak perlu membuat akun —
cukup memilih produk, lalu diarahkan ke marketplace tujuan (Shopee,
TikTok Shop, Lynk.id, Clicky) untuk membeli.

GAYA **tidak memberikan diskon sendiri**: semua harga dan promo mengikuti
marketplace masing-masing. Yang GAYA lakukan adalah kurasi — memilih
produk yang layak pakai, memotretnya dalam padu-padan, dan menuliskannya
dengan jujur.

## Fitur Utama

**Untuk pengunjung**

- Etalase produk dengan pencarian dan filter kategori (jumlah produk per
  kategori dihitung langsung dari data, bukan angka statis)
- Popup detail produk saat kartu diklik — galeri foto, harga, dan tombol
  beli ke marketplace
- Halaman **GAYA Kita** (`/style-your-outfit`) — *special collection*
  berisi bundel padu-padan (kerudung → pakaian → sepatu) yang bisa
  diganti setiap season oleh admin
- **Blog** dengan pencarian, filter kategori, kartu artikel, halaman
  artikel (disclosure afiliasi + kartu produk di dalam artikel), artikel
  terkait, dan tombol bagikan
- Halaman **Tentang Kami** (`/tentang-kami`)

**Untuk admin** (`/admin`, login Firebase — tidak ditautkan dari publik)

- CRUD produk di Google Sheet dengan **upload 3–4 foto ke Google Drive**
  (otomatis dikompresi di browser)
- **Bundling per season** — buat padu-padan produk, urutkan, aktif/nonaktifkan
- Statistik pengunjung unik harian + grafik tren 7 hari
- Tautan cepat ke FastMoss & Kalodata sebagai sumber riset pemilihan produk

## Tech Stack

| Aspek | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + React 19 |
| Bahasa | TypeScript |
| Styling | Tailwind CSS v4 (design token brand di `@theme`) |
| Tipografi | Cormorant Garamond (judul) + Jost (teks) via `next/font` |
| Database | Google Sheet (tab `Products`, `Bundles`, `Pengunjung`) via Apps Script Web App |
| Penyimpanan gambar | Google Drive (folder `GAYA Products`, upload via Apps Script) |
| Autentikasi admin | Firebase Authentication (email/password, akun dibuat manual — tanpa registrasi publik) |
| Konten blog | File Markdown + frontmatter di `content/blog/` |
| Ikon | Lucide |

## Arsitektur

```
Pengunjung ──► Next.js (publik) ───────────────► Google Sheet (produk, bundel, pengunjung)
                    │        └─────────────────► Google Drive (foto produk, via Apps Script)
                    └────────► Firebase Analytics (opsional)
Admin ──► /admin ──► /api/admin/* (verifikasi token Firebase di server)
                         └──────► Apps Script Web App ──► Google Sheet + Drive
```

- Semua akses Sheet/Drive dari server memakai **token rahasia**
  (`GOOGLE_SHEET_TOKEN`) — tidak pernah terekspos ke browser.
- Aplikasi tidak memasang service account; autentikasi admin diverifikasi
  lewat Firebase Identity Toolkit + pencocokan `ADMIN_EMAIL` di server.
- Cache Components + Partial Prerendering aktif; katalog publik di-cache
  60 detik, etalase tetap punya fallback data statis bila Sheet belum terisi.

## Struktur Proyek

```
.
├── apps-script/            # Backend Google Apps Script (Sheet + Drive)
├── content/blog/           # Artikel blog (Markdown + frontmatter)
├── public/logo/            # Logo brand GAYA (SVG & PNG, transparan)
├── scripts/                # Seed awal ke Sheet / Firestore
├── src/
│   ├── app/                # App Router: halaman & API routes
│   │   ├── tentang-kami/   # Halaman Tentang Kami
│   │   ├── blog/           # Daftar + detail artikel
│   │   ├── style-your-outfit/  # Halaman GAYA Kita (bundling)
│   │   ├── admin/          # Login & dashboard admin
│   │   └── api/            # Route handler (produk, bundel, track, upload)
│   ├── components/         # Navbar, Footer, kartu produk, modal, blog, brand
│   ├── data/               # Kategori, produk fallback, look statis
│   └── lib/                # Client Sheet/Firebase, parser blog, formatter
└── .env.example            # Template variabel lingkungan
```

## Menjalankan Lokal

**Prasyarat:** Node.js 20+ dan akun Google (Sheet + Drive) serta proyek
Firebase untuk fitur admin.

```bash
git clone https://github.com/TheArmanM/GAYA.git
cd GAYA
npm install
cp .env.example .env.local   # lalu isi nilainya (lihat Konfigurasi)
npm run dev                  # http://localhost:3000
```

Tanpa konfigurasi Sheet/Firebase, situs tetap bisa dibuka — etalase akan
memakai data fallback statis dari `src/data/products.ts`.

## Konfigurasi

Semua variabel dibaca dari `.env.local` (lokal) atau Environment Variables
di Vercel (production). Jangan pernah men-commit file `.env*`.

| Variabel | Sifat | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | Wajib | Konfigurasi web Firebase (API key, auth domain, project id, app id, sender id). `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` bersifat legacy. |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Opsional | Firebase Analytics |
| `GOOGLE_SHEET_WEBAPP_URL` | Wajib (server) | URL `/exec` Apps Script Web App |
| `GOOGLE_SHEET_TOKEN` | Wajib (server-only!) | Token bersama, sama dengan Script Property `SHEET_TOKEN`. Jangan pakai prefiks `NEXT_PUBLIC_`. |
| `ADMIN_EMAIL` | Wajib (server) | Email admin yang divalidasi di semua `/api/admin/*` |
| `NEXT_PUBLIC_SITE_URL` | Produksi | Domain publik — dipakai untuk canonical, Open Graph, sitemap, JSON-LD |
| `FIREBASE_SEED_EMAIL`, `FIREBASE_SEED_PASSWORD` | Seed saja | Hanya untuk `npm run seed:firebase` |

## Setup Layanan

### 1. Firebase (login admin)

Aktifkan **Authentication → Email/Password**, lalu buat akun admin
**manual** di Authentication → Users. Tidak ada halaman pendaftaran —
pengunjung web tidak pernah login.

### 2. Google Sheet + Apps Script (database & storage)

1. Buat Google Sheet baru. Di Extensions → Apps Script, tempel seluruh
   isi `apps-script/Code.gs`, lalu jalankan `setupSheets()` sekali
   (tab `Products`, `Pengunjung`, `Bundles` dibuat otomatis).
2. Project Settings → Script Properties: tambahkan `SHEET_TOKEN`
   (string acak panjang). Opsional: `DRIVE_FOLDER_ID` untuk menunjuk
   folder Drive tertentu (bila kosong, folder `GAYA Products` dibuat otomatis).
3. Deploy → New deployment → Web app (**Execute as: Me**,
   **Who has access: Anyone**), salin URL `/exec` ke
   `GOOGLE_SHEET_WEBAPP_URL`.
4. Setiap perubahan `Code.gs` wajib di-deploy ulang lewat
   **Manage deployments → Edit → New version** agar URL `/exec` tetap sama.
   Untuk Sheet lama, tambahkan header `images` setelah `affiliateUrl`
   dan tab `Bundles` akan terbuat otomatis saat aksi bundel pertama dipanggil.

### 3. Seed produk awal

```bash
npm run seed:sheet   # unggah produk awal dari src/data/products.ts ke Sheet
```

### 4. Deploy

Impor repo ke Vercel, lalu set semua variabel di atas untuk semua
environment (termasuk `NEXT_PUBLIC_SITE_URL` = domain produksi).

## Konten Blog

Artikel ditulis sebagai Markdown dengan frontmatter di `content/blog/`:

```markdown
---
title: "Judul Artikel"
slug: nama-url-artikel
date: "2026-12-01"
category: "Make Up"        # Make Up | Fashion | Tips Gaya | Review
excerpt: "Ringkasan singkat artikel."
cover: "https://images.unsplash.com/…"
coverAlt: "Deskripsi gambar"
readingTime: "5 menit baca"
author: "Redaksi GAYA"
# Opsional (kartu produk di dalam artikel):
productName: "[Nama Produk]"
productPrice: "[Rp—]"
productImage: "https://…"
productUrl: "https://example.com/[tautan-afiliasi]"
---

Isi artikel… Tuliskan {{produk}} di baris tersendiri untuk menyisipkan
Kartu Produk Afiliasi.
```

Artikel baru otomatis muncul di daftar blog, hasil pencarian/filter,
sitemap, dan rekomendasi artikel terkait.

## Skrip yang Tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan build produksi |
| `npm run lint` | ESLint |
| `npm run seed:sheet` | Seed produk awal ke Google Sheet |
| `npm run seed:firebase` | Seed legacy ke Firestore (tidak menjadi jalur utama) |

## Disclosure Afiliasi

Sebagian tautan di situs ini adalah tautan afiliasi. Jika kamu membeli
lewat tautan tersebut, GAYA mungkin mendapat komisi dari marketplace —
**tanpa biaya tambahan untukmu**. Harga dan ketersediaan produk ditentukan
oleh marketplace masing-masing.

---

<p align="center">
  © 2026 GAYA — Style &amp; Beauty. Seluruh hak cipta dilindungi.
</p>
