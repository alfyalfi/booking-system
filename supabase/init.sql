-- Alzafa Booking System — Full Init
-- Paste this entire file into Supabase SQL Editor and click Run
-- https://supabase.com/dashboard/project/bieajvtukrrtrlzlxvsj/sql/new

-- Alzafa Booking System Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom types
CREATE TYPE user_role AS ENUM ('consumer', 'marketing', 'accounting', 'spv');
CREATE TYPE unit_status AS ENUM ('available', 'booked', 'sold');
CREATE TYPE booking_status AS ENUM (
  'draft', 'pending_payment', 'payment_submitted', 'payment_verified',
  'documents_pending', 'documents_verified', 'construction', 'ready_akad', 'akad_done', 'cancelled'
);
CREATE TYPE payment_method AS ENUM ('bank_transfer', 'qris');
CREATE TYPE payment_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE document_status AS ENUM ('pending', 'submitted', 'verified', 'rejected');
CREATE TYPE lead_status AS ENUM ('new', 'contacted', 'interested', 'booking', 'converted', 'lost');

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'consumer',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Housing / Perumahan
CREATE TABLE housings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  location TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Blocks
CREATE TABLE blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  housing_id UUID NOT NULL REFERENCES housings(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  total_units INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Units
CREATE TABLE units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  block_id UUID NOT NULL REFERENCES blocks(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL,
  unit_type TEXT NOT NULL,
  price BIGINT NOT NULL,
  status unit_status NOT NULL DEFAULT 'available',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(block_id, unit_number)
);

-- Leads (Marketing)
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  marketing_id UUID NOT NULL REFERENCES profiles(id),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  status lead_status NOT NULL DEFAULT 'new',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bookings
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  consumer_id UUID NOT NULL REFERENCES profiles(id),
  unit_id UUID NOT NULL REFERENCES units(id),
  marketing_id UUID REFERENCES profiles(id),
  lead_id UUID REFERENCES leads(id),
  status booking_status NOT NULL DEFAULT 'draft',
  booking_fee BIGINT NOT NULL DEFAULT 5000000,
  dp_amount BIGINT NOT NULL,
  akad_fee BIGINT NOT NULL DEFAULT 2500000,
  notary_fee BIGINT NOT NULL DEFAULT 1500000,
  admin_fee BIGINT NOT NULL DEFAULT 500000,
  total_price BIGINT NOT NULL,
  construction_progress INTEGER NOT NULL DEFAULT 0 CHECK (construction_progress >= 0 AND construction_progress <= 100),
  notes TEXT,
  akad_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,
  method payment_method NOT NULL,
  proof_url TEXT,
  status payment_status NOT NULL DEFAULT 'pending',
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Document types reference
CREATE TABLE document_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_required BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Documents
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  document_type_id UUID NOT NULL REFERENCES document_types(id),
  file_url TEXT,
  status document_status NOT NULL DEFAULT 'pending',
  uploaded_by UUID REFERENCES profiles(id),
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(booking_id, document_type_id)
);

-- Construction progress log
CREATE TABLE construction_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL CHECK (progress >= 0 AND progress <= 100),
  description TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_units_status ON units(status);
CREATE INDEX idx_bookings_consumer ON bookings(consumer_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_documents_booking ON documents(booking_id);
CREATE INDEX idx_leads_marketing ON leads(marketing_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER leads_updated_at BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER documents_updated_at BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assigned_role public.user_role;
  meta_role TEXT;
BEGIN
  meta_role := NEW.raw_user_meta_data->>'role';

  IF meta_role IN ('consumer', 'marketing', 'accounting', 'spv') THEN
    assigned_role := meta_role::public.user_role;
  ELSE
    assigned_role := 'consumer';
  END IF;

  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone',
    assigned_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT ALL ON public.profiles TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Deactivate consumer after akad done
CREATE OR REPLACE FUNCTION handle_akad_done()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'akad_done' AND OLD.status != 'akad_done' THEN
    UPDATE profiles SET is_active = false WHERE id = NEW.consumer_id;
    UPDATE units SET status = 'sold' WHERE id = NEW.unit_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_akad_done
  AFTER UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION handle_akad_done();

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE housings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE construction_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read own, staff read all
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Staff can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('marketing', 'accounting', 'spv'))
);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Public read for housing data
CREATE POLICY "Anyone can view housings" ON housings FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view blocks" ON blocks FOR SELECT USING (true);
CREATE POLICY "Anyone can view units" ON units FOR SELECT USING (true);
CREATE POLICY "Anyone can view document types" ON document_types FOR SELECT USING (true);

