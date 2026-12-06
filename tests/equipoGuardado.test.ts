import { describe, expect, it } from "vitest";
import { leerEquipoGuardado, serializarEquipo } from "../packages/dominio/equipoGuardado";

describe("leerEquipoGuardado", () => {
  it("devuelve los ids guardados si son válidos", () => {
    expect(leerEquipoGuardado("[3,1,7]")).toEqual([3, 1, 7]);
  });

  it("empieza vacío si no hay nada guardado", () => {
    expect(leerEquipoGuardado(null)).toEqual([]);
  });

  it("rechaza texto que no es JSON", () => {
    expect(leerEquipoGuardado("{roto")).toEqual([]);
  });

  it("rechaza lo que no es una lista de números", () => {
    expect(leerEquipoGuardado('{"ids":[1,2]}')).toEqual([]);
    expect(leerEquipoGuardado('["1","2"]')).toEqual([]);
    expect(leerEquipoGuardado("[1,null]")).toEqual([]);
    expect(leerEquipoGuardado("42")).toEqual([]);
  });

  it("rechaza ids no enteros, negativos o cero", () => {
    expect(leerEquipoGuardado("[1.5]")).toEqual([]);
    expect(leerEquipoGuardado("[-2]")).toEqual([]);
    expect(leerEquipoGuardado("[0]")).toEqual([]);
  });

  it("rechaza más de 4 ids o ids repetidos (reglas del equipo)", () => {
    expect(leerEquipoGuardado("[1,2,3,4,5]")).toEqual([]);
    expect(leerEquipoGuardado("[1,1]")).toEqual([]);
  });
});

describe("serializarEquipo", () => {
  it("guarda los ids como JSON", () => {
    expect(serializarEquipo([2, 5])).toBe("[2,5]");
  });

  it("devuelve null con el equipo vacío para borrar la clave", () => {
    expect(serializarEquipo([])).toBeNull();
  });

  it("lo que se guarda se vuelve a leer igual", () => {
    expect(leerEquipoGuardado(serializarEquipo([4, 9, 1]))).toEqual([4, 9, 1]);
  });
});
