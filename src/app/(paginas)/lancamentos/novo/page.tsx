"use client";

import {
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  CreditCard,
  ExternalLink,
  LockKeyhole,
  ChevronRight,
  ShieldCheck,
  UserRound,
  Wallet,
  LayoutDashboard,
  ScrollText,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Cartao } from "../../../../types/cartao";
import { buscarCartoes } from "../../../../lib/buscarCartoes";
import { type CategoriaMysql } from "../../../../types/categorias";
import styles from "../../../../styles/lancamentos.module.css";
import { validarLancamento } from "../../../../lib/validarLancamento";
import Image from "next/image";
import Comprovante from "../../../../components/comprovantes";
import { useRouter } from "next/navigation";
import { buscarCategorias } from "../../../../lib/buscarCategorias";
import EstadoCarregamento from "../../../../components/EstadoCarregamento";
import EstadoErro from "../../../../components/EstadoErro";
import type { Lancamento } from "../../../../types/lancamento";
import { buscarLancamentos } from "../../../../lib/buscarLancamentos";
import { buscarUsuarioAutenticado, type UsuarioAutenticado } from "../../../../lib/buscarUsuarioAutenticado";
import {
  calcularGastoMensal,
  calcularSaldo,
  formatarMoeda,
} from "../../../../lib/calculosFinanceiros";

