-- ============================================================
-- BARKAS+ Role-Based Access Control (RBAC)
-- Run AFTER schema.sql
-- ============================================================
-- Roles:
--   admin    → full access, manage users, all cabang
--   operator → CRUD sparepart & orders, own cabang only
--   viewer   → read-only access
-- ============================================================

-- 1. Create user_profiles table to store role + cabang assignment
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'operator', 'viewer')),
  cabang_id UUID REFERENCES cabang(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Everyone can read profiles (needed for UI role checks)
CREATE POLICY "Authenticated users can read profiles"
  ON user_profiles FOR SELECT TO authenticated USING (true);

-- Only admins can modify profiles
CREATE POLICY "Admins can manage profiles"
  ON user_profiles FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Users can update their own name
CREATE POLICY "Users can update own name"
  ON user_profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 2. Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'viewer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop if exists to avoid duplicate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 3. Helper function to get current user's role
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 4. Helper function to get current user's cabang_id
CREATE OR REPLACE FUNCTION get_my_cabang_id()
RETURNS UUID AS $$
  SELECT cabang_id FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- 5. UPDATE RLS POLICIES — Sparepart
-- ============================================================

-- Drop old permissive policies
DROP POLICY IF EXISTS "Authenticated users can read sparepart" ON sparepart;
DROP POLICY IF EXISTS "Authenticated users can insert sparepart" ON sparepart;
DROP POLICY IF EXISTS "Authenticated users can update sparepart" ON sparepart;
DROP POLICY IF EXISTS "Authenticated users can delete sparepart" ON sparepart;

-- READ: everyone authenticated can read (admin/operator see all, viewer sees all too for reporting)
CREATE POLICY "All authenticated can read sparepart"
  ON sparepart FOR SELECT TO authenticated USING (true);

-- INSERT: admin can insert anywhere, operator only for their cabang
CREATE POLICY "Admin and operator can insert sparepart"
  ON sparepart FOR INSERT TO authenticated
  WITH CHECK (
    get_my_role() = 'admin'
    OR (get_my_role() = 'operator' AND cabang_id = get_my_cabang_id())
  );

-- UPDATE: admin can update anywhere, operator only their cabang
CREATE POLICY "Admin and operator can update sparepart"
  ON sparepart FOR UPDATE TO authenticated
  USING (
    get_my_role() = 'admin'
    OR (get_my_role() = 'operator' AND cabang_id = get_my_cabang_id())
  )
  WITH CHECK (
    get_my_role() = 'admin'
    OR (get_my_role() = 'operator' AND cabang_id = get_my_cabang_id())
  );

-- DELETE: admin only
CREATE POLICY "Only admin can delete sparepart"
  ON sparepart FOR DELETE TO authenticated
  USING (get_my_role() = 'admin');

-- ============================================================
-- 6. UPDATE RLS POLICIES — Order Jual
-- ============================================================

DROP POLICY IF EXISTS "Authenticated users can read order_jual" ON order_jual;
DROP POLICY IF EXISTS "Authenticated users can insert order_jual" ON order_jual;
DROP POLICY IF EXISTS "Authenticated users can update order_jual" ON order_jual;

-- READ: all authenticated
CREATE POLICY "All authenticated can read orders"
  ON order_jual FOR SELECT TO authenticated USING (true);

-- INSERT: admin and operator
CREATE POLICY "Admin and operator can create orders"
  ON order_jual FOR INSERT TO authenticated
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

-- UPDATE: admin can update any, operator can update own orders
CREATE POLICY "Admin and operator can update orders"
  ON order_jual FOR UPDATE TO authenticated
  USING (
    get_my_role() = 'admin'
    OR (get_my_role() = 'operator' AND created_by = auth.uid())
  )
  WITH CHECK (
    get_my_role() = 'admin'
    OR (get_my_role() = 'operator' AND created_by = auth.uid())
  );

-- ============================================================
-- 7. UPDATE RLS POLICIES — Kendaraan
-- ============================================================

DROP POLICY IF EXISTS "Authenticated users can read kendaraan" ON kendaraan;
DROP POLICY IF EXISTS "Authenticated users can insert kendaraan" ON kendaraan;

CREATE POLICY "All authenticated can read kendaraan"
  ON kendaraan FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin and operator can insert kendaraan"
  ON kendaraan FOR INSERT TO authenticated
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

-- ============================================================
-- 8. View for user profile with cabang name
-- ============================================================

CREATE OR REPLACE VIEW v_user_profile AS
SELECT
  up.id,
  up.email,
  up.full_name,
  up.role,
  up.cabang_id,
  c.nama AS cabang_nama
FROM user_profiles up
LEFT JOIN cabang c ON up.cabang_id = c.id;
