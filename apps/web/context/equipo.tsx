"use client";

import { createContext, useContext, useReducer, type ReactNode } from "react";
import { equipoReducer, type Accion as AccionEquipo } from "@dominio/equipoReducer";

type ValorEquipo = {
  ids: number[];
  despachar: (accion: AccionEquipo) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado del equipo en formación, compartido por el escenario, las tarjetas y el panel.
// useReducer con el equipoReducer del paso 10 (conectado en el paso 17, cuando el planificador y el
// formulario «Guardar equipo» necesitaron compartir los mismos integrantes).
// El Context guarda solo los IDs; los datos de cada héroe vienen del catálogo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <EquipoContext.Provider value={{ ids, despachar }}>{children}</EquipoContext.Provider>;
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
