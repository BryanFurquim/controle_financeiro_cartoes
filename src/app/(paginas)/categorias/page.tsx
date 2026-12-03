"use client";

import { useEffect, useState } from "react";
import Administracao from "@/src/components/Administracao";
import { type CategoriaMysql } from "@/src/types/categorias";
import { Shapes, Pencil, Trash2, Plus } from "lucide-react";
import styles from "../../../styles/categorias.module.css";
import Link from "next/link";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";

function formatarData(data: string) {
  const [dataParte, hora] = data.replace("T", " ").split(" ");
  const [ano, mes, dia] = dataParte.split("-");

  return hora ? `${dia}/${mes}/${ano} -- ${hora}` : `${dia}/${mes}/${ano}`;
}

export default function Categorias() {
  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);
  const [nomeNovaCategoria, setNomeNovaCategoria] = useState("");

  useEffect(() => {
    async function buscarCategorias() {
      try {
        const resposta = await fetch(
          "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarCategorias.php",
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar categorias");
        }

        const dados: CategoriaMysql[] = await resposta.json();

        setCategorias(dados);
      } catch (erro) {
        console.error("Erro ao buscar categorias", erro);
      }
    }
    buscarCategorias();
  }, []);

  async function excluirCategoria(id: number) {
    const confirmar = window.confirm(
      "Deseja realmente excluir esta categoria?",
    );

    if (!confirmar) {
      return;
    }
    try {
      const dados = new FormData();

      dados.append("id", String(id));

      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/excluirCategoria.php",
        {
          method: "POST",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.erro);
        return;
      }

      setCategorias((categoriasAtuais) =>
        categoriasAtuais.filter((categoria) => categoria.id !== id),
      );
    } catch (erro) {
      console.error("Erro ao excluir categoria", erro);
      alert("Não foi possível excluir a categoria.");
    }
  }

  return (
    <Administracao>
      <section className={styles.painel}>
        <div className={styles.cabecalhoPainel}>
          <div className={styles.tituloPainel}>
            <div className={styles.iconeTitulo}>
              <Shapes size={19} />
            </div>
            <div>
              <h2>Categorias de gastos</h2>
              <p>
                Gerenciamento das categorias utilizadas na classificação dos
                gastos
              </p>
            </div>
          </div>
          <Link href="/categorias/nova" className={styles.botaoNovaCategoria}>
            {" "}
            <Plus size={16} /> Nova categoria
          </Link>
        </div>

        <div className={styles.tabelaCategorias}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th>CATEGORIA</th>
                <th>DATA DE CADASTRO</th>
                <th>CADASTRADO POR</th>
                <th className={styles.colunaAcoes}>AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {categorias.length === 0 ? (
                <tr>
                  <td colSpan={4}>Nenhuma categoria cadastrada.</td>
                </tr>
              ) : (
                categorias.map((categoria) => (
                  <tr key={categoria.id}>
                    <td>
                      <div className={styles.categoriaComIcone}>
                        <span className={styles.iconeCategoria}>
                          <DynamicIcon
                            name={
                              iconNames.find(
                                (nomeIcone) => nomeIcone === categoria.icone,
                              ) ?? "shapes"
                            }
                            size={17}
                          />
                        </span>

                        <span className={styles.nomeCategoria}>
                          {categoria.nome}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={styles.dataRegistro}>
                        {formatarData(categoria.data_registro)}
                      </span>
                    </td>
                    <td>
                      <span>Não identificado</span>
                    </td>
                    <td>
                      <div className={styles.acoes}>
                        <Link
                          href={`/categorias/editar/${categoria.id}`}
                          className={`${styles.botaoAcao} ${styles.editar}`}
                        >
                          {" "}
                          <Pencil size={14} />
                        </Link>
                        <button
                          type="button"
                          className={`${styles.botaoAcao} ${styles.excluir}`}
                          onClick={() => excluirCategoria(categoria.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className={styles.rodapePainel}>
          <div className={styles.resumo}>
            Total cadastradas : <strong>{categorias.length} categorias</strong>
          </div>
        </footer>
      </section>
    </Administracao>
  );
}
