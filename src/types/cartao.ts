export type Cartao = {
  id: string;
  final: string;
  bandeira: "mastercard" | "visa";
  responsavel: string;
  departamento: string;
  limite: number;
  gasto: number;
  validade: string;
  emUso: boolean;
  retiradoPor?: string;
  retiradaId?: number;
};

export type CartaoMysql = {
  id: number;
  final: string;
  bandeira: "mastercard" | "visa";
  responsavel: string;
  departamento: string | null;
  limite: string;
  validade: string | null;
  em_uso: number;
  gasto: string;
  retirada_id: number | null;
  retirado_por: string | null;
};

export function converterCartao(cartao: CartaoMysql): Cartao {
  return {
    id: String(cartao.id),
    final: cartao.final,
    bandeira: cartao.bandeira,
    responsavel: cartao.responsavel,
    departamento: cartao.departamento ?? "",
    limite: Number(cartao.limite),
    gasto: Number(cartao.gasto),
    validade: cartao.validade ?? "",
    emUso: Number(cartao.em_uso) === 1,
    retiradaId: cartao.retirada_id ?? undefined,
    retiradoPor: cartao.retirado_por ?? undefined,
  };
}
