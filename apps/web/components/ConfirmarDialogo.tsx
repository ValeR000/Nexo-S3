"use client";

import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from "react";

type Props = {
  abierto: boolean;
  titulo: string;
  textoConfirmar: string;
  ocupado?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
  children?: ReactNode;
};

// Confirmación con el <dialog> nativo (paso 18), con la misma idea que el Dialogo del laboratorio:
// showModal() bloquea el resto de la página y encierra el foco; al cerrar, el foco vuelve al botón que lo abrió.
// Esc dispara "cancel", que se trata igual que «Cancelar».
export function ConfirmarDialogo({
  abierto,
  titulo,
  textoConfirmar,
  ocupado,
  onConfirmar,
  onCancelar,
  children,
}: Props) {
  const idTitulo = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const origen = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (abierto && !elemento.open) {
      origen.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      elemento.showModal();
    } else if (!abierto && elemento.open) {
      elemento.close();
      origen.current?.focus();
      origen.current = null;
    }
  }, [abierto]);

  const alCancelar = (evento: SyntheticEvent<HTMLDialogElement>) => {
    evento.preventDefault();
    onCancelar();
  };

  return (
    <dialog ref={dialogo} aria-labelledby={idTitulo} onCancel={alCancelar}>
      <h2 id={idTitulo}>{titulo}</h2>
      {children}
      <button type="button" onClick={onConfirmar} disabled={ocupado}>
        {textoConfirmar}
      </button>{" "}
      <button type="button" onClick={onCancelar}>
        Cancelar
      </button>
    </dialog>
  );
}
