<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "ID inválido"]);
    exit;
}

try {
    $consulta = $pdo->prepare(
        "SELECT * FROM lancamentos WHERE id = :id"
    );

    $consulta->execute(["id" => $id]);

    $lancamento = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$lancamento) {
        http_response_code(404);
        echo json_encode(["erro" => "Lançamento não encontrado"]);
        exit;
    }

    echo json_encode($lancamento);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível buscar o lançamento."
    ]);
}