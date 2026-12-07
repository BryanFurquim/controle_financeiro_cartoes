export type Usuario = {
  id: number;
  nome: string;
  email: string;
  fotoPerfil: string | null;
  dataRegistro: string;
};

export type UsuarioMysql = {
  id: number;
  nome: string;
  email: string;
  fotoPerfil: string | null;
  data_registro: string;
};

export function converterUsuario(usuario: UsuarioMysql): Usuario {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    fotoPerfil: usuario.fotoPerfil,
    dataRegistro: usuario.data_registro,
  };
}