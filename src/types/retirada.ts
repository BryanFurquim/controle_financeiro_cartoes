export type Retirada = {
  id: number;
  cartaoId: string;
  usuarioId: number;
  final: string;
  bandeira: "mastercard" | "visa";
  retiradoPor: string;
  dataRetirada: string;
  dataDevolucao: string | null;
  status: "em_uso" | "devolvido";
};

export type RetiradaMysql = {
  id: number;
  cartao_id: number;
  usuario_id: number;
  final: string;
  bandeira: "mastercard" | "visa";
  retirado_por: string;
  data_retirada: string;
  data_devolucao: string | null;
  status: "em_uso" | "devolvido";
};

export function converterRetirada(
  retirada: RetiradaMysql,
): Retirada {
  return {
    id: Number(retirada.id),
    cartaoId: String(retirada.cartao_id),
    usuarioId: Number(retirada.usuario_id),
    final: retirada.final,
    bandeira: retirada.bandeira,
    retiradoPor: retirada.retirado_por,
    dataRetirada: retirada.data_retirada,
    dataDevolucao: retirada.data_devolucao,
    status: retirada.status,
  };
}
