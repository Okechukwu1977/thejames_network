<?php
require_once __DIR__ . '/../bootstrap.php';
$data = request_data();
verify_csrf($data);
$email = strtolower(trim((string)($data['email'] ?? '')));
$password = (string)($data['password'] ?? '');
$stmt = $pdo->prepare('SELECT id,password_hash FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();
if (!$user || !password_verify($password, $user['password_hash'])) {
    json_response(['ok'=>false,'message'=>'Email or password is incorrect.'], 401);
}
session_regenerate_id(true);
$_SESSION['user_id'] = (int)$user['id'];
$_SESSION['csrf'] = bin2hex(random_bytes(32));
$log = $pdo->prepare("INSERT INTO login_logs (user_id,event_type,ip_address) VALUES (?,'login',?)");
$log->execute([(int)$user['id'], $_SERVER['REMOTE_ADDR'] ?? null]);
json_response(['ok'=>true,'message'=>'Welcome back.','redirect'=>'dashboard.html']);
