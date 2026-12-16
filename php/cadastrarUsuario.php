<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

require_once "conexao.php";
require_once "salvarFotoPerfil.php";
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

$nome = trim($_POST["nome"] ?? "");
$setor = trim($_POST["setor"] ?? "");
$email = trim($_POST["email"] ?? "");
$senha = $_POST["senha"] ?? "";

if ($nome === "" || mb_strlen($nome) > 100) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um nome válido."]);
    exit;
}

if ($setor === "" || mb_strlen($setor) > 100) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um setor válido."]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um e-mail válido."]);
    exit;
}

if (trim($senha) === "" || mb_strlen($senha) < 8) {
    http_response_code(400);
    echo json_encode([
        "erro" => "A senha deve possuir pelo menos 8 caracteres."
    ]);
    exit;
}

if (strlen($senha) > 72 || strpos($senha, "\0") !== false) {
    http_response_code(400);
    echo json_encode(["erro" => "Senha inválida ou muito longa."]);
    exit;
}

$fotoPerfil = null;

try {

    $consulta = $pdo->prepare(
        "SELECT id FROM usuarios WHERE email = :email"
    );

    $consulta->execute([
        "email" => $email
    ]);

    if ($consulta->fetch()) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Este e-mail já está cadastrado."
        ]);

        exit;
    }

    $senhaHash = password_hash($senha, PASSWORD_DEFAULT);

    if (
        isset($_FILES["fotoPerfil"]) &&
        $_FILES["fotoPerfil"]["error"] !== UPLOAD_ERR_NO_FILE
    ) {
        $fotoPerfil = salvarFotoPerfil($_FILES["fotoPerfil"]);
    }

    $cadastro = $pdo->prepare(
    "INSERT INTO usuarios (nome, setor, email, senha_hash, fotoPerfil)
    VALUES (:nome, :setor, :email, :senha_hash, :fotoPerfil)"
    );

    $cadastro->execute([
        "nome" => $nome,
        "setor" => $setor,
        "email" => $email,
        "senha_hash" => $senhaHash,
        "fotoPerfil" => $fotoPerfil
    ]);

    http_response_code(201);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Usuário cadastrado com sucesso."
    ]);

} catch (PDOException $erro) {

    if ($fotoPerfil !== null) {
        unlink(__DIR__ . "/fotosPerfil/" . $fotoPerfil);
    }

    if (($erro->errorInfo[1] ?? null) == 1062) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Este e-mail já está cadastrado."
        ]);

        exit;
    }

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível cadastrar o usuário."
    ]);

} catch (RuntimeException $erro) {
    http_response_code(400);

    echo json_encode([
        "erro" => $erro->getMessage()
    ]);
}