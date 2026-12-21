"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { FiltrosLancamentos } from "../lib/filtrosLancamentos";

type FiltrosExtratoContextType = {
    filtrosAplicados: FiltrosLancamentos;
    atualizarFiltros: (filtros: FiltrosLancamentos) => void;
};

const FiltrosExtratoContext =
    createContext<FiltrosExtratoContextType | null>(null);

export function FiltrosExtratoProvider({
    children
}: {
    children: ReactNode;
}) {
    const [filtrosAplicados, setFiltrosAplicados] =
        useState<FiltrosLancamentos>({
            dataInicial: "",
            dataFinal: "",
            categoria: "",
            solicitante: "",
            cartaoId: ""
        });

    function atualizarFiltros(filtros: FiltrosLancamentos) {
        setFiltrosAplicados({ ...filtros });
    }

    return (
        <FiltrosExtratoContext.Provider
            value={{
                filtrosAplicados,
                atualizarFiltros
            }}
        >
            {children}
        </FiltrosExtratoContext.Provider>
    );
}

export function useFiltrosExtrato() {
    return useContext(FiltrosExtratoContext);
}