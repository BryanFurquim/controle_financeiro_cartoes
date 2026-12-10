import {
  Lancamento,
  LancamentoMysql,
  converterLancamento,
} from "../types/lancamento";

export async function buscarLancamentos(): Promise<Lancamento[]> {
  const resposta = await fetch(
    "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarLancamentos.php",
    {
      cache: "no-store",
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar lançamentos");
  }

  const dados: LancamentoMysql[] = await resposta.json();

  return dados.map(converterLancamento);
}