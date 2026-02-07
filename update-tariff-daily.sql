-- ==========================================
-- UPDATE TARIFF PER HARI (Daily Tariff)
-- ==========================================
-- Ubah tarif sesuai kebutuhan:
-- MOBIL: 20.000/hari
-- MOTOR: 10.000/hari
-- TRUCK: 30.000/hari

USE parkir_db;

-- Update existing tariff records
UPDATE tb_tarif SET tarif_per_hari = 20000 WHERE jenis_kendaraan = 'MOBIL';
UPDATE tb_tarif SET tarif_per_hari = 10000 WHERE jenis_kendaraan = 'MOTOR';
UPDATE tb_tarif SET tarif_per_hari = 30000 WHERE jenis_kendaraan = 'TRUCK';

-- Verify the updates
SELECT * FROM tb_tarif;

-- ==========================================
-- INFO: Cara Pemakaian
-- ==========================================
-- 1. Ketika kendaraan masuk: POST /api/transaction
--    {
--      "no_plat": "B1234ABC",
--      "jenis_kendaraan": "MOBIL",
--      "area": "Area A",
--      "waktu_masuk": "2025-02-05 10:00:00"
--    }
--
-- 2. Ketika kendaraan keluar: PUT /api/transaction/{id}
--    {
--      "waktu_keluar": "2025-02-05 14:00:00",
--      "metode_pembayaran": "CASH"
--    }
--
-- Sistem akan otomatis menghitung harga berdasarkan:
-- - Durasi parkir
-- - Jenis kendaraan
-- - Tarif per hari dari database
--
-- Contoh: MOBIL masuk jam 10:00, keluar jam 14:00 (4 jam)
-- Durasi = 4 jam / 24 jam = 0.167 hari (dibulatkan minimum 1 hari)
-- Biaya = 1 hari × 20.000 = 20.000
