import { afterEach, describe, expect, it, vi } from "vitest";
import { obtenerHeroe, obtenerHeroes, obtenerTodosLosHeroes } from "../apps/web/lib/catalogo";
import { crearEquipo } from "../apps/web/lib/equipos";
import { BASE, describirError, esErrorHttp, extraerMensaje } from "../apps/web/lib/http";
import * as aprobado from "../apps/web/lib/servicios";
import { ErrorValidacion, paginaDesdeNext } from "../packages/dominio/catalogo";

const voltaria = {
  id: 1,
  nombre: "Voltaria",
  rol: "Vanguardia",
  coste: 18,
  fuerza: 45,
  inteligencia: 50,
  velocidad: 40,
};
const orbita = { id: 2, nombre: "Órbita", rol: "Control", coste: 25, fuerza: 58, inteligencia: 67, velocidad: 59 };
const pagina1 = { count: 2, next: BASE + "/heroes?pagina=2", previous: null, results: [voltaria] };
const pagina2 = { count: 2, next: null, previous: BASE + "/heroes?pagina=1", results: [orbita] };
const equipoCreado = {
  id: 9,
  usuarioId: 3,
  nombre: "Alfa",
  integrantes: [1, 2],
  coste: 43,
  potencia: 106,
  roles: ["Vanguardia", "Control"],
};

// Respuesta mínima que usa pedir: ok, status y json().
function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

function simularFetch(implementacion: (url: string) => Promise<unknown>) {
  const fetchFalso = vi.fn(implementacion);
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("obtenerHeroes (GET paginado)", () => {
  it("pide /heroes?pagina=N y conserva count, next, previous y results", async () => {
    const fetchFalso = simularFetch(async () => respuesta(200, pagina1));
    expect(await obtenerHeroes(1)).toEqual(pagina1);
    expect(fetchFalso).toHaveBeenCalledWith(BASE + "/heroes?pagina=1", undefined);
  });

  it("valida con Zod: una página con un coste en texto lanza ErrorValidacion", async () => {
    simularFetch(async () => respuesta(200, { ...pagina1, results: [{ ...voltaria, coste: "18" }] }));
    await expect(obtenerHeroes(1)).rejects.toThrow(ErrorValidacion);
    await expect(obtenerHeroes(1)).rejects.toThrow(/página 1: el campo results\[0\]\.coste/);
  });

  it("obtenerTodosLosHeroes sigue next hasta null, en orden", async () => {
    const fetchFalso = simularFetch(async (url) => respuesta(200, url.endsWith("pagina=1") ? pagina1 : pagina2));
    expect(await obtenerTodosLosHeroes()).toEqual([voltaria, orbita]);
    expect(fetchFalso.mock.calls.map(([url]) => url)).toEqual([BASE + "/heroes?pagina=1", BASE + "/heroes?pagina=2"]);
  });

  it("obtenerTodosLosHeroes se detiene si next se repite sin fin", async () => {
    simularFetch(async () => respuesta(200, { ...pagina1, next: BASE + "/heroes?pagina=1" }));
    await expect(obtenerTodosLosHeroes(3)).rejects.toThrow("más de 3 páginas");
  });
});

describe("obtenerHeroe (GET detalle)", () => {
  it("usa el id recibido y devuelve el héroe validado", async () => {
    const fetchFalso = simularFetch(async () => respuesta(200, { ...orbita, slug: "orbita" }));
    expect(await obtenerHeroe(2)).toEqual(orbita);
    expect(fetchFalso).toHaveBeenCalledWith(BASE + "/heroes/2", undefined);
  });

  it("un 404 lanza un error con status 404 y el mensaje de la API", async () => {
    simularFetch(async () => respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Recurso inexistente" } }));
    await expect(obtenerHeroe(99999)).rejects.toMatchObject({
      message: "Recurso inexistente",
      status: 404,
      mensaje: "Recurso inexistente",
    });
  });
});

describe("crearEquipo (POST)", () => {
  it("envía POST con Content-Type, Authorization con el token y el body en JSON", async () => {
    const fetchFalso = simularFetch(async () => respuesta(201, equipoCreado));
    const datos = { nombre: "Alfa", integrantes: [1, 2] };
    expect(await crearEquipo("token-123", datos)).toEqual(equipoCreado);
    expect(fetchFalso).toHaveBeenCalledWith(BASE + "/equipos", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer token-123" },
      body: JSON.stringify(datos),
    });
  });

  it("sin sesión propaga el 401 con el mensaje de la API", async () => {
    simularFetch(async () => respuesta(401, { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } }));
    const error: unknown = await crearEquipo("", { nombre: "Alfa", integrantes: [1, 2] }).catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 401, mensaje: "Inicia sesión", message: "Inicia sesión" });
    expect(esErrorHttp(error)).toBe(true);
    expect(describirError(error)).toBe("La API respondió 401: Inicia sesión");
  });

  it("un 400 conserva error.mensaje; sin JSON queda «HTTP 500»", async () => {
    simularFetch(async () => respuesta(400, { error: { codigo: "HTTP_400", mensaje: "Nombre muy corto" } }));
    await expect(crearEquipo("t", { nombre: "A", integrantes: [1] })).rejects.toMatchObject({
      status: 400,
      mensaje: "Nombre muy corto",
    });
    simularFetch(async () => ({
      ok: false,
      status: 500,
      json: async () => {
        throw new SyntaxError("no es JSON");
      },
    }));
    await expect(crearEquipo("t", { nombre: "Alfa", integrantes: [1, 2] })).rejects.toMatchObject({
      status: 500,
      mensaje: "HTTP 500",
    });
  });

  it("propaga el error de red tal cual", async () => {
    const sinRed = new TypeError("Failed to fetch");
    simularFetch(async () => {
      throw sinRed;
    });
    await expect(crearEquipo("t", { nombre: "Alfa", integrantes: [1, 2] })).rejects.toBe(sinRed);
    await expect(obtenerHeroes(1)).rejects.toBe(sinRed);
    expect(esErrorHttp(sinRed)).toBe(false);
    expect(describirError(sinRed)).toMatch(/Error de red/);
  });
});

