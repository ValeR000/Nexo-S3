import { batch, computed, signal, type ReadonlySignal } from "@preact/signals-core";
import { resumirEquipo } from "@dominio/resumir";
import type { Heroe } from "@dominio/tipos";
import { crearPresupuesto } from "./presupuesto";

// Potencia derivada: se recalcula sola cuando cambia la lista de héroes.
// Usa la fórmula del proyecto (resumirEquipo): suma las medias de cada héroe y redondea una sola vez, al final.
export function crearPotencia(heroes: ReadonlySignal<Heroe[]>): ReadonlySignal<number> {
  return computed(() => resumirEquipo(heroes.value).potencia);
}

// Equipo del laboratorio: el saldo sale del presupuesto aprobado (crearPresupuesto) y la potencia, de los héroes.
// Las dos listas van por posición: el héroe n tiene el coste n, así retirar(indice) quita lo mismo en ambas.
export function crearEquipoSignals(limite: number) {
  const presupuesto = crearPresupuesto(limite);
  const lista = signal<Heroe[]>([]);
  const potencia = crearPotencia(lista);
  // Hacia fuera solo se lee: los cambios pasan por reclutar y retirar, que mantienen las dos listas iguales.
  const heroes: ReadonlySignal<Heroe[]> = lista;

  // batch agrupa los dos cambios: quien lee saldo y potencia recibe un solo aviso, ya con los dos valores nuevos.
  const reclutar = (heroe: Heroe) => {
    batch(() => {
      lista.value = [...lista.value, heroe];
      presupuesto.añadir(heroe.coste);
    });
  };

  const retirar = (indice: number) => {
    batch(() => {
      lista.value = lista.value.filter((_, posicion) => posicion !== indice);
      presupuesto.retirar(indice);
    });
  };

  return { limite, heroes, disponible: presupuesto.disponible, potencia, reclutar, retirar };
}

export type EquipoSignals = ReturnType<typeof crearEquipoSignals>;
