import { z } from "zod";

// Clave de localStorage del borrador; va junto a la del equipo (nexo-equipo).
export const CLAVE_BORRADOR = "nexo-borrador";

// FormData entrega cada campo como string, File o null (si el campo no existe): todo se valida igual.
const esquemaBorrador = z.object({
  nombre: z
    .string({ error: "El nombre debe ser texto" })
    .trim()
    .min(1, "El nombre del equipo es obligatorio")
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(40, "El nombre puede tener como máximo 40 caracteres"),
  nota: z
    .string({ error: "La nota debe ser texto" })
    .trim()
    .max(200, "La nota puede tener como máximo 200 caracteres"),
});

export type Borrador = z.infer<typeof esquemaBorrador>;
export type ErroresBorrador = { nombre?: string; nota?: string };
export type ResultadoBorrador = { ok: true; borrador: Borrador } | { ok: false; errores: ErroresBorrador };

// Recibe los datos del formulario «Guardar borrador del equipo» y devuelve el borrador o un error por campo.
export function validarBorrador(datos: FormData): ResultadoBorrador {
  const resultado = esquemaBorrador.safeParse({
    nombre: datos.get("nombre") ?? "",
    nota: datos.get("nota") ?? "",
  });
  if (resultado.success) return { ok: true, borrador: resultado.data };
  const errores: ErroresBorrador = {};
  for (const problema of resultado.error.issues) {
    const campo = problema.path[0];
    if ((campo === "nombre" || campo === "nota") && !errores[campo]) errores[campo] = problema.message;
  }
  return { ok: false, errores };
}

// Lo guardado en localStorage es externo: se valida con el mismo esquema; si no es válido, no hay borrador.
export function leerBorradorGuardado(texto: string | null): Borrador | null {
  if (texto === null) return null;
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return null;
  }
  const resultado = esquemaBorrador.safeParse(datos);
  return resultado.success ? resultado.data : null;
}
