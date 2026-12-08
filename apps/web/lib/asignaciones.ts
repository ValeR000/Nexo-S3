// Servicios REST de asignaciones (paso 18): misma lógica que el código aprobado (lib/operaciones.ts),
// con la base de NEXT_PUBLIC_NEXO_API (lib/http.ts) y las respuestas validadas con Zod (packages/dominio).
import { validarConEsquema } from "@dominio/catalogo";
import { esquemaAsignacion, esquemaListaAsignaciones } from "@dominio/esquemas";
import type { Asignacion } from "@dominio/tipos";
import { pedirConToken } from "./http";

// Cuerpo de POST y PUT (contrato «AsignacionEntrada»).
export type EntradaAsignacion = { equipoId: number; misionId: number };
// Cuerpo de PATCH: solo los campos que cambian (al menos uno).
export type CambiosAsignacion = Partial<EntradaAsignacion>;

// GET /asignaciones → 200 con la lista de la cuenta.
export async function listarAsignaciones(token: string): Promise<Asignacion[]> {
  const respuesta = await pedirConToken("/asignaciones", token);
  return validarConEsquema(esquemaListaAsignaciones, respuesta, "lista de asignaciones");
}

// GET /asignaciones/{id} → 200; 404 si es de otra cuenta o no existe.
export async function obtenerAsignacion(token: string, id: number): Promise<Asignacion> {
  const respuesta = await pedirConToken(`/asignaciones/${id}`, token);
  return validarConEsquema(esquemaAsignacion, respuesta, `asignación ${id}`);
}

// POST /asignaciones → 201. 409 si ese equipo ya está asignado a esa misión.
export async function crearAsignacion(token: string, datos: EntradaAsignacion): Promise<Asignacion> {
  const respuesta = await pedirConToken("/asignaciones", token, "POST", datos);
  return validarConEsquema(esquemaAsignacion, respuesta, "asignación creada");
}

// PUT /asignaciones/{id} → 200. Reemplaza equipo y misión.
export async function reemplazarAsignacion(token: string, id: number, datos: EntradaAsignacion): Promise<Asignacion> {
  const respuesta = await pedirConToken(`/asignaciones/${id}`, token, "PUT", datos);
  return validarConEsquema(esquemaAsignacion, respuesta, `asignación ${id}`);
}

// PATCH /asignaciones/{id} → 200. Cambia solo lo enviado (por ejemplo, la misión).
export async function actualizarAsignacion(token: string, id: number, cambios: CambiosAsignacion): Promise<Asignacion> {
  const respuesta = await pedirConToken(`/asignaciones/${id}`, token, "PATCH", cambios);
  return validarConEsquema(esquemaAsignacion, respuesta, `asignación ${id}`);
}

// DELETE /asignaciones/{id} → 204 sin cuerpo.
export async function eliminarAsignacion(token: string, id: number): Promise<void> {
  await pedirConToken(`/asignaciones/${id}`, token, "DELETE");
}
