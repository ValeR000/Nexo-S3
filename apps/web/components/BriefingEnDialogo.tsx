"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import type { Mision } from "@dominio/tipos";
import { BriefingMision } from "./BriefingMision";

type Props = { misionId: number; catalogo: Mision | undefined };

// Briefing en un diálogo accesible (paso 29, antes un <Pendiente> del paso 12), con el <dialog> nativo como
// ConfirmarDialogo: showModal() bloquea el resto de la página y encierra el foco, Esc lo cierra (evento "cancel") y
// al cerrar el foco vuelve al botón que lo abrió. El briefing se monta al abrir: la consulta GraphQL se hace entonces.
export function BriefingEnDialogo({ misionId, catalogo }: Props) {
  const [abierto, setAbierto] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (abierto && !elemento.open) {
      elemento.showModal();
    } else if (!abierto && elemento.open) {
      elemento.close();
      boton.current?.focus();
    }
  }, [abierto]);

  const alCancelar = (evento: SyntheticEvent<HTMLDialogElement>) => {
    evento.preventDefault();
    setAbierto(false);
  };

  return (
    <>
      <button type="button" ref={boton} onClick={() => setAbierto(true)} aria-haspopup="dialog">
        Ver briefing de la misión
      </button>
      <dialog ref={dialogo} aria-label="Briefing de la misión" onCancel={alCancelar}>
        {abierto && <BriefingMision misionId={misionId} catalogo={catalogo} />}
        <button type="button" onClick={() => setAbierto(false)}>
          Cerrar
        </button>
      </dialog>
    </>
  );
}
