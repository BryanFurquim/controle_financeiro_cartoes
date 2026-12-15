"use client";

import { useEffect, useState } from "react";
import Administracao from "@/src/components/Administracao";
import { type CategoriaMysql } from "@/src/types/categorias";
import { Shapes, Pencil, Trash2, Plus } from "lucide-react";

import styles from "../../../styles/categorias.module.css";

import Link from "next/link";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";

import { buscarCategorias } from "../../../lib/buscarCategorias";
import EstadoCarregamento from "../../../components/EstadoCarregamento";
import EstadoErro from "../../../components/EstadoErro";

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

function formatarData(data: string) {
  const [dataParte, hora] = data.replace("T", " ").split(" ");
  const [ano, mes, dia] = dataParte.split("-");

  return hora
    ? `${dia}/${mes}/${ano} -- ${hora}`
    : `${dia}/${mes}/${ano}`;
}

export default function Categorias() {
  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    let ativo = true;

    buscarCategorias()
      .then((dados) => {
        if (ativo) {
          setCategorias(dados);
          setErro("");
        }
      })
      .catch((erro) => {
        if (ativo) {
          console.error("Erro ao buscar categorias:", erro);

          setErro("Não foi possível carregar as categorias.");
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  function tentarNovamente() {
    setCarregando(true);
    setErro("");
    setTentativa((anterior) => anterior + 1);
  }

  async function excluirCategoria(id: number) {
    if (excluindo) {
      return;
    }

    const confirmar = window.confirm(
      "Deseja realmente excluir esta categoria?",
    );

    if (!confirmar) {
      return;
    }

    setExcluindo(true);

    try {
      const dados = new FormData();

      dados.append("id", String(id));

      const resposta = await fetch(
        `${api}/excluirCategoria.php`,
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          resultado.erro || "Erro ao excluir categoria.",
        );
      }

      setCategorias((categoriasAtuais) =>
        categoriasAtuais.filter(
          (categoria) => categoria.id !== id,
        ),
      );

      window.dispatchEvent(
        new Event("atualizarAdministracao"),
      );
    } catch (erro) {
      console.error("Erro ao excluir categoria:", erro);

      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível excluir a categoria.",
      );
    } finally {
      setExcluindo(false);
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
                Gerenciamento das categorias utilizadas na
                classificação dos gastos
              </p>
            </div>
          </div>

          <Link
            href="/categorias/nova"
            className={styles.botaoNovaCategoria}
          >
            <Plus size={16} /> Nova categoria
          </Link>
        </div>

        {carregando ? (
          <EstadoCarregamento
            titulo="Carregando categorias..."
            descricao="Aguarde enquanto buscamos as categorias cadastradas."
          />
        ) : erro ? (
          <EstadoErro
            titulo={erro}
            voltarHref="/dashboard"
            voltarTexto="Voltar ao Dashboard"
            onTentarNovamente={tentarNovamente}
          />
        ) : (
          <>
            <div className={styles.tabelaCategorias}>
              <table className={styles.tabela}>
                <thead>
                  <tr>
                    <th>CATEGORIA</th>
                    <th>DATA DE CADASTRO</th>
                    <th>CADASTRADO POR</th>

                    <th className={styles.colunaAcoes}>
                      AÇÕES
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {categorias.length === 0 ? (
                    <tr>
                      <td colSpan={4}>
                        Nenhuma categoria cadastrada.
                      </td>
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
                                    (nomeIcone) =>
                                      nomeIcone === categoria.icone,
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
                              aria-label="Editar categoria"
                            >
                              <Pencil size={14} />
                            </Link>

                            <button
                              type="button"
                              className={`${styles.botaoAcao} ${styles.excluir}`}
                              aria-label="Excluir categoria"
                              disabled={excluindo}
                              onClick={() =>
                                excluirCategoria(categoria.id)
                              }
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
                Total cadastradas:{" "}
                <strong>{categorias.length} categorias</strong>
              </div>
            </footer>
          </>
        )}
      </section>
    </Administracao>
  );
}