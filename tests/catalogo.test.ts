import { describe, expect, it } from "vitest";
import textoFixture from "../labs/vite/src/fixtures/catalogo-invalido.json?raw";
import { validarCatalogo } from "../packages/dominio/esquemas";

describe("validarCatalogo", () => {
  it("rechaza el fixture con un coste como texto y señala heroes[1].coste", () => {
    const datos: unknown = JSON.parse(textoFixture);
    const resultado = validarCatalogo(datos);
    expect(resultado.estado).toBe("error");
    if (resultado.estado === "error") {
      expect(resultado.mensaje).toContain("heroes[1].coste");
    }
  });

  it("rechaza una respuesta que no es un objeto", () => {
    expect(validarCatalogo(null).estado).toBe("error");
  });
});
