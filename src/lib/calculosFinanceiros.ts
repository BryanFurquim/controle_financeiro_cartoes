import type { Cartao } from "../types/cartao";
import type { Lancamento } from "../types/lancamento";

function converterParaCentavos(valor: number): number {
  return Math.round(valor * 100);
}

export function somarValores(valores: number[]): number {
  const total = valores.reduce(
    (soma, valor) => soma + converterParaCentavos(valor),
    0,
  );

  return total / 100;
}

export function calcularSaldo(limite: number, gasto: number): number {
  return (converterParaCentavos(limite) - converterParaCentavos(gasto)) / 100;
}

export function calcularPercentual(valor: number, total: number): number {
  if (total <= 0) return 0;

  return (valor / total) * 100;
}

export function calcularIndicadoresCartao(cartao: Cartao) {
  const limite = cartao.limite;
  const gasto = cartao.gasto;
  const saldo = calcularSaldo(limite, gasto);

  const percentualGasto = calcularPercentual(gasto, limite);
  const percentualSaldo = calcularPercentual(saldo, limite);

  return {
    limite,
    gasto,
    saldo,
    percentualGasto,
    percentualSaldo,
  };
}

export function calcularIndicadoresGerais(cartoes: Cartao[]) {
  const limiteTotal = somarValores(cartoes.map((cartao) => cartao.limite));

  const totalGasto = somarValores(cartoes.map((cartao) => cartao.gasto));

  const saldoDisponivel = calcularSaldo(limiteTotal, totalGasto);

  const totalCartoes = cartoes.length;

  const cartoesEmUso = cartoes.filter((cartao) => cartao.emUso).length;

  const cartoesDisponiveis = totalCartoes - cartoesEmUso;

  const percentualGasto = calcularPercentual(totalGasto, limiteTotal);

  const percentualSaldo = calcularPercentual(saldoDisponivel, limiteTotal);

  const percentualCartoes = calcularPercentual(cartoesEmUso, totalCartoes);

  return {
    limiteTotal,
    totalGasto,
    saldoDisponivel,
    totalCartoes,
    cartoesEmUso,
    cartoesDisponiveis,
    percentualGasto,
    percentualSaldo,
    percentualCartoes,
  };
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function calcularGastoMensal(
  lancamentos: Lancamento[],
  cartaoId: string,
  data: string,
  excluirId?: Lancamento["id"],
): number {
  const mesReferencia = data.slice(0, 7);

  const lancamentosDoMes = lancamentos.filter(
    (lancamento) =>
      lancamento.cartaoId === cartaoId &&
      lancamento.data.slice(0, 7) === mesReferencia &&
      lancamento.id !== excluirId,
  );

  return somarValores(lancamentosDoMes.map((lancamento) => lancamento.valor));
}
