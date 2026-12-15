import {
  type Usuario,
  type UsuarioMysql,
  converterUsuario,
} from "../types/usuario";

export async function buscarUsuarios(): Promise<Usuario[]> {
  const resposta = await fetch(
    "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarUsuarios.php",
    {
      cache: "no-store",
      credentials: "include",
    },
  );

  if (!resposta.ok) {
    throw new Error("Erro ao buscar usuários.");
  }

  const dados: UsuarioMysql[] = await resposta.json();

  return dados.map(converterUsuario);
}