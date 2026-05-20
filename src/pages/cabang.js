import { getAllSpareparts } from '../db.js';
import { fmtDate, cabClass, badgeKondisi, groupBy, escHtml } from '../utils.js';
import { openDrawer } from '../ui/drawer.js';
import { showLoading, showError } from '../ui/loading.js';

// ============================================================
// Cabang Page
// ============================================================

export async function renderCabang() {
  showLoading('cabang-cards');
  try {
    const parts = await getAllSpareparts();
    const cabGrp = groupBy(parts, 'cabang_nama');
    const cabColors = {
      'SPI RANGKASBITUNG': 'var(--teal)',
      'IGR CIPUTAT': 'var(--purple)',
      'IGR CIKOKOL': 'var(--amber)',
    };

    const container = document.getElementById('cabang-cards');
    container.innerHTML = Object.entries(cabGrp)
      .map(([cab, cabParts]) => {
        const layak = cabParts.filter((p) => p.kondisi === 'LAYAK JUAL');
        const rusak = cabParts.filter((p) => p.kondisi === 'RUSAK');
        const col = cabColors[cab] || 'var(--blue)';
        const katGrp = groupBy(cabParts, 'kategori');
        const jenisGrp = groupBy(cabParts, 'jenis_long');

        return `<div class="card mb13">
          <div class="card-head">
            <div>
              <div class="card-title" style="font-size:14px;color:${col};">🏪 ${escHtml(cab)}</div>
              <div class="card-sub">${cabParts.length} unit · ${layak.length} layak jual · ${rusak.length} rusak</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <span class="badge b-layak">${layak.length} Layak</span>
              <span class="badge b-rusak">${rusak.length} Rusak</span>
            </div>
          </div>
          <div class="tw"><table>
            <thead><tr><th>No. PJPP</th><th>Tgl Lepas</th><th>Nama Sparepart</th><th>Kategori</th><th>Nopol</th><th>Kode</th><th>Jenis Kendaraan</th><th>Kondisi</th></tr></thead>
            <tbody>${cabParts.map((p) => `
              <tr class="clickable" data-id="${p.id}">
                <td class="td-mono" style="font-size:10px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(p.pjpp)}">${escHtml(p.pjpp)}</td>
                <td style="font-size:10.5px;color:var(--text3);">${fmtDate(p.tanggal_lepas)}</td>
                <td class="td-bold">${escHtml(p.nama)}</td>
                <td><span class="badge b-kat">${escHtml(p.kategori)}</span></td>
                <td><span class="nopol-chip">${escHtml(p.nopol)}</span></td>
                <td><span class="badge b-jenis">${escHtml(p.jenis_short)}</span></td>
                <td style="font-size:11.5px;font-weight:500;">${escHtml(p.jenis_long)}</td>
                <td>${badgeKondisi(p.kondisi)}</td>
              </tr>`).join('')}
            </tbody>
          </table></div>
          <div class="card-body" style="border-top:1px solid var(--border);display:flex;gap:20px;flex-wrap:wrap;">
            <div><div style="font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px;">Kategori</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">${Object.entries(katGrp).map(([k, v]) => `<span class="badge b-kat">${escHtml(k)}: ${v.length}</span>`).join('')}</div>
            </div>
            <div><div style="font-size:10px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px;">Jenis Kendaraan</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">${Object.entries(jenisGrp).map(([k, v]) => `<span class="badge b-jenis">${escHtml(k)}: ${v.length}</span>`).join('')}</div>
            </div>
          </div>
        </div>`;
      })
      .join('');

    // Attach row click listeners
    container.querySelectorAll('tr.clickable').forEach((row) => {
      row.addEventListener('click', () => {
        const id = row.dataset.id;
        if (id) openDrawer(id);
      });
    });
  } catch (err) {
    console.error('[Cabang] Error:', err);
    showError('cabang-cards', err.message || 'Gagal memuat data cabang');
  }
}
