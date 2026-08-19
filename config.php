 <?php
/**
 * Konfigurasi Database dan Aplikasi
 * Kenal Sebelum Kenal Banget Vol. II: Casa Nawasena 17Fest 2026
 * 
 * Disesuaikan khusus untuk hosting di InfinityFree.
 */

// Pengaturan Zona Waktu (WIB - Asia/Jakarta)
date_default_timezone_set('Asia/Jakarta');

// Pengaturan Sesi PHP
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Kredensial Database MySQL InfinityFree
$db_host = 'sql104.infinityfree.com';                      // MySQL Hostname
$db_user = 'if0_42636465';                                 // MySQL Username
$db_pass = 'CENuwwLaEKaYVvU';                              // MySQL Password
$db_name = 'if0_42636465_casa17fest_db';                   // MySQL Database Name

// Default Admin Password (Password: kskb123)
// Hash ini dibuat dengan password_hash('kskb123', PASSWORD_DEFAULT)
$admin_password_hash = '$2y$10$iM8G7S8S/z1G1xW1dJmHk.d6M2p6W3A3hW5/q4yRjY2wL7Y4eW.7q';

try {
    // Menggunakan PDO untuk keamanan dari SQL Injection
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);

    // Menyamakan zona waktu sesi MySQL dengan WIB (UTC+7)
    // agar fungsi NOW(), CURDATE(), dll di query SQL juga mengikuti WIB
    $pdo->exec("SET time_zone = '+07:00'");

} catch (PDOException $e) {
    // Jika koneksi gagal, tampilkan pesan ramah
    die("Koneksi Database Gagal: " . $e->getMessage() . "<br><small>Silakan periksa konfigurasi di file <b>config.php</b>.</small>");
}

/**
 * Fungsi pembantu Sanitasi Input untuk mencegah XSS
 */
function sanitize($data) {
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

/**
 * Fungsi pembuat Kode Registrasi Unik (contoh: HUTRI-7A8K9M)
 */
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
        // Cek apakah kode sudah ada di database
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM peserta WHERE kode_registrasi = ?");
        $stmt->execute([$kode]);
        if ($stmt->fetchColumn() == 0) {
            $is_unique = true;
        }
    }
    return $kode;
}

/**
 * Cek status login Admin
 */
function checkAdminLogin() {
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        header("Location: login.php");
        exit();
    }
}
?>