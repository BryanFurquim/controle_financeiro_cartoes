<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Credentials: true");
header("Cache-Control: no-store");
header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/conexao.php";
require_once __DIR__ . "/controleAcesso.php";

try {
    exigirAcesso($pdo);

    $consulta = $pdo->query(
        "SELECT id, nome, setor, email, fotoPerfil, data_registro
        FROM usuarios
        ORDER BY id ASC"
    );

    $usuarios = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($usuarios);

} catch (Throwable $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao consultar usuários."
    ]);
}