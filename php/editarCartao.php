<?php

header("Access-Control-Allow-Origin: " . (getenv("APP_ORIGIN") ?: "http://localhost:3000"));
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=UTF-8");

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

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);

$responsavel = trim($_POST["responsavel"] ?? "");
$departamento = trim($_POST["departamento"] ?? "");
$limite = trim($_POST["limite"] ?? "");
$validade = trim($_POST["validade"] ?? "");

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "ID do cartão inválido."]);
    exit;
}

if ($responsavel === "" || mb_strlen($responsavel) > 100) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um responsável válido."]);
    exit;
}

if ($departamento === "" || mb_strlen($departamento) > 100) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um departamento válido."]);
    exit;
}

if (!preg_match('/^\d{1,8}(\.\d{1,2})?$/', $limite) || (float)$limite <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um limite mensal válido."]);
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

    $consultaCartao = $pdo->prepare(
        "SELECT id FROM cartoes WHERE id = :id"
    );

    $consultaCartao->execute([
        "id" => $id
    ]);

    $cartao = $consultaCartao->fetch(PDO::FETCH_ASSOC);

    if (!$cartao) {
        http_response_code(404);
        echo json_encode(["erro" => "Cartão não encontrado."]);
        exit;
    }

    $consultaGastos = $pdo->prepare(
        "SELECT COALESCE(SUM(valor), 0)
        FROM lancamentos
        WHERE cartao_id = :id
        AND MONTH(data_despesa) = MONTH(CURDATE())
        AND YEAR(data_despesa) = YEAR(CURDATE())"
    );

    $consultaGastos->execute([
        "id" => $id
    ]);

    $totalGasto = $consultaGastos->fetchColumn();

    if ((float)$limite < (float)$totalGasto) {
        http_response_code(400);
        echo json_encode([
            "erro" => "O limite mensal não pode ser inferior ao total já utilizado no mês."
        ]);
        exit;
    }

    $atualizarCartao = $pdo->prepare(
        "UPDATE cartoes SET
            responsavel = :responsavel,
            departamento = :departamento,
            limite = :limite,
            validade = :validade
        WHERE id = :id"
    );

    $atualizarCartao->execute([
        "responsavel" => $responsavel,
        "departamento" => $departamento,
        "limite" => $limite,
        "validade" => $validade === "" ? null : $validade,
        "id" => $id
    ]);

    http_response_code(200);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Cartão atualizado com sucesso."
    ]);

} catch (PDOException $erro) {

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível atualizar o cartão."
    ]);
}