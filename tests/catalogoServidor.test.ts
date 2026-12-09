import { afterEach, describe, expect, it, vi } from "vitest";
import { cargarCatalogoServidor } from "../apps/web/lib/catalogoServidor";
import { ErrorValidacion, interpretarCatalogo } from "../packages/dominio/catalogo";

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
const apagon = {
  id: 1,
  nombre: "Apagón en el puerto",
  presupuesto: 100,
  objetivo: 180,
  rolesRequeridos: ["Vanguardia"],
};

// Respuesta mínima que usa cargarCatalogoServidor: ok, status y json().
function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

function simularFetch(implementacion: () => Promise<unknown>) {
  const fetchFalso = vi.fn(implementacion);
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cargarCatalogoServidor (apps/web/lib, código aprobado)", () => {
  it("pide {api}/catalogo con cache no-store cuando la URL no trae barra final", async () => {
    const fetchFalso = simularFetch(async () => respuesta(200, { heroes: [] }));
    await cargarCatalogoServidor(API);
    expect(fetchFalso).toHaveBeenCalledWith(API + "/catalogo", { cache: "no-store" });
  });

  it("quita una o varias barras finales sin duplicar la barra", async () => {
    const fetchFalso = simularFetch(async () => respuesta(200, { heroes: [] }));
    await cargarCatalogoServidor(API + "/");
    await cargarCatalogoServidor(API + "///");
    expect(fetchFalso).toHaveBeenNthCalledWith(1, API + "/catalogo", { cache: "no-store" });
    expect(fetchFalso).toHaveBeenNthCalledWith(2, API + "/catalogo", { cache: "no-store" });
  });

  it("usa la URL recibida y devuelve lo que responde la API, sin datos fijos", async () => {
    const primera = { heroes: [voltaria], misiones: [] };
    const segunda = { heroes: [], misiones: [apagon] };
    const fetchFalso = simularFetch(async () => respuesta(200, primera));
    expect(await cargarCatalogoServidor("https://otra.api/v9")).toEqual(primera);
    expect(fetchFalso).toHaveBeenCalledWith("https://otra.api/v9/catalogo", { cache: "no-store" });
    fetchFalso.mockImplementation(async () => respuesta(200, segunda));
    expect(await cargarCatalogoServidor(API)).toEqual(segunda);
  });

  it("lanza un error HTTP con el status cuando la respuesta no es ok", async () => {
    simularFetch(async () => respuesta(503, { error: "caído" }));
    await expect(cargarCatalogoServidor(API)).rejects.toMatchObject({ message: "HTTP 503", status: 503 });
    simularFetch(async () => respuesta(404, {}));
    await expect(cargarCatalogoServidor(API)).rejects.toMatchObject({ message: "HTTP 404", status: 404 });
  });

  it("propaga el error de red tal cual", async () => {
    const sinRed = new TypeError("Failed to fetch");
    simularFetch(async () => {
      throw sinRed;
    });
    await expect(cargarCatalogoServidor(API)).rejects.toBe(sinRed);
  });
});

describe("interpretarCatalogo (valida el unknown de /catalogo)", () => {
  it("devuelve héroes y misiones validados y descarta campos que no están en el esquema", () => {
    const datos = { heroes: [{ ...voltaria, slug: "voltaria", poder: "Energía" }], misiones: [apagon], lugares: [] };
    expect(interpretarCatalogo(datos)).toEqual({ heroes: [voltaria], misiones: [apagon] });
  });

  it("conserva una misión publicada por coordinación, que llega sin riesgo ni descripcion", () => {
    // Forma real de la misión n.º 7 en /catalogo tras un POST /misiones (2026-12-09).
    const publicada = {
      nombre: "Defensa del Puerto Cristal",
      lugarId: 1,
      presupuesto: 120,
      objetivo: 200,
      rolesRequeridos: ["Vanguardia", "Control", "Soporte"],
      id: 7,
    };
    const { misiones } = interpretarCatalogo({ heroes: [], misiones: [apagon, publicada] });
    expect(misiones.map((mision) => mision.id)).toEqual([1, 7]);
    expect(misiones[1].nombre).toBe("Defensa del Puerto Cristal");
  });

  it("lanza ErrorValidacion con la ruta del campo inválido", () => {
    const datos = { heroes: [{ ...voltaria, coste: "18" }], misiones: [] };
    expect(() => interpretarCatalogo(datos)).toThrow(ErrorValidacion);
    expect(() => interpretarCatalogo(datos)).toThrow(/catalogo\.heroes\[0\]\.coste/);
  });

  it("no acepta respuestas sin misiones ni valores que no son objetos", () => {
    expect(() => interpretarCatalogo({ heroes: [] })).toThrow(/catalogo\.misiones/);
    expect(() => interpretarCatalogo(null)).toThrow(ErrorValidacion);
    expect(() => interpretarCatalogo("<html>")).toThrow(ErrorValidacion);
  });
});
