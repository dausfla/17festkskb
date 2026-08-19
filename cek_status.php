<?php
/**
 * Endpoint AJAX Read-Only: Cek Status Check-in Peserta
 * Dipakai oleh tiket.php untuk polling status secara berkala.
 * PENTING: Endpoint ini HANYA MEMBACA data, tidak pernah mengubah status_checkin.
 */

require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$kode = isset($_GET['kode']) ? trim($_GET['kode']) : '';

if (empty($kode)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Kode registrasi tidak boleh kosong.'
    ]);
    exit();
}

try {
    // Hanya SELECT — tidak ada UPDATE sama sekali di file ini
    $stmt = $pdo->prepare("SELECT nama, status_checkin, waktu_checkin FROM peserta WHERE kode_registrasi = ?");
    $stmt->execute([$kode]);
    $peserta = $stmt->fetch();

    if (!$peserta) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Kode registrasi tidak ditemukan.'
        ]);
        exit();
    }

    echo json_encode([
        'status' => 'ok',
        'sudah_checkin' => ($peserta['status_checkin'] === 'Sudah'),
        'nama' => $peserta['nama'],
        'waktu_checkin' => $peserta['waktu_checkin'] ? date('d/m/Y H:i', strtotime($peserta['waktu_checkin'])) : null
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Terjadi kesalahan sistem.'
    ]);
}
?>