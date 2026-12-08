export type EntradaEquipo={nombre:string;integrantes:number[]};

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

async function pedir(url: string, opciones?: RequestInit): Promise<unknown> {
  const respuesta = await fetch(url, opciones);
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
  return respuesta.json();
}

export async function obtenerHeroes(pagina: number) {
  return pedir(`${BASE}/heroes?pagina=${pagina}`);
}

export async function obtenerHeroe(id: number) {
  return pedir(`${BASE}/heroes/${id}`);
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return pedir(`${BASE}/equipos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
}
