import type { Heroe } from "./tipos";

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  const yaEsta = equipo.some((integrante) => integrante.id === heroe.id);
  if (yaEsta || equipo.length >= 4) return equipo;
  return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((total, coste) => total + coste, 0);
}
