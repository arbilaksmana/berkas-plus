import { getSparepartById } from '../db.js';
import { fmtDate, cabClass, badgeKondisi, escHtml } from '../utils.js';

// ============================================================
// Detail Drawer (slide-in panel)
// ============================================================

let currentDrawerId = null;

export function getDrawerId() {
  return currentDrawerId;
}

/**
 * Open the detail drawer for a sparepart.
 */
export async function openDrawer(id) {
  try {
    const p = await getSparepartById(id);
    if (!p) return;

    currentDrawerId = id;

    document.getElementById('dr-title').textContent = p.nama;
    document.getElementById('dr-sub').textContent = p.pjpp;

    document.getElementById('dr-info').innerHTML = [
      { l: 'No. PJPP', v: `<span class="td-mono" style="font-size:11px;">${escHtml(p.pjpp)}</span>` },
      { l: 'Tanggal Lepas', v: fmtDate(p.tanggal_lepas) },
      { l: 'Cabang', v: `<span class="badge ${cabClass(p.cabang_nama)}">${escHtml(p.cabang_nama)}</span>` },
      { l: 'Kategori', v: `<span class="badge b-kat">${escHtml(p.kategori)}</span>` },
      { l: 'Kondisi', v: badgeKondisi(p.kondisi) },
      { l: 'Lokasi Simpan', v: `<strong>${escHtml(p.lokasi_simpan)}</strong>` },
    ]
      .map((x) => `<div class="ii" style="padding:8px 0;border-bottom:1px solid var(--border);"><dt>${x.l}</dt><dd>${x.v}</dd></div>`)
      .join('');

    document.getElementById('dr-kendaraan').innerHTML = `
      <div style="background:var(--surface2);border-radius:var(--r2);border:1px solid var(--border);padding:12px 14px;display:flex;align-items:center;gap:12px;">
        <span style="font-size:26px;">🚛</span>
        <div>
          <div class="nopol-chip" style="font-size:13px;padding:4px 12px;">${escHtml(p.nopol)}</div>
          <div style="margin-top:6px;display:flex;gap:6px;align-items:center;">
            <span class="badge b-jenis">${escHtml(p.jenis_short)}</span>
            <span style="font-size:12px;font-weight:600;color:var(--text);">${escHtml(p.jenis_long)}</span>
          </div>
        </div>
      </div>`;

    document.getElementById('dr-ket').textContent = p.keterangan || 'Tidak ada keterangan tambahan.';
    document.getElementById('dr-btn-jual').style.display = p.kondisi === 'LAYAK JUAL' ? 'inline-flex' : 'none';

    document.getElementById('dOv').classList.add('open');
    document.getElementById('drawer').classList.add('open');
    document.body.classList.add('drawer-open');
  } catch (err) {
    console.error('[Drawer] Error:', err);
  }
}

/**
 * Close the drawer.
 */
export function closeDrawer() {
  document.getElementById('dOv').classList.remove('open');
  document.getElementById('drawer').classList.remove('open');
  document.body.classList.remove('drawer-open');
  currentDrawerId = null;
}

/**
 * Initialize drawer close on overlay click.
 */
export function initDrawer() {
  document.getElementById('dOv').addEventListener('click', closeDrawer);
}
