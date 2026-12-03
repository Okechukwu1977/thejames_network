<?php
require_once __DIR__ . '/../bootstrap.php';
$userId = require_user();
$data = request_data(); verify_csrf($data);
$name = trim((string)($data['full_name'] ?? ''));
$phone = trim((string)($data['phone'] ?? ''));
if (mb_strlen($name)<2 || strlen($phone)<7) json_response(['ok'=>false,'message'=>'Enter a valid name and phone number.'],422);
$stmt=$pdo->prepare('UPDATE users SET full_name=?,phone=? WHERE id=?');
$stmt->execute([$name,$phone,$userId]);
json_response(['ok'=>true,'message'=>'Profile updated.']);
