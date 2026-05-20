// ============================================================
// Form Validation Module
// ============================================================

/**
 * Validation rules for sparepart form fields.
 */
const RULES = {
  pjpp: {
    required: true,
    label: 'No. PJPP',
    pattern: /^[\w\/\-\.]+$/,
    patternMsg: 'Format PJPP tidak valid (gunakan huruf, angka, /, -)',
    minLength: 5,
  },
  nama: {
    required: true,
    label: 'Nama Sparepart',
    minLength: 3,
    maxLength: 100,
  },
  nopol: {
    required: true,
    label: 'Nopol Kendaraan',
    pattern: /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}$/i,
    patternMsg: 'Format nopol tidak valid (contoh: B 9308 UXD)',
  },
  cabang: {
    required: true,
    label: 'Cabang',
  },
  kategori: {
    required: true,
    label: 'Kategori',
  },
  kondisi: {
    required: true,
    label: 'Kondisi',
  },
  tanggal_lepas: {
    required: false,
    label: 'Tanggal Lepas',
    validate: (val) => {
      if (!val) return null;
      const d = new Date(val);
      if (isNaN(d.getTime())) return 'Tanggal tidak valid';
      if (d > new Date()) return 'Tanggal tidak boleh di masa depan';
      return null;
    },
  },
  harga: {
    required: true,
    label: 'Harga Jual',
    validate: (val) => {
      const n = parseFloat(val);
      if (isNaN(n) || n <= 0) return 'Harga harus lebih dari 0';
      if (n > 999999999) return 'Harga terlalu besar';
      return null;
    },
  },
  pembeli: {
    required: true,
    label: 'Nama Pembeli',
    minLength: 2,
    maxLength: 100,
  },
};

/**
 * Validate a single field.
 * @returns {string|null} Error message or null if valid.
 */
export function validateField(fieldName, value) {
  const rule = RULES[fieldName];
  if (!rule) return null;

  const val = (value || '').trim();

  if (rule.required && !val) {
    return `${rule.label} wajib diisi`;
  }

  if (!val) return null; // Optional field with no value

  if (rule.minLength && val.length < rule.minLength) {
    return `${rule.label} minimal ${rule.minLength} karakter`;
  }

  if (rule.maxLength && val.length > rule.maxLength) {
    return `${rule.label} maksimal ${rule.maxLength} karakter`;
  }

  if (rule.pattern && !rule.pattern.test(val)) {
    return rule.patternMsg || `${rule.label} format tidak valid`;
  }

  if (rule.validate) {
    const customErr = rule.validate(val);
    if (customErr) return customErr;
  }

  return null;
}

/**
 * Validate multiple fields at once.
 * @param {Object} fields - { fieldName: value }
 * @returns {{ valid: boolean, errors: Object }}
 */
export function validateForm(fields) {
  const errors = {};
  let valid = true;

  for (const [name, value] of Object.entries(fields)) {
    const err = validateField(name, value);
    if (err) {
      errors[name] = err;
      valid = false;
    }
  }

  return { valid, errors };
}

/**
 * Show validation errors on form fields.
 * Adds red border + error text below the field.
 */
export function showFieldErrors(errors, prefix = 'fm') {
  // Clear previous errors
  clearFieldErrors(prefix);

  for (const [field, msg] of Object.entries(errors)) {
    const el = document.getElementById(`${prefix}-${field}`) ||
               document.getElementById(`${prefix}-${field.replace('_', '-')}`);
    if (!el) continue;

    el.style.borderColor = 'var(--red2)';

    const errEl = document.createElement('div');
    errEl.className = 'field-error';
    errEl.style.cssText = 'font-size:10px;color:var(--red2);margin-top:3px;font-weight:500;';
    errEl.textContent = msg;
    el.parentElement.appendChild(errEl);
  }
}

/**
 * Clear all field errors for a form prefix.
 */
export function clearFieldErrors(prefix = 'fm') {
  document.querySelectorAll('.field-error').forEach((el) => el.remove());
  document.querySelectorAll(`[id^="${prefix}-"]`).forEach((el) => {
    if (el.style) el.style.borderColor = '';
  });
}

/**
 * Attach real-time validation to a form field.
 */
export function attachLiveValidation(elementId, fieldName) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.addEventListener('blur', () => {
    const err = validateField(fieldName, el.value);
    // Clear previous error for this field
    const existing = el.parentElement.querySelector('.field-error');
    if (existing) existing.remove();
    el.style.borderColor = '';

    if (err) {
      el.style.borderColor = 'var(--red2)';
      const errEl = document.createElement('div');
      errEl.className = 'field-error';
      errEl.style.cssText = 'font-size:10px;color:var(--red2);margin-top:3px;font-weight:500;';
      errEl.textContent = err;
      el.parentElement.appendChild(errEl);
    }
  });
}
