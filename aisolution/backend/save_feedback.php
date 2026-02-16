<?php
// Saves a new feedback entry as UNPUBLISHED (published=0).
// Expects: POST name, email, rating (1..5), comment
header('Content-Type: text/plain; charset=utf-8');
require __DIR__ . '/db.php';

$name    = trim($_POST['name'] ?? '');
$email   = trim($_POST['email'] ?? '');
$rating  = (int)($_POST['rating'] ?? 0);
$comment = trim($_POST['comment'] ?? '');

if ($name === '' || $email === '' || $rating < 1 || $rating > 5 || $comment === '') {
  http_response_code(400);
  echo "Invalid input";
  exit;
}
if (mb_strlen($name) > 100 || mb_strlen($email) > 140 || mb_strlen($comment) > 2000) {
  http_response_code(400);
  echo "Input too long";
  exit;
}

try {
  $stmt = $conn->prepare("INSERT INTO feedback (name, email, rating, comment, published, created_at)
                          VALUES (?, ?, ?, ?, 0, NOW())");
  $stmt->bind_param("ssis", $name, $email, $rating, $comment);
  if (!$stmt->execute()) {
    http_response_code(500);
    echo "Server error";
  } else {
    echo "success";
  }
  $stmt->close();
} catch (Throwable $e) {
  http_response_code(500);
  echo "Server error";
}
$conn->close();
