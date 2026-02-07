-- ==========================================
-- UPDATE TARIF UNTUK SISTEM PARKIR
-- ==========================================
-- Update tarif menjadi: MOBIL 20.000, MOTOR 10.000, TRUCK 30.000 per hari

USE parkir_db;

-- Update atau insert tarif baru
UPDATE tb_tarif SET tarif_per_hari = 20000, tarif_per_jam = 833 WHERE jenis_kendaraan = 'MOBIL';
UPDATE tb_tarif SET tarif_per_hari = 10000, tarif_per_jam = 417 WHERE jenis_kendaraan = 'MOTOR';
UPDATE tb_tarif SET tarif_per_hari = 30000, tarif_per_jam = 1250 WHERE jenis_kendaraan = 'TRUCK';

-- Jika tabel kosong atau data belum ada, gunakan INSERT IGNORE
INSERT IGNORE INTO tb_tarif (jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan) VALUES
('MOBIL', 833, 20000, 'Tarif mobil: Rp 20.000 per hari'),
('MOTOR', 417, 10000, 'Tarif motor: Rp 10.000 per hari'),
('TRUCK', 1250, 30000, 'Tarif truck: Rp 30.000 per hari');

-- Verify data
SELECT * FROM tb_tarif WHERE jenis_kendaraan IN ('MOBIL', 'MOTOR', 'TRUCK');
