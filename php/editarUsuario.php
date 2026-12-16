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

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);
$nome = trim($_POST["nome"] ?? "");
$setor = trim($_POST["setor"] ?? "");
$email = trim($_POST["email"] ?? "");
$senha = $_POST["senha"] ?? "";
$removerFoto = ($_POST["removerFoto"] ?? "0") === "1";

if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        "erro" => "ID de usuário inválido."
    ]);

    exit;
}

if ($nome === "" || mb_strlen($nome) > 100) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Informe um nome válido."
    ]);

    exit;
}

if ($setor === "" || mb_strlen($setor) > 100) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Informe um setor válido."
    ]);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Informe um e-mail válido."
    ]);

    exit;
}

if ($senha !== "") {
    if (trim($senha) === "" || mb_strlen($senha) < 8) {
        http_response_code(400);

        echo json_encode([
            "erro" => "A senha deve possuir pelo menos 8 caracteres."
        ]);

        exit;
    }

    if (strlen($senha) > 72 || strpos($senha, "\0") !== false) {
        http_response_code(400);

        echo json_encode([
            "erro" => "Senha inválida ou muito longa."
        ]);

        exit;
    }
}

try {

    $consulta = $pdo->prepare(
        "SELECT id, fotoPerfil FROM usuarios WHERE id = :id"
    );

    $consulta->execute([
        "id" => $id
    ]);

    $usuario = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$usuario) {
        http_response_code(404);

        echo json_encode([
            "erro" => "Usuário não encontrado."
        ]);

        exit;
    }

    $consultaEmail = $pdo->prepare(
        "SELECT id FROM usuarios
        WHERE email = :email AND id <> :id"
    );

    $consultaEmail->execute([
        "email" => $email,
        "id" => $id
    ]);

    if ($consultaEmail->fetch()) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Este e-mail já está cadastrado."
        ]);

        exit;
    }

    $fotoAtual = $usuario["fotoPerfil"];
    $novaFoto = $fotoAtual;

    if (
        isset($_FILES["fotoPerfil"]) &&
        $_FILES["fotoPerfil"]["error"] !== UPLOAD_ERR_NO_FILE
    ) {
        $novaFoto = salvarFotoPerfil($_FILES["fotoPerfil"]);

    } elseif ($removerFoto) {
        $novaFoto = null;
    }

    if ($senha !== "") {
        $senhaHash = password_hash($senha, PASSWORD_DEFAULT);

        $atualizar = $pdo->prepare(
            "UPDATE usuarios
            SET nome = :nome,
                setor = :setor,
                email = :email,
                fotoPerfil = :fotoPerfil,
                senha_hash = :senha_hash
            WHERE id = :id"
        );

        $atualizar->execute([
            "nome" => $nome,
            "setor" => $setor,
            "email" => $email,
            "fotoPerfil" => $novaFoto,
            "senha_hash" => $senhaHash,
            "id" => $id
        ]);

    } else {
        $atualizar = $pdo->prepare(
            "UPDATE usuarios
            SET nome = :nome,
                setor = :setor,
                email = :email,
                fotoPerfil = :fotoPerfil
            WHERE id = :id"
        );

        $atualizar->execute([
            "nome" => $nome,
            "setor" => $setor,
            "email" => $email,
            "fotoPerfil" => $novaFoto,
            "id" => $id
        ]);
    }

    if ($fotoAtual !== null && $fotoAtual !== $novaFoto) {
        $caminhoFoto = __DIR__ . "/fotosPerfil/" . basename($fotoAtual);

        if (is_file($caminhoFoto)) {
            if (!unlink($caminhoFoto)) {
                error_log("Não foi possível excluir a foto antiga.");
            }
        }
    }

    http_response_code(200);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Usuário atualizado com sucesso."
    ]);

} catch (PDOException $erro) {

    if (isset($novaFoto) && $novaFoto !== $fotoAtual) {
        $caminhoFoto = __DIR__ . "/fotosPerfil/" . basename($novaFoto);

        if (is_file($caminhoFoto)) {
            unlink($caminhoFoto);
        }
    }

    if (($erro->errorInfo[1] ?? null) == 1062) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Este e-mail já está cadastrado."
        ]);

        exit;
    }

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível atualizar o usuário."
    ]);

} catch (RuntimeException $erro) {

    http_response_code(400);

    echo json_encode([
        "erro" => $erro->getMessage()
    ]);
}