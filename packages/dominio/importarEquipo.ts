import { normalizarIds } from "./normalizarIds";

// Importar una selección de héroes (paso 26) desde un JSON pegado o un archivo .json con { "integrantes": [...] }.
// Es una entrada externa: llega como texto, se interpreta como unknown y los ids pasan por normalizarIds
// (código aprobado). Esta función no toca el formulario «Guardar equipo»: ese sigue validando con Zod y
// mostrando sus propios errores. Aquí solo se decide qué ids se cargan en el planificador y cuáles se descartan.

export const MAXIMO_IMPORTADOS = 4;

export type MotivoDescarte = "id no válido" | "repetido" | "no existe en el catálogo" | "supera el máximo de 4";
export type Descartado = { valor: string; motivo: MotivoDescarte };
export type ResultadoImportacion =
  { ok: true; ids: number[]; descartados: Descartado[] } | { ok: false; error: string };

// Texto legible de un valor descartado: "2" (texto), true, 1.5, NaN…
function mostrar(valor: unknown): string {
  if (typeof valor === "number") return String(valor);
  if (typeof valor === "string") return JSON.stringify(valor);
  if (valor === null || typeof valor === "boolean") return String(valor);
  return JSON.stringify(valor) ?? String(valor);
}

export function interpretarImportacion(texto: string, idsCatalogo: readonly number[]): ResultadoImportacion {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return { ok: false, error: "El texto no es JSON válido." };
  }
  if (typeof datos !== "object" || datos === null || Array.isArray(datos) || !("integrantes" in datos)) {
    return { ok: false, error: "El JSON debe ser un objeto con la clave «integrantes»." };
  }
  const integrantes = datos.integrantes;
  if (!Array.isArray(integrantes)) {
    return { ok: false, error: "«integrantes» debe ser una lista de ids." };
  }

  const validos = normalizarIds(integrantes);
  const descartados: Descartado[] = [];

  // normalizarIds conserva el orden de la primera aparición de cada id aceptado. Se recorre la entrada a la par:
  // lo que no coincide con el siguiente aceptado es lo que normalizarIds descartó (el motivo solo es para el aviso).
  let siguiente = 0;
  for (const valor of integrantes) {
    if (siguiente < validos.length && valor === validos[siguiente]) {
      siguiente++;
      continue;
    }
    const repetido = typeof valor === "number" && validos.includes(valor);
    descartados.push({ valor: mostrar(valor), motivo: repetido ? "repetido" : "id no válido" });
  }

  const ids: number[] = [];
  for (const id of validos) {
    if (!idsCatalogo.includes(id)) descartados.push({ valor: String(id), motivo: "no existe en el catálogo" });
    else if (ids.length >= MAXIMO_IMPORTADOS) descartados.push({ valor: String(id), motivo: "supera el máximo de 4" });
    else ids.push(id);
  }
  return { ok: true, ids, descartados };
}
