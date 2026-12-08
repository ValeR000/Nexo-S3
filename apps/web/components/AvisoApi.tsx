"use client";

import Link from "next/link";
import { describirError, esErrorHttp, tipoDeFallo } from "../lib/http";

type Props = {
  error: unknown;
  // Qué se intentaba hacer, para el texto: «cargar tus equipos», «guardar los cambios»…
  accion: string;
  onReintentar?: () => void;
  // Para un 404: el recurso ya no existe o es de otra cuenta; se vuelve a consultar la lista.
  onRefrescar?: () => void;
};

// Aviso de error de los servicios REST (paso 18). Muestra el mensaje de la API y la salida que tiene sentido
// para cada estado HTTP (ver tipoDeFallo en lib/http.ts).
export function AvisoApi({ error, accion, onReintentar, onRefrescar }: Props) {
  const tipo = tipoDeFallo(error);
  const mensajeApi = esErrorHttp(error) ? error.mensaje : describirError(error);
  return (
    <div role="alert">
      {tipo === "datos" && (
        <p>
          No se pudo {accion}: revisa los datos. La API dice: «{mensajeApi}».
        </p>
      )}
      {tipo === "sesion" && (
        <p>
          No se pudo {accion}: la API respondió 401 («{mensajeApi}»). <Link href="/ingresar">Ir a ingresar</Link>
        </p>
      )}
      {tipo === "permiso" && (
        <p>
          No se pudo {accion}: tu cuenta no tiene permiso («{mensajeApi}»).
        </p>
      )}
      {tipo === "no-disponible" && (
        <p>
          No disponible: el recurso no existe o pertenece a otra cuenta («{mensajeApi}»).{" "}
          {onRefrescar && (
            <button type="button" onClick={onRefrescar}>
              Actualizar la lista
            </button>
          )}
        </p>
      )}
      {tipo === "conflicto" && (
        <p>
          No se pudo {accion}: hay un conflicto. La API dice: «{mensajeApi}».
        </p>
      )}
      {(tipo === "reintentable" || tipo === "otro") && (
        <p>
          No se pudo {accion}. {describirError(error)}{" "}
          {tipo === "reintentable" && onReintentar && (
            <button type="button" onClick={onReintentar}>
              Reintentar
            </button>
          )}
        </p>
      )}
    </div>
  );
}
