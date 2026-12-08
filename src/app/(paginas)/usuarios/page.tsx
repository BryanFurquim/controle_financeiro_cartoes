"use client";

import Administracao from "@/src/components/Administracao";
import { Users, Pencil, Trash2, Plus } from "lucide-react";
import styles from "../../../styles/categorias.module.css";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  type Usuario,
  type UsuarioMysql,
  converterUsuario,
} from "@/src/types/usuario";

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

  useEffect(() => {
    async function buscarUsuarios() {
      try {
        const resposta = await fetch(
          "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarUsuarios.php"
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar usuários");
        }

        const dados: UsuarioMysql[] = await resposta.json();

        const dadosConvertidos = dados.map(converterUsuario);

        setUsuarios(dadosConvertidos);

      } catch (erro) {
        console.error("Erro ao buscar usuários", erro);

        setErroBusca("Não foi possível carregar os usuários.");

      } finally {
        setCarregando(false);
      }
    }

    buscarUsuarios();
  }, []);

  async function excluirUsuario(id: number) {
    const confirmar = window.confirm(
      "Deseja realmente excluir este usuário?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const dados = new FormData();

      dados.append("id", String(id));

      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/excluirUsuario.php",
        {
          method: "POST",
          body: dados,
        }
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.erro);
        return;
      }

      setUsuarios((usuariosAtuais) =>
        usuariosAtuais.filter((usuario) => usuario.id !== id)
      );

      window.dispatchEvent(new Event("atualizarAdministracao"));

      alert("Usuário excluído com sucesso!");

      alert("Usuário excluído com sucesso!");

    } catch (erro) {
      console.error("Erro ao excluir usuário:", erro);
      alert("Não foi possível excluir o usuário.");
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
                Gerenciamento dos usuários cadastrados no sistema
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
              {carregando ? (
                <tr>
                  <td colSpan={4}>
                    Carregando usuários...
                  </td>
                </tr>
              ) : erroBusca ? (
                <tr>
                  <td colSpan={4}>
                    {erroBusca}
                  </td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    Nenhum usuário cadastrado.
                  </td>
                </tr>
              ) : (
                usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>
                      <div className={styles.categoriaComIcone}>
                        <span className={styles.fotoUsuario}>
                          {usuario.fotoPerfil ? (
                            <img
                              src={`http://localhost/controle_financeiro/controle_financeiro_cartoes/php/fotosPerfil/${usuario.fotoPerfil}`}
                              alt={`Foto de ${usuario.nome}`}
                            />
                          ) : (
                            gerarIniciais(usuario.nome)
                          )}
                        </span>

                        <span className={styles.nomeCategoria}>
                          {usuario.nome}
                        </span>
                      </div>
                    </td>

                    <td>{usuario.email}</td>

                    <td>
                      <span className={styles.dataRegistro}>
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
                          onClick={() => excluirUsuario(usuario.id)}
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
            <strong>
              {carregando || erroBusca ? "—" : usuarios.length}
            </strong>
          </div>
        </footer>
      </section>
    </Administracao>
  );
}