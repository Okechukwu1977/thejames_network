<?php
require_once __DIR__ . '/../bootstrap.php';
$data = request_data();
verify_csrf($data);
$name = trim((string)($data['full_name'] ?? ''));
$email = strtolower(trim((string)($data['email'] ?? '')));
$phone = trim((string)($data['phone'] ?? ''));
$password = (string)($data['password'] ?? '');

if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($phone) < 7 || strlen($password) < 10) {
    json_response(['ok'=>false,'message'=>'Enter a valid name, email, phone number and password (at least 10 characters).'], 422);
}
try {
    $pdo->beginTransaction();
    $stmt = $pdo->prepare('INSERT INTO users (full_name,email,phone,password_hash) VALUES (?,?,?,?)');
    $stmt->execute([$name,$email,$phone,password_hash($password, PASSWORD_DEFAULT)]);
    $userId = (int)$pdo->lastInsertId();
    // Generate a unique 10-digit demo account number.
    do {
        $accountNo = (string)random_int(1000000000, 9999999999);
        $check = $pdo->prepare('SELECT id FROM accounts WHERE account_number = ?');
        $check->execute([$accountNo]);
    } while ($check->fetch());
    $stmt = $pdo->prepare('INSERT INTO accounts (user_id,account_number) VALUES (?,?)');
    $stmt->execute([$userId,$accountNo]);
    $pdo->commit();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    json_response(['ok'=>true,'message'=>'Your demo account has been created.','redirect'=>'dashboard.html']);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    if ($e->getCode() === '23000') json_response(['ok'=>false,'message'=>'That email address is already registered.'], 409);
    json_response(['ok'=>false,'message'=>'Could not create the account. Please try again.'], 500);
}
