<?php
require_once __DIR__ . '/../bootstrap.php';
$userId=require_user();
$account=account_for_user($pdo,$userId);
$stmt=$pdo->prepare('SELECT t.reference_code,t.transaction_type,t.amount,t.balance_after,t.description,t.status,t.created_at FROM transactions t WHERE t.account_id=? ORDER BY t.id DESC LIMIT 100');
$stmt->execute([$account['id']]);
json_response(['ok'=>true,'transactions'=>$stmt->fetchAll()]);
