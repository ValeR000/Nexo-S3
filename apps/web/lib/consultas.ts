const URL_GRAPHQL = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql";

const CONSULTA_MISION = `query Mision($id: Int!) {
  mision(id: $id) {
    nombre
    lugar { nombre }
    heroes { id nombre rol }
  }
}`;

const MUTACION_ASIGNAR = `mutation Asignar($input: AsignarInput!) {
  asignarEquipo(input: $input) {
    id
    equipoId
    misionId
  }
}`;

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

async function ejecutar(query: string, variables: Record<string, unknown>, token?: string): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const respuesta = await fetch(URL_GRAPHQL, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });
  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = undefined;
  }
  const error = primerError(cuerpo);
  if (error) {
    throw Object.assign(new Error(error.mensaje), { status: error.status ?? respuesta.status, mensaje: error.mensaje });
  }
  if (!respuesta.ok) {
    const mensaje = `HTTP ${respuesta.status}`;
    throw Object.assign(new Error(mensaje), { status: respuesta.status, mensaje });
  }
  if (typeof cuerpo !== "object" || cuerpo === null || !("data" in cuerpo) || typeof cuerpo.data !== "object" || cuerpo.data === null) {
    throw new Error("Respuesta de GraphQL sin data");
  }
  return { ...cuerpo.data };
}

export async function consultarMision(id: number) {
  const data = await ejecutar(CONSULTA_MISION, { id });
  return data.mision;
}

export async function asignarEquipo(token: string, input: {equipoId:number;misionId:number}) {
  const data = await ejecutar(MUTACION_ASIGNAR, { input }, token);
  return data.asignarEquipo;
}
