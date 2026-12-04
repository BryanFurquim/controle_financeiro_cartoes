"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { type CategoriaMysql } from "@/src/types/categorias";
import {
  LayoutDashboard,
  ChevronRight,
  Shapes,
  Search,
  CheckCircle2,
} from "lucide-react";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";
import styles from "../../../../../styles/lancamentos.module.css";
import stylesCategorias from "../../../../../styles/categorias.module.css";
import { validarCategoria } from "../../../../../lib/validarCategoria";


export default function EditarCategoria() {
  const params = useParams<{ id: string }>();
  const idCategoria = params.id;
  const [categoria, setCategoria] = useState<CategoriaMysql | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [nomeCategoria, setNomeCategoria] = useState("");
  const [iconeCategoria, setIconeCategoria] = useState("shapes");
  const [buscaIcone, setBuscaIcone] = useState("");
  const iconesFiltrados = iconNames.filter((nomeIcone) =>
    nomeIcone.toLowerCase().includes(buscaIcone.trim().toLowerCase()),
  );
  const router = useRouter();
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    async function buscarCategoria() {
      try {
        const resposta = await fetch(
          `http://localhost/controle_financeiro/controle_financeiro_cartoes/php/buscarCategoria.php?id=${idCategoria}`,
        );

        if (!resposta.ok) {
          throw new Error("Não foi possível buscar a categoria");
        }

        const dados: CategoriaMysql = await resposta.json();
        setCategoria(dados);
        setNomeCategoria(dados.nome);
        setIconeCategoria(dados.icone || "shapes");
      } catch (erro) {
        console.error("Erro ao buscar categoria", erro);
      } finally {
        setCarregando(false);
      }
    }
    buscarCategoria();
  }, [idCategoria]);

  async function salvarAlteracoes() {

  const nome = nomeCategoria.trim();
  
const erro = validarCategoria({
  nome: nome,
  icone: iconeCategoria
});

if (erro !== null) {
  alert(erro);
  return;
}

    const dados = new FormData();

    dados.append("id", String(idCategoria));
    dados.append("nome", nome);
    dados.append("icone", iconeCategoria);

    setSalvando(true);

    try {

        const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/editarCategoria.php",
        {
            method: "POST",
            body: dados,
        }
        );

        const resultado: {
        erro?: string;
        sucesso?: boolean;
        mensagem?: string;
        } = await resposta.json();

        if (!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível atualizar a categoria.");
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

        <span className={styles.caminhoAtual}>Editar Categoria</span>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>ADMINISTRAÇÃO</span>

            <h1>Editar Categoria</h1>
          </div>
        </div>

        {carregando ? (
          <p>Carregando categoria...</p>
        ) : !categoria ? (
          <p>Categoria não encontrada.</p>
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
                  onChange={(evento) => setNomeCategoria(evento.target.value)}
                  maxLength={120}
                  required
                />
              </div>
            </div>

            <div className={stylesCategorias.seletorIcones}>
              <label>
                Escolha um ícone <span>*</span>
              </label>

              <div className={stylesCategorias.pesquisaIcones}>
                <Search size={16} />

                <input
                  type="text"
                  placeholder="Pesquisar ícones..."
                  value={buscaIcone}
                  onChange={(evento) => setBuscaIcone(evento.target.value)}
                />
              </div>

              <div className={stylesCategorias.gradeIcones}>
                {iconesFiltrados.map((nomeIcone) => (
                  <button
                    key={nomeIcone}
                    type="button"
                    title={nomeIcone}
                    aria-label={`Selecionar ícone ${nomeIcone}`}
                    className={`${stylesCategorias.opcaoIcone} ${
                      iconeCategoria === nomeIcone
                        ? stylesCategorias.iconeSelecionado
                        : ""
                    }`}
                    onClick={() => setIconeCategoria(nomeIcone)}
                  >
                    <DynamicIcon name={nomeIcone} size={24} />
                  </button>
                ))}

                {iconesFiltrados.length === 0 && (
                  <p>Nenhum ícone encontrado.</p>
                )}
              </div>

              <div className={stylesCategorias.previaIcone}>
                <span>Ícone selecionado:</span>

                <DynamicIcon
                  name={
                    iconNames.find(
                      (nomeIcone) => nomeIcone === iconeCategoria,
                    ) ?? "shapes"
                  }
                  size={23}
                />

                <strong>{iconeCategoria}</strong>
              </div>
            </div>

            <div className={styles.acoesFormulario}>
              <Link href="/categorias" className={styles.botaoCancelar}>
                Cancelar
              </Link>

              <button type="button" className={styles.botaoCadastrar} onClick={salvarAlteracoes} disabled={salvando}>
                <CheckCircle2 size={14} />
                Salvar alterações
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
