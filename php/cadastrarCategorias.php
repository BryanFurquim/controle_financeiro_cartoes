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
    $usuarioId = exigirAcesso($pdo);
} catch (RuntimeException $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível verificar o acesso."
    ]);

    exit;
}

$nome = trim($_POST["nome"] ?? "");
$icone = trim($_POST["icone"] ?? "shapes");

if ($nome === "") {
    http_response_code(400);
    echo json_encode(["erro" => "Informe o nome da categoria"]);
    exit;
}

$valor = iconv("UTF-8", "ASCII//TRANSLIT", $nome);
$valor = strtolower($valor);
$valor = preg_replace("/[^a-z0-9]+/", "_", $valor);
$valor = trim($valor, "_");

   try {

    $consulta = $pdo->prepare(
        "SELECT id FROM categorias WHERE valor = :valor"
    );

    $consulta->execute(["valor" => $valor]);

    if ($consulta->fetch()) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Categoria já cadastrada"
        ]);

        exit;
    }

    $inserir = $pdo->prepare(
        "INSERT INTO categorias (nome, valor, icone, usuario_id)
        VALUES (:nome, :valor, :icone, :usuario_id)"
    );

    $inserir->execute([
        "nome" => $nome,
        "valor" => $valor,
        "icone" => $icone,
        "usuario_id" => $usuarioId
    ]);

    http_response_code(201);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Categoria cadastrada com sucesso"
    ]);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível cadastrar a categoria"
    ]);
}