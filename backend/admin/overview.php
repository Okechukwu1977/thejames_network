<?php
require_once __DIR__ . '/../bootstrap.php';
require_user();
json_response(['ok'=>false,'message'=>'Admin tools are not enabled in this starter. Add a separately secured admin role before enabling administration.'],403);
