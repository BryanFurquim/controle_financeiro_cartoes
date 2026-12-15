"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  ChevronRight,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { useState, useEffect } from "react";
import Image from "next/image";
import { validarCartao } from "../../../../../lib/validarCartao";
import styles from "../../../../../styles/lancamentos.module.css";
import { useRouter, useParams } from "next/navigation";
import { Cartao } from "../../../../../types/cartao";
import { buscarCartoes } from "../../../../../lib/buscarCartoes";
import EstadoCarregamento from "@/src/components/EstadoCarregamento";
import EstadoErro from "@/src/components/EstadoErro";
import { formatarValidade } from "@/src/lib/formatarValidade";

export default function EditarCartao() {
  const params = useParams<{ id: string }>();
  const idCartao = params.id;

  const router = useRouter();

  const [cartao, setCartao] = useState<Cartao | null>(null);
  const [responsavel, setResponsavel] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [limite, setLimite] = useState("");
  const [validade, setValidade] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [erroBusca, setErroBusca] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    async function carregarCartao() {
      setCarregando(true);
      setErroBusca("");

      try {
        const cartoes = await buscarCartoes();

        const cartaoEncontrado = cartoes.find((item) => item.id === idCartao);

        if (!cartaoEncontrado) {
          setErroBusca("Cartão não encontrado.");
          return;
        }

        setCartao(cartaoEncontrado);
        setResponsavel(cartaoEncontrado.responsavel);
        setDepartamento(cartaoEncontrado.departamento);
        setLimite(String(cartaoEncontrado.limite));
        setValidade(cartaoEncontrado.validade);
      } catch {
        setErroBusca("Não foi possível buscar o cartão.");
      } finally {
        setCarregando(false);
      }
    }

    carregarCartao();
  }, [idCartao]);

  async function salvarAlteracoes() {
    const erro = validarCartao({
      responsavel,
      departamento,
      limite,
      validade,
      editando: true,
    });

    if (erro !== null) {
      alert(erro);
      return;
    }

    const dados = new FormData();

    dados.append("id", idCartao);
    dados.append("responsavel", responsavel.trim());
    dados.append("departamento", departamento.trim());
    dados.append("limite", limite);
    dados.append("validade", validade);

    setSalvando(true);

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/editarCartao.php",
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível editar o cartão.");
        return;
      }

      alert("Cartão atualizado com sucesso!");

      router.push("/cartoes");
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <EstadoCarregamento
        titulo="Carregando cartão..."
        descricao="Aguarde enquanto buscamos os dados do cartão."
      />
    );
  }

  if (erroBusca || !cartao) {
    return (
      <EstadoErro
        titulo={erroBusca || "Cartão não encontrado."}
        mostrarBotaoVoltar={false}
      />
    );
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

        <span className={styles.caminhoAtual}>Editar Cartão</span>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>ADMINISTRAÇÃO</span>

            <h1>Editar Cartão</h1>
          </div>
        </div>

        <div className={styles.formulario}>
          <div className={styles.caixa}>
            <label>Número do cartão</label>

            <div className={styles.caixaInput}>
              <input
                type="text"
                value={`•••• •••• •••• ${cartao.final}`}
                readOnly
              />

              {cartao.bandeira === "visa" ? (
                <Image
                  src="/bandeiras/visa.png"
                  alt="Visa"
                  width={35}
                  height={30}
                />
              ) : (
                <Image
                  src="/bandeiras/master.png"
                  alt="Mastercard"
                  width={35}
                  height={29}
                />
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
              onClick={salvarAlteracoes}
              disabled={salvando}
            >
              <CheckCircle2 size={14} />
              Salvar alterações
            </button>{" "}
          </div>
        </div>
      </div>
    </div>
  );
}