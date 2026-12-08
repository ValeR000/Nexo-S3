import { signal, computed } from "@preact/signals-core";

export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);
  const disponible = computed(() => limite - costes.value.reduce((total, coste) => total + coste, 0));

  const añadir = (coste: number) => {
    costes.value = [...costes.value, coste];
  };

  const retirar = (indice: number) => {
    costes.value = costes.value.filter((_, posicion) => posicion !== indice);
  };

  return { costes, disponible, añadir, retirar };
}
