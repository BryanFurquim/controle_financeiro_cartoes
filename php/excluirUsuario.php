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
require_once __DIR__ . "/controleAcesso.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "erro" => "Método não permitido."
    ]);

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

if (!$id || $id <= 0) {
    http_response_code(400);

    echo json_encode([
        "erro" => "ID de usuário inválido."
    ]);

    exit;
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

    $consulta = $pdo->prepare("
        SELECT COUNT(*) FROM retiradas_cartoes
        WHERE usuario_id = :id
    ");

    $consulta->execute([
        "id" => $id
    ]);

    if ($consulta->fetchColumn() > 0) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Não é possível excluir um usuário com histórico de retiradas."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    $consulta = $pdo->prepare("
        SELECT COUNT(*) FROM lancamentos
        WHERE usuario_id = :id
    ");

    $consulta->execute([
        "id" => $id
    ]);

    if ($consulta->fetchColumn() > 0) {
        http_response_code(409);

        echo json_encode([
            "erro" => "Não é possível excluir um usuário com lançamentos vinculados."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }
$consulta = $pdo->prepare("
    SELECT COUNT(*) FROM categorias
    WHERE usuario_id = :id
");

$consulta->execute([
    "id" => $id
]);

if ($consulta->fetchColumn() > 0) {
    http_response_code(409);

    echo json_encode([
        "erro" => "Não é possível excluir um usuário com categorias vinculadas."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}
    $excluir = $pdo->prepare(
        "DELETE FROM usuarios WHERE id = :id"
    );

    $excluir->execute([
        "id" => $id
    ]);

    if ($excluir->rowCount() === 0) {
        http_response_code(404);

        echo json_encode([
            "erro" => "Usuário não encontrado."
        ]);

        exit;
    }

    if ($usuario["fotoPerfil"] !== null) {
        $caminhoFoto = __DIR__ . "/fotosPerfil/" . basename($usuario["fotoPerfil"]);

        if (is_file($caminhoFoto)) {
            if (!unlink($caminhoFoto)) {
                error_log("Não foi possível excluir a foto de perfil.");
            }
        }
    }

    http_response_code(200);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Usuário excluído com sucesso."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $erro) {

    if (($erro->errorInfo[1] ?? null) == 1451) {
        http_response_code(409);

        echo json_encode([
            "erro" => "O usuário possui registros vinculados e não pode ser excluído."
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível excluir o usuário."
    ], JSON_UNESCAPED_UNICODE);
}