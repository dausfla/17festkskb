import React, { useState } from 'react';
import { X, Copy, Check, FileCode, Database, Download } from 'lucide-react';
import { downloadPhpZipPackage } from '../lib/zipExporter';

interface CodeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const fileMap: Record<string, string> = {
  'config.php': `<?php
/**
 * Konfigurasi Database dan Aplikasi
 * Kenal Sebelum Kenal Banget Vol. II: Casa Nawasena 17Fest 2026
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Kredensial Database MySQL InfinityFree / Localhost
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
?>`,

  'database.sql': `-- Schema Database Casa Nawasena 17Fest 2026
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
ON DUPLICATE KEY UPDATE \`username\`=\`username\`;`,

  'index.php': `<!-- Form Pendaftaran Peserta (index.php) -->
<?php require_once 'config.php'; ?>
<!-- Menggunakan CDN Bootstrap 5 & qrcode.js untuk InfinityFree -->`,

  'proses_daftar.php': `<?php
/** Proses Simpan Data & Generate Kode Unik HUTRI-XXXXXX **/
require_once 'config.php';
// Validasi server-side -> PDO INSERT -> Redirect ke tiket.php?kode=...
?>`,

  'tiket.php': `<!-- Halaman Tiket Digital & Download QR Code PNG -->
<?php require_once 'config.php'; ?>
<!-- Client-side qrcode.js rendering canvas -> canvas.toDataURL('image/png') -->`,

  'admin/dashboard.php': `<?php require_once '../config.php'; checkAdminLogin(); ?>
<!-- Dashboard: Statistik, Search, Filter Status Checkin & Lomba, Pagination, Export CSV -->`,

  'admin/scan.php': `<?php require_once '../config.php'; checkAdminLogin(); ?>
<!-- Camera Scanner html5-qrcode CDN & Fallback Input Manual Kode -->`,

  'admin/cek_kode.php': `<?php require_once '../config.php'; ?>
<!-- Endpoint AJAX JSON response: success, warning (sudah check-in), error (tidak valid) -->`,

  'admin/export_csv.php': `<?php require_once '../config.php'; checkAdminLogin(); ?>
<!-- Stream Content-Type: text/csv dengan UTF-8 BOM untuk Microsoft Excel -->`,

  'INFINITYFREE_GUIDE.md': `# Panduan Hosting InfinityFree
1. Impor database.sql ke phpMyAdmin
2. Upload semua file ke folder htdocs/
3. Ubah config.php dengan MySQL Host, User, Pass, DB
4. Login Admin default: admin17fest`
};

export const CodeViewerModal: React.FC<CodeViewerModalProps> = ({ isOpen, onClose }) => {
  const [activeFile, setActiveFile] = useState<string>('config.php');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const content = fileMap[activeFile] || '// File content unavailable';

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 text-gray-100 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col border border-gray-800 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-red-500" />
            <span className="font-extrabold text-sm sm:text-base">Inspeksi Kode PHP Native & Database SQL</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={downloadPhpZipPackage}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" /> Unduh ZIP (.zip)
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* File Selector Sidebar */}
          <div className="w-48 sm:w-56 bg-gray-950 border-r border-gray-800 p-2 space-y-1 overflow-y-auto text-xs">
            <div className="px-2 py-1 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Root Files</div>
            {['config.php', 'database.sql', 'index.php', 'proses_daftar.php', 'tiket.php', 'INFINITYFREE_GUIDE.md'].map(file => (
              <button
                key={file}
                onClick={() => setActiveFile(file)}
                className={`w-full text-left px-3 py-2 rounded-lg font-mono flex items-center gap-2 transition ${
                  activeFile === file ? 'bg-[#CE2029] text-white font-bold' : 'text-gray-400 hover:bg-gray-900 hover:text-gray-200'
                }`}
              >
                {file.endsWith('.sql') ? <Database className="w-3.5 h-3.5" /> : <FileCode className="w-3.5 h-3.5" />}
                <span className="truncate">{file}</span>
              </button>
            ))}

            <div className="px-2 py-1 text-[10px] uppercase font-bold text-gray-500 tracking-wider pt-3">Admin Panel</div>
            {['admin/dashboard.php', 'admin/scan.php', 'admin/cek_kode.php', 'admin/export_csv.php'].map(file => (
              <button
                key={file}
                onClick={() => setActiveFile(file)}
                className={`w-full text-left px-3 py-2 rounded-lg font-mono flex items-center gap-2 transition ${
                  activeFile === file ? 'bg-[#CE2029] text-white font-bold' : 'text-gray-400 hover:bg-gray-900 hover:text-gray-200'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span className="truncate">{file}</span>
              </button>
            ))}
          </div>

          {/* Code Viewer Panel */}
          <div className="flex-1 flex flex-col bg-gray-900 overflow-hidden">
            <div className="bg-gray-950 px-4 py-2 text-xs font-mono text-gray-400 border-b border-gray-800 flex justify-between items-center">
              <span>{activeFile}</span>
              <button
                onClick={handleCopy}
                className="hover:text-white flex items-center gap-1 text-[11px] bg-gray-800 px-2.5 py-1 rounded border border-gray-700"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Tersalin!' : 'Salin Kode'}
              </button>
            </div>

            <pre className="flex-1 p-4 overflow-auto text-xs font-mono text-emerald-400 leading-relaxed">
              <code>{content}</code>
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
};
