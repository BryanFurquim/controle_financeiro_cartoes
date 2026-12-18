
import type { PeriodoExportacao } from "../types/exportacoes";

export function obterMesAtual(): string {
  const hoje = new Date();

  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");

  return `${ano}-${mes}`;
}

export function obterPeriodoMensal(
  mesReferencia: string,
): PeriodoExportacao {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mesReferencia)) {
    throw new Error("Período de referência inválido.");
  }

  const [ano, mes] = mesReferencia.split("-").map(Number);

  const ultimoDia = new Date(ano, mes, 0).getDate();

  return {
    dataInicial: `${mesReferencia}-01`,
    dataFinal: `${mesReferencia}-${ultimoDia}`,
  };
}

export function validarPeriodoExportacao(
  periodo: PeriodoExportacao,
): string {
  if (!periodo.dataInicial || !periodo.dataFinal) {
    return "Informe a data inicial e a data final.";
  }

  if (periodo.dataInicial > periodo.dataFinal) {
    return "A data inicial não pode ser posterior à data final.";
  }

  return "";
}
