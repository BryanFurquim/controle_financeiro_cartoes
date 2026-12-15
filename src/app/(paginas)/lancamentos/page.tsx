"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import HistoricoLancamentos from "../../../components/HistoricoLancamentos";
import EstadoCarregamento from "../../../components/EstadoCarregamento";
import EstadoErro from "../../../components/EstadoErro";

import styles from "../../../styles/lancamentosGerais.module.css";

import type { Lancamento } from "../../../types/lancamento";
import { buscarLancamentos } from "../../../lib/buscarLancamentos";

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

export default function LancamentosPage() {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    buscarLancamentos()
      .then((dados) => {
        if (ativo) {
          setLancamentos(dados);
          setErro("");
        }
      })
      .catch((erro) => {
        if (ativo) {
          console.error("Erro ao buscar lançamentos:", erro);

          setErro("Não foi possível carregar os lançamentos.");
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

  async function excluirLancamento(id: Lancamento["id"]) {
    if (excluindo) {
      return;
    }

    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este lançamento?",
    );

    if (!confirmar) {
      return;
    }

    setExcluindo(true);

    try {
      const resposta = await fetch(
        `${api}/excluirLancamento.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          resultado.erro || "Erro ao excluir lançamento.",
        );
      }

      setLancamentos((anteriores) =>
        anteriores.filter(
          (lancamento) => lancamento.id !== id,
        ),
      );

      alert("Lançamento excluído com sucesso!");
    } catch (erro) {
      console.error("Erro ao excluir lançamento:", erro);

      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível excluir o lançamento.",
      );
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <>
      <div className={styles.cabecalho}>
        <div>
          <h1>Lançamentos</h1>

          <p className={styles.subtitulo}>
            Lançamentos gerais de todos os cartões cadastrados
          </p>
        </div>

        <Link
          href="/lancamentos/novo"
          className={styles.botaoNovo}
        >
          + Novo lançamento
        </Link>
      </div>

      {carregando ? (
        <EstadoCarregamento
          titulo="Carregando lançamentos..."
          descricao="Aguarde enquanto buscamos os lançamentos cadastrados."
        />
      ) : erro ? (
        <EstadoErro
          titulo={erro}
          voltarHref="/dashboard"
          voltarTexto="Voltar ao Dashboard"
          onTentarNovamente={tentarNovamente}
        />
      ) : (
        <HistoricoLancamentos
          lancamentos={lancamentos}
          responsavel="Administrador"
          mostrarFiltroCartao={true}
          titulo="Histórico geral de lançamentos"
          excluir={excluirLancamento}
        />
      )}
    </>
  );
}