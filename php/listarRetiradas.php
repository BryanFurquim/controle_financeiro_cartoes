<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=UTF-8");

require_once "conexao.php";

try {
    $sql = "
        SELECT
            retiradas_cartoes.id,
            retiradas_cartoes.cartao_id,
            retiradas_cartoes.usuario_id,
            cartoes.final,
            cartoes.bandeira,
            usuarios.nome AS retirado_por,
            retiradas_cartoes.data_retirada,
            retiradas_cartoes.data_devolucao,
            CASE
                WHEN retiradas_cartoes.data_devolucao IS NULL
                THEN 'em_uso'
                ELSE 'devolvido'
            END AS status

        FROM retiradas_cartoes

        INNER JOIN cartoes
            ON retiradas_cartoes.cartao_id = cartoes.id

        INNER JOIN usuarios
            ON retiradas_cartoes.usuario_id = usuarios.id

        ORDER BY retiradas_cartoes.data_retirada DESC,
                 retiradas_cartoes.id DESC
    ";

    $consulta = $pdo->prepare($sql);
    $consulta->execute();

    $retiradas = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($retiradas, JSON_UNESCAPED_UNICODE);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao buscar histórico de retiradas."
    ]);
}