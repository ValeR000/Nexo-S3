// Módulo común de los servicios web (paso 17). Misma lógica que extraerMensaje y pedir del código aprobado
// (lib/servicios.ts), compartida por lib/catalogo.ts y lib/equipos.ts para no repetirla.
import { esObjeto } from "@dominio/estado";
import { API_NEXO } from "./config";

// Base de la API sin barra final, tomada de NEXT_PUBLIC_NEXO_API (lib/config.ts), no de una URL fija.
export const BASE = API_NEXO.replace(/\/+$/, "");

// Error que lanza pedir cuando la API responde con un estado que no es 2xx.
export type ErrorHttp = Error & { status: number; mensaje: string };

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
export async function pedir(url: string, opciones?: RequestInit): Promise<unknown> {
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
