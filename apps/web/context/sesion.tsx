"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Sesion, Usuario } from "@dominio/tipos";
import {
  cerrarSesion,
  iniciarSesion,
  leerSesionGuardada,
  obtenerUsuarioActual,
  registrarUsuario,
  type Credenciales,
} from "../lib/acceso";
import { esErrorHttp } from "../lib/http";

export type { Rol, Sesion, Usuario } from "@dominio/tipos";

// Qué está esperando la sesión: la interfaz desactiva botones y muestra «Ingresando…» o «Saliendo…».
export type Operacion = "ingresando" | "registrando" | "saliendo";

type ValorSesion = {
  sesion: Sesion | null;
  usuario: Usuario | null;
  // Token para Authorization; "" sin sesión (la API responde 401).
  token: string;
  cargando: boolean;
  // true mientras se lee la sesión guardada en sessionStorage al cargar la página (paso 29).
  restaurando: boolean;
  operacion: Operacion | null;
  // Por qué se cerró la sesión sin pulsar «Salir» (401): se muestra en /ingresar.
  aviso: string | null;
  iniciar: (datos: Credenciales) => Promise<void>;
  registrar: (datos: Credenciales) => Promise<void>;
  salir: () => Promise<void>;
  // Para los servicios con token: ante un 401 con sesión abierta la limpia y devuelve true.
  atenderRechazo: (error: unknown) => boolean;
};

type Props = {
  children: ReactNode;
  // Se llama cuando la sesión termina (salir con 204 o un 401): Proveedores lleva al login con el router.
  onSesionTerminada?: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

const es401 = (error: unknown) => esErrorHttp(error) && error.status === 401;

// Clave de sessionStorage donde se conserva la sesión (paso 29).
export const CLAVE_SESION = "nexo.sesion";

// sessionStorage puede no existir (servidor) o lanzar (almacenamiento bloqueado): entonces la sesión vive solo en
// memoria, como antes del paso 29.
function leerAlmacen(): string | null {
  try {
    return window.sessionStorage.getItem(CLAVE_SESION);
  } catch {
    return null;
  }
}

function escribirAlmacen(sesion: Sesion | null) {
  try {
    if (sesion) window.sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    else window.sessionStorage.removeItem(CLAVE_SESION);
  } catch {
    // Sin almacenamiento disponible no hay nada que guardar ni borrar.
  }
}

// Sesión de la API docente (paso 19). Paso 29: además de en memoria, se conserva en sessionStorage (solo esta
// pestaña, se borra al cerrarla) para que una carga completa de la página (recargar, escribir la URL, page.goto en
// la prueba de recorrido) no la pierda. Al cargar se valida con Zod y se descarta si venció; al salir o con un 401
// se borra. Decisión y riesgos en docs/decisiones/ADR-002-sesion.md.
export function SesionProveedor({ children, onSesionTerminada }: Props) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [restaurando, setRestaurando] = useState(true);
  const [operacion, setOperacion] = useState<Operacion | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const token = sesion?.token ?? "";

  // Al montar: recupera la sesión guardada. Si no es válida o venció, queda null y el efecto de abajo la borra.
  // Si mientras tanto ya se ingresó, se conserva la sesión nueva.
  useEffect(() => {
    let vigente = true;
    void leerSesionGuardada(leerAlmacen()).then((guardada) => {
      if (!vigente) return;
      if (guardada) setSesion((actual) => actual ?? guardada);
      setRestaurando(false);
    });
    return () => {
      vigente = false;
    };
  }, []);

  // Un solo punto que sincroniza el almacenamiento con el estado: login, /auth/me (rol), salir y 401.
  useEffect(() => {
    if (!restaurando) escribirAlmacen(sesion);
  }, [sesion, restaurando]);

  // Vacía la sesión local; los componentes con datos privados dependen de ella y se desmontan o se vacían.
  const terminar = useCallback(
    (motivo: string | null) => {
      setSesion(null);
      setAviso(motivo);
      onSesionTerminada?.();
    },
    [onSesionTerminada],
  );

  // GET /auth/me al tener un token: confirma la sesión y trae el rol vigente (la docente puede habilitar el rol
  // coordinador después del registro). La limpieza marca la respuesta como vencida: si llega después de salir o de
  // cambiar de cuenta, se descarta y no vuelve a poner un usuario en el Context.
  useEffect(() => {
    if (!token) return;
    let vigente = true;
    obtenerUsuarioActual(token)
      .then((usuario) => {
        if (vigente) setSesion((actual) => (actual ? { ...actual, usuario } : actual));
      })
      .catch((error: unknown) => {
        // 401: el token venció o fue revocado. Un fallo de red no cierra la sesión: se conserva la del login.
        if (vigente && es401(error)) terminar("Tu sesión venció o fue cerrada. Vuelve a ingresar.");
      });
    return () => {
      vigente = false;
    };
  }, [token, terminar]);

  async function entrar(tipo: Operacion, pedirSesion: () => Promise<Sesion>) {
    setOperacion(tipo);
    try {
      const nueva = await pedirSesion();
      setSesion(nueva);
      setAviso(null);
    } finally {
      setOperacion(null);
    }
  }

  // Los errores (401, 409, 400, red) se propagan al formulario, que muestra el mensaje según el estado.
  const iniciar = (datos: Credenciales) => entrar("ingresando", () => iniciarSesion(datos));
  const registrar = (datos: Credenciales) => entrar("registrando", () => registrarUsuario(datos));

  // POST /auth/logout. Con 204 vacía la sesión. Con 401 el token ya no servía: también se vacía.
  // Con la red caída (o un 5xx) NO se confirma el cierre: el error sube a la cabecera, que ofrece reintentar,
  // porque el token seguiría vivo en la API aunque la app lo olvidara.
  async function salir() {
    if (!sesion) return;
    setOperacion("saliendo");
    try {
      await cerrarSesion(sesion.token);
      terminar(null);
    } catch (error: unknown) {
      if (!es401(error)) throw error;
      terminar(null);
    } finally {
      setOperacion(null);
    }
  }

  // Estable mientras no cambie el token: los efectos que lo usan no vuelven a pedir datos en cada render.
  // Sin sesión un 401 no limpia nada: la interfaz solo muestra el mensaje y el enlace a /ingresar.
  const atenderRechazo = useCallback(
    (error: unknown): boolean => {
      if (!token || !es401(error)) return false;
      terminar("Tu sesión venció o fue cerrada. Vuelve a ingresar.");
      return true;
    },
    [token, terminar],
  );

  const valor: ValorSesion = {
    sesion,
    usuario: sesion?.usuario ?? null,
    token,
    cargando: operacion !== null,
    restaurando,
    operacion,
    aviso,
    iniciar,
    registrar,
    salir,
    atenderRechazo,
  };
  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}

// Punto único de lectura del token para los servicios con sesión (pasos 18 y 19). Sin sesión devuelve "".
export function useToken(): string {
  return useSesion().token;
}
