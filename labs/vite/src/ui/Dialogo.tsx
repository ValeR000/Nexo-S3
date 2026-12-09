import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from "react";

type Props = {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
};

// Diálogo modal con el elemento nativo <dialog>: showModal() bloquea el resto de la página,
// encierra el foco dentro y pinta el ::backdrop. El estado (abierto) lo controla el padre.
export function Dialogo({ abierto, titulo, onCerrar, children }: Props) {
  const idTitulo = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  // Elemento que tenía el foco al abrir (el botón que abrió el diálogo), para devolvérselo al cerrar.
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

  // Esc: el navegador lanza "cancel" en el <dialog> (también con el botón Atrás en Android). Se cancela el cierre
  // nativo y se avisa al padre, para que el cierre siga el mismo camino que el botón, como en ConfirmarDialogo y
  // BriefingEnDialogo. Sin onKeyDown: el <dialog> no es un elemento interactivo (jsx-a11y strict).
  const alCancelar = (evento: SyntheticEvent<HTMLDialogElement>) => {
    evento.preventDefault();
    onCerrar();
  };

  return (
    <dialog ref={dialogo} aria-labelledby={idTitulo} onCancel={alCancelar}>
      <h2 id={idTitulo}>{titulo}</h2>
      {children}
      <div className="acciones">
        <button type="button" onClick={onCerrar}>
          Cerrar
        </button>
      </div>
    </dialog>
  );
}
