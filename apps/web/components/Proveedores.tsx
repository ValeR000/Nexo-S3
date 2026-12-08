"use client";

import { useCallback, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SesionProveedor } from "../context/sesion";
import { EquipoProveedor } from "../context/equipo";

export function Proveedores({ children }: { children: ReactNode }) {
  const router = useRouter();
  // Paso 19: al salir (204) o ante un 401 la sesión se vacía y se muestra el login.
  const alTerminarSesion = useCallback(() => router.push("/ingresar"), [router]);
  return (
    <SesionProveedor onSesionTerminada={alTerminarSesion}>
      <EquipoProveedor>{children}</EquipoProveedor>
    </SesionProveedor>
  );
}
