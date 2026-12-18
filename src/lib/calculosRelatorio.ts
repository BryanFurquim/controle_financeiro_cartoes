
import type { Cartao } from "../types/cartao";
import type { Lancamento } from "../types/lancamento";
import type { CategoriaMysql } from "../types/categorias";

import type {
  PeriodoExportacao,
  TipoDataExportacao,
  RelatorioFinanceiro,
  ResumoCartaoRelatorio,
  ResumoCategoriaRelatorio,
} from "../types/exportacoes";

import {
  somarValores,
  calcularPercentual,
  calcularIndicadoresCartao,
  calcularIndicadoresGerais,
} from "./calculosFinanceiros";

import { filtrarLancamentos } from "./filtrosLancamentos";

export function calcularRelatorioFinanceiro(
  cartoes: Cartao[],
  lancamentos: Lancamento[],
  categorias: CategoriaMysql[],
  periodo: PeriodoExportacao,
  tipoData: TipoDataExportacao = "despesa",
): RelatorioFinanceiro {
  const idsCartoes = new Set(cartoes.map((cartao) => cartao.id));

  const lancamentosDoPeriodo = filtrarLancamentos(lancamentos, {
    dataInicial: periodo.dataInicial,
    dataFinal: periodo.dataFinal,
    categoria: "",
    solicitante: "",
    cartaoId: "",
    tipoData,
  }).filter((lancamento) => idsCartoes.has(lancamento.cartaoId));

  const cartoesDoPeriodo = cartoes.map((cartao) => {
    const lancamentosCartao = lancamentosDoPeriodo.filter(
      (lancamento) => lancamento.cartaoId === cartao.id,
    );

    return {
      ...cartao,
      gasto: somarValores(
        lancamentosCartao.map((lancamento) => lancamento.valor),
      ),
    };
  });

  const indicadoresGerais = calcularIndicadoresGerais(cartoesDoPeriodo);

  const resumoCartoes: ResumoCartaoRelatorio[] = cartoesDoPeriodo.map(
    (cartao) => {
      const indicadores = calcularIndicadoresCartao(cartao);

      return {
        cartao,
        limite: indicadores.limite,
        gasto: indicadores.gasto,
        saldo: indicadores.saldo,
        percentualGasto: indicadores.percentualGasto,
        quantidadeLancamentos: lancamentosDoPeriodo.filter(
          (lancamento) => lancamento.cartaoId === cartao.id,
        ).length,
      };
    },
  );

  const categoriasUtilizadas = Array.from(
    new Set(lancamentosDoPeriodo.map((lancamento) => lancamento.categoria)),
  );

  const resumoCategorias: ResumoCategoriaRelatorio[] = categoriasUtilizadas.map(
    (valorCategoria) => {
      const categoria = categorias.find(
        (item) => item.valor === valorCategoria,
      );

      const lancamentosCategoria = lancamentosDoPeriodo.filter(
        (lancamento) => lancamento.categoria === valorCategoria,
      );

      const valorTotal = somarValores(
        lancamentosCategoria.map((lancamento) => lancamento.valor),
      );

      return {
        categoria: valorCategoria,
        nome: categoria?.nome ?? valorCategoria,
        quantidadeLancamentos: lancamentosCategoria.length,
        valorTotal,
        percentualParticipacao: calcularPercentual(
          valorTotal,
          indicadoresGerais.totalGasto,
        ),
      };
    },
  );

  return {
    periodo,
    tipoData,
    dataEmissao: new Date().toISOString(),
    limiteTotal: indicadoresGerais.limiteTotal,
    totalGasto: indicadoresGerais.totalGasto,
    saldoDisponivel: indicadoresGerais.saldoDisponivel,
    percentualGasto: indicadoresGerais.percentualGasto,
    quantidadeLancamentos: lancamentosDoPeriodo.length,
    cartoes: resumoCartoes,
    categorias: resumoCategorias,
  };
}
