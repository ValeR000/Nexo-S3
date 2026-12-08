// Servicios de la vista de coordinación (paso 20): lugares del catálogo y POST /misiones, con el pedir común de
// lib/http.ts y las respuestas validadas con Zod.
import { validarConEsquema } from "@dominio/catalogo";
import { esquemaMision, esquemaPaginaLugares, type Lugar } from "@dominio/esquemas";
import type { MisionEntrada } from "@dominio/formularios";
import type { Mision } from "@dominio/tipos";
import { BASE, pedir, pedirConToken } from "./http";

// GET /lugares → 200 con la primera página (los tres lugares). Es público: no lleva token.
export async function listarLugares(): Promise<Lugar[]> {
  return validarConEsquema(esquemaPaginaLugares, await pedir(`${BASE}/lugares`), "lugares").results;
}

// POST /misiones → 201 con la misión creada. Solo coordinación: un operador recibe 403; 400 si el cuerpo no
// cumple «MisionEntrada» (por ejemplo, un lugar inexistente).
export async function publicarMision(token: string, datos: MisionEntrada): Promise<Mision> {
  const respuesta = await pedirConToken("/misiones", token, "POST", datos);
  return validarConEsquema(esquemaMision, respuesta, "misión publicada");
}
