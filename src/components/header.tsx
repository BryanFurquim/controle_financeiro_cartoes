
"use client";

import { Building2, Bell, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "../styles/header.module.css";
import {
  buscarUsuarioAutenticado,
  type UsuarioAutenticado,
} from "../lib/buscarUsuarioAutenticado";

export default function Header() {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroFoto, setErroFoto] = useState(false);

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const dados = await buscarUsuarioAutenticado();

        setUsuario(dados);
      } catch (erro) {
        console.error("Erro ao identificar usuário:", erro);
      } finally {
        setCarregando(false);
      }
    }

    carregarUsuario();
  }, []);

  const iniciais = usuario
    ? usuario.nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((nome) => nome.charAt(0))
        .join("")
        .toUpperCase()
    : "";

  return (
    <header className={styles.header}>
      <div className={styles.empresa}>
        <Building2 size={22} />

        <div className={styles.nomeEmpresa}>
          <span className={styles.label}>Unidade / Empresa</span>
          <strong>Matriz São Paulo</strong>
        </div>
      </div>

      <div className={styles.acoesHeader}>
        <div className={styles.notificacoes}>
          <Bell size={18} />
          <span className={styles.pontoNotificacao} />
        </div>

        <div className={styles.usuario}>
          <div className={styles.perfil}>
            {usuario?.fotoPerfil && !erroFoto ? (
              <img
                src={`http://localhost/controle_financeiro/controle_financeiro_cartoes/php/fotosPerfil/${encodeURIComponent(usuario.fotoPerfil)}`}
                alt={`Foto de ${usuario.nome}`}
                className={styles.fotoPerfil}
                onError={() => setErroFoto(true)}
              />
            ) : iniciais ? (
              iniciais
            ) : (
              <UserRound size={20} />
            )}
          </div>

          <div className={styles.userInfo}>
            <strong>
              {carregando
                ? "Carregando..."
                : usuario?.nome ?? "Usuário não identificado"}
            </strong>

            <span className={styles.setor}>
              {carregando
                ? "Aguarde"
                : usuario?.setor || "Setor não informado"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
