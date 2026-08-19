-- ======================================================================
-- Database Schema: Casa Nawasena 17Fest 2026
-- Sistem Pendaftaran Lomba Kemerdekaan RI
-- Cocok untuk diimport ke phpMyAdmin InfinityFree / MySQL / MariaDB
-- ======================================================================

CREATE DATABASE IF NOT EXISTS `casa17fest_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `casa17fest_db`;

-- --------------------------------------------------------
-- Struktur Tabel `peserta`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `peserta` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `kode_registrasi` VARCHAR(20) NOT NULL UNIQUE,
  `nama` VARCHAR(100) NOT NULL,
  `unit` VARCHAR(100) NOT NULL,
  `lomba_tepung_karet` ENUM('Bersedia','Tidak Bersedia') NOT NULL DEFAULT 'Tidak Bersedia',
  `lomba_estafet_air` ENUM('Bersedia','Tidak Bersedia') NOT NULL DEFAULT 'Tidak Bersedia',
  `lomba_tepung_kerdus` ENUM('Bersedia','Tidak Bersedia') NOT NULL DEFAULT 'Tidak Bersedia',
  `status_checkin` ENUM('Belum','Sudah') NOT NULL DEFAULT 'Belum',
  `waktu_checkin` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX (`kode_registrasi`),
  INDEX (`status_checkin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Struktur Tabel `admin` (Opsional jika menyimpan admin di DB)
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `admin` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Data Sampel / Default Admin Password
-- Password default admin: admin17fest
-- --------------------------------------------------------

INSERT INTO `admin` (`username`, `password_hash`) VALUES
('admin', '$2y$10$f3NqG3x7z02rE3lS1E2vOe12k4xP8XyZ9Q4u/6n2e1s89qW1e2m3O')
ON DUPLICATE KEY UPDATE `username`=`username`;

-- Sample Data Peserta Uji Coba
INSERT INTO `peserta` (`kode_registrasi`, `nama`, `unit`, `lomba_tepung_karet`, `lomba_estafet_air`, `lomba_tepung_kerdus`, `status_checkin`, `waktu_checkin`) VALUES
('HUTRI-A1B2C3', 'Budi Santoso', 'Unit 102', 'Bersedia', 'Bersedia', 'Tidak Bersedia', 'Sudah', '2026-08-25 08:30:00'),
('HUTRI-X9Y8Z7', 'Siti Rahma', 'Unit 305', 'Bersedia', 'Tidak Bersedia', 'Bersedia', 'Belum', NULL),
('HUTRI-C4D5E6', 'Agus Setiawan', 'Unit 201', 'Tidak Bersedia', 'Bersedia', 'Bersedia', 'Belum', NULL);
