<?php

function salvarFotoPerfil(array $arquivo): string
{
    if ($arquivo["error"] !== UPLOAD_ERR_OK) {
        throw new RuntimeException("Erro no envio da imagem.");
    }

    if ($arquivo["size"] > 2 * 1024 * 1024) {
        throw new RuntimeException(
            "A foto de perfil deve possuir no máximo 2 MB."
        );
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);

    $tipo = $finfo->file($arquivo["tmp_name"]);

    $formatosPermitidos = [
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp"
    ];

    if (!isset($formatosPermitidos[$tipo])) {
        throw new RuntimeException("Formato de imagem inválido.");
    }

    $extensao = $formatosPermitidos[$tipo];

    $nomeArquivo = bin2hex(random_bytes(16)) . "." . $extensao;

    $destino = __DIR__ . "/fotosPerfil/" . $nomeArquivo;

    if (!move_uploaded_file($arquivo["tmp_name"], $destino)) {
        throw new RuntimeException("Não foi possível salvar a imagem.");
    }

    return $nomeArquivo;
}