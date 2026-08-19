<?php
/**
 * Ekspor Data Peserta Lomba ke File CSV
 * Tanpa library external, langsung generate via PHP fputcsv()
 */
require_once '../config.php';
checkAdminLogin();

// Parameter Filter & Pencarian
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$checkin_filter = isset($_GET['checkin']) ? trim($_GET['checkin']) : 'Semua';
$lomba_filter = isset($_GET['lomba']) ? trim($_GET['lomba']) : 'Semua';
$tanggal_mulai = isset($_GET['tanggal_mulai']) ? trim($_GET['tanggal_mulai']) : '';
$tanggal_akhir = isset($_GET['tanggal_akhir']) ? trim($_GET['tanggal_akhir']) : '';

// Construct SQL Where Conditions
$where = [];
$params = [];

if (!empty($search)) {
    $where[] = "(nama LIKE ? OR unit LIKE ? OR kode_registrasi LIKE ? OR nomor_kamar LIKE ?)";
    $search_param = "%$search%";
    $params[] = $search_param;
    $params[] = $search_param;
    $params[] = $search_param;
    $params[] = $search_param;
}

if ($checkin_filter === 'Sudah' || $checkin_filter === 'Belum') {
    $where[] = "status_checkin = ?";
    $params[] = $checkin_filter;
}

if ($lomba_filter === 'karet') {
    $where[] = "lomba_tepung_karet = 'Bersedia'";
} elseif ($lomba_filter === 'air') {
    $where[] = "lomba_estafet_air = 'Bersedia'";
} elseif ($lomba_filter === 'kerdus') {
    $where[] = "lomba_tepung_kerdus = 'Bersedia'";
}

// Filter Rentang Tanggal Daftar (created_at) — selaras dengan dashboard.php
$valid_tanggal_mulai = !empty($tanggal_mulai) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggal_mulai);
$valid_tanggal_akhir = !empty($tanggal_akhir) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggal_akhir);

if ($valid_tanggal_mulai && $valid_tanggal_akhir) {
    $where[] = "DATE(created_at) BETWEEN ? AND ?";
    $params[] = $tanggal_mulai;
    $params[] = $tanggal_akhir;
} elseif ($valid_tanggal_mulai) {
    $where[] = "DATE(created_at) >= ?";
    $params[] = $tanggal_mulai;
} elseif ($valid_tanggal_akhir) {
    $where[] = "DATE(created_at) <= ?";
    $params[] = $tanggal_akhir;
}

$where_clause = !empty($where) ? "WHERE " . implode(" AND ", $where) : "";

// Fetch All Matching Records
$sql = "SELECT * FROM peserta $where_clause ORDER BY id ASC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$peserta_list = $stmt->fetchAll();

// Filename dengan timestamp
$filename = "Peserta_CasaNawasena_17Fest_" . date('Y-m-d_H-i') . ".csv";

// Output Headers untuk browser download CSV
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="' . $filename . '"');
header('Pragma: no-cache');
header('Expires: 0');

// Buka output stream
$output = fopen('php://output', 'w');

// Tambahkan UTF-8 BOM untuk kompatibilitas Excel
fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));

// Header Kolom CSV
fputcsv($output, [
    'No',
    'Kode Registrasi',
    'Nama Peserta',
    'Unit',
    'No. Kamar',
    'Lomba Tepung Karet',
    'Lomba Estafet Air',
    'Lomba Tepung Kerdus',
    'Status Check-in',
    'Waktu Check-in',
    'Tanggal Pendaftaran'
]);

// Tulis Baris Data
$no = 1;
foreach ($peserta_list as $row) {
    fputcsv($output, [
        $no++,
        $row['kode_registrasi'],
        $row['nama'],
        $row['unit'],
        $row['nomor_kamar'],
        $row['lomba_tepung_karet'],
        $row['lomba_estafet_air'],
        $row['lomba_tepung_kerdus'],
        $row['status_checkin'],
        $row['status_checkin'] === 'Sudah' ? date('d/m/Y H:i:s', strtotime($row['waktu_checkin'])) : '-',
        date('d/m/Y H:i:s', strtotime($row['created_at']))
    ]);
}

fclose($output);
exit();
?>