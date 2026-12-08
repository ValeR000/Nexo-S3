import type { z } from "zod";
import type { Heroe, Mision } from "./tipos";
import { cargarJSON } from "./cargar";
import { esObjeto } from "./estado";
import { esquemaCatalogo, esquemaHeroe, esquemaPaginaHeroes, rutaLegible, validarMisiones } from "./esquemas";

export const PAGINAS_HEROES = [1, 2, 3];

// Error propio para distinguir "la API respondió, pero con datos que no cumplen el esquema".
export class ErrorValidacion extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ErrorValidacion";
  }
}

export function validarPaginaHeroes(datos: unknown, pagina: number): Heroe[] {
  const resultado = esquemaPaginaHeroes.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    const campo = rutaLegible(problema.path, "").replace(/^\./, "");
    throw new ErrorValidacion("página " + pagina + ": el campo " + campo + " no es válido (" + problema.message + ")");
  }
  return resultado.data.results;
}

// Pide las tres páginas a la vez (Promise.all), valida cada una con Zod y une sus results.
export async function cargarHeroes(base: string, signal?: AbortSignal): Promise<Heroe[]> {
  const paginas = await Promise.all(
    PAGINAS_HEROES.map((pagina) => cargarJSON<unknown>(base + "/heroes?pagina=" + pagina, signal)),
  );
  return paginas.flatMap((datos, indice) => validarPaginaHeroes(datos, PAGINAS_HEROES[indice]));
}

// Convierte el segmento de la URL (/heroes/[id]) en un id válido: entero positivo sin signos ni decimales.
// Devuelve null con "abc", "0", "-3", "2.5" o "07" para que la página llame a notFound().
export function idHeroeDesdeTexto(texto: string): number | null {
  return /^[1-9]\d*$/.test(texto) ? Number(texto) : null;
}

// Pide un héroe por id. Un 404 no es un error de la app (el héroe no existe): devuelve null.
// Cualquier otro fallo HTTP lanza, y una respuesta que no cumple el esquema lanza ErrorValidacion.
export async function cargarHeroe(base: string, id: number, signal?: AbortSignal): Promise<Heroe | null> {
  const url = base + "/heroes/" + id;
  const respuesta = await fetch(url, { signal });
  if (respuesta.status === 404) return null;
  if (!respuesta.ok) throw new Error("Error " + respuesta.status + " al cargar " + url);
  const datos: unknown = await respuesta.json();
  const resultado = esquemaHeroe.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    const campo = rutaLegible(problema.path, "").replace(/^\./, "");
    throw new ErrorValidacion("héroe " + id + ": el campo " + campo + " no es válido (" + problema.message + ")");
  }
  return resultado.data;
}

// Valida la respuesta cruda de /catalogo (llega como unknown, por ejemplo de cargarCatalogoServidor).
// A diferencia de validarMisiones, no devuelve [] si algo falla: lanza ErrorValidacion para que la página
// muestre app/error.tsx en vez de una lista vacía que parezca correcta.
export function interpretarCatalogo(datos: unknown): { heroes: Heroe[]; misiones: Mision[] } {
  const resultado = esquemaCatalogo.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    throw new ErrorValidacion(
      "catálogo: el campo " + rutaLegible(problema.path, "catalogo") + " no es válido (" + problema.message + ")",
    );
  }
  return resultado.data;
}

// Valida cualquier respuesta de la API con su esquema Zod. Si no cumple, lanza ErrorValidacion con
// el nombre del recurso y la ruta del primer campo inválido (por ejemplo «héroe 7: el campo coste…»).
export function validarConEsquema<T>(esquema: z.ZodType<T>, datos: unknown, recurso: string): T {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    const campo = rutaLegible(problema.path, "").replace(/^\./, "") || "(raíz)";
    throw new ErrorValidacion(recurso + ": el campo " + campo + " no es válido (" + problema.message + ")");
  }
  return resultado.data;
}

// Número de página que trae el campo next de /heroes («…/heroes?pagina=2» → 2). null si no hay más páginas
// o si next no trae un número de página válido, para no seguir pidiendo sin fin.
export function paginaDesdeNext(next: string | null): number | null {
  if (next === null) return null;
  let pagina: string | null;
  try {
    pagina = new URL(next, "http://base.invalida").searchParams.get("pagina");
  } catch {
    return null;
  }
  return pagina !== null && /^[1-9]\d*$/.test(pagina) ? Number(pagina) : null;
}

export async function cargarMisiones(base: string, signal?: AbortSignal): Promise<Mision[]> {
  return validarMisiones(await cargarJSON<unknown>(base + "/misiones", signal));
}

export type FalloCarga =
  { tipo: "cancelado" } | { tipo: "red" | "http" | "validacion" | "desconocido"; mensaje: string };

// Traduce cualquier error de la carga a un tipo y un mensaje para la interfaz.
export function clasificarFallo(error: unknown): FalloCarga {
  if (esObjeto(error) && error.name === "AbortError") return { tipo: "cancelado" };
  if (error instanceof ErrorValidacion) {
    return { tipo: "validacion", mensaje: "La API respondió con datos inválidos: " + error.message };
  }
  if (error instanceof Error) {
    const http = /^Error (\d{3}) al cargar/.exec(error.message);
    if (http) {
      const detalle = http[1] === "404" ? " (recurso o página inexistente)" : "";
      return { tipo: "http", mensaje: "La API respondió con error HTTP " + http[1] + detalle };
    }
    // fetch rechaza con TypeError cuando no hay red o el servidor no responde.
    if (error instanceof TypeError) {
      return { tipo: "red", mensaje: "Error de red: no se pudo conectar con la API. Revisa tu conexión." };
    }
    return { tipo: "desconocido", mensaje: error.message };
  }
  return { tipo: "desconocido", mensaje: String(error) };
}
