// Servicios REST de equipos (pasos 17 y 18): misma lógica que el código aprobado (lib/servicios.ts y
// lib/operaciones.ts), con la base de NEXT_PUBLIC_NEXO_API (lib/http.ts) y las respuestas validadas con Zod.
// Todas llevan el token en Authorization: la API solo devuelve y cambia los equipos de esa cuenta.
import { z } from "zod";
import { validarConEsquema } from "@dominio/catalogo";
import { esquemaEquipo } from "@dominio/esquemas";
import type { EntradaEquipo, ResultadoGuardado } from "@dominio/clienteTipado";
import type { Equipo } from "@dominio/tipos";
import { BASE, extraerMensaje, pedirConToken } from "./http";
import { interpretarEquipo } from "./respuestaEquipo";

// Cuerpo de POST y PUT (contrato «EquipoEntrada»): el tipo vive en packages/dominio (paso 21).
export type { EntradaEquipo };
// Cuerpo de PATCH: solo los campos que cambian (al menos uno).
export type CambiosEquipo = Partial<EntradaEquipo>;

// Paso 21: cada equipo que llega de la API pasa por Zod (mensaje con el campo) y además por interpretarEquipo
// (código aprobado), que exige coste y potencia finitos y no negativos: lo que acepta uno lo acepta el otro.
const esquemaEquipoVerificado = esquemaEquipo.refine((equipo) => interpretarEquipo(equipo).ok, "Respuesta inválida");
const esquemaListaVerificada = z.array(esquemaEquipoVerificado);

// GET /equipos → 200 con la lista.
export async function listarEquipos(token: string): Promise<Equipo[]> {
  return validarConEsquema(esquemaListaVerificada, await pedirConToken("/equipos", token), "lista de equipos");
}

// GET /equipos/{id} → 200. Un equipo de otra cuenta o inexistente responde 404.
export async function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  return validarConEsquema(esquemaEquipoVerificado, await pedirConToken(`/equipos/${id}`, token), `equipo ${id}`);
}

// POST /equipos → 201 con el equipo creado. Sin token o con uno vencido, 401 con el mensaje de la API.
export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  return validarConEsquema(
    esquemaEquipoVerificado,
    await pedirConToken("/equipos", token, "POST", datos),
    "equipo creado",
  );
}

// Cliente tipado de POST /equipos (paso 21), el que usa «Guardar equipo». A diferencia de crearEquipo, no lanza:
// devuelve un resultado discriminado (ResultadoGuardado, de packages/dominio).
// Red caída → { tipo: "red" }; estado no 2xx (400, 401, 5xx…) → { tipo: "http", status, mensaje de la API };
// 2xx con un JSON que no pasa interpretarEquipo (código aprobado) → { tipo: "formato" }, y el equipo no se usa.
// hacerFetch permite simular la respuesta (pruebas y el modo de desarrollo de GuardarEquipo); por defecto, fetch.
export async function guardarEquipo(
  token: string,
  datos: EntradaEquipo,
  hacerFetch: typeof fetch = fetch,
): Promise<ResultadoGuardado> {
  let respuesta: Response;
  try {
    respuesta = await hacerFetch(`${BASE}/equipos`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch {
    return { ok: false, fallo: { tipo: "red" } };
  }
  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    // Sin JSON: en un error se usa «HTTP <status>»; en un 2xx, interpretarEquipo lo rechaza como formato.
    cuerpo = undefined;
  }
  if (!respuesta.ok) {
    const mensaje = extraerMensaje(cuerpo) ?? `HTTP ${respuesta.status}`;
    return { ok: false, fallo: { tipo: "http", status: respuesta.status, mensaje } };
  }
  const interpretado = interpretarEquipo(cuerpo);
  if (!interpretado.ok) return { ok: false, fallo: { tipo: "formato", detalle: interpretado.error } };
  return { ok: true, equipo: interpretado.equipo };
}

// PUT /equipos/{id} → 200. Reemplaza el equipo completo: hay que mandar nombre e integrantes.
export async function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  const respuesta = await pedirConToken(`/equipos/${id}`, token, "PUT", datos);
  return validarConEsquema(esquemaEquipoVerificado, respuesta, `equipo ${id}`);
}

// PATCH /equipos/{id} → 200. Cambia solo los campos enviados (por ejemplo, el nombre).
export async function actualizarEquipo(token: string, id: number, cambios: CambiosEquipo): Promise<Equipo> {
  const respuesta = await pedirConToken(`/equipos/${id}`, token, "PATCH", cambios);
  return validarConEsquema(esquemaEquipoVerificado, respuesta, `equipo ${id}`);
}

// DELETE /equipos/{id} → 204 sin cuerpo. 409 si el equipo todavía tiene asignaciones.
export async function eliminarEquipo(token: string, id: number): Promise<void> {
  await pedirConToken(`/equipos/${id}`, token, "DELETE");
}
