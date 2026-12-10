"use client";

import { useState } from "react";
import { validarComprovante } from "../lib/validarComprovante";
import styles from "../styles/comprovante.module.css";
import {
    CloudUpload,
    FileText,
    CheckCircle2,
    Trash2,
    Eye,
    EyeOff,
    ExternalLink
} from "lucide-react";

type ComprovanteProps = {
    onChange: (arquivo: File | null) => void;
    comprovanteAtual?: string | null;
};

export default function Comprovante({
    onChange,
    comprovanteAtual
}: ComprovanteProps) {

    const [arquivo, setArquivo] = useState<File | null>(null);
    const [erro, setErro] = useState("");
    const [arrastando, setArrastando] = useState(false);
    const [mostrarInfos, setMostrarInfos] = useState(false);

    function selecionarArquivo(arquivoSelecionado: File) {

        const mensagemErro = validarComprovante(arquivoSelecionado);

        if (mensagemErro) {
            setErro(mensagemErro);
            setArquivo(null);
            onChange(null);
            return;
        }

        setErro("");
        setArquivo(arquivoSelecionado);
        setMostrarInfos(true);
        onChange(arquivoSelecionado);
    }

    function removerArquivo() {
        setArquivo(null);
        setErro("");
        setMostrarInfos(true);
        onChange(null);
    }

    function soltarArquivo(evento: React.DragEvent<HTMLDivElement>) {

        evento.preventDefault();

        const arquivoSelecionado = evento.dataTransfer.files[0];

        if (arquivoSelecionado) {
            selecionarArquivo(arquivoSelecionado);
        }
    }

    return (
        <>
            <div
                className={`${styles.areaUpload} ${arrastando ? styles.arrastando : ""}`}
                onDrop={(evento) => {
                    soltarArquivo(evento);
                    setArrastando(false);
                }}
                onDragOver={(evento) => {
                    evento.preventDefault();
                    setArrastando(true);
                }}
                onDragLeave={() => setArrastando(false)}
            >
                <input
                    id="arquivoComprovante"
                    className={styles.inputArquivo}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onClick={(evento) => {
                        evento.currentTarget.value = "";
                    }}
                    onChange={(evento) => {
                        const arquivoSelecionado = evento.target.files?.[0];

                        if (arquivoSelecionado) {
                            selecionarArquivo(arquivoSelecionado);
                        }
                    }}
                />

                <div className={styles.iconeUpload}>
                    <CloudUpload size={22} />
                </div>

                <strong>
                    {comprovanteAtual
                        ? "Arraste um novo comprovante ou "
                        : "Arraste e solte o comprovante aqui ou "}

                    <label
                        htmlFor="arquivoComprovante"
                        className={styles.selecionarArquivo}
                    >
                        clique para selecionar do computador
                    </label>
                </strong>

                <small>
                    Formatos permitidos: PDF, JPG e PNG
                    (tamanho máximo 10MB)
                </small>
            </div>

            {(arquivo || comprovanteAtual) && (
                <div className={styles.arquivoAnexado}>

                    <div className={styles.iconeArquivo}>
                        <FileText size={20} />
                    </div>

                    <div className={styles.dadosArquivo}>

                        <div className={styles.nomeArquivo}>

                            <strong>
                                {mostrarInfos
                                    ? arquivo?.name || "Comprovante atual"
                                    : "••••••••••••••••"}
                            </strong>

                            <span className={styles.statusArquivo}>
                                <CheckCircle2 size={10} />

                                {arquivo
                                    ? "Anexado com sucesso"
                                    : "Comprovante já cadastrado"}
                            </span>

                        </div>

                        <small>
                            {arquivo
                                ? mostrarInfos
                                    ? `${(arquivo.size / (1024 * 1024)).toFixed(2)} MB`
                                    : "••••"
                                : "Arquivo armazenado no sistema"}
                        </small>

                    </div>

                    <div className={styles.acoesArquivo}>

                        <button
                            className={styles.ver}
                            type="button"
                            onClick={() => setMostrarInfos(!mostrarInfos)}
                        >
                            {mostrarInfos
                                ? <Eye size={16} />
                                : <EyeOff size={16} />}
                        </button>

                        {!arquivo && comprovanteAtual && (
                            <a
                                className={styles.ver}
                                href={`http://localhost/controle_financeiro/controle_financeiro_cartoes/php/comprovantes/${encodeURIComponent(comprovanteAtual)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Abrir comprovante atual"
                            >
                                <ExternalLink size={16} />
                            </a>
                        )}

                        {arquivo && (
                            <button
                                className={styles.excluir}
                                type="button"
                                onClick={removerArquivo}
                            >
                                <Trash2 size={16} />
                            </button>
                        )}

                    </div>
                </div>
            )}

            {erro && <p>{erro}</p>}
        </>
    );
}