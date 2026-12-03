<?php
require_once __DIR__ . '/../bootstrap.php';
$userId = require_user(); $data=request_data(); verify_csrf($data);
$current=(string)($data['current_password']??''); $new=(string)($data['new_password']??'');
$stmt=$pdo->prepare('SELECT password_hash FROM users WHERE id=?'); $stmt->execute([$userId]); $row=$stmt->fetch();
if (!$row || !password_verify($current,$row['password_hash'])) json_response(['ok'=>false,'message'=>'Current password is incorrect.'],422);
if (strlen($new)<10) json_response(['ok'=>false,'message'=>'New password must contain at least 10 characters.'],422);
$stmt=$pdo->prepare('UPDATE users SET password_hash=? WHERE id=?'); $stmt->execute([password_hash($new,PASSWORD_DEFAULT),$userId]);
json_response(['ok'=>true,'message'=>'Password changed successfully.']);
