import { LoaderCircle } from "lucide-react";
import styles from "../styles/estadosPagina.module.css";

type Props = {
  titulo?: string;
  descricao?: string;
};

export default function EstadoCarregamento({
  titulo = "Carregando informações...",
  descricao = "Aguarde enquanto buscamos os dados.",
}: Props) {
  return (
    <div
      className={styles.estadoPagina}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle
        size={30}
        className={styles.iconeCarregamento}
      />

      <h2>{titulo}</h2>

      <p>{descricao}</p>
    </div>
  );
}