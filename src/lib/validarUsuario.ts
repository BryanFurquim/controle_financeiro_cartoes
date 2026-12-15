
type DadosUsuario = {
  nome: string;
  setor: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  fotoPerfil: File | null;
  editando?: boolean;
};

export function validarUsuario(dados: DadosUsuario): string | null {
  if (dados.nome.trim() === "") {
    return "Informe o nome do usuário.";
  }

  if (dados.setor.trim() === "") {
    return "Informe o setor do usuário.";
  }

  if (dados.setor.trim().length > 100) {
    return "O setor deve possuir no máximo 100 caracteres.";
  }

  if (dados.email.trim() === "") {
    return "Informe o e-mail do usuário.";
  }

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailValido.test(dados.email.trim())) {
    return "Informe um e-mail válido.";
  }

  if (!dados.editando || dados.senha !== "" || dados.confirmarSenha !== "") {
    if (dados.senha.trim() === "") {
      return "Informe a senha.";
    }

    if (dados.senha.length < 8) {
      return "A senha deve possuir pelo menos 8 caracteres.";
    }

    if (dados.confirmarSenha === "") {
      return "Confirme a senha.";
    }

    if (dados.senha !== dados.confirmarSenha) {
      return "As senhas não coincidem.";
    }
  }

  if (dados.fotoPerfil) {
    const formatosPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!formatosPermitidos.includes(dados.fotoPerfil.type)) {
      return "Selecione uma imagem JPG, PNG ou WebP.";
    }

    if (dados.fotoPerfil.size > 2 * 1024 * 1024) {
      return "A foto de perfil deve possuir no máximo 2 MB.";
    }
  }

  return null;
}
