"use client";

import Image from "next/image"
import { CreditCard, Wallet, Plus, Pencil, Ban, ShieldCheck} from "lucide-react"
import Administracao from "../../../components/Administracao"
import styles from "../../../styles/cartoes.module.css";
import { useState, useEffect } from "react";
import { Cartao, CartaoMysql, converterCartao } from "../../../types/cartao";
import Link from "next/link"


function moeda(valor: number): string{
  return valor.toLocaleString
  ("pt-BR", {style: "currency", currency: "BRL"})
}

export default function Cartoes(){

  const [cartoes, setCartoes] = useState<Cartao[]>([]);

useEffect(() => {
  async function buscarCartoes() {
    const resposta = await fetch(
      "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/listarCartoes.php"
    );

    const dados: CartaoMysql[] = await resposta.json();

    const dadosConvertidos = dados.map(converterCartao);

    setCartoes(dadosConvertidos);
  }

  buscarCartoes();
}, []);

  const totalCartoes = cartoes.length;
  const totalLimites = cartoes.reduce((total,cartao) => total + cartao.limite,0)
  return(
    <Administracao>
    

      <section className={styles.painel}>
        <div className={styles.cabecalhoPainel}>
          <div className={styles.tituloPainel}>
            <div className={styles.iconeTitulo}>
              <Wallet size={19}/>
            </div>

            <div>
              <h2>Cartões Corporativos Emitidos</h2>
              <p>Controle de limites operacionais e responsabilidade fiduciária</p>
            </div>
          </div>
          <Link href="/cartoes/novo" className={styles.botaoNovoCard}>
            <Plus/> Novo cartão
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
                      <CreditCard className={styles.iconeCartaoLinha} size={14}/> <span className={styles.marcadoresCartao}>••••</span> <strong>{cartao.final}</strong>
                    </div>
                  </td>

                 <td>
                    <Image src={cartao.bandeira === "visa" ? "/bandeiras/visa.png" : "/bandeiras/master.png"} alt={cartao.bandeira} width={55} height={35} className={cartao.bandeira === "visa" ? styles.Visa : styles.Master}/>
                </td>

                  <td>
                    <span className={styles.responsavel}>{cartao.responsavel}</span>
                  </td>

                  <td>
                    <span className={styles.departamento}>{cartao.departamento}</span>
                  </td>

                  <td className={styles.valor}>
                    {moeda(cartao.limite)}
                  </td>

                  <td>
                    <strong className={styles.saldoValor}>{moeda(cartao.limite - cartao.gasto)}</strong>
                  </td>

                  <td>
                    <span className={`${styles.status} ${cartao.emUso ? styles.statusEmUso : styles.statusDisponivel}`}>
                      <span className={styles.pontoStatus}/> {cartao.emUso ? "Em uso" : "Disponível"}
                    </span>
                    
                  </td>

                  <td>

                    <div className={styles.acoes}>

                      <Link  className={`${styles.botaoAcao} ${styles.editar}`} href={`/cartoes/editar/${cartao.id}`}>
                        <Pencil size={14}/>
                      </Link >

                      <button className={`${styles.botaoAcao} ${styles.bloquear}`}>
                        <Ban size={14}/>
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
              <span>Total cadastrados: <strong> {totalCartoes} cartões </strong></span>
              <span className={styles.pontoResumoo}>•</span>
              <span>Teto mensal global: <strong className={styles.totalGlobal}> {moeda(totalLimites)}</strong></span>
          </div>
          <div className={styles.conformidade}>
            <ShieldCheck size={12}/> <span>Políticas de conformidade PCI-DSS aplicadas</span>
          </div>
        </footer>
      </section>
    </Administracao>
  )
}
