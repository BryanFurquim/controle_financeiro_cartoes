"use client";

import { useEffect, useState } from "react";

import HistoricoRetiradas from "../../../components/HistóricoRetiradas";

import styles from "../../../styles/lancamentosGerais.module.css";

import {
  type Retirada,
  type RetiradaMysql,
  converterRetirada,
} from "../../../types/retirada";
import EstadoCarregamento from "@/src/components/EstadoCarregamento";
import EstadoErro from "@/src/components/EstadoErro";

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

export default function RetiradasPage() {
  const [retiradas, setRetiradas] = useState<Retirada[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function buscarRetiradas() {
      try {
        const resposta = await fetch(`${api}/listarRetiradas.php`, {
          cache: "no-store",
          credentials: "include",
        });

        if (!resposta.ok) {
          throw new Error("Erro ao buscar retiradas.");
        }

        const dados: RetiradaMysql[] = await resposta.json();

        const dadosConvertidos = dados.map(converterRetirada);

        setRetiradas(dadosConvertidos);
      } catch (erro) {
        console.error("Erro ao buscar retiradas:", erro);

        setErro("Não foi possível carregar o histórico de retiradas.");
      } finally {
        setCarregando(false);
      }
    }

    buscarRetiradas();
  }, []);

  return (
    <>
      <div className={styles.cabecalho}>
        <div>
          <h1>Histórico de Retiradas</h1>

          <p className={styles.subtitulo}>
            Acompanhe as retiradas e devoluções dos cartões corporativos
          </p>
        </div>
      </div>

      {carregando ? (
        <EstadoCarregamento
          titulo="Carregando histórico de retiradas..."
          descricao="Aguarde enquanto buscamos os registros."
        />
      ) : erro ? (
        <EstadoErro titulo={erro} mostrarBotaoVoltar={false} />
      ) : (
        <HistoricoRetiradas retiradas={retiradas} />
      )}
    </>
  );
}