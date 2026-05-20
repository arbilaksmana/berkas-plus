# BARKAS+ — Pendataan Sparepart Ex-Service

> Sistem manajemen inventori sparepart bekas pakai untuk armada logistik INDOPAKET 2026.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![Stack](https://img.shields.io/badge/stack-Vite%20%2B%20Supabase-green)
![License](https://img.shields.io/badge/license-Internal-gray)

---

## Daftar Isi

- [Tentang](#tentang)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Struktur Projek](#struktur-projek)
- [Quick Start (Demo Mode)](#quick-start-demo-mode)
- [Setup Production (Supabase)](#setup-production-supabase)
- [Database Schema](#database-schema)
- [Role-Based Access](#role-based-access)
- [Halaman & Navigasi](#halaman--navigasi)
- [API / Data Layer](#api--data-layer)
- [Bulk Import CSV](#bulk-import-csv)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Troubleshooting](#troubleshooting)

---

## Tentang

BARKAS+ adalah aplikasi internal untuk mencatat, melacak, dan mengelola sparepart yang dilepas dari kendaraan operasional INDOPAKET. Sistem ini menggantikan proses manual berbasis Excel dengan dashboard real-time yang mendukung multi-user, multi-cabang, dan audit trail.

**Domain:** Manajemen aset / inventori sparepart kendaraan logistik.

**User target:**
- Admin pusat — full control, approve order, manage users
- Operator cabang — input/edit data sparepart di cabang masing-masing
- Viewer — lihat laporan dan export data

---

## Fitur

### Core
- Dashboard ringkasan (stat cards, chart kondisi/cabang/kategori/jenis)
- Pendataan sparepart lengkap dengan filter multi-dimensi
- Inventori per kategori, cabang, dan jenis kendaraan
- Pipeline penjualan (layak jual → approval → terjual)
- Data per cabang (3 cabang: SPI Rangkasbitung, IGR Ciputat, IGR Cikokol)
- Laporan & analitik dengan tren bulanan

### Production Features
- Autentikasi email/password (Supabase Auth)
- Role-based access control (admin / operator / viewer)
- Row Level Security per cabang
- Realtime sync antar user/tab
- Pagination (50 record per halaman)
- Bulk import dari CSV
- Form validation (pattern PJPP, nopol, required fields)
- Loading & error states di semua halaman
- Audit trail otomatis (insert/update/delete)
- Export CSV
- Cetak laporan (print-friendly CSS)
- Responsive (tablet + mobile basic)
- PWA manifest + favicon
- Demo mode (tanpa Supabase, data lokal)

---

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | Vanilla JavaScript (ES Modules) |
| Bundler | Vite 6.4 |
| Database | PostgreSQL (via Supabase) |
| Auth | Supabase Auth |
| Realtime | Supabase Realtime (PostgreSQL Changes) |
| Styling | CSS Custom Properties (design system sendiri) |
| Fonts | Plus Jakarta Sans + Syne (Google Fonts) |
| Deploy | Vercel / Netlify (static) |

**Zero frontend framework.** Tidak ada React, Vue, atau Angular — murni vanilla JS modular.

---

## Struktur Projek

```
Barkas+/
├── index.html                         # App shell + modals + auth gate
├── package.json                       # Dependencies & scripts
├── vite.config.js                     # Vite configuration
├── .env.example                       # Template environment variables
├── .gitignore
├── BARKAS_Plus_Dashboard.html         # Original prototype (backup)
│
├── public/
│   ├── favicon.svg                    # SVG favicon
│   └── manifest.json                  # PWA manifest
│
├── supabase/
│   ├── schema.sql                     # Core DB schema + indexes + views + triggers
│   ├── rbac.sql                       # Role system + RLS policies
│   └── seed.js                        # Migrate 19 records ke Supabase
│
└── src/
    ├── main.js                        # Entry point, routing, forms, actions
    ├── supabase.js                    # Supabase client init
    ├── db.js                          # Data layer switcher (real/demo)
    ├── db.real.js                     # Supabase CRUD + realtime
    ├── demo.js                        # Demo mode (mock data)
    ├── auth.js                        # Login/logout/session
    ├── rbac.js                        # Role checks + UI gating
    ├── utils.js                       # Helpers, constants, escHtml
    ├── style.css                      # Full design system + responsive
    │
    ├── pages/
    │   ├── dashboard.js               # Dashboard stats + charts
    │   ├── pendataan.js               # Data table + pagination + filters
    │   ├── inventori.js               # Stock summary
    │   ├── penjualan.js               # Sales pipeline
    │   ├── cabang.js                  # Per-branch view
    │   └── laporan.js                 # Reports + analytics
    │
    └── ui/
        ├── modal.js                   # Modal open/close
        ├── drawer.js                  # Detail slide-in panel
        ├── toast.js                   # Toast notifications
        ├── loading.js                 # Loading + error states
        ├── import.js                  # Bulk CSV import
        └── validation.js             # Form validation rules
```

---

## Quick Start (Demo Mode)

Demo mode berjalan **tanpa Supabase** — semua data di memory, cocok untuk preview UI.

```bash
# 1. Clone / masuk ke folder
cd D:\Programming\Barkas+

# 2. Install dependencies
npm install

# 3. Jalankan dev server
npm run dev

# 4. Buka browser
# http://localhost:3000
```

Tidak perlu `.env`, tidak perlu database. App langsung tampil dengan 19 data sample.

> **Catatan:** Data di demo mode hilang saat refresh (in-memory only).

---

## Setup Production (Supabase)

### 1. Buat Project Supabase

1. Buka https://supabase.com → **New Project**
2. Pilih region terdekat (Singapore)
3. Catat **Project URL** dan **anon key** dari Settings → API

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

### 3. Jalankan Schema

Buka Supabase Dashboard → **SQL Editor** → New Query:

1. Paste dan jalankan isi `supabase/schema.sql`
2. Paste dan jalankan isi `supabase/rbac.sql`

### 4. Seed Data Awal

```bash
npm run seed
```

Output yang diharapkan:
```
🌱 Starting BARKAS+ seed...
📍 Inserting 3 cabang...
   ✅ 3 cabang inserted/updated
🚛 Inserting 6 kendaraan...
   ✅ 6 kendaraan inserted/updated
📦 Inserting 19 spareparts...
   ✅ 19 spareparts inserted
🎉 Seed complete!
```

### 5. Buat User Pertama

1. Supabase Dashboard → **Authentication** → **Users** → **Add User**
2. Isi email + password
3. Buka **Table Editor** → `user_profiles` → update `role` menjadi `admin`

### 6. Jalankan

```bash
npm run dev
```

Login dengan email/password yang sudah dibuat.

---

## Database Schema

### Tabel Utama

| Tabel | Deskripsi |
|-------|-----------|
| `cabang` | Daftar cabang (SPI Rangkasbitung, IGR Ciputat, IGR Cikokol) |
| `kendaraan` | Data kendaraan (nopol, jenis_short, jenis_long) |
| `sparepart` | Data sparepart utama (PJPP, nama, kategori, kondisi, dll) |
| `order_jual` | Pipeline penjualan (pembeli, harga, status) |
| `user_profiles` | Profil user + role + cabang assignment |
| `audit_log` | Log otomatis setiap insert/update/delete |

### Views

| View | Deskripsi |
|------|-----------|
| `v_sparepart_detail` | Join sparepart + kendaraan + cabang |
| `v_dashboard_stats` | Aggregate stats untuk dashboard |
| `v_user_profile` | Profile + cabang name |

### Relasi

```
cabang ──┬── kendaraan
         └── sparepart ── order_jual
                │
         user_profiles (auth.users)
```

---

## Role-Based Access

| Role | Baca | Tambah | Edit | Hapus | Approve Order | Manage Users |
|------|------|--------|------|-------|---------------|--------------|
| admin | ✅ Semua | ✅ Semua | ✅ Semua | ✅ | ✅ | ✅ |
| operator | ✅ Semua | ✅ Cabang sendiri | ✅ Cabang sendiri | ❌ | ❌ | ❌ |
| viewer | ✅ Semua | ❌ | ❌ | ❌ | ❌ | ❌ |

RLS (Row Level Security) diterapkan di level database — bahkan jika frontend di-bypass, data tetap aman.

---

## Halaman & Navigasi

| Halaman | Path | Deskripsi |
|---------|------|-----------|
| Dashboard | `dashboard` | Ringkasan total, chart, recent data |
| Pendataan | `pendataan` | Tabel lengkap + filter + pagination |
| Inventori | `inventori` | Stok per kategori, cabang, jenis |
| Layak Jual | `penjualan` | Daftar layak jual + pipeline order |
| Data Cabang | `cabang` | Breakdown per cabang |
| Laporan | `laporan` | Analitik + tren + tabel lengkap |

### Modals
- **Input Sparepart** — form tambah data baru
- **Edit Sparepart** — form edit dari drawer
- **Order Jual** — form buat order penjualan
- **Import CSV** — bulk upload data

### Drawer
Panel slide-in dari kanan untuk detail sparepart (info lengkap, kendaraan, aksi).

---

## API / Data Layer

Semua operasi database melalui `src/db.js` yang auto-switch antara Supabase (production) dan mock data (demo).

### Fungsi Tersedia

```javascript
// Read
getAllSpareparts()                    // Semua data (untuk dashboard/laporan)
getSpareparts({ filters, page })     // Dengan filter + pagination
getSparepartById(id)                 // Single record
getDashboardStats()                  // Aggregate stats
getOrders()                          // Semua order + relasi
getCabangList()                      // Daftar cabang

// Write
createSparepart({ ... })             // Tambah baru (auto-upsert kendaraan)
updateSparepart(id, { ... })         // Update fields
deleteSparepart(id)                  // Hapus

// Orders
createOrder({ ... })                 // Buat order jual
updateOrderStatus(id, status)        // Approve/reject

// Realtime
onSparepartChange(callback)          // Subscribe perubahan
onOrderChange(callback)              // Subscribe order changes
```

---

## Bulk Import CSV

### Format yang Didukung

File CSV dengan kolom (urutan bebas, case-insensitive):

```
No PJPP, Nama Sparepart, Kategori, Kondisi, Tanggal Lepas, Nopol, Jenis Mobil, Jenis Mobil (Lengkap), Cabang, Lokasi Penyimpanan, Keterangan
```

### Delimiter
Koma (`,`), semicolon (`;`), atau tab (`\t`) — auto-detect.

### Encoding
UTF-8 (dengan atau tanpa BOM).

### Cara Pakai
1. Klik **Import CSV** di sidebar
2. Pilih file `.csv`
3. Klik **Mulai Import**
4. Lihat progress + hasil (berhasil/gagal per baris)

### Normalisasi Otomatis
- Kondisi: "Layak", "Baik", "Jual" → `LAYAK JUAL`; lainnya → `RUSAK`
- Tanggal: `DD/MM/YYYY`, `DD-MM-YYYY`, `YYYY-MM-DD` semua didukung
- Cabang: partial match (misal "CIPUTAT" → "IGR CIPUTAT")

---

## Deployment

### Vercel (Recommended)

```bash
# Build
npm run build

# Deploy via Vercel CLI
npx vercel --prod
```

Atau connect GitHub repo ke Vercel dashboard — auto-deploy on push.

**Environment Variables di Vercel:**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Netlify

```bash
npm run build
# Upload dist/ folder ke Netlify
```

### Manual (VPS)

```bash
npm run build
# Serve dist/ dengan nginx/caddy
```

Contoh nginx config:
```nginx
server {
    listen 80;
    server_name barkas.indopaket.co.id;
    root /var/www/barkas-plus/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## Environment Variables

| Variable | Required | Deskripsi |
|----------|----------|-----------|
| `VITE_SUPABASE_URL` | Production | URL project Supabase |
| `VITE_SUPABASE_ANON_KEY` | Production | Anon/public key Supabase |
| `VITE_SUPABASE_SERVICE_KEY` | Seed only | Service role key (untuk seed script) |

Tanpa env vars → app otomatis masuk **Demo Mode**.

---

## Development

### Scripts

```bash
npm run dev       # Dev server (http://localhost:3000)
npm run build     # Production build → dist/
npm run preview   # Preview production build
npm run seed      # Seed 19 records ke Supabase
```

### Konvensi Kode

- ES Modules (`import`/`export`)
- Vanilla JS — tidak ada framework
- `escHtml()` wajib untuk semua user-generated content (anti-XSS)
- Event binding via `data-*` attributes, bukan inline `onclick`
- Async/await untuk semua operasi database
- Error handling: try/catch + toast notification + console.error

### Menambah Halaman Baru

1. Buat `src/pages/nama-halaman.js` dengan `export async function renderNamaHalaman()`
2. Tambah HTML section di `index.html` dengan `id="page-nama-halaman"`
3. Register di `PAGE_NAMES` dan `PAGE_RENDERERS` di `main.js`
4. Tambah nav item di sidebar dengan `data-page="nama-halaman"`

### Menambah Cabang Baru

1. Insert ke tabel `cabang` di Supabase
2. App otomatis detect (dropdown filter dinamis dari DB)
3. Opsional: tambah warna di `cabClass()` di `utils.js` dan CSS class di `style.css`

---

## Troubleshooting

### App blank / tidak muncul

- Cek console browser (F12) untuk error
- Pastikan `npm run dev` berjalan tanpa error
- Kalau ada error Supabase, hapus `.env` untuk masuk demo mode

### Login gagal

- Pastikan user sudah dibuat di Supabase Auth
- Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` benar
- Cek apakah email sudah di-confirm (Supabase default: perlu konfirmasi email)
  - Untuk disable: Supabase Dashboard → Auth → Settings → disable "Enable email confirmations"

### Seed gagal

- Pastikan `.env` ada dan terisi
- Pastikan `schema.sql` sudah dijalankan sebelum seed
- Gunakan **Service Role Key** (bukan anon key) untuk seed:
  ```env
  VITE_SUPABASE_SERVICE_KEY=eyJ...service-role-key
  ```

### Data tidak muncul setelah seed

- Cek apakah RLS policies sudah diterapkan (`rbac.sql`)
- Pastikan user punya role di `user_profiles` table
- Cek Supabase logs: Dashboard → Logs → Postgres

### Build error

```bash
# Clear cache dan rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Port 3000 sudah dipakai

```bash
npm run dev -- --port 3001
```

---

## Roadmap (Future)

- [ ] Upload foto kondisi sparepart
- [ ] Notifikasi approval (email/push)
- [ ] Dashboard analytics lanjutan (chart.js)
- [ ] Multi-tenant (banyak perusahaan)
- [ ] Mobile app (PWA full / React Native)
- [ ] Barcode/QR code per sparepart
- [ ] Integrasi dengan sistem ERP

---

## Credits

- **INDOPAKET** — Domain & data requirements
- **Supabase** — Backend-as-a-Service
- **Vite** — Build tooling
- **Plus Jakarta Sans** & **Syne** — Typography

---

*BARKAS+ v2.0 — Built for INDOPAKET 2026*
