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
$retiradaId = filter_input(INPUT_POST, "retirada_id", FILTER_VALIDATE_INT);

if (!$cartaoId || $cartaoId <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "Cartão inválido."]);
    exit;
}

if (!$retiradaId || $retiradaId <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "Retirada inválida."]);
    exit;
}

try {

    $registrarDevolucao = $pdo->prepare(
        "UPDATE retiradas_cartoes
         SET data_devolucao = CURRENT_TIMESTAMP
         WHERE id = :retirada_id
         AND cartao_id = :cartao_id
         AND data_devolucao IS NULL"
    );

    $registrarDevolucao->execute([
        "retirada_id" => $retiradaId,
        "cartao_id" => $cartaoId
    ]);

    if ($registrarDevolucao->rowCount() === 0) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Nenhuma retirada ativa correspondente foi encontrada."
        ]);

        exit;
    }

    http_response_code(200);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Devolução registrada com sucesso."
    ]);

} catch (PDOException $erro) {

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível registrar a devolução."
    ]);
}