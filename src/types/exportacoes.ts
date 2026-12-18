
import type { Cartao } from "./cartao";

export type TipoDataExportacao = "despesa" | "cadastro";

export type PeriodoExportacao = {
  dataInicial: string;
  dataFinal: string;
};

export type ResumoCartaoRelatorio = {
  cartao: Cartao;
  limite: number;
  gasto: number;
  saldo: number;
  percentualGasto: number;
  quantidadeLancamentos: number;
};

export type ResumoCategoriaRelatorio = {
  categoria: string;
  nome: string;
  quantidadeLancamentos: number;
  valorTotal: number;
  percentualParticipacao: number;
};

export type RelatorioFinanceiro = {
  periodo: PeriodoExportacao;
  tipoData: TipoDataExportacao;
  dataEmissao: string;
  limiteTotal: number;
  totalGasto: number;
  saldoDisponivel: number;
  percentualGasto: number;
  quantidadeLancamentos: number;
  cartoes: ResumoCartaoRelatorio[];
  categorias: ResumoCategoriaRelatorio[];
};
