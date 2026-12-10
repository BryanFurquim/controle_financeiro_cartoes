import valid from "card-validator";

type DadosCartao = {
  numeroCartao?: string;
  responsavel: string;
  departamento: string;
  limite: string;
  validade: string;
  editando?: boolean;
};

export function validarCartao(dados: DadosCartao): string | null {
  if (!dados.editando) {
    const resultado = valid.number(dados.numeroCartao ?? "");

    if (!resultado.isValid) {
      return "Informe um número de cartão válido.";
    }

    const bandeira = resultado.card?.type;

    if (bandeira !== "visa" && bandeira !== "mastercard") {
      return "Bandeira do cartão não suportada.";
    }
  }

  if (dados.responsavel.trim() === "") {
    return "Informe o responsável pelo cartão.";
  }

  if (dados.departamento.trim() === "") {
    return "Informe o departamento.";
  }

  const limite = Number(dados.limite);

  if (!Number.isFinite(limite) || limite <= 0) {
    return "Informe um limite mensal válido.";
  }

  if (!dados.validade.trim()) {
    return "Informe a validade do cartão.";
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(dados.validade)) {
    return "Informe uma validade válida no formato MM/AA.";
  }
  return null;
}
