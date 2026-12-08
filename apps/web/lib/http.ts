// Módulo común de los servicios web (pasos 17 y 18). Misma lógica que extraerMensaje y pedir del código aprobado
// (lib/servicios.ts y lib/operaciones.ts), compartida por lib/catalogo.ts, lib/equipos.ts y lib/asignaciones.ts.
import { esObjeto } from "@dominio/estado";
import { API_NEXO } from "./config";

// Base de la API sin barra final, tomada de NEXT_PUBLIC_NEXO_API (lib/config.ts), no de una URL fija.
export const BASE = API_NEXO.replace(/\/+$/, "");

// Error que lanza pedir cuando la API responde con un estado que no es 2xx.
export type ErrorHttp = Error & { status: number; mensaje: string };

// Construye ese error. También lo usa GuardarEquipo (paso 21) para pasarle a la sesión un 401 del cliente tipado.
export function crearErrorHttp(status: number, mensaje: string): ErrorHttp {
  return Object.assign(new Error(mensaje), { status, mensaje });
}

// La API docente responde los errores como { error: { codigo, mensaje } }; se aceptan también
// { mensaje } y { error: "texto" }. Si no hay mensaje, devuelve undefined.
export function extraerMensaje(cuerpo: unknown): string | undefined {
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

// Hace la petición y devuelve el JSON como unknown (se valida con Zod después).
// HTTP no 2xx → lanza un Error con status y el mensaje de la API; un fallo de red (TypeError) se propaga tal cual.
// 204 (DELETE) no trae cuerpo: devuelve undefined sin llamar a json(), que fallaría con un cuerpo vacío.
export async function pedir(url: string, opciones?: RequestInit): Promise<unknown> {
  const respuesta = await fetch(url, opciones);
  if (!respuesta.ok) {
    let mensaje = `HTTP ${respuesta.status}`;
    try {
      mensaje = extraerMensaje(await respuesta.json()) ?? mensaje;
    } catch {
      // la respuesta de error no traía JSON
    }
    throw crearErrorHttp(respuesta.status, mensaje);
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

// Petición con sesión, como pedir de lib/operaciones.ts: Authorization en todas; Content-Type y body solo si
// hay cuerpo (GET y DELETE no lo llevan).
export async function pedirConToken(ruta: string, token: string, metodo = "GET", cuerpo?: unknown): Promise<unknown> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  const opciones: RequestInit = { method: metodo, headers };
  if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }
  return pedir(`${BASE}${ruta}`, opciones);
}

// Distingue un error HTTP de pedir (tiene status numérico) de un error de red o de validación, sin usar "as".
export function esErrorHttp(error: unknown): error is ErrorHttp {
  return (
    error instanceof Error && esObjeto(error) && typeof error.status === "number" && typeof error.mensaje === "string"
  );
}

// Texto para la interfaz a partir de cualquier error de los servicios: HTTP (con el mensaje de la API),
// red (fetch rechaza con TypeError) o validación Zod.
export function describirError(error: unknown): string {
  if (esErrorHttp(error)) return `La API respondió ${error.status}: ${error.mensaje}`;
  if (error instanceof TypeError) return "Error de red: no se pudo conectar con la API. Revisa tu conexión.";
  if (error instanceof Error) return error.message;
  return String(error);
}

// Qué hacer en la interfaz según el error (paso 18):
// datos (400) → mensaje junto al formulario sin borrar lo escrito; sesion (401) → enlace a /ingresar;
// permiso (403); no-disponible (404: de otra cuenta o ya eliminado) → refrescar la lista;
// conflicto (409); reintentable (red caída, 429 o 5xx) → «Reintentar»; otro (por ejemplo, validación Zod).
export type TipoFallo = "datos" | "sesion" | "permiso" | "no-disponible" | "conflicto" | "reintentable" | "otro";

export function tipoDeFallo(error: unknown): TipoFallo {
  if (error instanceof TypeError) return "reintentable";
  if (!esErrorHttp(error)) return "otro";
  if (error.status === 400) return "datos";
  if (error.status === 401) return "sesion";
  if (error.status === 403) return "permiso";
  if (error.status === 404) return "no-disponible";
  if (error.status === 409) return "conflicto";
  if (error.status === 429 || error.status >= 500) return "reintentable";
  return "otro";
}
