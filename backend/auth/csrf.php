<?php
require_once __DIR__ . '/../bootstrap.php';
json_response(['ok'=>true,'csrf'=>csrf_token()]);
