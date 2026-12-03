<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";

try {
    $consulta = $pdo->query("SELECT id, valor, nome, icone, data_registro FROM categorias ORDER BY id ASC");
    
    $categorias = $consulta->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($categorias);
    
}catch(PDOException $erro) {
    http_response_code(500);

    echo json_encode(["erro" => "Erro ao consultar categorias"]);
}