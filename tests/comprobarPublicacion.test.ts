import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

const FRONTEND = "https://nexo.example.app";
const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

// Simula fetch: responde con el estado indicado para cada URL; "red" hace que la petición falle.
function simularFetch(estados: Record<string, number | "red">) {
  const fetchSimulado = vi.fn(async (entrada: string | URL | Request) => {
    const url = String(entrada);
    const estado = estados[url];
    if (estado === undefined) throw new Error(`URL inesperada: ${url}`);
    if (estado === "red") throw new TypeError("fetch failed");
    return new Response(null, { status: estado });
  });
  vi.stubGlobal("fetch", fetchSimulado);
  return fetchSimulado;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("comprobarPublicacion (código aprobado)", () => {
  it("200 y 200 → lista true", async () => {
    simularFetch({ [`${FRONTEND}/catalogo`]: 200, [`${API}/salud`]: 200 });
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: true, frontend: 200, api: 200 });
  });

  it("consulta /catalogo y /salud sin duplicar barras, aunque las URLs terminen en una o varias /", async () => {
    const fetchSimulado = simularFetch({ [`${FRONTEND}/catalogo`]: 200, [`${API}/salud`]: 200 });
    const resultado = await comprobarPublicacion(`${FRONTEND}/`, `${API}///`);
    expect(resultado.lista).toBe(true);
    expect(fetchSimulado.mock.calls.map(([url]) => String(url)).sort()).toEqual(
      [`${API}/salud`, `${FRONTEND}/catalogo`].sort(),
    );
  });

  it("404 en el frontend → lista false y conserva el estado de la API", async () => {
    simularFetch({ [`${FRONTEND}/catalogo`]: 404, [`${API}/salud`]: 200 });
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: false, frontend: 404, api: 200 });
  });

  it("404 en la API → lista false y conserva el estado del frontend", async () => {
    simularFetch({ [`${FRONTEND}/catalogo`]: 200, [`${API}/salud`]: 404 });
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: false, frontend: 200, api: 404 });
  });

  it("error de red en el frontend → null, lista false y conserva la otra respuesta", async () => {
    simularFetch({ [`${FRONTEND}/catalogo`]: "red", [`${API}/salud`]: 200 });
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: false, frontend: null, api: 200 });
  });

  it("error de red en la API → null, lista false y conserva la otra respuesta", async () => {
    simularFetch({ [`${FRONTEND}/catalogo`]: 200, [`${API}/salud`]: "red" });
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: false, frontend: 200, api: null });
  });

  it("otro estado distinto de 200 (500, 301) no cuenta como listo", async () => {
    simularFetch({ [`${FRONTEND}/catalogo`]: 301, [`${API}/salud`]: 500 });
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: false, frontend: 301, api: 500 });
  });

  it("hace las dos peticiones a la vez: la del frontend no espera a la de la API", async () => {
    const pendientes: string[] = [];
    let liberar: () => void = () => {};
    const ambasIniciadas = new Promise<void>((resolver) => {
      liberar = resolver;
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (entrada: string | URL | Request) => {
        pendientes.push(String(entrada));
        if (pendientes.length === 2) liberar();
        await ambasIniciadas;
        return new Response(null, { status: 200 });
      }),
    );
    await expect(comprobarPublicacion(FRONTEND, API)).resolves.toEqual({ lista: true, frontend: 200, api: 200 });
    expect(pendientes).toHaveLength(2);
  });
});
