<?php
// ===========================================================================
// Tropical High School — High-Performance Reverse Proxy Bridge for Node.js
// Forwards API, Sitemap, and Robots requests to Express running on port 5000
// ===========================================================================

$backendBase = 'http://127.0.0.1:5000';
$requestUri = $_SERVER['REQUEST_URI'];
$targetUrl = $backendBase . $requestUri;

$ch = curl_init($targetUrl);

$method = $_SERVER['REQUEST_METHOD'];
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);

// Forward raw request payload (JSON, form data, etc.)
if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'])) {
    $rawInput = file_get_contents('php://input');
    if (!empty($rawInput)) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, $rawInput);
    } elseif (!empty($_POST) || !empty($_FILES)) {
        // Fallback for multipart form uploads if PHP parsed them
        $postData = $_POST;
        foreach ($_FILES as $field => $file) {
            if ($file['error'] === UPLOAD_ERR_OK) {
                $postData[$field] = new CURLFile($file['tmp_name'], $file['type'], $file['name']);
            }
        }
        curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    }
}

// Forward all incoming client HTTP headers
$forwardHeaders = [];
$incomingHeaders = function_exists('getallheaders') ? getallheaders() : [];

foreach ($incomingHeaders as $name => $value) {
    $lower = strtolower($name);
    if ($lower === 'host') {
        $forwardHeaders[] = 'Host: ' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
    } elseif ($lower !== 'content-length') {
        $forwardHeaders[] = "$name: $value";
    }
}

// Add proxy routing headers
$forwardHeaders[] = 'X-Forwarded-For: ' . ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
$forwardHeaders[] = 'X-Forwarded-Proto: ' . (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http');
$forwardHeaders[] = 'X-Real-IP: ' . ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');

if (isset($_SERVER['CONTENT_TYPE']) && !isset($incomingHeaders['Content-Type']) && !isset($incomingHeaders['content-type'])) {
    $forwardHeaders[] = 'Content-Type: ' . $_SERVER['CONTENT_TYPE'];
}

curl_setopt($ch, CURLOPT_HTTPHEADER, $forwardHeaders);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HEADER, true);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, false);
curl_setopt($ch, CURLOPT_TIMEOUT, 60);

$response = curl_exec($ch);

if ($response === false) {
    http_response_code(502);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Backend API service is not reachable. Ensure the Node.js server is started with PM2 (pm2 status).',
        'error' => curl_error($ch),
    ]);
    curl_close($ch);
    exit;
}

$headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$rawHeaders = substr($response, 0, $headerSize);
$body = substr($response, $headerSize);

http_response_code($httpCode);

// Forward response headers back to client (cookies, content-type, cache-control)
$headerLines = explode("\r\n", $rawHeaders);
foreach ($headerLines as $line) {
    if (stripos($line, 'Transfer-Encoding:') === 0) continue;
    if (stripos($line, 'Connection:') === 0) continue;
    if (stripos($line, 'HTTP/') === 0) continue;
    if (!empty(trim($line))) {
        header($line, false);
    }
}

echo $body;
