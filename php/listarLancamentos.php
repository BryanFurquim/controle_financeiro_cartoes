<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";

try {
    $consulta = $pdo->query("SELECT * FROM lancamentos ORDER BY id DESC");
    $lancamentos = $consulta->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($lancamentos);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode(["erro" => "Erro ao consultar lançamentos"]);
}