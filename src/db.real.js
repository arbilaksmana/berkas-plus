import { supabase } from './supabase.js';

// ============================================================
// SPAREPART CRUD
// ============================================================

/**
 * Fetch all spareparts with joined kendaraan + cabang data.
 * Uses the v_sparepart_detail view.
 */
export async function getAllSpareparts() {
  const { data, error } = await supabase
    .from('v_sparepart_detail')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Fetch spareparts with filters and pagination.
 * Returns { data, count } where count is total matching records.
 */
export async function getSpareparts({ kondisi, kategori, cabang, jenis, search, page = 1, pageSize = 50 } = {}) {
  let query = supabase
    .from('v_sparepart_detail')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (kondisi) query = query.eq('kondisi', kondisi);
  if (kategori) query = query.eq('kategori', kategori);
  if (cabang) query = query.eq('cabang_nama', cabang);
  if (jenis) query = query.eq('jenis_long', jenis);
  if (search) {
    query = query.or(
      `nama.ilike.%${search}%,pjpp.ilike.%${search}%,nopol.ilike.%${search}%`
    );
  }

  // Pagination
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data, count };
}

/**
 * Get a single sparepart by ID.
 */
export async function getSparepartById(id) {
  const { data, error } = await supabase
    .from('v_sparepart_detail')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Insert a new sparepart.
 * Handles kendaraan upsert (by nopol) and cabang lookup.
 */
export async function createSparepart({
  pjpp,
  nama,
  kategori,
  kondisi,
  tanggal_lepas,
  lokasi_simpan,
  keterangan,
  nopol,
  jenis_short,
  jenis_long,
  cabang_nama,
}) {
  // 1. Resolve cabang
  const { data: cabangData, error: cabErr } = await supabase
    .from('cabang')
    .select('id')
    .eq('nama', cabang_nama)
    .single();

  if (cabErr) throw new Error(`Cabang "${cabang_nama}" tidak ditemukan`);

  // 2. Upsert kendaraan (by nopol)
  const { data: kendaraanData, error: kenErr } = await supabase
    .from('kendaraan')
    .upsert(
      { nopol, jenis_short, jenis_long, cabang_id: cabangData.id },
      { onConflict: 'nopol' }
    )
    .select('id')
    .single();

  if (kenErr) throw kenErr;

  // 3. Insert sparepart
  const { data, error } = await supabase
    .from('sparepart')
    .insert({
      pjpp,
      nama,
      kategori,
      kondisi,
      tanggal_lepas: tanggal_lepas || null,
      lokasi_simpan: lokasi_simpan || cabang_nama,
      keterangan: keterangan || null,
      kendaraan_id: kendaraanData.id,
      cabang_id: cabangData.id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update a sparepart.
 */
export async function updateSparepart(id, updates) {
  const { data, error } = await supabase
    .from('sparepart')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Delete a sparepart.
 */
export async function deleteSparepart(id) {
  const { error } = await supabase
    .from('sparepart')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// ============================================================
// ORDER JUAL CRUD
// ============================================================

export async function getOrders() {
  const { data, error } = await supabase
    .from('order_jual')
    .select(`
      *,
      sparepart:sparepart_id (
        id, nama, pjpp, kategori, kondisi,
        kendaraan:kendaraan_id ( nopol, jenis_short, jenis_long ),
        cabang:cabang_id ( nama )
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createOrder({ sparepart_id, pembeli, tipe_pembeli, harga, tanggal }) {
  const { data, error } = await supabase
    .from('order_jual')
    .insert({
      sparepart_id,
      pembeli,
      tipe_pembeli: tipe_pembeli || 'Pelanggan Umum',
      harga,
      tanggal: tanggal || new Date().toISOString().slice(0, 10),
      status: 'Approval',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateOrderStatus(id, status) {
  const { data, error } = await supabase
    .from('order_jual')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// DASHBOARD STATS
// ============================================================

export async function getDashboardStats() {
  const { data, error } = await supabase
    .from('v_dashboard_stats')
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get stats grouped by a field (kategori, cabang, jenis).
 */
export async function getGroupedStats(field) {
  const allParts = await getAllSpareparts();

  const grouped = {};
  for (const part of allParts) {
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

// ============================================================
// CABANG
// ============================================================

export async function getCabangList() {
  const { data, error } = await supabase
    .from('cabang')
    .select('*')
    .order('nama');

  if (error) throw error;
  return data;
}

// ============================================================
// REALTIME SUBSCRIPTION
// ============================================================

/**
 * Subscribe to sparepart changes (insert, update, delete).
 * Returns unsubscribe function.
 */
export function onSparepartChange(callback) {
  const channel = supabase
    .channel('sparepart-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sparepart' },
      (payload) => callback(payload)
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}

/**
 * Subscribe to order changes.
 */
export function onOrderChange(callback) {
  const channel = supabase
    .channel('order-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'order_jual' },
      (payload) => callback(payload)
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}
