<?php
// Auto-downloader & local cache proxy for real Blender .glb 3D Dog Models
header('Access-Control-Allow-Origin: *');
header('Content-Type: model/gltf-binary');

$models = [
    'golden_animated' => 'https://raw.githubusercontent.com/nishit47/Blender-Pre-vis-Pipeline---Screenplay-to-Animatic/main/assets/Animated%20Animal%20Pack-glb/Shiba%20Inu.glb',
    'husky_animated'  => 'https://raw.githubusercontent.com/nishit47/Blender-Pre-vis-Pipeline---Screenplay-to-Animatic/main/assets/Animated%20Animal%20Pack-glb/Husky.glb',
    'shiba_painted'   => 'https://raw.githubusercontent.com/Geo-Web-Project/webxr-experiments/main/shiba.glb',
    'dog_classic'     => 'https://raw.githubusercontent.com/cocktailpeanut/texturizer/main/app/examples/dog.glb'
];

$key = isset($_GET['model']) && isset($models[$_GET['model']]) ? $_GET['model'] : 'golden_animated';
$cacheDir = __DIR__ . '/assets/models';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0777, true);
}

$localFile = $cacheDir . '/' . $key . '.glb';

if (file_exists($localFile) && filesize($localFile) > 1000) {
    readfile($localFile);
    exit;
}

$url = $models[$key];
$ctx = stream_context_create([
    'http' => [
        'timeout' => 20,
        'user_agent' => 'Mozilla/5.0 VetSim3D/1.0'
    ],
    'ssl' => [
        'verify_peer' => false,
        'verify_peer_name' => false
    ]
]);

$data = @file_get_contents($url, false, $ctx);
if ($data !== false && strlen($data) > 1000) {
    @file_put_contents($localFile, $data);
    echo $data;
    exit;
}

http_response_code(404);
echo "Failed to fetch model";
