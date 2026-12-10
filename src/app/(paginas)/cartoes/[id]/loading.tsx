import EstadoCarregamento from "../../../../components/EstadoCarregamento";
import styles from "../../../../styles/detalhesCartao.module.css";

export default function Loading() {
  return (
    <main className={styles.paginaCartao}>
      <EstadoCarregamento
        titulo="Carregando detalhes do cartão..."
        descricao="Aguarde enquanto buscamos as informações."
      />
    </main>
  );
}