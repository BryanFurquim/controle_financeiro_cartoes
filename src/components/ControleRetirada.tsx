"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft, X } from "lucide-react";
import { type Cartao } from "../types/cartao";
import { type Usuario } from "../types/usuario";
import styles from "../styles/detalhesCartao.module.css";

type Props = {
  cartao: Cartao;
};

export default function ControleRetirada({ cartao }: Props) {
  const router = useRouter();

  const [modalAberto, setModalAberto] = useState(false);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState("");
  const [carregandoUsuarios, setCarregandoUsuarios] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");

  const api = "http://localhost/controle_financeiro/controle_financeiro_cartoes/php";

  async function buscarUsuarios() {
    setCarregandoUsuarios(true);

    try {
      const resposta = await fetch(`${api}/listarUsuarios.php`, {
        cache: "no-store",
        credentials: "include",
      });

      if (!resposta.ok) {
        throw new Error("Erro ao buscar usuários.");
      }

      const dados = await resposta.json();

      setUsuarios(dados);
    } catch {
      setErro("Não foi possível carregar os usuários.");
    } finally {
      setCarregandoUsuarios(false);
    }
  }

  function abrirModal() {
    setErro("");
    setUsuarioSelecionado("");
    setModalAberto(true);

    if (!cartao.emUso) {
      buscarUsuarios();
    }
  }

  function fecharModal() {
    if (processando) return;

    setModalAberto(false);
    setErro("");
    setUsuarioSelecionado("");
  }

  async function registrarRetirada() {
    if (!usuarioSelecionado) {
      setErro("Selecione o usuário que está retirando o cartão.");
      return;
    }

    const dados = new FormData();

    dados.append("cartao_id", cartao.id);
    dados.append("usuario_id", usuarioSelecionado);

    await enviarRequisicao("registrarRetirada.php", dados);
  }

  async function registrarDevolucao() {
    if (!cartao.retiradaId) {
      setErro("Nenhuma retirada ativa foi encontrada.");
      return;
    }

    const dados = new FormData();

    dados.append("cartao_id", cartao.id);
    dados.append("retirada_id", String(cartao.retiradaId));

    await enviarRequisicao("registrarDevolucao.php", dados);
  }

  async function enviarRequisicao(
    endpoint: string,
    dados: FormData
  ) {
    if (processando) return;

    setProcessando(true);
    setErro("");

    try {
      const resposta = await fetch(`${api}/${endpoint}`, {
        method: "POST",
        credentials: "include",
        body: dados,
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        setErro(resultado.erro || "Não foi possível concluir a operação.");

        if (resposta.status === 409) {
          router.refresh();
        }

        return;
      }

      alert(resultado.mensagem);

      setModalAberto(false);
      setUsuarioSelecionado("");

      router.refresh();
    } catch {
      setErro("Erro de comunicação com o servidor.");
    } finally {
      setProcessando(false);
    }
  }

  return (
    <>
      <button
        className={styles.botao}
        onClick={abrirModal}
        disabled={processando}
      >
        <ArrowRightLeft size={13} />

        {cartao.emUso
          ? "Registrar devolução"
          : "Registrar retirada"}
      </button>

      {modalAberto && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.modalRetirada}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tituloModalRetirada"
          >
            <div className={styles.modalCabecalho}>
              <h2 id="tituloModalRetirada">
                {cartao.emUso
                  ? "Registrar devolução"
                  : "Registrar retirada"}
              </h2>

              <button
                type="button"
                className={styles.fecharModal}
                onClick={fecharModal}
                disabled={processando}
                aria-label="Fechar modal"
              >
                <X size={20} />
              </button>
            </div>

            <p className={styles.modalDescricao}>
              Cartão final {cartao.final}
            </p>

            {cartao.emUso ? (
              <div className={styles.modalConteudo}>
                <p>
                  Retirado por:{" "}
                  <strong>
                    {cartao.retiradoPor || "Não identificado"}
                  </strong>
                </p>

                <p>
                  Confirma a devolução deste cartão à tesouraria?
                </p>
              </div>
            ) : (
              <div className={styles.modalConteudo}>
                <label htmlFor="usuarioRetirada">
                  Usuário responsável pela retirada
                </label>

                <select
                  id="usuarioRetirada"
                  className={styles.modalSelect}
                  value={usuarioSelecionado}
                  onChange={(e) =>
                    setUsuarioSelecionado(e.target.value)
                  }
                  disabled={carregandoUsuarios || processando}
                >
                  <option value="">
                    {carregandoUsuarios
                      ? "Carregando usuários..."
                      : "Selecione um usuário"}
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

                {!carregandoUsuarios &&
                  usuarios.length === 0 &&
                  !erro && (
                    <p>Nenhum usuário cadastrado.</p>
                  )}
              </div>
            )}

            {erro && (
              <p className={styles.modalErro} role="alert">
                {erro}
              </p>
            )}

            <div className={styles.modalAcoes}>
              <button
                className={styles.botaoCancelar}
                onClick={fecharModal}
                disabled={processando}
              >
                Cancelar
              </button>

              <button
                className={styles.botaoConfirmar}
                onClick={
                  cartao.emUso
                    ? registrarDevolucao
                    : registrarRetirada
                }
                disabled={
                  processando ||
                  (!cartao.emUso &&
                    (carregandoUsuarios || !usuarioSelecionado))
                }
              >
                {processando
                  ? "Processando..."
                  : cartao.emUso
                    ? "Confirmar devolução"
                    : "Confirmar retirada"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}