export default function LancamentosPage() {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [cartaoSelecionadoId, setCartaoSelecionadoId] = useState("");

  const cartaoSelecionado = cartoes.find(
    (cartao) => cartao.id === cartaoSelecionadoId,
  );

  const [beneficiarioSelecionado, setBeneficiarioSelecionado] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("");
  const [dataDespesa, setDataDespesa] = useState("");
  const [valorCompra, setValorCompra] = useState("");
  const [finalidade, setFinalidade] = useState("");
  const [mensagemValidacao, setMensagemValidacao] = useState("");
  const [comprovante, setComprovante] = useState<File | null>(null);
  const [estabelecimento, setEstabelecimento] = useState("");
  const [categorias, setCategorias] = useState<CategoriaMysql[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const [salvando, setSalvando] = useState(false);

  const router = useRouter();

  const valorNumerico = Number(valorCompra);

  const totalGasto = cartaoSelecionado
    ? dataDespesa
      ? calcularGastoMensal(lancamentos, cartaoSelecionadoId, dataDespesa)
      : cartaoSelecionado.gasto
    : 0;

  const saldoDisponivel = calcularSaldo(
    cartaoSelecionado?.limite ?? 0,
    totalGasto,
  );

  const dentroDoLimite =
    cartaoSelecionado !== undefined &&
    valorNumerico > 0 &&
    valorNumerico <= saldoDisponivel;
  useEffect(() => {
    let ativo = true;

    Promise.all([buscarCartoes(), buscarCategorias(), buscarLancamentos(), buscarUsuarioAutenticado()])
      .then(([dadosCartoes, dadosCategorias, dadosLancamentos, dadosUsuario]) => {
        if (!ativo) return;

        setUsuario(dadosUsuario);
        setCartoes(dadosCartoes);
        setCategorias(dadosCategorias);
        setLancamentos(dadosLancamentos);
        setErro("")
      })
      .catch((erro) => {
        if (!ativo) return;

        console.error("Erro ao carregar formulário:", erro);
        setErro("Não foi possível carregar os dados do formulário.");
      })
      .finally(() => {
        if (ativo) {
          setCarregando(false);
        }
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  function tentarNovamente() {
    setCarregando(true);
    setErro("");
    setTentativa((anterior) => anterior + 1);
  }

  if (carregando) {
    return (
      <EstadoCarregamento
        titulo="Carregando formulário..."
        descricao="Aguarde enquanto buscamos os dados do formulário."
      />
    );
  }

  if (erro) {
    return (
      <EstadoErro
        titulo={erro}
        mostrarBotaoVoltar={false}
        onTentarNovamente={tentarNovamente}
      />
    );
  }

  if (cartoes.length === 0) {
    return (
      <EstadoErro
        titulo="Nenhum cartão cadastrado."
        descricao="Cadastre um cartão antes de realizar um novo lançamento."
        voltarHref="/cartoes/novo"
        voltarTexto="Cadastrar cartão"
        onTentarNovamente={tentarNovamente}
      />
    );
  }

  if (categorias.length === 0) {
    return (
      <EstadoErro
        titulo="Nenhuma categoria cadastrada."
        descricao="Cadastre uma categoria antes de realizar um novo lançamento."
        voltarHref="/categorias/nova"
        voltarTexto="Cadastrar categoria"
        onTentarNovamente={tentarNovamente}
      />
    );
  }

  function validacao() {
    if (!cartaoSelecionadoId || !cartaoSelecionado) {
      setMensagemValidacao("Selecione um cartão para realizar o lançamento.");
      return false;
    }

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
    });

    setMensagemValidacao(erro ?? "");

    return erro === null;
  }

  function limparFormulario() {
    setCartaoSelecionadoId("");
    setCategoriaSelecionada("");
    setBeneficiarioSelecionado("");
    setDataDespesa("");
    setValorCompra("");
    setEstabelecimento("");
    setFinalidade("");
    setComprovante(null);
    setMensagemValidacao("");
  }

  async function enviarLancamento() {
    if (salvando || !usuario || !validacao()) {
      return;
    }

    setSalvando(true);

    try {
      const dados = new FormData();

      dados.append("cartao_id", String(cartaoSelecionadoId));
      dados.append("categoria", categoriaSelecionada);
      dados.append("valor", valorCompra);
      dados.append("data_despesa", dataDespesa);

      const [solicitante, departamento] = beneficiarioSelecionado.split("—");

      dados.append("solicitante", solicitante.trim());
      dados.append("departamento", departamento?.trim() ?? "");
      dados.append("finalidade", finalidade.trim());
      dados.append("estabelecimento", estabelecimento.trim());

      if (comprovante) {
        dados.append("comprovante", comprovante);
      }

      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/cadastrarLancamento.php",
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível cadastrar o gasto.");

        return;
      }

      alert("Lançamento cadastrado com sucesso");

      limparFormulario();

      router.push("/lancamentos");
    } catch (erro) {
      console.error("Erro ao cadastrar lançamento:", erro);

      alert(
        "Não foi possível confirmar o cadastro. Verifique a conexão e consulte o histórico antes de tentar novamente.",
      );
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

        <span className={styles.caminhoAtual}>Novo Lançamento</span>

        <div className={styles.statusModulo}>
          <span />
          MÓDULO DE TESOURARIA ATIVO
        </div>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>AUDITORIA DE DESPESA</span>

            <h1>Novo Lançamento</h1>
          </div>

          <div className={styles.aprovacao}>
            <ShieldCheck size={13} />
            Fluxo de Pré-Aprovação Contábil
          </div>
        </div>

        <div className={styles.seletorCartao}>
          <label htmlFor="cartao">
            Selecione o cartão para fazer um novo lançamento
            <span> *</span>
          </label>

          <select
            id="cartao"
            value={cartaoSelecionadoId}
            required
            onChange={(evento) => setCartaoSelecionadoId(evento.target.value)}
          >
            <option value="" disabled>
              Selecione um cartão...
            </option>

            {cartoes.map((cartao) => (
              <option key={cartao.id} value={cartao.id}>
                {cartao.bandeira === "mastercard" ? "Mastercard" : "Visa"} ••••{" "}
                {cartao.final}
              </option>
            ))}
          </select>
        </div>

        {cartaoSelecionado && (
          <section className={styles.cartaoSelecionado}>
            <div className={styles.iconeCartao}>
              <CreditCard size={22} />
            </div>

            <div className={styles.dadosCartao}>
              <div className={styles.linhaCartao}>
                <strong>Cartão em uso : </strong>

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

                <strong> •••• {cartaoSelecionado.final}</strong>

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
                  SALDO DISPONÍVEL —{" "}
                  {dataDespesa
                    ? `${dataDespesa.slice(5, 7)}/${dataDespesa.slice(0, 4)}`
                    : "MÊS ATUAL"}
                </span>

                <strong>{formatarMoeda(saldoDisponivel)}</strong>
              </div>

              <div className={styles.iconeSaldo}>
                <Wallet size={19} />
              </div>
            </div>
          </section>
        )}

        <div className={styles.formulario}>
          <div className={styles.caixasResposta}>
            <div className={styles.caixa}>
              <label>
                Categoria contábil <span>*</span>
              </label>

              <div className={styles.caixaSelect}>
                <select
                  value={categoriaSelecionada}
                  onChange={(event) =>
                    setCategoriaSelecionada(event.target.value)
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
                  onChange={(event) => setValorCompra(event.target.value)}
                />
              </div>

              {cartaoSelecionado && valorNumerico > 0 && (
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
                  onChange={(event) => setDataDespesa(event.target.value)}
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
                  onChange={(e) => setEstabelecimento(e.target.value)}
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

                {cartoes.map((cartao) => (
                  <option
                    key={cartao.id}
                    value={`${cartao.responsavel} — ${cartao.departamento}`}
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
                onChange={(event) => setFinalidade(event.target.value)}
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

            <Comprovante onChange={setComprovante} />
          </div>

          <div className={styles.avisoRegistro}>
            <div className={styles.informacaoHorario}>
              <Clock3 size={14} />

              <span>
                Data e hora do lançamento serão registradas automaticamente pelo
                sistema no fuso GMT-3.
              </span>
            </div>

            <div className={styles.informacaoUsuario}>
              <LockKeyhole size={14} />

              <span>
                <strong>Lançado por:</strong> {usuario?.nome ?? "Não identificado"} (sessão segura)
              </span>
            </div>
          </div>

          {mensagemValidacao && (
            <small className={styles.mensagemErro}>{mensagemValidacao}</small>
          )}

          <div className={styles.acoesFormulario}>
            <button type="button" className={styles.botaoCancelar}>
              Cancelar
            </button>

            <button
              type="button"
              className={styles.botaoCadastrar}
              onClick={enviarLancamento}
              disabled={salvando}
            >
              <CheckCircle2 size={14} />

              {salvando ? "Cadastrando..." : "Cadastrar gasto"}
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
