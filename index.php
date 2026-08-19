 <?php
require_once 'config.php';

$error_message = '';
if (isset($_GET['error'])) {
    if ($_GET['error'] === 'empty') {
        $error_message = 'Mohon isi semua data formulir pendaftaran dengan lengkap!';
    } else {
        $error_message = 'Terjadi kesalahan sistem saat menyimpan data. Silakan coba lagi.';
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pendaftaran Lomba 17Fest 2026 - Casa Nawasena</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- FontAwesome Icon CDN -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <!-- Custom Stylesheet -->
    <link href="assets/css/style.css" rel="stylesheet">
</head>
<body>

    <!-- Header / Banner Kemerdekaan -->
    <header class="header-kemerdekaan text-center">
        <div class="container">
            <span class="badge-17fest">
                <i class="fa-solid fa-flag me-1"></i> HUT REPUBLIK INDONESIA KE-81
            </span>
            <h1 class="fw-bold mb-2 display-6">Kenal Sebelum Kenal Banget Vol. II</h1>
            <p class="mb-0 fs-5 text-white-50">Casa Nawasena 17Fest 2026</p>
        </div>
    </header>

    <main class="container my-4">
        <div class="row justify-content-center">
            <div class="col-lg-8 col-md-10">

                <div class="card-fest">

                    <!-- Copywriting Resmi -->
                    <div class="copywriting-box">
                        <h2><i class="fa-solid fa-bullhorn text-danger me-2"></i>Form Pendaftaran Peserta Lomba</h2>
                        
                        <p class="mb-3">
                            Halo, Casanian! 👋<br>
                            Yuk, ikut memeriahkan <strong>Kenal Sebelum Kenal Banget Vol. II: Casa Nawasena 17Fest 2026</strong> dengan mengikuti berbagai lomba seru! ✨
                        </p>

                        <p class="mb-3">
                            Silakan isi formulir pendaftaran di bawah ini dengan data yang benar ya, Casanian. Acara ini hadir bukan hanya untuk merayakan Hari Kemerdekaan Indonesia, tetapi juga menjadi wadah bagi seluruh tenant Casa Nawasena untuk saling mengenal, membangun pertemanan baru, dan menciptakan kebersamaan melalui berbagai aktivitas yang seru dan penuh keseruan.
                        </p>

                        <p class="mb-2 fw-bold text-danger">Selain mengikuti berbagai lomba, kamu juga bisa menikmati berbagai benefit menarik, seperti:</p>
                        <div class="benefit-list mb-3">
                            <div class="mb-2"><i class="fa-solid fa-camera-retro text-danger me-2"></i> <strong>Photobooth GRATIS</strong> untuk mengabadikan momen bersama teman-teman baru.</div>
                            <div class="mb-2"><i class="fa-solid fa-gift text-danger me-2"></i> <strong>Hadiah menarik</strong> untuk para pemenang lomba.</div>
                            <div><i class="fa-solid fa-spa text-danger me-2"></i> <strong>Gratis 1 Tiket Yoga Class</strong> khusus bagi Casanian yang berpartisipasi dalam rangkaian kegiatan Kenal Sebelum Kenal Banget Vol. II: Casa Nawasena 17Fest 2026.</div>
                        </div>

                        <div class="event-info-pills">
                            <div class="info-pill"><i class="fa-regular fa-calendar-days text-danger me-1"></i> Periode Pendaftaran: 13 Agustus 2026 – 19 Agustus 2026</div>
                            <div class="info-pill"><i class="fa-solid fa-cake-candles text-danger me-1"></i> 🎉 Tanggal Acara: 25 Agustus 2026</div>
                            <div class="info-pill"><i class="fa-solid fa-location-dot text-danger me-1"></i> Lokasi Acara: Casa Nawasena</div>
                        </div>

                        <p class="mt-3 mb-0 text-secondary fst-italic">
                            Mari rayakan semangat kemerdekaan, kenalan dengan teman-teman baru, dan ciptakan momen yang tak terlupakan bersama di Kenal Sebelum Kenal Banget Vol. II: Casa Nawasena 17Fest 2026.
                        </p>
                    </div>

                    <?php if (!empty($error_message)): ?>
                        <div class="alert alert-danger alert-dismissible fade show rounded-3" role="alert">
                            <i class="fa-solid fa-circle-exclamation me-2"></i> <?= sanitize($error_message); ?>
                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    <?php endif; ?>

                    <!-- Form Pendaftaran -->
                    <form action="proses_daftar.php" method="POST" id="formPendaftaran" novalidate>

                        <!-- Field 1: Nama -->
                        <div class="mb-4">
                            <label for="nama" class="form-label form-label-custom">
                                1. Nama Lengkap <span class="text-danger">*</span>
                            </label>
                            <input type="text" class="form-control form-control-custom" id="nama" name="nama" placeholder="Masukkan nama lengkap kamu" required>
                            <div class="invalid-feedback">Nama lengkap wajib diisi.</div>
                        </div>

                        <!-- Field 2: Program Studi -->
                        <div class="mb-4">
                            <label for="program_studi" class="form-label form-label-custom">
                                2. Program Studi <span class="text-danger">*</span>
                            </label>
                            <input type="text" class="form-control form-control-custom" id="program_studi" name="program_studi" placeholder="Teknik Sipil dan Lingkungan / Smart Agriculture" required>
                            <div class="invalid-feedback">Program studi wajib diisi.</div>
                        </div>

                        <!-- Field 3: Fakultas -->
                        <div class="mb-4">
                            <label for="fakultas" class="form-label form-label-custom">
                                3. Fakultas <span class="text-danger">*</span>
                            </label>
                            <input type="text" class="form-control form-control-custom" id="fakultas" name="fakultas" placeholder="FMIPA / FTT" required>
                            <div class="invalid-feedback">Fakultas wajib diisi.</div>
                        </div>

                        <!-- Field 4: Nomor Kamar -->
                        <div class="mb-4">
                            <label for="nomor_kamar" class="form-label form-label-custom">
                                4. Nomor Kamar <span class="text-danger">*</span>
                            </label>
                            <input type="text" class="form-control form-control-custom" id="nomor_kamar" name="nomor_kamar" placeholder="102" required>
                            <div class="invalid-feedback">Nomor kamar wajib diisi.</div>
                        </div>

                        <!-- Field 5: Unit (Dropdown) -->
                        <div class="mb-4">
                            <label for="unit" class="form-label form-label-custom">
                                5. Unit <span class="text-danger">*</span>
                            </label>
                            <select class="form-select form-control-custom" id="unit" name="unit" required>
                                <option value="" selected disabled>Pilih Unit</option>
                                <option value="A1">A1</option>
                                <option value="A2">A2</option>
                                <option value="A3">A3</option>
                                <option value="A4">A4</option>
                                <option value="A5">A5</option>
                                <option value="A6">A6</option>
                                <option value="B7">B7</option>
                                <option value="B8">B8</option>
                                <option value="B9">B9</option>
                                <option value="B1">B1</option>
                                <option value="B10">B10</option>
                                <option value="B11">B11</option>
                                <option value="B12">B12</option>
                                <option value="B12A">B12A</option>
                                <option value="B14">B14</option>
                                <option value="C15">C15</option>
                                <option value="C16">C16</option>
                                <option value="C17">C17</option>
                                <option value="C18">C18</option>
                            </select>
                            <div class="invalid-feedback">Silakan pilih unit terlebih dahulu.</div>
                        </div>

                        <!-- Field 6: Lomba Tepung Karet -->
                        <div class="mb-4">
                            <label class="form-label form-label-custom">
                                6. Bersediakah kamu mengikuti lomba Tepung Karet? <span class="text-danger">*</span>
                            </label>
                            <div class="radio-card-group">
                                <div>
                                    <input type="radio" class="btn-check radio-card-input" name="lomba_tepung_karet" id="karet_ya" value="Bersedia" required>
                                    <label class="radio-card-label w-100" for="karet_ya">
                                        <i class="fa-solid fa-circle-check me-1 text-success"></i> Bersedia
                                    </label>
                                </div>
                                <div>
                                    <input type="radio" class="btn-check radio-card-input" name="lomba_tepung_karet" id="karet_tidak" value="Tidak Bersedia" required>
                                    <label class="radio-card-label w-100" for="karet_tidak">
                                        <i class="fa-solid fa-circle-xmark me-1 text-secondary"></i> Tidak Bersedia
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Field 7: Lomba Estafet Air -->
                        <div class="mb-4">
                            <label class="form-label form-label-custom">
                                7. Bersediakah kamu mengikuti lomba Estafet Air? <span class="text-danger">*</span>
                            </label>
                            <div class="radio-card-group">
                                <div>
                                    <input type="radio" class="btn-check radio-card-input" name="lomba_estafet_air" id="air_ya" value="Bersedia" required>
                                    <label class="radio-card-label w-100" for="air_ya">
                                        <i class="fa-solid fa-circle-check me-1 text-success"></i> Bersedia
                                    </label>
                                </div>
                                <div>
                                    <input type="radio" class="btn-check radio-card-input" name="lomba_estafet_air" id="air_tidak" value="Tidak Bersedia" required>
                                    <label class="radio-card-label w-100" for="air_tidak">
                                        <i class="fa-solid fa-circle-xmark me-1 text-secondary"></i> Tidak Bersedia
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Field 8: Lomba Tepung Kerdus -->
                        <div class="mb-4">
                            <label class="form-label form-label-custom">
                                8. Bersediakah kamu mengikuti lomba Tepung Kerdus? <span class="text-danger">*</span>
                            </label>
                            <div class="radio-card-group">
                                <div>
                                    <input type="radio" class="btn-check radio-card-input" name="lomba_tepung_kerdus" id="kerdus_ya" value="Bersedia" required>
                                    <label class="radio-card-label w-100" for="kerdus_ya">
                                        <i class="fa-solid fa-circle-check me-1 text-success"></i> Bersedia
                                    </label>
                                </div>
                                <div>
                                    <input type="radio" class="btn-check radio-card-input" name="lomba_tepung_kerdus" id="kerdus_tidak" value="Tidak Bersedia" required>
                                    <label class="radio-card-label w-100" for="kerdus_tidak">
                                        <i class="fa-solid fa-circle-xmark me-1 text-secondary"></i> Tidak Bersedia
                                    </label>
                                </div>
                            </div>
                        </div>

                        <button type="submit" class="btn-merah mt-2">
                            <i class="fa-solid fa-paper-plane me-2"></i> Kirim Pendaftaran
                        </button>
                    </form>

                </div>

            </div>
        </div>
    </main>

    <footer>
        <div class="container">
            <p>© 2026 Casa Nawasena 17Fest — Merayakan Semangat Kemerdekaan Indonesia 🇮🇩</p>
            <p><a href="admin/login.php" class="text-decoration-none text-muted"><i class="fa-solid fa-lock me-1"></i> Akses Panitia / Admin</a></p>
        </div>
    </footer>

    <!-- Bootstrap JS CDN -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

    <!-- Client-Side Form Validation Script -->
    <script>
        document.getElementById('formPendaftaran').addEventListener('submit', function(event) {
            if (!this.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            this.classList.add('was-validated');
        });
    </script>
</body>
</html>