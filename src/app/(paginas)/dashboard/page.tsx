"use client";

import styles from "../../../styles/dashboard.module.css";

import {
  FileText,
  ImageIcon,
  ArrowRight,
  ArrowUp,
  CircleCheck,
  CreditCard,
  Download,
  PiggyBank,
  Plus,
  TrendingUp,
  Wallet,
  Receipt,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";

import CartaoFinanceiro from "../../../components/CartaoFinanceiro";
import EstadoCarregamento from "../../../components/EstadoCarregamento";
import EstadoErro from "../../../components/EstadoErro";
import Link from "next/link";
import { useState, useEffect } from "react";

import type { Cartao } from "../../../types/cartao";
import type { Lancamento } from "../../../types/lancamento";
import type { CategoriaMysql } from "../../../types/categorias";

import { buscarCartoes } from "../../../lib/buscarCartoes";
import { buscarLancamentos } from "../../../lib/buscarLancamentos";
import { buscarCategorias } from "../../../lib/buscarCategorias";

type TipoIndicador = "limite" | "gasto" | "saldo" | "cartoes";

type IndicadorFinanceiro = {
  titulo: string;
  valor: string;
  totalCartoes?: string;
  icone: LucideIcon;
  tipo: TipoIndicador;
  etiquetas?: string;
  etiquetaIcon?: LucideIcon;
  infoDireita?: string;
  infoEsquerda?: string;
  percentual: number;
};

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(data: string): string {
  const partes = data.split(" ")[0].split("-");

  if (partes.length !== 3) {
    return data;
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export default function Dashboard() {
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const [ultimaSincronizacao, setUltimaSincronizacao] = useState<Date | null>(
    null,
  );

  useEffect(() => {
    let ativo = true;

    Promise.all([buscarCartoes(), buscarLancamentos(), buscarCategorias()])
      .then(([dadosCartoes, dadosLancamentos, dadosCategorias]) => {
        if (!ativo) return;

        setCartoes(dadosCartoes);
        setLancamentos(dadosLancamentos);
        setCategorias(dadosCategorias);
        setUltimaSincronizacao(new Date());
        setErro("");
      })
      .catch((erro) => {
        if (!ativo) return;

        console.error("Erro ao carregar Dashboard:", erro);
        setErro("Não foi possível carregar os dados do Dashboard.");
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

  const cicloVigente = new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  const lancamentosRecentes = lancamentos.slice(0, 4);

  const limiteTotal = cartoes.reduce(
    (total, cartao) => total + cartao.limite,
    0,
  );

  const totalGasto = cartoes.reduce((total, cartao) => total + cartao.gasto, 0);

  const saldoDisponivel = limiteTotal - totalGasto;

  const cartoesEmUso = cartoes.filter((cartao) => cartao.emUso).length;

  const cartoesDisponiveis = cartoes.length - cartoesEmUso;

  const percentualGasto =
    limiteTotal > 0 ? Math.round((totalGasto / limiteTotal) * 100) : 0;

  const percentualSaldo =
    limiteTotal > 0 ? Math.round((saldoDisponivel / limiteTotal) * 100) : 0;

  const percentualCartoes =
    cartoes.length > 0 ? Math.round((cartoesEmUso / cartoes.length) * 100) : 0;

  const indicadores: IndicadorFinanceiro[] = [
    {
      titulo: "LIMITE TOTAL",
      valor: formatarMoeda(limiteTotal),
      icone: Wallet,
      tipo: "limite",
      infoDireita: limiteTotal > 0 ? "100%" : "0%",
      infoEsquerda: "Limite global cadastrado",
      percentual: limiteTotal > 0 ? 100 : 0,
    },
    {
      titulo: "TOTAL GASTO",
      valor: formatarMoeda(totalGasto),
      icone: TrendingUp,
      tipo: "gasto",
      etiquetas: `${percentualGasto}% utilizado`,
      etiquetaIcon: ArrowUp,
      infoDireita: "Ciclo vigente",
      percentual: percentualGasto,
    },
    {
      titulo: "SALDO DISPONÍVEL",
      valor: formatarMoeda(saldoDisponivel),
      icone: PiggyBank,
      tipo: "saldo",
      etiquetas: `${percentualSaldo}% livre`,
      etiquetaIcon: CircleCheck,
      infoDireita: "Saldo restante",
      percentual: percentualSaldo,
    },
    {
      titulo: "CARTÕES EM USO",
      valor: String(cartoesEmUso),
      totalCartoes: `/ ${cartoes.length} cadastrados`,
      icone: CreditCard,
      tipo: "cartoes",
      etiquetas: `• ${cartoesEmUso} retirados`,
      infoDireita: `${percentualCartoes}% dos cartões`,
      percentual: percentualCartoes,
    },
  ];

  return (
    <div className={styles.dashboard}>
      <section className={styles.cabecalho}>
        <div>
          <p className={styles.info}>
            <span className={styles.consolidado}>CONSOLIDADO FINANCEIRO</span>

            <span className={styles.dot}>•</span>

            <span>Ciclo vigente: {cicloVigente}</span>
          </p>

          <h1 className={styles.titulo}>Visão Geral dos Gastos</h1>

          <p className={styles.subtitulo}>
            Acompanhamento dos cartões corporativos e despesas registradas
          </p>
        </div>

        <div className={styles.acoes}>
          <button type="button" className={styles.exportar}>
            <Download size={14} />
            Exportar relatório
          </button>

          <Link href="/lancamentos/novo" className={styles.lancamento}>
            <Plus size={14} />
            Novo lançamento
          </Link>
        </div>
      </section>

      {carregando ? (
        <EstadoCarregamento
          titulo="Carregando Dashboard..."
          descricao="Aguarde enquanto buscamos os dados financeiros."
        />
      ) : erro ? (
        <EstadoErro
          titulo={erro}
          descricao="Verifique a conexão com o servidor e tente novamente."
          mostrarBotaoVoltar={false}
          onTentarNovamente={tentarNovamente}
        />
      ) : (
        <>
          <section className={styles.indicadores}>
            {indicadores.map((indicador) => {
              const Icone = indicador.icone;
              const IconeEtiqueta = indicador.etiquetaIcon;

              const classesIndicadores = {
                limite: styles.indicadorLimite,
                gasto: styles.indicadorGasto,
                saldo: styles.indicadorSaldo,
                cartoes: styles.indicadorCartoes,
              }[indicador.tipo];

              return (
                <article
                  key={indicador.titulo}
                  className={`${styles.indicador} ${classesIndicadores}`}
                >
                  <header className={styles.cabecalhoIndicador}>
                    <span>{indicador.titulo}</span>

                    <span className={styles.iconeIndicador}>
                      <Icone size={15} />
                    </span>
                  </header>

                  <p className={styles.valorIndicador}>
                    {indicador.valor}
                    <small>{indicador.totalCartoes}</small>
                  </p>

                  <div className={styles.rodapeIndicador}>
                    {indicador.etiquetas ? (
                      <span className={styles.etiquetaIndicador}>
                        {IconeEtiqueta && <IconeEtiqueta size={10} />}

                        {indicador.etiquetas}
                      </span>
                    ) : (
                      <span>{indicador.infoEsquerda}</span>
                    )}

                    <span>{indicador.infoDireita}</span>
                  </div>

                  <div className={styles.barraProgresso}>
                    <span
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, indicador.percentual),
                        )}%`,
                      }}
                    />
                  </div>
                </article>
              );
            })}
          </section>

          <section className={styles.cartoes}>
            <div className={styles.cabecalhoCartoes}>
              <h2>
                Cartões corporativos
                <span className={styles.quantidadeCartoes}>
                  {cartoes.length} cadastrados
                </span>
              </h2>

              <p className={styles.uso}>
                <span className={styles.legendaDisponiveis}>
                  {cartoesDisponiveis} Disponíveis
                </span>

                <span className={styles.legendaEmUso}>
                  {cartoesEmUso} Em uso
                </span>
              </p>
            </div>

            {cartoes.length === 0 ? (
              <p>Nenhum cartão cadastrado.</p>
            ) : (
              <div className={styles.listaCartoes}>
                {cartoes.map((cartao) => (
                  <CartaoFinanceiro key={cartao.id} cartao={cartao} />
                ))}
              </div>
            )}
          </section>

          <section className={styles.tabelaLançamentos}>
            <header className={styles.cabecalhoTabela}>
              <span className={styles.iconeLancamentos}>
                <CircleCheck size={16} />
              </span>

              <div className={styles.informacoesTabela}>
                <h2>Últimos lançamentos</h2>

                <p>Despesas recentemente cadastradas na aplicação</p>
              </div>

              <Link href="/lancamentos" className={styles.linkTodosLancamentos}>
                Acessar todos os lançamentos
                <ArrowRight size={13} />
              </Link>
            </header>

            <div className={styles.areaRolagemTabela}>
              <div className={styles.conteudoTabela}>
                <div
                  className={`${styles.linhaTabela} ${styles.cabecalhoColunas}`}
                >
                  <span>Data / ID</span>
                  <span>Estabelecimento & descrição</span>
                  <span>Cartão utilizado</span>
                  <span>Solicitante / departamento</span>
                  <span>Comprovante fiscal</span>

                  <span className={styles.alinhamentoDireita}>Valor total</span>
                </div>

                {lancamentosRecentes.length === 0 ? (
                  <p
                    style={{
                      padding: "24px",
                      textAlign: "center",
                    }}
                  >
                    Nenhum lançamento encontrado.
                  </p>
                ) : (
                  lancamentosRecentes.map((lancamento) => {
                    const cartao = cartoes.find(
                      (cartao) => cartao.id === lancamento.cartaoId,
                    );

                    const categoria = categorias.find(
                      (categoria) => categoria.valor === lancamento.categoria,
                    );

                    const iconeCategoria = iconNames.find(
                      (icone) => icone === categoria?.icone,
                    );

                    const IconeComprovante = lancamento.comprovante
                      ?.toLowerCase()
                      .endsWith(".pdf")
                      ? FileText
                      : ImageIcon;

                    return (
                      <div key={lancamento.id} className={styles.linhaTabela}>
                        <span>
                          <strong>{formatarData(lancamento.data)}</strong>

                          <small>#{lancamento.id}</small>
                        </span>

                        <span className={styles.estabelecimentoLancamento}>
                          <span className={styles.iconeEstabelecimento}>
                            {iconeCategoria ? (
                              <DynamicIcon name={iconeCategoria} size={14} />
                            ) : (
                              <Receipt size={14} />
                            )}
                          </span>

                          <span>
                            <strong>{lancamento.estabelecimento}</strong>

                            <small>{lancamento.descricao}</small>
                          </span>
                        </span>

                        <span className={styles.cartaoLancamento}>
                          {cartao ? (
                            <>
                              <img
                                src={
                                  cartao.bandeira === "visa"
                                    ? "/bandeiras/visa.png"
                                    : "/bandeiras/master.png"
                                }
                                alt={cartao.bandeira}
                                className={styles.bandeiraLancamento}
                              />

                              <span>•••• •••• {cartao.final}</span>
                            </>
                          ) : (
                            "Cartão não encontrado"
                          )}
                        </span>
                        <span>
                          <strong>{lancamento.solicitante}</strong>

                          <small>
                            {lancamento.departamento || "Não informado"}
                          </small>
                        </span>

                        <span>
                          {lancamento.comprovante ? (
                            <a
                              href={`${api}/comprovantes/${encodeURIComponent(
                                lancamento.comprovante,
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.linkComprovante}
                            >
                              <IconeComprovante size={11} />

                              {lancamento.comprovante}
                            </a>
                          ) : (
                            "Sem comprovante"
                          )}
                        </span>

                        <span
                          className={`${styles.alinhamentoDireita} ${styles.valorLancamento}`}
                        >
                          {formatarMoeda(lancamento.valor)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <footer className={styles.rodapeTabela}>
              <span>
                Exibindo {lancamentosRecentes.length} de {lancamentos.length}{" "}
                lançamentos cadastrados.
              </span>

              <span>
                Última sincronização:{" "}
                {ultimaSincronizacao
                  ? ultimaSincronizacao.toLocaleString("pt-BR")
                  : "Não realizada"}
              </span>
            </footer>
          </section>
        </>
      )}
    </div>
  );
}
