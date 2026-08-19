<?php
/**
 * Endpoint AJAX Verifikasi Check-in Peserta (JSON Response)
 */

require_once '../config.php';

header('Content-Type: application/json; charset=utf-8');

// Pastikan admin terotentikasi
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Akses ditolak. Silakan login sebagai admin.'
    ]);
    exit();
}

// Ambil kode registrasi dari request POST/GET
$kode = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $kode = isset($input['kode']) ? trim($input['kode']) : (isset($_POST['kode']) ? trim($_POST['kode']) : '');
} else {
    $kode = isset($_GET['kode']) ? trim($_GET['kode']) : '';
}

if (empty($kode)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Kode registrasi tidak boleh kosong.'
    ]);
    exit();
}

try {
    // Cari data peserta berdasarkan kode registrasi
    $stmt = $pdo->prepare("SELECT * FROM peserta WHERE kode_registrasi = ?");
    $stmt->execute([$kode]);
    $peserta = $stmt->fetch();

    if (!$peserta) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Kode QR tidak valid / tidak terdaftar!'
        ]);
        exit();
    }

    // Cek apakah sudah pernah check-in
    if ($peserta['status_checkin'] === 'Sudah') {
        $waktu_checkin = date('d/m/Y H:i:s', strtotime($peserta['waktu_checkin']));
        echo json_encode([
            'status' => 'warning',
            'message' => "Peserta ini sudah check-in sebelumnya pada $waktu_checkin",
            'peserta' => [
                'nama' => $peserta['nama'],
                'unit' => $peserta['unit'],
                'kode_registrasi' => $peserta['kode_registrasi'],
                'waktu_checkin' => $waktu_checkin
            ]
        ]);
        exit();
    }

    // Update status check-in peserta menjadi 'Sudah' dan catat timestamp
    $now = date('Y-m-d H:i:s');
    $update_stmt = $pdo->prepare("UPDATE peserta SET status_checkin = 'Sudah', waktu_checkin = ? WHERE id = ?");
    $update_stmt->execute([$now, $peserta['id']]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Check-in berhasil! Selamat datang, ' . $peserta['nama'],
        'peserta' => [
            'nama' => $peserta['nama'],
            'unit' => $peserta['unit'],
            'kode_registrasi' => $peserta['kode_registrasi'],
            'waktu_checkin' => date('d/m/Y H:i:s', strtotime($now)),
            'lomba' => [
                'karet' => $peserta['lomba_tepung_karet'],
                'air' => $peserta['lomba_estafet_air'],
                'kerdus' => $peserta['lomba_tepung_kerdus']
            ]
        ]
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Terjadi kesalahan sistem saat memproses check-in.'
    ]);
}
?>
