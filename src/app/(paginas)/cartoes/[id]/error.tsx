"use client";

import EstadoErro from "../../../../components/EstadoErro";
import styles from "../../../../styles/detalhesCartao.module.css";

export default function Error() {
  return (
    <main className={styles.paginaCartao}>
      <EstadoErro
        titulo="Não foi possível carregar os detalhes do cartão."
        voltarHref="/cartoes"
        voltarTexto="Voltar para cartões"
      />
    </main>
  );
}