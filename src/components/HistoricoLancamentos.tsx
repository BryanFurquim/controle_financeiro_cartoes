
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

import type { Lancamento } from "../types/lancamento";
import type { Cartao } from "../types/cartao";
import type { CategoriaMysql } from "../types/categorias";
import type { Usuario } from "../types/usuario";

import styles from "../styles/historicoLancamentos.module.css";

import {
  filtrarLancamentos,
  type FiltrosLancamentos,
} from "../lib/filtrosLancamentos";

import { buscarCartoes } from "../lib/buscarCartoes";
import { buscarCategorias } from "../lib/buscarCategorias";
import { buscarUsuarios } from "../lib/buscarUsuarios";

import EstadoCarregamento from "./EstadoCarregamento";
import EstadoErro from "./EstadoErro";

import Image from "next/image";
import Link from "next/link";

import { DynamicIcon, iconNames } from "lucide-react/dynamic";

type HistoricoLancamentosProps = {
  lancamentos: Lancamento[];
  responsavel: string;
  mostrarFiltroCartao?: boolean;
  titulo?: string;
  excluir?: (id: Lancamento["id"]) => void | Promise<void>;
};

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

const itensPorPagina = 10;

const filtrosIniciais: FiltrosLancamentos = {
  dataInicial: "",
  dataFinal: "",
  categoria: "",
  solicitante: "",
  cartaoId: "",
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
  const [filtros, setFiltros] =
    useState<FiltrosLancamentos>(filtrosIniciais);

  const [filtrosAplicados, setFiltrosAplicados] =
    useState<FiltrosLancamentos>(filtrosIniciais);

  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);

  const [paginaAtual, setPaginaAtual] = useState(1);

  useEffect(() => {
    let ativo = true;

    Promise.all([
      buscarCartoes(),
      buscarCategorias(),
      buscarUsuarios(),
    ])
      .then(([dadosCartoes, dadosCategorias, dadosUsuarios]) => {
        if (ativo) {
          setCartoes(dadosCartoes);
          setCategorias(dadosCategorias);
          setUsuarios(dadosUsuarios);
          setErro("");
        }
      })
      .catch((erro) => {
        if (ativo) {
          console.error("Erro ao carregar histórico:", erro);

          setErro(
            "Não foi possível carregar os dados do histórico.",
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
    setErro("");
    setTentativa((anterior) => anterior + 1);
  }

  const solicitantes = Array.from(
    new Set(usuarios.map((usuario) => usuario.nome)),
  ).sort((a, b) => a.localeCompare(b, "pt-BR"));

  const lancamentosFiltrados = filtrarLancamentos(
    lancamentos,
    filtrosAplicados,
  );

  const totalLancamentos = lancamentosFiltrados.reduce(
    (total, lancamento) => total + lancamento.valor,
    0,
  );

  const totalPaginas = Math.max(
    1,
    Math.ceil(lancamentosFiltrados.length / itensPorPagina),
  );

  const paginaValida = Math.min(paginaAtual, totalPaginas);

  const indiceInicial = (paginaValida - 1) * itensPorPagina;
  const indiceFinal = indiceInicial + itensPorPagina;

  const lancamentosPaginados = lancamentosFiltrados.slice(
    indiceInicial,
    indiceFinal,
  );

  function buscarCategoria(valor: string) {
    return categorias.find(
      (categoria) => categoria.valor === valor,
    );
  }

  function aplicarFiltros() {
    if (
      filtros.dataInicial &&
      filtros.dataFinal &&
      filtros.dataInicial > filtros.dataFinal
    ) {
      alert("A data inicial não pode ser maior que a data final.");
      return;
    }

    setFiltrosAplicados({ ...filtros });
    setPaginaAtual(1);
  }

  function limparFiltros() {
    setFiltros({ ...filtrosIniciais });
    setFiltrosAplicados({ ...filtrosIniciais });
    setPaginaAtual(1);
  }

  if (carregando) {
    return (
      <EstadoCarregamento
        titulo="Carregando histórico..."
        descricao="Aguarde enquanto buscamos os cartões, categorias e usuários."
      />
    );
  }

  if (erro) {
    return (
      <EstadoErro
        titulo={erro}
        onTentarNovamente={tentarNovamente}
      />
    );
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
          className={`${styles.filtrosHistorico} ${
            !mostrarFiltroCartao ? styles.filtrosSemCartao : ""
          }`}
        >
          <label className={styles.campoFiltro}>
            <span>Data inicial</span>

            <input
              type="date"
              value={filtros.dataInicial}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  dataInicial: evento.target.value,
                })
              }
            />
          </label>

          <label className={styles.campoFiltro}>
            <span>Data final</span>

            <input
              type="date"
              value={filtros.dataFinal}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  dataFinal: evento.target.value,
                })
              }
            />
          </label>

          <label className={styles.campoFiltro}>
            <span>Categoria</span>

            <select
              value={filtros.categoria}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  categoria: evento.target.value,
                })
              }
            >
              <option value="">Todas as categorias</option>

              {categorias.map((categoria) => (
                <option
                  key={categoria.id}
                  value={categoria.valor}
                >
                  {categoria.nome}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.campoFiltro}>
            <span>Responsável / Solicitante</span>

            <select
              value={filtros.solicitante}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  solicitante: evento.target.value,
                })
              }
            >
              <option value="">Todos os colaboradores</option>

              {solicitantes.map((solicitante) => (
                <option
                  key={solicitante}
                  value={solicitante}
                >
                  {solicitante}
                </option>
              ))}
            </select>
          </label>

          {mostrarFiltroCartao && (
            <label className={styles.campoFiltro}>
              <span>Cartão</span>

              <select
                value={filtros.cartaoId}
                onChange={(evento) =>
                  setFiltros({
                    ...filtros,
                    cartaoId: evento.target.value,
                  })
                }
              >
                <option value="">Todos os cartões</option>

                {cartoes.map((cartao) => (
                  <option key={cartao.id} value={cartao.id}>
                    {cartao.bandeira.toUpperCase()} ••••{" "}
                    {cartao.final}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className={styles.acoesFiltro}>
            <button
              type="button"
              className={styles.botaoFiltrar}
              onClick={aplicarFiltros}
            >
              <Filter size={11} /> Filtrar
            </button>

            <button
              type="button"
              className={styles.botaoLimpar}
              onClick={limparFiltros}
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
                  <td
                    colSpan={9}
                    className={styles.semResultados}
                  >
                    {lancamentos.length === 0
                      ? "Nenhum lançamento cadastrado."
                      : "Nenhum lançamento corresponde aos filtros selecionados."}
                  </td>
                </tr>
              ) : (
                lancamentosPaginados.map((lancamento) => {
                  const cartao = cartoes.find(
                    (cartao) => cartao.id === lancamento.cartaoId,
                  );

                  const categoria = buscarCategoria(
                    lancamento.categoria,
                  );

                  return (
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
                                    nomeIcone === categoria?.icone,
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
                          <span />
                          {categoria?.nome ?? lancamento.categoria}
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

                          <small>
                            {formatarData(lancamento.dataLancamento)}
                          </small>
                        </div>
                      </td>

                      <td>
                        <div className={styles.cartaoUtilizado}>
                          {cartao ? (
                            <>
                              <Image
                                src={
                                  cartao.bandeira === "visa"
                                    ? "/bandeiras/visa.png"
                                    : "/bandeiras/master.png"
                                }
                                width={35}
                                height={26}
                                alt={cartao.bandeira}
                              />

                              <span>•••• {cartao.final}</span>
                            </>
                          ) : (
                            <span>Cartão indisponível</span>
                          )}
                        </div>
                      </td>

                      <td>
                        {lancamento.comprovante ? (
                          <a
                            href={`${api}/comprovantes/${encodeURIComponent(
                              lancamento.comprovante,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.comprovante}
                          >
                            <FileText size={11} />
                            {lancamento.comprovante}
                          </a>
                        ) : (
                          <span>Sem comprovante</span>
                        )}
                      </td>

                      <td>
                        <div className={styles.acoesTabela}>
                          <Link
                            href={`/lancamentos/editar/${lancamento.id}`}
                            className={styles.editar}
                            aria-label="Editar lançamento"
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.rodapeTabela}>
          <div className={styles.totalConsolidado}>
            <span>Total consolidado do período:</span>

            <strong>{formatarMoeda(totalLancamentos)}</strong>

            <span>•</span>

            <span>
              {lancamentosFiltrados.length} despesas auditadas
            </span>
          </div>

          <div className={styles.paginacao}>
            <button
              type="button"
              disabled={paginaValida === 1}
              onClick={() => setPaginaAtual(paginaValida - 1)}
            >
              <ChevronLeft size={11} />
              Anterior
            </button>

            <button
              className={styles.paginaAtual}
              type="button"
              aria-current="page"
            >
              {paginaValida}
            </button>

            <button
              type="button"
              disabled={paginaValida === totalPaginas}
              onClick={() => setPaginaAtual(paginaValida + 1)}
            >
              Próxima <ChevronRight size={11} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
