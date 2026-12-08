// Cliente GraphQL de la app (paso 22): misma lógica que el código aprobado (lib/consultas.ts, que queda como
// referencia), con la URL desde NEXT_PUBLIC_NEXO_API + "/graphql" (lib/http.ts) y el resultado validado con Zod.
// Solo se consume la API docente: ni esquema ni resolvers propios. Las consultas están documentadas en
// docs/graphql.md, con variables y respuestas de ejemplo.
import { validarConEsquema } from "@dominio/catalogo";
import {
  esquemaAsignacionGraphql,
  esquemaMisionGraphql,
  type AsignacionGraphql,
  type MisionGraphql,
} from "@dominio/esquemas";
import { BASE, crearErrorHttp } from "./http";

export const URL_GRAPHQL = `${BASE}/graphql`;

// Los mismos textos que lib/consultas.ts.
export const CONSULTA_MISION = `query Mision($id: Int!) {
  mision(id: $id) {
    nombre
    lugar { nombre }
    heroes { id nombre rol }
  }
}`;

export const MUTACION_ASIGNAR = `mutation Asignar($input: AsignarInput!) {
  asignarEquipo(input: $input) {
    id
    equipoId
    misionId
  }
}`;

// Primer error de { errors: [...] }: su message y, si viene, extensions.status (la API pone 401, 404, 409…).
function primerError(cuerpo: unknown): { mensaje: string; status?: number } | undefined {
  if (typeof cuerpo !== "object" || cuerpo === null || !("errors" in cuerpo)) return undefined;
  const errores = cuerpo.errors;
  if (!Array.isArray(errores) || errores.length === 0) return undefined;
  const error: unknown = errores[0];
  if (typeof error !== "object" || error === null) return { mensaje: "Error de GraphQL" };
  const mensaje = "message" in error && typeof error.message === "string" ? error.message : "Error de GraphQL";
  let status: number | undefined;
  if ("extensions" in error && typeof error.extensions === "object" && error.extensions !== null) {
    const extensiones = error.extensions;
    if ("status" in extensiones && typeof extensiones.status === "number") status = extensiones.status;
  }
  return { mensaje, status };
}

// POST con { query, variables }. GraphQL responde 200 aunque falle: si hay errors se lanza un ErrorHttp con el
// status de extensions (o el HTTP), así atenderRechazo (401) y AvisoApi lo tratan como un error REST.
// Sin errors pero con HTTP no 2xx → «HTTP <status>»; la red caída (TypeError de fetch) se propaga tal cual.
export async function ejecutarGraphql(
  query: string,
  variables: Record<string, unknown>,
  token?: string,
): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const respuesta = await fetch(URL_GRAPHQL, { method: "POST", headers, body: JSON.stringify({ query, variables }) });
  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = undefined;
  }
  const error = primerError(cuerpo);
  if (error) throw crearErrorHttp(error.status ?? respuesta.status, error.mensaje);
  if (!respuesta.ok) throw crearErrorHttp(respuesta.status, `HTTP ${respuesta.status}`);
  if (
    typeof cuerpo !== "object" ||
    cuerpo === null ||
    !("data" in cuerpo) ||
    typeof cuerpo.data !== "object" ||
    cuerpo.data === null
  ) {
    throw new Error("Respuesta de GraphQL sin data");
  }
  return { ...cuerpo.data };
}

// query Mision(id). La API responde una misión inexistente con errors (status 404); si alguna vez llegara
// mision: null sin errors, también es «no encontrada».
export async function consultarMision(id: number): Promise<MisionGraphql> {
  const data = await ejecutarGraphql(CONSULTA_MISION, { id });
  if (data.mision === null || data.mision === undefined) throw crearErrorHttp(404, "Misión no encontrada");
  return validarConEsquema(esquemaMisionGraphql, data.mision, `misión ${id}`);
}

// mutation Asignar(input). Lleva Authorization: sin token la API responde errors con status 401.
export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
): Promise<AsignacionGraphql> {
  const data = await ejecutarGraphql(MUTACION_ASIGNAR, { input }, token);
  return validarConEsquema(esquemaAsignacionGraphql, data.asignarEquipo, "asignación creada");
}
