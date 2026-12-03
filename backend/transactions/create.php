<?php
require_once __DIR__ . '/../bootstrap.php';
$userId=require_user(); $data=request_data(); verify_csrf($data);
$type=(string)($data['type']??''); $amountInput=$data['amount']??null;
if (!in_array($type,['deposit','withdrawal'],true) || !is_numeric($amountInput)) json_response(['ok'=>false,'message'=>'Invalid transaction details.'],422);
$amount=round((float)$amountInput,2);
if ($amount<100 || $amount>1000000) json_response(['ok'=>false,'message'=>'For this demo, enter an amount from ₦100 to ₦1,000,000.'],422);
try {
    $pdo->beginTransaction();
    $account=account_for_user($pdo,$userId,true);
    if (!$account || $account['status']!=='active') { $pdo->rollBack(); json_response(['ok'=>false,'message'=>'Your account is unavailable.'],403); }
    $before=(float)$account['balance'];
    if ($type==='withdrawal' && $amount>$before) { $pdo->rollBack(); json_response(['ok'=>false,'message'=>'Insufficient demo balance.'],422); }
    $after=$type==='deposit' ? $before+$amount : $before-$amount;
    $update=$pdo->prepare('UPDATE accounts SET balance=? WHERE id=?'); $update->execute([number_format($after,2,'.',''),$account['id']]);
    $ref='TJN'.date('Ymd').strtoupper(bin2hex(random_bytes(4)));
    $insert=$pdo->prepare('INSERT INTO transactions (account_id,reference_code,transaction_type,amount,balance_before,balance_after,description) VALUES (?,?,?,?,?,?,?)');
    $insert->execute([$account['id'],$ref,$type,$amount,$before,$after,'Demo '.$type]);
    $pdo->commit();
    json_response(['ok'=>true,'message'=>ucfirst($type).' completed in demo mode.','balance'=>number_format($after,2,'.',''),'reference'=>$ref]);
} catch(Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    json_response(['ok'=>false,'message'=>'Transaction could not be completed. Please retry.'],500);
}
