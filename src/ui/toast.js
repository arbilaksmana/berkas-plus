// ============================================================
// Toast Notification System
// ============================================================

const ICONS = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
const DURATION = 3200;

let wrapEl = null;

function getWrap() {
  if (!wrapEl) {
    wrapEl = document.getElementById('toastWrap');
    if (!wrapEl) {
      wrapEl = document.createElement('div');
      wrapEl.id = 'toastWrap';
      wrapEl.className = 'toast-wrap';
      document.body.appendChild(wrapEl);
    }
  }
  return wrapEl;
}

/**
 * Show a toast notification.
 * @param {string} msg - Message text
 * @param {'success'|'error'|'info'|'warning'} type
 */
export function toast(msg, type = 'success') {
  const wrap = getWrap();
  const ico = ICONS[type] || ICONS.success;

  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${ico}</span><span>${msg}</span>`;
  wrap.appendChild(el);

  requestAnimationFrame(() => el.classList.add('show'));

  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, DURATION);
}
