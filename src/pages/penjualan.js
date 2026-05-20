import { getAllSpareparts, getOrders, createOrder, updateOrderStatus } from '../db.js';
import { fmtDate, fmtRupiah, cabClass, escHtml } from '../utils.js';
import { toast } from '../ui/toast.js';
import { openModal, closeModal } from '../ui/modal.js';
import { openDrawer } from '../ui/drawer.js';
import { showLoading, showError } from '../ui/loading.js';

// ============================================================
// Penjualan Page
// ============================================================

export async function renderPenjualan() {
  showLoading('sal-stats');
  try {
    const [parts, orders] = await Promise.all([
      getAllSpareparts(),
      getOrders(),
    ]);

    const layakParts = parts.filter((d) => d.kondisi === 'LAYAK JUAL');
    const terjual = orders.filter((s) => s.status === 'Terjual').length;

    // Stats
    document.getElementById('sal-stats').innerHTML = `
      <div class="stat-card sc-teal"><div class="sc-bar"></div><div class="sc-ico ico-t">✅</div><div class="sc-label">Tersedia Layak Jual</div><div class="sc-val">${layakParts.length}</div><div class="sc-meta">unit siap dijual</div></div>
      <div class="stat-card sc-blue"><div class="sc-bar"></div><div class="sc-ico ico-b">📤</div><div class="sc-label">Order Masuk</div><div class="sc-val">${orders.length}</div><div class="sc-meta">total transaksi</div></div>
      <div class="stat-card sc-amber"><div class="sc-bar"></div><div class="sc-ico ico-a">💰</div><div class="sc-label">Terjual</div><div class="sc-val">${terjual}</div><div class="sc-meta">unit berhasil terjual</div></div>`;

    // Layak jual table
    const salTb = document.getElementById('sal-tb');
    salTb.innerHTML = layakParts.length
      ? layakParts.map((p) => `
        <tr class="clickable" data-id="${p.id}">
          <td class="td-mono" style="font-size:10px;">${escHtml(p.pjpp)}</td>
          <td class="td-bold">${escHtml(p.nama)}</td>
          <td><span class="badge b-kat">${escHtml(p.kategori)}</span></td>
          <td><span class="nopol-chip">${escHtml(p.nopol)}</span></td>
          <td><span class="badge b-jenis">${escHtml(p.jenis_short)}</span></td>
          <td><span class="badge ${cabClass(p.cabang_nama)}" style="font-size:9px;">${escHtml(p.cabang_nama)}</span></td>
          <td><button class="btn btn-teal btn-xs" data-quick-sell="${p.id}">🛒 Jual</button></td>
        </tr>`).join('')
      : `<tr><td colspan="7"><div class="empty"><div class="empty-ico">✅</div><div class="empty-title">Tidak ada sparepart layak jual</div></div></td></tr>`;

    // Pipeline
    const pipelineEl = document.getElementById('sal-pipeline');
    pipelineEl.innerHTML = orders.length === 0
      ? `<div class="empty"><div class="empty-ico">📭</div><div class="empty-title">Belum ada order penjualan</div><div style="font-size:11px;color:var(--text4);">Klik tombol Jual pada sparepart layak jual</div></div>`
      : orders.map((s) => {
          const partName = s.sparepart?.nama || '—';
          return `
          <div style="background:var(--surface2);border:1px solid var(--border);border-radius:var(--r2);padding:10px 13px;margin-bottom:9px;">
            <div style="display:flex;align-items:start;justify-content:space-between;gap:8px;margin-bottom:4px;">
              <div style="font-size:12px;font-weight:700;color:var(--navy);">${escHtml(partName)}</div>
              <span class="badge ${s.status === 'Terjual' ? 'b-terjual' : s.status === 'Approval' ? 'b-approval' : 'b-layak'}"><span class="bd"></span>${s.status}</span>
            </div>
            <div style="font-size:10.5px;color:var(--text3);margin-bottom:7px;">${escHtml(s.pembeli)} · ${fmtDate(s.tanggal)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:12px;font-weight:700;color:var(--teal);">${fmtRupiah(s.harga)}</span>
              ${s.status === 'Approval' ? `<div style="display:flex;gap:5px;">
                <button class="btn btn-teal btn-xs" data-approve="${s.id}">✓ Setujui</button>
                <button class="btn btn-danger btn-xs" data-reject="${s.id}">✗</button>
              </div>` : s.status === 'Terjual' ? `<span style="font-size:10.5px;color:var(--teal);">✔ Selesai</span>` : ''}
            </div>
          </div>`;
        }).join('');

    // Populate sale-part select
    const sel = document.getElementById('sale-part');
    if (sel) {
      sel.innerHTML = '<option value="">— Pilih sparepart layak jual —</option>';
      layakParts.forEach((p) => {
        const o = document.createElement('option');
        o.value = p.id;
        o.textContent = `${p.nama} (${p.nopol}) — ${p.cabang_nama}`;
        sel.appendChild(o);
      });
    }

    // Attach event listeners
    attachPenjualanListeners(salTb, pipelineEl, parts);
  } catch (err) {
    console.error('[Penjualan] Error:', err);
    showError('sal-stats', err.message || 'Gagal memuat data penjualan');
    toast('Gagal memuat data penjualan: ' + err.message, 'error');
  }
}

