import type { Heroe } from "@dominio/tipos";

// Presupuesto de la misión 1 de la API v1 («Apagón en el puerto»).
export const LIMITE = 100;

// Lista fija copiada del catálogo v1 (GET /heroes, página 1, 2026-12-08) sin el arte.
// Es fija para que las dos versiones reciban exactamente los mismos datos y las medidas no dependan de la red.
export const HEROES: Heroe[] = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18, fuerza: 45, inteligencia: 50, velocidad: 40 },
  { id: 2, nombre: "Órbita", rol: "Control", coste: 25, fuerza: 58, inteligencia: 67, velocidad: 59 },
  { id: 3, nombre: "Cobalto", rol: "Soporte", coste: 32, fuerza: 71, inteligencia: 84, velocidad: 78 },
  { id: 4, nombre: "Bruma", rol: "Vanguardia", coste: 39, fuerza: 84, inteligencia: 51, velocidad: 97 },
  { id: 5, nombre: "Prisma", rol: "Control", coste: 23, fuerza: 97, inteligencia: 68, velocidad: 56 },
  { id: 6, nombre: "Raíz", rol: "Soporte", coste: 30, fuerza: 55, inteligencia: 85, velocidad: 75 },
];
