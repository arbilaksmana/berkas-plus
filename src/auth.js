import { supabase } from './supabase.js';
import { isDemoMode } from './demo.js';

// ============================================================
// AUTH MODULE — Supabase Auth with email/password
// Demo mode bypasses all auth.
// ============================================================

const DEMO_USER = { id: 'demo-user', email: 'admin@demo.local', user_metadata: { full_name: 'Admin Demo' } };

/**
 * Get current session user (or null).
 */
export async function getCurrentUser() {
  if (isDemoMode) return DEMO_USER;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/**
 * Sign in with email + password.
 */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data.user;
}

/**
 * Sign up a new user.
 */
export async function signUp(email, password, metadata = {}) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata, // e.g. { full_name: 'Admin', cabang: 'IGR CIPUTAT' }
    },
  });

  if (error) throw error;
  return data.user;
}

/**
 * Sign out.
 */
export async function signOut() {
  if (isDemoMode) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Listen to auth state changes.
 * Returns unsubscribe function.
 */
export function onAuthStateChange(callback) {
  if (isDemoMode) return () => {};
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      callback(event, session?.user || null);
    }
  );
  return () => subscription.unsubscribe();
}

/**
 * Render login page into container.
 */
export function renderLoginPage(container, onSuccess) {
  container.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:var(--bg);padding:20px;">
      <div style="background:var(--surface);border-radius:var(--r3);box-shadow:var(--sh3);padding:40px 36px;width:100%;max-width:380px;">
        <div style="text-align:center;margin-bottom:28px;">
          <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,var(--blue2),var(--blue));display:inline-flex;align-items:center;justify-content:center;font-family:var(--head);font-size:18px;font-weight:800;color:#fff;margin-bottom:12px;">SX</div>
          <h1 style="font-family:var(--head);font-size:22px;font-weight:800;color:var(--navy);margin-bottom:4px;">BARKAS+</h1>
          <p style="font-size:12px;color:var(--text3);">Pendataan Sparepart Ex-Service INDOPAKET 2026</p>
        </div>
        <form id="login-form">
          <div style="margin-bottom:14px;">
            <label style="font-size:11px;font-weight:600;color:var(--text2);display:block;margin-bottom:5px;">Email</label>
            <input type="email" id="login-email" class="fctl" placeholder="admin@indopaket.co.id" required>
          </div>
          <div style="margin-bottom:20px;">
            <label style="font-size:11px;font-weight:600;color:var(--text2);display:block;margin-bottom:5px;">Password</label>
            <input type="password" id="login-password" class="fctl" placeholder="••••••••" required>
          </div>
          <div id="login-error" style="display:none;background:var(--red3);color:var(--red);font-size:11.5px;padding:9px 12px;border-radius:var(--r);margin-bottom:14px;font-weight:500;"></div>
          <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center;height:40px;font-size:13px;">
            Masuk
          </button>
        </form>
        <p style="text-align:center;font-size:10.5px;color:var(--text4);margin-top:20px;">
          © 2026 BARKAS+ · INDOPAKET
        </p>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const errorEl = document.getElementById('login-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.style.display = 'none';

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
      const user = await signIn(email, password);
      onSuccess(user);
    } catch (err) {
      errorEl.textContent = err.message === 'Invalid login credentials'
        ? 'Email atau password salah'
        : err.message;
      errorEl.style.display = 'block';
    }
  });
}
