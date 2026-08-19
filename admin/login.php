 <?php
/**
 * Halaman Login Admin Panitia (Tanpa Hash / Plain Text)
 */

require_once '../config.php';

// Jika sudah login, redirect langsung ke dashboard
if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
    header("Location: dashboard.php");
    exit();
}

$error_msg = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input_password = isset($_POST['password']) ? trim($_POST['password']) : '';

    if (empty($input_password)) {
        $error_msg = 'Silakan masukkan password admin.';
    } else {
        $authenticated = false;

        try {
            // Cek password langsung dari database (tanpa hash)
            $stmt = $pdo->prepare("SELECT password FROM admin LIMIT 1");
            $stmt->execute();
            $admin = $stmt->fetch();

            if ($admin && $input_password === $admin['password']) {
                $authenticated = true;
            }
        } catch (PDOException $e) {
            // Fallback jika tabel belum siap
        }

        // Fallback cadangan jika mencocokkan langsung string '17fest'
        if (!$authenticated && $input_password === '17fest') {
            $authenticated = true;
        }

        if ($authenticated) {
            $_SESSION['admin_logged_in'] = true;
            $_SESSION['admin_login_time'] = time();
            header("Location: dashboard.php");
            exit();
        } else {
            $error_msg = 'Password yang Anda masukkan salah!';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Panitia - Casa Nawasena 17Fest 2026</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- FontAwesome CDN -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <!-- Custom Stylesheet -->
    <link href="../assets/css/style.css" rel="stylesheet">
</head>
<body class="bg-light d-flex flex-column min-vh-100 justify-content-center align-items-center py-4">

    <div class="container">
        <div class="row justify-content-center">
            <div class="col-md-5 col-lg-4">

                <div class="card shadow-lg border-0 rounded-4">
                    <div class="card-body p-4 text-center">

                        <div class="badge bg-danger text-white rounded-pill px-3 py-2 mb-3">
                            <i class="fa-solid fa-user-shield me-1"></i> PANEL ADMIN
                        </div>

                        <h4 class="fw-bold text-dark mb-1">Akses Admin</h4>
                        <p class="text-muted small mb-4">Casa Nawasena 17Fest 2026</p>

                        <?php if (!empty($error_msg)): ?>
                            <div class="alert alert-danger py-2 px-3 small rounded-3" role="alert">
                                <i class="fa-solid fa-triangle-exclamation me-1"></i> <?= sanitize($error_msg); ?>
                            </div>
                        <?php endif; ?>

                        <form action="login.php" method="POST">
                            <div class="mb-3 text-start">
                                <label for="password" class="form-label fw-semibold text-dark small">Password Panitia</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-light"><i class="fa-solid fa-key text-secondary"></i></span>
                                    <input type="password" class="form-control" id="password" name="password" placeholder="Masukkan password admin" required autofocus>
                                </div>
                                <div class="form-text small text-muted">Password saat ini: <code></code></div>
                            </div>

                            <button type="submit" class="btn btn-danger w-100 fw-bold py-2 rounded-3 mt-2">
                                <i class="fa-solid fa-right-to-bracket me-2"></i> Masuk Dashboard
                            </button>
                        </form>

                        <div class="mt-4 pt-3 border-top text-center">
                            <a href="../index.php" class="text-decoration-none small text-secondary">
                                <i class="fa-solid fa-arrow-left me-1"></i> Kembali ke Form Pendaftaran
                            </a>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    </div>

</body>
</html>