
"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";
import styles from "../styles/categorias.module.css";

type SeletorIconesProps = {
  iconeSelecionado: string;
  onSelecionar: (icone: string) => void;
};

const iconesPorCarregamento = 48;

export default function SeletorIcones({
  iconeSelecionado,
  onSelecionar,
}: SeletorIconesProps) {
  const [buscaIcone, setBuscaIcone] = useState("");
  const [limiteIcones, setLimiteIcones] = useState(
    iconesPorCarregamento,
  );

  const iconesFiltrados = iconNames.filter((nomeIcone) =>
    nomeIcone
      .toLowerCase()
      .includes(buscaIcone.trim().toLowerCase()),
  );

  const iconesVisiveis = iconesFiltrados.slice(
    0,
    limiteIcones,
  );

  function pesquisarIcones(busca: string) {
    setBuscaIcone(busca);
    setLimiteIcones(iconesPorCarregamento);
  }

  function carregarMaisIcones() {
    setLimiteIcones(
      (limiteAtual) => limiteAtual + iconesPorCarregamento,
    );
  }

  return (
    <div className={styles.seletorIcones}>
      <label>
        Escolha um ícone <span>*</span>
      </label>

      <div className={styles.pesquisaIcones}>
        <Search size={16} />

        <input
          type="text"
          placeholder="Pesquisar ícones..."
          aria-label="Pesquisar ícones"
          value={buscaIcone}
          onChange={(evento) =>
            pesquisarIcones(evento.target.value)
          }
        />
      </div>

      <div className={styles.gradeIcones}>
        {iconesVisiveis.map((nomeIcone) => (
          <button
            key={nomeIcone}
            type="button"
            title={nomeIcone}
            aria-label={`Selecionar ícone ${nomeIcone}`}
            aria-pressed={iconeSelecionado === nomeIcone}
            className={`${styles.opcaoIcone} ${
              iconeSelecionado === nomeIcone
                ? styles.iconeSelecionado
                : ""
            }`}
            onClick={() => onSelecionar(nomeIcone)}
          >
            <DynamicIcon
              name={nomeIcone}
              size={22}
              fallback={() => (
                <span className={styles.skeletonIcone} />
              )}
            />
          </button>
        ))}

        {iconesFiltrados.length === 0 && (
          <p className={styles.semIcones}>
            Nenhum ícone encontrado.
          </p>
        )}
      </div>

      <div className={styles.rodapeIcones}>
        <span>
          Exibindo {iconesVisiveis.length} de{" "}
          {iconesFiltrados.length} ícones 
        </span>

        {limiteIcones < iconesFiltrados.length && (
          <button
            type="button"
            className={styles.botaoCarregarIcones}
            onClick={carregarMaisIcones}
          >
            Carregar mais ícones
          </button>
        )}
      </div>

      <div className={styles.previaIcone}>
        <span>Ícone selecionado:</span>

        <DynamicIcon
          name={
            iconNames.find(
              (nomeIcone) => nomeIcone === iconeSelecionado,
            ) ?? "shapes"
          }
          size={22}
          fallback={() => (
            <span className={styles.skeletonIcone} />
          )}
        />

        <strong>{iconeSelecionado}</strong>
      </div>
    </div>
  );
}
