import { resumirEquipo } from "./resumir";
import type { Heroe } from "./tipos";

// La misma fórmula de potencia con dos motores: JavaScript (resumirEquipo) y WebAssembly (media de wasm/potencia.wat).
// En los dos se suman las medias sin redondear y se redondea una sola vez, al final.

export type MediaWasm = (fuerza: number, inteligencia: number, velocidad: number) => number;
export type Motor = "WASM" | "JS (fallback)";
export type CalculadoraPotencia = {
  motor: Motor;
  potencia: (equipo: Heroe[]) => number;
  // Solo con el fallback: por qué no se pudo usar el .wasm.
  motivo?: string;
};
export type Descargar = (url: string) => Promise<Response>;

export function potenciaJs(equipo: Heroe[]): number {
  return resumirEquipo(equipo).potencia;
}

export function potenciaWasm(equipo: Heroe[], media: MediaWasm): number {
  let total = 0;
  for (const heroe of equipo) total += media(heroe.fuerza, heroe.inteligencia, heroe.velocidad);
  return Math.round(total);
}

// Las exportaciones de una instancia llegan sin tipo: se comprueba que «media» sea una función de 3 parámetros
// (una función exportada por WebAssembly declara en length cuántos parámetros recibe).
function esMedia(valor: unknown): valor is MediaWasm {
  return typeof valor === "function" && valor.length === 3;
}

// Descarga, compila e instancia en un solo paso. instantiateStreaming rechaza si el servidor no responde
// con Content-Type: application/wasm o si el contenido no es un módulo válido.
export async function cargarMediaWasm(url: string, descargar: Descargar = fetch): Promise<MediaWasm> {
  const respuesta = await descargar(url);
  if (!respuesta.ok) throw new Error("No se pudo descargar " + url + " (HTTP " + respuesta.status + ").");
  const { instance } = await WebAssembly.instantiateStreaming(respuesta);
  const media = instance.exports.media;
  if (!esMedia(media)) throw new Error("El módulo no exporta media(fuerza, inteligencia, velocidad).");
  return media;
}

// Intenta WASM; si falla cualquier paso (red, HTTP, Content-Type, módulo), usa la fórmula de JS y lo dice.
export async function crearCalculadoraPotencia(
  url: string,
  descargar: Descargar = fetch,
): Promise<CalculadoraPotencia> {
  try {
    const media = await cargarMediaWasm(url, descargar);
    return { motor: "WASM", potencia: (equipo) => potenciaWasm(equipo, media) };
  } catch (error) {
    const motivo = error instanceof Error ? error.message : String(error);
    return { motor: "JS (fallback)", potencia: potenciaJs, motivo };
  }
}
