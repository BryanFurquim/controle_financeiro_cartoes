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
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

try {
    exigirAcesso($pdo);

    $dados = json_decode(file_get_contents("php://input"), true);

    $id = filter_var(
        $dados["id"] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$id || $id <= 0) {
        http_response_code(400);
        echo json_encode(["erro" => "ID inválido"]);
        exit;
    }

    $consulta = $pdo->prepare(
        "SELECT comprovante FROM lancamentos WHERE id = :id"
    );

    $consulta->execute(["id" => $id]);

    $lancamento = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$lancamento) {
        http_response_code(404);
        echo json_encode(["erro" => "Lançamento não encontrado"]);
        exit;
    }

    $excluir = $pdo->prepare(
        "DELETE FROM lancamentos WHERE id = :id"
    );

    $excluir->execute(["id" => $id]);

    if ($excluir->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(["erro" => "Lançamento não encontrado"]);
        exit;
    }

    $comprovante = $lancamento["comprovante"];

    if (!empty($comprovante)) {

        $consultaComprovante = $pdo->prepare(
            "SELECT COUNT(*) FROM lancamentos
            WHERE comprovante = :comprovante"
        );

        $consultaComprovante->execute([
            "comprovante" => $comprovante
        ]);

        $totalVinculos = $consultaComprovante->fetchColumn();

        if ($totalVinculos == 0) {
            $caminhoArquivo = __DIR__ . "/comprovantes/" . basename($comprovante);

            if (is_file($caminhoArquivo)) {
                if (!unlink($caminhoArquivo)) {
                    error_log("Não foi possível excluir o comprovante.");
                }
            }
        }
    }

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Lançamento excluído com sucesso"
    ]);

} catch (PDOException $erro) {
    http_response_code(500);

    echo json_encode([
        "erro" => "Erro ao excluir lançamento"
    ]);
}