
export type Lancamento = {
  id: number;
  cartaoId: string;
  data: string;
  descricao: string;
  estabelecimento: string;
  categoria: string;
  valor: number;
  solicitante: string;
  iniciais: string;
  departamento: string;
  dataLancamento: string;
  comprovante: string;
  usuarioId: number | null;
  lancadoPor: string | null;
};

export type LancamentoMysql = {
  id: number;
  cartao_id: number;
  categoria: string;
  valor: string;
  data_despesa: string;
  solicitante: string;
  estabelecimento: string;
  departamento: string;
  finalidade: string;
  comprovante: string;
  data_registro: string;
  usuario_id: number | null;
  lancado_por: string | null;
};

export function converterLancamento(
  lancamento: LancamentoMysql,
): Lancamento {
  return {
    id: lancamento.id,
    cartaoId: String(lancamento.cartao_id),
    data: lancamento.data_despesa,
    descricao: lancamento.finalidade,
    categoria: lancamento.categoria,
    valor: Number(lancamento.valor),
    solicitante: lancamento.solicitante,
    estabelecimento: lancamento.estabelecimento,
    departamento: lancamento.departamento,
    iniciais: lancamento.solicitante
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((palavra) => palavra[0])
      .join("")
      .toUpperCase(),
    comprovante: lancamento.comprovante,
    dataLancamento: lancamento.data_registro,
    usuarioId: lancamento.usuario_id,
    lancadoPor: lancamento.lancado_por,
  };
}