-- Leads: marketing owns their leads, staff can view all
CREATE POLICY "Marketing manages own leads" ON leads FOR ALL USING (
  marketing_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('spv', 'accounting'))
);

-- Bookings policies
CREATE POLICY "Consumers view own bookings" ON bookings FOR SELECT USING (consumer_id = auth.uid());
CREATE POLICY "Staff view all bookings" ON bookings FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('marketing', 'accounting', 'spv'))
);
CREATE POLICY "Consumers create bookings" ON bookings FOR INSERT WITH CHECK (consumer_id = auth.uid());
CREATE POLICY "Consumers update own draft bookings" ON bookings FOR UPDATE USING (
  consumer_id = auth.uid() OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('marketing', 'accounting', 'spv'))
);

-- Payments
CREATE POLICY "View payments for own bookings" ON payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM bookings WHERE bookings.id = payments.booking_id AND (
    bookings.consumer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('accounting', 'spv', 'marketing'))
  ))
);
CREATE POLICY "Consumers submit payments" ON payments FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM bookings WHERE bookings.id = booking_id AND bookings.consumer_id = auth.uid())
);
CREATE POLICY "Accounting verifies payments" ON payments FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('accounting', 'spv'))
);

-- Documents
CREATE POLICY "View documents for own bookings" ON documents FOR SELECT USING (
  EXISTS (SELECT 1 FROM bookings WHERE bookings.id = documents.booking_id AND (
    bookings.consumer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('marketing', 'spv', 'accounting'))
  ))
);
CREATE POLICY "Upload documents" ON documents FOR ALL USING (
  EXISTS (SELECT 1 FROM bookings WHERE bookings.id = documents.booking_id AND (
    bookings.consumer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('marketing', 'spv'))
  ))
);

-- Construction logs
CREATE POLICY "View construction logs" ON construction_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM bookings WHERE bookings.id = construction_logs.booking_id AND (
    bookings.consumer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('marketing', 'spv', 'accounting'))
  ))
);

-- Storage buckets (run separately in Supabase dashboard or via API)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('payment-proofs', 'payment-proofs', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);


-- ========== SEED DATA ==========

-- Seed data for Alzafa Residence Tahap 3
-- Run after schema.sql

-- Document types
INSERT INTO document_types (code, name, description, is_required, sort_order) VALUES
  ('ktp', 'KTP', 'Kartu Tanda Penduduk pemohon & pasangan', true, 1),
  ('kk', 'Kartu Keluarga', 'Kartu Keluarga terbaru', true, 2),
  ('npwp', 'NPWP', 'Nomor Pokok Wajib Pajak', true, 3),
  ('slip_gaji', 'Slip Gaji', 'Slip gaji 3 bulan terakhir', true, 4),
  ('rekening_koran', 'Rekening Koran', 'Rekening koran 3 bulan terakhir', true, 5),
  ('buku_nikah', 'Buku Nikah', 'Buku nikah / akta cerai (jika ada)', true, 6),
  ('pernyataan', 'Surat Pernyataan', 'Surat pernyataan kesanggupan bayar', true, 7),
  ('bpjs', 'BPJS Ketenagakerjaan', 'Kartu BPJS Ketenagakerjaan', false, 8),
  ('sk_kerja', 'SK Kerja', 'Surat Keputusan / kontrak kerja', false, 9);

