import { supabase } from '../supabase.js';
import { toast } from '../ui/toast.js';
import { openModal, closeModal } from '../ui/modal.js';

// ============================================================
// Bulk Import — CSV/Excel parser + batch insert
// ============================================================

/**
 * Parse CSV text into array of objects.
 * Handles quoted fields and common delimiters.
 */
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  // Detect delimiter
  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : firstLine.includes(';') ? ';' : ',';

  // Parse header
  const headers = parseLine(firstLine, delimiter).map((h) => h.trim().toLowerCase());

  // Parse rows
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = parseLine(line, delimiter);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx]?.trim() || '';
    });
    rows.push(row);
  }

  return rows;
}

function parseLine(line, delimiter) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/**
 * Map CSV column names to our DB fields.
 * Flexible matching for common variations.
 */
function mapRow(row) {
  const get = (...keys) => {
    for (const k of keys) {
      const val = row[k] || row[k.toLowerCase()];
      if (val) return val;
    }
    return '';
  };

  return {
    pjpp: get('no pjpp', 'no. pjpp', 'pjpp', 'nomor pjpp'),
    nama: get('nama sparepart', 'nama', 'sparepart', 'nama part'),
    kategori: get('kategori', 'category', 'kat'),
    kondisi: get('kondisi', 'kondisi sparepart', 'condition'),
    tanggal_lepas: get('tanggal lepas', 'tgl lepas', 'tanggal', 'tgl', 'tanggal lepas sparepart'),
    lokasi_simpan: get('lokasi', 'lokasi penyimpanan', 'lokasi simpan'),
    nopol: get('nopol', 'no pol', 'nomor polisi', 'plat'),
    jenis_short: get('kode', 'jenis mobil', 'kode jenis', 'js'),
    jenis_long: get('jenis kendaraan', 'jenis mobil (lengkap)', 'jenis lengkap', 'jl'),
    cabang: get('cabang', 'branch', 'lokasi cabang'),
    keterangan: get('keterangan', 'ket', 'catatan', 'notes'),
  };
}

/**
 * Normalize kondisi value.
 */
function normalizeKondisi(val) {
  const v = (val || '').toUpperCase().trim();
  if (v.includes('LAYAK') || v.includes('JUAL') || v === 'BAIK') return 'LAYAK JUAL';
  return 'RUSAK';
}

/**
 * Normalize date to YYYY-MM-DD.
 */
function normalizeDate(val) {
  if (!val) return null;
  // Try ISO format
  if (/^\d{4}-\d{2}-\d{2}/.test(val)) return val.slice(0, 10);
  // Try DD/MM/YYYY or DD-MM-YYYY
  const match = val.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (match) return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
  // Try Date parse
  const d = new Date(val);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return null;
}

/**
 * Process bulk import.
 * @param {File} file - CSV file
 * @param {Function} onProgress - callback(current, total)
 * @returns {Promise<{success: number, failed: number, errors: string[]}>}
 */
