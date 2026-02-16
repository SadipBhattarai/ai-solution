<?php
// Admin: toggle publish flag for a feedback row (POST id, published)
header('Content-Type: application/json; charset=utf-8');
session_start(); // inline admin check (since auth.php is missing)
if (empty($_SESSION['is_admin'])) {
  http_response_code(401);
  echo json_encode(['ok'=>false,'error'=>'unauthorized']);
  exit;
}
require __DIR__ . '/db.php';

$id = (int)($_POST['id'] ?? 0);
$published = (int)($_POST['published'] ?? 0);
if ($id <= 0) {
  http_response_code(400);
  echo json_encode(['ok'=>false,'error'=>'missing id']);
  exit;
}

try {
  $stmt = $conn->prepare("UPDATE feedback SET published=? WHERE id=?");
  $stmt->bind_param("ii", $published, $id);
  $ok = $stmt->execute();
  $stmt->close();
  echo json_encode(['ok'=>$ok ? true : false, 'published'=>$published ? 1 : 0]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'server_error']);
}
$conn->close();