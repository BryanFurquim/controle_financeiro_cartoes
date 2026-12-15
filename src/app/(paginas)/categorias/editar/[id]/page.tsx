"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";

import { type CategoriaMysql } from "@/src/types/categorias";

import {
  LayoutDashboard,
  ChevronRight,
  Shapes,
  CheckCircle2,
} from "lucide-react";

import styles from "../../../../../styles/lancamentos.module.css";
import { validarCategoria } from "../../../../../lib/validarCategoria";

import CarregamentoSeletorIcones from "../../../../../components/CarregamentoSeletorIcones";
import EstadoCarregamento from "../../../../../components/EstadoCarregamento";
import EstadoErro from "../../../../../components/EstadoErro";

const SeletorIcones = dynamic(
  () => import("../../../../../components/SeletorIcones"),
  {
    ssr: false,
    loading: () => <CarregamentoSeletorIcones />,
  },
);

const api =
  "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

export default function EditarCategoria() {
  const params = useParams<{ id: string }>();
  const idCategoria = params.id;
  const router = useRouter();

  const [categoria, setCategoria] =
    useState<CategoriaMysql | null>(null);

  const [nomeCategoria, setNomeCategoria] = useState("");
  const [iconeCategoria, setIconeCategoria] = useState("shapes");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    fetch(
      `${api}/buscarCategoria.php?id=${encodeURIComponent(idCategoria)}`,
      {
        cache: "no-store",
        credentials: "include",
      },
    )
      .then(async (resposta) => {
        if (resposta.status === 404) {
          throw new Error("Categoria não encontrada.");
        }

        if (!resposta.ok) {
          throw new Error(
            "Não foi possível buscar a categoria.",
          );
        }

        const dados: CategoriaMysql = await resposta.json();

        return dados;
      })
      .then((dados) => {
        if (ativo) {
          setCategoria(dados);
          setNomeCategoria(dados.nome);
          setIconeCategoria(dados.icone || "shapes");
          setErro("");
        }
      })
      .catch((erro) => {
        if (ativo) {
          console.error("Erro ao buscar categoria:", erro);

          setErro(
            erro instanceof Error
              ? erro.message
              : "Não foi possível carregar a categoria.",
          );
        }
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [idCategoria, tentativa]);

  function tentarNovamente() {
    setCarregando(true);
    setErro("");
    setTentativa((anterior) => anterior + 1);
  }

  async function salvarAlteracoes() {
    if (salvando || !categoria) {
      return;
    }

    const nome = nomeCategoria.trim();

    const erroValidacao = validarCategoria({
      nome: nome,
      icone: iconeCategoria,
    });

    if (erroValidacao !== null) {
      alert(erroValidacao);
      return;
    }

    const dados = new FormData();

    dados.append("id", String(idCategoria));
    dados.append("nome", nome);
    dados.append("icone", iconeCategoria);

    setSalvando(true);

    try {
      const resposta = await fetch(
        `${api}/editarCategoria.php`,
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
            "Não foi possível atualizar a categoria.",
        );

        return;
      }

      router.push("/categorias");
    } catch (erro) {
      console.error("Erro ao atualizar categoria:", erro);

      alert("Não foi possível conectar ao servidor.");
    } finally {
      setSalvando(false);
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
          Editar Categoria
        </span>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>
              ADMINISTRAÇÃO
            </span>

            <h1>Editar Categoria</h1>
          </div>
        </div>

        {carregando ? (
          <EstadoCarregamento
            titulo="Carregando categoria..."
            descricao="Aguarde enquanto buscamos os dados da categoria."
          />
        ) : erro || !categoria ? (
          <EstadoErro
            titulo={erro || "Categoria não encontrada."}
            voltarHref="/categorias"
            voltarTexto="Voltar às categorias"
            onTentarNovamente={tentarNovamente}
          />
        ) : (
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
                onClick={salvarAlteracoes}
                disabled={salvando}
              >
                <CheckCircle2 size={14} />

                {salvando
                  ? "Salvando..."
                  : "Salvar alterações"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}