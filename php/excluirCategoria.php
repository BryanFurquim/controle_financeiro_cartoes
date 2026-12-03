<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        "erro" => "ID inválido."
    ]);

    exit;
}

try {
    $consulta = $pdo->prepare(
        "SELECT id, valor FROM categorias WHERE id = :id"
    );

    $consulta->execute([
        "id" => $id
    ]);

    $categoria = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$categoria) {
        http_response_code(404);

        echo json_encode([
            "erro" => "Categoria não encontrada."
        ]);

        exit;
    }

    $consultaLancamentos = $pdo->prepare(
    "SELECT COUNT(*) FROM lancamentos WHERE categoria = :categoria"
);

$consultaLancamentos->execute([
    "categoria" => $categoria["valor"]
]);

$totalLancamentos = $consultaLancamentos->fetchColumn();

if ($totalLancamentos > 0) {
    http_response_code(409);

    echo json_encode([
        "erro" => "Não é possível excluir uma categoria já associada à um lançamento"
    ]);

    exit;
}

$excluir = $pdo->prepare(
    "DELETE FROM categorias WHERE id = :id"
);

$excluir->execute([
    "id" => $id
]);

http_response_code(200);

echo json_encode([
    "sucesso" => true,
    "mensagem" => "Categoria excluída com sucesso."
]);

exit;


} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível excluir a categoria."
    ]);

    exit;
}