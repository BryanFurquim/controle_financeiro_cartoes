<?php

function gerarTokenAcesso(): string
{
    return bin2hex(random_bytes(32));
}

function salvarTokenAcesso(PDO $pdo, int $usuarioId): void
{
    $token = gerarTokenAcesso();

    $tokenHash = hash("sha256", $token);

    $duracaoAcesso = 30 * 24 * 60 * 60;

    $dataExpiracao = time() + $duracaoAcesso;

    $sql = "INSERT INTO acessos_salvos (
                usuario_id,
                hash_acesso,
                data_expiracao
            ) VALUES (
                :usuario_id,
                :hash_acesso,
                :data_expiracao
            )";

    $consulta = $pdo->prepare($sql);

    $consulta->execute([
        "usuario_id" => $usuarioId,
        "hash_acesso" => $tokenHash,
        "data_expiracao" => gmdate(
            "Y-m-d H:i:s",
            $dataExpiracao
        )
    ]);

    if (!setcookie("acesso_salvo", $token, [
        "expires" => $dataExpiracao,
        "path" => "/",
        "httponly" => true,
        "secure" => !empty($_SERVER["HTTPS"]) &&
                    $_SERVER["HTTPS"] !== "off",
        "samesite" => "Lax"
    ])) {
        cancelarAcessoSalvo($pdo, $token);

        throw new RuntimeException(
            "Não foi possível salvar o acesso."
        );
    }
}

function validarToken(PDO $pdo): ?int
{
    $token = $_COOKIE["acesso_salvo"] ?? "";

    if (!is_string($token) ||
        !preg_match("/^[a-f0-9]{64}$/D", $token)) {
        return null;
    }

    $tokenHash = hash("sha256", $token);

    $sql = "SELECT usuario_id
            FROM acessos_salvos
            WHERE hash_acesso = :hash_acesso
            AND data_expiracao > UTC_TIMESTAMP()";

    $consulta = $pdo->prepare($sql);

    $consulta->execute([
        "hash_acesso" => $tokenHash
    ]);

    $acesso = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$acesso) {
        return null;
    }

    return (int) $acesso["usuario_id"];
}

function cancelarAcessoSalvo(
    PDO $pdo,
    ?string $token = null
): void {
    $token = $token ?? ($_COOKIE["acesso_salvo"] ?? "");

    if (is_string($token) && $token !== "") {
        $tokenHash = hash("sha256", $token);

        $sql = "DELETE FROM acessos_salvos
                WHERE hash_acesso = :hash_acesso";

        $consulta = $pdo->prepare($sql);

        $consulta->execute([
            "hash_acesso" => $tokenHash
        ]);
    }

    setcookie("acesso_salvo", "", [
        "expires" => time() - 3600,
        "path" => "/",
        "httponly" => true,
        "secure" => !empty($_SERVER["HTTPS"]) &&
                    $_SERVER["HTTPS"] !== "off",
        "samesite" => "Lax"
    ]);

    unset($_COOKIE["acesso_salvo"]);
}