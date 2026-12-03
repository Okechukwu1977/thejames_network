<?php
require_once __DIR__ . '/../bootstrap.php';
$userId = require_user();
$stmt = $pdo->prepare('SELECT u.id,u.full_name,u.email,u.phone,u.profile_photo,u.created_at,a.account_number,a.account_type,a.balance,a.status FROM users u JOIN accounts a ON a.user_id=u.id WHERE u.id=?');
$stmt->execute([$userId]);
$user = $stmt->fetch();
if (!$user) json_response(['ok'=>false,'message'=>'Account not found.'],404);
json_response(['ok'=>true,'user'=>$user,'csrf'=>csrf_token()]);
