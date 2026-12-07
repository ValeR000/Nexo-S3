import { afterEach, describe, expect, it, vi } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";
import { cargarJSON } from "../packages/dominio/cargar";
import { cargarHeroes, clasificarFallo, ErrorValidacion } from "../packages/dominio/catalogo";

function responder(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });
}

function crearHeroe(id: number): Heroe {
  return { id, nombre: "Héroe " + id, rol: "Vanguardia", coste: 20, fuerza: 50, inteligencia: 50, velocidad: 50 };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cargarJSON", () => {
  it("devuelve el JSON de una respuesta 200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => responder({ hola: "nexo" })),
    );
    await expect(cargarJSON<unknown>("https://api.test/datos")).resolves.toEqual({ hola: "nexo" });
  });

  it("rechaza una respuesta 404", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => responder({ error: "no existe" }, 404)),
    );
    await expect(cargarJSON<unknown>("https://api.test/heroes?pagina=4")).rejects.toThrow(
      "Error 404 al cargar https://api.test/heroes?pagina=4",
    );
  });

  it("envía la señal de cancelación a fetch", async () => {
    const fetchSimulado = vi.fn(async () => responder([]));
    vi.stubGlobal("fetch", fetchSimulado);
    const controller = new AbortController();
    await cargarJSON<unknown>("https://api.test/datos", controller.signal);
    expect(fetchSimulado).toHaveBeenCalledWith("https://api.test/datos", { signal: controller.signal });
  });

  it("una petición abortada rechaza con AbortError", async () => {
    // Igual que el fetch real: si la señal se aborta, la promesa rechaza con signal.reason (un AbortError).
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
          }),
      ),
    );
    const controller = new AbortController();
    const promesa = cargarJSON<unknown>("https://api.test/lento", controller.signal);
    controller.abort();
    await expect(promesa).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("cargarHeroes", () => {
  it("pide las tres páginas y une sus results", async () => {
    const fetchSimulado = vi.fn(async (url: string) => {
      const pagina = Number(new URL(url).searchParams.get("pagina"));
      return responder({ count: 3, next: null, previous: null, results: [crearHeroe(pagina)] });
    });
    vi.stubGlobal("fetch", fetchSimulado);
    const heroes = await cargarHeroes("https://api.test");
    expect(fetchSimulado).toHaveBeenCalledTimes(3);
    expect(heroes.map((h) => h.id)).toEqual([1, 2, 3]);
  });

  it("rechaza con ErrorValidacion si una página no cumple el esquema", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const pagina = Number(new URL(url).searchParams.get("pagina"));
        const heroe = pagina === 2 ? { ...crearHeroe(2), coste: "120" } : crearHeroe(pagina);
        return responder({ count: 3, next: null, previous: null, results: [heroe] });
      }),
    );
    const promesa = cargarHeroes("https://api.test");
    await expect(promesa).rejects.toBeInstanceOf(ErrorValidacion);
    await expect(promesa).rejects.toThrow("página 2: el campo results[0].coste");
  });
});

describe("clasificarFallo", () => {
  it("distingue cancelación, red, HTTP y validación", () => {
    expect(clasificarFallo(new DOMException("aborted", "AbortError"))).toEqual({ tipo: "cancelado" });
    expect(clasificarFallo(new TypeError("Failed to fetch")).tipo).toBe("red");
    expect(clasificarFallo(new Error("Error 404 al cargar https://api.test/x"))).toEqual({
      tipo: "http",
      mensaje: "La API respondió con error HTTP 404 (recurso o página inexistente)",
    });
    expect(clasificarFallo(new ErrorValidacion("página 1: …")).tipo).toBe("validacion");
  });
});
