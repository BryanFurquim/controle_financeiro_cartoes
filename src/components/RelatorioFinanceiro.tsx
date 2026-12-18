import type { RelatorioFinanceiro as DadosRelatorio } from "../types/exportacoes";

import { formatarMoeda } from "../lib/calculosFinanceiros";

import styles from "../styles/relatorioFinanceiro.module.css";

type RelatorioFinanceiroProps = {
  relatorio: DadosRelatorio;
};

function formatarData(data: string): string {
  const [ano, mes, dia] = data.slice(0, 10).split("-");

  return `${dia}/${mes}/${ano}`;
}

function formatarPercentual(valor: number): string {
  return `${valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

export default function RelatorioFinanceiro({
  relatorio,
}: RelatorioFinanceiroProps) {
  return (
    <article className={styles.relatorio}>
      <header className={styles.cabecalho}>
        <h1>Relatório de Gastos com Cartões Corporativos</h1>

        <p>
          Período de referência: {formatarData(relatorio.periodo.dataInicial)}{" "}
          até {formatarData(relatorio.periodo.dataFinal)}
        </p>

        <p>
          Filtrado por:{" "}
          {relatorio.tipoData === "cadastro"
            ? "Data de cadastro do lançamento"
            : "Data da despesa"}
        </p>

        <p>
          Data de emissão:{" "}
          {new Date(relatorio.dataEmissao).toLocaleDateString("pt-BR")}
        </p>
      </header>

      <section className={styles.secao}>
        <h2>Resumo financeiro consolidado</h2>

        <div className={styles.indicadores}>
          <div className={styles.indicador}>
            <span>Limite total</span>
            <strong>{formatarMoeda(relatorio.limiteTotal)}</strong>
          </div>

          <div className={styles.indicador}>
            <span>Total utilizado</span>
            <strong>{formatarMoeda(relatorio.totalGasto)}</strong>
          </div>

          <div className={styles.indicador}>
            <span>Saldo disponível</span>
            <strong>{formatarMoeda(relatorio.saldoDisponivel)}</strong>
          </div>

          <div className={styles.indicador}>
            <span>Percentual de utilização</span>
            <strong>{formatarPercentual(relatorio.percentualGasto)}</strong>
          </div>

          <div className={styles.indicador}>
            <span>Quantidade de lançamentos</span>
            <strong>{relatorio.quantidadeLancamentos}</strong>
          </div>
        </div>
      </section>

      <section className={styles.secao}>
        <h2>Resumo individual dos cartões</h2>

        <table className={styles.tabela}>
          <thead>
            <tr>
              <th>Cartão</th>
              <th>Responsável</th>
              <th>Departamento</th>
              <th>Limite</th>
              <th>Utilizado</th>
              <th>Saldo</th>
              <th>Utilização</th>
              <th>Lançamentos</th>
            </tr>
          </thead>

          <tbody>
            {relatorio.cartoes.map((resumo) => (
              <tr key={resumo.cartao.id}>
                <td>
                  {resumo.cartao.bandeira === "mastercard"
                    ? "Mastercard"
                    : "Visa"}{" "}
                  •••• {resumo.cartao.final}
                </td>

                <td>{resumo.cartao.responsavel}</td>

                <td>{resumo.cartao.departamento}</td>

                <td>{formatarMoeda(resumo.limite)}</td>

                <td>{formatarMoeda(resumo.gasto)}</td>

                <td>{formatarMoeda(resumo.saldo)}</td>

                <td>{formatarPercentual(resumo.percentualGasto)}</td>

                <td>{resumo.quantidadeLancamentos}</td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th colSpan={3}>Total</th>

              <td>{formatarMoeda(relatorio.limiteTotal)}</td>

              <td>{formatarMoeda(relatorio.totalGasto)}</td>

              <td>{formatarMoeda(relatorio.saldoDisponivel)}</td>

              <td>{formatarPercentual(relatorio.percentualGasto)}</td>

              <td>{relatorio.quantidadeLancamentos}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section className={styles.secao}>
        <h2>Distribuição dos gastos por categoria</h2>

        <table className={styles.tabela}>
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Quantidade</th>
              <th>Valor total</th>
              <th>Participação</th>
            </tr>
          </thead>

          <tbody>
            {relatorio.categorias.map((categoria) => (
              <tr key={categoria.categoria}>
                <td>{categoria.nome}</td>

                <td>{categoria.quantidadeLancamentos}</td>

                <td>{formatarMoeda(categoria.valorTotal)}</td>

                <td>{formatarPercentual(categoria.percentualParticipacao)}</td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th>Total</th>

              <td>{relatorio.quantidadeLancamentos}</td>

              <td>{formatarMoeda(relatorio.totalGasto)}</td>

              <td>{formatarPercentual(relatorio.totalGasto > 0 ? 100 : 0)}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </article>
  );
}
