 <?php
/**
 * Dashboard Admin
 * Menampilkan statistik, tabel peserta, pencarian, filter, dan tombol ekspor
 */

require_once '../config.php';
checkAdminLogin();

// Parameter Filter & Pencarian
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$checkin_filter = isset($_GET['checkin']) ? trim($_GET['checkin']) : 'Semua';
$lomba_filter = isset($_GET['lomba']) ? trim($_GET['lomba']) : 'Semua';
$tanggal_mulai = isset($_GET['tanggal_mulai']) ? trim($_GET['tanggal_mulai']) : '';
$tanggal_akhir = isset($_GET['tanggal_akhir']) ? trim($_GET['tanggal_akhir']) : '';

// Pagination Setup
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? (int)$_GET['page'] : 1;
$limit = 10;
$offset = ($page - 1) * $limit;

// Query Statistik Ringkasan
$total_peserta = $pdo->query("SELECT COUNT(*) FROM peserta")->fetchColumn();
$total_checkin = $pdo->query("SELECT COUNT(*) FROM peserta WHERE status_checkin = 'Sudah'")->fetchColumn();
$total_belum_checkin = $total_peserta - $total_checkin;

$total_karet = $pdo->query("SELECT COUNT(*) FROM peserta WHERE lomba_tepung_karet = 'Bersedia'")->fetchColumn();
$total_air = $pdo->query("SELECT COUNT(*) FROM peserta WHERE lomba_estafet_air = 'Bersedia'")->fetchColumn();
$total_kerdus = $pdo->query("SELECT COUNT(*) FROM peserta WHERE lomba_tepung_kerdus = 'Bersedia'")->fetchColumn();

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

// Filter Rentang Tanggal Daftar (created_at)
// Validasi format tanggal YYYY-MM-DD agar aman digunakan di query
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

// Count Total Filtered Rows for Pagination
$count_stmt = $pdo->prepare("SELECT COUNT(*) FROM peserta $where_clause");
$count_stmt->execute($params);
$total_filtered = $count_stmt->fetchColumn();
$total_pages = ceil($total_filtered / $limit);
if ($total_pages < 1) $total_pages = 1;

// Fetch Filtered Data for Current Page
$sql = "SELECT * FROM peserta $where_clause ORDER BY id DESC LIMIT $limit OFFSET $offset";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$peserta_list = $stmt->fetchAll();

// Query string untuk dipakai ulang di link pagination & ekspor CSV
$query_params = http_build_query([
    'search' => $search,
    'checkin' => $checkin_filter,
    'lomba' => $lomba_filter,
    'tanggal_mulai' => $tanggal_mulai,
    'tanggal_akhir' => $tanggal_akhir
]);
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Admin - Casa Nawasena 17Fest 2026</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- FontAwesome CDN -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <!-- Custom Stylesheet -->
    <link href="../assets/css/style.css" rel="stylesheet">
    <!-- Override Font: Italic -->
    <style>
        body {
            font-style: italic;
        }
        /* Ikon Font Awesome dikecualikan agar tetap tampil normal (bukan skew/miring) */
        .fa, .fas, .far, .fab, .fa-solid, .fa-regular, .fa-brands, i[class^="fa-"] {
            font-style: normal;
        }
    </style>
