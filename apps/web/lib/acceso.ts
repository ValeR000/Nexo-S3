// Servicios de autenticación (paso 19): misma lógica que el código aprobado (lib/autenticacion.ts, que queda como
// referencia), con la base de NEXT_PUBLIC_NEXO_API y el pedir común de lib/http.ts, y las respuestas validadas
// con Zod (packages/dominio) antes de llegar al Context de sesión.
import { validarConEsquema } from "@dominio/catalogo";
import { esquemaSesion, esquemaUsuario } from "@dominio/esquemas";
import type { Sesion, Usuario } from "@dominio/tipos";
import { BASE, pedir } from "./http";

// Cuerpo de registro y login (contrato «Credenciales»): alias de 3 a 40 caracteres [a-z0-9_-] y clave de 10 a 128.
export type Credenciales = { usuario: string; clave: string };

function conCredenciales(datos: Credenciales): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  };
}

function conToken(token: string, metodo = "GET"): RequestInit {
  return { method: metodo, headers: { Authorization: `Bearer ${token}` } };
}

// POST /auth/registro → 201 con la sesión (siempre rol operador). 409 si el alias ya existe; 400 si no cumple el patrón.
export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  const respuesta = await pedir(`${BASE}/auth/registro`, conCredenciales(datos));
  return validarConEsquema(esquemaSesion, respuesta, "sesión");
}

// POST /auth/login → 200 con la sesión. 401 si el alias o la clave no coinciden.
export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const respuesta = await pedir(`${BASE}/auth/login`, conCredenciales(datos));
  return validarConEsquema(esquemaSesion, respuesta, "sesión");
}

// GET /auth/me → 200 con el usuario del token (id, alias y rol). 401 si el token venció o fue revocado.
export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return validarConEsquema(esquemaUsuario, await pedir(`${BASE}/auth/me`, conToken(token)), "usuario");
}

// POST /auth/logout → 204 sin cuerpo: pedir no lee JSON. Desde ese momento el mismo token recibe 401.
export async function cerrarSesion(token: string): Promise<void> {
  await pedir(`${BASE}/auth/logout`, conToken(token, "POST"));
}
