<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";
require_once __DIR__ . "/controleAcesso.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode(["erro" => "Método não permitido."]);
    exit;
}

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "ID inválido."]);
    exit;
}

try {
    exigirAcesso($pdo);

    $consulta = $pdo->prepare(
        "SELECT id, nome, setor, email, fotoPerfil, data_registro
        FROM usuarios
        WHERE id = :id"
    );

    $consulta->execute([
        "id" => $id
    ]);

    $usuario = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$usuario) {
        http_response_code(404);
        echo json_encode(["erro" => "Usuário não encontrado."]);
        exit;
    }

    echo json_encode($usuario);

} catch (RuntimeException $erro) {
    error_log($erro->getMessage());

    http_response_code(500);
    echo json_encode([
        "erro" => "Não foi possível buscar o usuário."
    ]);
}