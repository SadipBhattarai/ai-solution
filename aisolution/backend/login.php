<?php
// backend/login.php
session_start();
header('Content-Type: application/json');
require __DIR__ . '/config.php';

// manual PHPMailer include
$base = __DIR__ . '/PHPMailer/src/';
if (!file_exists($base.'PHPMailer.php') || !file_exists($base.'SMTP.php') || !file_exists($base.'Exception.php')) {
  echo json_encode(['status'=>'error','message'=>'PHPMailer not found. Put PHPMailer/src under backend/PHPMailer/src']); 
  exit;
}
require_once $base.'PHPMailer.php';
require_once $base.'SMTP.php';
require_once $base.'Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// 1) check password
$pass = $_POST['password'] ?? '';
if (!is_string($pass) || $pass === '') { echo json_encode(['status'=>'error','message'=>'Password required']); exit; }
if ($pass !== ADMIN_PASSWORD) { echo json_encode(['status'=>'error','message'=>'Invalid password']); exit; }

// 2) rate limit
$_SESSION['otp_sends'] = $_SESSION['otp_sends'] ?? 0;
if ($_SESSION['otp_sends'] > 50) { echo json_encode(['status'=>'error','message'=>'Rate limit exceeded']); exit; }
$_SESSION['otp_sends']++;

// 3) generate + store
$code = random_int(100000, 999999);
$_SESSION['otp'] = [
  'email'   => ADMIN_EMAIL,
  'code'    => (string)$code,
  'expires' => time() + OTP_TTL_SECONDS
];
$_SESSION['otp_allowed'] = true; // allow resend

// 4) send email (dark template)
try {
  $mail = new PHPMailer(true);
  $mail->isSMTP();
  $mail->Host       = 'smtp.gmail.com';
  $mail->SMTPAuth   = true;
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
  $mail->Port       = 587;

  $mail->Username   = GMAIL_USER;
  $mail->Password   = GMAIL_APP_PASSWORD;

  $mail->setFrom("no-reply@aisolution.com", 'AI Solution');
  $mail->addAddress(ADMIN_EMAIL);

  $ttlMins  = (int)(OTP_TTL_SECONDS/60);
  $codeHtml = htmlspecialchars((string)$code, ENT_QUOTES, 'UTF-8');

  $mail->Subject = 'Your AI Solution verification code';
  $mail->isHTML(true);
  $mail->Body = '
<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light">
<title>AI Solution — Verify</title></head>
<body style="margin:0;padding:24px;background:#0b0b0d;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#111317;border-radius:16px;overflow:hidden;border:1px solid #1c1f28;">
        <tr><td align="center" style="padding:28px 24px 8px;">
          <div style="width:44px;height:44px;border-radius:12px;background:conic-gradient(from 180deg,#86e3ff,#7c5cff,#86e3ff);box-shadow:0 0 18px rgba(124,92,255,.35);"></div>
          <div style="font-size:20px;font-weight:800;color:#e7e9ea;margin-top:12px;">AI Solution</div>
        </td></tr>
        <tr><td align="center" style="padding:6px 24px 0;">
          <div style="font-size:22px;line-height:28px;font-weight:800;color:#f1f3f5;">Verify your sign-in</div>
        </td></tr>
        <tr><td align="center" style="padding:8px 24px 16px;">
          <div style="max-width:520px;color:#aab2ba;font-size:14px;line-height:20px;">
            We received a sign-in attempt. Enter the code below in the browser where you initiated login.
          </div>
        </td></tr>
        <tr><td align="center" style="padding:8px 24px 20px;">
          <div style="background:#151922;border:1px solid #222833;border-radius:12px;padding:22px 16px;max-width:520px;color:#e9ecef;font-weight:800;font-size:36px;letter-spacing:8px;">'.$codeHtml.'</div>
        </td></tr>
        <tr><td align="center" style="padding:4px 24px 24px;">
          <div style="max-width:520px;color:#8e96a3;font-size:13px;line-height:19px;">
            If you did not try to sign in, ignore this email. The code is active for '.$ttlMins.' minute'.($ttlMins===1?'':'s').'.
          </div>
        </td></tr>
        <tr><td style="padding:0 24px 14px;"><div style="height:1px;background:#1c1f28;"></div></td></tr>
        <tr><td align="center" style="padding:0 24px 28px;">
          <div style="color:#8e96a3;font-size:12px;line-height:18px;">© '.date('Y').' AI Solution. All rights reserved.</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>';
  $mail->AltBody = "AI Solution\n\nVerification code: $code\nThis code expires in $ttlMins minute".($ttlMins===1?'':'s').". If you didn't request this, ignore this email.";

  $mail->send();
  echo json_encode(['status'=>'ok','email'=>ADMIN_EMAIL]);
} catch (Exception $e) {
  echo json_encode(['status'=>'error','message'=>($mail->ErrorInfo ?: 'Could not send OTP')]);
}
