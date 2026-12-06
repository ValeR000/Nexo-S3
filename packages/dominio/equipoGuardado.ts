import { z } from "zod";

// Clave de localStorage donde se guardan los IDs del equipo.
export const CLAVE_EQUIPO = "nexo-equipo";

// Lo guardado es externo (el usuario o otra versión de la app pudo escribir cualquier cosa):
// solo se acepta una lista de hasta 4 IDs enteros positivos y sin repetidos.
const esquemaIdsEquipo = z
  .array(z.number().int().positive())
  .max(4)
  .refine((ids) => new Set(ids).size === ids.length, "IDs repetidos");

// Recibe el texto crudo de localStorage (o null si no hay nada) y devuelve los IDs, o [] si no es válido.
export function leerEquipoGuardado(texto: string | null): number[] {
  if (texto === null) return [];
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return [];
  }
  const resultado = esquemaIdsEquipo.safeParse(datos);
  return resultado.success ? resultado.data : [];
}

// Texto que se guarda para un equipo; null significa "borrar la clave" (equipo vacío).
export function serializarEquipo(ids: number[]): string | null {
  return ids.length === 0 ? null : JSON.stringify(ids);
}
