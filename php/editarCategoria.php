<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=utf-8");

require_once "conexao.php";
require_once __DIR__ . "/controleAcesso.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode(["erro" => "Método não permitido"]);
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

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);

$nome = trim($_POST["nome"] ?? "");
$icone = trim($_POST["icone"] ?? "");

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "ID inválido."]);
    exit;
}

if ($nome === "") {
    http_response_code(400);
    echo json_encode(["erro" => "Informe o nome da categoria."]);
    exit;
}

if ($icone === "") {
    http_response_code(400);
    echo json_encode(["erro" => "Selecione um ícone para a categoria"]);
    exit;
}

try {

    $consulta = $pdo->prepare(
        "SELECT id FROM categorias WHERE id = :id"
    );

    $consulta->execute([
        "id" => $id
    ]);

    $categoriaAtual = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$categoriaAtual) {
        http_response_code(404);

        echo json_encode([
            "erro" => "Categoria não encontrada"
        ]);

        exit;
    }

    $consultaDuplicidade = $pdo->prepare(
        "SELECT id FROM categorias WHERE nome = :nome AND id <> :id"
    );

    $consultaDuplicidade->execute([
        "nome" => $nome,
        "id" => $id
    ]);

    if ($consultaDuplicidade->fetch(PDO::FETCH_ASSOC)) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Já existe outra categoria com esse nome"
        ]);

        exit;
    }

    $atualizar = $pdo->prepare(
        "UPDATE categorias SET nome = :nome, icone = :icone WHERE id = :id"
    );

    $atualizar->execute([
        "nome" => $nome,
        "icone" => $icone,
        "id" => $id
    ]);

    http_response_code(200);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Categoria atualizada com sucesso"
    ]);

    exit;

} catch (PDOException $erro) {

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível atualizar a categoria"
    ]);

    exit;
}