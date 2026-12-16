<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "conexao.php";
require_once __DIR__ . "/controleAcesso.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["erro" => "Método não permitido."]);
    exit;
}

try {
    exigirAcesso($pdo);
} catch (RuntimeException $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível verificar o acesso."
    ]);

    exit;
}

$cartaoId = filter_input(INPUT_POST, "cartao_id", FILTER_VALIDATE_INT);
$usuarioId = filter_input(INPUT_POST, "usuario_id", FILTER_VALIDATE_INT);

if (!$cartaoId || $cartaoId <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "Cartão inválido."]);
    exit;
}

if (!$usuarioId || $usuarioId <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "Selecione um usuário válido."]);
    exit;
}

try {

    $consultaCartao = $pdo->prepare(
        "SELECT id FROM cartoes WHERE id = :id"
    );

    $consultaCartao->execute(["id" => $cartaoId]);

    if (!$consultaCartao->fetch()) {
        http_response_code(404);
        echo json_encode(["erro" => "Cartão não encontrado."]);
        exit;
    }

    $consultaUsuario = $pdo->prepare(
        "SELECT id FROM usuarios WHERE id = :id"
    );

    $consultaUsuario->execute(["id" => $usuarioId]);

    if (!$consultaUsuario->fetch()) {
        http_response_code(404);
        echo json_encode(["erro" => "Usuário não encontrado."]);
        exit;
    }

    $consultaRetirada = $pdo->prepare(
        "SELECT id FROM retiradas_cartoes
         WHERE cartao_id = :cartao_id
         AND data_devolucao IS NULL"
    );

    $consultaRetirada->execute([
        "cartao_id" => $cartaoId
    ]);

    if ($consultaRetirada->fetch()) {
        http_response_code(409);
        echo json_encode(["erro" => "Este cartão já está em uso."]);
        exit;
    }

    $registrarRetirada = $pdo->prepare(
        "INSERT INTO retiradas_cartoes (cartao_id, usuario_id)
         VALUES (:cartao_id, :usuario_id)"
    );

    $registrarRetirada->execute([
        "cartao_id" => $cartaoId,
        "usuario_id" => $usuarioId
    ]);

    http_response_code(201);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Retirada registrada com sucesso."
    ]);

} catch (PDOException $erro) {

    if ((int)($erro->errorInfo[1] ?? 0) === 1062) {
        http_response_code(409);
        echo json_encode(["erro" => "Este cartão já está em uso."]);
        exit;
    }

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível registrar a retirada."
    ]);
}