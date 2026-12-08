"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Usuario = { id: number; usuario: string; rol: "operador" | "coordinador" };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage
// ni cookies. Al recargar, la persona vuelve a iniciar sesión (paso 19).
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  return (
    <SesionContext.Provider value={{ sesion, guardarSesion: setSesion, limpiarSesion: () => setSesion(null) }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}

// Punto único de lectura del token para los servicios con sesión (paso 18). Mientras no exista el inicio de
// sesión (paso 19), devuelve "" y la API responde 401: la interfaz muestra ese mensaje con un enlace a /ingresar.
export function useToken(): string {
  return useSesion().sesion?.token ?? "";
}
