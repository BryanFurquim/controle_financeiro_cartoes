<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "erro" => "Método não permitido."
    ]);

    exit;
}

if (($_SERVER["HTTP_ORIGIN"] ?? "") !== (getenv("APP_ORIGIN") ?: "http://localhost:3000")) {
    http_response_code(403);

    echo json_encode([
        "erro" => "Origem não permitida."
    ]);

    exit;
}

require_once __DIR__ . "/conexao.php";
require_once __DIR__ . "/controleAcesso.php";

try {
    encerrarAcesso($pdo);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Logout realizado com sucesso."
    ]);

} catch (Throwable $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível encerrar o acesso."
    ]);
}