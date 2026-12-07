import { describe, expect, it } from "vitest";
import { validarUrlApi } from "../packages/dominio/entorno";

describe("validarUrlApi", () => {
  it("acepta la URL pública de la API y le quita la barra final", () => {
    expect(validarUrlApi("https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/")).toEqual({
      ok: true,
      url: "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1",
    });
  });

  it("si falta la variable, el mensaje dice cómo arreglarlo", () => {
    const resultado = validarUrlApi(undefined);
    expect(resultado.ok).toBe(false);
    if (!resultado.ok) expect(resultado.mensaje).toContain("Falta la variable VITE_NEXO_API");
    expect(validarUrlApi("   ").ok).toBe(false);
  });

  it("rechaza lo que no es una URL http(s)", () => {
    expect(validarUrlApi("frontend-ucaldas").ok).toBe(false);
    expect(validarUrlApi("ftp://ejemplo.com/api").ok).toBe(false);
  });
});
