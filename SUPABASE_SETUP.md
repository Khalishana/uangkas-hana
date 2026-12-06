# Supabase Setup (Cash Flow Dashboard)

## 1) Buat project di Supabase
1. Buka https://supabase.com/dashboard
2. Klik New project
3. Pilih organization, isi project name, database password, region
4. Tunggu sampai provisioning selesai

## 2) Buat tabel transaksi
1. Buka SQL Editor di project Supabase
2. Copy isi file berikut lalu Run:
   - `supabase-schema.sql`

File SQL ini akan membuat:
- Table: `public.cash_transactions`
- RLS policies untuk `select` dan `insert`

## 3) Ambil kredensial Supabase
1. Masuk ke Settings > API
2. Copy:
   - Project URL
   - anon public key

## 4) Set environment di Next.js
Buat file `.env.local` di root project lalu isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## 5) Jalankan aplikasi
```bash
npm run dev
```

## 6) Verifikasi koneksi
1. Buka dashboard di browser
2. Tambah transaksi baru dari form
3. Cek di Supabase Table Editor (`cash_transactions`) data harus masuk
4. Refresh halaman: data tetap ada (persisten)

## 7) Troubleshooting cepat
- Jika muncul "Supabase env belum diisi": cek `.env.local`
- Jika insert gagal karena policy: pastikan SQL policy sudah dijalankan
- Jika tabel tidak ada: pastikan `supabase-schema.sql` sukses dieksekusi
