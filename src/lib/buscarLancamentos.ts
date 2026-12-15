import {
  Lancamento,
  LancamentoMysql,
  converterLancamento,
} from "../types/lancamento";

export async function buscarLancamentos(
  cookieSessao?: string
): Promise<Lancamento[]> {
  const resposta = await fetch(
    "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarLancamentos.php",
    {
      cache: "no-store",
      credentials: "include",
      headers: cookieSessao
        ? { Cookie: cookieSessao }
        : undefined,
    }
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar lançamentos");
  }

  const dados: LancamentoMysql[] = await resposta.json();

  return dados.map(converterLancamento);
}