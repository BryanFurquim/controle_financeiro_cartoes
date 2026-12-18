
import type { Lancamento } from "../types/lancamento";
import type { TipoDataExportacao } from "../types/exportacoes";

export type FiltrosLancamentos = {
  dataInicial: string;
  dataFinal: string;
  categoria: string;
  solicitante: string;
  cartaoId: string;
  tipoData?: TipoDataExportacao;
};

export function converterData(data: string): string {
  if (data.includes("-")) {
    return data.slice(0, 10);
  }

  const [dia, mes, ano] = data.split("/");
  return `${ano}-${mes}-${dia}`;
}

export function filtrarLancamentos(
  lancamentos: Lancamento[],
  filtros: FiltrosLancamentos,
): Lancamento[] {
  return lancamentos.filter((lancamento) => {
    const dataReferencia = converterData(
      filtros.tipoData === "cadastro"
        ? lancamento.dataLancamento
        : lancamento.data,
    );

    const dataInicial =
      !filtros.dataInicial ||
      dataReferencia >= filtros.dataInicial;

    const dataFinal =
      !filtros.dataFinal ||
      dataReferencia <= filtros.dataFinal;

    const categoria =
      !filtros.categoria ||
      lancamento.categoria === filtros.categoria;

    const solicitante =
      !filtros.solicitante ||
      lancamento.solicitante === filtros.solicitante;

    const cartao =
      !filtros.cartaoId ||
      lancamento.cartaoId === filtros.cartaoId;

    return (
      dataInicial &&
      dataFinal &&
      categoria &&
      solicitante &&
      cartao
    );
  });
}
