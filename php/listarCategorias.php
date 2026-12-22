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

    $consulta = $pdo->query("
        SELECT
            categorias.id,
            categorias.valor,
            categorias.nome,
            categorias.icone,
            categorias.data_registro,
            usuarios.nome AS cadastrado_por
        FROM categorias
        LEFT JOIN usuarios ON categorias.usuario_id = usuarios.id
        ORDER BY categorias.id ASC
    ");

    $categorias = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($categorias);
} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao consultar categorias"
    ]);
}