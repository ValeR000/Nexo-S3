"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { Rol } from "@dominio/tipos";
import { useSesion } from "../context/sesion";

type Props = {
  children: ReactNode;
  // Si se indica, además de la sesión exige ese rol (por ejemplo, "coordinador" en /coordinacion).
  rol?: Rol;
  // Texto que se muestra cuando la cuenta tiene otro rol.
  sinPermiso?: string;
  // Si llega, la cuenta sin el rol ve además un botón con este texto que muestra el contenido igualmente,
  // para comprobar que la API responde 403 (paso 20).
  intento?: string;
};

// Guarda de interfaz (paso 19): sin sesión no monta los componentes con datos privados y ofrece ingresar;
// con otro rol muestra el aviso. Es solo comodidad: quien protege los datos es la API (401, 403 o 404).
export function RequiereSesion({ children, rol, sinPermiso = "Acceso denegado", intento }: Props) {
  const { usuario, restaurando } = useSesion();
  const [intentando, setIntentando] = useState(false);
  // Paso 29: mientras se lee la sesión guardada no se muestra «Necesitas una sesión» (sería un aviso falso).
  if (restaurando) return <p role="status">Comprobando la sesión…</p>;
  if (!usuario) {
    return (
      <p role="status">
        Necesitas una sesión para ver esta parte. <Link href="/ingresar">Ir a ingresar</Link>
      </p>
    );
  }
  if (rol && usuario.rol !== rol) {
    return (
      <>
        <div role="alert">
          <p>
            <strong>{sinPermiso}</strong>
          </p>
          <p>
            Tu cuenta «{usuario.usuario}» tiene rol {usuario.rol}. La API también rechazaría estas operaciones con 403.
          </p>
        </div>
        {intento && !intentando && (
          <button type="button" onClick={() => setIntentando(true)}>
            {intento}
          </button>
        )}
        {intentando && children}
      </>
    );
  }
  return <>{children}</>;
}
