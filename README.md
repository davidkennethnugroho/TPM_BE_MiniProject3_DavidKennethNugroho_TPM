# CineVault - Mini Project 3

REST API Express.js dengan Prisma (MySQL), JWT auth, upload gambar Multer, rate limiting, dan email Mailtrap.

## Cara Menjalankan
1. `npm install`
2. Salin `.env.example` ke `.env`, sesuaikan `DATABASE_URL`, `JWT_SECRET`, dan kredensial Mailtrap.
3. `npx prisma generate`
4. `npx prisma migrate dev --name init_cinevault_auth`
5. `npm run seed`
6. `npm run dev`

## Akun Seed
- `david@cinevault.local` / `password123`
- `budi@cinevault.local` / `password123`

## Testing
Import `postman_collection.json` ke Postman.