function attachPenjualanListeners(salTb, pipelineEl, parts) {
  // Row click → drawer
  salTb.querySelectorAll('tr.clickable').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-quick-sell]')) return;
      const id = row.dataset.id;
      if (id) openDrawer(id);
    });
  });

  // Quick sell button
  salTb.querySelectorAll('[data-quick-sell]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.quickSell;
      const p = parts.find((x) => x.id === id);
      if (!p) return;

      const sel = document.getElementById('sale-part');
      if (sel) sel.value = id;
      fillSalePartFields(p);
      openModal('addSaleModal');
    });
  });

  // Approve / reject buttons
  pipelineEl.querySelectorAll('[data-approve]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await updateOrderStatus(btn.dataset.approve, 'Terjual');
        toast('Order disetujui!', 'success');
        renderPenjualan();
      } catch (err) {
        toast('Gagal update order: ' + err.message, 'error');
      }
    });
  });

  pipelineEl.querySelectorAll('[data-reject]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await updateOrderStatus(btn.dataset.reject, 'Batal');
        toast('Order dibatalkan', 'error');
        renderPenjualan();
      } catch (err) {
        toast('Gagal update order: ' + err.message, 'error');
      }
    });
  });
}

function fillSalePartFields(p) {
  const pjppEl = document.getElementById('sale-pjpp');
  const kondisiEl = document.getElementById('sale-kondisi');
  const cabangEl = document.getElementById('sale-cabang');
  if (pjppEl) pjppEl.value = p.pjpp;
  if (kondisiEl) kondisiEl.value = p.kondisi;
  if (cabangEl) cabangEl.value = p.cabang_nama;
}

/**
 * Initialize sale form submission.
 */
export function initSaleForm() {
  const sel = document.getElementById('sale-part');
  if (sel) {
    sel.addEventListener('change', async () => {
      const id = sel.value;
      if (!id) return;
      // Fetch part details to fill readonly fields
      const parts = await getAllSpareparts();
      const p = parts.find((x) => x.id === id);
      if (p) fillSalePartFields(p);
    });
  }

  // Set default date
  const tglEl = document.getElementById('sale-tgl');
  if (tglEl) tglEl.value = new Date().toISOString().slice(0, 10);
}

/**
 * Save sale order (called from form submit).
 */
export async function saveSale() {
  const sparepartId = document.getElementById('sale-part')?.value;
  const pembeli = document.getElementById('sale-buyer')?.value?.trim();
  const harga = parseFloat(document.getElementById('sale-harga')?.value) || 0;
  const tipePembeli = document.getElementById('sale-type')?.value;
  const tanggal = document.getElementById('sale-tgl')?.value;

  if (!sparepartId || !pembeli || !harga) {
    toast('Lengkapi semua field yang wajib diisi', 'error');
    return;
  }

  try {
    await createOrder({
      sparepart_id: sparepartId,
      pembeli,
      tipe_pembeli: tipePembeli,
      harga,
      tanggal,
    });

    closeModal('addSaleModal');
    document.getElementById('sale-buyer').value = '';
    document.getElementById('sale-harga').value = '';
    document.getElementById('sale-part').value = '';

    toast('Order penjualan berhasil dibuat!', 'success');
    renderPenjualan();
  } catch (err) {
    toast('Gagal membuat order: ' + err.message, 'error');
  }
}
