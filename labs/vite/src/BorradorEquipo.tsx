import { useState } from "react";
import { CLAVE_BORRADOR, leerBorradorGuardado, validarBorrador, type Borrador, type ErroresBorrador } from "../../../packages/dominio/borrador";
import { Formulario } from "./ui/Formulario";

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

// Lógica del borrador del equipo. La API v1 es de solo lectura: el borrador se guarda en este navegador.
// La parte visual (campos, errores ligados y aviso) está en ui/Formulario.
export function BorradorEquipo() {
  const [guardado, setGuardado] = useState<Borrador | null>(() => leerBorradorGuardado(leerAlmacen()));
  const [errores, setErrores] = useState<ErroresBorrador>({});
  const [exito, setExito] = useState("");
  const enviar = (datos: FormData) => {
    const resultado = validarBorrador(datos);
    if (!resultado.ok) {
      setErrores(resultado.errores);
      setExito("");
      return;
    }
    setErrores({});
    setGuardado(resultado.borrador);
    guardarAlmacen(resultado.borrador);
    setExito("Borrador guardado: «" + resultado.borrador.nombre + "»");
  };
  return <Formulario inicial={guardado} errores={errores} exito={exito} onEnviar={enviar} />;
}
