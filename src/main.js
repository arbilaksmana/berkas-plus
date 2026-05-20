import { getCurrentUser, onAuthStateChange, renderLoginPage, signOut } from './auth.js';
import { createSparepart, updateSparepart, deleteSparepart, getAllSpareparts, getCabangList, onSparepartChange, onOrderChange } from './db.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderPendataan, initPendataanFilters } from './pages/pendataan.js';
import { renderInventori } from './pages/inventori.js';
import { renderPenjualan, initSaleForm, saveSale } from './pages/penjualan.js';
import { renderCabang } from './pages/cabang.js';
import { renderLaporan } from './pages/laporan.js';
import { openModal, closeModal, initModals } from './ui/modal.js';
import { initDrawer, closeDrawer, getDrawerId } from './ui/drawer.js';
import { toast } from './ui/toast.js';
import { JENIS_MAP, escHtml } from './utils.js';
import { applyRoleUI, clearProfileCache, can } from './rbac.js';
import { initBulkImport } from './ui/import.js';
import { validateForm, showFieldErrors, clearFieldErrors, attachLiveValidation } from './ui/validation.js';

import './style.css';

// ============================================================
// APP INITIALIZATION
// ============================================================

const PAGE_NAMES = {
  dashboard: 'Dashboard',
  pendataan: 'Pendataan Sparepart',
  inventori: 'Inventori & Stok',
  penjualan: 'Sparepart Layak Jual',
  cabang: 'Data per Cabang',
  laporan: 'Laporan & Analitik',
};

const PAGE_RENDERERS = {
  dashboard: renderDashboard,
  pendataan: renderPendataan,
  inventori: renderInventori,
  penjualan: renderPenjualan,
  cabang: renderCabang,
  laporan: renderLaporan,
};

let currentPage = 'dashboard';

// ── NAVIGATION ──
function navigate(pageId) {
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));

  const pageEl = document.getElementById('page-' + pageId);
  if (pageEl) pageEl.classList.add('active');

  // Highlight nav item
  const navItems = document.querySelectorAll('.nav-item');
  const navIndex = { dashboard: 0, pendataan: 1, inventori: 2, penjualan: 3, cabang: 4, laporan: 5 };
  if (navItems[navIndex[pageId]]) navItems[navIndex[pageId]].classList.add('active');

  // Update topbar
  document.getElementById('topTitle').textContent = PAGE_NAMES[pageId] || pageId;
  document.getElementById('topBread').textContent = 'BARKAS+ · Indopaket 2026 / ' + (PAGE_NAMES[pageId] || pageId);

  // Render page
  currentPage = pageId;
  const renderer = PAGE_RENDERERS[pageId];
  if (renderer) renderer();
}

