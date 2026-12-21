"use client";

import { useRef, useState } from "react";
import { Download, X } from "lucide-react";

import SeletorPeriodo from "./SeletorPeriodo";

import { buscarCartoes } from "../lib/buscarCartoes";
import { buscarLancamentos } from "../lib/buscarLancamentos";
import { buscarCategorias } from "../lib/buscarCategorias";

import {
  obterMesAtual,
  obterPeriodoMensal,
  validarPeriodoExportacao,
} from "../lib/periodosExportacao";

import {
  filtrarLancamentos,
  type FiltrosLancamentos,
} from "../lib/filtrosLancamentos";

import { gerarExtratoCsv, baixarExtratoCsv } from "../lib/exportarCsv";

import type {
  PeriodoExportacao,
  TipoDataExportacao,
} from "../types/exportacoes";

import styles from "../styles/exportarRelatorio.module.css";
import { useFiltrosExtrato } from "../contexts/FiltrosExtratoContext";
type ExportarExtratoProps = {
  cartaoId: string;
  className?: string;
};

export default function ExportarExtrato({
  cartaoId,
  className,
}: ExportarExtratoProps) {
  const contextoExtrato = useFiltrosExtrato();

  const filtrosAplicados: FiltrosLancamentos =
    contextoExtrato?.filtrosAplicados ?? {
      dataInicial: "",
      dataFinal: "",
      categoria: "",
      solicitante: "",
      cartaoId: "",
    };
  const janela = useRef<HTMLDialogElement>(null);

  const [tipoData, setTipoData] = useState<TipoDataExportacao>("despesa");

  const [periodo, setPeriodo] = useState<PeriodoExportacao>(() =>
    obterPeriodoMensal(obterMesAtual()),
  );

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  function abrirJanela() {
    const periodoAtual = obterPeriodoMensal(obterMesAtual());

    const possuiPeriodo =
      filtrosAplicados.dataInicial || filtrosAplicados.dataFinal;

    setTipoData("despesa");

    setPeriodo(
      possuiPeriodo
        ? {
            dataInicial: filtrosAplicados.dataInicial,
            dataFinal: filtrosAplicados.dataFinal,
          }
        : periodoAtual,
    );

    setErro("");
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

  async function gerarExtrato() {
    if (carregando) return;

    setErro("");

    const erroPeriodo = validarPeriodoExportacao(periodo);

    if (erroPeriodo) {
      setErro(erroPeriodo);
      return;
    }

    setCarregando(true);

    try {
      const [cartoes, lancamentos, categorias] = await Promise.all([
        buscarCartoes(),
        buscarLancamentos(),
        buscarCategorias(),
      ]);

      const cartao = cartoes.find((item) => item.id === cartaoId);

      if (!cartao) {
        setErro("Cartão não encontrado.");
        return;
      }

      const lancamentosFiltrados = filtrarLancamentos(lancamentos, {
        ...filtrosAplicados,
        cartaoId,
        dataInicial: periodo.dataInicial,
        dataFinal: periodo.dataFinal,
        tipoData,
      });

      if (lancamentosFiltrados.length === 0) {
        setErro("Não existem lançamentos para exportação.");
        return;
      }

      const conteudo = gerarExtratoCsv(
        cartao,
        lancamentosFiltrados,
        categorias,
      );

      const mesInicial = periodo.dataInicial.slice(0, 7);
      const mesFinal = periodo.dataFinal.slice(0, 7);

      const referencia =
        mesInicial === mesFinal
          ? mesInicial
          : `${periodo.dataInicial}_${periodo.dataFinal}`;

      const nomeArquivo = `extrato-cartao-corporativo-${referencia}.csv`;

      baixarExtratoCsv(conteudo, nomeArquivo);

      janela.current?.close();
    } catch (erro) {
      console.error("Erro ao gerar extrato:", erro);

      setErro("Não foi possível gerar o extrato. Tente novamente.");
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
        Exportar extrato
      </button>

      <dialog
        ref={janela}
        className={styles.janela}
        aria-labelledby="tituloExportarExtrato"
        onCancel={(evento) => {
          evento.preventDefault();
          fecharJanela();
        }}
      >
        <header className={styles.cabecalho}>
          <div>
            <h2 id="tituloExportarExtrato">Exportar extrato</h2>

            <p>
              Selecione o tipo de data e o período desejado para exportação.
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
            void gerarExtrato();
          }}
        >
          <fieldset className={styles.filtros} disabled={carregando}>
            <legend>Filtrar por</legend>

            <label className={styles.opcao}>
              <input
                type="radio"
                name="tipoDataExtrato"
                value="despesa"
                checked={tipoData === "despesa"}
                onChange={() => alterarTipoData("despesa")}
              />
              Data da despesa
            </label>

            <label className={styles.opcao}>
              <input
                type="radio"
                name="tipoDataExtrato"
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
                carregando || !periodo.dataInicial || !periodo.dataFinal
              }
            >
              <Download size={14} />

              {carregando ? "Gerando extrato..." : "Exportar extrato"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