</head>
<body class="bg-light">

    <!-- Navbar Admin -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-danger border-bottom border-warning border-3 shadow-sm">
        <div class="container-fluid px-4">
            <a class="navbar-brand fw-bold" href="dashboard.php">
                <i class="fa-solid fa-flag me-2"></i> Panitia 17Fest 2026
            </a>
            <div class="d-flex align-items-center gap-2">
                <a href="scan.php" class="btn btn-warning btn-sm fw-bold px-3">
                    <i class="fa-solid fa-qrcode me-1"></i> Scan QR Kehadiran
                </a>
                <a href="logout.php" class="btn btn-outline-light btn-sm px-3" onclick="return confirm('Yakin ingin keluar?');">
                    <i class="fa-solid fa-right-from-bracket me-1"></i> Logout
                </a>
            </div>
        </div>
    </nav>

    <main class="container-fluid px-4 my-4">

        <!-- Banner Judul -->
        <div class="d-md-flex align-items-center justify-content-between mb-4">
            <div>
                <h2 class="fw-bold text-dark mb-1">Dashboard Data Peserta</h2>
                <p class="text-muted mb-0">Sistem Pendaftaran & Check-in Lomba Casa Nawasena 17Fest 2026</p>
            </div>
            <div class="mt-3 mt-md-0 d-flex gap-2">
                <a href="scan.php" class="btn btn-danger fw-bold shadow-sm">
                    <i class="fa-solid fa-camera me-1"></i> Buka Kamera Scanner
                </a>
                <a href="export_csv.php?<?= $query_params; ?>" class="btn btn-success fw-bold shadow-sm">
                    <i class="fa-solid fa-file-csv me-1"></i> Ekspor ke CSV
                </a>
            </div>
        </div>

        <!-- Ringkasan Statistik -->
        <div class="row g-3 mb-4">
            <div class="col-6 col-md-4 col-lg-2">
                <div class="stat-card border-start border-danger border-4">
                    <div class="text-muted small fw-semibold">Total Peserta</div>
                    <div class="fs-3 fw-bold text-danger"><?= number_format($total_peserta); ?></div>
                    <div class="small text-secondary">Terdaftar</div>
                </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
                <div class="stat-card border-start border-success border-4">
                    <div class="text-muted small fw-semibold">Sudah Check-in</div>
                    <div class="fs-3 fw-bold text-success"><?= number_format($total_checkin); ?></div>
                    <div class="small text-secondary">Hadir di lokasi</div>
                </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
                <div class="stat-card border-start border-warning border-4">
                    <div class="text-muted small fw-semibold">Belum Check-in</div>
                    <div class="fs-3 fw-bold text-warning"><?= number_format($total_belum_checkin); ?></div>
                    <div class="small text-secondary">Belum scan</div>
                </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
                <div class="stat-card border-start border-info border-4">
                    <div class="text-muted small fw-semibold">Tepung Karet</div>
                    <div class="fs-3 fw-bold text-info"><?= number_format($total_karet); ?></div>
                    <div class="small text-secondary">Peserta bersedia</div>
                </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
                <div class="stat-card border-start border-primary border-4">
                    <div class="text-muted small fw-semibold">Estafet Air</div>
                    <div class="fs-3 fw-bold text-primary"><?= number_format($total_air); ?></div>
                    <div class="small text-secondary">Peserta bersedia</div>
                </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
                <div class="stat-card border-start border-purple border-4" style="border-left-color: #8b5cf6 !important;">
                    <div class="text-muted small fw-semibold">Tepung Kerdus</div>
                    <div class="fs-3 fw-bold" style="color: #8b5cf6;"><?= number_format($total_kerdus); ?></div>
                    <div class="small text-secondary">Peserta bersedia</div>
                </div>
            </div>
        </div>

        <!-- Form Pencarian & Fitur Filtrasi -->
        <div class="card border-0 shadow-sm rounded-3 mb-4">
            <div class="card-body p-3">
                <form action="dashboard.php" method="GET" class="row g-2 align-items-center">
                    
                    <!-- Search input -->
                    <div class="col-md-4">
                        <div class="input-group">
                            <span class="input-group-text bg-white border-end-0"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
                            <input type="text" name="search" class="form-control border-start-0" placeholder="Cari nama, unit, kamar, atau kode registrasi..." value="<?= sanitize($search); ?>">
                        </div>
                    </div>

                    <!-- Filter Check-in -->
                    <div class="col-md-4">
                        <div class="input-group">
                            <label class="input-group-text bg-light"><i class="fa-solid fa-user-check text-muted me-1"></i> Check-in</label>
                            <select name="checkin" class="form-select">
                                <option value="Semua" <?= $checkin_filter === 'Semua' ? 'selected' : ''; ?>>Semua Status</option>
                                <option value="Sudah" <?= $checkin_filter === 'Sudah' ? 'selected' : ''; ?>>Sudah Check-in</option>
                                <option value="Belum" <?= $checkin_filter === 'Belum' ? 'selected' : ''; ?>>Belum Check-in</option>
                            </select>
                        </div>
                    </div>

                    <!-- Filter Lomba -->
                    <div class="col-md-4">
                        <div class="input-group">
                            <label class="input-group-text bg-light"><i class="fa-solid fa-trophy text-muted me-1"></i> Lomba</label>
                            <select name="lomba" class="form-select">
                                <option value="Semua" <?= $lomba_filter === 'Semua' ? 'selected' : ''; ?>>Semua Lomba</option>
                                <option value="karet" <?= $lomba_filter === 'karet' ? 'selected' : ''; ?>>Tepung Karet (Bersedia)</option>
                                <option value="air" <?= $lomba_filter === 'air' ? 'selected' : ''; ?>>Estafet Air (Bersedia)</option>
                                <option value="kerdus" <?= $lomba_filter === 'kerdus' ? 'selected' : ''; ?>>Tepung Kerdus (Bersedia)</option>
                            </select>
                        </div>
                    </div>

                    <!-- Filter Tanggal Daftar (Dari) -->
                    <div class="col-md-4">
                        <div class="input-group">
                            <label class="input-group-text bg-light"><i class="fa-solid fa-calendar-day text-muted me-1"></i> Dari</label>
                            <input type="date" name="tanggal_mulai" class="form-control" value="<?= sanitize($tanggal_mulai); ?>">
                        </div>
                    </div>

                    <!-- Filter Tanggal Daftar (Sampai) -->
                    <div class="col-md-4">
                        <div class="input-group">
                            <label class="input-group-text bg-light"><i class="fa-solid fa-calendar-check text-muted me-1"></i> Sampai</label>
                            <input type="date" name="tanggal_akhir" class="form-control" value="<?= sanitize($tanggal_akhir); ?>">
                        </div>
                    </div>

                    <!-- Submit & Reset Button -->
                    <div class="col-md-4 d-flex gap-2">
                        <button type="submit" class="btn btn-danger w-100 fw-bold">
                            <i class="fa-solid fa-filter me-1"></i> Filter
                        </button>
                        <a href="dashboard.php" class="btn btn-outline-secondary" title="Reset Filter">
                            <i class="fa-solid fa-rotate"></i>
                        </a>
                    </div>

                </form>
            </div>
        </div>

        <!-- Tabel Data Peserta -->
        <div class="card border-0 shadow-sm rounded-3">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h6 class="fw-bold mb-0 text-dark">
                    <i class="fa-solid fa-list text-danger me-2"></i>Daftar Peserta Terdaftar (<?= number_format($total_filtered); ?>)
                </h6>
                <span class="badge bg-light text-dark border">Halaman <?= $page; ?> dari <?= $total_pages; ?></span>
            </div>

            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th class="ps-3" style="width: 50px;">#</th>
                            <th>Kode Registrasi</th>
                            <th>Nama Peserta</th>
                            <th>Unit</th>
                            <th>No. Kamar</th>
                            <th>Tepung Karet</th>
                            <th>Estafet Air</th>
                            <th>Tepung Kerdus</th>
                            <th>Status Kehadiran</th>
                            <th>Waktu Daftar</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($peserta_list)): ?>
                            <tr>
                                <td colspan="10" class="text-center py-5 text-muted">
                                    <i class="fa-solid fa-folder-open fs-2 mb-2 d-block"></i>
                                    Tidak ada data peserta yang sesuai dengan filter pencarian.
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php $no = $offset + 1; foreach ($peserta_list as $p): ?>
                                <tr>
                                    <td class="ps-3 text-muted small"><?= $no++; ?></td>
                                    <td>
                                        <span class="font-monospace fw-bold text-danger bg-light px-2 py-1 rounded border">
                                            <?= sanitize($p['kode_registrasi']); ?>
                                        </span>
                                    </td>
                                    <td class="fw-bold text-dark"><?= sanitize($p['nama']); ?></td>
                                    <td><span class="badge bg-secondary"><?= sanitize($p['unit']); ?></span></td>
                                    <td class="fw-semibold text-dark"><?= sanitize($p['nomor_kamar']); ?></td>
                                    <td>
                                        <?php if ($p['lomba_tepung_karet'] === 'Bersedia'): ?>
                                            <span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Ya</span>
                                        <?php else: ?>
                                            <span class="badge bg-light text-muted border">Tidak</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <?php if ($p['lomba_estafet_air'] === 'Bersedia'): ?>
                                            <span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Ya</span>
                                        <?php else: ?>
                                            <span class="badge bg-light text-muted border">Tidak</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <?php if ($p['lomba_tepung_kerdus'] === 'Bersedia'): ?>
                                            <span class="badge bg-success"><i class="fa-solid fa-check me-1"></i> Ya</span>
                                        <?php else: ?>
                                            <span class="badge bg-light text-muted border">Tidak</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <?php if ($p['status_checkin'] === 'Sudah'): ?>
                                            <span class="badge-checkin-sudah">
                                                <i class="fa-solid fa-circle-check me-1"></i> Sudah Check-in
                                            </span>
                                            <div class="small text-muted mt-1 fs-7">
                                                <?= date('d/m/Y H:i', strtotime($p['waktu_checkin'])); ?>
                                            </div>
                                        <?php else: ?>
                                            <span class="badge-checkin-belum">
                                                <i class="fa-solid fa-clock me-1"></i> Belum Scan
                                            </span>
                                        <?php endif; ?>
                                    </td>
                                    <td class="small text-muted">
                                        <?= date('d M Y, H:i', strtotime($p['created_at'])); ?>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>

            <!-- Pagination Footer -->
            <?php if ($total_pages > 1): ?>
                <div class="card-footer bg-white py-3 d-flex justify-content-between align-items-center">
                    <div class="small text-muted">
                        Menampilkan <?= count($peserta_list); ?> dari <?= $total_filtered; ?> total hasil
                    </div>
                    <nav>
                        <ul class="pagination pagination-sm mb-0">
                            <li class="page-item <?= ($page <= 1) ? 'disabled' : ''; ?>">
                                <a class="page-item-link page-link" href="?page=<?= $page - 1; ?>&<?= $query_params; ?>">
                                    <i class="fa-solid fa-chevron-left"></i>
                                </a>
                            </li>

                            <?php for ($i = 1; $i <= $total_pages; $i++): ?>
                                <li class="page-item <?= ($i === $page) ? 'active' : ''; ?>">
                                    <a class="page-link" href="?page=<?= $i; ?>&<?= $query_params; ?>"><?= $i; ?></a>
                                </li>
                            <?php endfor; ?>

                            <li class="page-item <?= ($page >= $total_pages) ? 'disabled' : ''; ?>">
                                <a class="page-link" href="?page=<?= $page + 1; ?>&<?= $query_params; ?>">
                                    <i class="fa-solid fa-chevron-right"></i>
                                </a>
                            </li>
                        </ul>
                    </nav>
                </div>
            <?php endif; ?>

        </div>

    </main>

    <!-- Bootstrap JS CDN -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>