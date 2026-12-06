import { describe, expect, it } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";
import { filtrarHeroes } from "../packages/dominio/filtrar";

function crearHeroe(id: number, nombre: string): Heroe {
  return { id, nombre, rol: "Vanguardia", coste: 20, fuerza: 50, inteligencia: 50, velocidad: 50 };
}

const heroes: Heroe[] = [crearHeroe(1, "Voltaria"), crearHeroe(2, "Bruma"), crearHeroe(3, "Órbita")];

describe("filtrarHeroes", () => {
  it("encuentra a Bruma aunque se escriba BRUMA", () => {
    expect(filtrarHeroes(heroes, "BRUMA").map((h) => h.nombre)).toEqual(["Bruma"]);
  });

  it("con texto vacío conserva todos los héroes", () => {
    expect(filtrarHeroes(heroes, "")).toEqual(heroes);
    expect(filtrarHeroes(heroes, "   ")).toEqual(heroes);
  });

  it("con un texto que no coincide devuelve []", () => {
    expect(filtrarHeroes(heroes, "inexistente")).toEqual([]);
  });
});
