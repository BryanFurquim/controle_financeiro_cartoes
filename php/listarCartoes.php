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
            cartoes.id,
            cartoes.final,
            cartoes.bandeira,
            cartoes.responsavel,
            cartoes.departamento,
            cartoes.limite,
            cartoes.validade,

            COALESCE(gastos.total, 0) AS gasto,

            CASE
                WHEN retiradas_cartoes.id IS NOT NULL THEN 1
                ELSE 0
            END AS em_uso,

            retiradas_cartoes.id AS retirada_id,
            usuarios.nome AS retirado_por

        FROM cartoes

        LEFT JOIN (
            SELECT cartao_id, SUM(valor) AS total
            FROM lancamentos
            WHERE MONTH(data_despesa) = MONTH(CURDATE())
            AND YEAR(data_despesa) = YEAR(CURDATE())
            GROUP BY cartao_id
        ) AS gastos
        ON cartoes.id = gastos.cartao_id

        LEFT JOIN retiradas_cartoes
        ON cartoes.id = retiradas_cartoes.cartao_em_uso

        LEFT JOIN usuarios
        ON retiradas_cartoes.usuario_id = usuarios.id
    ");

    $cartoes = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($cartoes);

} catch (PDOException $erro) {

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao consultar cartões"
    ]);
}