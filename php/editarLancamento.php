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
} catch (RuntimeException $erro) {
    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível verificar o acesso."
    ]);

    exit;
}

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);
$cartaoId = filter_input(INPUT_POST, "cartao_id", FILTER_VALIDATE_INT);
$categoria = trim($_POST["categoria"] ?? "");
$valor = $_POST["valor"] ?? "";
$dataDespesa = $_POST["data_despesa"] ?? "";
$solicitante = trim($_POST["solicitante"] ?? "");
$departamento = trim($_POST["departamento"] ?? "");
$finalidade = trim($_POST["finalidade"] ?? "");
$estabelecimento = trim($_POST["estabelecimento"] ?? "");
$comprovante = $_FILES["comprovante"] ?? null;

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["erro" => "ID inválido"]);
    exit;
}

if (
    !$cartaoId ||
    $cartaoId <= 0 ||
    $categoria === "" ||
    $valor === "" ||
    $dataDespesa === "" ||
    $solicitante === "" ||
    $finalidade === "" ||
    $estabelecimento === ""
) {
    http_response_code(400);
    echo json_encode([
        "erro" => "Preencha todos os campos obrigatórios"
    ]);
    exit;
}

if (
    !preg_match('/^\d{1,8}(\.\d{1,2})?$/', $valor) ||
    $valor <= 0
) {
    http_response_code(400);
    echo json_encode(["erro" => "Informe um valor válido"]);
    exit;
}

$data = DateTime::createFromFormat("!Y-m-d", $dataDespesa);

if (!$data || $data->format("Y-m-d") !== $dataDespesa) {
    http_response_code(400);
    echo json_encode(["erro" => "Data da despesa inválida"]);
    exit;
}

$comprovanteAtual = null;
$novoComprovante = null;

try {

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

    $comprovanteAtual = $lancamento["comprovante"];
    $novoComprovante = $comprovanteAtual;

    $consultaCartao = $pdo->prepare(
        "SELECT id, limite FROM cartoes WHERE id = :id"
    );

    $consultaCartao->execute(["id" => $cartaoId]);

    $cartao = $consultaCartao->fetch(PDO::FETCH_ASSOC);

    if (!$cartao) {
        http_response_code(400);
        echo json_encode(["erro" => "Cartão não encontrado"]);
        exit;
    }

    $consultaGastos = $pdo->prepare(
        "SELECT COALESCE(SUM(valor), 0)
        FROM lancamentos
        WHERE cartao_id = :cartao_id
        AND id <> :id
        AND MONTH(data_despesa) = MONTH(:dataMes)
        AND YEAR(data_despesa) = YEAR(:dataAno)"
    );

    $consultaGastos->execute([
        "cartao_id" => $cartaoId,
        "id" => $id,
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

    if (
        $comprovante !== null &&
        $comprovante["error"] !== UPLOAD_ERR_NO_FILE
    ) {

        if ($comprovante["error"] !== UPLOAD_ERR_OK) {
            http_response_code(400);
            echo json_encode([
                "erro" => "Erro ao receber o comprovante"
            ]);
            exit;
        }

        if ($comprovante["size"] > 10 * 1024 * 1024) {
            http_response_code(400);
            echo json_encode([
                "erro" => "O comprovante não pode ultrapassar 10 MB"
            ]);
            exit;
        }

        $verificarArquivo = new finfo(FILEINFO_MIME_TYPE);

        $tipoArquivo = $verificarArquivo->file(
            $comprovante["tmp_name"]
        );

        $extensoesPermitidas = [
            "application/pdf" => "pdf",
            "image/jpeg" => "jpg",
            "image/png" => "png"
        ];

        if (!isset($extensoesPermitidas[$tipoArquivo])) {
            http_response_code(400);
            echo json_encode([
                "erro" => "Formato inválido. Envie PDF, JPG ou PNG"
            ]);
            exit;
        }

        $extensao = $extensoesPermitidas[$tipoArquivo];

        $novoComprovante =
            bin2hex(random_bytes(16)) . "." . $extensao;

        $caminhoDestino =
            __DIR__ . "/comprovantes/" . $novoComprovante;

        if (!move_uploaded_file(
            $comprovante["tmp_name"],
            $caminhoDestino
        )) {
            http_response_code(500);
            echo json_encode([
                "erro" => "Não foi possível salvar o comprovante"
            ]);
            exit;
        }
    }

    if (empty($novoComprovante)) {
        http_response_code(400);
        echo json_encode([
            "erro" => "O comprovante é obrigatório"
        ]);
        exit;
    }

    $consulta = $pdo->prepare(
        "UPDATE lancamentos SET
            cartao_id = :cartao_id,
            categoria = :categoria,
            valor = :valor,
            data_despesa = :data_despesa,
            solicitante = :solicitante,
            departamento = :departamento,
            finalidade = :finalidade,
            estabelecimento = :estabelecimento,
            comprovante = :comprovante
        WHERE id = :id"
    );

    $consulta->execute([
        "id" => $id,
        "cartao_id" => $cartaoId,
        "categoria" => $categoria,
        "valor" => $valor,
        "data_despesa" => $dataDespesa,
        "solicitante" => $solicitante,
        "departamento" => $departamento,
        "finalidade" => $finalidade,
        "estabelecimento" => $estabelecimento,
        "comprovante" => $novoComprovante
    ]);

} catch (PDOException $erro) {

    if (
        $novoComprovante !== null &&
        $novoComprovante !== $comprovanteAtual
    ) {
        $caminho = __DIR__ . "/comprovantes/" . basename($novoComprovante);

        if (is_file($caminho)) {
            unlink($caminho);
        }
    }

    error_log($erro->getMessage());

    http_response_code(500);

    echo json_encode([
        "erro" => "Não foi possível editar o lançamento"
    ]);

    exit;
}

if (
    !empty($comprovanteAtual) &&
    $comprovanteAtual !== $novoComprovante
) {
    try {
        $consultaComprovante = $pdo->prepare(
            "SELECT COUNT(*) FROM lancamentos
            WHERE comprovante = :comprovante"
        );

        $consultaComprovante->execute([
            "comprovante" => $comprovanteAtual
        ]);

        if ($consultaComprovante->fetchColumn() == 0) {

            $caminhoAntigo =
                __DIR__ . "/comprovantes/" . basename($comprovanteAtual);

            if (is_file($caminhoAntigo)) {
                if (!unlink($caminhoAntigo)) {
                    error_log("Não foi possível excluir o comprovante antigo.");
                }
            }
        }

    } catch (PDOException $erro) {
        error_log($erro->getMessage());
    }
}

echo json_encode([
    "sucesso" => true,
    "mensagem" => "Lançamento editado com sucesso"
]);