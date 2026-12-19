CineVault - Mini Project 3 Back End

Lanjutan REST API CineVault dari Week 2 dengan tambahan Autentikasi JWT, Ownership, Upload Gambar (Multer), Rate Limiting, dan Welcome Email (Nodemailer & Mailtrap).

Cara Menjalankan

Install dependencies:

npm install


Sesuaikan file .env (bisa copy dari .env.example):

Atur DATABASE_URL sesuai port MySQL lokal (3306 atau 3307).

Isi MAILTRAP_USER dan MAILTRAP_PASS dari akun Mailtrap Sandbox.

Migrasi & seed database:

npx prisma generate
npx prisma migrate dev --name init_cinevault_auth
npm run seed


Jalankan server:

npm run dev


Server berjalan di http://localhost:3000.

Akun Seed Default

david@cinevault.local / password123

budi@cinevault.local / password123

Daftar Endpoint

GET /api/health - Cek status server

POST /api/auth/register - Register user baru (bcrypt + welcome email)

POST /api/auth/login - Login & dapatkan JWT token

GET /api/items/categories - Lihat daftar kategori

GET /api/items - Lihat semua item

GET /api/items/:id - Lihat detail item

POST /api/items - Tambah item + upload gambar opsional image (butuh Bearer token)

PUT /api/items/:id - Update item milik sendiri (butuh Bearer token)

DELETE /api/items/:id - Hapus item milik sendiri (butuh Bearer token)

Testing

Import postman_collection.json ke Postman untuk menguji seluruh alur positif dan negatif (auth, upload gambar, ownership 403, error 401/400/404, dan rate limit 429).
