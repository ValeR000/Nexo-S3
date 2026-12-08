// Servicios de autenticación (paso 19): misma lógica que el código aprobado (lib/autenticacion.ts, que queda como
// referencia), con la base de NEXT_PUBLIC_NEXO_API y el pedir común de lib/http.ts, y las respuestas validadas
// con Zod (packages/dominio) antes de llegar al Context de sesión.
import type { Sesion, Usuario } from "@dominio/tipos";
import { BASE, pedir } from "./http";

// Paso 25: este módulo lo importa el proveedor de sesión, que está en el layout de todas las páginas. Con imports
// estáticos, Zod (y los esquemas) iba en el JS de primera carga de todas las rutas, aunque solo se usa al validar
// una respuesta de registro, login o /auth/me. Con import() se descarga la primera vez que hace falta.
async function validarSesion(respuesta: unknown): Promise<Sesion> {
  const [{ validarConEsquema }, { esquemaSesion }] = await Promise.all([
    import("@dominio/catalogo"),
    import("@dominio/esquemas"),
  ]);
  return validarConEsquema(esquemaSesion, respuesta, "sesión");
}

async function validarUsuario(respuesta: unknown): Promise<Usuario> {
  const [{ validarConEsquema }, { esquemaUsuario }] = await Promise.all([
    import("@dominio/catalogo"),
    import("@dominio/esquemas"),
  ]);
  return validarConEsquema(esquemaUsuario, respuesta, "usuario");
}

// Paso 29: la sesión se conserva en sessionStorage (ver docs/decisiones/ADR-002-sesion.md). Al leerla vuelve como
// texto que cualquiera pudo editar, así que se trata igual que una respuesta externa: JSON.parse, validación con Zod
// y, además, se descarta si ya venció (expiraEn). Cualquier fallo devuelve null y la app la borra del almacenamiento.
export async function leerSesionGuardada(texto: string | null, ahora: number = Date.now()): Promise<Sesion | null> {
  if (!texto) return null;
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    return null;
  }
  try {
    const sesion = await validarSesion(datos);
    const vence = Date.parse(sesion.expiraEn);
    return Number.isNaN(vence) || vence <= ahora ? null : sesion;
  } catch {
    return null;
  }
}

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
  return validarSesion(respuesta);
}

// POST /auth/login → 200 con la sesión. 401 si el alias o la clave no coinciden.
export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const respuesta = await pedir(`${BASE}/auth/login`, conCredenciales(datos));
  return validarSesion(respuesta);
}

// GET /auth/me → 200 con el usuario del token (id, alias y rol). 401 si el token venció o fue revocado.
export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return validarUsuario(await pedir(`${BASE}/auth/me`, conToken(token)));
}

// POST /auth/logout → 204 sin cuerpo: pedir no lee JSON. Desde ese momento el mismo token recibe 401.
export async function cerrarSesion(token: string): Promise<void> {
  await pedir(`${BASE}/auth/logout`, conToken(token, "POST"));
}
