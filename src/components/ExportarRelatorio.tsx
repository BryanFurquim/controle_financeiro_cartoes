
"use client";

import { useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Download, X } from "lucide-react";

import SeletorPeriodo from "./SeletorPeriodo";
import RelatorioFinanceiro from "./RelatorioFinanceiro";

import { buscarCartoes } from "../lib/buscarCartoes";
import { buscarLancamentos } from "../lib/buscarLancamentos";
import { buscarCategorias } from "../lib/buscarCategorias";

import {
  obterMesAtual,
  obterPeriodoMensal,
  validarPeriodoExportacao,
} from "../lib/periodosExportacao";

import { calcularRelatorioFinanceiro } from "../lib/calculosRelatorio";

import type {
  PeriodoExportacao,
  TipoDataExportacao,
  RelatorioFinanceiro as DadosRelatorio,
} from "../types/exportacoes";

import styles from "../styles/exportarRelatorio.module.css";

type ExportarRelatorioProps = {
  className?: string;
};

export default function ExportarRelatorio({
  className,
}: ExportarRelatorioProps) {
  const janela = useRef<HTMLDialogElement>(null);

  const [tipoData, setTipoData] =
    useState<TipoDataExportacao>("despesa");

  const [periodo, setPeriodo] =
    useState<PeriodoExportacao>(() =>
      obterPeriodoMensal(obterMesAtual()),
    );

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [relatorio, setRelatorio] =
    useState<DadosRelatorio | null>(null);

  function abrirJanela() {
    setTipoData("despesa");
    setPeriodo(obterPeriodoMensal(obterMesAtual()));
    setErro("");
    setRelatorio(null);

    janela.current?.showModal();
  }

  function fecharJanela() {
    if (carregando) return;

    janela.current?.close();
    setErro("");
  }

  function alterarTipoData(tipo: TipoDataExportacao) {
    setTipoData(tipo);
    setErro("");
  }

  function alterarPeriodo(novoPeriodo: PeriodoExportacao) {
    setPeriodo(novoPeriodo);
    setErro("");
  }

  async function gerarRelatorio() {
    if (carregando) return;

    setErro("");

    const erroPeriodo = validarPeriodoExportacao(periodo);

    if (erroPeriodo) {
      setErro(erroPeriodo);
      return;
    }

    setCarregando(true);

    try {
      const [cartoes, lancamentos, categorias] =
        await Promise.all([
          buscarCartoes(),
          buscarLancamentos(),
          buscarCategorias(),
        ]);

      const dadosRelatorio = calcularRelatorioFinanceiro(
        cartoes,
        lancamentos,
        categorias,
        periodo,
        tipoData,
      );

      if (dadosRelatorio.quantidadeLancamentos === 0) {
        setErro("Não existem lançamentos para exportação.");
        return;
      }

      flushSync(() => {
        setRelatorio(dadosRelatorio);
      });

      janela.current?.close();

      try {
        window.print();
      } finally {
        setRelatorio(null);
      }
    } catch (erro) {
      console.error("Erro ao gerar relatório:", erro);

      setErro(
        "Não foi possível gerar o relatório. Tente novamente.",
      );

      if (janela.current && !janela.current.open) {
        janela.current.showModal();
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={abrirJanela}
        disabled={carregando}
      >
        <Download size={14} />
        Exportar relatório
      </button>

      <dialog
        ref={janela}
        className={styles.janela}
        aria-labelledby="tituloExportarRelatorio"
        onCancel={(evento) => {
          evento.preventDefault();
          fecharJanela();
        }}
      >
        <header className={styles.cabecalho}>
          <div>
            <h2 id="tituloExportarRelatorio">
              Exportar relatório
            </h2>

            <p>
              Selecione o tipo de data e o período
              desejado para exportação.
            </p>
          </div>

          <button
            type="button"
            className={styles.fechar}
            onClick={fecharJanela}
            disabled={carregando}
            aria-label="Fechar janela"
          >
            <X size={20} />
          </button>
        </header>

        <form
          className={styles.formulario}
          onSubmit={(evento) => {
            evento.preventDefault();
            void gerarRelatorio();
          }}
        >
          <fieldset
            className={styles.filtros}
            disabled={carregando}
          >
            <legend>Filtrar por</legend>

            <label className={styles.opcao}>
              <input
                type="radio"
                name="tipoDataRelatorio"
                value="despesa"
                checked={tipoData === "despesa"}
                onChange={() => alterarTipoData("despesa")}
              />

              Data da despesa
            </label>

            <label className={styles.opcao}>
              <input
                type="radio"
                name="tipoDataRelatorio"
                value="cadastro"
                checked={tipoData === "cadastro"}
                onChange={() => alterarTipoData("cadastro")}
              />

              Data de cadastro do lançamento
            </label>

            <p className={styles.descricaoFiltro}>
              {tipoData === "despesa"
                ? "Considera a data em que a compra foi realizada."
                : "Considera a data em que a despesa foi registrada no sistema."}
            </p>
          </fieldset>

          <SeletorPeriodo
            periodo={periodo}
            aoAlterar={alterarPeriodo}
            desabilitado={carregando}
          />

          {erro && (
            <p className={styles.erro} role="alert">
              {erro}
            </p>
          )}

          <div className={styles.acoes}>
            <button
              type="button"
              className={styles.cancelar}
              onClick={fecharJanela}
              disabled={carregando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={styles.gerar}
              disabled={
                carregando ||
                !periodo.dataInicial ||
                !periodo.dataFinal
              }
            >
              <Download size={14} />

              {carregando
                ? "Gerando relatório..."
                : "Exportar relatório"}
            </button>
          </div>
        </form>
      </dialog>

      {relatorio &&
        createPortal(
          <div className={styles.impressao}>
            <RelatorioFinanceiro relatorio={relatorio} />
          </div>,
          document.body,
        )}
    </>
  );
}
