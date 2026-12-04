"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, ChevronRight, Shapes, CheckCircle2,Search
} from "lucide-react";
import styles from "../../../../styles/lancamentos.module.css";
import stylesCategorias from "../../../../styles/categorias.module.css";
import { useRouter } from "next/navigation";
import { DynamicIcon, iconNames} from "lucide-react/dynamic"
import { validarCategoria } from "../../../../lib/validarCategoria";

export default function NovaCategoria() {
  const [nomeCategoria, setNomeCategoria] = useState("");
  const router = useRouter();
  const [cadastrando, setCadastrando] = useState(false);
const [iconeCategoria, setIconeCategoria] = useState<(typeof iconNames)[number]>("shapes");  const [buscaIcone, setBuscaIcone] = useState("");
  const iconesFiltrados = iconNames.filter((icone) =>
    icone.toLowerCase().includes(buscaIcone.trim().toLowerCase())
  );

  async function cadastrarCategoria() {
const nome = nomeCategoria.trim();

const erro = validarCategoria({
  nome: nome,
  icone: iconeCategoria
});

if (erro !== null) {
  alert(erro);
  return;
}
    
    setCadastrando(true);

    const dados = new FormData();
    dados.append("nome", nome);
    dados.append("icone", iconeCategoria);

    try{
      const resposta = await fetch("http://localhost/controle_financeiro/controle_financeiro_cartoes/php/cadastrarCategorias.php", {method: "POST", body: dados});

      const resultado: { erro?:string; sucesso?: boolean; mensagem?: string; } = await resposta.json();

      if(!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível cadastrar a categoria.");

        return;
      }

      router.push("/categorias");
    } catch (erro) {
      console.error("Erro ao cadastrar categoria:", erro);
      alert("Não foi possível conectar ao servidor");
    } finally { setCadastrando(false); }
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
            <div className={stylesCategorias.seletorIcones}>

              <label>Escolha um ícone <span>*</span></label>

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
                    aria-label={`Selecionar ícone ${nomeIcone}`}
                    className={`${stylesCategorias.opcaoIcone} ${
                      iconeCategoria === nomeIcone ? stylesCategorias.iconeSelecionado : ""
                    }`}
                    onClick={() => setIconeCategoria(nomeIcone)}
                  >
                    <DynamicIcon name={nomeIcone} size={22} />
                  </button>
                ))}

                {iconesFiltrados.length === 0 && (
                  <p>Nenhum ícone encontrado.</p>
                )}

              </div>

              <div className={stylesCategorias.previaIcone}>
                <span>Ícone selecionado:</span>

                <DynamicIcon name={iconeCategoria} size={16} />

                <strong>{iconeCategoria}</strong>
              </div>

            </div>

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
              >
                <CheckCircle2 size={14} />
                Cadastrar categoria
              </button>
            </div>

          </div>

        </div>
      </div>
  );
}