export async function bulkImport(file, onProgress) {
  const text = await file.text();
  const rows = parseCSV(text);

  if (!rows.length) {
    throw new Error('File kosong atau format tidak dikenali');
  }

  const results = { success: 0, failed: 0, errors: [] };

  // Get cabang map
  const { data: cabangList } = await supabase.from('cabang').select('id, nama');
  const cabangMap = Object.fromEntries((cabangList || []).map((c) => [c.nama.toUpperCase(), c.id]));

  // Process in batches of 10
  const BATCH_SIZE = 10;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const sparepartRows = [];

    for (const raw of batch) {
      const mapped = mapRow(raw);

      if (!mapped.pjpp || !mapped.nama) {
        results.failed++;
        results.errors.push(`Baris ${i + batch.indexOf(raw) + 2}: PJPP atau Nama kosong`);
        continue;
      }

      // Resolve cabang
      const cabangKey = (mapped.cabang || '').toUpperCase();
      let cabangId = cabangMap[cabangKey];
      if (!cabangId) {
        // Try partial match
        const found = Object.entries(cabangMap).find(([k]) => k.includes(cabangKey) || cabangKey.includes(k));
        cabangId = found ? found[1] : null;
      }

      // Upsert kendaraan
      let kendaraanId = null;
      if (mapped.nopol) {
        const { data: kenData } = await supabase
          .from('kendaraan')
          .upsert(
            {
              nopol: mapped.nopol,
              jenis_short: mapped.jenis_short || 'CDE',
              jenis_long: mapped.jenis_long || 'ENGKEL',
              cabang_id: cabangId,
            },
            { onConflict: 'nopol' }
          )
          .select('id')
          .single();
        kendaraanId = kenData?.id || null;
      }

      sparepartRows.push({
        pjpp: mapped.pjpp,
        nama: mapped.nama,
        kategori: mapped.kategori || 'Others',
        kondisi: normalizeKondisi(mapped.kondisi),
        tanggal_lepas: normalizeDate(mapped.tanggal_lepas),
        lokasi_simpan: mapped.lokasi_simpan || mapped.cabang || null,
        keterangan: mapped.keterangan || null,
        kendaraan_id: kendaraanId,
        cabang_id: cabangId,
      });
    }

    if (sparepartRows.length > 0) {
      const { data, error } = await supabase
        .from('sparepart')
        .insert(sparepartRows)
        .select();

      if (error) {
        results.failed += sparepartRows.length;
        results.errors.push(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${error.message}`);
      } else {
        results.success += data.length;
      }
    }

    if (onProgress) onProgress(Math.min(i + BATCH_SIZE, rows.length), rows.length);
  }

  return results;
}

/**
 * Render the import modal content and handle file upload.
 */
export function initBulkImport() {
  const fileInput = document.getElementById('import-file');
  const importBtn = document.getElementById('btn-import');
  const previewEl = document.getElementById('import-preview');
  const progressEl = document.getElementById('import-progress');

  if (!fileInput || !importBtn) return;

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) {
      previewEl.innerHTML = '';
      return;
    }

    const ext = file.name.split('.').pop().toLowerCase();
    if (!['csv', 'txt', 'tsv'].includes(ext)) {
      previewEl.innerHTML = `<div style="color:var(--red);font-size:11px;padding:8px;">Format tidak didukung. Gunakan file .csv</div>`;
      return;
    }

    previewEl.innerHTML = `
      <div style="font-size:11px;color:var(--text2);padding:8px;background:var(--surface2);border-radius:var(--r);border:1px solid var(--border);">
        📄 <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)
      </div>`;
  });

  importBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) {
      toast('Pilih file CSV terlebih dahulu', 'error');
      return;
    }

    importBtn.disabled = true;
    importBtn.textContent = '⏳ Mengimpor...';
    progressEl.innerHTML = `<div class="prog"><div class="prog-fill" id="import-prog-fill" style="width:0%;background:var(--blue);"></div></div>
      <div style="font-size:10px;color:var(--text3);margin-top:4px;" id="import-prog-text">Memproses...</div>`;

    try {
      const results = await bulkImport(file, (current, total) => {
        const pct = Math.round((current / total) * 100);
        const fillEl = document.getElementById('import-prog-fill');
        const textEl = document.getElementById('import-prog-text');
        if (fillEl) fillEl.style.width = pct + '%';
        if (textEl) textEl.textContent = `${current} / ${total} baris diproses`;
      });

      progressEl.innerHTML = `
        <div style="padding:10px;background:var(--teal3);border-radius:var(--r);border:1px solid var(--teal);margin-top:8px;">
          <div style="font-size:12px;font-weight:700;color:var(--teal);">✅ Import selesai</div>
          <div style="font-size:11px;color:var(--text2);margin-top:4px;">
            Berhasil: <strong>${results.success}</strong> · Gagal: <strong>${results.failed}</strong>
          </div>
          ${results.errors.length ? `<div style="font-size:10px;color:var(--red);margin-top:6px;max-height:80px;overflow-y:auto;">${results.errors.slice(0, 5).join('<br>')}</div>` : ''}
        </div>`;

      toast(`Import selesai: ${results.success} berhasil, ${results.failed} gagal`, results.failed ? 'warning' : 'success');
    } catch (err) {
      progressEl.innerHTML = `<div style="color:var(--red);font-size:11px;padding:8px;">❌ ${err.message}</div>`;
      toast('Import gagal: ' + err.message, 'error');
    } finally {
      importBtn.disabled = false;
      importBtn.textContent = '📥 Mulai Import';
    }
  });
}
