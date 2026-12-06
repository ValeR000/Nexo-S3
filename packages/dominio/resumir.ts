import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  const coste = equipo.reduce((total, heroe) => total + heroe.coste, 0);
  const potencia = Math.round(
    equipo.reduce(
      (total, heroe) => total + (heroe.fuerza + heroe.inteligencia + heroe.velocidad) / 3,
      0
    )
  );
  const roles = equipo
    .map((heroe) => heroe.rol)
    .filter((rol, indice, todos) => todos.indexOf(rol) === indice);
  return { coste, potencia, roles };
}
