import { notFound } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ChevronRight,
  ShieldCheck,
  CalendarDays,
  CreditCard,
  Wallet,
  Download,
  ArrowRightLeft,
  CirclePlus,
  CircleCheck,
  CalendarSync,
  User,
} from "lucide-react";

import Card from "../../../../components/card";
import styles from "../../../../styles/detalhesCartao.module.css";
import HistoricoLancamentos from "../../../../components/HistoricoLancamentos";
import { buscarCartoes } from "../../../../lib/buscarCartoes";
import { buscarLancamentos } from "../../../../lib/buscarLancamentos";

type PageProps = {
  params: Promise<{ id: string }>;
};

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default async function DetalhesCartao({ params }: PageProps) {
  const { id } = await params;

  const cartoes = await buscarCartoes();

  const cartao = cartoes.find((item) => item.id === id);

  if (!cartao) {
    notFound();
  }

  const todosLancamentos = await buscarLancamentos();

  const lancamentos = todosLancamentos.filter(
    (lancamento) => lancamento.cartaoId === id,
  );

  const hoje = new Date();

  const inicioCiclo = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

  const fimCiclo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

  const proximaRenovacao = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);

  const mesAtual = `${hoje.getFullYear()}-${String(
    hoje.getMonth() + 1,
  ).padStart(2, "0")}`;

  const lancamentosDoCiclo = lancamentos.filter((lancamento) =>
    lancamento.data.startsWith(mesAtual),
  );

  const saldoDisponivel = cartao.limite - cartao.gasto;

  const percentualUtilizado =
    cartao.limite > 0 ? (cartao.gasto / cartao.limite) * 100 : 0;

  const percentualLivre =
    cartao.limite > 0 ? (saldoDisponivel / cartao.limite) * 100 : 0;

  const percentualBarra = Math.min(100, Math.max(0, percentualUtilizado));

  return (
    <main className={styles.paginaCartao}>
      <div className={styles.flexTopo}>
        <nav className={styles.caminho}>
          <Link href="/dashboard">
            <LayoutDashboard size={13} />
            Dashboard
          </Link>

          <ChevronRight size={13} />

          <Link href="/cartoes">
            <CreditCard size={13} />
            Cartões
          </Link>

          <ChevronRight size={13} />

          <span className={styles.flexCaminho}>
            <CreditCard className={styles.iconeAzul} size={13} />
            {cartao.bandeira === "mastercard" ? "Mastercard" : "Visa"} •••• ••••{" "}
            {cartao.final}
          </span>
        </nav>

        <div className={styles.acoesTopo}>
          <button className={styles.botao}>
            <Download size={13} />
            Exportar extrato
          </button>

          <Link
            href={`/cartoes/${cartao.id}/${cartao.emUso ? "devolucao" : "retirada"}`}
            className={styles.botao}
          >
            <ArrowRightLeft size={13} />

            {cartao.emUso ? "Registrar devolução" : "Registrar retirada"}
          </Link>

          <Link href="/lancamentos/novo" className={styles.botaoLancamento}>
            <CirclePlus size={13} />
            Novo lançamento
          </Link>
        </div>
      </div>

      <section className={styles.resumoCartao}>
        <div className={styles.colunaCartao}>
          <Card cartao={cartao} />
        </div>

        <div className={styles.colunaConteudo}>
          <div className={styles.cabecalhoResumo}>
            <div>
              <div className={styles.tituloLinha}>
                <h1>
                  {cartao.bandeira === "mastercard"
                    ? "Mastercard Corporativo "
                    : "Visa Corporativo "}
                  •••• •••• {cartao.final}
                </h1>

                <span
                  className={`${styles.Disponivel} ${
                    cartao.emUso ? styles.EmUso : ""
                  }`}
                >
                  <span className={styles.ponto} />

                  {cartao.emUso ? "Em uso" : "Disponível na Tesouraria"}
                </span>
              </div>

              <div className={styles.infoCartao}>
                <span>
                  <User size={13} />
                  Responsável:{" "}
                  <strong>
                    {cartao.responsavel} ({cartao.departamento})
                  </strong>
                </span>

                {cartao.emUso && (
                  <span>
                    <ArrowRightLeft size={13} />
                    Retirado por:{" "}
                    <strong>{cartao.retiradoPor ?? "Não identificado"}</strong>
                  </span>
                )}

                <span>
                  <CalendarDays size={13} />
                  Ciclo Atual:{" "}
                  <strong>
                    {inicioCiclo.toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                    })}{" "}
                    a {fimCiclo.toLocaleDateString("pt-BR")}
                  </strong>
                </span>
              </div>
            </div>

            <div className={styles.custodia}>
              <ShieldCheck size={15} />
              Custódia Verificada
            </div>
          </div>

          <div className={styles.indicadores}>
            <div className={styles.indicador}>
              <div className={styles.indicadorTopo}>
                <span>LIMITE MENSAL</span>

                <div className={styles.iconeCaixa}>
                  <CreditCard size={13} />
                </div>
              </div>

              <strong>{formatarMoeda(cartao.limite)}</strong>

              <small>
                <CalendarSync size={10} />
                Renova em {proximaRenovacao.toLocaleDateString("pt-BR")}
              </small>
            </div>

            <div className={styles.indicadorGasto}>
              <div className={styles.indicadorTopo}>
                <span>TOTAL UTILIZADO</span>

                <div className={styles.iconeCaixa}>
                  <Wallet size={13} />
                </div>
              </div>

              <strong className={styles.azul}>
                {formatarMoeda(cartao.gasto)}
              </strong>

              <div className={styles.infoCartao}>
                <small className={styles.flexAzul}>
                  {percentualUtilizado.toFixed(1)}% do limite comprometido{" "}
                  <span className={styles.azul}>
                    {lancamentosDoCiclo.length} lançamentos
                  </span>
                </small>
              </div>
            </div>

            <div className={styles.indicadorDisponivel}>
              <div className={styles.indicadorTopo}>
                <span>SALDO DISPONÍVEL</span>

                <span className={styles.porcentagemLivre}>
                  {percentualLivre.toFixed(1)}% livre
                </span>
              </div>

              <strong>{formatarMoeda(saldoDisponivel)}</strong>

              <small>
                <CircleCheck className={styles.check} size={10} />

                {saldoDisponivel > 0
                  ? "Saldo disponível no ciclo atual"
                  : "Sem saldo disponível no ciclo"}
              </small>
            </div>
          </div>

          <div className={styles.consumo}>
            <div className={styles.textoConsumo}>
              <span>Consumo operacional do limite aprovado</span>

              <div>
                <strong>{percentualUtilizado.toFixed(1)}%</strong>

                <small>
                  ({formatarMoeda(cartao.gasto)} de{" "}
                  {formatarMoeda(cartao.limite)})
                </small>
              </div>
            </div>

            <div className={styles.barra}>
              <div
                className={styles.preenchimento}
                style={{
                  width: `${percentualBarra}%`,
                }}
              />
            </div>
          </div>
        </div>

        <HistoricoLancamentos
          lancamentos={lancamentos}
          responsavel={cartao.responsavel}
          mostrarFiltroCartao={false}
        />
      </section>
    </main>
  );
}
