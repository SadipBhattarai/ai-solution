<?php
// backend/check_auth.php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['is_admin']) || $_SESSION['is_admin'] !== true) {
  http_response_code(401);
  echo json_encode(['ok'=>false]);
  exit;
}

echo json_encode(['ok'=>true]);
