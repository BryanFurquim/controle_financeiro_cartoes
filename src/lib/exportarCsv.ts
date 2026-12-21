import type { Cartao } from "../types/cartao";
import type { Lancamento } from "../types/lancamento";
import type { CategoriaMysql } from "../types/categorias";
import { converterData } from "./filtrosLancamentos";

function formatarCampoCsv(valor: string | number | null | undefined): string {
    let texto = String(valor ?? "");

    if (/^[\s\uFEFF]*[=+\-@]/.test(texto) || /^[\t\r\n]/.test(texto)) {
        texto = "'" + texto;
    }

    if (/[;"\r\n]/.test(texto)) {
        texto = `"${texto.replace(/"/g, '""')}"`;
    }

    return texto;
}

function formatarDataCsv(data: string): string {
    const [ano, mes, dia] = converterData(data).split("-");

    return `${dia}/${mes}/${ano}`;
}

function formatarValorCsv(valor: number): string {
    return valor.toFixed(2).replace(".", ",");
}

export function gerarExtratoCsv(
    cartao: Cartao,
    lancamentos: Lancamento[],
    categorias: CategoriaMysql[]
): string {
    const cabecalho = [
        "ID",
        "Responsável",
        "Departamento",
        "Data",
        "Descrição",
        "Categoria",
        "Valor"
    ].join(";");

    const lancamentosOrdenados = lancamentos
        .filter(lancamento => lancamento.cartaoId === cartao.id)
        .sort((primeiro, segundo) =>
            converterData(primeiro.data).localeCompare(
                converterData(segundo.data)
            ) || primeiro.id - segundo.id
        );

    const linhas = lancamentosOrdenados.map(lancamento => {
        const categoria = categorias.find(
            item => item.valor === lancamento.categoria
        );

        return [
            formatarCampoCsv(lancamento.id),
            formatarCampoCsv(cartao.responsavel),
            formatarCampoCsv(cartao.departamento),
            formatarCampoCsv(formatarDataCsv(lancamento.data)),
            formatarCampoCsv(lancamento.descricao),
            formatarCampoCsv(categoria?.nome ?? lancamento.categoria),
            formatarValorCsv(lancamento.valor)
        ].join(";");
    });

    return "\uFEFF" + [cabecalho, ...linhas].join("\r\n");
}

export function baixarExtratoCsv(
    conteudo: string,
    nomeArquivo: string
): void {
    const arquivo = new Blob([conteudo], {
        type: "text/csv;charset=utf-8;"
    });

    const endereco = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    link.href = endereco;
    link.download = nomeArquivo;

    try {
        document.body.appendChild(link);
        link.click();
    } finally {
        link.remove();
        URL.revokeObjectURL(endereco);
    }
}