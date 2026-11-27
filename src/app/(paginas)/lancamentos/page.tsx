"use client";

import { useEffect, useState } from "react";
import HistoricoLancamentos from "../../../components/HistoricoLancamentos";
import styles from "../../../styles/lancamentosGerais.module.css";
import { type Lancamento, type LancamentoMysql, converterLancamento,
} from "../../../types/lancamento";
import Link from "next/link"


export default function LancamentosPage() {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  useEffect(() => {
    async function buscarLancamentos() {
      try {
        const resposta = await fetch(
          "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarLancamentos.php",
        );

        const dados: LancamentoMysql[] = await resposta.json();
        console.log("Dados recebidos do banco de dados : ", dados);

        const dadosConvertidos = dados.map(converterLancamento);
        console.log("dados convertidos : ", dadosConvertidos);

        setLancamentos(dadosConvertidos);
      } catch (erro) {
        console.error("Erro ao buscar lançamentos : ", erro);
      }
    }
    buscarLancamentos();
  }, []);

  async function excluirLancamento(id: Lancamento["id"]) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este lançamento?",
    );

    if (!confirmar) {
      return;
    }

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/excluirLancamento.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.erro || "Erro ao excluir lançamento.");
      }

      setLancamentos((anteriores) =>
        anteriores.filter((lancamento) => lancamento.id !== id),
      );

      alert("Lançamento excluído com sucesso!");
    } catch (erro) {
      console.error("Erro ao excluir lançamento:", erro);
      alert("Não foi possível excluir o lançamento.");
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

      <HistoricoLancamentos
        lancamentos={lancamentos}
        responsavel="Administrador"
        mostrarFiltroCartao={true}
        titulo="Historico geral de lancamentos"
        excluir={excluirLancamento}
      />
    </>
  );
}
