"use client";

import {
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  LockKeyhole,
  CreditCard,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  UserRound,
  Wallet,
  LayoutDashboard,
  ScrollText,
} from "lucide-react";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

import { Cartao } from "@/src/types/cartao";
import { LancamentoMysql, converterLancamento } from "@/src/types/lancamento";
import { CategoriaMysql } from "@/src/types/categorias";
import {
  calcularGastoMensal,
  calcularSaldo,
  formatarMoeda,
} from "@/src/lib/calculosFinanceiros";
import { buscarCartoes } from "@/src/lib/buscarCartoes";
import { buscarCategorias } from "@/src/lib/buscarCategorias";
import EstadoCarregamento from "@/src/components/EstadoCarregamento";
import EstadoErro from "@/src/components/EstadoErro";
import { validarLancamento } from "@/src/lib/validarLancamento";
import Comprovante from "@/src/components/comprovantes";
import styles from "@/src/styles/lancamentos.module.css";

export default function EditarLancamento() {
  const params = useParams<{ id: string }>();
  const idLancamento = params.id;
  const router = useRouter();

  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);
  const [lancamentos, setLancamentos] = useState<LancamentoMysql[]>([]);

  const [lancamentoOriginal, setLancamentoOriginal] =
    useState<LancamentoMysql | null>(null);

  const [cartaoSelecionadoId, setCartaoSelecionadoId] = useState("");
  const [beneficiarioSelecionado, setBeneficiarioSelecionado] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
  const [dataDespesa, setDataDespesa] = useState("");
  const [valorCompra, setValorCompra] = useState("");
  const [finalidade, setFinalidade] = useState("");
  const [estabelecimento, setEstabelecimento] = useState("");

  const [comprovante, setComprovante] = useState<File | null>(null);

  const [comprovanteAtual, setComprovanteAtual] = useState<string | null>(null);

  const [mensagemValidacao, setMensagemValidacao] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erroBusca, setErroBusca] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    const api =
      "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

    Promise.all([
      buscarCartoes(),
      buscarCategorias(),
      fetch(
        `${api}/buscarLancamento.php?id=${encodeURIComponent(idLancamento)}`,
        { cache: "no-store", credentials: "include" },
      ),
      fetch(`${api}/listarLancamentos.php`, {
        cache: "no-store",
        credentials: "include",
      }),
    ])
      .then(
        async ([
          dadosCartoes,
          dadosCategorias,
          respostaLancamento,
          respostaLancamentos,
        ]) => {
          if (respostaLancamento.status === 404) {
            throw new Error("Lançamento não encontrado.");
          }

          if (!respostaLancamento.ok || !respostaLancamentos.ok) {
            throw new Error("Não foi possível carregar o lançamento.");
          }

          const dadosLancamento: LancamentoMysql =
            await respostaLancamento.json();

          const dadosLancamentos: LancamentoMysql[] =
            await respostaLancamentos.json();

          if (!ativo) return;

          if (!dadosLancamento || !dadosLancamento.id) {
            throw new Error("Lançamento não encontrado.");
          }

          setCartoes(dadosCartoes);
          setCategorias(dadosCategorias);
          setLancamentos(dadosLancamentos);
          setLancamentoOriginal(dadosLancamento);

          setCartaoSelecionadoId(String(dadosLancamento.cartao_id));
          setCategoriaSelecionada(dadosLancamento.categoria);
          setValorCompra(String(dadosLancamento.valor));
          setDataDespesa(dadosLancamento.data_despesa);
          setEstabelecimento(dadosLancamento.estabelecimento);
          setFinalidade(dadosLancamento.finalidade);
          setComprovanteAtual(dadosLancamento.comprovante);
          setComprovante(null);

          setBeneficiarioSelecionado(
            `${dadosLancamento.solicitante.trim()} — ${(dadosLancamento.departamento ?? "").trim()}`,
          );

          setMensagemValidacao("");
          setErroBusca("");
        },
      )
      .catch((erro) => {
        if (!ativo) return;

        console.error("Erro ao carregar lançamento:", erro);

        setErroBusca(
          erro instanceof Error && erro.message === "Lançamento não encontrado."
            ? erro.message
            : "Não foi possível carregar o lançamento.",
        );
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [idLancamento, tentativa]);

  function tentarNovamente() {
    setCarregando(true);
    setErroBusca("");
    setTentativa((anterior) => anterior + 1);
  }

  const cartaoSelecionado = cartoes.find(
    (cartao) => cartao.id === cartaoSelecionadoId,
  );

  const valorNumerico = Number(valorCompra);

  const totalGasto = calcularGastoMensal(
    lancamentos.map(converterLancamento),
    cartaoSelecionadoId,
    dataDespesa,
    Number(idLancamento),
  );

  const saldoDisponivel = calcularSaldo(
    cartaoSelecionado?.limite ?? 0,
    totalGasto,
  );

  const dentroDoLimite =
    cartaoSelecionado !== undefined &&
    valorNumerico > 0 &&
    valorNumerico <= saldoDisponivel;

  const beneficiarioOriginal = lancamentoOriginal
    ? `${lancamentoOriginal.solicitante.trim()} — ${(lancamentoOriginal.departamento ?? "").trim()}`
    : "";

  const beneficiarioOriginalExiste = cartoes.some(
    (cartao) =>
      `${cartao.responsavel.trim()} — ${cartao.departamento.trim()}` ===
      beneficiarioOriginal,
  );

  if (carregando) {
    return (
      <EstadoCarregamento
        titulo="Carregando lançamento..."
        descricao="Aguarde enquanto buscamos os dados para edição."
      />
    );
  }

  if (erroBusca) {
    return (
      <EstadoErro
        titulo={erroBusca}
        mostrarBotaoVoltar={false}
        onTentarNovamente={tentarNovamente}
      />
    );
  }

  if (!lancamentoOriginal || !cartaoSelecionado) {
    return (
      <EstadoErro
        titulo="Lançamento ou cartão não encontrado."
        descricao="Não foi possível localizar os dados necessários para edição."
        mostrarBotaoVoltar={false}
        onTentarNovamente={tentarNovamente}
      />
    );
  }

  if (categorias.length === 0) {
    return (
      <EstadoErro
        titulo="Nenhuma categoria cadastrada."
        descricao="É necessário cadastrar uma categoria para editar o lançamento."
        voltarHref="/categorias/nova"
        voltarTexto="Cadastrar categoria"
        onTentarNovamente={tentarNovamente}
      />
    );
  }

  function validacao() {
    const erro = validarLancamento({
      cartaoSelecionadoId,
      categoriaSelecionada,
      valorCompra,
      dataDespesa,
      estabelecimento,
      beneficiarioSelecionado,
      finalidade,
      saldoDisponivel,
      comprovante,
      comprovanteAtual,
    });

    setMensagemValidacao(erro ?? "");

    return erro === null;
  }

  async function salvarAlteracoes() {
    if (salvando || !validacao()) {
      return;
    }

    const dados = new FormData();

    dados.append("id", idLancamento);
    dados.append("cartao_id", cartaoSelecionadoId);
    dados.append("categoria", categoriaSelecionada);
    dados.append("valor", valorCompra);
    dados.append("data_despesa", dataDespesa);
    dados.append("finalidade", finalidade.trim());
    dados.append("estabelecimento", estabelecimento.trim());

    const [solicitante, departamento] = beneficiarioSelecionado.split("—");

    dados.append("solicitante", solicitante.trim());
    dados.append("departamento", departamento?.trim() ?? "");

    if (comprovante) {
      dados.append("comprovante", comprovante);
    }

    setSalvando(true);

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/editarLancamento.php",
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível editar o lançamento.");

        return;
      }

      alert("Lançamento editado com sucesso");

      router.push("/lancamentos");
    } catch (erro) {
      console.error("Erro ao editar lançamento:", erro);

      alert("Não foi possível editar o lançamento.");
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

        <Link href="/lancamentos">
          <ScrollText size={14} />
          Lançamentos
        </Link>

        <ChevronRight size={13} />

        <span className={styles.caminhoAtual}>Editar Lançamento</span>

        <div className={styles.statusModulo}>
          <span />
          MÓDULO DE TESOURARIA ATIVO
        </div>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>AUDITORIA DE DESPESA</span>

            <h1>Editar Lançamento</h1>
          </div>

          <div className={styles.aprovacao}>
            <ShieldCheck size={13} />
            Fluxo de Pré-Aprovação Contábil
          </div>
        </div>

        <div className={styles.seletorCartao}>
          <label htmlFor="cartao">
            Selecione o cartão do lançamento <span>*</span>
          </label>

          <select
            id="cartao"
            value={cartaoSelecionadoId}
            onChange={(evento) => setCartaoSelecionadoId(evento.target.value)}
          >
            {cartoes.map((cartao) => (
              <option key={cartao.id} value={cartao.id}>
                {cartao.bandeira === "mastercard" ? "Mastercard" : "Visa"} ••••{" "}
                {cartao.final}
              </option>
            ))}
          </select>
        </div>

        <section className={styles.cartaoSelecionado}>
          <div className={styles.iconeCartao}>
            <CreditCard size={22} />
          </div>

          <div className={styles.dadosCartao}>
            <div className={styles.linhaCartao}>
              <strong>Cartão selecionado: </strong>

              <Image
                width={40}
                height={25}
                src={
                  cartaoSelecionado.bandeira === "mastercard"
                    ? "/bandeiras/master.png"
                    : "/bandeiras/visa.png"
                }
                alt={cartaoSelecionado.bandeira}
                className={styles.bandeiraCartao}
              />

              <strong>•••• {cartaoSelecionado.final}</strong>

              <span className={styles.tipoCartao}>Físico Corporativo</span>
            </div>

            <span className={styles.responsavelCartao}>
              <UserRound size={12} />
              Responsável: {cartaoSelecionado.responsavel} --{" "}
              {cartaoSelecionado.departamento}
            </span>
          </div>

          <div className={styles.saldoDisponivel}>
            <div>
              <span>
                SALDO DISPONÍVEL PARA EDIÇÃO —{" "}
                {dataDespesa
                  ? `${dataDespesa.slice(5, 7)}/${dataDespesa.slice(0, 4)}`
                  : "SELECIONE A DATA"}
              </span>
              <strong>{formatarMoeda(saldoDisponivel)} </strong>
            </div>

            <div className={styles.iconeSaldo}>
              <Wallet size={19} />
            </div>
          </div>
        </section>

        <div className={styles.formulario}>
          <div className={styles.caixasResposta}>
            <div className={styles.caixa}>
              <label>
                Categoria contábil <span>*</span>
              </label>

              <div className={styles.caixaSelect}>
                <select
                  value={categoriaSelecionada}
                  onChange={(evento) =>
                    setCategoriaSelecionada(evento.target.value)
                  }
                >
                  <option value="" disabled>
                    Selecione uma categoria...
                  </option>

                  {categorias.map((categoria) => (
                    <option key={categoria.valor} value={categoria.valor}>
                      {categoria.nome}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} />
              </div>

              <small>Classificação para dedução IRPJ/CSLL</small>
            </div>

            <div className={styles.caixa}>
              <label>
                Valor da compra (BRL) <span>*</span>
              </label>

              <div className={styles.caixaValor}>
                <strong>R$</strong>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={valorCompra}
                  onChange={(evento) => setValorCompra(evento.target.value)}
                />
              </div>

              {valorNumerico > 0 && (
                <small
                  className={
                    dentroDoLimite
                      ? styles.mensagemSucesso
                      : styles.mensagemErro
                  }
                >
                  {dentroDoLimite ? (
                    <>
                      <CheckCircle2 size={12} />
                      Dentro do limite disponível no cartão
                    </>
                  ) : (
                    <>
                      <CircleHelp size={12} />
                      Valor acima do saldo disponível no cartão
                    </>
                  )}
                </small>
              )}
            </div>

            <div className={styles.caixa}>
              <label>
                Data da despesa <span>*</span>
              </label>

              <div className={styles.caixaData}>
                <input
                  type="date"
                  value={dataDespesa}
                  onChange={(evento) => setDataDespesa(evento.target.value)}
                />
              </div>

              <small>Conforme cupom fiscal</small>
            </div>

            <div className={styles.caixa}>
              <label>
                Estabelecimento <span>*</span>
              </label>

              <div className={styles.caixaInput}>
                <input
                  type="text"
                  required
                  placeholder="Ex.: Atacadão, Shell, Kalunga..."
                  value={estabelecimento}
                  onChange={(evento) => setEstabelecimento(evento.target.value)}
                />
              </div>

              <small>Nome do estabelecimento onde foi realizado o gasto</small>
            </div>
          </div>

          <div className={styles.caixaSolicitante}>
            <div className={styles.tituloCampo}>
              <label>
                Solicitado / Beneficiário <span>*</span>
              </label>

              <small>Identificação de portador ou centro de interesse</small>
            </div>

            <div className={styles.seletorSolicitante}>
              <UserRound size={15} />

              <select
                value={beneficiarioSelecionado}
                onChange={(evento) =>
                  setBeneficiarioSelecionado(evento.target.value)
                }
              >
                <option value="">Selecione um beneficiário...</option>

                {!beneficiarioOriginalExiste && beneficiarioOriginal && (
                  <option value={beneficiarioOriginal}>
                    {beneficiarioOriginal}
                  </option>
                )}

                {cartoes.map((cartao) => (
                  <option
                    key={cartao.id}
                    value={`${cartao.responsavel.trim()} — ${cartao.departamento.trim()}`}
                  >
                    {cartao.responsavel} — {cartao.departamento}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.campoFinalidade}>
            <div className={styles.tituloCampo}>
              <label>
                Finalidade corporativa da despesa <span>*</span>
              </label>

              <small>{finalidade.length} / 500 caracteres</small>
            </div>

            <div className={styles.areaTexto}>
              <textarea
                value={finalidade}
                onChange={(evento) => setFinalidade(evento.target.value)}
                maxLength={500}
                placeholder="Descreva a finalidade desta despesa..."
              />
            </div>

            <small className={styles.ajudaCampo}>
              Seja específico para auditorias internas e validação da
              conformidade fiscal (compliance).
            </small>
          </div>

          <div className={styles.secaoComprovante}>
            <div className={styles.tituloComprovante}>
              <label>
                Comprovante fiscal / Nota <span>*</span>
              </label>

              <strong>Obrigatório para liquidação</strong>
            </div>

            <Comprovante
              key={idLancamento}
              onChange={setComprovante}
              comprovanteAtual={comprovanteAtual}
            />
          </div>

          <div className={styles.avisoRegistro}>
            <div className={styles.informacaoHorario}>
              <Clock3 size={14} />

              <span>
                A data e hora do lançamento original serão preservadas.
              </span>
            </div>
            <div className={styles.informacaoUsuario}>
              <LockKeyhole size={14} />
              <span>
                <strong>Lançado por:</strong>{" "}
                {lancamentoOriginal.lancado_por ?? "Não identificado"}
              </span>
            </div>
          </div>

          {mensagemValidacao && (
            <small className={styles.mensagemErro}>{mensagemValidacao}</small>
          )}

          <div className={styles.acoesFormulario}>
            <Link href="/lancamentos" className={styles.botaoCancelar}>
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
            </button>
          </div>
        </div>
      </div>

      <div className={styles.rodapeLancamento}>
        <div>
          <CircleHelp size={13} />
          Política de Reembolso e Despesas Corporativas v4.2 aprovada pela
          Diretoria Financeira.
        </div>

        <a>
          Consultar tabela de limites por centro de custo{" "}
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
