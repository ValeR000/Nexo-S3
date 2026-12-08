// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { useCatalogo } from "../labs/vite/src/useCatalogo";
import { Catalogo } from "../labs/vite/src/Catalogo";
import { EquipoContext } from "../labs/vite/src/EquipoContext";

const API = "https://api.prueba/v1";

// Respuesta mínima que usa cargarJSON: ok, status y json().
function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

// Una página válida de /heroes con un héroe cuyo id es el número de página.
function datosPara(url: string): unknown {
  const pagina = /pagina=(\d+)/.exec(url);
  if (!pagina) return { count: 0, next: null, previous: null, results: [] };
  const id = Number(pagina[1]);
  return {
    count: 3,
    next: null,
    previous: null,
    results: [{ id, nombre: "Héroe " + id, rol: "Control", coste: 10, fuerza: 1, inteligencia: 1, velocidad: 1 }],
  };
}

// fetch simulado: mientras `falla` es true responde 500 al instante; después deja cada respuesta pendiente
// hasta que la prueba llama a liberar(), para poder ver el estado "cargando" antes de "listo".
let falla = true;
let pendientes: Array<() => void> = [];
const fetchFalso = vi.fn((url: string) => {
  if (falla) return Promise.resolve(respuesta(500, {}));
  return new Promise((resolver) => pendientes.push(() => resolver(respuesta(200, datosPara(url)))));
});
async function liberar() {
  await act(async () => {
    pendientes.forEach((resolver) => resolver());
    pendientes = [];
  });
}

beforeEach(() => {
  falla = true;
  pendientes = [];
  fetchFalso.mockClear();
  vi.stubGlobal("fetch", fetchFalso);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useCatalogo · reintentar", () => {
  it("tras un error, reintentar pasa a cargando y luego a listo", async () => {
    const { result } = renderHook(() => useCatalogo(API));
    expect(result.current.catalogo.estado).toBe("cargando");
    await waitFor(() => expect(result.current.catalogo.estado).toBe("error"));

    falla = false;
    act(() => result.current.reintentar());
    // Sin esperar a la red: "cargando" se deriva de la nueva clave (url + intento).
    expect(result.current.catalogo.estado).toBe("cargando");
    await waitFor(() => expect(pendientes).toHaveLength(4)); // 3 páginas de héroes + misiones
    expect(result.current.catalogo.estado).toBe("cargando");

    await liberar();
    await waitFor(() => expect(result.current.catalogo.estado).toBe("listo"));
    const { catalogo } = result.current;
    if (catalogo.estado === "listo") expect(catalogo.datos.map((heroe) => heroe.id)).toEqual([1, 2, 3]);
    expect(fetchFalso).toHaveBeenCalledTimes(8); // 4 peticiones en la carga fallida + 4 en el reintento
  });
});

describe("Catalogo · botón Reintentar", () => {
  it("al pulsar Reintentar muestra «Cargando héroes…» y luego la lista", async () => {
    render(
      <EquipoContext.Provider value={{ ids: [], despachar: vi.fn() }}>
        <Catalogo url={API} />
      </EquipoContext.Provider>,
    );
    const reintentar = await screen.findByRole("button", { name: "Reintentar" });
    expect(screen.getByRole("alert")).toHaveTextContent("HTTP 500");

    falla = false;
    fireEvent.click(reintentar);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando héroes…");

    await waitFor(() => expect(pendientes).toHaveLength(4));
    await liberar();
    expect(await screen.findByRole("button", { name: "Héroe 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Héroe 3" })).toBeInTheDocument();
    expect(screen.queryByText("Cargando héroes…")).not.toBeInTheDocument();
  });
});
