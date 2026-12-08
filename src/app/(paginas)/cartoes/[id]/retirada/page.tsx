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
import { type Usuario } from "../../../../../types/usuario";
import { buscarCartoes } from "../../../../../lib/buscarCartoes";
import styles from "../../../../../styles/retiradas.module.css";

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

export default function RegistrarRetirada() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const idCartao = params.id;

  const [cartao, setCartao] = useState<Cartao | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState("");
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

        if (cartaoEncontrado.emUso) {
          setErro("Este cartão já está em uso.");
          return;
        }

        const resposta = await fetch(
          `${api}/listarUsuarios.php`,
          { cache: "no-store" },
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar usuários.");
        }

        const dados = await resposta.json();

        setUsuarios(dados);
      } catch {
        setErro("Não foi possível carregar os dados.");
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, [idCartao]);

  async function registrarRetirada() {
    if (!cartao || cartao.emUso || salvando) {
      return;
    }

    if (!usuarioSelecionado) {
      setErro("Selecione o usuário responsável pela retirada.");
      return;
    }

    const dados = new FormData();

    dados.append("cartao_id", idCartao);
    dados.append("usuario_id", usuarioSelecionado);

    setSalvando(true);
    setErro("");

    try {
      const resposta = await fetch(
        `${api}/registrarRetirada.php`,
        {
          method: "POST",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        setErro(resultado.erro || "Erro ao registrar retirada.");
        return;
      }

      alert("Retirada registrada com sucesso!");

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

  if (!cartao || cartao.emUso) {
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
          Registrar retirada
        </span>
      </nav>

      <div className={styles.conteudo}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>
              CONTROLE DE CUSTÓDIA
            </span>

            <h1>Registrar retirada</h1>

            <p className={styles.descricao}>
              Selecione o colaborador que ficará responsável
              pela utilização do cartão corporativo.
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
            className={`${styles.status} ${styles.disponivel}`}
          >
            <span className={styles.ponto} />
            Disponível na Tesouraria
          </div>
        </section>

        <form
          className={styles.formulario}
          onSubmit={(evento) => {
            evento.preventDefault();
            registrarRetirada();
          }}
        >
          <div className={styles.campo}>
            <label htmlFor="usuario">
              Responsável pela retirada <span>*</span>
            </label>

            <div className={styles.seletorUsuario}>
              <UserRound size={16} />

              <select
                id="usuario"
                value={usuarioSelecionado}
                onChange={(evento) =>
                  setUsuarioSelecionado(evento.target.value)
                }
                disabled={salvando || usuarios.length === 0}
              >
                <option value="">
                  Selecione um colaborador
                </option>

                {usuarios.map((usuario) => (
                  <option
                    key={usuario.id}
                    value={usuario.id}
                  >
                    {usuario.nome}
                  </option>
                ))}
              </select>
            </div>

            <small className={styles.ajudaCampo}>
              {usuarios.length === 0
                ? "Nenhum colaborador disponível para seleção."
                : "Selecione o colaborador que receberá fisicamente o cartão."}
            </small>
          </div>

          <div className={styles.avisoRegistro}>
            <Clock3 size={18} />

            <div>
              <strong>Registro de custódia</strong>

              <p>
                A data e a hora da retirada serão registradas
                automaticamente. O cartão permanecerá em uso
                até que sua devolução seja registrada.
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
              disabled={salvando || usuarios.length === 0}
            >
              <ArrowRightLeft size={15} />

              {salvando
                ? "Registrando..."
                : "Confirmar retirada"}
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