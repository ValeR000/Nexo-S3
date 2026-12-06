import { createContext, useContext, type Dispatch } from "react";
import type { Accion } from "../../../packages/dominio/equipoReducer";

// Mismo límite que aplica equipoReducer; aquí se usa para los textos de la interfaz.
export const MAX_EQUIPO = 4;

type ValorEquipo = {
  ids: number[];
  despachar: Dispatch<Accion>;
};

// El estado vive en App (useReducer); el Context lo comparte con los componentes hijos
// sin pasarlo por props en cada nivel.
export const EquipoContext = createContext<ValorEquipo | null>(null);

export function useEquipo(): ValorEquipo {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoContext.Provider>.");
  return valor;
}
