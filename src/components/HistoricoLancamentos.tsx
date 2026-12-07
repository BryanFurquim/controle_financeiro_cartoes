"use client";

import { useState, useEffect } from "react";
import {
  Filter,
  TextSearch,
  FileText,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Lancamento } from "../types/lancamento";
import styles from "../styles/historicoLancamentos.module.css";
import {
  filtrarLancamentos,
  type FiltrosLancamentos,
} from "../lib/filtrosLancamentos";
import { Cartao } from "../types/cartao";
import { buscarCartoes } from "../lib/buscarCartoes";
import Image from "next/image";
import { type CategoriaMysql } from "../types/categorias";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";
import Link from "next/link";

type HistoricoLancamentosProps = {
  lancamentos: Lancamento[];
  responsavel: string;
  mostrarFiltroCartao?: boolean;
  titulo?: string;
  excluir?: (id: Lancamento["id"]) => void | Promise<void>;
};

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(data: string) {
  const [dataMes, hora] = data.split(" ");
  const [ano, mes, dia] = dataMes.split("-");

  return (
    <>
      {`${dia}/${mes}/${ano}`}
      {hora && (
        <>
          {" - "} <strong>{hora}</strong>
        </>
      )}
    </>
  );
}

export default function HistoricoLancamentos({
  lancamentos,
  responsavel,
  mostrarFiltroCartao = true,
  titulo = "Histórico de Lançamentos do Cartão",
  excluir,
}: HistoricoLancamentosProps) {
  const [filtros, setFiltros] = useState<FiltrosLancamentos>({
    dataInicial: "",
    dataFinal: "",
    categoria: "",
    solicitante: "",
    cartaoId: "",
  });

  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);
  const [cartoes, setCartoes] = useState<Cartao[]>([]);

  useEffect(() => {
  async function carregarCartoes() {
    try {
      const dados = await buscarCartoes();
      setCartoes(dados);
    } catch (erro) {
      console.error("Erro ao buscar cartões:", erro);
    }
  }

  carregarCartoes();
}, []);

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

  const [filtrosAplicados, setFiltrosAplicados] = useState<FiltrosLancamentos>({
    dataInicial: "",
    dataFinal: "",
    categoria: "",
    solicitante: "",
    cartaoId: "",
  });

  const lancamentosFiltrados = filtrarLancamentos(
    lancamentos,
    filtrosAplicados,
  );

  const totalLancamentos = lancamentosFiltrados.reduce(
    (total, lancamento) => total + lancamento.valor,
    0,
  );

  function buscarCategoria(valor: string) {
    return categorias.find((categoria) => categoria.valor === valor);
  }

  return (
    <div className={styles.container}>
      <section className={styles.historicoCartao}>
        <div className={styles.cabecalhoHistorico}>
          <div className={styles.tituloHistorico}>
            <div className={styles.iconeHistorico}>
              <TextSearch size={13} />
            </div>
            <h2>{titulo}</h2>
            <span className={styles.contadorLancamentos}>
              {lancamentosFiltrados.length} lançamentos
            </span>
          </div>

          <div className={styles.statusAuditoria}>
            <span />
            Filtros sincronizados com auditoria
          </div>
        </div>

        <div className={styles.hr} />

        <div
          className={`${styles.filtrosHistorico} ${!mostrarFiltroCartao ? styles.filtrosSemCartao : ""}`}
        >
          <label className={styles.campoFiltro}>
            <span>Data inicial</span>
            <input
              type="date"
              value={filtros.dataInicial}
              onChange={(data) =>
                setFiltros({ ...filtros, dataInicial: data.target.value })
              }
            />
          </label>

          <label className={styles.campoFiltro}>
            <span>Data final</span>
            <input
              type="date"
              value={filtros.dataFinal}
              onChange={(data) =>
                setFiltros({ ...filtros, dataFinal: data.target.value })
              }
            />
          </label>

          <label className={styles.campoFiltro}>
            <span>Categoria</span>
            <select
              value={filtros.categoria}
              onChange={(categoria) =>
                setFiltros({ ...filtros, categoria: categoria.target.value })
              }
            >
              <option value="">Todas as categorias</option>

              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.valor}>
                  {categoria.nome}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.campoFiltro}>
            <span>Responsável / Solicitante</span>
            <select
              value={filtros.solicitante}
              onChange={(solicitante) =>
                setFiltros({
                  ...filtros,
                  solicitante: solicitante.target.value,
                })
              }
            >
              <option value="">Todos os colaboradores</option>
              <option value="Eduardo Amaral">Eduardo Amaral</option>
              <option value="Mariana Costa">Mariana Costa</option>
              <option value="Carlos Henrique">Carlos Henrique</option>
              <option value="Beatriz Mendes">Beatriz Mendes</option>
            </select>
          </label>
          {mostrarFiltroCartao && (
            <label className={styles.campoFiltro}>
              <span>Cartão</span>
              <select
                value={filtros.cartaoId}
                onChange={(cartao) =>
                  setFiltros({
                    ...filtros,
                    cartaoId: cartao.target.value,
                  })
                }
              >
                <option value="">Todos os cartões</option>

                {cartoes.map((cartao) => (
                  <option key={cartao.id} value={cartao.id}>
                    {cartao.bandeira.toUpperCase()} •••• {cartao.final}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className={styles.acoesFiltro}>
            <button
              type="button"
              className={styles.botaoFiltrar}
              onClick={() => setFiltrosAplicados(filtros)}
            >
              <Filter size={11} /> Filtrar
            </button>
            <button
              type="button"
              className={styles.botaoLimpar}
              onClick={() => {
                const filtrosLimpos: FiltrosLancamentos = {
                  dataInicial: "",
                  dataFinal: "",
                  categoria: "",
                  solicitante: "",
                  cartaoId: "",
                };
                setFiltros(filtrosLimpos);
                setFiltrosAplicados(filtrosLimpos);
              }}
            >
              Limpar
            </button>
          </div>
        </div>
      </section>

      <section className={styles.tabelaCartao}>
        <div className={styles.tabelaScroll}>
          <table className={styles.tabelaLancamentos}>
            <thead>
              <tr>
                <th>DATA COMPRA</th>
                <th>DESCRIÇÃO & ESTABELECIMENTO</th>
                <th>CATEGORIA</th>
                <th>VALOR (BRL)</th>
                <th>SOLICITADO POR</th>
                <th>LANÇADO POR / DATA</th>
                <th>CARTÃO UTILIZADO</th>
                <th>COMPROVANTE FISCAL</th>
                <th>AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {lancamentosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={9} className={styles.semResultados}>
                    Nenhum lançamento encontrado.
                  </td>
                </tr>
              ) : (
                lancamentosFiltrados.map((lancamento) => (
                  <tr key={lancamento.id}>
                    <td className={styles.dataCompra}>
                      {formatarData(lancamento.data)}
                    </td>
                    <td>
                      <div className={styles.descricaoLancamento}>
                        <div className={styles.iconeCategoria}>
                          <DynamicIcon
                            name={
                              iconNames.find(
                                (nomeIcone) =>
                                  nomeIcone ===
                                  buscarCategoria(lancamento.categoria)?.icone,
                              ) ?? "tag"
                            }
                            size={12}
                          />
                        </div>
                        <div>
                          <strong>{lancamento.descricao}</strong>
                          <small>{lancamento.estabelecimento}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={styles.categoria}>
                        {" "}
                        <span />{" "}
                        {buscarCategoria(lancamento.categoria)?.nome ??
                          lancamento.categoria}
                      </span>
                    </td>

                    <td className={styles.valorLancamento}>
                      - {formatarMoeda(lancamento.valor)}
                    </td>

                    <td>
                      <div className={styles.solicitante}>
                        <div className={styles.avatarSolicitante}>
                          {lancamento.iniciais}
                        </div>
                        <div>
                          <strong>{lancamento.solicitante}</strong>
                          <small>{lancamento.departamento}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={styles.responsavelLancamento}>
                        <strong>{responsavel}</strong>
                        <small>{formatarData(lancamento.dataLancamento)}</small>
                      </div>
                    </td>
                    <td>
                      <div className={styles.cartaoUtilizado}>
                        {cartoes.some((cartao) => cartao.id === lancamento.cartaoId) ? (
    <>
      <Image
        src={
          cartoes.find(
            (cartao) => cartao.id === lancamento.cartaoId
          )?.bandeira === "visa"
            ? "/bandeiras/visa.png"
            : "/bandeiras/master.png"
        }
        width={35}
        height={26}
        alt="Bandeira"
      />

      <span>
        ••••{" "}
        {cartoes.find(
          (cartao) => cartao.id === lancamento.cartaoId
        )?.final}
      </span>
    </>
  ) : (
    <span>Cartão indisponível</span>
  )}
                      </div>
                    </td>
                    <td>
                      <a
                        href={`http://localhost/controle_financeiro/controle_financeiro_cartoes/php/uploads/${encodeURIComponent(lancamento.comprovante)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.comprovante}
                        >
                        <FileText size={11} />
                        {lancamento.comprovante}
                      </a>
                    </td>
                    <td>
                      <div className={styles.acoesTabela}>
                        <Link
                          href={`/lancamentos/editar/${lancamento.id}`}
                          className={styles.editar}
                          
                        >
                          <Pencil size={12} />
                        </Link>
                        {excluir && (
                          <button
                            type="button"
                            className={styles.excluir}
                            aria-label="Excluir lançamento"
                            onClick={() => excluir(lancamento.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.rodapeTabela}>
          <div className={styles.totalConsolidado}>
            <span>Total consolidado do período:</span>
            <strong>{formatarMoeda(totalLancamentos)}</strong>
            <span>•</span>
            <span>{lancamentosFiltrados.length} despesas auditadas</span>
          </div>

          <div className={styles.paginacao}>
            <button type="button">
              <ChevronLeft size={11} />
              Anterior
            </button>
            <button className={styles.paginaAtual} type="button">
              1
            </button>
            <button type="button">
              Próxima <ChevronRight size={11} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
