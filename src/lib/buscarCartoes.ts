import { Cartao, CartaoMysql, converterCartao } from "../types/cartao";

export async function buscarCartoes(): Promise<Cartao[]> {
const resposta = await fetch("http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarCartoes.php",
  { cache: "no-store" }
);
  if (!resposta.ok) {
    throw new Error("Erro ao buscar cartões.");
  }

  const dados: CartaoMysql[] = await resposta.json();

  return dados.map(converterCartao);
}