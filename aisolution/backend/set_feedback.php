<?php
header('Content-Type: application/json; charset=utf-8');

// Always start session BEFORE any output
session_start();

// If you use an auth include, keep it here (and ensure it calls session_start too)
// require __DIR__ . '/auth.php';

if (empty($_SESSION['is_admin'])) {
  http_response_code(401);
  echo json_encode(['ok' => false, 'error' => 'unauthorized']);
  exit;
}

require __DIR__ . '/db.php'; // $conn (mysqli) OR $pdo (PDO) – be consistent

$id = (int)($_POST['id'] ?? 0);
$published = (int)($_POST['published'] ?? 0);

if ($id <= 0 || ($published !== 0 && $published !== 1)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'bad_input']);
  exit;
}

try {
  // mysqli example:
  $stmt = $conn->prepare("UPDATE feedback SET published=? WHERE id=?");
  $stmt->bind_param("ii", $published, $id);
  $ok = $stmt->execute();
  $stmt->close();

  echo json_encode(['ok' => (bool)$ok, 'published' => $published]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'server_error']);
}
