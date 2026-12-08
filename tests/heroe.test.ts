import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cargarHeroe, ErrorValidacion, idHeroeDesdeTexto } from "../packages/dominio/catalogo";
import { rutaHeroe } from "../apps/web/components/EnlaceHeroe";

const API = "https://api.prueba/v2";
const voltaria = {
  id: 1,
  nombre: "Voltaria",
  rol: "Vanguardia",
  coste: 18,
  fuerza: 45,
  inteligencia: 50,
  velocidad: 40,
};

function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

describe("idHeroeDesdeTexto (segmento /heroes/[id])", () => {
  it("acepta enteros positivos", () => {
    expect(idHeroeDesdeTexto("1")).toBe(1);
    expect(idHeroeDesdeTexto("99999")).toBe(99999);
  });

  it("rechaza texto, cero, negativos, decimales y ceros a la izquierda", () => {
    for (const texto of ["abc", "0", "-3", "2.5", "07", "", "1e3", " 1"]) {
      expect(idHeroeDesdeTexto(texto)).toBeNull();
    }
  });
});

describe("cargarHeroe (API v2)", () => {
  const fetchFalso = vi.fn();
  beforeEach(() => {
    fetchFalso.mockReset();
    vi.stubGlobal("fetch", fetchFalso);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("pide /heroes/{id} y devuelve el héroe validado", async () => {
    fetchFalso.mockResolvedValue(respuesta(200, { ...voltaria, slug: "voltaria", descripcion: "…" }));
    await expect(cargarHeroe(API, 1)).resolves.toEqual(voltaria);
    expect(fetchFalso).toHaveBeenCalledWith(API + "/heroes/1", { signal: undefined });
  });

  it("con 404 devuelve null (la página llama a notFound)", async () => {
    fetchFalso.mockResolvedValue(respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Recurso inexistente" } }));
    await expect(cargarHeroe(API, 99999)).resolves.toBeNull();
  });

  it("con otro error HTTP lanza (lo muestra error.tsx)", async () => {
    fetchFalso.mockResolvedValue(respuesta(500, {}));
    await expect(cargarHeroe(API, 1)).rejects.toThrow("Error 500");
  });

  it("si la respuesta no cumple el esquema lanza ErrorValidacion", async () => {
    fetchFalso.mockResolvedValue(respuesta(200, { ...voltaria, coste: "18" }));
    await expect(cargarHeroe(API, 1)).rejects.toBeInstanceOf(ErrorValidacion);
  });
});

describe("rutaHeroe (EnlaceHeroe, código de la plataforma)", () => {
  it("construye la ruta del expediente con distintos IDs", () => {
    expect(rutaHeroe(1)).toBe("/heroes/1");
    expect(rutaHeroe(37)).toBe("/heroes/37");
  });

  it("rechaza cero, negativos y decimales", () => {
    for (const id of [0, -1, 2.5, Number.NaN]) {
      expect(() => rutaHeroe(id)).toThrow("ID de héroe inválido");
    }
  });
});
