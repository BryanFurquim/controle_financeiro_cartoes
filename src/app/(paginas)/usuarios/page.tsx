"use client";

import Administracao from "@/src/components/Administracao";
import { Users, Pencil, Trash2, Plus } from "lucide-react";
import styles from "../../../styles/categorias.module.css";
import Link from "next/link";
import { useState, useEffect } from "react";
import { type Usuario } from "@/src/types/usuario";

import { buscarUsuarios } from "../../../lib/buscarUsuarios";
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

function gerarIniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palavra) => palavra.charAt(0))
    .join("")
    .toUpperCase();
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroBusca, setErroBusca] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    let ativo = true;

    buscarUsuarios()
      .then((dados) => {
        if (ativo) {
          setUsuarios(dados);
          setErroBusca("");
        }
      })
      .catch((erro) => {
        if (ativo) {
          console.error("Erro ao buscar usuários:", erro);

          setErroBusca(
            "Não foi possível carregar os usuários.",
          );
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
    setErroBusca("");
    setTentativa((anterior) => anterior + 1);
  }

  async function excluirUsuario(id: number) {
    if (excluindo) {
      return;
    }

    const confirmar = window.confirm(
      "Deseja realmente excluir este usuário?",
    );

    if (!confirmar) {
      return;
    }

    setExcluindo(true);

    try {
      const dados = new FormData();

      dados.append("id", String(id));

      const resposta = await fetch(
        `${api}/excluirUsuario.php`,
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          resultado.erro ||
            "Não foi possível excluir o usuário.",
        );
      }

      setUsuarios((usuariosAtuais) =>
        usuariosAtuais.filter(
          (usuario) => usuario.id !== id,
        ),
      );

      window.dispatchEvent(
        new Event("atualizarAdministracao"),
      );

      alert("Usuário excluído com sucesso!");
    } catch (erro) {
      console.error("Erro ao excluir usuário:", erro);

      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível excluir o usuário.",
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
              <Users size={19} />
            </div>

            <div>
              <h2>Usuários do sistema</h2>

              <p>
                Gerenciamento dos usuários cadastrados no
                sistema
              </p>
            </div>
          </div>

          <Link
            href="/usuarios/novo"
            className={styles.botaoNovaCategoria}
          >
            <Plus size={16} /> Novo usuário
          </Link>
        </div>

        {carregando ? (
          <EstadoCarregamento
            titulo="Carregando usuários..."
            descricao="Aguarde enquanto buscamos os usuários cadastrados."
          />
        ) : erroBusca ? (
          <EstadoErro
            titulo={erroBusca}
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
                    <th>USUÁRIO</th>
                    <th>E-MAIL</th>
                    <th>DATA DE CADASTRO</th>

                    <th className={styles.colunaAcoes}>
                      AÇÕES
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {usuarios.length === 0 ? (
                    <tr>
                      <td colSpan={4}>
                        Nenhum usuário cadastrado.
                      </td>
                    </tr>
                  ) : (
                    usuarios.map((usuario) => (
                      <tr key={usuario.id}>
                        <td>
                          <div
                            className={styles.categoriaComIcone}
                          >
                            <span className={styles.fotoUsuario}>
                              {usuario.fotoPerfil ? (
                                <img
                                  src={`${api}/fotosPerfil/${encodeURIComponent(
                                    usuario.fotoPerfil,
                                  )}`}
                                  alt={`Foto de ${usuario.nome}`}
                                  loading="lazy"
                                  width={36}
                                  height={36}
                                />
                              ) : (
                                gerarIniciais(usuario.nome)
                              )}
                            </span>

                            <span
                              className={styles.nomeCategoria}
                            >
                              {usuario.nome}
                            </span>
                          </div>
                        </td>

                        <td>{usuario.email}</td>

                        <td>
                          <span
                            className={styles.dataRegistro}
                          >
                            {formatarData(usuario.dataRegistro)}
                          </span>
                        </td>

                        <td>
                          <div className={styles.acoes}>
                            <Link
                              href={`/usuarios/editar/${usuario.id}`}
                              className={`${styles.botaoAcao} ${styles.editar}`}
                              aria-label="Editar usuário"
                            >
                              <Pencil size={14} />
                            </Link>

                            <button
                              type="button"
                              className={`${styles.botaoAcao} ${styles.excluir}`}
                              onClick={() =>
                                excluirUsuario(usuario.id)
                              }
                              disabled={excluindo}
                              aria-label="Excluir usuário"
                            >
                              <Trash2 size={16} />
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
                Total de usuários cadastrados:{" "}
                <strong>{usuarios.length}</strong>
              </div>
            </footer>
          </>
        )}
      </section>
    </Administracao>
  );
}