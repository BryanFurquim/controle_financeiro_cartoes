
import styles from "../styles/categorias.module.css";

export default function CarregamentoSeletorIcones() {
  return (
    <div
      className={styles.seletorIcones}
      role="status"
      aria-busy="true"
      aria-label="Carregando seletor de ícones"
    >
      <label>
        Escolha um ícone <span>*</span>
      </label>

      <div className={styles.skeletonPesquisa} />

      <div className={styles.gradeIcones}>
        {Array.from({ length: 48 }, (_, indice) => (
          <div
            key={indice}
            className={styles.skeletonOpcao}
          />
        ))}
      </div>

      <div className={styles.rodapeIcones}>
        <span>Carregando ícones...</span>
      </div>

      <div className={styles.previaIcone}>
        <span>Ícone selecionado:</span>

        <div className={styles.skeletonIcone} />
      </div>
    </div>
  );
}
