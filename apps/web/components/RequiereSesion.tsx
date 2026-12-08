"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Rol } from "@dominio/tipos";
import { useSesion } from "../context/sesion";

type Props = {
  children: ReactNode;
  // Si se indica, además de la sesión exige ese rol (por ejemplo, "coordinador" en /coordinacion).
  rol?: Rol;
  // Texto que se muestra cuando la cuenta tiene otro rol.
  sinPermiso?: string;
};

// Guarda de interfaz (paso 19): sin sesión no monta los componentes con datos privados y ofrece ingresar;
// con otro rol muestra el aviso. Es solo comodidad: quien protege los datos es la API (401, 403 o 404).
export function RequiereSesion({ children, rol, sinPermiso = "Acceso denegado" }: Props) {
  const { usuario } = useSesion();
  if (!usuario) {
    return (
      <p role="status">
        Necesitas una sesión para ver esta parte. <Link href="/ingresar">Ir a ingresar</Link>
      </p>
    );
  }
  if (rol && usuario.rol !== rol) {
    return (
      <div role="alert">
        <p>
          <strong>{sinPermiso}</strong>
        </p>
        <p>
          Tu cuenta «{usuario.usuario}» tiene rol {usuario.rol}. La API también rechazaría estas operaciones con 403.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
