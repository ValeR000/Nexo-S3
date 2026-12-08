import type { Heroe } from "@dominio/tipos";

// Versión React de la misma pantalla: el estado es la lista de héroes y cambia solo con acciones.
export type AccionPresupuesto = { tipo: "reclutar"; heroe: Heroe } | { tipo: "retirar"; indice: number };

export function presupuestoReducer(estado: Heroe[], accion: AccionPresupuesto): Heroe[] {
  switch (accion.tipo) {
    case "reclutar":
      return [...estado, accion.heroe];
    case "retirar":
      return estado.filter((_, posicion) => posicion !== accion.indice);
  }
}
