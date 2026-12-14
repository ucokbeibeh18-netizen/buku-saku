# Ruang Aman Suami

Fondasi aplikasi pendampingan yang membantu suami merespons dengan empati,
menjaga batasan yang sehat, dan merefleksikan pola pemicu. Aplikasi ini bukan
pengganti bantuan profesional atau layanan darurat.

## Menjalankan di GitHub Codespaces

1. Pasang dependensi: `npm install`
2. Salin `.env.example` menjadi `.env`.
3. Buat database dan migrasi awal: `npx prisma migrate dev --name init`
4. Isi data awal: `npx prisma db seed`
5. Jalankan aplikasi: `npm run dev`

Buka port 3000 saat diminta oleh Codespaces. SQLite disimpan di
`prisma/dev.db` dan tidak ikut dikomit.

## Menguji PWA

Service worker sengaja dinonaktifkan saat development. Untuk menguji
pemasangan dan mode offline, jalankan build produksi:

```bash
npm run build && npm start
```

Buka aplikasi melalui URL HTTPS forwarded Codespaces, pasang dari prompt
browser (Android/Chromium) atau Safari **Share → Add to Home Screen** (iOS).
Kunjungi `/dashboard` dan `/panduan-npd` saat online setidaknya sekali agar
halaman tersebut masuk cache offline. API dan jurnal pribadi tidak disimpan
oleh strategi cache halaman.

## Deployment hybrid: GitHub Pages + Render

GitHub Pages hanya menjalankan frontend statis. API Next.js dan database
SQLite tetap berjalan sebagai backend terpisah di Render; tanpa backend,
jurnal, kebiasaan, dan CRUD template tidak dapat menyimpan data.

1. Buat layanan dari Blueprint Render dengan memilih `render.yaml` di repo.
   Blueprint memakai Web Service `starter` dan persistent disk 1 GB untuk
   menjaga SQLite tetap tersimpan. Sesuaikan paket/kapasitas disk dengan
   kebutuhan dan biaya akun Render.
2. Saat diminta, buat `API_ACCESS_TOKEN` yang panjang dan acak. Simpan sebagai
   environment secret di Render saja—jangan masukkan ke GitHub, source code,
   atau URL. Kode yang sama dimasukkan pengguna pada layar akses aplikasi.
3. Pastikan URL backend Render adalah
   `https://ruang-aman-suami-api.onrender.com`, sesuai konfigurasi workflow dan
   `FRONTEND_ORIGIN` yang hanya mengizinkan origin GitHub Pages.
4. Di pengaturan repository GitHub, buka **Settings → Pages** dan pilih
   **GitHub Actions** sebagai sumber deploy.
5. Jalankan workflow **Deploy static frontend to GitHub Pages** dari tab
   **Actions**, atau push perubahan ke `main`. Setelah berhasil, buka
   `https://ucokbeibeh18-netizen.github.io/buku-saku/`.

Situs Pages mengirim permintaan API langsung ke Render melalui HTTPS. Setiap
endpoint API memerlukan bearer token; kode akses disimpan di localStorage
browser dan tidak dibundel ke frontend. Ini satu kode bersama, bukan akun
pengguna individual. Hapus/rotasi token Render untuk mencabut akses dari semua
perangkat. Data jurnal tetap berada di disk Render; ekspor/backup database
secara teratur. GitHub Pages tidak menjalankan Prisma, API, atau database.

## Perintah berguna

- `npm run db:generate` — buat Prisma Client dari schema.
- `npm run db:migrate` — terapkan perubahan schema ke database lokal.
- `npm run db:seed` — isi skrip validasi dan kebiasaan awal.
- `npm run typecheck` — jalankan pemeriksaan TypeScript.
- `npm run lint` — jalankan ESLint.

Catatan jurnal disimpan di SQLite lokal. Jangan memasukkan informasi pribadi
atau sensitif yang tidak diperlukan.

## Dashboard dan API kebiasaan

Dashboard menyediakan protokol respons singkat, timer napas bersama dengan
chime Web Audio yang dapat dimatikan, skrip batasan yang bisa disalin, dan
tracker kebiasaan harian.

- `GET /api/habits` — membaca daftar kebiasaan.
- `PATCH /api/habits/:id` — mengubah status dengan body JSON
  `{"isCompleted": true}` atau `{"isCompleted": false}`.

Tombol **Reset Hari Ini** mengirim pembaruan `PATCH` untuk kebiasaan yang sudah
ditandai selesai.

## Kamus template

Kamus Chat memiliki pencarian, filter kategori, latihan lima skenario, serta
form untuk membuat, mengedit, dan menghapus template pribadi. Template bawaan
tidak dapat diubah atau dihapus lewat API.

- `GET /api/templates` — membaca semua template.
- `POST /api/templates` — membuat template pribadi dengan kategori, situasi,
  respons yang dihindari, respons pengganti, dan penjelasan.
- `PATCH /api/templates/:id` — memperbarui template pribadi.
- `DELETE /api/templates/:id` — menghapus template pribadi.

## Jurnal dan panduan

Jurnal menampilkan statistik bulan berjalan, form refleksi, riwayat yang dapat
dihapus, ekspor CSV, dan ringkasan ramah cetak. Data jurnal dapat diakses lewat:

- `GET /api/logs` — membaca catatan jurnal.
- `POST /api/logs` — menyimpan refleksi tervalidasi.
- `DELETE /api/logs/:id` — menghapus satu catatan.

Halaman Panduan NPD menjelaskan istilah dan pola secara umum, bukan sebagai
diagnosis, serta menyediakan naskah obrolan damai yang bisa disalin.