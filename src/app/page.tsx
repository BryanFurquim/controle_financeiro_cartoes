"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Landmark,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import styles from "../styles/page.module.css";

export default function Login() {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [lembrarAcesso, setLembrarAcesso] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const [carregando, setCarregando] = useState(false);

  const router = useRouter();

  async function entrar() {
    if (carregando) return;

    setErroLogin("");
    setCarregando(true);

    try {
      const resposta = await fetch(
        "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/login.php",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            senha,
            lembrarAcesso,
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok || !dados.sucesso) {
        setErroLogin(
          dados.erro || "Não foi possível realizar o login."
        );

        return;
      }

      router.replace("/dashboard");
    } catch {
      setErroLogin(
        "Não foi possível conectar ao servidor."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <section className={styles.loginCard}>
        <header className={styles.loginHeader}>
          <div className={styles.logo}>
            <Landmark size={25} />
          </div>

          <span className={styles.titulo}>
            <span className={styles.greenDot} />
            PORTAL CORPORATIVO
          </span>

          <h1>Sistema de Controle de Gastos</h1>

          <p>Acesso restrito a colaboradores autorizados</p>
        </header>

        <form
          className={styles.formulario}
          onSubmit={(evento) => {
            evento.preventDefault();
            entrar();
          }}
        >
          <div className={styles.tituloInput}>
            <label htmlFor="email">E-mail Corporativo</label>
          </div>

          <div className={styles.input}>
            <Mail size={20} />

            <input
              id="email"
              type="email"
              placeholder="exemplo@empresa.com.br"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className={styles.tituloInput}>
            <label htmlFor="senha">Credencial / Senha</label>
          </div>

          <div className={styles.input}>
            <LockKeyhole size={22} />

            <input
              id="senha"
              type={mostrarSenha ? "text" : "password"}
              placeholder="••••••••••"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className={styles.password}
              onClick={() => setMostrarSenha(!mostrarSenha)}
              aria-label={
                mostrarSenha ? "Ocultar senha" : "Mostrar senha"
              }
            >
              {mostrarSenha ? (
                <EyeOff size={16} />
              ) : (
                <Eye size={16} />
              )}
            </button>
          </div>

          <label className={styles.salvarAcesso}>
            <input
              type="checkbox"
              checked={lembrarAcesso}
              onChange={(evento) =>
                setLembrarAcesso(evento.target.checked)
              }
            />

            Lembrar acesso neste computador
          </label>

          {erroLogin && (
            <p className={styles.erroLogin} role="alert">
              {erroLogin}
            </p>
          )}

          <button
            type="submit"
            className={styles.btnEntrar}
            disabled={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}

            <LogIn size={16} />
          </button>
        </form>

        <p className={styles.recuperarSenha}>
          Esqueceu sua senha? Contate o Administrador
        </p>

        <footer className={styles.protocolo}>
          <ShieldCheck size={15} />

          <span>Acesso restrito e autenticado</span>
        </footer>
      </section>

      <p className={styles.footer}>
        Ambiente Corporativo Seguro • Gestão Interna de Despesas
        • Versão 2.4.0
      </p>
    </main>
  );
}