// ── EXPORT CSV ──
async function exportCSV() {
  try {
    const parts = await getAllSpareparts();
    const headers = ['No', 'No PJPP', 'Cabang', 'Tanggal Lepas', 'Nama Sparepart', 'Kategori', 'Nopol', 'Jenis Mobil', 'Jenis Mobil (Lengkap)', 'Kondisi', 'Lokasi Penyimpanan'];
    const rows = parts.map((p, i) => [
      i + 1, p.pjpp, p.cabang_nama, p.tanggal_lepas || '', p.nama,
      p.kategori, p.nopol, p.jenis_short, p.jenis_long, p.kondisi, p.lokasi_simpan || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv);
    a.download = `BARKAS+_Indopaket_2026_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast('Export CSV berhasil!', 'success');
  } catch (err) {
    toast('Gagal export: ' + err.message, 'error');
  }
}

// ── SAVE SPAREPART FORM ──
async function savePart() {
  clearFieldErrors('fm');

  const pjpp = document.getElementById('fm-pjpp')?.value.trim();
  const nama = document.getElementById('fm-nama')?.value.trim();
  const nopol = document.getElementById('fm-nopol')?.value.trim();
  const cabang = document.getElementById('fm-cabang')?.value;
  const tanggal_lepas = document.getElementById('fm-tgl')?.value;

  const { valid, errors } = validateForm({
    pjpp,
    nama,
    nopol,
    cabang,
    tanggal_lepas,
  });

  if (!valid) {
    showFieldErrors(errors, 'fm');
    toast('Perbaiki field yang bermasalah', 'error');
    return;
  }

  try {
    await createSparepart({
      pjpp,
      nama,
      kategori: document.getElementById('fm-kat')?.value || 'Others',
      kondisi: document.getElementById('fm-kondisi')?.value || 'RUSAK',
      tanggal_lepas: tanggal_lepas || null,
      lokasi_simpan: document.getElementById('fm-lokasi')?.value || cabang,
      keterangan: document.getElementById('fm-ket')?.value || null,
      nopol,
      jenis_short: document.getElementById('fm-jenis-short')?.value || 'CDE',
      jenis_long: document.getElementById('fm-jenis-long')?.value || 'ENGKEL',
      cabang_nama: cabang,
    });

    closeModal('addPartModal');
    clearFieldErrors('fm');
    // Reset form
    ['fm-pjpp', 'fm-nama', 'fm-nopol', 'fm-ket', 'fm-lokasi', 'fm-jenis-long'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    document.getElementById('fm-tgl').value = '';
    document.getElementById('fm-cabang').value = '';
    document.getElementById('fm-jenis-short').value = '';

    toast(`"${nama}" berhasil ditambahkan!`, 'success');
    renderDashboard();
    if (currentPage === 'pendataan') renderPendataan();
  } catch (err) {
    toast('Gagal menyimpan: ' + err.message, 'error');
  }
}

// ── GLOBAL SEARCH ──
function globalSearch(query) {
  if (!query || query.length < 2) return;
  document.getElementById('pf-search').value = query;
  navigate('pendataan');
}

// ── DYNAMIC CABANG FILTERS ──
async function populateCabangFilters() {
  try {
    const cabangList = await getCabangList();
    const selectors = ['pf-cabang', 'fm-cabang', 'ed-cabang'];

    selectors.forEach((selId) => {
      const sel = document.getElementById(selId);
      if (!sel) return;

      // Keep first option (placeholder)
      const placeholder = sel.options[0];
      sel.innerHTML = '';
      sel.appendChild(placeholder);

      cabangList.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.nama;
        opt.textContent = c.nama;
        sel.appendChild(opt);
      });
    });
  } catch (err) {
    console.warn('[Cabang Filter] Could not populate:', err.message);
  }
}

// ── UNSAVED CHANGES CONFIRMATION ──
function initUnsavedChangesGuard() {
  const modals = ['addPartModal', 'editPartModal', 'addSaleModal'];
  const formFields = {
    addPartModal: ['fm-pjpp', 'fm-nama', 'fm-nopol', 'fm-ket', 'fm-lokasi'],
    editPartModal: ['ed-pjpp', 'ed-nama', 'ed-ket'],
    addSaleModal: ['sale-buyer', 'sale-harga'],
  };

  modals.forEach((modalId) => {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;

    overlay.addEventListener('click', (e) => {
      if (e.target !== overlay) return; // Only backdrop click

      const fields = formFields[modalId] || [];
      const hasContent = fields.some((id) => {
        const el = document.getElementById(id);
        return el && el.value.trim() !== '';
      });

      if (hasContent) {
        if (!confirm('Ada data yang belum disimpan. Yakin ingin menutup?')) {
          e.stopImmediatePropagation();
          return;
        }
      }
      overlay.classList.remove('open');
    });
  });
}

// ── DRAWER ACTIONS ──
import { getSparepartById } from './db.js';

async function openSaleFromDrawer() {
  const id = getDrawerId();
  if (!id) return;
  closeDrawer();
  // Navigate to penjualan and trigger quick sale
  navigate('penjualan');
  // Wait for render then select the part
  setTimeout(async () => {
    const sel = document.getElementById('sale-part');
    if (sel) {
      sel.value = id;
      const p = await getSparepartById(id);
      if (p) {
        document.getElementById('sale-pjpp').value = p.pjpp;
        document.getElementById('sale-kondisi').value = p.kondisi;
        document.getElementById('sale-cabang').value = p.cabang_nama;
      }
    }
    openModal('addSaleModal');
  }, 300);
}

async function deleteFromDrawer() {
  const id = getDrawerId();
  if (!id) return;
  const allowed = await can('delete_sparepart');
  if (!allowed) {
    toast('Anda tidak memiliki akses untuk menghapus data', 'error');
    return;
  }
  const p = await getSparepartById(id);
  if (!p) return;
  if (!confirm(`Hapus "${p.nama}" dari database?`)) return;
  try {
    await deleteSparepart(id);
    closeDrawer();
    toast(`"${p.nama}" berhasil dihapus`, 'success');
    const renderer = PAGE_RENDERERS[currentPage];
    if (renderer) renderer();
  } catch (err) {
    toast('Gagal menghapus: ' + err.message, 'error');
  }
}

async function editFromDrawer() {
  const id = getDrawerId();
  if (!id) return;
  try {
    const p = await getSparepartById(id);
    if (!p) return;
    closeDrawer();
    // Fill edit modal
    document.getElementById('ed-id').value = p.id;
    document.getElementById('ed-pjpp').value = p.pjpp || '';
    document.getElementById('ed-tgl').value = p.tanggal_lepas || '';
    document.getElementById('ed-cabang').value = p.cabang_nama || '';
    document.getElementById('ed-nopol').value = p.nopol || '';
    document.getElementById('ed-jenis-short').value = p.jenis_short || '';
    document.getElementById('ed-jenis-long').value = p.jenis_long || '';
    document.getElementById('ed-lokasi').value = p.lokasi_simpan || '';
    document.getElementById('ed-nama').value = p.nama || '';
    document.getElementById('ed-kat').value = p.kategori || 'Others';
    document.getElementById('ed-kondisi').value = p.kondisi || 'RUSAK';
    document.getElementById('ed-ket').value = p.keterangan || '';
    openModal('editPartModal');
  } catch (err) {
    toast('Gagal memuat data: ' + err.message, 'error');
  }
}

async function saveEdit() {
  const id = document.getElementById('ed-id')?.value;
  const nama = document.getElementById('ed-nama')?.value.trim();
  const pjpp = document.getElementById('ed-pjpp')?.value.trim();

  if (!id || !nama || !pjpp) {
    toast('Data tidak valid', 'error');
    return;
  }

  try {
    await updateSparepart(id, {
      pjpp,
      nama,
      kategori: document.getElementById('ed-kat')?.value || 'Others',
      kondisi: document.getElementById('ed-kondisi')?.value || 'RUSAK',
      tanggal_lepas: document.getElementById('ed-tgl')?.value || null,
      lokasi_simpan: document.getElementById('ed-lokasi')?.value || '',
      keterangan: document.getElementById('ed-ket')?.value || null,
    });

    closeModal('editPartModal');
    toast(`"${nama}" berhasil diperbarui!`, 'success');
    const renderer = PAGE_RENDERERS[currentPage];
    if (renderer) renderer();
  } catch (err) {
    toast('Gagal menyimpan: ' + err.message, 'error');
  }
}

// ── BOOT APP ──
async function bootApp() {
  // Init UI components
  initModals();
  initDrawer();
  initPendataanFilters();
  initSaleForm();
  initBulkImport();

  // Live validation on add form
  attachLiveValidation('fm-pjpp', 'pjpp');
  attachLiveValidation('fm-nama', 'nama');
  attachLiveValidation('fm-nopol', 'nopol');
  attachLiveValidation('fm-tgl', 'tanggal_lepas');

  // Dynamic cabang filter population
  populateCabangFilters();

  // Unsaved changes guard on modals
  initUnsavedChangesGuard();

  // Wire up navigation
  document.querySelectorAll('.nav-item[data-page]').forEach((item) => {
    item.addEventListener('click', () => navigate(item.dataset.page));
  });

  // Wire up global actions
  document.querySelectorAll('[data-action="add-part"]').forEach((btn) => {
    btn.addEventListener('click', () => openModal('addPartModal'));
  });
  document.querySelectorAll('[data-action="import-csv"]').forEach((btn) => {
    btn.addEventListener('click', () => openModal('importModal'));
  });
  document.querySelectorAll('[data-action="export-csv"]').forEach((btn) => {
    btn.addEventListener('click', exportCSV);
  });
  document.querySelectorAll('[data-action="print"]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  // Save part form
  const savePartBtn = document.getElementById('btn-save-part');
  if (savePartBtn) savePartBtn.addEventListener('click', savePart);

  // Save edit form
  const saveEditBtn = document.getElementById('btn-save-edit');
  if (saveEditBtn) saveEditBtn.addEventListener('click', saveEdit);

  // Save sale form
  const saveSaleBtn = document.getElementById('btn-save-sale');
  if (saveSaleBtn) saveSaleBtn.addEventListener('click', saveSale);

  // Modal close buttons
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  // Jenis short → long auto-fill (add modal)
  const jenisShort = document.getElementById('fm-jenis-short');
  if (jenisShort) {
    jenisShort.addEventListener('change', () => {
      const longEl = document.getElementById('fm-jenis-long');
      if (longEl) longEl.value = JENIS_MAP[jenisShort.value] || '';
    });
  }

  // Jenis short → long auto-fill (edit modal)
  const editJenisShort = document.getElementById('ed-jenis-short');
  if (editJenisShort) {
    editJenisShort.addEventListener('change', () => {
      const longEl = document.getElementById('ed-jenis-long');
      if (longEl) longEl.value = JENIS_MAP[editJenisShort.value] || '';
    });
  }

  // Drawer actions
  const drBtnJual = document.getElementById('dr-btn-jual');
  if (drBtnJual) drBtnJual.addEventListener('click', openSaleFromDrawer);

  const drBtnDelete = document.getElementById('dr-btn-delete');
  if (drBtnDelete) drBtnDelete.addEventListener('click', deleteFromDrawer);

  const drBtnEdit = document.getElementById('dr-btn-edit');
  if (drBtnEdit) drBtnEdit.addEventListener('click', editFromDrawer);

  // Global search
  const gSearch = document.getElementById('gSearch');
  if (gSearch) {
    gSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') globalSearch(gSearch.value);
    });
  }

  // Realtime subscriptions
  onSparepartChange(() => {
    const renderer = PAGE_RENDERERS[currentPage];
    if (renderer) renderer();
  });
  onOrderChange(() => {
    if (currentPage === 'penjualan') renderPenjualan();
  });

  // Apply role-based UI visibility
  await applyRoleUI();

  // Initial render
  await renderDashboard();
}

// ── AUTH GATE ──
async function init() {
  const appEl = document.getElementById('app');
  const user = await getCurrentUser();

  if (user) {
    appEl.style.display = '';
    bootApp();
  } else {
    appEl.style.display = 'none';
    renderLoginPage(document.getElementById('auth-container'), (user) => {
      document.getElementById('auth-container').innerHTML = '';
      appEl.style.display = '';
      bootApp();
    });
  }

  // Listen for auth changes (logout, session expire)
  onAuthStateChange((event, user) => {
    if (event === 'SIGNED_OUT') {
      appEl.style.display = 'none';
      renderLoginPage(document.getElementById('auth-container'), (user) => {
        document.getElementById('auth-container').innerHTML = '';
        appEl.style.display = '';
        bootApp();
      });
    }
  });
}

// Start
init();

// Expose for logout button
window.handleLogout = async () => {
  clearProfileCache();
  await signOut();
  toast('Berhasil logout', 'info');
};
