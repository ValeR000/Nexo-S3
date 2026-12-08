export type Credenciales={usuario:string;clave:string};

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

async function pedir(ruta: string, opciones: RequestInit): Promise<unknown> {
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

function conCredenciales(datos: Credenciales): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  };
}

export async function registrarUsuario(datos: Credenciales) {
  return pedir("/auth/registro", conCredenciales(datos));
}

export async function iniciarSesion(datos: Credenciales) {
  return pedir("/auth/login", conCredenciales(datos));
}

export async function obtenerUsuarioActual(token: string) {
  return pedir("/auth/me", { headers: { Authorization: `Bearer ${token}` } });
}

export async function cerrarSesion(token: string): Promise<void> {
  await pedir("/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
}
