// ============================================================
// DEMO MODE — Mock data layer for previewing UI without Supabase
// Activated when VITE_SUPABASE_URL is not set
// ============================================================

const DEMO_DB = [
  {id:'d1', pjpp:"R3/RJPP/DMS/BON/111/2026", cabang_nama:"SPI RANGKASBITUNG", tanggal_lepas:"2026-04-17", nama:"BAN LUAR R-15", kategori:"Ban", nopol:"B 9308 UXD", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"LAYAK JUAL", lokasi_simpan:"SPI RANGKASBITUNG", keterangan:""},
  {id:'d2', pjpp:"347/PJPPU/DMS/III/2026", cabang_nama:"SPI RANGKASBITUNG", tanggal_lepas:"2026-03-31", nama:"KTB OIL FILTER", kategori:"Filter & Oli", nopol:"B 9308 UXD", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"LAYAK JUAL", lokasi_simpan:"SPI RANGKASBITUNG", keterangan:""},
  {id:'d3', pjpp:"347/PJPPU/DMS/III/2026", cabang_nama:"SPI RANGKASBITUNG", tanggal_lepas:"2026-03-31", nama:"KTB AIR FILTER", kategori:"Filter & Oli", nopol:"B 9308 UXD", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"LAYAK JUAL", lokasi_simpan:"SPI RANGKASBITUNG", keterangan:""},
  {id:'d4', pjpp:"412/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-01-21", nama:"Rak and long Tie road", kategori:"Rem & Kampas", nopol:"B 9216 UXE", jenis_short:"BV", jenis_long:"BLIND VAN", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d5', pjpp:"859/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-04-03", nama:"Gantungan ban stip mobil", kategori:"Ban", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"LAYAK JUAL", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d6', pjpp:"105/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-02-12", nama:"Cros join copel L300", kategori:"Transmisi", nopol:"B 9048 UXE", jenis_short:"L300", jenis_long:"L300", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d7', pjpp:"627/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-03-17", nama:"Tie road canter", kategori:"Ban", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d8', pjpp:"284/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-04-09", nama:"Drag link assy canter", kategori:"Others", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d9', pjpp:"931/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-01-02", nama:"Plat kopling canter", kategori:"Transmisi", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d10', pjpp:"578/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-01-31", nama:"Sock belakang canter", kategori:"Others", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d11', pjpp:"390/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-04-04", nama:"Wifer canter", kategori:"Others", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d12', pjpp:"743/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-03-08", nama:"Mika lampu kiri canter", kategori:"Others", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d13', pjpp:"166/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-04-18", nama:"Baut copel canter", kategori:"Transmisi", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d14', pjpp:"529/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-05-02", nama:"Tie road rak and long BV 9216", kategori:"Ban", nopol:"B 9216 UXE", jenis_short:"BV", jenis_long:"BLIND VAN", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d15', pjpp:"802/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-02-13", nama:"Saringan filter udara canter", kategori:"Filter & Oli", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d16', pjpp:"047/PJPPU/DMS/III/2026", cabang_nama:"IGR CIPUTAT", tanggal_lepas:"2026-04-07", nama:"AKI CANTER", kategori:"Others", nopol:"B 9478 UCS", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"LAYAK JUAL", lokasi_simpan:"IGR CIPUTAT", keterangan:""},
  {id:'d17', pjpp:"146/PJPP/DMS/BAN/IV/2026", cabang_nama:"IGR CIKOKOL", tanggal_lepas:"2026-05-08", nama:"Accu & Ban", kategori:"Ban", nopol:"B 9564 CCH", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"LAYAK JUAL", lokasi_simpan:"IGR CIKOKOL", keterangan:""},
  {id:'d18', pjpp:"493/PJPP/DMS/IV/2026", cabang_nama:"IGR CIKOKOL", tanggal_lepas:"2026-05-09", nama:"Ganti packing dek blok mesin", kategori:"Mesin", nopol:"B 9405 CCE", jenis_short:"CDD", jenis_long:"DOUBLE", kondisi:"RUSAK", lokasi_simpan:"IGR CIKOKOL", keterangan:""},
  {id:'d19', pjpp:"269/PJPP/DMS/II/2026", cabang_nama:"IGR CIKOKOL", tanggal_lepas:"2026-05-11", nama:"Service Lampu rem", kategori:"Elektrikal", nopol:"B 9856 UXG", jenis_short:"CDE", jenis_long:"ENGKEL", kondisi:"RUSAK", lokasi_simpan:"IGR CIKOKOL", keterangan:""},
];

