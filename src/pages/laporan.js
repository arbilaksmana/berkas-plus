import { getAllSpareparts } from '../db.js';
import { fmtDate, cabClass, badgeKondisi, groupBy, escHtml } from '../utils.js';
import { openDrawer } from '../ui/drawer.js';
import { showLoading, showError } from '../ui/loading.js';

// ============================================================
// Laporan Page
// ============================================================

export async function renderLaporan() {
  showLoading('lap-stats');
  try {
    const parts = await getAllSpareparts();
    const total = parts.length;
    const layak = parts.filter((d) => d.kondisi === 'LAYAK JUAL').length;
    const rusak = parts.filter((d) => d.kondisi === 'RUSAK').length;
    const pjppCount = new Set(parts.map((d) => d.pjpp)).size;

    // Stats
    document.getElementById('lap-stats').innerHTML = `
      <div class="stat-card sc-blue"><div class="sc-bar"></div><div class="sc-ico ico-b">📦</div><div class="sc-label">Total Sparepart</div><div class="sc-val">${total}</div></div>
      <div class="stat-card sc-teal"><div class="sc-bar"></div><div class="sc-ico ico-t">✅</div><div class="sc-label">Layak Jual</div><div class="sc-val">${layak}</div><div class="sc-meta up">${total > 0 ? Math.round((layak / total) * 100) : 0}%</div></div>
      <div class="stat-card sc-red"><div class="sc-bar"></div><div class="sc-ico ico-r">⚠️</div><div class="sc-label">Rusak</div><div class="sc-val">${rusak}</div><div class="sc-meta dn">${total > 0 ? Math.round((rusak / total) * 100) : 0}%</div></div>
      <div class="stat-card sc-amber"><div class="sc-bar"></div><div class="sc-ico ico-a">📄</div><div class="sc-label">Unik PJPP</div><div class="sc-val">${pjppCount}</div></div>`;

    // Rekap per kategori
    const katGrp = groupBy(parts, 'kategori');
    document.getElementById('lap-rekap-tb').innerHTML = Object.entries(katGrp)
      .sort((a, b) => b[1].length - a[1].length)
      .map(([k, v]) => {
        const l = v.filter((x) => x.kondisi === 'LAYAK JUAL').length;
        const r = v.filter((x) => x.kondisi === 'RUSAK').length;
        const pct = Math.round((l / v.length) * 100);
        const cabs = [...new Set(v.map((x) => x.cabang_nama))].join(', ');
        return `<tr>
          <td class="td-bold">${escHtml(k)}</td>
          <td><strong>${v.length}</strong></td>
          <td><span class="badge b-layak">${l}</span></td>
          <td><span class="badge b-rusak">${r}</span></td>
          <td><div style="display:flex;align-items:center;gap:6px;">
            <div class="prog" style="width:55px;"><div class="prog-fill" style="width:${pct}%;background:${pct >= 50 ? 'var(--teal)' : 'var(--red2)'};"></div></div>
            <span style="font-size:11px;font-weight:600;">${pct}%</span>
          </div></td>
          <td style="font-size:10.5px;color:var(--text3);">${escHtml(cabs)}</td>
        </tr>`;
      })
      .join('');

    // Bar chart — tren per bulan
    const bulanGrp = {};
    parts.forEach((d) => {
      const b = d.tanggal_lepas ? d.tanggal_lepas.slice(0, 7) : 'Unknown';
      bulanGrp[b] = (bulanGrp[b] || 0) + 1;
    });
    const bulanData = Object.entries(bulanGrp)
      .filter(([k]) => k !== 'Unknown')
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, v]) => ({ k, v }));
    const maxB = Math.max(...bulanData.map((d) => d.v), 1);
    const bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    document.getElementById('lap-chart').innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:6px;height:130px;padding:8px 0;">
          ${bulanData.map((d) => {
            const m = parseInt(d.k.split('-')[1]) - 1;
            const pct = Math.round((d.v / maxB) * 100);
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;">
              <span style="font-size:11px;font-weight:700;color:var(--navy);">${d.v}</span>
              <div style="width:100%;max-width:42px;border-radius:6px 6px 0 0;background:linear-gradient(180deg,var(--blue2),var(--blue));height:${pct}%;min-height:6px;transition:height .4s ease;"></div>
              <span style="font-size:10px;font-weight:600;color:var(--text3);white-space:nowrap;">${bln[m] || d.k}</span>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--surface2);border-radius:var(--r2);border:1px solid var(--border);">
          <div>
            <div style="font-size:10px;color:var(--text3);font-weight:500;">Total Masuk</div>
            <div style="font-size:18px;font-weight:800;color:var(--navy);font-family:var(--head);">${parts.length} unit</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:10px;color:var(--text3);font-weight:500;">Periode</div>
            <div style="font-size:12px;font-weight:600;color:var(--text2);">${bln[parseInt(bulanData[0]?.k.split('-')[1]) - 1] || '—'} – ${bln[parseInt(bulanData[bulanData.length - 1]?.k.split('-')[1]) - 1] || '—'} 2026</div>
          </div>
        </div>
      </div>`;

    // Full table
    const fullTb = document.getElementById('lap-full-tb');
    fullTb.innerHTML = parts.map((p, i) => `
      <tr class="clickable" data-id="${p.id}">
        <td style="color:var(--text4);font-size:10px;">${i + 1}</td>
        <td class="td-mono" style="font-size:10px;">${escHtml(p.pjpp)}</td>
        <td><span class="badge ${cabClass(p.cabang_nama)}" style="font-size:9px;">${escHtml(p.cabang_nama)}</span></td>
        <td style="font-size:10.5px;color:var(--text3);">${fmtDate(p.tanggal_lepas)}</td>
        <td class="td-bold">${escHtml(p.nama)}</td>
        <td><span class="badge b-kat">${escHtml(p.kategori)}</span></td>
        <td><span class="nopol-chip">${escHtml(p.nopol)}</span></td>
        <td><span class="badge b-jenis">${escHtml(p.jenis_short)}</span></td>
        <td style="font-size:11.5px;">${escHtml(p.jenis_long)}</td>
        <td>${badgeKondisi(p.kondisi)}</td>
        <td style="font-size:10.5px;color:var(--text3);">${escHtml(p.lokasi_simpan)}</td>
      </tr>`).join('');

    // Attach row click listeners
    fullTb.querySelectorAll('tr.clickable').forEach((row) => {
      row.addEventListener('click', () => {
        const id = row.dataset.id;
        if (id) openDrawer(id);
      });
    });
  } catch (err) {
    console.error('[Laporan] Error:', err);
    showError('lap-stats', err.message || 'Gagal memuat laporan');
  }
}
