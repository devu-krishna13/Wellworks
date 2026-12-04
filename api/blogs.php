<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');

$apiKey = 'pk_ea304d6bcbe1e784b3164871d71d3d597a66f99b11da1b01';
$baseUrl = 'https://writepost.app/api/v1/projects/blogs';

$slug = isset($_GET['slug']) ? trim($_GET['slug']) : '';
if ($slug !== '') {
    if (!preg_match('/^[a-zA-Z0-9\-_]+$/', $slug)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid slug']);
        exit;
    }
    $targetUrl = $baseUrl . '/' . rawurlencode($slug);
} else {
    $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
    $perPage = isset($_GET['per_page']) ? min(100, max(1, (int)$_GET['per_page'])) : 12;
    $targetUrl = $baseUrl . '?page=' . $page . '&per_page=' . $perPage;
}

$ch = curl_init($targetUrl);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => [
        'X-API-KEY: ' . $apiKey,
        'Accept: application/json',
    ],
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($response === false || $httpCode === 0) {
    http_response_code(502);
    echo json_encode(['error' => 'Upstream request failed', 'detail' => $curlErr]);
    exit;
}

http_response_code($httpCode);
echo $response;
