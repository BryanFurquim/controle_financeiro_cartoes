<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "erro" => "Método não permitido."
    ]);

    exit;
}

require_once __DIR__ . "/conexao.php";
require_once __DIR__ . "/controleAcesso.php";

try {
    $usuarioId = validarAcesso($pdo);

    if ($usuarioId === null) {
        http_response_code(401);

        echo json_encode([
            "autenticado" => false
        ]);

        exit;
    }

    $sql = "SELECT id, nome, setor, email, fotoPerfil
            FROM usuarios
            WHERE id = :id";

    $consulta = $pdo->prepare($sql);

    $consulta->execute([
        "id" => $usuarioId
    ]);

    $usuarioLogado = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$usuarioLogado) {
        http_response_code(401);

        echo json_encode([
            "autenticado" => false
        ]);

        exit;
    }

    echo json_encode([
        "autenticado" => true,
        "usuario" => $usuarioLogado
    ]);

} catch (Throwable $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao verificar o acesso."
    ]);
}