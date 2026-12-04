<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";

try {
$consulta = $pdo->query("
    SELECT cartoes.*,
    COALESCE(SUM(lancamentos.valor), 0) AS gasto
    FROM cartoes
    LEFT JOIN lancamentos
    ON cartoes.id = lancamentos.cartao_id
    AND MONTH(lancamentos.data_despesa) = MONTH(CURDATE())
    AND YEAR(lancamentos.data_despesa) = YEAR(CURDATE())
    GROUP BY cartoes.id");    
    
    $cartoes = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($cartoes);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode(["erro" => "Erro ao consultar cartões"]);
}