type DadosCategoria = {
  nome: string;
  icone: string;
};

export function validarCategoria(dados: DadosCategoria): string | null {
  if (dados.nome.trim() === "") {
    return "Informe o nome da categoria.";
  }

  if (dados.icone.trim() === "") {
    return "Selecione um ícone para a categoria.";
  }

  return null;
}