<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

require_once 'conexao.php';
require_once __DIR__ . "/controleAcesso.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode(["error" => "Método não permitido."]);
    exit;
}

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "ID inválido."]);
    exit;
}

try {
    exigirAcesso($pdo);

    $consulta = $pdo->prepare("SELECT id, nome, valor, icone, data_registro FROM categorias WHERE id = :id");
    $consulta->execute(["id" => $id]);
    $categoria = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$categoria) {
        http_response_code(404);
        echo json_encode(["erro" => "Categoria não encontrada."]);
        exit;
    }

    echo json_encode($categoria);
    exit;

} catch (PDOException $erro) {
    http_response_code(500);
    echo json_encode(["erro" => "Não foi possível buscar a categoria"]);
    exit;
}