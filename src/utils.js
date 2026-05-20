// ============================================================
// BARKAS+ Utility Functions
// ============================================================

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * Format ISO date string to "17 Apr 2026".
 */
export function fmtDate(s) {
  if (!s) return '—';
  const d = new Date(s);
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Format number to "Rp 1.500.000".
 */
export function fmtRupiah(n) {
  if (!n) return '—';
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

/**
 * Get CSS class for cabang badge.
 */
export function cabClass(cab) {
  if (!cab) return 'b-kat';
  if (cab.includes('RANGKAS')) return 'cab-rangkas';
  if (cab.includes('CIPUTAT')) return 'cab-ciputat';
  if (cab.includes('CIKOKOL')) return 'cab-cikokol';
  return 'b-kat';
}

/**
 * Render kondisi badge HTML.
 */
export function badgeKondisi(k) {
  if (k === 'LAYAK JUAL') return `<span class="badge b-layak"><span class="bd"></span>LAYAK JUAL</span>`;
  if (k === 'RUSAK') return `<span class="badge b-rusak"><span class="bd"></span>RUSAK</span>`;
  return `<span class="badge b-kat">${k}</span>`;
}

/**
 * Group array by key.
 */
export function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key] || 'Unknown';
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}

/**
 * Render a progress bar row (for charts).
 */
export function progRow(label, val, max, color) {
  const pct = max > 0 ? Math.round((val / max) * 100) : 0;
  return `<div style="margin-bottom:11px;">
    <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
      <span style="font-size:12px;font-weight:600;">${label}</span>
      <span style="font-size:12px;font-weight:700;color:${color};">${val}</span>
    </div>
    <div class="prog"><div class="prog-fill" style="width:${pct}%;background:${color};"></div></div>
  </div>`;
}

/**
 * Debounce function for search inputs.
 */
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Escape HTML to prevent XSS.
 */
export function escHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Jenis kendaraan mapping (short code → full name).
 */
export const JENIS_MAP = {
  CDE: 'ENGKEL',
  CDD: 'DOUBLE',
  BV: 'BLIND VAN',
  L300: 'L300',
};

/**
 * Kategori list.
 */
export const KATEGORI_LIST = [
  'Ban',
  'Filter & Oli',
  'Rem & Kampas',
  'Transmisi',
  'Mesin',
  'Elektrikal',
  'Others',
];

/**
 * Chart colors palette.
 */
export const CHART_COLORS = [
  'var(--blue)',
  'var(--teal)',
  'var(--amber2)',
  'var(--red2)',
  'var(--purple)',
  'var(--orange)',
  'var(--green)',
];
