# Alzafa Booking System

Sistem booking perumahan subsidi berbasis web dengan role-based access control.

**Stack:** Next.js 16 + Supabase + Vercel

## Fitur MVP

- **Konsumen**: Daftar akun, booking unit, pembayaran (transfer/QRIS), pantau progress berkas & pembangunan
- **Marketing**: Kelola calon konsumen (leads), follow up via WhatsApp, pantau booking
- **Accounting**: Verifikasi pembayaran booking fee
- **SPV**: Verifikasi berkas (KTP, KK, NPWP, dll), update progress pembangunan, tandai akad selesai

## Setup

### 1. Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Buka **SQL Editor**, jalankan `supabase/schema.sql` lalu `supabase/seed.sql`
3. Buat storage buckets di **Storage**:
   - `payment-proofs` (private)
   - `documents` (private)
4. Di **Authentication > Settings**, matikan "Confirm email" untuk development
5. Buat akun staff di **Authentication > Users** dengan metadata:
   ```json
   { "full_name": "Admin Marketing", "role": "marketing" }
   ```
   Role: `marketing`, `accounting`, atau `spv`

### 2. Environment Variables

Copy `.env.local.example` ke `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BANK_NAME=Bank BCA
NEXT_PUBLIC_BANK_ACCOUNT=1234567890
NEXT_PUBLIC_BANK_HOLDER=PT Alzafa Properti
```

### 3. Run Locally

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

### 4. Deploy ke Vercel

1. Push ke GitHub
2. Import project di [vercel.com](https://vercel.com)
3. **Wajib** tambahkan Environment Variables di Vercel → Settings → Environment Variables (centang Production, Preview, Development):

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://bieajvtukrrtrlzlxvsj.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key dari Supabase Dashboard |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key (opsional) |
| `NEXT_PUBLIC_APP_URL` | URL Vercel Anda, mis. `https://booking-system.vercel.app` |

4. **Redeploy** setelah env vars ditambahkan (Deployments → ⋯ → Redeploy)

## Flow Bisnis

```
Marketing (cari konsumen) → Konsumen daftar & booking → Bayar booking fee
→ Accounting verifikasi pembayaran → Marketing bawa berkas fisik ke kantor
→ SPV verifikasi berkas → Pembangunan → Siap akad → Akad selesai → Akun dinonaktifkan
```

## Dummy Data

- **Perumahan**: Alzafa Residence Tahap 3
- **Blok**: A (Type 36), B (Type 45), C (Type 60), D (Type 60 Premium)
- **72 unit** dengan harga Rp 156jt - Rp 290jt

## Akun Demo (buat manual di Supabase)

| Email | Role | Password |
|-------|------|----------|
| marketing@alzafa.com | marketing | (set di Supabase) |
| accounting@alzafa.com | accounting | (set di Supabase) |
| spv@alzafa.com | spv | (set di Supabase) |

Konsumen mendaftar sendiri via halaman Register.
