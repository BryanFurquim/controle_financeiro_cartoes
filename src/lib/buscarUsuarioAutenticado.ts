
export type UsuarioAutenticado = {
  id: number;
  nome: string;
  setor: string | null;
  email: string;
  fotoPerfil: string | null;
};

export async function buscarUsuarioAutenticado(): Promise<UsuarioAutenticado> {
  const resposta = await fetch(
    "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/verificarAcesso.php",
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!resposta.ok) {
    throw new Error("Não foi possível identificar o usuário autenticado.");
  }

  const dados = await resposta.json();

  if (dados.autenticado !== true || !dados.usuario) {
    throw new Error("Usuário não autenticado.");
  }

  return dados.usuario;
}
