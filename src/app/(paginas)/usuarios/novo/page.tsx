"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  ChevronRight,
  Users,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useState } from "react";
import styles from "../../../../styles/lancamentos.module.css";
import { validarUsuario } from "@/src/lib/validarUsuario";
import { useRouter } from "next/navigation";
import FotoPerfil from "../../../../components/FotoPerfil";

export default function NovoUsuario() {
  const [nome, setNome] = useState("");
  const [setor, setSetor] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  const router = useRouter();

  const [cadastrando, setCadastrando] = useState(false);

  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);

  async function cadastrarUsuario() {
    const erro = validarUsuario({
      nome,
      setor,
      email,
      senha,
      confirmarSenha,
      fotoPerfil,
    });

    if (erro !== null) {
      alert(erro);
      return;
    }

    const dados = new FormData();

    dados.append("nome", nome.trim());
    dados.append("setor", setor.trim());
    dados.append("email", email.trim());
    dados.append("senha", senha);

    if (fotoPerfil) {
      dados.append("fotoPerfil", fotoPerfil);
    }

    setCadastrando(true);

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/cadastrarUsuario.php",
        {
          method: "POST",
          credentials: "include",
          body: dados,
        },
      );

      const resultado = await resposta.json();

      if (!resposta.ok) {
        alert(resultado.erro ?? "Não foi possível cadastrar o usuário.");
        return;
      }

      setSenha("");
      setConfirmarSenha("");

      alert("Usuário cadastrado com sucesso!");

      router.push("/usuarios");
    } catch (erro) {
      console.error("Erro ao cadastrar usuário:", erro);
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

        <Link href="/usuarios">
          <Users size={14} />
          Administração de Usuários
        </Link>

        <ChevronRight size={13} />

        <span className={styles.caminhoAtual}>Novo Usuário</span>
      </nav>

      <div className={styles.conteudoLancamento}>
        <div className={styles.topoFormulario}>
          <div>
            <span className={styles.identificacao}>ADMINISTRAÇÃO</span>

            <h1>Novo Usuário</h1>
          </div>
        </div>

        <div className={styles.formulario}>
          <FotoPerfil fotoPerfil={fotoPerfil} setFotoPerfil={setFotoPerfil} />

          <div className={styles.caixa}>
            <label htmlFor="nome">
              Nome completo <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                id="nome"
                type="text"
                placeholder="Nome completo do usuário"
                maxLength={100}
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.caixa}>
            <label htmlFor="setor">
              Setor <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                id="setor"
                type="text"
                placeholder="Informe o setor do usuário"
                maxLength={100}
                value={setor}
                onChange={(evento) => setSetor(evento.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.caixa}>
            <label htmlFor="email">
              E-mail <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                id="email"
                type="email"
                placeholder="usuario@empresa.com.br"
                maxLength={255}
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.caixa}>
            <label htmlFor="senha">
              Senha <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                id="senha"
                type={mostrarSenha ? "text" : "password"}
                placeholder="Digite a senha"
                autoComplete="new-password"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                required
              />

              <button
                type="button"
                className={styles.botaoVisibilidadeSenha}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                onClick={() => setMostrarSenha(!mostrarSenha)}
              >
                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className={styles.caixa}>
            <label htmlFor="confirmarSenha">
              Confirmar senha <span>*</span>
            </label>

            <div className={styles.caixaInput}>
              <input
                id="confirmarSenha"
                type={mostrarConfirmarSenha ? "text" : "password"}
                placeholder="Digite novamente a senha"
                autoComplete="new-password"
                value={confirmarSenha}
                onChange={(evento) => setConfirmarSenha(evento.target.value)}
                required
              />

              <button
                type="button"
                className={styles.botaoVisibilidadeSenha}
                aria-label={
                  mostrarConfirmarSenha
                    ? "Ocultar confirmação de senha"
                    : "Mostrar confirmação de senha"
                }
                onClick={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
              >
                {mostrarConfirmarSenha ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className={styles.acoesFormulario}>
            <Link href="/usuarios" className={styles.botaoCancelar}>
              Cancelar
            </Link>

            <button
              type="button"
              className={styles.botaoCadastrar}
              onClick={cadastrarUsuario}
              disabled={cadastrando}
            >
              <CheckCircle2 size={14} />
              Cadastrar usuário
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
