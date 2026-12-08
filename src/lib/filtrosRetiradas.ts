import { Retirada } from "../types/retirada";

export type FiltrosRetiradas = {
  dataInicial: string;
  dataFinal: string;
  cartaoId: string;
  usuarioId: string;
};

export function filtrarRetiradas(
  retiradas: Retirada[],
  filtros: FiltrosRetiradas,
) {
  return retiradas.filter((retirada) => {
    const dataRetirada = retirada.dataRetirada.split(" ")[0];

    if (
      filtros.dataInicial &&
      dataRetirada < filtros.dataInicial
    ) {
      return false;
    }

    if (
      filtros.dataFinal &&
      dataRetirada > filtros.dataFinal
    ) {
      return false;
    }

    if (
      filtros.cartaoId &&
      retirada.cartaoId !== filtros.cartaoId
    ) {
      return false;
    }

    if (
      filtros.usuarioId &&
      String(retirada.usuarioId) !== filtros.usuarioId
    ) {
      return false;
    }

    return true;
  });
}