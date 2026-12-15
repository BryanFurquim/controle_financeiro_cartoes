
export type Usuario = {
  id: number;
  nome: string;
  setor: string | null;
  email: string;
  fotoPerfil: string | null;
  dataRegistro: string;
};

export type UsuarioMysql = {
  id: number;
  nome: string;
  setor: string | null;
  email: string;
  fotoPerfil: string | null;
  data_registro: string;
};

export function converterUsuario(usuario: UsuarioMysql): Usuario {
  return {
    id: usuario.id,
    nome: usuario.nome,
    setor: usuario.setor,
    email: usuario.email,
    fotoPerfil: usuario.fotoPerfil,
    dataRegistro: usuario.data_registro,
  };
}