let demoParts = [...DEMO_DB];
let demoOrders = [];

export const isDemoMode = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL === 'https://your-project-id.supabase.co';

// ── Mock implementations matching db.js API ──

export async function getAllSpareparts() {
  return [...demoParts];
}

export async function getSpareparts({ kondisi, kategori, cabang, jenis, search, page = 1, pageSize = 50 } = {}) {
  let filtered = demoParts.filter((p) =>
    (!kondisi || p.kondisi === kondisi) &&
    (!kategori || p.kategori === kategori) &&
    (!cabang || p.cabang_nama === cabang) &&
    (!jenis || p.jenis_long === jenis) &&
    (!search || p.nama.toLowerCase().includes(search.toLowerCase()) ||
      p.pjpp.toLowerCase().includes(search.toLowerCase()) ||
      p.nopol.toLowerCase().includes(search.toLowerCase()))
  );

  const count = filtered.length;
  const from = (page - 1) * pageSize;
  const data = filtered.slice(from, from + pageSize);

  return { data, count };
}

export async function getSparepartById(id) {
  return demoParts.find((p) => p.id === id) || null;
}

export async function createSparepart(input) {
  const newPart = {
    id: 'd' + (demoParts.length + 1) + '_' + Date.now(),
    pjpp: input.pjpp,
    nama: input.nama,
    kategori: input.kategori,
    kondisi: input.kondisi,
    tanggal_lepas: input.tanggal_lepas,
    lokasi_simpan: input.lokasi_simpan,
    keterangan: input.keterangan,
    nopol: input.nopol,
    jenis_short: input.jenis_short,
    jenis_long: input.jenis_long,
    cabang_nama: input.cabang_nama,
    created_at: new Date().toISOString(),
  };
  demoParts.unshift(newPart);
  return newPart;
}

export async function updateSparepart(id, updates) {
  const idx = demoParts.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Not found');
  demoParts[idx] = { ...demoParts[idx], ...updates };
  return demoParts[idx];
}

export async function deleteSparepart(id) {
  demoParts = demoParts.filter((p) => p.id !== id);
}

export async function getDashboardStats() {
  const total = demoParts.length;
  const layak_jual = demoParts.filter((p) => p.kondisi === 'LAYAK JUAL').length;
  const rusak = demoParts.filter((p) => p.kondisi === 'RUSAK').length;
  const cabang_count = new Set(demoParts.map((p) => p.cabang_nama)).size;
  const kendaraan_count = new Set(demoParts.map((p) => p.nopol)).size;
  return { total, layak_jual, rusak, cabang_count, kendaraan_count };
}

export async function getOrders() {
  return [...demoOrders];
}

export async function createOrder(input) {
  const part = demoParts.find((p) => p.id === input.sparepart_id);
  const order = {
    id: 'o' + (demoOrders.length + 1),
    ...input,
    status: 'Approval',
    sparepart: part || null,
    pembeli: input.pembeli,
    harga: input.harga,
    tanggal: input.tanggal,
    created_at: new Date().toISOString(),
  };
  demoOrders.unshift(order);
  return order;
}

export async function updateOrderStatus(id, status) {
  const idx = demoOrders.findIndex((o) => o.id === id);
  if (idx === -1) throw new Error('Not found');
  demoOrders[idx].status = status;
  return demoOrders[idx];
}

export async function getCabangList() {
  return [
    { id: 'c1', nama: 'SPI RANGKASBITUNG' },
    { id: 'c2', nama: 'IGR CIPUTAT' },
    { id: 'c3', nama: 'IGR CIKOKOL' },
  ];
}

export async function getGroupedStats(field) {
  const grouped = {};
  for (const part of demoParts) {
    const key = part[field] || 'Unknown';
    if (!grouped[key]) grouped[key] = { total: 0, layak: 0, rusak: 0 };
    grouped[key].total++;
    if (part.kondisi === 'LAYAK JUAL') grouped[key].layak++;
    else grouped[key].rusak++;
  }
  return Object.entries(grouped)
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.total - a.total);
}

export function onSparepartChange() { return () => {}; }
export function onOrderChange() { return () => {}; }
