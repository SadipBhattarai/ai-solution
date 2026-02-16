<?php
// backend/verify_otp.php
session_start();
header('Content-Type: application/json');

// expects POST code
$code = $_POST['code'] ?? '';
if (!isset($_SESSION['otp'])) {
  echo json_encode(['status'=>'error','message'=>'No OTP in session']); exit;
}
$otp = $_SESSION['otp'];

if (time() > $otp['expires']) {
  unset($_SESSION['otp']);
  echo json_encode(['status'=>'error','message'=>'Code expired']); exit;
}

if ($code !== $otp['code']) {
  echo json_encode(['status'=>'error','message'=>'Invalid code']); exit;
}

// success
unset($_SESSION['otp']);
$_SESSION['is_admin'] = true;       // <-- flag for dashboard
echo json_encode(['status'=>'ok', 'redirect' => 'dashboard.html']);
