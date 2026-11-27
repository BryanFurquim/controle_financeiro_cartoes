<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "conexao.php";

try {
    $dados = json_decode(file_get_contents("php://input"), true);

    $id = $dados["id"] ?? null;

    if (!$id || !filter_var($id, FILTER_VALIDATE_INT)) {
        http_response_code(400);
        echo json_encode(["erro" => "ID inválido"]);
        exit;
    }

    $consulta = $pdo->prepare("DELETE FROM lancamentos WHERE id = :id");
    $consulta->execute(["id" => $id]);

    if ($consulta->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(["erro" => "Lançamento não encontrado"]);
        exit;
    }

    echo json_encode(["sucesso" => true]);

} catch (PDOException $erro) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao excluir lançamento"]);
}