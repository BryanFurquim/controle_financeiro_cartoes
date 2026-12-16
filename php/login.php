<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
header("Cache-Control: no-store");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "erro" => "Método não permitido."
    ]);

    exit;
}

if (($_SERVER["HTTP_ORIGIN"] ?? "") !== (getenv("APP_ORIGIN") ?: "http://localhost:3000")) {
    http_response_code(403);

    echo json_encode([
        "erro" => "Origem não permitida."
    ]);

    exit;
}

require_once __DIR__ . "/conexao.php";
require_once __DIR__ . "/controleAcesso.php";

$dados = json_decode(file_get_contents("php://input"), true);

if (
    !is_array($dados) ||
    !is_string($dados["email"] ?? null) ||
    !is_string($dados["senha"] ?? null) ||
    !is_bool($dados["lembrarAcesso"] ?? false)
) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Dados inválidos."
    ]);

    exit;
}

$email = trim($dados["email"]);
$senha = $dados["senha"];
$lembrarAcesso = $dados["lembrarAcesso"] ?? false;

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 255 ||
    $senha === "" ||
    strlen($senha) > 72 ||
    strpos($senha, "\0") !== false
) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Informe um e-mail válido e a senha."
    ]);

    exit;
}

try {
    $sql = "SELECT id, nome, email, senha_hash
            FROM usuarios
            WHERE email = :email";

    $consulta = $pdo->prepare($sql);

    $consulta->execute([
        "email" => $email
    ]);

    $usuarioLogado = $consulta->fetch(PDO::FETCH_ASSOC);

    if (
        !$usuarioLogado ||
        !password_verify($senha, $usuarioLogado["senha_hash"])
    ) {
        http_response_code(401);

        echo json_encode([
            "erro" => "E-mail ou senha incorretos."
        ]);

        exit;
    }

    iniciarAcesso();

    $_SESSION = [];

    if (!session_regenerate_id(true)) {
        throw new RuntimeException(
            "Não foi possível renovar a sessão."
        );
    }

    cancelarAcessoSalvo($pdo);

    if ($lembrarAcesso) {
        salvarTokenAcesso(
            $pdo,
            (int) $usuarioLogado["id"]
        );
    }

    $_SESSION["usuario_id"] = (int) $usuarioLogado["id"];

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Login realizado com sucesso."
    ]);

} catch (Throwable $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao realizar login."
    ]);
}