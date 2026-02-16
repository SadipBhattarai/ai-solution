<?php
// Admin: delete a feedback row by id
header('Content-Type: application/json; charset=utf-8');
session_start(); // inline admin check
if (empty($_SESSION['is_admin'])) {
  http_response_code(401);
  echo json_encode(['ok'=>false,'error'=>'unauthorized']);
  exit;
}
require __DIR__ . '/db.php';

$id = (int)($_POST['id'] ?? 0);
if ($id <= 0) { echo json_encode(['ok'=>false,'error'=>'missing id']); exit; }

try {
  $stmt = $conn->prepare("DELETE FROM feedback WHERE id=?");
  $stmt->bind_param("i", $id);
  $ok = $stmt->execute();
  $stmt->close();
  echo json_encode(['ok'=>$ok ? true : false, 'msg'=>$ok ? 'success' : 'failed']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'error'=>'server_error']);
}
$conn->close();
