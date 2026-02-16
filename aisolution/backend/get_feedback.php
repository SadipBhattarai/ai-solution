<?php
// Returns feedback rows.
// - scope=public : ONLY published=1 (public site)
// - default/admin: all rows (admin dashboard)
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php'; // provides $conn (mysqli)

$scope = $_GET['scope'] ?? 'admin';

try {
  if ($scope === 'public') {
    $sql = "SELECT id, name, email, rating, comment, created_at
            FROM feedback
            WHERE published = 1
            ORDER BY created_at DESC";
    $res = $conn->query($sql);
  } else {
    $sql = "SELECT id, name, email, rating, comment, published, created_at
            FROM feedback
            ORDER BY created_at DESC";
    $res = $conn->query($sql);
  }

  $rows = [];
  if ($res) {
    while ($row = $res->fetch_assoc()) { $rows[] = $row; }
  }
  echo json_encode($rows);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'server_error']);
}
$conn->close();
