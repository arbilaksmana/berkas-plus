import { getAllSpareparts } from '../db.js';
import { cabClass, badgeKondisi, groupBy, escHtml } from '../utils.js';
import { showLoading, showError } from '../ui/loading.js';

// ============================================================
// Inventori Page
// ============================================================

export async function renderInventori() {
  showLoading('inv-stats');
  try {
    const parts = await getAllSpareparts();
    const total = parts.length;
    const layak = parts.filter((d) => d.kondisi === 'LAYAK JUAL').length;
    const rusak = parts.filter((d) => d.kondisi === 'RUSAK').length;
    const nopols = new Set(parts.map((d) => d.nopol?.trim())).size;

    // Stats
    document.getElementById('inv-stats').innerHTML = `
      <div class="stat-card sc-blue"><div class="sc-bar"></div><div class="sc-ico ico-b">📦</div><div class="sc-label">Total Unit</div><div class="sc-val">${total}</div></div>
      <div class="stat-card sc-teal"><div class="sc-bar"></div><div class="sc-ico ico-t">✅</div><div class="sc-label">Layak Jual</div><div class="sc-val">${layak}</div></div>
      <div class="stat-card sc-red"><div class="sc-bar"></div><div class="sc-ico ico-r">⚠️</div><div class="sc-label">Rusak/Scrap</div><div class="sc-val">${rusak}</div></div>
      <div class="stat-card sc-amber"><div class="sc-bar"></div><div class="sc-ico ico-a">🚛</div><div class="sc-label">Unik Nopol</div><div class="sc-val">${nopols}</div></div>`;

    // Per kategori table
    const katGrp = groupBy(parts, 'kategori');
    document.getElementById('inv-kat-tb').innerHTML = Object.entries(katGrp)
      .sort((a, b) => b[1].length - a[1].length)
      .map(([k, v]) => {
        const l = v.filter((x) => x.kondisi === 'LAYAK JUAL').length;
        const r = v.filter((x) => x.kondisi === 'RUSAK').length;
        const pct = Math.round((l / v.length) * 100);
        return `<tr>
          <td class="td-bold">${escHtml(k)}</td>
          <td><strong>${v.length}</strong></td>
          <td><span class="badge b-layak">${l}</span></td>
          <td><span class="badge b-rusak">${r}</span></td>
          <td><div style="display:flex;align-items:center;gap:6px;">
            <div class="prog" style="width:60px;"><div class="prog-fill" style="width:${pct}%;background:${pct >= 50 ? 'var(--teal)' : 'var(--red2)'};"></div></div>
            <span style="font-size:11px;font-weight:600;">${pct}%</span>
          </div></td>
        </tr>`;
      })
      .join('');

    // Per cabang table
    const cabGrp = groupBy(parts, 'cabang_nama');
    document.getElementById('inv-cab-tb').innerHTML = Object.entries(cabGrp)
      .map(([k, v]) => {
        const l = v.filter((x) => x.kondisi === 'LAYAK JUAL').length;
        const r = v.filter((x) => x.kondisi === 'RUSAK').length;
        return `<tr>
          <td><span class="badge ${cabClass(k)}">${escHtml(k)}</span></td>
          <td><strong>${v.length}</strong></td>
          <td><span class="badge b-layak">${l}</span></td>
          <td><span class="badge b-rusak">${r}</span></td>
        </tr>`;
      })
      .join('');

    // Per jenis kendaraan grid
    const jenisGrp = groupBy(parts, 'jenis_long');
    document.getElementById('inv-jenis-grid').innerHTML =
      `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">` +
      Object.entries(jenisGrp)
        .sort((a, b) => b[1].length - a[1].length)
        .map(([k, v]) => {
          const l = v.filter((x) => x.kondisi === 'LAYAK JUAL').length;
          const shortCodes = [...new Set(v.map((x) => x.jenis_short))].join('/');
          return `<div style="padding:12px;background:var(--surface2);border:1px solid var(--border);border-radius:var(--r2);text-align:center;">
            <div style="font-size:22px;margin-bottom:5px;">🚛</div>
            <div style="font-size:13px;font-weight:700;color:var(--navy);">${escHtml(k)}</div>
            <div style="font-size:10.5px;color:var(--text3);margin-top:2px;">(${escHtml(shortCodes)})</div>
            <div style="font-size:18px;font-weight:800;color:var(--navy);margin:6px 0;">${v.length}</div>
            <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
              <span class="badge b-layak">${l} layak</span>
              <span class="badge b-rusak">${v.length - l} rusak</span>
            </div>
          </div>`;
        })
        .join('') +
      `</div>`;
  } catch (err) {
    console.error('[Inventori] Error:', err);
    showError('inv-stats', err.message || 'Gagal memuat inventori');
  }
}
