"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  ChevronRight,
  Shapes,
  CheckCircle2,
} from "lucide-react";

import styles from "../../../../styles/lancamentos.module.css";
import { validarCategoria } from "../../../../lib/validarCategoria";

import CarregamentoSeletorIcones from "../../../../components/CarregamentoSeletorIcones";

const SeletorIcones = dynamic(
  () => import("../../../../components/SeletorIcones"),
  {
    ssr: false,
    loading: () => <CarregamentoSeletorIcones />,
  },
);

export default function NovaCategoria() {
  const router = useRouter();

  const [nomeCategoria, setNomeCategoria] = useState("");
  const [iconeCategoria, setIconeCategoria] = useState("shapes");
  const [cadastrando, setCadastrando] = useState(false);

  async function cadastrarCategoria() {
    if (cadastrando) {
      return;
    }

    const nome = nomeCategoria.trim();

    const erro = validarCategoria({
      nome: nome,
      icone: iconeCategoria,
    });

    if (erro !== null) {
      alert(erro);
      return;
    }

    setCadastrando(true);

    const dados = new FormData();

    dados.append("nome", nome);
    dados.append("icone", iconeCategoria);

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/cadastrarCategorias.php",
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado: {
        erro?: string;
        sucesso?: boolean;
        mensagem?: string;
      } = await resposta.json();

      if (!resposta.ok) {
        alert(
          resultado.erro ??
            "Não foi possível cadastrar a categoria.",
        );

        return;
      }

      router.push("/categorias");
    } catch (erro) {
      console.error("Erro ao cadastrar categoria:", erro);

      alert("Não foi possível conectar ao servidor.");
    } finally {
      setCadastrando(false);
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

        <Link href="/categorias">
          <Shapes size={14} />
          Administração de Categorias
        </Link>

        <ChevronRight size={13} />

        <span className={styles.caminhoAtual}>
          Nova Categoria
        </span>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>
              ADMINISTRAÇÃO
            </span>

            <h1>Nova Categoria</h1>
          </div>
        </div>

        <div className={styles.formulario}>
          <div className={styles.caixa}>
            <label>
              Nome da categoria <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                type="text"
                placeholder="Ex.: Manutenção"
                value={nomeCategoria}
                onChange={(evento) =>
                  setNomeCategoria(evento.target.value)
                }
                maxLength={120}
                required
              />
            </div>
          </div>

          <SeletorIcones
            iconeSelecionado={iconeCategoria}
            onSelecionar={setIconeCategoria}
          />

          <div className={styles.acoesFormulario}>
            <Link
              href="/categorias"
              className={styles.botaoCancelar}
            >
              Cancelar
            </Link>

            <button
              type="button"
              className={styles.botaoCadastrar}
              onClick={cadastrarCategoria}
              disabled={cadastrando}
            >
              <CheckCircle2 size={14} />

              {cadastrando
                ? "Cadastrando..."
                : "Cadastrar categoria"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}