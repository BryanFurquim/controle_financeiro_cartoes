"use client";

import Image from "next/image";
import {
  CreditCard,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
} from "lucide-react";

import Administracao from "../../../components/Administracao";
import styles from "../../../styles/cartoes.module.css";
import { useState, useEffect } from "react";
import { Cartao, CartaoMysql, converterCartao } from "../../../types/cartao";
import Link from "next/link";

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

function moeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function Cartoes() {
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    async function buscarCartoes() {
      try {
        const resposta = await fetch(`${api}/listarCartoes.php`, {
          cache: "no-store",
        });

        if (!resposta.ok) {
          throw new Error("Erro ao buscar cartões.");
        }

        const dados: CartaoMysql[] = await resposta.json();

        const dadosConvertidos = dados.map(converterCartao);

        setCartoes(dadosConvertidos);
      } catch (erro) {
        console.error("Erro ao buscar cartões:", erro);
        alert("Não foi possível carregar os cartões.");
      }
    }

    buscarCartoes();
  }, []);

  async function excluirCartao(cartao: Cartao) {
    if (excluindo) {
      return;
    }

    const confirmar = window.confirm(
      `Tem certeza que deseja excluir o cartão final ${cartao.final}? Esta ação não poderá ser desfeita.`,
    );

    if (!confirmar) {
      return;
    }

    setExcluindo(true);

    try {
      const resposta = await fetch(`${api}/excluirCartao.php`, {
        method: "POST",
        body: new URLSearchParams({
          id: cartao.id,
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok || !resultado.sucesso) {
        throw new Error(resultado.erro || "Erro ao excluir cartão.");
      }

      setCartoes((anteriores) =>
        anteriores.filter((item) => item.id !== cartao.id),
      );

      window.dispatchEvent(new Event("atualizarAdministracao"));

      alert(resultado.mensagem);
    } catch (erro) {
      console.error("Erro ao excluir cartão:", erro);

      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível excluir o cartão.",
      );
    } finally {
      setExcluindo(false);
    }
  }

  const totalCartoes = cartoes.length;

  const totalLimites = cartoes.reduce(
    (total, cartao) => total + cartao.limite,
    0,
  );

  return (
    <Administracao>
      <section className={styles.painel}>
        <div className={styles.cabecalhoPainel}>
          <div className={styles.tituloPainel}>
            <div className={styles.iconeTitulo}>
              <Wallet size={19} />
            </div>

            <div>
              <h2>Cartões Corporativos Emitidos</h2>
              <p>
                Controle de limites operacionais e responsabilidade fiduciária
              </p>
            </div>
          </div>

          <Link href="/cartoes/novo" className={styles.botaoNovoCard}>
            <Plus /> Novo cartão
          </Link>
        </div>

        <div className={styles.tabelaCartoes}>
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th>CARTÃO</th>
                <th>BANDEIRA</th>
                <th>RESPONSÁVEL</th>
                <th>DEPARTAMENTO</th>
                <th>LIMITE MENSAL</th>
                <th>SALDO ATUAL</th>
                <th>STATUS</th>
                <th className={styles.colunaAcoes}>AÇÕES</th>
              </tr>
            </thead>

            <tbody>
              {cartoes.map((cartao) => (
                <tr key={cartao.id}>
                  <td>
                    <div className={styles.identificacaoCartao}>
                      <CreditCard
                        className={styles.iconeCartaoLinha}
                        size={14}
                      />

                      <span className={styles.marcadoresCartao}>••••</span>

                      <strong>{cartao.final}</strong>
                    </div>
                  </td>

                  <td>
                    <Image
                      src={
                        cartao.bandeira === "visa"
                          ? "/bandeiras/visa.png"
                          : "/bandeiras/master.png"
                      }
                      alt={cartao.bandeira}
                      width={55}
                      height={35}
                      className={
                        cartao.bandeira === "visa" ? styles.Visa : styles.Master
                      }
                    />
                  </td>

                  <td>
                    <span className={styles.responsavel}>
                      {cartao.responsavel}
                    </span>
                  </td>

                  <td>
                    <span className={styles.departamento}>
                      {cartao.departamento}
                    </span>
                  </td>

                  <td className={styles.valor}>{moeda(cartao.limite)}</td>

                  <td>
                    <strong className={styles.saldoValor}>
                      {moeda(cartao.limite - cartao.gasto)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`${styles.status} ${
                        cartao.emUso
                          ? styles.statusEmUso
                          : styles.statusDisponivel
                      }`}
                    >
                      <span className={styles.pontoStatus} />

                      {cartao.emUso ? "Em uso" : "Disponível"}
                    </span>
                  </td>

                  <td>
                    <div className={styles.acoes}>
                      <Link
                        className={`${styles.botaoAcao} ${styles.editar}`}
                        href={`/cartoes/editar/${cartao.id}`}
                        aria-label="Editar cartão"
                        title="Editar cartão"
                      >
                        <Pencil size={14} />
                      </Link>

                      <button
                        type="button"
                        className={`${styles.botaoAcao} ${styles.bloquear}`}
                        onClick={() => excluirCartao(cartao)}
                        disabled={excluindo}
                        aria-label="Excluir cartão"
                        title="Excluir cartão"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className={styles.rodapePainel}>
          <div className={styles.resumo}>
            <span>
              Total cadastrados: <strong>{totalCartoes} cartões</strong>
            </span>

            <span className={styles.pontoResumoo}>•</span>

            <span>
              Teto mensal global:{" "}
              <strong className={styles.totalGlobal}>
                {moeda(totalLimites)}
              </strong>
            </span>
          </div>

          <div className={styles.conformidade}>
            <ShieldCheck size={12} />
            <span>Políticas de conformidade PCI-DSS aplicadas</span>
          </div>
        </footer>
      </section>
    </Administracao>
  );
}
