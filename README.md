# UangKas Hana

Cash flow management dashboard berbasis Next.js + Supabase.

## Menjalankan Project

```bash
npm install
npm run dev
```

## Storage Data

Data transaksi tidak menggunakan localStorage.
Data disimpan di Supabase table `cash_transactions` dan dibaca ulang saat refresh.

## Setup Supabase

Ikuti panduan lengkap di [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

Ringkasnya:
1. Buat project Supabase.
2. Jalankan SQL di [supabase-schema.sql](supabase-schema.sql).
3. Isi `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

4. Jalankan ulang `npm run dev`.
