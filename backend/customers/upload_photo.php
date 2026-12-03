<?php
declare(strict_types=1);
require_once __DIR__ . '/../bootstrap.php';
$userId = require_user();
verify_csrf($_POST);
if (!isset($_FILES['profile_photo']) || $_FILES['profile_photo']['error'] !== UPLOAD_ERR_OK) {
    json_response(['ok'=>false,'message'=>'Choose a picture and try again.'], 422);
}
$file = $_FILES['profile_photo'];
if ($file['size'] > 2 * 1024 * 1024) json_response(['ok'=>false,'message'=>'Image must be 2 MB or smaller.'], 422);
$info = @getimagesize($file['tmp_name']);
if (!$info) json_response(['ok'=>false,'message'=>'The selected file is not a valid image.'], 422);
$mime = $info['mime'] ?? '';
$extensions = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
if (!isset($extensions[$mime])) json_response(['ok'=>false,'message'=>'Use a JPG, PNG, or WEBP image.'], 422);
$uploadDir = dirname(__DIR__, 2) . '/uploads/profile';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) json_response(['ok'=>false,'message'=>'Upload folder could not be created.'], 500);
$filename = 'user_' . $userId . '_' . bin2hex(random_bytes(12)) . '.' . $extensions[$mime];
$destination = $uploadDir . '/' . $filename;
if (!move_uploaded_file($file['tmp_name'], $destination)) json_response(['ok'=>false,'message'=>'Picture upload failed.'], 500);
$stmt = $pdo->prepare('SELECT profile_photo FROM users WHERE id=?');
$stmt->execute([$userId]);
$old = $stmt->fetchColumn();
$relative = 'uploads/profile/' . $filename;
$update = $pdo->prepare('UPDATE users SET profile_photo=? WHERE id=?');
$update->execute([$relative, $userId]);
if ($old && str_starts_with($old, 'uploads/profile/')) {
    $oldPath = dirname(__DIR__, 2) . '/' . $old;
    if (is_file($oldPath)) @unlink($oldPath);
}
json_response(['ok'=>true,'message'=>'Profile picture updated successfully.','profile_photo'=>$relative]);
