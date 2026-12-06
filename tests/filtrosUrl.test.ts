import { describe, expect, it } from "vitest";
import { escribirFiltros, leerFiltros } from "../packages/dominio/filtrosUrl";

describe("leerFiltros", () => {
  it("lee la búsqueda y la misión de la URL", () => {
    expect(leerFiltros("?q=bruma&mision=2")).toEqual({ q: "bruma", mision: 2 });
  });

  it("sin parámetros devuelve búsqueda vacía y ninguna misión", () => {
    expect(leerFiltros("")).toEqual({ q: "", mision: null });
  });

  it("decodifica espacios y acentos", () => {
    expect(leerFiltros("?q=dama+de%20la%20bruma").q).toBe("dama de la bruma");
    expect(leerFiltros("?q=%C3%A1guila").q).toBe("águila");
  });

  it("ignora una misión que no es un entero positivo", () => {
    expect(leerFiltros("?mision=abc").mision).toBeNull();
    expect(leerFiltros("?mision=0").mision).toBeNull();
    expect(leerFiltros("?mision=-3").mision).toBeNull();
    expect(leerFiltros("?mision=2.5").mision).toBeNull();
  });
});

describe("escribirFiltros", () => {
  it("escribe la búsqueda y la misión", () => {
    expect(escribirFiltros({ q: "bruma", mision: 2 })).toBe("?q=bruma&mision=2");
  });

  it("quita los filtros vacíos y deja la URL limpia", () => {
    expect(escribirFiltros({ q: "", mision: null }, "?q=bruma&mision=2")).toBe("");
  });

  it("conserva los demás parámetros, como ?lento=1", () => {
    expect(escribirFiltros({ q: "x", mision: null }, "?lento=1&mision=4")).toBe("?lento=1&q=x");
  });

  it("lo que se escribe se vuelve a leer igual", () => {
    const filtros = { q: "dama de la bruma", mision: 3 };
    expect(leerFiltros(escribirFiltros(filtros))).toEqual(filtros);
  });
});
