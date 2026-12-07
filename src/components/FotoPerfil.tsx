"use client";

import { useEffect, useState } from "react";
import { UserRound, Upload, Trash2 } from "lucide-react";
import styles from "../styles/fotoPerfil.module.css";

type FotoPerfilProps = {
  fotoPerfil: File | null;
  setFotoPerfil: (foto: File | null) => void;
  fotoAtual?: string | null;
  removerFotoAtual?: () => void;
};

export default function FotoPerfil({
  fotoPerfil,
  setFotoPerfil,
  fotoAtual,
  removerFotoAtual,
}: FotoPerfilProps) {

  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!fotoPerfil) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(fotoPerfil);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [fotoPerfil]);

  const imagemExibida = preview || fotoAtual ;

  return (
    <div className={styles.container}>
      <div className={styles.avatar}>
        {imagemExibida ? (
          <img src={imagemExibida} alt="Foto de perfil" />
        ) : (
          <UserRound size={40} />
        )}      
      </div>

      <div className={styles.informacoes}>
        <strong>Foto de perfil</strong>

        <p>JPG, PNG ou WebP. Até 2 MB.</p>

        <div className={styles.acoes}>
          <label className={styles.botaoUpload}>
            <Upload size={15} />
            Selecionar imagem

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(evento) => {
                const arquivo = evento.target.files?.[0];

                if (arquivo) {
                  setFotoPerfil(arquivo);
                }

                evento.target.value = "";
              }}
            />
          </label>

          {(fotoPerfil || fotoAtual) && (
            <button
              type="button"
              className={styles.botaoRemover}
              onClick={() => { 
                setFotoPerfil(null);
                removerFotoAtual?.()
              
              }}
            >
              <Trash2 size={15} />
              Remover
            </button>
          )}
        </div>
      </div>
    </div>
  );
}