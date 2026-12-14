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

## Deployment GitHub Pages (mode lokal)

Workflow GitHub Actions menerbitkan versi statis secara otomatis setiap ada
push ke `main`. GitHub Pages tidak menjalankan backend Next.js atau Prisma.
Pada versi Pages, kebiasaan, catatan jurnal, dan template pribadi disimpan
secara lokal di browser; data hanya ada di browser/perangkat tersebut dan
tidak disinkronkan ke perangkat lain atau database Codespaces. Saat dijalankan
di Codespaces dengan `npm run dev`, aplikasi tetap memakai API Next.js dan
SQLite seperti sebelumnya.

Ekspor jurnal sebagai CSV secara berkala sebagai cadangan. Data browser dapat
terhapus jika pengguna membersihkan data situs atau browser. Untuk
mengaktifkan kembali sinkronisasi server di masa depan, diperlukan hosting
backend dan database terpisah.

## Perintah berguna

- `npm run db:generate` — buat Prisma Client dari schema.
- `npm run db:migrate` — terapkan perubahan schema ke database lokal.
- `npm run db:seed` — isi skrip validasi dan kebiasaan awal.
- `npm run typecheck` — jalankan pemeriksaan TypeScript.
- `npm run lint` — jalankan ESLint.

Di Codespaces, catatan jurnal disimpan di SQLite lokal. Di GitHub Pages, data
disimpan di localStorage browser. Jangan memasukkan informasi pribadi atau
sensitif yang tidak diperlukan.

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

Halaman Panduan NPD merangkum teori trauma kompleks, attachment, parentifikasi,
validasi DBT, dan pendekatan trauma-informed dengan tautan sumber bacaan.
Materinya bersifat edukasi, bukan diagnosis atau pengganti terapi, serta
menyediakan naskah obrolan damai yang bisa disalin.