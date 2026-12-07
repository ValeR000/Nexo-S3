import { describe, expect, it } from "vitest";
import { escribirFiltros, leerFiltros } from "../packages/dominio/filtrosUrl";

describe("leerFiltros", () => {
  it("lee el nombre, el rol y la misión de la URL", () => {
    expect(leerFiltros("?nombre=bruma&rol=Vanguardia&mision=2")).toEqual({
      nombre: "bruma",
      rol: "Vanguardia",
      mision: 2,
    });
  });

  it("sin parámetros devuelve filtros vacíos y ninguna misión", () => {
    expect(leerFiltros("")).toEqual({ nombre: "", rol: "", mision: null });
  });

  it("decodifica espacios, acentos, ñ y &", () => {
    expect(leerFiltros("?nombre=dama+de%20la%20bruma").nombre).toBe("dama de la bruma");
    expect(leerFiltros("?nombre=%C3%A1guila").nombre).toBe("águila");
    expect(leerFiltros("?nombre=Pe%C3%B1a+%26+Ra").nombre).toBe("Peña & Ra");
  });

  it("ignora una misión que no es un entero positivo", () => {
    expect(leerFiltros("?mision=abc").mision).toBeNull();
    expect(leerFiltros("?mision=0").mision).toBeNull();
    expect(leerFiltros("?mision=-3").mision).toBeNull();
    expect(leerFiltros("?mision=2.5").mision).toBeNull();
  });
});

describe("escribirFiltros", () => {
  it("escribe nombre, rol y misión", () => {
    expect(escribirFiltros({ nombre: "bruma", rol: "Vanguardia", mision: 2 })).toBe(
      "?nombre=bruma&rol=Vanguardia&mision=2",
    );
  });

  it("quita los filtros vacíos y deja la URL limpia", () => {
    expect(escribirFiltros({ nombre: "", rol: "", mision: null }, "?nombre=bruma&rol=Vanguardia&mision=2")).toBe("");
    expect(escribirFiltros({ nombre: "", rol: "Vanguardia", mision: null })).toBe("?rol=Vanguardia");
  });

  it("conserva los demás parámetros, como ?lento=1", () => {
    expect(escribirFiltros({ nombre: "x", rol: "", mision: null }, "?lento=1&mision=4")).toBe("?lento=1&nombre=x");
  });

  it("lo que se escribe se vuelve a leer igual", () => {
    const filtros = { nombre: "Peña & dama de la bruma", rol: "Vanguardia", mision: 3 };
    expect(leerFiltros(escribirFiltros(filtros))).toEqual(filtros);
  });
});
