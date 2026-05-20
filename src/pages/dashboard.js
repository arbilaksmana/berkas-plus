import { getAllSpareparts, getDashboardStats, getGroupedStats } from '../db.js';
import { fmtDate, cabClass, badgeKondisi, groupBy, progRow, escHtml, CHART_COLORS } from '../utils.js';
import { openDrawer } from '../ui/drawer.js';
import { showLoading, showError } from '../ui/loading.js';

// ============================================================
// Dashboard Page
// ============================================================

export async function renderDashboard() {
  showLoading('ds-stats');
  try {
    const [parts, stats] = await Promise.all([
      getAllSpareparts(),
      getDashboardStats(),
    ]);

    const { total, layak_jual, rusak, cabang_count, kendaraan_count } = stats;

    // Stat cards
    document.getElementById('ds-stats').innerHTML = `
      <div class="stat-card sc-blue"><div class="sc-bar"></div><div class="sc-ico ico-b">📦</div><div class="sc-label">Total Sparepart</div><div class="sc-val">${total}</div><div class="sc-meta">unit terdaftar 2026</div></div>
      <div class="stat-card sc-teal"><div class="sc-bar"></div><div class="sc-ico ico-t">✅</div><div class="sc-label">Layak Jual</div><div class="sc-val">${layak_jual}</div><div class="sc-meta up">${total > 0 ? Math.round((layak_jual / total) * 100) : 0}% dari total</div></div>
      <div class="stat-card sc-red"><div class="sc-bar"></div><div class="sc-ico ico-r">⚠️</div><div class="sc-label">Rusak / Scrap</div><div class="sc-val">${rusak}</div><div class="sc-meta dn">${total > 0 ? Math.round((rusak / total) * 100) : 0}% dari total</div></div>
      <div class="stat-card sc-purple"><div class="sc-bar"></div><div class="sc-ico ico-p">🏪</div><div class="sc-label">Cabang Aktif</div><div class="sc-val">${cabang_count}</div><div class="sc-meta">lokasi</div></div>
      <div class="stat-card sc-amber"><div class="sc-bar"></div><div class="sc-ico ico-a">🚛</div><div class="sc-label">Unik Nopol</div><div class="sc-val">${kendaraan_count}</div><div class="sc-meta">kendaraan</div></div>`;

    // Recent table
    document.getElementById('ds-recent').innerHTML = parts.map((p) => `
      <tr class="clickable" data-id="${p.id}">
        <td class="td-mono" style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(p.pjpp)}">${escHtml(p.pjpp)}</td>
        <td class="td-bold">${escHtml(p.nama)}</td>
        <td><span class="nopol-chip">${escHtml(p.nopol)}</span></td>
        <td><span class="badge b-jenis">${escHtml(p.jenis_short)}</span> <span style="font-size:10px;color:var(--text3);">${escHtml(p.jenis_long)}</span></td>
        <td>${badgeKondisi(p.kondisi)}</td>
        <td><span class="badge ${cabClass(p.cabang_nama)}" style="font-size:9px;">${escHtml(p.cabang_nama)}</span></td>
      </tr>`).join('');

    // Kondisi chart
    document.getElementById('ds-kondisi-chart').innerHTML =
      progRow('LAYAK JUAL', layak_jual, total, 'var(--teal)') +
      progRow('RUSAK', rusak, total, 'var(--red2)') +
      `<div style="margin-top:12px;padding:11px 13px;background:var(--surface2);border-radius:var(--r2);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11px;color:var(--text3);">Total Unit</span>
        <span style="font-family:var(--head);font-size:22px;font-weight:800;color:var(--navy);">${total}</span>
      </div>`;

    // Cabang chart
    const cabGrp = groupBy(parts, 'cabang_nama');
    const maxCab = Math.max(...Object.values(cabGrp).map((v) => v.length), 1);
    document.getElementById('ds-cabang-chart').innerHTML = Object.entries(cabGrp)
      .sort((a, b) => b[1].length - a[1].length)
      .map(([k, v]) => progRow(k, v.length, maxCab, 'var(--purple)'))
      .join('');

    // Kategori chart
    const katGrp = groupBy(parts, 'kategori');
    const maxKat = Math.max(...Object.values(katGrp).map((v) => v.length), 1);
    document.getElementById('ds-kat-chart').innerHTML = Object.entries(katGrp)
      .sort((a, b) => b[1].length - a[1].length)
      .map(([k, v], i) => progRow(k, v.length, maxKat, CHART_COLORS[i % CHART_COLORS.length]))
      .join('');

    // Jenis kendaraan chart
    const jenisGrp = groupBy(parts, 'jenis_long');
    const maxJ = Math.max(...Object.values(jenisGrp).map((v) => v.length), 1);
    document.getElementById('ds-jenis-chart').innerHTML = Object.entries(jenisGrp)
      .sort((a, b) => b[1].length - a[1].length)
      .map(([k, v]) => progRow(k, v.length, maxJ, 'var(--amber2)'))
      .join('');

    // Update sidebar badges
    updateSidebarBadges(total, layak_jual, rusak);

    // Attach row click listeners
    document.getElementById('ds-recent').querySelectorAll('tr.clickable').forEach((row) => {
      row.addEventListener('click', () => {
        const id = row.dataset.id;
        if (id) openDrawer(id);
      });
    });
  } catch (err) {
    console.error('[Dashboard] Error:', err);
    showError('ds-stats', err.message || 'Gagal memuat dashboard');
  }
}

function updateSidebarBadges(total, layak, rusak) {
  const nbTotal = document.getElementById('nb-total');
  const nbPend = document.getElementById('nb-pend');
  const nbLayak = document.getElementById('nb-layak');
  const sbMini = document.getElementById('sb-stat-mini');

  if (nbTotal) nbTotal.textContent = total;
  if (nbPend) nbPend.textContent = total;
  if (nbLayak) nbLayak.textContent = layak;
  if (sbMini) {
    sbMini.innerHTML = `
      <div class="sb-stat-item"><div class="sb-stat-val">${total}</div><div class="sb-stat-lbl">Total</div></div>
      <div class="sb-stat-item"><div class="sb-stat-val" style="color:#4ADE80;">${layak}</div><div class="sb-stat-lbl">Layak</div></div>
      <div class="sb-stat-item"><div class="sb-stat-val" style="color:#F87171;">${rusak}</div><div class="sb-stat-lbl">Rusak</div></div>`;
  }
}
