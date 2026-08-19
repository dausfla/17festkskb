<?php
/**
 * Proses Pendaftaran Peserta Lomba
 * Memproses POST data dari index.php dan menyimpan ke MySQL
 */

require_once 'config.php';

// Pastikan method adalah POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("Location: index.php");
    exit();
}

// Ambil data dari form
$nama          = isset($_POST['nama']) ? trim($_POST['nama']) : '';
$program_studi = isset($_POST['program_studi']) ? trim($_POST['program_studi']) : '';
$fakultas      = isset($_POST['fakultas']) ? trim($_POST['fakultas']) : '';
$nomor_kamar   = isset($_POST['nomor_kamar']) ? trim($_POST['nomor_kamar']) : '';
$unit          = isset($_POST['unit']) ? trim($_POST['unit']) : '';

$lomba_tepung_karet  = isset($_POST['lomba_tepung_karet']) ? $_POST['lomba_tepung_karet'] : '';
$lomba_estafet_air   = isset($_POST['lomba_estafet_air']) ? $_POST['lomba_estafet_air'] : '';
$lomba_tepung_kerdus = isset($_POST['lomba_tepung_kerdus']) ? $_POST['lomba_tepung_kerdus'] : '';

// Validasi Server-Side (Pastikan semua teks dan pilihan lomba terisi)
if (empty($nama) || empty($program_studi) || empty($fakultas) || empty($nomor_kamar) || empty($unit) || 
    empty($lomba_tepung_karet) || empty($lomba_estafet_air) || empty($lomba_tepung_kerdus)) {
    header("Location: index.php?error=empty");
    exit();
}

// Sanitize nilai enum lomba
$allowed_status = ['Bersedia', 'Tidak Bersedia'];
if (!in_array($lomba_tepung_karet, $allowed_status) ||
    !in_array($lomba_estafet_air, $allowed_status) ||
    !in_array($lomba_tepung_kerdus, $allowed_status)) {
    header("Location: index.php?error=invalid");
    exit();
}

try {
    // Generate Kode Unik Registrasi (Contoh: HUTRI-7A8K9M)
    $kode_registrasi = generateKodeRegistrasi($pdo);

    // Simpan ke Database
    $stmt = $pdo->prepare("
        INSERT INTO peserta (
            kode_registrasi,
            nama,
            program_studi,
            fakultas,
            nomor_kamar,
            unit,
            lomba_tepung_karet,
            lomba_estafet_air,
            lomba_tepung_kerdus,
            status_checkin,
            created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Belum', NOW())
    ");

    $stmt->execute([
        $kode_registrasi,
        $nama,
        $program_studi,
        $fakultas,
        $nomor_kamar,
        $unit,
        $lomba_tepung_karet,
        $lomba_estafet_air,
        $lomba_tepung_kerdus
    ]);

    // Redirect ke Halaman Tiket Digital dengan Kode Registrasi
    header("Location: tiket.php?kode=" . urlencode($kode_registrasi));
    exit();

} catch (PDOException $e) {
    // Log error jika diperlukan dan redirect
    error_log("Database Error pada proses_daftar: " . $e->getMessage());
    header("Location: index.php?error=system");
    exit();
}
?>