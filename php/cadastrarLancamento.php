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

$cartaoId = $_POST["cartao_id"] ?? "";
$categoria = $_POST["categoria"] ?? "";
$valor = $_POST["valor"] ?? "";
$dataDespesa = $_POST["data_despesa"] ?? "";
$solicitante = $_POST["solicitante"] ?? "";
$departamento = $_POST["departamento"] ?? "";
$finalidade = $_POST["finalidade"] ?? "";
$estabelecimento = $_POST["estabelecimento"] ?? "";
$comprovante = $_FILES["comprovante"] ?? null;

if (
    $cartaoId === "" ||
    $categoria === "" ||
    $valor === "" ||
    $dataDespesa === "" ||
    $solicitante === ""
) {
    http_response_code(400);

    echo json_encode(["erro" => "Preencha todos os campos obrigatórios"]);
    exit;
}

if (!is_numeric($valor) || $valor <= 0) {
    http_response_code(400);

    echo json_encode(["erro" => "O valor deve ser um número maior que zero"]);
    exit;
}

$consultaCartao = $pdo->prepare(
    "SELECT id, limite FROM cartoes WHERE id = :id"
);

$consultaCartao->execute(["id" => $cartaoId]);

$cartao = $consultaCartao->fetch(PDO::FETCH_ASSOC);

if (!$cartao) {
    http_response_code(400);

    echo json_encode(["erro" => "O cartão informado não foi cadastrado"]);
    exit;
}

$consultaGastos = $pdo->prepare(
    "SELECT COALESCE(SUM(valor), 0)
    FROM lancamentos
    WHERE cartao_id = :id
    AND MONTH(data_despesa) = MONTH(:dataMes)
    AND YEAR(data_despesa) = YEAR(:dataAno)"
);

$consultaGastos->execute([
    "id" => $cartaoId,
    "dataMes" => $dataDespesa,
    "dataAno" => $dataDespesa
]);

$totalGasto = $consultaGastos->fetchColumn();

$saldoDisponivel = $cartao["limite"] - $totalGasto;

if ($valor > $saldoDisponivel) {
    http_response_code(400);
    echo json_encode([
        "erro" => "O valor ultrapassa o saldo disponível do cartão."
    ]);

    exit;
}

$consultaCategoria = $pdo->prepare(
    "SELECT id FROM categorias WHERE valor = :valor"
);

$consultaCategoria->execute([
    "valor" => $categoria
]);

if (!$consultaCategoria->fetch()) {
    http_response_code(400);
    echo json_encode([
        "erro" => "A categoria informada não existe."
    ]);

    exit;
}

if ($comprovante === null) {
    http_response_code(400);

    echo json_encode(["erro" => "O comprovante é obrigatório"]);
    exit;
}

if ($comprovante["error"] !== UPLOAD_ERR_OK) {
    http_response_code(400);

    echo json_encode([
        "erro" => "Erro ao receber o comprovante",
        "codigo" => $comprovante["error"]
    ]);

    exit;
}

$tamanhoMaximo = 10 * 1024 * 1024;

if ($comprovante["size"] > $tamanhoMaximo) {
    http_response_code(400);

    echo json_encode(["erro" => "O comprovante não pode ultrapassar 10 MB"]);
    exit;
}

$verificarArquivo = new finfo(FILEINFO_MIME_TYPE);
$tipoArquivo = $verificarArquivo->file($comprovante["tmp_name"]);

$tiposPermitidos = [
    "application/pdf",
    "image/jpeg",
    "image/png"
];

if (!in_array($tipoArquivo, $tiposPermitidos, true)) {
    http_response_code(400);

    echo json_encode(["erro" => "Formato inválido. Envie PDF, JPG ou PNG"]);
    exit;
}

$extensoesPermitidas = [
    "application/pdf" => "pdf",
    "image/jpeg" => "jpg",
    "image/png" => "png"
];

$extensao = $extensoesPermitidas[$tipoArquivo];

$nomeArquivo = bin2hex(random_bytes(16)) . "." . $extensao;

$caminhoDestino = __DIR__ . "/comprovantes/" . $nomeArquivo;

$arquivoSalvo = move_uploaded_file(
    $comprovante["tmp_name"],
    $caminhoDestino
);

if (!$arquivoSalvo) {
    http_response_code(500);

    echo json_encode(["erro" => "Não foi possível salvar o comprovante"]);
    exit;
}

try {

    $consulta = $pdo->prepare(
        "INSERT INTO lancamentos (
        cartao_id,
        categoria,
        valor,
        data_despesa,
        solicitante,
        departamento,
        finalidade,
        estabelecimento,
        comprovante,
        usuario_id) VALUES (
        :cartao_id,
        :categoria,
        :valor,
        :data_despesa,
        :solicitante,
        :departamento,
        :finalidade,
        :estabelecimento,
        :comprovante,
        :usuario_id)"
    );

    $consulta->execute([
        "cartao_id" => $cartaoId,
        "categoria" => $categoria,
        "valor" => $valor,
        "data_despesa" => $dataDespesa,
        "solicitante" => $solicitante,
        "departamento" => $departamento,
        "finalidade" => $finalidade,
        "estabelecimento" => $estabelecimento,
        "comprovante" => $nomeArquivo,
        "usuario_id" => $usuarioId
    ]);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Lançamento cadastrado com sucesso"
    ]);

    exit;

} catch (PDOException $erro) {

    if (is_file($caminhoDestino)) {
        if (!unlink($caminhoDestino)) {
            error_log("Não foi possível remover o comprovante.");
        }
    }

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível cadastrar o lançamento."
    ]);

    exit;
}