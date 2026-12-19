# CineVault - TPM BE Mini Project 3

Lanjutan proyek CineVault (Week 1 & 2) dengan sistem Autentikasi JWT, Otorisasi Kepemilikan Data (Ownership), Upload Gambar menggunakan Multer, Rate Limiting pada endpoint autentikasi, dan pengiriman Welcome Email otomatis menggunakan Nodemailer & Mailtrap Sandbox.

## Struktur Folder

```
TPM_BE_MiniProject3_DavidKennethNugroho_38/
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── config/
│   │   ├── multer.js
│   │   └── mailer.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── itemController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── itemRoutes.js
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── upload.js
│   │   ├── rateLimiter.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   └── prismaClient.js
│   └── app.js
├── uploads/
│   └── .gitkeep
├── .env
├── .env.example
├── .gitignore
├── package.json
├── postman_collection.json
└── README.md
```

## Prasyarat

- Node.js 20+ (Nodemailer 10+ membutuhkan Node.js 20 atau lebih baru)
- MySQL / MariaDB aktif (misalnya lewat XAMPP)
- Akun Mailtrap Sandbox (menu Email Testing -> Inboxes -> SMTP Settings)

## Instalasi & Menjalankan Proyek

1. Install seluruh dependencies:
   ```bash
   npm install
   ```

2. Cek konfigurasi `.env` (atau salin dari `.env.example`):
   - Sesuaikan port MySQL pada `DATABASE_URL` (`3306` default XAMPP, ubah ke `3307` jika MySQL berjalan di port `3307`).
   - Pastikan database `cinevault_db` sudah dibuat di phpMyAdmin atau biarkan Prisma membuatnya saat migrasi.
   - Isi `MAILTRAP_USER` dan `MAILTRAP_PASS` dari inbox Mailtrap Sandbox Anda.
   - Catatan: server tetap tidak crash meskipun kredensial Mailtrap belum diisi atau SMTP sedang bermasalah (`emailStatus: "failed"` pada response register).

3. Generate Prisma Client, jalankan migrasi, lalu seed database:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init_cinevault_auth
   npm run seed
   ```
   Jika menggunakan Prisma versi lokal yang terpasang di `package.json` (`5.22.0`), perintah `npx prisma db seed` juga dapat dijalankan.

4. Jalankan server:
   ```bash
   npm run dev
   ```
   Server berjalan di `http://localhost:3000`.

## Akun Seed Default

| Email | Password |
| --- | --- |
| `david@cinevault.local` | `password123` |
| `budi@cinevault.local` | `password123` |

## Daftar Endpoint

| Method | Endpoint | Auth | Keterangan |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Tidak | Cek status server |
| `POST` | `/api/auth/register` | Tidak (Rate limited) | Registrasi user baru + bcrypt hash + welcome email |
| `POST` | `/api/auth/login` | Tidak (Rate limited) | Login dan mendapatkan JWT (`HS256`) |
| `GET` | `/api/items/categories` | Tidak | Daftar kategori (Anime, Movie, Drama) |
| `GET` | `/api/items` | Tidak | Semua watch item beserta kategori dan pemilik |
| `GET` | `/api/items/:id` | Tidak | Detail satu item berdasarkan ID |
| `POST` | `/api/items` | Bearer Token | Tambah item baru (`multipart/form-data`, field file `image` opsional) |
| `PUT` | `/api/items/:id` | Bearer Token + Owner | Update item milik sendiri (`403` jika bukan pemilik; file lama dihapus jika diganti) |
| `DELETE` | `/api/items/:id` | Bearer Token + Owner | Hapus item milik sendiri (`403` jika bukan pemilik; file gambar ikut dihapus) |

## Ketentuan Upload Gambar (Multer)

- Format yang diizinkan: `JPG`, `JPEG`, `PNG`, `WEBP`
- Ukuran maksimal: `2 MB`
- Field form-data: `image`
- File tersimpan di `uploads/` dan diakses via `GET /uploads/<nama_file>`
- Cleanup otomatis:
  - File lama dihapus ketika gambar diperbarui melalui `PUT /api/items/:id`.
  - File baru yang baru diunggah langsung dihapus jika validasi gagal, item tidak ditemukan (`404`), akses ditolak (`403`), atau query Prisma gagal.
  - File gambar dihapus ketika item dihapus melalui `DELETE /api/items/:id`.

## Pengujian dengan Postman

1. Import file `postman_collection.json` ke Postman.
2. Jalankan folder `01 - Positive Flow` secara berurutan (perhatikan untuk menjalankan skenario `403` di `02 - Negative & Security Flow` sebelum menjalankan `Delete Item By Owner`).
3. Untuk request upload (`Create Item`, `Update Item`, dan `Invalid File Type`), pilih file gambar / file non-gambar langsung pada tab Body -> `form-data` -> field `image`.

## Checklist Push ke GitHub

- Pastikan folder `node_modules/`, file `.env`, dan isi folder `uploads/` (kecuali `.gitkeep`) tidak ikut ter-push (sudah dikonfigurasi di `.gitignore`).
- Pastikan `.env.example`, `prisma/schema.prisma`, `postman_collection.json`, dan `README.md` ada di repository.
