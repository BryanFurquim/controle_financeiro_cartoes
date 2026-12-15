<?php

require_once __DIR__ . "/lembrarAcesso.php";

function iniciarAcesso(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set("session.use_strict_mode", "1");
    ini_set("session.use_only_cookies", "1");

    session_name("acesso_usuario");

    session_set_cookie_params([
        "lifetime" => 0,
        "path" => "/",
        "httponly" => true,
        "secure" => !empty($_SERVER["HTTPS"]) &&
                    $_SERVER["HTTPS"] !== "off",
        "samesite" => "Lax"
    ]);

    if (!session_start()) {
        throw new RuntimeException(
            "Não foi possível iniciar a sessão."
        );
    }
}

function validarAcesso(PDO $pdo): ?int
{
    iniciarAcesso();

    $usuarioId = $_SESSION["usuario_id"] ?? null;

    if ($usuarioId === null) {
        $usuarioId = validarToken($pdo);

        if ($usuarioId === null) {
            return null;
        }

        if (!session_regenerate_id(true)) {
            throw new RuntimeException(
                "Não foi possível renovar a sessão."
            );
        }

        $_SESSION["usuario_id"] = $usuarioId;
    }

    $sql = "SELECT id FROM usuarios WHERE id = :id";

    $consulta = $pdo->prepare($sql);

    $consulta->execute([
        "id" => $usuarioId
    ]);

    $usuarioLogado = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$usuarioLogado) {
        unset($_SESSION["usuario_id"]);

        cancelarAcessoSalvo($pdo);

        return null;
    }

    return (int) $usuarioLogado["id"];
}

function exigirAcesso(PDO $pdo): int
{
    $usuarioId = validarAcesso($pdo);

    if ($usuarioId === null) {
        http_response_code(401);

        echo json_encode([
            "erro" => "Acesso não autorizado."
        ]);

        exit;
    }

    return $usuarioId;
}

function encerrarAcesso(PDO $pdo): void
{
    iniciarAcesso();

    cancelarAcessoSalvo($pdo);

    $_SESSION = [];

    $parametros = session_get_cookie_params();
    $nomeSessao = session_name();

    if (!session_destroy()) {
        throw new RuntimeException(
            "Não foi possível encerrar a sessão."
        );
    }

    if (!setcookie($nomeSessao, "", [
        "expires" => time() - 3600,
        "path" => $parametros["path"],
        "domain" => $parametros["domain"],
        "secure" => $parametros["secure"],
        "httponly" => $parametros["httponly"],
        "samesite" => $parametros["samesite"]
    ])) {
        throw new RuntimeException(
            "Não foi possível remover o cookie da sessão."
        );
    }

    unset($_COOKIE[$nomeSessao]);
}