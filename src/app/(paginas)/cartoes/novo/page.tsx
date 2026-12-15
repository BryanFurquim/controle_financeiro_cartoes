"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  ChevronRight,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import valid from "card-validator";
import Image from "next/image";
import { validarCartao } from "../../../../lib/validarCartao";
import styles from "../../../../styles/lancamentos.module.css";
import { useRouter } from "next/navigation";
import { formatarValidade } from "../../../../lib/formatarValidade";

export default function NovoCartao() {
  const [numeroCartao, setNumeroCartao] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [limite, setLimite] = useState("");
  const [validade, setValidade] = useState("");

  const dadosCartao = valid.number(numeroCartao);

  const bandeira = dadosCartao.card?.type;

  const router = useRouter();

  async function cadastrarCartao() {
    const erro = validarCartao({
      numeroCartao,
      responsavel,
      departamento,
      limite,
      validade,
    });

    console.log("Resultado da validação:", erro);

    if (erro !== null) {
      alert(erro);
      return;
    }

    const final = numeroCartao.replace(/\D/g, "").slice(-4);

    const dados = new FormData();

    dados.append("final", final);
    dados.append("bandeira", bandeira ?? "");
    dados.append("responsavel", responsavel.trim());
    dados.append("departamento", departamento.trim());
    dados.append("limite", limite);
    dados.append("validade", validade);

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/cadastrarCartao.php",
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();
      console.log("Status HTTP:", resposta.status);
      console.log("Resposta do PHP:", resultado);

      if (!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível cadastrar o cartão.");
        return;
      }

      setNumeroCartao("");

      alert("Cartão cadastrado com sucesso!");

      router.push("/cartoes");
    } catch (erro) {
      console.error("Erro ao cadastrar cartão:", erro);
      alert("Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className={styles.paginaLancamentos}>
      <nav className={styles.caminho}>
        <Link href="/dashboard">
          <LayoutDashboard size={13} />
          Dashboard
        </Link>

        <ChevronRight size={13} />

        <Link href="/cartoes">
          <CreditCard size={14} />
          Administração de Cartões
        </Link>

        <ChevronRight size={13} />

        <span className={styles.caminhoAtual}>Novo Cartão</span>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>ADMINISTRAÇÃO</span>

            <h1>Novo Cartão</h1>
          </div>
        </div>

        <div className={styles.formulario}>
          <div className={styles.caixa}>
            <label>
              Número do cartão <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0000 0000 0000 0000"
                maxLength={19}
                value={numeroCartao}
                onChange={(evento) => {
                  const numero = evento.target.value
                    .replace(/\D/g, "")
                    .slice(0, 16);

                  const numeroFormatado = numero.replace(
                    /(\d{4})(?=\d)/g,
                    "$1 ",
                  );

                  setNumeroCartao(numeroFormatado);
                }}
                required
              />

              {bandeira === "visa" ? (
                <Image
                  src="/bandeiras/visa.png"
                  alt="Visa"
                  width={35}
                  height={30}
                />
              ) : bandeira === "mastercard" ? (
                <Image
                  src="/bandeiras/master.png"
                  alt="Mastercard"
                  width={35}
                  height={29}
                />
              ) : (
                <CreditCard size={22} />
              )}
            </div>
          </div>

          <div className={styles.caixa}>
            <label>
              Responsável <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                type="text"
                placeholder="Nome do responsável"
                maxLength={100}
                required
                value={responsavel}
                onChange={(evento) => setResponsavel(evento.target.value)}
              />
            </div>
          </div>

          <div className={styles.caixa}>
            <label>
              Departamento <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                type="text"
                placeholder="Ex.: Financeiro"
                maxLength={100}
                required
                value={departamento}
                onChange={(evento) => setDepartamento(evento.target.value)}
              />
            </div>
          </div>

          <div className={styles.caixa}>
            <label>
              Limite mensal <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                type="number"
                placeholder="0,00"
                min="0.01"
                step="0.01"
                required
                value={limite}
                onChange={(evento) => setLimite(evento.target.value)}
              />
            </div>
          </div>

          <div className={styles.caixa}>
            <label>Validade</label>

            <div className={styles.caixaInput}>
              <input
                type="text"
                inputMode="numeric"
                placeholder="MM/AA"
                maxLength={5}
                value={validade}
                onChange={(e) => setValidade(formatarValidade(e.target.value))}
                required
              />
            </div>
          </div>
          <div className={styles.acoesFormulario}>
            <Link href="/cartoes" className={styles.botaoCancelar}>
              Cancelar
            </Link>

            <button
              type="button"
              className={styles.botaoCadastrar}
              onClick={() => {
                cadastrarCartao();
              }}
            >
              <CheckCircle2 size={14} />
              Cadastrar cartão
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}