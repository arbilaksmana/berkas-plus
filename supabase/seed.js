// ============================================================
// BARKAS+ Seed Script
// Migrates the original 19 hardcoded records into Supabase.
//
// Usage:
//   1. Copy .env.example to .env and fill in your Supabase credentials
//   2. Run: npm run seed
//      (uses Node 20+ --env-file flag, no dotenv needed)
//
// Requires: @supabase/supabase-js (installed via package.json)
// ============================================================

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing VITE_SUPABASE_URL or VITE_SUPABASE_SERVICE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ── Original 19 records ──
const SEED_DATA = [
  { pjpp:"R3/RJPP/DMS/BON/111/2026", cabang:"SPI RANGKASBITUNG", tgl:"2026-04-17", nama:"BAN LUAR R-15", kat:"Ban", nopol:"B 9308 UXD", js:"CDE", jl:"ENGKEL", kondisi:"LAYAK JUAL", lokasi:"SPI RANGKASBITUNG" },
  { pjpp:"347/PJPPU/DMS/III/2026", cabang:"SPI RANGKASBITUNG", tgl:"2026-03-31", nama:"KTB OIL FILTER", kat:"Filter & Oli", nopol:"B 9308 UXD", js:"CDE", jl:"ENGKEL", kondisi:"LAYAK JUAL", lokasi:"SPI RANGKASBITUNG" },
  { pjpp:"347/PJPPU/DMS/III/2026", cabang:"SPI RANGKASBITUNG", tgl:"2026-03-31", nama:"KTB AIR FILTER", kat:"Filter & Oli", nopol:"B 9308 UXD", js:"CDE", jl:"ENGKEL", kondisi:"LAYAK JUAL", lokasi:"SPI RANGKASBITUNG" },
  { pjpp:"412/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-01-21", nama:"Rak and long Tie road", kat:"Rem & Kampas", nopol:"B 9216 UXE", js:"BV", jl:"BLIND VAN", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"859/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-04-03", nama:"Gantungan ban stip mobil", kat:"Ban", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"LAYAK JUAL", lokasi:"IGR CIPUTAT" },
  { pjpp:"105/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-02-12", nama:"Cros join copel L300", kat:"Transmisi", nopol:"B 9048 UXE", js:"L300", jl:"L300", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"627/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-03-17", nama:"Tie road canter", kat:"Ban", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"284/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-04-09", nama:"Drag link assy canter", kat:"Others", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"931/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-01-02", nama:"Plat kopling canter", kat:"Transmisi", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"578/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-01-31", nama:"Sock belakang canter", kat:"Others", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"390/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-04-04", nama:"Wifer canter", kat:"Others", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"743/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-03-08", nama:"Mika lampu kiri canter", kat:"Others", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"166/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-04-18", nama:"Baut copel canter", kat:"Transmisi", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"529/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-05-02", nama:"Tie road rak and long BV 9216", kat:"Ban", nopol:"B 9216 UXE", js:"BV", jl:"BLIND VAN", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"802/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-02-13", nama:"Saringan filter udara canter", kat:"Filter & Oli", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIPUTAT" },
  { pjpp:"047/PJPPU/DMS/III/2026", cabang:"IGR CIPUTAT", tgl:"2026-04-07", nama:"AKI CANTER", kat:"Others", nopol:"B 9478 UCS", js:"CDE", jl:"ENGKEL", kondisi:"LAYAK JUAL", lokasi:"IGR CIPUTAT" },
  { pjpp:"146/PJPP/DMS/BAN/IV/2026", cabang:"IGR CIKOKOL", tgl:"2026-05-08", nama:"Accu & Ban", kat:"Ban", nopol:"B 9564 CCH", js:"CDE", jl:"ENGKEL", kondisi:"LAYAK JUAL", lokasi:"IGR CIKOKOL" },
  { pjpp:"493/PJPP/DMS/IV/2026", cabang:"IGR CIKOKOL", tgl:"2026-05-09", nama:"Ganti packing dek blok mesin", kat:"Mesin", nopol:"B 9405 CCE", js:"CDD", jl:"DOUBLE", kondisi:"RUSAK", lokasi:"IGR CIKOKOL" },
  { pjpp:"269/PJPP/DMS/II/2026", cabang:"IGR CIKOKOL", tgl:"2026-05-11", nama:"Service Lampu rem", kat:"Elektrikal", nopol:"B 9856 UXG", js:"CDE", jl:"ENGKEL", kondisi:"RUSAK", lokasi:"IGR CIKOKOL" },
];

async function seed() {
  console.log('🌱 Starting BARKAS+ seed...\n');

  // 1. Insert cabang
  const cabangNames = [...new Set(SEED_DATA.map(d => d.cabang))];
  console.log(`📍 Inserting ${cabangNames.length} cabang...`);

  const { data: cabangData, error: cabErr } = await supabase
    .from('cabang')
    .upsert(cabangNames.map(nama => ({ nama })), { onConflict: 'nama' })
    .select();

  if (cabErr) { console.error('❌ Cabang error:', cabErr); process.exit(1); }
  console.log(`   ✅ ${cabangData.length} cabang inserted/updated`);

  const cabangMap = Object.fromEntries(cabangData.map(c => [c.nama, c.id]));

  // 2. Insert kendaraan (unique by nopol)
  const kendaraanUnique = {};
  SEED_DATA.forEach(d => {
    if (!kendaraanUnique[d.nopol]) {
      kendaraanUnique[d.nopol] = { nopol: d.nopol, jenis_short: d.js, jenis_long: d.jl, cabang_id: cabangMap[d.cabang] };
    }
  });
  const kendaraanList = Object.values(kendaraanUnique);
  console.log(`🚛 Inserting ${kendaraanList.length} kendaraan...`);

  const { data: kenData, error: kenErr } = await supabase
    .from('kendaraan')
    .upsert(kendaraanList, { onConflict: 'nopol' })
    .select();

  if (kenErr) { console.error('❌ Kendaraan error:', kenErr); process.exit(1); }
  console.log(`   ✅ ${kenData.length} kendaraan inserted/updated`);

  const kenMap = Object.fromEntries(kenData.map(k => [k.nopol, k.id]));

  // 3. Insert spareparts
  console.log(`📦 Inserting ${SEED_DATA.length} spareparts...`);

  const sparepartRows = SEED_DATA.map(d => ({
    pjpp: d.pjpp,
    nama: d.nama,
    kategori: d.kat,
    kondisi: d.kondisi,
    tanggal_lepas: d.tgl,
    lokasi_simpan: d.lokasi,
    kendaraan_id: kenMap[d.nopol],
    cabang_id: cabangMap[d.cabang],
  }));

  const { data: spData, error: spErr } = await supabase
    .from('sparepart')
    .insert(sparepartRows)
    .select();

  if (spErr) { console.error('❌ Sparepart error:', spErr); process.exit(1); }
  console.log(`   ✅ ${spData.length} spareparts inserted`);

  // Summary
  console.log('\n════════════════════════════════════════');
  console.log('🎉 Seed complete!');
  console.log(`   Cabang:     ${cabangData.length}`);
  console.log(`   Kendaraan:  ${kenData.length}`);
  console.log(`   Sparepart:  ${spData.length}`);
  console.log('════════════════════════════════════════\n');
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
