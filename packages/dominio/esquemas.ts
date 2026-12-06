import { z } from "zod";
import type { Heroe } from "./tipos";
import { esObjeto, type EstadoCarga } from "./estado";

// Mensajes de error de Zod en español.
z.config(z.locales.es());

// Anotar con z.ZodType<Heroe> hace que TypeScript avise si el esquema y el tipo Heroe se desalinean.
export const esquemaHeroe: z.ZodType<Heroe> = z.object({
  id: z.number(),
  nombre: z.string(),
  rol: z.string(),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  arte: z.object({
    retrato: z.string(),
    columna: z.number(),
    fila: z.number(),
    columnas: z.number(),
    filas: z.number(),
  }).optional(),
});

export const esquemaListaHeroes = z.array(esquemaHeroe);

function rutaLegible(ruta: PropertyKey[]): string {
  return ruta.reduce<string>((texto, parte) => typeof parte === "number" ? texto + "[" + parte + "]" : texto + "." + String(parte), "heroes");
}

// Recibe la respuesta cruda de /catalogo y devuelve un EstadoCarga ya validado.
export function validarCatalogo(respuesta: unknown): EstadoCarga<Heroe[]> {
  if (!esObjeto(respuesta)) {
    return { estado: "error", mensaje: "La respuesta del catálogo no es un objeto JSON" };
  }
  if (!("heroes" in respuesta)) {
    return { estado: "error", mensaje: "La respuesta del catálogo no trae el campo heroes" };
  }
  const resultado = esquemaListaHeroes.safeParse(respuesta.heroes);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    return { estado: "error", mensaje: "Catálogo inválido: el campo " + rutaLegible(problema.path) + " no es válido (" + problema.message + ")" };
  }
  return { estado: "listo", datos: resultado.data };
}
