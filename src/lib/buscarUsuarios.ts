import {
  type Usuario,
  type UsuarioMysql,
  converterUsuario,
} from "../types/usuario";

export async function buscarUsuarios(): Promise<Usuario[]> {
  const resposta = await fetch("/api/php/listarUsuarios.php", {
    cache: "no-store",
    credentials: "include",
  });

  if (!resposta.ok) {
    throw new Error("Erro ao buscar usuários.");
  }

  const dados: UsuarioMysql[] = await resposta.json();

  return dados.map(converterUsuario);
}
