<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");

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

$final = trim($_POST["final"] ?? "");
$bandeira = trim($_POST["bandeira"] ?? "");
$responsavel = trim($_POST["responsavel"] ?? "");
$departamento = trim($_POST["departamento"] ?? "");
$limite = $_POST["limite"] ?? "";
$validade = trim($_POST["validade"] ?? "");

if (!preg_match('/^[0-9]{4}$/', $final)) {
    http_response_code(400);
    echo json_encode(["erro" => "Final do cartão inválido."]);
    exit;
}

if (!in_array($bandeira, ["visa", "mastercard"], true)) {
    http_response_code(400);
    echo json_encode(["erro" => "Bandeira não suportada."]);
    exit;
}

if ($responsavel === "" || $departamento === "") {
    http_response_code(400);
    echo json_encode(["erro" => "Preencha os campos obrigatórios."]);
    exit;
}

if (!preg_match('/^[0-9]{1,8}(\.[0-9]{1,2})?$/', $limite) || $limite <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "Limite mensal inválido."]);
    exit;
}

if (empty($validade) || !preg_match('/^(0[1-9]|1[0-2])\/[0-9]{2}$/D', $validade)) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Informe uma validade válida no formato MM/AA."
    ]);

    exit;
}

try {

    $consulta = $pdo->prepare("
        INSERT INTO cartoes (
            final,
            bandeira,
            responsavel,
            departamento,
            limite,
            validade,
            em_uso
        ) VALUES (
            :final,
            :bandeira,
            :responsavel,
            :departamento,
            :limite,
            :validade,
            0
        )
    ");

    $consulta->execute([
        "final" => $final,
        "bandeira" => $bandeira,
        "responsavel" => $responsavel,
        "departamento" => $departamento,
        "limite" => $limite,
        "validade" => $validade === "" ? null : $validade
    ]);

    http_response_code(201);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Cartão cadastrado com sucesso."
    ]);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível cadastrar o cartão."
    ]);
}