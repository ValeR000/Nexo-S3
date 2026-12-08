import { createContext, useContext, type Dispatch } from "react";
import type { Heroe } from "@dominio/tipos";
import type { AccionPresupuesto } from "./presupuestoReducer";

type ValorPresupuesto = { heroes: Heroe[]; despachar: Dispatch<AccionPresupuesto> };

// Igual que EquipoContext en labs/vite: el estado vive en un useReducer y el Context lo reparte.
export const PresupuestoContext = createContext<ValorPresupuesto | null>(null);

export function usePresupuesto(): ValorPresupuesto {
  const valor = useContext(PresupuestoContext);
  if (!valor) throw new Error("usePresupuesto se usa dentro de <PresupuestoContext.Provider>.");
  return valor;
}
