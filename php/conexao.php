<?php

try {
    $caminhoConfig = __DIR__ . "/../.env";

    $config = [];

    if (is_file($caminhoConfig)) {
        $config = parse_ini_file(
            $caminhoConfig,
            false,
            INI_SCANNER_RAW
        );

        if ($config === false) {
            throw new RuntimeException(
                "Não foi possível ler o arquivo de configuração."
            );
        }
    }

    $camposObrigatorios = [
        "DB_HOST",
        "DB_NAME",
        "DB_USER",
        "DB_PASSWORD"
    ];

    foreach ($camposObrigatorios as $campo) {
        $variavelAmbiente = getenv($campo);

        if ($variavelAmbiente !== false) {
            $config[$campo] = $variavelAmbiente;
        }

        if (!isset($config[$campo])) {
            throw new RuntimeException(
                "Configuração obrigatória ausente: " . $campo
            );
        }

        if (
            $campo !== "DB_PASSWORD" &&
            trim($config[$campo]) === ""
        ) {
            throw new RuntimeException(
                "Configuração obrigatória vazia: " . $campo
            );
        }
    }

    $host = $config["DB_HOST"];
    $banco = $config["DB_NAME"];
    $usuario = $config["DB_USER"];
    $senha = $config["DB_PASSWORD"];

    $pdo = new PDO(
        "mysql:host=$host;dbname=$banco;charset=utf8mb4",
        $usuario,
        $senha
    );

    $pdo->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

} catch (Throwable $erro) {
    error_log($erro->getMessage());

    http_response_code(500);
    header("Content-Type: application/json");

    echo json_encode([
        "erro" => "Erro na conexão com o banco de dados."
    ]);

    exit;
}