import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export async function downloadPhpZipPackage() {
  const zip = new JSZip();

  // Root PHP Files
  zip.file('config.php', `<?php
/**
 * Konfigurasi Database dan Aplikasi
 * Kenal Sebelum Kenal Banget Vol. II: Casa Nawasena 17Fest 2026
 *
 * Catatan untuk InfinityFree:
 * Ubah $db_host, $db_user, $db_pass, dan $db_name sesuai kredensial MySQL dari cPanel InfinityFree.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$db_host = 'localhost';          // Contoh InfinityFree: sqlXXX.infinityfree.com
$db_user = 'root';               // Contoh InfinityFree: if0_XXXXXX
$db_pass = '';                   // Password MySQL InfinityFree
$db_name = 'casa17fest_db';      // Nama database InfinityFree

$admin_password_hash = '$2y$10$f3NqG3x7z02rE3lS1E2vOe12k4xP8XyZ9Q4u/6n2e1s89qW1e2m3O'; // Default: 'admin17fest'

try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);
} catch (PDOException $e) {
    die("Koneksi Database Gagal: " . $e->getMessage() . "<br><small>Silakan periksa konfigurasi di file <b>config.php</b>.</small>");
}

function sanitize($data) {
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

function generateKodeRegistrasi($pdo) {
    $characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    $is_unique = false;
    $kode = '';

    while (!$is_unique) {
        $randomString = '';
        for ($i = 0; $i < 6; $i++) {
            $randomString .= $characters[rand(0, strlen($characters) - 1)];
        }
        $kode = 'HUTRI-' . $randomString;

        $stmt = $pdo->prepare("SELECT COUNT(*) FROM peserta WHERE kode_registrasi = ?");
        $stmt->execute([$kode]);
        if ($stmt->fetchColumn() == 0) {
            $is_unique = true;
        }
    }
    return $kode;
}

function checkAdminLogin() {
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        header("Location: login.php");
        exit();
    }
}
?>`);

  zip.file('database.sql', `-- ======================================================================
-- Database Schema: Casa Nawasena 17Fest 2026
-- Sistem Pendaftaran Lomba Kemerdekaan RI
-- Cocok untuk diimport ke phpMyAdmin InfinityFree / MySQL / MariaDB
-- ======================================================================

CREATE DATABASE IF NOT EXISTS \`casa17fest_db\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE \`casa17fest_db\`;

CREATE TABLE IF NOT EXISTS \`peserta\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`kode_registrasi\` VARCHAR(20) NOT NULL UNIQUE,
  \`nama\` VARCHAR(100) NOT NULL,
  \`unit\` VARCHAR(100) NOT NULL,
  \`lomba_tepung_karet\` ENUM('Bersedia','Tidak Bersedia') NOT NULL DEFAULT 'Tidak Bersedia',
  \`lomba_estafet_air\` ENUM('Bersedia','Tidak Bersedia') NOT NULL DEFAULT 'Tidak Bersedia',
  \`lomba_tepung_kerdus\` ENUM('Bersedia','Tidak Bersedia') NOT NULL DEFAULT 'Tidak Bersedia',
  \`status_checkin\` ENUM('Belum','Sudah') NOT NULL DEFAULT 'Belum',
  \`waktu_checkin\` DATETIME DEFAULT NULL,
  \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  INDEX (\`kode_registrasi\`),
  INDEX (\`status_checkin\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS \`admin\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`username\` VARCHAR(50) NOT NULL UNIQUE,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`admin\` (\`username\`, \`password_hash\`) VALUES
('admin', '$2y$10$f3NqG3x7z02rE3lS1E2vOe12k4xP8XyZ9Q4u/6n2e1s89qW1e2m3O')
ON DUPLICATE KEY UPDATE \`username\`=\`username\`;

INSERT INTO \`peserta\` (\`kode_registrasi\`, \`nama\`, \`unit\`, \`lomba_tepung_karet\`, \`lomba_estafet_air\`, \`lomba_tepung_kerdus\`, \`status_checkin\`, \`waktu_checkin\`) VALUES
('HUTRI-A1B2C3', 'Budi Santoso', 'Unit 102', 'Bersedia', 'Bersedia', 'Tidak Bersedia', 'Sudah', '2026-08-25 08:30:00'),
('HUTRI-X9Y8Z7', 'Siti Rahma', 'Unit 305', 'Bersedia', 'Tidak Bersedia', 'Bersedia', 'Belum', NULL),
('HUTRI-C4D5E6', 'Agus Setiawan', 'Unit 201', 'Tidak Bersedia', 'Bersedia', 'Bersedia', 'Belum', NULL);
`);

  // Fetch or add the rest of the files into zip structure
  zip.folder('assets')?.folder('css')?.file('style.css', `/* CSS Utama Casa Nawasena 17Fest 2026 */
:root {
  --merah-utama: #d62828;
  --merah-tua: #9e1c1c;
  --merah-muda: #fff0f0;
  --putih-murni: #ffffff;
  --krem-bg: #fdfaf6;
  --emas-aksen: #f4a261;
  --teks-gelap: #2b2d42;
  --border-halus: #f1d6d6;
}
body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: var(--krem-bg); color: var(--teks-gelap); }
.header-kemerdekaan { background: linear-gradient(135deg, var(--merah-utama) 0%, var(--merah-tua) 100%); color: #fff; padding: 35px 20px 45px 20px; border-bottom: 5px solid var(--emas-aksen); }
.badge-17fest { background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.4); color: #fff; padding: 6px 16px; border-radius: 30px; font-weight: 700; font-size: 0.85rem; }
.card-fest { background: #fff; border-radius: 16px; border: 1px solid var(--border-halus); box-shadow: 0 10px 30px rgba(214,40,40,0.08); padding: 30px; margin-top: -25px; }
.copywriting-box { background-color: var(--merah-muda); border-left: 5px solid var(--merah-utama); border-radius: 12px; padding: 22px; margin-bottom: 28px; line-height: 1.65; }
.btn-merah { background: linear-gradient(135deg, var(--merah-utama), var(--merah-tua)); color: #fff; border: none; font-weight: 700; padding: 14px 28px; border-radius: 10px; width: 100%; }
.tiket-card { background: #fff; border: 2px dashed var(--merah-utama); border-radius: 20px; padding: 30px; text-align: center; max-width: 480px; margin: 0 auto; }
.kode-badge { background: var(--merah-utama); color: #fff; font-family: monospace; font-size: 1.4rem; font-weight: 800; padding: 8px 20px; border-radius: 8px; display: inline-block; }
`);

  const adminFolder = zip.folder('admin');
  adminFolder?.file('login.php', `<?php
require_once '../config.php';
if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) { header("Location: dashboard.php"); exit(); }
$error_msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input_password = isset($_POST['password']) ? trim($_POST['password']) : '';
    if (!empty($input_password) && password_verify($input_password, $admin_password_hash)) {
        $_SESSION['admin_logged_in'] = true;
        header("Location: dashboard.php");
        exit();
    } else { $error_msg = 'Password salah!'; }
}
?>`);

  adminFolder?.file('logout.php', `<?php
require_once '../config.php';
$_SESSION = array();
session_destroy();
header("Location: login.php");
exit();
?>`);

  adminFolder?.file('cek_kode.php', `<?php
require_once '../config.php';
header('Content-Type: application/json; charset=utf-8');
if (!isset($_SESSION['admin_logged_in'])) { echo json_encode(['status'=>'error','message'=>'Akses ditolak']); exit(); }
$input = json_decode(file_get_contents('php://input'), true);
$kode = isset($input['kode']) ? trim($input['kode']) : '';
$stmt = $pdo->prepare("SELECT * FROM peserta WHERE kode_registrasi = ?");
$stmt->execute([$kode]);
$peserta = $stmt->fetch();
if (!$peserta) { echo json_encode(['status'=>'error','message'=>'Kode QR tidak valid / tidak terdaftar!']); exit(); }
if ($peserta['status_checkin'] === 'Sudah') {
    echo json_encode(['status'=>'warning','message'=>'Peserta ini sudah check-in sebelumnya pada ' . date('d/m/Y H:i:s', strtotime($peserta['waktu_checkin']))]);
    exit();
}
$now = date('Y-m-d H:i:s');
$pdo->prepare("UPDATE peserta SET status_checkin = 'Sudah', waktu_checkin = ? WHERE id = ?")->execute([$now, $peserta['id']]);
echo json_encode(['status'=>'success','message'=>'Check-in berhasil! Selamat datang, ' . $peserta['nama'], 'peserta'=>$peserta]);
?>`);

  zip.file('INFINITYFREE_GUIDE.md', `# Panduan Hosting InfinityFree
1. Impor database.sql di phpMyAdmin InfinityFree.
2. Upload semua file di folder htdocs/ InfinityFree.
3. Ubah $db_host, $db_user, $db_pass, $db_name di config.php.
4. Akses form pendaftaran di index.php dan admin di admin/login.php (Password default: admin17fest).
`);

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, 'casa17fest_php_infinityfree.zip');
}
