This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
## Google Sheet + Drive + Firebase Auth (admin-only)

Web ini adalah etalase produk affiliate: pengunjung **tidak perlu akun** — alurnya masuk web, memilih produk, lalu klik tombol beli yang mengarahkan ke Shopee/TikTok/Lynk.id/Clicky. Tidak ada registrasi atau login publik di aplikasi. Login admin ada di `/admin/login` (tidak ditautkan dari navbar).

**Sumber data produk adalah Google Sheet** (tab `Products`), diakses lewat Apps Script Web App. Dashboard admin menampilkan jumlah produk, pengunjung unik per hari (grafik garis 7 hari), dan tabel produk dengan fitur CRUD (tambah/edit/hapus) yang tersimpan ke Sheet. Form tambah produk berupa popup berisi nama, harga, kategori, direct ke (Shopee/TikTok/Lynk.id/Clicky), **upload 3–4 gambar ke Google Drive** (folder `ChicWove Products` lewat Apps Script; gambar dikompres otomatis di browser), dan link affiliate; URL gambar hasil upload disimpan di kolom `images` (JSON) pada Sheet.

Penyiapan sekali saja:

1. Aktifkan Authentication (Email/Password) di Firebase Console dan buat akun admin **manual** di Authentication > Users. Jangan buat halaman daftar untuk pengunjung.
2. Buat Google Sheet, tempel isi `apps-script/Code.gs` ke Extensions > Apps Script, jalankan `setupSheets()` sekali, atur Script Property `SHEET_TOKEN`, lalu Deploy > Web app (Execute as: Me, Who has access: Anyone) dan salin URL `/exec`. Untuk Sheet lama, tambahkan header `images` di kolom setelah `affiliateUrl` pada tab `Products`. Upload gambar memakai POST `action=upload` (sudah termasuk di `Code.gs`); folder Drive dibuat otomatis (Script Property `DRIVE_FOLDER_ID` opsional untuk menunjuk folder tertentu). Setiap perubahan `Code.gs` wajib di-deploy ulang (Deploy > Manage deployments > Edit > New version) agar URL `/exec` tetap sama.
3. Isi env server `.env.local` (dan di Vercel untuk semua environment): `GOOGLE_SHEET_WEBAPP_URL`, `GOOGLE_SHEET_TOKEN`, `ADMIN_EMAIL`, di samping `NEXT_PUBLIC_FIREBASE_*` (lihat `.env.example`). Token Sheet adalah rahasia server — jangan pakai prefix `NEXT_PUBLIC_`, jangan commit.
4. Firebase hanya dipakai untuk login admin (Authentication — Email/Password). `firestore.rules`/`storage.rules` adalah jalur lama dan tidak lagi diperlukan; gambar produk kini tersimpan di Google Drive.
5. Jalankan `npm run seed:sheet` untuk mengunggah produk awal dari `src/data/products.ts` ke Sheet.

Pengunjung dihitung unik per browser per hari (visitorId anonim di localStorage, tanpa IP) dan disimpan di tab `Pengunjung`. Selama Sheet belum terkonfigurasi, etalase memakai fallback data statis. Seed Firestore lama (`npm run seed:firebase`) sudah tidak menjadi jalur utama data produk.