describe("apoyos de los servicios", () => {
  it("extraerMensaje lee mensaje, error en texto y error.mensaje", () => {
    expect(extraerMensaje({ mensaje: "a" })).toBe("a");
    expect(extraerMensaje({ error: "b" })).toBe("b");
    expect(extraerMensaje({ error: { codigo: "X", mensaje: "c" } })).toBe("c");
    expect(extraerMensaje({ error: { codigo: "X" } })).toBeUndefined();
    expect(extraerMensaje(null)).toBeUndefined();
  });

  it("paginaDesdeNext saca el número de página o null", () => {
    expect(paginaDesdeNext(BASE + "/heroes?pagina=2")).toBe(2);
    expect(paginaDesdeNext(null)).toBeNull();
    expect(paginaDesdeNext("/heroes?pagina=abc")).toBeNull();
    expect(paginaDesdeNext("/heroes")).toBeNull();
  });
});

describe("lib/servicios.ts (código aprobado, como referencia)", () => {
  it("mismo comportamiento: GET con id, POST con token y error con status y mensaje", async () => {
    const fetchFalso = simularFetch(async () => respuesta(200, voltaria));
    expect(await aprobado.obtenerHeroe(1)).toEqual(voltaria);
    expect(fetchFalso).toHaveBeenCalledWith("https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/heroes/1", undefined);
    simularFetch(async () => respuesta(401, { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } }));
    await expect(aprobado.crearEquipo("", { nombre: "Alfa", integrantes: [1, 2] })).rejects.toMatchObject({
      status: 401,
      mensaje: "Inicia sesión",
    });
  });
});
