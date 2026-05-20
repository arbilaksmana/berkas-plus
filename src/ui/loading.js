// ============================================================
// Loading & Error State Helpers
// ============================================================

/**
 * Show a loading spinner inside a container element.
 */
export function showLoading(containerId, message = 'Memuat data...') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;padding:40px 20px;gap:10px;">
      <div style="width:18px;height:18px;border:2.5px solid var(--border2);border-top-color:var(--blue);border-radius:50%;animation:spin .7s linear infinite;"></div>
      <span style="font-size:12px;color:var(--text3);font-weight:500;">${message}</span>
    </div>
  `;
}

/**
 * Show an error message inside a container element.
 */
export function showError(containerId, message = 'Gagal memuat data') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div style="text-align:center;padding:36px 20px;">
      <div style="font-size:28px;margin-bottom:8px;opacity:.6;">⚠️</div>
      <div style="font-size:13px;font-weight:600;color:var(--red);margin-bottom:4px;">Error</div>
      <div style="font-size:11.5px;color:var(--text3);max-width:300px;margin:0 auto;">${message}</div>
      <button class="btn btn-ghost btn-sm" style="margin-top:12px;" onclick="location.reload()">🔄 Coba Lagi</button>
    </div>
  `;
}

/**
 * Wrap an async render function with loading/error states.
 * @param {string[]} containerIds - IDs to show loading in (first one used)
 * @param {Function} renderFn - Async function that does the actual rendering
 */
export function withLoadingState(containerIds, renderFn) {
  return async function (...args) {
    const primaryId = containerIds[0];
    showLoading(primaryId);
    try {
      await renderFn(...args);
    } catch (err) {
      console.error(`[Render Error]`, err);
      showError(primaryId, err.message || 'Terjadi kesalahan saat memuat data');
    }
  };
}
