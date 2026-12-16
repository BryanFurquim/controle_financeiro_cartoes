import type { CategoriaMysql } from "../types/categorias";

export async function buscarCategorias(): Promise<CategoriaMysql[]> {
  const resposta = await fetch("/api/php/listarCategorias.php", {
    cache: "no-store",
    credentials: "include",
  });

  if (!resposta.ok) {
    throw new Error("Erro ao buscar categorias");
  }

  const dados: CategoriaMysql[] = await resposta.json();

  return dados;
}
