import { supabase } from './supabase.js';
import { isDemoMode } from './demo.js';

// ============================================================
// RBAC — Role-Based Access Control (client-side)
// ============================================================

let _profile = null;

const DEMO_PROFILE = {
  id: 'demo-user',
  email: 'admin@demo.local',
  full_name: 'Admin Demo',
  role: 'admin',
  cabang_id: null,
  cabang_nama: null,
};

/**
 * Fetch current user's profile (role, cabang, name).
 * Caches result for the session.
 */
export async function getMyProfile() {
  if (_profile) return _profile;
  if (isDemoMode) { _profile = DEMO_PROFILE; return _profile; }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('v_user_profile')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.warn('[RBAC] Could not fetch profile:', error.message);
    // Fallback: assume viewer
    return { id: user.id, email: user.email, full_name: user.email, role: 'viewer', cabang_id: null, cabang_nama: null };
  }

  _profile = data;
  return _profile;
}

/**
 * Clear cached profile (call on logout).
 */
export function clearProfileCache() {
  _profile = null;
}

/**
 * Check if current user has a specific role.
 */
export async function hasRole(role) {
  const profile = await getMyProfile();
  return profile?.role === role;
}

/**
 * Check if current user can perform an action.
 */
export async function can(action) {
  const profile = await getMyProfile();
  if (!profile) return false;

  const { role } = profile;

  switch (action) {
    case 'create_sparepart':
    case 'create_order':
      return role === 'admin' || role === 'operator';

    case 'edit_sparepart':
      return role === 'admin' || role === 'operator';

    case 'delete_sparepart':
      return role === 'admin';

    case 'approve_order':
      return role === 'admin';

    case 'manage_users':
      return role === 'admin';

    case 'export_data':
      return true; // all roles can export

    case 'view_data':
      return true; // all roles can view

    default:
      return false;
  }
}

/**
 * Apply role-based UI visibility.
 * Hides elements with [data-require-role] that don't match current role.
 * Hides elements with [data-require-action] that user can't perform.
 */
export async function applyRoleUI() {
  const profile = await getMyProfile();
  if (!profile) return;

  // Role-based visibility
  document.querySelectorAll('[data-require-role]').forEach((el) => {
    const requiredRoles = el.dataset.requireRole.split(',');
    if (!requiredRoles.includes(profile.role)) {
      el.style.display = 'none';
    } else {
      el.style.display = '';
    }
  });

  // Action-based visibility
  const actionEls = document.querySelectorAll('[data-require-action]');
  for (const el of actionEls) {
    const allowed = await can(el.dataset.requireAction);
    el.style.display = allowed ? '' : 'none';
  }

  // Show user info in sidebar if element exists
  const userInfoEl = document.getElementById('sb-user-info');
  if (userInfoEl) {
    const roleBadge = {
      admin: '<span style="color:#4ADE80;">Admin</span>',
      operator: '<span style="color:#60A5FA;">Operator</span>',
      viewer: '<span style="color:var(--text4);">Viewer</span>',
    };
    userInfoEl.innerHTML = `
      <div style="font-size:11px;color:rgba(255,255,255,.7);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${profile.full_name || profile.email}</div>
      <div style="font-size:9px;margin-top:2px;">${roleBadge[profile.role] || profile.role}${profile.cabang_nama ? ` · ${profile.cabang_nama}` : ''}</div>
    `;
  }
}
