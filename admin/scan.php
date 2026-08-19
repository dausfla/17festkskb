<?php
/**
 * Halaman Scan QR Code Kehadiran Peserta Lomba
 * Menggunakan kamera browser via html5-qrcode & fallback input manual
 */

require_once '../config.php';
checkAdminLogin();
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Scan QR Kehadiran - Casa Nawasena 17Fest 2026</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- FontAwesome CDN -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <!-- Custom Stylesheet -->
    <link href="../assets/css/style.css" rel="stylesheet">
    <!-- html5-qrcode CDN -->
    <script src="https://unpkg.com/html5-qrcode"></script>
</head>
<body class="bg-light">

    <!-- Navbar Admin -->
    <nav class="navbar navbar-dark bg-danger border-bottom border-warning border-3 shadow-sm">
        <div class="container px-4">
            <a class="navbar-brand fw-bold" href="dashboard.php">
                <i class="fa-solid fa-chevron-left me-2"></i> Kembali ke Dashboard
            </a>
            <span class="navbar-text text-white fw-bold">
                <i class="fa-solid fa-qrcode me-1"></i> Scan QR Kehadiran
            </span>
        </div>
    </nav>

    <main class="container my-4">
        <div class="row justify-content-center">
            <div class="col-lg-6 col-md-8">

                <!-- Reader Box Card -->
                <div class="card border-0 shadow-lg rounded-4 overflow-hidden mb-4">
                    <div class="card-header bg-danger text-white text-center py-3">
                        <h5 class="fw-bold mb-0"><i class="fa-solid fa-camera me-2"></i>Pemindai QR Code Panitia</h5>
                        <small class="text-white-50">Arahkan kamera ke QR Code tiket peserta</small>
                    </div>

                    <div class="card-body p-4 text-center">

                        <!-- Viewfinder Scanner -->
                        <div id="qr-reader" class="rounded-3 overflow-hidden border mb-3 mx-auto" style="max-width: 380px;"></div>

                        <div id="scanFeedback" class="alert d-none rounded-3 text-start mb-3" role="alert"></div>

                        <!-- Fallback Input Manual -->
                        <div class="border-top pt-3 text-start">
                            <label for="manualCode" class="form-label fw-bold text-dark small">
                                <i class="fa-solid fa-keyboard me-1 text-danger"></i> Input Kode Registrasi Manual
                            </label>
                            <div class="input-group">
                                <input type="text" id="manualCode" class="form-control text-uppercase font-monospace" placeholder="Contoh: HUTRI-7A8K9M">
                                <button id="btnSubmitManual" class="btn btn-danger fw-bold px-3">
                                    <i class="fa-solid fa-check me-1"></i> Verifikasi
                                </button>
                            </div>
                            <div class="form-text small text-muted">Gunakan opsi ini jika kamera tidak tersedia atau kode sulit di-scan.</div>
                        </div>

                    </div>
                </div>

                <!-- Petunjuk Tambahan -->
                <div class="card border-0 shadow-sm rounded-3">
                    <div class="card-body p-3 small text-secondary">
                        <h6 class="fw-bold text-dark mb-2"><i class="fa-solid fa-lightbulb text-warning me-1"></i> Tips Penggunaan:</h6>
                        <ul class="mb-0 ps-3">
                            <li>Pastikan telah memberi izin (allow) akses kamera di browser.</li>
                            <li>Pastikan kecerahan layar HP peserta cukup terang saat di-scan.</li>
                            <li>Setiap peserta hanya dapat di-checkin satu kali.</li>
                        </ul>
                    </div>
                </div>

            </div>
        </div>
    </main>

    <!-- Modal Detail Result Success -->
    <div class="modal fade" id="resultModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg rounded-4">
                <div class="modal-header border-0 bg-success text-white">
                    <h5 class="modal-title fw-bold" id="resultModalTitle"><i class="fa-solid fa-circle-check me-2"></i>Check-in Berhasil</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body p-4">
                    <div class="text-center mb-3">
                        <div class="badge bg-success-subtle text-success border border-success px-3 py-2 rounded-pill fs-6 fw-bold" id="resUnit">
                            Unit 102
                        </div>
                        <h3 class="fw-bold text-dark mt-2 mb-1" id="resNama">Nama Peserta</h3>
                        <p class="font-monospace text-muted" id="resKode">HUTRI-XXXXXX</p>
                    </div>

                    <div class="bg-light p-3 rounded-3 border">
                        <div class="fw-bold text-dark mb-2 small"><i class="fa-solid fa-trophy text-warning me-1"></i> Pilihan Lomba Peserta:</div>
                        <ul class="list-unstyled mb-0 small" id="resLombaList">
                            <!-- Populated dynamically -->
                        </ul>
                    </div>
                </div>
                <div class="modal-footer border-0">
                    <button type="button" class="btn btn-success fw-bold w-100 py-2 rounded-3" data-bs-dismiss="modal">
                        <i class="fa-solid fa-camera me-1"></i> Lanjut Scan Berikutnya
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Bootstrap JS CDN -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

    <script>
        let html5QrcodeScanner;
        let isProcessing = false;
        const resultModal = new bootstrap.Modal(document.getElementById('resultModal'));

        function processCode(kode) {
            if (isProcessing) return;
            isProcessing = true;

            const feedback = document.getElementById('scanFeedback');
            feedback.className = 'alert alert-info rounded-3 text-start mb-3 d-block';
            feedback.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Memeriksa kode <strong>' + kode + '</strong>...';

            fetch('cek_kode.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ kode: kode })
            })
            .then(response => response.json())
            .then(data => {
                isProcessing = false;

                if (data.status === 'success') {
                    feedback.className = 'alert alert-success rounded-3 text-start mb-3 d-block';
                    feedback.innerHTML = '<i class="fa-solid fa-circle-check me-2"></i> ' + data.message;

                    // Show Modal Detail
                    document.getElementById('resNama').innerText = data.peserta.nama;
                    document.getElementById('resUnit').innerText = data.peserta.unit;
                    document.getElementById('resKode').innerText = data.peserta.kode_registrasi;

                    const lombaList = document.getElementById('resLombaList');
                    lombaList.innerHTML = `
                        <li class="py-1 d-flex justify-content-between border-bottom">
                            <span>Tepung Karet</span>
                            <span class="badge ${data.peserta.lomba.karet === 'Bersedia' ? 'bg-success' : 'bg-secondary'}">${data.peserta.lomba.karet}</span>
                        </li>
                        <li class="py-1 d-flex justify-content-between border-bottom">
                            <span>Estafet Air</span>
                            <span class="badge ${data.peserta.lomba.air === 'Bersedia' ? 'bg-success' : 'bg-secondary'}">${data.peserta.lomba.air}</span>
                        </li>
                        <li class="py-1 d-flex justify-content-between">
                            <span>Tepung Kerdus</span>
                            <span class="badge ${data.peserta.lomba.kerdus === 'Bersedia' ? 'bg-success' : 'bg-secondary'}">${data.peserta.lomba.kerdus}</span>
                        </li>
                    `;

                    resultModal.show();

                } else if (data.status === 'warning') {
                    feedback.className = 'alert alert-warning rounded-3 text-start mb-3 d-block';
                    feedback.innerHTML = '<i class="fa-solid fa-triangle-exclamation me-2"></i> <strong>Peringatan:</strong> ' + data.message;
                } else {
                    feedback.className = 'alert alert-danger rounded-3 text-start mb-3 d-block';
                    feedback.innerHTML = '<i class="fa-solid fa-circle-xmark me-2"></i> <strong>Error:</strong> ' + data.message;
                }
            })
            .catch(err => {
                isProcessing = false;
                feedback.className = 'alert alert-danger rounded-3 text-start mb-3 d-block';
                feedback.innerHTML = '<i class="fa-solid fa-triangle-exclamation me-2"></i> Gagal terhubung ke server.';
            });
        }

        // On Scan Success Callback
        function onScanSuccess(decodedText, decodedResult) {
            processCode(decodedText.trim());
        }

        // Initialize HTML5 QR Code
        document.addEventListener('DOMContentLoaded', function() {
            html5QrcodeScanner = new Html5QrcodeScanner(
                "qr-reader",
                { fps: 10, qrbox: { width: 250, height: 250 } },
                /* verbose= */ false
            );
            html5QrcodeScanner.render(onScanSuccess);

            // Manual Submit Handler
            document.getElementById('btnSubmitManual').addEventListener('click', function() {
                const manualCode = document.getElementById('manualCode').value.trim();
                if (manualCode) {
                    processCode(manualCode);
                } else {
                    alert('Mohon masukkan kode registrasi!');
                }
            });

            document.getElementById('manualCode').addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    document.getElementById('btnSubmitManual').click();
                }
            });
        });
    </script>
</body>
</html>