-- Housing
INSERT INTO housings (id, name, description, location, image_url) VALUES
  ('a0000000-0000-0000-0000-000000000001',
   'Alzafa Residence Tahap 3',
   'Perumahan subsidi berkualitas dengan fasilitas lengkap. Lokasi strategis dekat pusat kota dengan akses mudah ke berbagai fasilitas umum.',
   'Jl. Alzafa Raya No. 123, Bekasi, Jawa Barat',
   '/images/alzafa-residence.jpg');

-- Blocks
INSERT INTO blocks (id, housing_id, name, total_units) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Blok A', 20),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Blok B', 20),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Blok C', 16),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Blok D', 16);

-- Units - Blok A (Type 36)
INSERT INTO units (block_id, unit_number, unit_type, price, status) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'A-01', 'Type 36', 156000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-02', 'Type 36', 156000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-03', 'Type 36', 156000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-04', 'Type 36', 156000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-05', 'Type 36', 156000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-06', 'Type 36', 158000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-07', 'Type 36', 158000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-08', 'Type 36', 158000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-09', 'Type 36', 158000000, 'available'),
  ('b0000000-0000-0000-0000-000000000001', 'A-10', 'Type 36', 158000000, 'available');

-- Units - Blok B (Type 45)
INSERT INTO units (block_id, unit_number, unit_type, price, status) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'B-01', 'Type 45', 198000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-02', 'Type 45', 198000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-03', 'Type 45', 198000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-04', 'Type 45', 198000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-05', 'Type 45', 200000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-06', 'Type 45', 200000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-07', 'Type 45', 200000000, 'available'),
  ('b0000000-0000-0000-0000-000000000002', 'B-08', 'Type 45', 200000000, 'available');

-- Units - Blok C (Type 60)
INSERT INTO units (block_id, unit_number, unit_type, price, status) VALUES
  ('b0000000-0000-0000-0000-000000000003', 'C-01', 'Type 60', 265000000, 'available'),
  ('b0000000-0000-0000-0000-000000000003', 'C-02', 'Type 60', 265000000, 'available'),
  ('b0000000-0000-0000-0000-000000000003', 'C-03', 'Type 60', 265000000, 'available'),
  ('b0000000-0000-0000-0000-000000000003', 'C-04', 'Type 60', 268000000, 'available'),
  ('b0000000-0000-0000-0000-000000000003', 'C-05', 'Type 60', 268000000, 'available'),
  ('b0000000-0000-0000-0000-000000000003', 'C-06', 'Type 60', 268000000, 'available');

-- Units - Blok D (Type 60 Premium)
INSERT INTO units (block_id, unit_number, unit_type, price, status) VALUES
  ('b0000000-0000-0000-0000-000000000004', 'D-01', 'Type 60 Premium', 285000000, 'available'),
  ('b0000000-0000-0000-0000-000000000004', 'D-02', 'Type 60 Premium', 285000000, 'available'),
  ('b0000000-0000-0000-0000-000000000004', 'D-03', 'Type 60 Premium', 288000000, 'available'),
  ('b0000000-0000-0000-0000-000000000004', 'D-04', 'Type 60 Premium', 288000000, 'available'),
  ('b0000000-0000-0000-0000-000000000004', 'D-05', 'Type 60 Premium', 290000000, 'available'),
  ('b0000000-0000-0000-0000-000000000004', 'D-06', 'Type 60 Premium', 290000000, 'available');

-- Note: Staff users should be created via Supabase Auth dashboard
-- with metadata: { "full_name": "...", "role": "marketing|accounting|spv" }
-- Example staff accounts to create manually:
-- marketing@alzafa.com / role: marketing
-- accounting@alzafa.com / role: accounting
-- spv@alzafa.com / role: spv


-- ========== STORAGE POLICIES ==========

-- Storage policies for payment-proofs and documents buckets

-- Payment proofs: consumers upload, staff read
CREATE POLICY "Consumers upload payment proofs"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'payment-proofs');

CREATE POLICY "Users view payment proofs"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'payment-proofs');

-- Documents: consumers and staff upload/read
CREATE POLICY "Users upload documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents');

CREATE POLICY "Users view documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'documents');

CREATE POLICY "Users update documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'documents');

