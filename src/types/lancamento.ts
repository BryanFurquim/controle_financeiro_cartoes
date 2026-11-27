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
};

export function converterLancamento(lancamento: LancamentoMysql){

  return{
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
    dataLancamento: lancamento.data_registro
  }
}
export const lancamentos: Lancamento[] = [
  {
    id: 1,
    cartaoId:"1",
    data: "22/10/2026",
    descricao: "Almoço técnico com cliente",
    estabelecimento: "Restaurante Figão São Paulo",
    categoria: "Alimentação",
    valor: 120.00,
    solicitante: "Eduardo Amaral",
    iniciais: "EA",
    departamento: "Comercial",
    dataLancamento: "22/10/2026 14:32",
    comprovante: "NFSe_restaurante.pdf",
  },
  {
    id: 2,
    cartaoId:"2",
    data: "18/10/2026",
    descricao: "Abastecimento viagem regional",
    estabelecimento: "Posto Shell Rodovia Anhanguera",
    categoria: "Combustível",
    valor: 285.50,
    solicitante: "Mariana Costa",
    iniciais: "MC",
    departamento: "Logística",
    dataLancamento: "19/10/2026 09:05",
    comprovante: "Cupom_posto.pdf",
  },
  {
    id: 3,
    cartaoId:"3",
    data: "15/10/2026",
    descricao: "Resma de papel e toner",
    estabelecimento: "Kalunga Papelaria Corporativa",
    categoria: "Material de escritório",
    valor: 410.00,
    solicitante: "Carlos Henrique",
    iniciais: "CH",
    departamento: "Operações",
    dataLancamento: "15/10/2026 16:20",
    comprovante: "DANFE_0491.pdf",
  },
  {
    id: 4,
    cartaoId:"4",
    data: "10/10/2026",
    descricao: "Hospedagem 2 diárias Feira Comercial",
    estabelecimento: "Hotel Ibis Paulista São Paulo",
    categoria: "Hospedagem",
    valor: 434.50,
    solicitante: "Beatriz Mendes",
    iniciais: "BM",
    departamento: "Diretoria",
    dataLancamento: "11/10/2026 10:20",
    comprovante: "Reserva_hotel.pdf",
  },
];