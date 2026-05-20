// ============================================================
// Modal Manager
// ============================================================

/**
 * Open a modal by ID.
 */
export function openModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('open');
    document.body.classList.add('modal-open');
  }
}

/**
 * Close a modal by ID.
 */
export function closeModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('open');
    // Only remove body lock if no other modals are open
    const anyOpen = document.querySelector('.modal-ov.open');
    if (!anyOpen) document.body.classList.remove('modal-open');
  }
}

/**
 * Initialize modal backdrop click-to-close behavior.
 */
export function initModals() {
  document.querySelectorAll('.modal-ov').forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) {
        m.classList.remove('open');
        const anyOpen = document.querySelector('.modal-ov.open');
        if (!anyOpen) document.body.classList.remove('modal-open');
      }
    });
  });
}
