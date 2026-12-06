import { describe, expect, it } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";
import { reclutar, sumarCreditos } from "../packages/dominio/reclutar";

function crearHeroe(id: number, coste = 20): Heroe {
  return { id, nombre: "Héroe " + id, rol: "Vanguardia", coste, fuerza: 50, inteligencia: 50, velocidad: 50 };
}

// Object.freeze congela el array en su sitio: si reclutar intentara mutarlo (push), lanzaría un TypeError.
function equipoCongelado(...heroes: Heroe[]): Heroe[] {
  const equipo: Heroe[] = [...heroes];
  Object.freeze(equipo);
  return equipo;
}

describe("reclutar", () => {
  it("devuelve un array nuevo con el héroe y no modifica el original", () => {
    const original = equipoCongelado(crearHeroe(1), crearHeroe(2));
    const nuevo = reclutar(original, crearHeroe(3));
    expect(nuevo).not.toBe(original);
    expect(nuevo.map((h) => h.id)).toEqual([1, 2, 3]);
    expect(original).toHaveLength(2);
    expect(original.map((h) => h.id)).toEqual([1, 2]);
  });

  it("no agrega un héroe que ya está en el equipo", () => {
    const original = equipoCongelado(crearHeroe(1), crearHeroe(2));
    const resultado = reclutar(original, crearHeroe(2));
    expect(resultado).toBe(original);
    expect(resultado).toHaveLength(2);
  });

  it("no agrega un quinto integrante", () => {
    const original = equipoCongelado(crearHeroe(1), crearHeroe(2), crearHeroe(3), crearHeroe(4));
    const resultado = reclutar(original, crearHeroe(5));
    expect(resultado).toBe(original);
    expect(resultado).toHaveLength(4);
  });
});

describe("sumarCreditos", () => {
  it("suma todos los costes que recibe con rest", () => {
    expect(sumarCreditos(20, 30, 40)).toBe(90);
  });

  it("devuelve 0 sin argumentos", () => {
    expect(sumarCreditos()).toBe(0);
  });
});
