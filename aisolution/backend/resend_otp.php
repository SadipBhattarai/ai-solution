<?php
// backend/resend_otp.php
session_start();
header('Content-Type: application/json');
require __DIR__ . '/config.php';

// allow resend only after password step
if (empty($_SESSION['otp_allowed'])) {
  echo json_encode(['status'=>'error','message'=>'Unauthorized']); exit;
}

// manual PHPMailer include
$base = __DIR__ . '/PHPMailer/src/';
if (!file_exists($base.'PHPMailer.php') || !file_exists($base.'SMTP.php') || !file_exists($base.'Exception.php')) {
  echo json_encode(['status'=>'error','message'=>'PHPMailer not found']); exit;
}
require_once $base.'PHPMailer.php';
require_once $base.'SMTP.php';
require_once $base.'Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// regenerate OTP
$code = random_int(100000, 999999);
$_SESSION['otp'] = [
  'email'   => ADMIN_EMAIL,
  'code'    => (string)$code,
  'expires' => time() + OTP_TTL_SECONDS
];

try {
  $mail = new PHPMailer(true);
  $mail->isSMTP();
  $mail->Host       = 'smtp.gmail.com';
  $mail->SMTPAuth   = true;
  $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
  $mail->Port       = 587;

  $mail->Username   = GMAIL_USER;
  $mail->Password   = GMAIL_APP_PASSWORD;

  $mail->setFrom('no-reply@aisolution.com', 'AI Solution');

// Where to send the OTP:
$mail->addAddress(ADMIN_EMAIL);

// (optional) Where replies should go:
$mail->addReplyTo('support@aisolution.com', 'AI Solution Support');

  $ttlMins  = (int)(OTP_TTL_SECONDS/60);
  $codeHtml = htmlspecialchars((string)$code, ENT_QUOTES, 'UTF-8');

  $mail->Subject = 'Your AI Solution verification code';
  $mail->isHTML(true);
  $mail->Body = '
<!doctype html><html><body style="margin:0;padding:24px;background:#0b0b0d;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%"><tr><td align="center">
    <table width="600" style="width:600px;max-width:100%;background:#111317;border-radius:16px;border:1px solid #1c1f28" cellpadding="0" cellspacing="0">
      <tr><td align="center" style="padding:28px 24px 8px">
        <div style="width:44px;height:44px;border-radius:12px;background:conic-gradient(from 180deg,#86e3ff,#7c5cff,#86e3ff);box-shadow:0 0 18px rgba(124,92,255,.35)"></div>
        <div style="font-size:20px;font-weight:800;color:#e7e9ea;margin-top:12px">AI Solution</div>
      </td></tr>
      <tr><td align="center" style="padding:6px 24px 0">
        <div style="font-size:22px;line-height:28px;font-weight:800;color:#f1f3f5">Your new verification code</div>
      </td></tr>
      <tr><td align="center" style="padding:8px 24px 20px">
        <div style="background:#151922;border:1px solid #222833;border-radius:12px;padding:22px 16px;max-width:520px;color:#e9ecef;font-weight:800;font-size:36px;letter-spacing:8px">'.$codeHtml.'</div>
      </td></tr>
      <tr><td align="center" style="padding:0 24px 28px">
        <div style="color:#8e96a3;font-size:12px">Expires in '.$ttlMins.' minute'.($ttlMins===1?'':'s').'.</div>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>';
  $mail->AltBody = "New code: $code (expires in $ttlMins minute".($ttlMins===1?'':'s').')';

  $mail->send();
  echo json_encode(['status'=>'ok']);
} catch (Exception $e) {
  echo json_encode(['status'=>'error','message'=>($mail->ErrorInfo ?: 'Could not resend OTP')]);
}
