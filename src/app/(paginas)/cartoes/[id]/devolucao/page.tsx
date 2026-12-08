"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
  LayoutDashboard,
  ChevronRight,
  CreditCard,
  ArrowRightLeft,
  ShieldCheck,
  UserRound,
  Clock3,
  CircleAlert,
  LockKeyhole,
} from "lucide-react";

import { type Cartao } from "../../../../../types/cartao";
import { buscarCartoes } from "../../../../../lib/buscarCartoes";
import styles from "../../../../../styles/retiradas.module.css";

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

export default function RegistrarDevolucao() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const idCartao = params.id;

  const [cartao, setCartao] = useState<Cartao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarDados() {
      try {
        const cartoes = await buscarCartoes();

        const cartaoEncontrado = cartoes.find(
          (item) => item.id === idCartao,
        );

        if (!cartaoEncontrado) {
          setErro("Cartão não encontrado.");
          return;
        }

        setCartao(cartaoEncontrado);

        if (
          !cartaoEncontrado.emUso ||
          !cartaoEncontrado.retiradaId
        ) {
          setErro("Este cartão não possui uma retirada ativa.");
        }
      } catch {
        setErro("Não foi possível carregar os dados.");
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, [idCartao]);

  async function registrarDevolucao() {
    if (
      !cartao ||
      !cartao.emUso ||
      !cartao.retiradaId ||
      salvando
    ) {
      return;
    }

    const dados = new FormData();

    dados.append("cartao_id", idCartao);
    dados.append("retirada_id", String(cartao.retiradaId));

    setSalvando(true);
    setErro("");

    try {
      const resposta = await fetch(
        `${api}/registrarDevolucao.php`,
        {
          method: "POST",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        setErro(resultado.erro || "Erro ao registrar devolução.");
        return;
      }

      alert("Devolução registrada com sucesso!");

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErro("Erro de comunicação com o servidor.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <div className={styles.carregando}>
        Carregando dados...
      </div>
    );
  }

  if (!cartao || !cartao.emUso || !cartao.retiradaId) {
    return (
      <div className={styles.conteudo}>
        <p className={styles.mensagemErro}>
          <CircleAlert size={15} />
          {erro}
        </p>

        <Link
          href={`/cartoes/${idCartao}`}
          className={styles.botaoCancelar}
        >
          Voltar aos detalhes do cartão
        </Link>
      </div>
    );
  }

  return (
    <main className={styles.pagina}>
      <nav className={styles.caminho}>
        <Link href="/dashboard">
          <LayoutDashboard size={13} />
          Dashboard
        </Link>

        <ChevronRight size={13} />

        <Link href="/cartoes">
          <CreditCard size={13} />
          Cartões
        </Link>

        <ChevronRight size={13} />

        <Link href={`/cartoes/${idCartao}`}>
          Detalhes do cartão
        </Link>

        <ChevronRight size={13} />

        <span className={styles.caminhoAtual}>
          Registrar devolução
        </span>
      </nav>

      <div className={styles.conteudo}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>
              CONTROLE DE CUSTÓDIA
            </span>

            <h1>Registrar devolução</h1>

            <p className={styles.descricao}>
              Confirme a devolução do cartão corporativo
              à Tesouraria.
            </p>
          </div>

          <div className={styles.custodia}>
            <ShieldCheck size={13} />
            Controle de custódia
          </div>
        </div>

        <section className={styles.cartaoSelecionado}>
          <div className={styles.iconeCartao}>
            <CreditCard size={22} />
          </div>

          <div className={styles.dadosCartao}>
            <div className={styles.linhaCartao}>
              <Image
                width={38}
                height={25}
                src={
                  cartao.bandeira === "mastercard"
                    ? "/bandeiras/master.png"
                    : "/bandeiras/visa.png"
                }
                alt={cartao.bandeira}
                className={styles.bandeiraCartao}
              />

              <strong>
                {cartao.bandeira === "mastercard"
                  ? "Mastercard"
                  : "Visa"}{" "}
                •••• {cartao.final}
              </strong>

              <span className={styles.tipoCartao}>
                Físico Corporativo
              </span>
            </div>

            <span className={styles.responsavelCartao}>
              <UserRound size={12} />
              Responsável: {cartao.responsavel}
              {" — "}
              {cartao.departamento}
            </span>
          </div>

          <div
            className={`${styles.status} ${styles.emUso}`}
          >
            <span className={styles.ponto} />
            Em uso
          </div>
        </section>

        <form
          className={styles.formulario}
          onSubmit={(evento) => {
            evento.preventDefault();
            registrarDevolucao();
          }}
        >
          <div className={styles.campo}>
            <label>Responsável pela retirada</label>

            <div className={styles.usuarioAtual}>
              <UserRound size={16} />

              <strong>
                {cartao.retiradoPor ?? "Não identificado"}
              </strong>
            </div>

            <small className={styles.ajudaCampo}>
              Colaborador que está atualmente com o cartão.
            </small>
          </div>

          <div className={styles.avisoRegistro}>
            <Clock3 size={18} />

            <div>
              <strong>Registro de devolução</strong>

              <p>
                A data e a hora da devolução serão registradas
                automaticamente. Após a confirmação, o cartão
                ficará novamente disponível na Tesouraria.
                O histórico da retirada será preservado.
              </p>
            </div>
          </div>

          {erro && (
            <div
              className={styles.mensagemErro}
              role="alert"
            >
              <CircleAlert size={15} />
              {erro}
            </div>
          )}

          <div className={styles.acoesFormulario}>
            <Link
              href={`/cartoes/${idCartao}`}
              className={styles.botaoCancelar}
            >
              Cancelar
            </Link>

            <button
              type="submit"
              className={styles.botaoConfirmar}
              disabled={salvando}
            >
              <ArrowRightLeft size={15} />

              {salvando
                ? "Registrando..."
                : "Confirmar devolução"}
            </button>
          </div>
        </form>
      </div>

      <footer className={styles.rodape}>
        <LockKeyhole size={12} />
        Registro interno de movimentação de cartões
        corporativos.
      </footer>
    </main>
  );
}