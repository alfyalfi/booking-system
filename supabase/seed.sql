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
