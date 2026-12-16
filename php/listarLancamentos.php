<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "conexao.php";
require_once __DIR__ . "/controleAcesso.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "erro" => "Método não permitido."
    ]);

    exit;
}

try {
    exigirAcesso($pdo);

    $consulta = $pdo->query(
        "SELECT
            lancamentos.*,
            usuarios.nome AS lancado_por
        FROM lancamentos
        LEFT JOIN usuarios
            ON usuarios.id = lancamentos.usuario_id
        ORDER BY lancamentos.id DESC"
    );

    $lancamentos = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($lancamentos);

} catch (RuntimeException $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao consultar lançamentos"
    ]);
}