"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { describirError } from "../lib/http";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
  { href: "/acerca", texto: "Acerca" },
];

export function Cabecera() {
  const ruta = usePathname();
  const { sesion, operacion, salir } = useSesion();
  const [errorSalir, setErrorSalir] = useState<unknown>(null);
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  // Paso 19: POST /auth/logout. Con 204 el Context se vacía y lleva al login; si falla la red, la sesión sigue
  // abierta y aquí se muestra el fallo con «Reintentar».
  async function cerrar() {
    setErrorSalir(null);
    try {
      await salir();
    } catch (error: unknown) {
      setErrorSalir(error);
    }
  }

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>
            {sesion.usuario.usuario} · {sesion.usuario.rol}
          </span>
          {/* El texto no cambia («Salir») mientras espera: aria-busy y el aviso indican la carga. */}
          <button
            type="button"
            className="boton-primario"
            onClick={() => void cerrar()}
            disabled={operacion === "saliendo"}
            aria-busy={operacion === "saliendo"}
          >
            Salir
          </button>
          {operacion === "saliendo" && <span role="status">Cerrando sesión…</span>}
          {errorSalir !== null && (
            <span role="alert">
              No se pudo cerrar la sesión; sigue abierta. {describirError(errorSalir)}{" "}
              <button type="button" onClick={() => void cerrar()} disabled={operacion === "saliendo"}>
                Reintentar
              </button>
            </span>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
