<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "ID inválido."]);
    exit;
}

try {
    $consulta = $pdo->prepare(
        "SELECT id, nome, email, fotoPerfil, data_registro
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

} catch (PDOException $erro) {
    http_response_code(500);
    echo json_encode([
        "erro" => "Não foi possível buscar o usuário."
    ]);
}