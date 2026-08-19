 <?php
/**
 * Halaman Tiket Digital & Konfirmasi Pendaftaran
 * Menampilkan ringkasan pendaftaran, QR Code, dan tombol Unduh QR (PNG)
 */

require_once 'config.php';

$kode_registrasi = isset($_GET['kode']) ? trim($_GET['kode']) : '';
$peserta = null;
$error_message = '';

if (empty($kode_registrasi)) {
    header("Location: index.php");
    exit();
}

// Fetch data peserta dari database
$stmt = $pdo->prepare("SELECT * FROM peserta WHERE kode_registrasi = ?");
$stmt->execute([$kode_registrasi]);
$peserta = $stmt->fetch();

if (!$peserta) {
    $error_message = "Kode registrasi \"" . sanitize($kode_registrasi) . "\" tidak ditemukan. Silakan lakukan pendaftaran ulang.";
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= $peserta ? 'Tiket Digital - ' . sanitize($peserta['nama']) : 'Pendaftaran Tidak Ditemukan'; ?> | Casa Nawasena 17Fest 2026</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- FontAwesome Icon CDN -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <!-- Custom Stylesheet -->
    <link href="assets/css/style.css" rel="stylesheet">
    <!-- QRCode.js JS CDN for Client-side QR Generation -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>

    <style>
        /* Styling tambahan khusus untuk modal notifikasi popup */
        .modal-notif .modal-content {
            border-radius: 1rem;
            border: none;
            overflow: hidden;
        }
        .modal-notif-icon {
            width: 72px;
            height: 72px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 2rem;
            margin: 0 auto 1rem auto;
        }
        .modal-notif-icon.success {
            background-color: #d1f7dc;
            color: #198754;
        }
        .modal-notif-icon.error {
            background-color: #fde2e1;
            color: #dc3545;
        }
    </style>
</head>
<body class="bg-light">

    <!-- Header / Banner Kemerdekaan -->
    <header class="header-kemerdekaan text-center">
        <div class="container">
            <h1 class="fw-bold mb-1 fs-3">Tiket Peserta 17Fest 2026</h1>
            <p class="mb-0 text-white-50">Kenal Sebelum Kenal Banget Vol. II</p>
        </div>
    </header>

    <main class="container my-4">
        <div class="row justify-content-center">
            <div class="col-md-8 col-lg-6">

                <?php if ($peserta): ?>

                    <!-- Kartu Tiket Digital -->
                    <div class="tiket-card my-3" id="tiketCard">
                        <div class="tiket-header">
                            <div class="text-danger fw-bold text-uppercase tracking-wider small">Casa Nawasena 17Fest 2026</div>
                            <h3 class="fw-bold text-dark mt-1 mb-0"><?= sanitize($peserta['nama']); ?></h3>
                            <span class="badge bg-danger text-white mt-2 px-3 py-2 rounded-pill fs-6">
                                <i class="fa-solid fa-building me-1"></i> <?= sanitize($peserta['unit']); ?>
                            </span>
                        </div>

                        <p class="text-muted small mb-1">Kode Unik Registrasi Kamu:</p>
                        <div class="kode-badge" id="kodeRegistrasiText"><?= sanitize($peserta['kode_registrasi']); ?></div>

                        <!-- Tempat QR Code di-render oleh QRCode.js -->
                        <div class="d-flex justify-content-center align-items-center my-3">
                            <div class="qr-box">
                                <div id="qrcode"></div>
                            </div>
                        </div>

                        <p class="small text-secondary mb-3">
                            <i class="fa-solid fa-circle-info text-danger me-1"></i>
                            Tunjukkan QR Code ini kepada panitia saat check-in pada <strong>25 Agustus 2026</strong>.
                        </p>

                        <!-- Ringkasan Lomba yang Diikuti -->
                        <div class="bg-light p-3 rounded-3 text-start mb-3 border">
                            <h6 class="fw-bold text-dark border-bottom pb-2 mb-2">
                                <i class="fa-solid fa-trophy text-warning me-2"></i>Status Keikutsertaan Lomba:
                            </h6>
                            <ul class="list-unstyled mb-0 small">
                                <li class="py-1 d-flex justify-content-between align-items-center border-bottom">
                                    <span>1. Lomba Tepung Karet</span>
                                    <?php if ($peserta['lomba_tepung_karet'] === 'Bersedia'): ?>
                                        <span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Bersedia</span>
                                    <?php else: ?>
                                        <span class="badge bg-secondary"><i class="fa-solid fa-xmark me-1"></i> Tidak</span>
                                    <?php endif; ?>
                                </li>
                                <li class="py-1 d-flex justify-content-between align-items-center border-bottom">
                                    <span>2. Lomba Estafet Air</span>
                                    <?php if ($peserta['lomba_estafet_air'] === 'Bersedia'): ?>
                                        <span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Bersedia</span>
                                    <?php else: ?>
                                        <span class="badge bg-secondary"><i class="fa-solid fa-xmark me-1"></i> Tidak</span>
                                    <?php endif; ?>
                                </li>
                                <li class="py-1 d-flex justify-content-between align-items-center">
                                    <span>3. Lomba Tepung Kerdus</span>
                                    <?php if ($peserta['lomba_tepung_kerdus'] === 'Bersedia'): ?>
                                        <span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Bersedia</span>
                                    <?php else: ?>
                                        <span class="badge bg-secondary"><i class="fa-solid fa-xmark me-1"></i> Tidak</span>
                                    <?php endif; ?>
                                </li>
                            </ul>
                        </div>

                        <!-- Tombol Download QR Code (PNG) -->
                        <div class="d-grid gap-2">
                            <button id="btnDownloadQR" class="btn btn-danger fw-bold py-2 rounded-3 shadow-sm">
                                <i class="fa-solid fa-download me-2"></i> Unduh QR Code (PNG)
                            </button>
                            <a href="index.php" class="btn btn-outline-secondary py-2 rounded-3">
                                <i class="fa-solid fa-arrow-left me-2"></i> Kembali ke Form Utama
                            </a>
                        </div>
                    </div>

                <?php else: ?>

                    <!-- Kartu fallback jika kode tidak ditemukan (di belakang modal error) -->
                    <div class="tiket-card my-3 text-center">
                        <i class="fa-solid fa-triangle-exclamation fs-1 text-danger mb-3"></i>
                        <h5 class="fw-bold text-dark">Pendaftaran Tidak Ditemukan</h5>
                        <p class="text-muted small">Silakan periksa kembali tautan/kode registrasi kamu.</p>
                        <a href="index.php" class="btn btn-danger fw-bold px-4">
                            <i class="fa-solid fa-arrow-left me-2"></i> Kembali ke Form Pendaftaran
                        </a>
                    </div>

                <?php endif; ?>

            </div>
        </div>
    </main>

    <!-- ===================== MODAL POPUP: PENDAFTARAN BERHASIL ===================== -->
    <?php if ($peserta): ?>
    <div class="modal fade modal-notif" id="modalSukses" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content text-center p-4">
                <button type="button" class="btn-close ms-auto" data-bs-dismiss="modal" aria-label="Tutup"></button>
                <div class="modal-notif-icon success">
                    <i class="fa-solid fa-circle-check"></i>
                </div>
                <h5 class="fw-bold text-dark mb-2">Pendaftaran Berhasil!</h5>
                <p class="text-muted small mb-1">
                    Terima kasih, <strong><?= sanitize($peserta['nama']); ?></strong>. Kamu resmi terdaftar sebagai peserta 17Fest 2026.
                </p>
                <p class="text-muted small mb-4">
                    Simpan kode registrasi <strong class="text-danger"><?= sanitize($peserta['kode_registrasi']); ?></strong> dan QR Code di bawah untuk proses check-in.
                </p>
                <button type="button" class="btn btn-danger fw-bold px-4" data-bs-dismiss="modal">
                    <i class="fa-solid fa-check me-1"></i> Lihat Tiket Saya
                </button>
            </div>
        </div>
    </div>
    <?php endif; ?>

    <!-- ===================== MODAL POPUP: GAGAL / TIDAK DITEMUKAN ===================== -->
    <?php if (!$peserta): ?>
    <div class="modal fade modal-notif" id="modalGagal" tabindex="-1" aria-hidden="true" data-bs-backdrop="static">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content text-center p-4">
                <div class="modal-notif-icon error">
                    <i class="fa-solid fa-circle-xmark"></i>
                </div>
                <h5 class="fw-bold text-dark mb-2">Pendaftaran Tidak Ditemukan</h5>
                <p class="text-muted small mb-4"><?= $error_message; ?></p>
                <a href="index.php" class="btn btn-danger fw-bold px-4">
                    <i class="fa-solid fa-arrow-left me-1"></i> Kembali ke Form Pendaftaran
                </a>
            </div>
        </div>
    </div>
    <?php endif; ?>

    <!-- ===================== MODAL POPUP: BERHASIL DI-CHECK-IN OLEH PETUGAS ===================== -->
    <?php if ($peserta): ?>
    <div class="modal fade modal-notif" id="modalCheckin" tabindex="-1" aria-hidden="true" data-bs-backdrop="static">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content text-center p-4">
                <div class="modal-notif-icon success">
                    <i class="fa-solid fa-clipboard-check"></i>
                </div>
                <h5 class="fw-bold text-dark mb-2">Check-in Berhasil!</h5>
                <p class="text-muted small mb-1">
                    Halo <strong><?= sanitize($peserta['nama']); ?></strong>, kehadiranmu telah tercatat oleh panitia.
                </p>
                <p class="text-muted small mb-4" id="checkinWaktuText"></p>
                <button type="button" class="btn btn-success fw-bold px-4" data-bs-dismiss="modal">
                    <i class="fa-solid fa-check me-1"></i> Oke, Mengerti
                </button>
            </div>
        </div>
    </div>
    <?php endif; ?>

    <!-- Bootstrap & JS Libraries -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

    <?php if ($peserta): ?>
    <script>
        // Generate QR Code menggunakan qrcode.js
        const kodeRegistrasi = "<?= $peserta['kode_registrasi']; ?>";
        const qrcodeContainer = document.getElementById("qrcode");

        const qrcode = new QRCode(qrcodeContainer, {
            text: kodeRegistrasi,
            width: 180,
            height: 180,
            colorDark : "#d62828",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.H
        });

        // Handler untuk mengunduh QR Code sebagai file PNG
        document.getElementById('btnDownloadQR').addEventListener('click', function() {
            // QRCode.js bisa menghasilkan <img> atau <canvas>
            const imgElement = qrcodeContainer.querySelector('img');
            const canvasElement = qrcodeContainer.querySelector('canvas');

            let imageSrc = '';

            if (canvasElement) {
                imageSrc = canvasElement.toDataURL('image/png');
            } else if (imgElement) {
                imageSrc = imgElement.src;
            }

            if (imageSrc) {
                const downloadLink = document.createElement('a');
                downloadLink.href = imageSrc;
                downloadLink.download = 'QR_17Fest_' + kodeRegistrasi + '.png';
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
            } else {
                alert('Gagal mengambil gambar QR Code. Silakan screenshot halaman tiket ini.');
            }
        });

        // Tampilkan popup sukses otomatis saat halaman terbuka
        document.addEventListener('DOMContentLoaded', function () {
            const modalSukses = new bootstrap.Modal(document.getElementById('modalSukses'));
            modalSukses.show();
        });

        // ===================== Polling Status Check-in =====================
        // Mengecek berkala apakah peserta sudah di-check-in oleh petugas.
        // Endpoint cek_status.php bersifat read-only, tidak mengubah data apa pun.
        (function pollCheckinStatus() {
            const modalCheckinEl = document.getElementById('modalCheckin');
            if (!modalCheckinEl) return;

            const modalCheckin = new bootstrap.Modal(modalCheckinEl);
            let sudahDiberitahu = false;

            function cekStatus() {
                if (sudahDiberitahu) return; // Berhenti polling setelah notif muncul

                fetch('cek_status.php?kode=' + encodeURIComponent(kodeRegistrasi))
                    .then(response => response.json())
                    .then(data => {
                        if (data.status === 'ok' && data.sudah_checkin) {
                            sudahDiberitahu = true;
                            document.getElementById('checkinWaktuText').innerText =
                                data.waktu_checkin ? ('Waktu check-in: ' + data.waktu_checkin) : '';
                            modalCheckin.show();
                            clearInterval(pollInterval);
                        }
                    })
                    .catch(err => {
                        // Diamkan saja jika gagal koneksi sesaat, akan dicoba lagi di interval berikutnya
                        console.error('Gagal memeriksa status check-in:', err);
                    });
            }

            // Cek berkala setiap 8 detik
            const pollInterval = setInterval(cekStatus, 8000);
        })();
    </script>
    <?php else: ?>
    <script>
        // Tampilkan popup gagal otomatis saat halaman terbuka
        document.addEventListener('DOMContentLoaded', function () {
            const modalGagal = new bootstrap.Modal(document.getElementById('modalGagal'));
            modalGagal.show();
        });
    </script>
    <?php endif; ?>
</body>
</html>