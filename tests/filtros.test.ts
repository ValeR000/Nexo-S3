import { describe, expect, it } from "vitest";
import { serializarFiltros } from "../packages/dominio/filtros";

describe("serializarFiltros", () => {
  it("incluye nombre y rol", () => {
    expect(serializarFiltros("bruma", "Vanguardia")).toBe("nombre=bruma&rol=Vanguardia");
  });

  it("codifica la ñ y la conserva al decodificar", () => {
    const texto = serializarFiltros("Peña", "Señal");
    expect(texto).toBe("nombre=Pe%C3%B1a&rol=Se%C3%B1al");
    expect(new URLSearchParams(texto).get("nombre")).toBe("Peña");
  });

  it("codifica los espacios como + y los conserva al decodificar", () => {
    const texto = serializarFiltros("dama de la bruma", "");
    expect(texto).toBe("nombre=dama+de+la+bruma&rol=");
    expect(new URLSearchParams(texto).get("nombre")).toBe("dama de la bruma");
  });

  it("codifica & para que no parta el parámetro", () => {
    const texto = serializarFiltros("Rayo & Trueno", "Apoyo");
    expect(texto).toBe("nombre=Rayo+%26+Trueno&rol=Apoyo");
    expect(new URLSearchParams(texto).get("nombre")).toBe("Rayo & Trueno");
    expect(new URLSearchParams(texto).get("rol")).toBe("Apoyo");
  });

  it("admite filtros vacíos", () => {
    expect(serializarFiltros("", "")).toBe("nombre=&rol=");
  });

  it("ida y vuelta con URLSearchParams devuelve los mismos valores", () => {
    const casos: [string, string][] = [
      ["Peña & Ñu", "Vanguardia"],
      ["  dos  espacios ", "Señal"],
      ["", ""],
      ["50%=?#/", "a+b"],
    ];
    for (const [nombre, rol] of casos) {
      const parametros = new URLSearchParams(serializarFiltros(nombre, rol));
      expect({ nombre: parametros.get("nombre"), rol: parametros.get("rol") }).toEqual({ nombre, rol });
    }
  });
});
