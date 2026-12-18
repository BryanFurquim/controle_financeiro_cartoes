
"use client";

import type { PeriodoExportacao } from "../types/exportacoes";

import styles from "../styles/seletorPeriodo.module.css";

type SeletorPeriodoProps = {
  periodo: PeriodoExportacao;
  aoAlterar: (periodo: PeriodoExportacao) => void;
  desabilitado?: boolean;
};

export default function SeletorPeriodo({
  periodo,
  aoAlterar,
  desabilitado = false,
}: SeletorPeriodoProps) {
  return (
    <div className={styles.seletor}>
      <div className={styles.campo}>
        <label htmlFor="dataInicialRelatorio">
          Data inicial
        </label>

        <input
          id="dataInicialRelatorio"
          type="date"
          value={periodo.dataInicial}
          onChange={(evento) =>
            aoAlterar({
              ...periodo,
              dataInicial: evento.target.value,
            })
          }
          disabled={desabilitado}
          required
        />
      </div>

      <div className={styles.campo}>
        <label htmlFor="dataFinalRelatorio">
          Data final
        </label>

        <input
          id="dataFinalRelatorio"
          type="date"
          value={periodo.dataFinal}
          onChange={(evento) =>
            aoAlterar({
              ...periodo,
              dataFinal: evento.target.value,
            })
          }
          disabled={desabilitado}
          required
        />
      </div>
    </div>
  );
}
