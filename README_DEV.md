# Panduan Pengembangan Cepat: Adiswara Tenant App (`adisua-tenant`)

Dokumen ini adalah panduan ringkas untuk pengembangan dan pemeliharaan aplikasi **Adiswara Tenant Registration** (untuk Pameran & Bazaar UMKM Drama Musikal Adiswara Gadjah Mada 2026).

---

## 🚀 1. Tech Stack & Environment
- **Framework / Bundler**: React (Vite) + Tailwind CSS
- **Icons**: `lucide-react`
- **Database & Backend**: Supabase (`tenants` table)
- **Repository**: GitHub `xnakenthit/adisua-tenant` (Branch: `main`)
- **Deployment**: Vercel (`adisua-tenant.vercel.app`)

---

## 🗄️ 2. Skema Database Supabase (`tenants`)
```sql
create table if not exists tenants (
  id uuid default gen_random_uuid() primary key,
  nama text not null,
  telp text not null,
  brand text not null,
  produk text not null,
  status text default 'Belum Bayar',
  bukti_bayar text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

---

## 🔑 3. Akses & Konfigurasi Admin
- **Password Admin**: `adisua2026` (atau `adminadisua`)
- **Fitur Admin**:
  - Toggle **Tutup / Buka Pendaftaran** (`isClosed` disimpan di `localStorage` & divalidasi saat submit).
  - Manajemen status tenant (*Sudah Bayar*, *Batal*, *Hapus*).
  - Preview bukti transfer via Modal interaktif (mendukung base64 image data URL).
  - Tombol WhatsApp otomatis ke nomor pendaftar.
  - Ekspor data ke CSV / Excel.

---

## 💻 4. Panduan Development (Antigravity IDE / Lokal)
1. **Clone Repo**:
   ```bash
   git clone https://github.com/xnakenthit/adisua-tenant.git
   cd adisua-tenant
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Konfigurasi Supabase**:
   Pastikan file `src/supabaseClient.js` terhubung ke project Supabase yang benar (URL & Anon Key).
4. **Jalankan Development Server**:
   ```bash
   npm run dev
   ```
5. **Build & Deploy**:
   ```bash
   npm run build
   git add .
   git commit -m "Update / fix fitur"
   git push origin main
   ```
   *(Vercel akan otomatis melakukan redeploy dari branch `main`)*
