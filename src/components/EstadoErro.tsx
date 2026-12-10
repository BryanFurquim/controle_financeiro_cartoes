
"use client";

import { CircleAlert, RefreshCw } from "lucide-react";
import Link from "next/link";
import styles from "../styles/estadosPagina.module.css";

type EstadoErroProps = {
  titulo?: string;
  descricao?: string;
  voltarHref?: string;
  voltarTexto?: string;
  mostrarBotaoVoltar?: boolean;
  onTentarNovamente?: () => void;
};

export default function EstadoErro({
  titulo = "Não foi possível carregar as informações.",
  descricao = "Verifique a conexão com o servidor e tente novamente.",
  voltarHref = "/dashboard",
  voltarTexto = "Voltar ao Dashboard",
  mostrarBotaoVoltar = true,
  onTentarNovamente,
}: EstadoErroProps) {
  function tentarNovamente() {
    if (onTentarNovamente) {
      onTentarNovamente();
    } else {
      window.location.reload();
    }
  }

  return (
    <div className={styles.estadoPagina} role="alert">
      <CircleAlert size={32} className={styles.iconeErro} />

      <h2>{titulo}</h2>

      <p>{descricao}</p>

      <div className={styles.acoesEstado}>
        {mostrarBotaoVoltar && (
          <Link
            href={voltarHref}
            className={styles.botaoSecundario}
          >
            {voltarTexto}
          </Link>
        )}

        <button
          type="button"
          className={styles.botaoPrimario}
          onClick={tentarNovamente}
        >
          <RefreshCw size={14} />
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
