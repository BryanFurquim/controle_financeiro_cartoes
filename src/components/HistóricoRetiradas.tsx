"use client";

import { useState } from "react";
import { Filter, TextSearch } from "lucide-react";
import Image from "next/image";
import { Retirada } from "../types/retirada";
import styles from "../styles/historicoLancamentos.module.css";
import estilosRetiradas from "../styles/historicoRetiradas.module.css";
import { filtrarRetiradas, type FiltrosRetiradas,} from "../lib/filtrosRetiradas";

type HistoricoRetiradasProps = {
  retiradas: Retirada[];
};

const filtrosIniciais: FiltrosRetiradas = {
  dataInicial: "",
  dataFinal: "",
  cartaoId: "",
  usuarioId: "",
};

function formatarData(data: string) {
  const [dataMes, hora] = data.split(" ");
  const [ano, mes, dia] = dataMes.split("-");

  return (
    <>
      {`${dia}/${mes}/${ano}`}
      {hora && (
        <>
          {" - "} <strong>{hora}</strong>
        </>
      )}
    </>
  );
}

function gerarIniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palavra) => palavra[0])
    .join("")
    .toUpperCase();
}

export default function HistoricoRetiradas({
  retiradas,
}: HistoricoRetiradasProps) {
  const [filtros, setFiltros] =
    useState<FiltrosRetiradas>(filtrosIniciais);

  const [filtrosAplicados, setFiltrosAplicados] =
    useState<FiltrosRetiradas>(filtrosIniciais);

  const retiradasFiltradas = filtrarRetiradas(
    retiradas,
    filtrosAplicados,
  );

  const cartoes = Array.from(
    new Map(
      retiradas.map((retirada) => [
        retirada.cartaoId,
        {
          id: retirada.cartaoId,
          final: retirada.final,
          bandeira: retirada.bandeira,
        },
      ]),
    ).values(),
  );

  const usuarios = Array.from(
    new Map(
      retiradas.map((retirada) => [
        retirada.usuarioId,
        {
          id: retirada.usuarioId,
          nome: retirada.retiradoPor,
        },
      ]),
    ).values(),
  );

  const totalEmUso = retiradasFiltradas.filter(
    (retirada) => retirada.status === "em_uso",
  ).length;

  const totalDevolvidos = retiradasFiltradas.filter(
    (retirada) => retirada.status === "devolvido",
  ).length;

  function aplicarFiltros() {
    if (
      filtros.dataInicial &&
      filtros.dataFinal &&
      filtros.dataInicial > filtros.dataFinal
    ) {
      alert("A data inicial não pode ser maior que a data final.");
      return;
    }

    setFiltrosAplicados(filtros);
  }

  function limparFiltros() {
    setFiltros(filtrosIniciais);
    setFiltrosAplicados(filtrosIniciais);
  }

  return (
    <div className={styles.container}>
      <section className={styles.historicoCartao}>
        <div className={styles.cabecalhoHistorico}>
          <div className={styles.tituloHistorico}>
            <div className={styles.iconeHistorico}>
              <TextSearch size={13} />
            </div>

            <h2>Histórico geral de retiradas</h2>

            <span className={styles.contadorLancamentos}>
              {retiradasFiltradas.length} movimentações
            </span>
          </div>
        </div>

        <div className={styles.hr} />

        <div
          className={`${styles.filtrosHistorico} ${estilosRetiradas.filtrosRetiradas}`}
        >
          <label className={styles.campoFiltro}>
            <span>Data inicial</span>

            <input
              type="date"
              value={filtros.dataInicial}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  dataInicial: evento.target.value,
                })
              }
            />
          </label>

          <label className={styles.campoFiltro}>
            <span>Data final</span>

            <input
              type="date"
              value={filtros.dataFinal}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  dataFinal: evento.target.value,
                })
              }
            />
          </label>

          <label className={styles.campoFiltro}>
            <span>Cartão</span>

            <select
              value={filtros.cartaoId}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  cartaoId: evento.target.value,
                })
              }
            >
              <option value="">Todos os cartões</option>

              {cartoes.map((cartao) => (
                <option key={cartao.id} value={cartao.id}>
                  {cartao.bandeira.toUpperCase()} ••••{" "}
                  {cartao.final}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.campoFiltro}>
            <span>Retirado por</span>

            <select
              value={filtros.usuarioId}
              onChange={(evento) =>
                setFiltros({
                  ...filtros,
                  usuarioId: evento.target.value,
                })
              }
            >
              <option value="">Todos os colaboradores</option>

              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nome}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.acoesFiltro}>
            <button
              type="button"
              className={styles.botaoFiltrar}
              onClick={aplicarFiltros}
            >
              <Filter size={11} /> Filtrar
            </button>

            <button
              type="button"
              className={styles.botaoLimpar}
              onClick={limparFiltros}
            >
              Limpar
            </button>
          </div>
        </div>
      </section>

      <section className={styles.tabelaCartao}>
        <div className={styles.tabelaScroll}>
          <table
            className={`${styles.tabelaLancamentos} ${estilosRetiradas.tabelaRetiradas}`}
          >
            <thead>
              <tr>
                <th>CARTÃO</th>
                <th>RETIRADO POR</th>
                <th>DATA DA RETIRADA</th>
                <th>DATA DA DEVOLUÇÃO</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {retiradasFiltradas.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className={styles.semResultados}
                  >
                    Nenhuma retirada encontrada.
                  </td>
                </tr>
              ) : (
                retiradasFiltradas.map((retirada) => (
                  <tr key={retirada.id}>
                    <td>
                      <div className={styles.cartaoUtilizado}>
                        <Image
                          src={
                            retirada.bandeira === "visa"
                              ? "/bandeiras/visa.png"
                              : "/bandeiras/master.png"
                          }
                          width={35}
                          height={26}
                          alt={retirada.bandeira}
                        />

                        <span>•••• {retirada.final}</span>
                      </div>
                    </td>

                    <td>
                      <div className={styles.solicitante}>
                        <div className={styles.avatarSolicitante}>
                          {gerarIniciais(retirada.retiradoPor)}
                        </div>

                        <div>
                          <strong>{retirada.retiradoPor}</strong>
                        </div>
                      </div>
                    </td>

                    <td className={styles.dataCompra}>
                      {formatarData(retirada.dataRetirada)}
                    </td>

                    <td className={styles.dataCompra}>
                      {retirada.dataDevolucao ? (
                        formatarData(retirada.dataDevolucao)
                      ) : (
                        <span className={estilosRetiradas.pendente}>
                          Aguardando devolução
                        </span>
                      )}
                    </td>

                    <td>
                      <span
                        className={`${estilosRetiradas.status} ${
                          retirada.status === "em_uso"
                            ? estilosRetiradas.emUso
                            : estilosRetiradas.devolvido
                        }`}
                      >
                        <span className={estilosRetiradas.ponto} />

                        {retirada.status === "em_uso"
                          ? "Em uso"
                          : "Devolvido"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.rodapeTabela}>
          <div className={styles.totalConsolidado}>
            <span>Total de movimentações:</span>

            <strong>{retiradasFiltradas.length}</strong>

            <span>•</span>

            <span>{totalEmUso} em uso</span>

            <span>•</span>

            <span>{totalDevolvidos} devolvidas</span>
          </div>
        </div>
      </section>
    </div>
  );
}