<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$logFile = 'server_log.txt';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {

    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    if ($data) {
        $microtime = microtime(true);
        $seconds = floor($microtime);
        $milliseconds = round(($microtime - $seconds) * 1000);
        $serverTime = date("H:i:s", $seconds) . "." . sprintf("%03d", $milliseconds);
        
        $logLine = $data['id'] . "|" . $serverTime . "|" . $data['msg'] . "\n";
        
        file_put_contents($logFile, $logLine, FILE_APPEND);
        
        echo json_encode(["status" => "ok", "serverTime" => $serverTime]);
    }

} elseif ($method === 'GET') {
    
    if (isset($_GET['clear'])) {
        file_put_contents($logFile, "");
        echo json_encode(["status" => "cleared"]);
    } else {
        if (file_exists($logFile)) {
            $lines = file($logFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            echo json_encode($lines);
        } else {
            echo json_encode([]);
        }
    }
}
?>