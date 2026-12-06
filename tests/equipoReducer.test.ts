import { describe, expect, it } from "vitest";
import { equipoReducer } from "../packages/dominio/equipoReducer";

// Object.freeze: si el reducer intentara mutar el estado (push, splice…), lanzaría un TypeError.
function congelado(...ids: number[]): number[] {
  const estado = [...ids];
  Object.freeze(estado);
  return estado;
}

describe("equipoReducer · añadir", () => {
  it("devuelve un array nuevo con el id y no modifica el anterior", () => {
    const anterior = congelado(1, 2);
    const siguiente = equipoReducer(anterior, { tipo: "añadir", id: 3 });
    expect(siguiente).not.toBe(anterior);
    expect(siguiente).toEqual([1, 2, 3]);
    expect(anterior).toEqual([1, 2]);
  });

  it("no duplica un héroe que ya está y devuelve el mismo estado", () => {
    const anterior = congelado(1, 2);
    const siguiente = equipoReducer(anterior, { tipo: "añadir", id: 2 });
    expect(siguiente).toBe(anterior);
  });

  it("no pasa de 4 integrantes", () => {
    const anterior = congelado(1, 2, 3, 4);
    const siguiente = equipoReducer(anterior, { tipo: "añadir", id: 5 });
    expect(siguiente).toBe(anterior);
    expect(siguiente).toHaveLength(4);
  });
});

describe("equipoReducer · retirar", () => {
  it("quita el id indicado sin modificar el anterior", () => {
    const anterior = congelado(1, 2, 3);
    const siguiente = equipoReducer(anterior, { tipo: "retirar", id: 2 });
    expect(siguiente).toEqual([1, 3]);
    expect(anterior).toEqual([1, 2, 3]);
  });

  it("si el id no está en el equipo deja los mismos ids sin modificar el anterior", () => {
    const anterior = congelado(1, 2);
    expect(equipoReducer(anterior, { tipo: "retirar", id: 9 })).toEqual([1, 2]);
    expect(anterior).toEqual([1, 2]);
  });
});

describe("equipoReducer · vaciar", () => {
  it("deja el equipo vacío sin modificar el anterior", () => {
    const anterior = congelado(1, 2, 3);
    const siguiente = equipoReducer(anterior, { tipo: "vaciar" });
    expect(siguiente).toEqual([]);
    expect(anterior).toEqual([1, 2, 3]);
  });

  it("si ya estaba vacío sigue vacío", () => {
    const anterior = congelado();
    expect(equipoReducer(anterior, { tipo: "vaciar" })).toEqual([]);
  });
});
