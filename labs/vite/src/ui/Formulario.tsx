import { useId, type FormEvent } from "react";
import type { Borrador, ErroresBorrador } from "@dominio/borrador";
import { Aviso } from "./Aviso";

type Props = {
  inicial: Borrador | null;
  errores: ErroresBorrador;
  exito: string;
  onEnviar: (datos: FormData) => void;
};

type PropsCampo = {
  id: string;
  nombre: "nombre" | "nota";
  etiqueta: string;
  valorInicial: string;
  error?: string;
  multilinea?: boolean;
};

// Campo con su <label> y su error ligado: aria-invalid marca el campo y aria-describedby apunta al mensaje,
// así el lector de pantalla lee el error al llegar al campo.
function Campo({ id, nombre, etiqueta, valorInicial, error, multilinea }: PropsCampo) {
  const idError = id + "-error";
  const aria = { "aria-invalid": error ? true : undefined, "aria-describedby": error ? idError : undefined };
  return (
    <div>
      <label htmlFor={id}>{etiqueta}</label>
      {multilinea ? (
        <textarea id={id} name={nombre} defaultValue={valorInicial} rows={3} {...aria} />
      ) : (
        <input id={id} name={nombre} defaultValue={valorInicial} {...aria} />
      )}
      {error && (
        <p id={idError} className="error-campo">
          {error}
        </p>
      )}
    </div>
  );
}

// Formulario «Guardar borrador del equipo». Solo pinta; quien lo usa lee el FormData y lo valida.
// noValidate desactiva la validación del navegador para que los mensajes vengan siempre de Zod.
export function Formulario({ inicial, errores, exito, onEnviar }: Props) {
  const id = useId();
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    onEnviar(new FormData(evento.currentTarget));
  };
  return (
    <form onSubmit={enviar} noValidate aria-labelledby={id + "-titulo"}>
      <h3 id={id + "-titulo"}>Guardar borrador del equipo</h3>
      <Campo
        id={id + "-nombre"}
        nombre="nombre"
        etiqueta="Nombre del equipo"
        valorInicial={inicial?.nombre ?? ""}
        error={errores.nombre}
      />
      <Campo
        id={id + "-nota"}
        nombre="nota"
        etiqueta="Nota (opcional)"
        valorInicial={inicial?.nota ?? ""}
        error={errores.nota}
        multilinea
      />
      <div className="acciones">
        <button type="submit">Guardar borrador</button>
      </div>
      <Aviso variante="exito">{exito}</Aviso>
    </form>
  );
}
