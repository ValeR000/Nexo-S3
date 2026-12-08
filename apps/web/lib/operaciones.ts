const BASE = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function extraerMensaje(cuerpo: unknown): string | undefined {
  if (typeof cuerpo !== "object" || cuerpo === null) return undefined;
  if ("mensaje" in cuerpo && typeof cuerpo.mensaje === "string") return cuerpo.mensaje;
  if ("error" in cuerpo) {
    const error = cuerpo.error;
    if (typeof error === "string") return error;
    if (typeof error === "object" && error !== null && "mensaje" in error && typeof error.mensaje === "string") {
      return error.mensaje;
    }
  }
  return undefined;
}

async function pedir(ruta: string, token: string, metodo = "GET", cuerpo?: unknown): Promise<unknown> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  const opciones: RequestInit = { method: metodo, headers };
  if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }
  const respuesta = await fetch(`${BASE}${ruta}`, opciones);
  if (!respuesta.ok) {
    let mensaje = `HTTP ${respuesta.status}`;
    try {
      mensaje = extraerMensaje(await respuesta.json()) ?? mensaje;
    } catch {
      // la respuesta de error no traía JSON
    }
    const error = new Error(mensaje);
    throw Object.assign(error, { status: respuesta.status, mensaje });
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

export async function listarEquipos(token: string) {
  return pedir("/equipos", token);
}

export async function obtenerEquipo(token: string, id: number) {
  return pedir(`/equipos/${id}`, token);
}

export async function crearEquipo(token: string, datos: Record<string, unknown>) {
  return pedir("/equipos", token, "POST", datos);
}

export async function reemplazarEquipo(token: string, id: number, datos: Record<string, unknown>) {
  return pedir(`/equipos/${id}`, token, "PUT", datos);
}

export async function actualizarEquipo(token: string, id: number, cambios: Record<string, unknown>) {
  return pedir(`/equipos/${id}`, token, "PATCH", cambios);
}

export async function eliminarEquipo(token: string, id: number) {
  await pedir(`/equipos/${id}`, token, "DELETE");
}

export async function listarAsignaciones(token: string) {
  return pedir("/asignaciones", token);
}

export async function obtenerAsignacion(token: string, id: number) {
  return pedir(`/asignaciones/${id}`, token);
}

export async function crearAsignacion(token: string, datos: Record<string, unknown>) {
  return pedir("/asignaciones", token, "POST", datos);
}

export async function reemplazarAsignacion(token: string, id: number, datos: Record<string, unknown>) {
  return pedir(`/asignaciones/${id}`, token, "PUT", datos);
}

export async function actualizarAsignacion(token: string, id: number, cambios: Record<string, unknown>) {
  return pedir(`/asignaciones/${id}`, token, "PATCH", cambios);
}

export async function eliminarAsignacion(token: string, id: number) {
  await pedir(`/asignaciones/${id}`, token, "DELETE");
}
