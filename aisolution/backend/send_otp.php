<?php
session_start();
header('Content-Type: application/json');

// Try Composer first; if not found, load from PHPMailer/src
$autoload = __DIR__ . '/vendor/autoload.php';
if (file_exists($autoload)) {
  require $autoload;
} else {
  require __DIR__ . '/PHPMailer/src/PHPMailer.php';
  require __DIR__ . '/PHPMailer/src/SMTP.php';
  require __DIR__ . '/PHPMailer/src/Exception.php';
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
if (!$email) { echo json_encode(['status'=>'error','message'=>'Invalid email']); exit; }

// basic per-session rate limit
$_SESSION['otp_attempts'] = $_SESSION['otp_attempts'] ?? 0;
if ($_SESSION['otp_attempts'] > 50) { echo json_encode(['status'=>'error','message'=>'Rate limit']); exit; }
$_SESSION['otp_attempts']++;

$code = random_int(100000, 999999);
$_SESSION['otp'] = [
  'email'   => $email,
  'code'    => (string)$code,
  'expires' => time() + 300 // 5 minutes
];

try {
  $mail = new PHPMailer(true);
  $mail->isSMTP();
  $mail->Host       = 'smtp.gmail.com';
  $mail->SMTPAuth   = true;
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
  $mail->Port       = 587;

  // YOUR GMAIL + APP PASSWORD (you provided)
  $mail->Username   = 'sadipbhattarai97@gmail.com';
  $mail->Password   = 'jxnq caan bhbi zdns'; // App Password (keep safe)

  $mail->setFrom('no-reply@yourdomain.com', 'AI Solution');

  // Where to send the OTP:
  $mail->addAddress(ADMIN_EMAIL);
  
  // (optional) Where replies should go:
  $mail->addReplyTo('support@yourdomain.com', 'AI Solution Support');

  $mail->Subject = 'Your verification code';
  $mail->isHTML(true);
  $mail->Body = '
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#111">
      <p>Your verification code is:</p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;">'.$code.'</div>
      <p style="color:#555">This code expires in <strong>5 minutes</strong>.</p>
    </div>';
  $mail->AltBody = "Your verification code is: $code (expires in 5 minutes).";

  $mail->send();
  echo json_encode(['status'=>'ok']);
} catch (Exception $e) {
  error_log('PHPMailer Gmail error: '.$mail->ErrorInfo);
  echo json_encode(['status'=>'error','message'=>'Could not send OTP']);
}
