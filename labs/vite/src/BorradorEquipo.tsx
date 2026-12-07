import { useState, type FormEvent } from "react";
import { CLAVE_BORRADOR, leerBorradorGuardado, validarBorrador, type Borrador, type ErroresBorrador } from "../../../packages/dominio/borrador";

// localStorage puede lanzar (bloqueado o lleno): en ese caso el borrador solo queda en el estado.
function leerAlmacen(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_BORRADOR);
  } catch {
    return null;
  }
}

function guardarAlmacen(borrador: Borrador) {
  try {
    window.localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(borrador));
  } catch {
    // Sin almacenamiento disponible: el borrador sigue en memoria.
  }
}

// Formulario «Guardar borrador del equipo». La API v1 es de solo lectura: el borrador se guarda en este navegador.
// noValidate desactiva la validación del navegador para que mande Zod y los mensajes sean siempre los mismos.
export function BorradorEquipo() {
  const [guardado, setGuardado] = useState<Borrador | null>(() => leerBorradorGuardado(leerAlmacen()));
  const [errores, setErrores] = useState<ErroresBorrador>({});
  const [aviso, setAviso] = useState("");
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const resultado = validarBorrador(new FormData(evento.currentTarget));
    if (!resultado.ok) {
      setErrores(resultado.errores);
      setAviso("");
      return;
    }
    setErrores({});
    setGuardado(resultado.borrador);
    guardarAlmacen(resultado.borrador);
    setAviso("Borrador guardado: «" + resultado.borrador.nombre + "»");
  };
  return <form onSubmit={enviar} noValidate aria-labelledby="titulo-borrador">
    <h3 id="titulo-borrador">Guardar borrador del equipo</h3>
    <label htmlFor="borrador-nombre">Nombre del equipo</label>
    <input id="borrador-nombre" name="nombre" defaultValue={guardado?.nombre ?? ""}
      aria-invalid={errores.nombre ? true : undefined} aria-describedby={errores.nombre ? "error-borrador-nombre" : undefined} />
    {errores.nombre && <p id="error-borrador-nombre" className="error">{errores.nombre}</p>}
    <label htmlFor="borrador-nota">Nota (opcional)</label>
    <textarea id="borrador-nota" name="nota" defaultValue={guardado?.nota ?? ""}
      aria-invalid={errores.nota ? true : undefined} aria-describedby={errores.nota ? "error-borrador-nota" : undefined} />
    {errores.nota && <p id="error-borrador-nota" className="error">{errores.nota}</p>}
    <button type="submit">Guardar borrador</button>
    <p role="status">{aviso}</p>
  </form>;
}
