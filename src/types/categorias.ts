export type Categoria = {
    valor: string
    nome: string;
}

export type CategoriaMysql = {
    id: number;
    valor: string;
    nome: string;
    icone: string;
    data_registro: string;
    cadastrado_por: string | null;
}