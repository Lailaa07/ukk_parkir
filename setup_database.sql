-- ==========================================
-- DATABASE SETUP UNTUK SISTEM PARKIR
-- ==========================================
-- Run semua query ini di phpMyAdmin

-- 1. CREATE DATABASE
CREATE DATABASE IF NOT EXISTS parkir_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parkir_db;

-- 2. CREATE TABLES
-- Table: tb_user
CREATE TABLE IF NOT EXISTS tb_user (
  id_user INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nama_lengkap VARCHAR(100) NOT NULL,
  role ENUM('ADMIN', 'PETUGAS', 'OWNER') NOT NULL DEFAULT 'PETUGAS',
  status_aktif TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: tb_tarif
CREATE TABLE IF NOT EXISTS tb_tarif (
  id_tarif INT PRIMARY KEY AUTO_INCREMENT,
  jenis_kendaraan ENUM('MOBIL', 'MOTOR', 'TRUCK') NOT NULL,
  tarif_per_jam DECIMAL(10, 2) NOT NULL,
  tarif_per_hari DECIMAL(10, 2) NOT NULL,
  keterangan VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_jenis (jenis_kendaraan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: tb_area_parkir
CREATE TABLE IF NOT EXISTS tb_area_parkir (
  id_area INT PRIMARY KEY AUTO_INCREMENT,
  nama_area VARCHAR(100) NOT NULL UNIQUE,
  kapasitas INT NOT NULL,
  tersedia INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_nama (nama_area)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: tb_kendaraan
CREATE TABLE IF NOT EXISTS tb_kendaraan (
  id_kendaraan INT PRIMARY KEY AUTO_INCREMENT,
  no_plat VARCHAR(20) UNIQUE NOT NULL,
  jenis_kendaraan ENUM('MOBIL', 'MOTOR', 'TRUCK') NOT NULL,
  warna VARCHAR(50),
  pemilik VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_plat (no_plat),
  INDEX idx_jenis (jenis_kendaraan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: tb_transaksi
CREATE TABLE IF NOT EXISTS tb_transaksi (
  id_transaksi INT PRIMARY KEY AUTO_INCREMENT,
  no_plat VARCHAR(20) NOT NULL,
  jenis_kendaraan ENUM('MOBIL', 'MOTOR', 'TRUCK') NOT NULL,
  area VARCHAR(100),
  waktu_masuk DATETIME NOT NULL,
  waktu_keluar DATETIME NULL,
  durasi_jam DECIMAL(5, 2),
  biaya_parkir DECIMAL(10, 2),
  metode_pembayaran VARCHAR(50),
  uang_diberikan DECIMAL(10, 2),
  kembalian DECIMAL(10, 2),
  no_referensi VARCHAR(20),
  status ENUM('MASUK', 'KELUAR') DEFAULT 'MASUK',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_plat (no_plat),
  INDEX idx_waktu_masuk (waktu_masuk),
  INDEX idx_referensi (no_referensi),
  FOREIGN KEY (no_plat) REFERENCES tb_kendaraan(no_plat) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: tb_log_aktivitas
CREATE TABLE IF NOT EXISTS tb_log_aktivitas (
  id_log INT PRIMARY KEY AUTO_INCREMENT,
  id_user INT NOT NULL,
  aktivitas VARCHAR(255) NOT NULL,
  waktu DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (id_user),
  INDEX idx_waktu (waktu),
  FOREIGN KEY (id_user) REFERENCES tb_user(id_user) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- INSERT SAMPLE DATA
-- ==========================================

-- Insert Users (password: password123)
-- Note: Backend harus hash password dengan bcryptjs
-- Contoh bcryptjs hash: password123 = $2b$10$aI/7.0rjJiBuLmg8ZmVpxeKAhZvJdhc6HEVXDJIm6DzBT6k3zOWQm
INSERT INTO tb_user (username, password, nama_lengkap, role) VALUES
('admin', '$2b$10$aI/7.0rjJiBuLmg8ZmVpxeKAhZvJdhc6HEVXDJIm6DzBT6k3zOWQm', 'Admin Parkir', 'ADMIN'),
('petugas', '$2b$10$aI/7.0rjJiBuLmg8ZmVpxeKAhZvJdhc6HEVXDJIm6DzBT6k3zOWQm', 'Petugas Parkir', 'PETUGAS'),
('owner', '$2b$10$aI/7.0rjJiBuLmg8ZmVpxeKAhZvJdhc6HEVXDJIm6DzBT6k3zOWQm', 'Owner Parkir', 'OWNER');

-- Insert Tariff
INSERT INTO tb_tarif (jenis_kendaraan, tarif_per_jam, tarif_per_hari, keterangan) VALUES
('MOBIL', 5000, 50000, 'Tarif untuk mobil'),
('MOTOR', 2000, 20000, 'Tarif untuk motor'),
('TRUCK', 10000, 100000, 'Tarif untuk truck');

-- Insert Areas
INSERT INTO tb_area_parkir (nama_area, kapasitas, tersedia) VALUES
('Area A', 50, 50),
('Area B', 30, 30),
('Area C', 20, 20),
('Area D', 40, 40);

-- Insert Sample Vehicles
INSERT INTO tb_kendaraan (no_plat, jenis_kendaraan, warna, pemilik) VALUES
('B 1234 ABC', 'MOBIL', 'Putih', 'Budi Santoso'),
('B 5678 DEF', 'MOTOR', 'Hitam', 'Andi Wijaya'),
('B 9012 GHI', 'TRUCK', 'Merah', 'PT. Logistik Jaya'),
('B 3456 JKL', 'MOBIL', 'Biru', 'Siti Nurhaliza'),
('B 7890 MNO', 'MOTOR', 'Silver', 'Rudi Hartono');

-- ==========================================
-- VERIFY DATA
-- ==========================================
SELECT 'Users' as table_name, COUNT(*) as count FROM tb_user
UNION ALL
SELECT 'Tarif', COUNT(*) FROM tb_tarif
UNION ALL
SELECT 'Area', COUNT(*) FROM tb_area_parkir
UNION ALL
SELECT 'Kendaraan', COUNT(*) FROM tb_kendaraan;

-- ==========================================
-- JIKA INGIN RESET DATA
-- ==========================================
-- DROP DATABASE parkir_db;
-- DROP TABLE tb_log_aktivitas;
-- DROP TABLE tb_transaksi;
-- DROP TABLE tb_kendaraan;
-- DROP TABLE tb_area_parkir;
-- DROP TABLE tb_tarif;
-- DROP TABLE tb_user;
