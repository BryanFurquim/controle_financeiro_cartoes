export function formatarValidade(valor: string): string {
  const numeros = valor.replace(/\D/g, "").slice(0, 4);

  if (numeros.length > 2) {
    return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  }

  return numeros;
}