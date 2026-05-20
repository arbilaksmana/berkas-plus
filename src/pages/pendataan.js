import { getSpareparts, deleteSparepart } from '../db.js';
import { fmtDate, cabClass, badgeKondisi, escHtml, debounce } from '../utils.js';
import { toast } from '../ui/toast.js';
import { openDrawer } from '../ui/drawer.js';
import { showLoading, showError } from '../ui/loading.js';

// ============================================================
// Pendataan Page (with pagination)
// ============================================================

const PAGE_SIZE = 50;
let currentPendataanPage = 1;

export async function renderPendataan(page = currentPendataanPage) {
  const kondisi = document.getElementById('pf-kondisi')?.value || '';
  const kategori = document.getElementById('pf-kat')?.value || '';
  const cabang = document.getElementById('pf-cabang')?.value || '';
  const jenis = document.getElementById('pf-jenis')?.value || '';
  const search = document.getElementById('pf-search')?.value?.trim() || '';

  currentPendataanPage = page;
  showLoading('pend-tbody');

  try {
    const { data, count } = await getSpareparts({
      kondisi: kondisi || undefined,
      kategori: kategori || undefined,
      cabang: cabang || undefined,
      jenis: jenis || undefined,
      search: search || undefined,
      page,
      pageSize: PAGE_SIZE,
    });

    const totalPages = Math.ceil((count || 0) / PAGE_SIZE);

    // Update counters
    const cntEl = document.getElementById('pend-cnt');
    const fcntEl = document.getElementById('pf-cnt');
    if (cntEl) cntEl.textContent = `${count} record`;
    if (fcntEl) fcntEl.textContent = `${count} data`;

    const tb = document.getElementById('pend-tbody');
    if (!tb) return;

    if (!data || !data.length) {
      tb.innerHTML = `<tr><td colspan="12"><div class="empty"><div class="empty-ico">🔍</div><div class="empty-title">Data tidak ditemukan</div></div></td></tr>`;
      renderPagination(0, 0);
      return;
    }

    const startIdx = (page - 1) * PAGE_SIZE;

    tb.innerHTML = data.map((p, i) => `
      <tr class="clickable" data-id="${p.id}">
        <td style="color:var(--text4);font-size:10px;">${startIdx + i + 1}</td>
        <td class="td-mono" style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(p.pjpp)}">${escHtml(p.pjpp)}</td>
        <td><span class="badge ${cabClass(p.cabang_nama)}" style="font-size:9px;white-space:nowrap;">${escHtml(p.cabang_nama)}</span></td>
        <td style="font-size:10.5px;color:var(--text3);white-space:nowrap;">${fmtDate(p.tanggal_lepas)}</td>
        <td class="td-bold">${escHtml(p.nama)}</td>
        <td><span class="badge b-kat">${escHtml(p.kategori)}</span></td>
        <td><span class="nopol-chip">${escHtml(p.nopol)}</span></td>
        <td style="text-align:center;"><span class="badge b-jenis">${escHtml(p.jenis_short)}</span></td>
        <td style="font-size:11.5px;font-weight:500;">${escHtml(p.jenis_long)}</td>
        <td>${badgeKondisi(p.kondisi)}</td>
        <td style="font-size:10.5px;color:var(--text3);">${escHtml(p.lokasi_simpan)}</td>
        <td>
          <div style="display:flex;gap:4px;" data-actions>
            ${p.kondisi === 'LAYAK JUAL' ? `<button class="btn btn-teal btn-xs" data-sell="${p.id}">Jual</button>` : ''}
            <button class="btn btn-danger btn-xs" data-delete="${p.id}">✕</button>
          </div>
        </td>
      </tr>`).join('');

    // Attach event listeners
    attachRowListeners(tb);

    // Render pagination controls
    renderPagination(totalPages, count);
  } catch (err) {
    console.error('[Pendataan] Error:', err);
    showError('pend-tbody', err.message || 'Gagal memuat data pendataan');
    toast('Gagal memuat data: ' + err.message, 'error');
  }
}

function renderPagination(totalPages, totalCount) {
  let paginationEl = document.getElementById('pend-pagination');
  if (!paginationEl) {
    // Create pagination container after the table card
    const card = document.getElementById('pend-tbody')?.closest('.card');
    if (card) {
      paginationEl = document.createElement('div');
      paginationEl.id = 'pend-pagination';
      paginationEl.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-top:1px solid var(--border);';
      card.appendChild(paginationEl);
    }
  }

  if (!paginationEl || totalPages <= 1) {
    if (paginationEl) paginationEl.innerHTML = '';
    return;
  }

  const page = currentPendataanPage;
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, totalCount);

  paginationEl.innerHTML = `
    <span style="font-size:11px;color:var(--text3);">Menampilkan ${from}–${to} dari ${totalCount}</span>
    <div style="display:flex;gap:4px;align-items:center;">
      <button class="btn btn-ghost btn-xs" ${page <= 1 ? 'disabled style="opacity:.4;pointer-events:none;"' : ''} data-page-prev>← Prev</button>
      <span style="font-size:11px;font-weight:600;color:var(--text2);padding:0 8px;">Hal ${page} / ${totalPages}</span>
      <button class="btn btn-ghost btn-xs" ${page >= totalPages ? 'disabled style="opacity:.4;pointer-events:none;"' : ''} data-page-next>Next →</button>
    </div>
  `;

  // Attach pagination listeners
  const prevBtn = paginationEl.querySelector('[data-page-prev]');
  const nextBtn = paginationEl.querySelector('[data-page-next]');
  if (prevBtn) prevBtn.addEventListener('click', () => renderPendataan(page - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderPendataan(page + 1));
}

function attachRowListeners(tbody) {
  tbody.querySelectorAll('tr.clickable').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-actions]')) return;
      const id = row.dataset.id;
      if (id) openDrawer(id);
    });
  });

  tbody.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.dataset.delete;
      if (!confirm('Hapus sparepart ini dari database?')) return;
      try {
        await deleteSparepart(id);
        toast('Data berhasil dihapus', 'success');
        renderPendataan();
      } catch (err) {
        toast('Gagal menghapus: ' + err.message, 'error');
      }
    });
  });
}

/**
 * Initialize filter event listeners.
 * Resets to page 1 on any filter change.
 */
export function initPendataanFilters() {
  const debouncedRender = debounce(() => renderPendataan(1), 300);

  ['pf-kondisi', 'pf-kat', 'pf-cabang', 'pf-jenis'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => renderPendataan(1));
  });

  const searchEl = document.getElementById('pf-search');
  if (searchEl) searchEl.addEventListener('input', debouncedRender);
}
