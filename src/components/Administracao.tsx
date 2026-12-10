
"use client";

import { type ReactNode, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import {
  CreditCard,
  Shapes,
  UsersRound,
} from "lucide-react";

import styles from "../styles/cartoes.module.css";

import { buscarCartoes } from "../lib/buscarCartoes";
import { buscarCategorias } from "../lib/buscarCategorias";
import { buscarUsuarios } from "../lib/buscarUsuarios";

type AdministracaoProps = {
  children: ReactNode;
};

export default function Administracao({
  children,
}: AdministracaoProps) {
  const pathname = usePathname();

  const [totalCartoes, setTotalCartoes] =
    useState<number | null>(null);

  const [totalCategorias, setTotalCategorias] =
    useState<number | null>(null);

  const [totalUsuarios, setTotalUsuarios] =
    useState<number | null>(null);

  useEffect(() => {
    let ativo = true;
    let ultimaConsulta = 0;

    async function buscarTotais() {
      const consultaAtual = ++ultimaConsulta;

      const [cartoes, categorias, usuarios] =
        await Promise.allSettled([
          buscarCartoes(),
          buscarCategorias(),
          buscarUsuarios(),
        ]);

      if (!ativo || consultaAtual !== ultimaConsulta) {
        return;
      }

      if (cartoes.status === "fulfilled") {
        setTotalCartoes(cartoes.value.length);
      } else {
        setTotalCartoes(null);

        console.error(
          "Erro ao buscar total de cartões:",
          cartoes.reason,
        );
      }

      if (categorias.status === "fulfilled") {
        setTotalCategorias(categorias.value.length);
      } else {
        setTotalCategorias(null);

        console.error(
          "Erro ao buscar total de categorias:",
          categorias.reason,
        );
      }

      if (usuarios.status === "fulfilled") {
        setTotalUsuarios(usuarios.value.length);
      } else {
        setTotalUsuarios(null);

        console.error(
          "Erro ao buscar total de usuários:",
          usuarios.reason,
        );
      }
    }

    buscarTotais();

    window.addEventListener(
      "atualizarAdministracao",
      buscarTotais,
    );

    return () => {
      ativo = false;

      window.removeEventListener(
        "atualizarAdministracao",
        buscarTotais,
      );
    };
  }, [pathname]);

  const paginaAtual = pathname.startsWith("/cartoes")
    ? "Cartões"
    : pathname.startsWith("/categorias")
      ? "Categoria de gastos"
      : "Usuários do sistema";

  return (
    <div className={styles.pagina}>
      <header className={styles.topoPagina}>
        <div className={styles.introducao}>
          <div className={styles.pgAtual}>
            <span>CONTROLE INTERNO</span>

            <span className={styles.separador}>/</span>

            <span>ADMINISTRAÇÃO</span>

            <span className={styles.separador}>/</span>

            <span>{paginaAtual.toUpperCase()}</span>
          </div>

          <h1>Painel de Administração</h1>

          <p>
            Gerenciamento de cartões corporativos,
            categorias de despesas e usuários autorizados
          </p>
        </div>

        <div className={styles.statusHeader}>
          <div className={styles.infoAuditoria}>
            <span className={styles.auditoria}>
              <span className={styles.pontoVerde}></span>

              Auditoria Ativa
            </span>

            <span className={styles.sincronizacao}>
              Última sincronização:{" "}
              <strong>Hoje 14:51</strong>
            </span>
          </div>
        </div>
      </header>

      <nav className={styles.abas}>
        <Link
          href="/cartoes"
          className={`${styles.aba} ${
            pathname === "/cartoes"
              ? styles.abaAtiva
              : ""
          }`}
        >
          <CreditCard size={15} />

          <span>Cartões</span>

          <span className={styles.contador}>
            {totalCartoes ?? "—"}
          </span>
        </Link>

        <Link
          href="/categorias"
          className={`${styles.aba} ${
            pathname.startsWith("/categorias")
              ? styles.abaAtiva
              : ""
          }`}
        >
          <Shapes size={15} />

          <span>Categoria de gastos</span>

          <span className={styles.contador}>
            {totalCategorias ?? "—"}
          </span>
        </Link>

        <Link
          href="/usuarios"
          className={`${styles.aba} ${
            pathname === "/usuarios"
              ? styles.abaAtiva
              : ""
          }`}
        >
          <UsersRound size={15} />

          <span>Usuários do sistema</span>

          <span className={styles.contador}>
            {totalUsuarios ?? "—"}
          </span>
        </Link>
      </nav>

      <main>{children}</main>
    </div>
  );
}
