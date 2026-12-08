// Servicios REST de equipos (pasos 17 y 18): misma lógica que el código aprobado (lib/servicios.ts y
// lib/operaciones.ts), con la base de NEXT_PUBLIC_NEXO_API (lib/http.ts) y las respuestas validadas con Zod.
// Todas llevan el token en Authorization: la API solo devuelve y cambia los equipos de esa cuenta.
import { validarConEsquema } from "@dominio/catalogo";
import { esquemaEquipo, esquemaListaEquipos } from "@dominio/esquemas";
import type { Equipo } from "@dominio/tipos";
import { pedirConToken } from "./http";

// Cuerpo de POST y PUT (contrato «EquipoEntrada»): nombre de 3 a 60 caracteres y de 2 a 4 integrantes sin repetir.
export type EntradaEquipo = { nombre: string; integrantes: number[] };
// Cuerpo de PATCH: solo los campos que cambian (al menos uno).
export type CambiosEquipo = Partial<EntradaEquipo>;

// GET /equipos → 200 con la lista.
export async function listarEquipos(token: string): Promise<Equipo[]> {
  return validarConEsquema(esquemaListaEquipos, await pedirConToken("/equipos", token), "lista de equipos");
}

// GET /equipos/{id} → 200. Un equipo de otra cuenta o inexistente responde 404.
export async function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  return validarConEsquema(esquemaEquipo, await pedirConToken(`/equipos/${id}`, token), `equipo ${id}`);
}

// POST /equipos → 201 con el equipo creado. Sin token o con uno vencido, 401 con el mensaje de la API.
export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  return validarConEsquema(esquemaEquipo, await pedirConToken("/equipos", token, "POST", datos), "equipo creado");
}

// PUT /equipos/{id} → 200. Reemplaza el equipo completo: hay que mandar nombre e integrantes.
export async function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  const respuesta = await pedirConToken(`/equipos/${id}`, token, "PUT", datos);
  return validarConEsquema(esquemaEquipo, respuesta, `equipo ${id}`);
}

// PATCH /equipos/{id} → 200. Cambia solo los campos enviados (por ejemplo, el nombre).
export async function actualizarEquipo(token: string, id: number, cambios: CambiosEquipo): Promise<Equipo> {
  const respuesta = await pedirConToken(`/equipos/${id}`, token, "PATCH", cambios);
  return validarConEsquema(esquemaEquipo, respuesta, `equipo ${id}`);
}

// DELETE /equipos/{id} → 204 sin cuerpo. 409 si el equipo todavía tiene asignaciones.
export async function eliminarEquipo(token: string, id: number): Promise<void> {
  await pedirConToken(`/equipos/${id}`, token, "DELETE");
}
