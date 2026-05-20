-- ============================================================
-- BARKAS+ Database Schema for Supabase (PostgreSQL)
-- Pendataan Sparepart Ex-Service INDOPAKET 2026
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── CABANG ──
CREATE TABLE cabang (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nama TEXT NOT NULL UNIQUE,
  alamat TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ── KENDARAAN ──
CREATE TABLE kendaraan (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nopol TEXT NOT NULL,
  jenis_short TEXT NOT NULL,          -- CDE, CDD, BV, L300
  jenis_long TEXT NOT NULL,           -- ENGKEL, DOUBLE, BLIND VAN, L300
  cabang_id UUID REFERENCES cabang(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(nopol)
);

-- ── SPAREPART ──
CREATE TABLE sparepart (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pjpp TEXT NOT NULL,                 -- Nomor PJPP referensi
  nama TEXT NOT NULL,                 -- Nama sparepart
  kategori TEXT NOT NULL,             -- Ban, Filter & Oli, Rem & Kampas, Transmisi, Mesin, Elektrikal, Others
  kondisi TEXT NOT NULL DEFAULT 'RUSAK' CHECK (kondisi IN ('LAYAK JUAL', 'RUSAK')),
  tanggal_lepas DATE,                 -- Tanggal lepas dari kendaraan
  lokasi_simpan TEXT,                 -- Lokasi penyimpanan fisik
  keterangan TEXT,                    -- Catatan tambahan
  kendaraan_id UUID REFERENCES kendaraan(id) ON DELETE SET NULL,
  cabang_id UUID REFERENCES cabang(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── ORDER JUAL ──
CREATE TABLE order_jual (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sparepart_id UUID NOT NULL REFERENCES sparepart(id) ON DELETE CASCADE,
  pembeli TEXT NOT NULL,
  tipe_pembeli TEXT DEFAULT 'Pelanggan Umum' CHECK (tipe_pembeli IN ('Pelanggan Umum', 'Mitra Bengkel', 'Internal')),
  harga NUMERIC(12,0) NOT NULL CHECK (harga > 0),
  status TEXT DEFAULT 'Approval' CHECK (status IN ('Approval', 'Terjual', 'Batal')),
  tanggal DATE DEFAULT CURRENT_DATE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── AUDIT LOG ──
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_sparepart_cabang ON sparepart(cabang_id);
CREATE INDEX idx_sparepart_kondisi ON sparepart(kondisi);
CREATE INDEX idx_sparepart_kategori ON sparepart(kategori);
CREATE INDEX idx_sparepart_kendaraan ON sparepart(kendaraan_id);
CREATE INDEX idx_sparepart_pjpp ON sparepart(pjpp);
CREATE INDEX idx_order_jual_status ON order_jual(status);
CREATE INDEX idx_order_jual_sparepart ON order_jual(sparepart_id);
CREATE INDEX idx_kendaraan_nopol ON kendaraan(nopol);
CREATE INDEX idx_audit_log_table ON audit_log(table_name, record_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE cabang ENABLE ROW LEVEL SECURITY;
ALTER TABLE kendaraan ENABLE ROW LEVEL SECURITY;
ALTER TABLE sparepart ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_jual ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Policy: authenticated users can read all data
CREATE POLICY "Authenticated users can read cabang"
  ON cabang FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read kendaraan"
  ON kendaraan FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read sparepart"
  ON sparepart FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read order_jual"
  ON order_jual FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can read audit_log"
  ON audit_log FOR SELECT TO authenticated USING (true);

-- Policy: authenticated users can insert
CREATE POLICY "Authenticated users can insert sparepart"
  ON sparepart FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can insert kendaraan"
  ON kendaraan FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can insert order_jual"
  ON order_jual FOR INSERT TO authenticated WITH CHECK (true);

-- Policy: authenticated users can update
CREATE POLICY "Authenticated users can update sparepart"
  ON sparepart FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can update order_jual"
  ON order_jual FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Policy: authenticated users can delete sparepart
CREATE POLICY "Authenticated users can delete sparepart"
  ON sparepart FOR DELETE TO authenticated USING (true);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sparepart_updated_at
  BEFORE UPDATE ON sparepart
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_order_jual_updated_at
  BEFORE UPDATE ON order_jual
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Audit log trigger
CREATE OR REPLACE FUNCTION log_audit()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO audit_log (table_name, record_id, action, new_data, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), auth.uid());
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_log (table_name, record_id, action, old_data, new_data, user_id)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), auth.uid());
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO audit_log (table_name, record_id, action, old_data, user_id)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), auth.uid());
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_sparepart_audit
  AFTER INSERT OR UPDATE OR DELETE ON sparepart
  FOR EACH ROW EXECUTE FUNCTION log_audit();

CREATE TRIGGER trg_order_jual_audit
  AFTER INSERT OR UPDATE OR DELETE ON order_jual
  FOR EACH ROW EXECUTE FUNCTION log_audit();

-- ============================================================
-- VIEWS (for dashboard queries)
-- ============================================================

CREATE OR REPLACE VIEW v_sparepart_detail AS
SELECT
  s.id,
  s.pjpp,
  s.nama,
  s.kategori,
  s.kondisi,
  s.tanggal_lepas,
  s.lokasi_simpan,
  s.keterangan,
  s.created_at,
  s.updated_at,
  k.nopol,
  k.jenis_short,
  k.jenis_long,
  c.nama AS cabang_nama
FROM sparepart s
LEFT JOIN kendaraan k ON s.kendaraan_id = k.id
LEFT JOIN cabang c ON s.cabang_id = c.id;

CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT
  COUNT(*) AS total,
  COUNT(*) FILTER (WHERE kondisi = 'LAYAK JUAL') AS layak_jual,
  COUNT(*) FILTER (WHERE kondisi = 'RUSAK') AS rusak,
  COUNT(DISTINCT cabang_id) AS cabang_count,
  COUNT(DISTINCT kendaraan_id) AS kendaraan_count
FROM sparepart;
