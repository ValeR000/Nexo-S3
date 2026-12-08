// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CatalogoActualizable } from "../apps/web/components/CatalogoActualizable";
import { Planificador } from "../apps/web/components/Planificador";
import { EquipoProveedor } from "../apps/web/context/equipo";
import { cacheHeroes } from "../apps/web/lib/catalogoCliente";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/catalogo",
}));

const base = { rol: "Control", coste: 20, fuerza: 50, inteligencia: 50, velocidad: 50 };

// fetch simulado de GET /heroes?pagina=N: una sola página con los nombres que diga la prueba en ese momento.
let nombres = ["Voltaria", "Órbita"];
let falla = false;
const fetchFalso = vi.fn(async (url: string) => {
  if (falla) throw new TypeError("Failed to fetch");
  if (!url.includes("/heroes?pagina=1")) throw new Error("URL inesperada: " + url);
  const results = nombres.map((nombre, indice) => ({ id: indice + 1, nombre, ...base }));
  return new Response(JSON.stringify({ count: results.length, next: null, previous: null, results }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});

beforeEach(() => {
  nombres = ["Voltaria", "Órbita"];
  falla = false;
  fetchFalso.mockClear();
  vi.stubGlobal("fetch", fetchFalso);
  // La caché es un módulo de una sola instancia: cada prueba empieza sin datos.
  cacheHeroes.invalidar();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Planificador con la caché del catálogo", () => {
  function montar() {
    return render(
      <EquipoProveedor>
        <Planificador />
      </EquipoProveedor>,
    );
  }

  it("al volver a montarse (otra formación) reutiliza los héroes sin pedirlos otra vez", async () => {
    const primera = montar();
    expect(await screen.findByText("Voltaria")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    primera.unmount();

    montar();
    expect(await screen.findByText("Voltaria")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it("«Actualizar» invalida la caché y vuelve a cargar", async () => {
    montar();
    expect(await screen.findByText("Órbita")).toBeInTheDocument();

    nombres = ["Voltaria", "Órbita", "Cobalto"];
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(screen.getByRole("status")).toHaveTextContent("Cargando planificador…");
    expect(await screen.findByText("Cobalto")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });

  it("tras un error, «Reintentar» hace una carga nueva (la caché no guardó el fallo)", async () => {
    falla = true;
    montar();
    const reintentar = await screen.findByRole("button", { name: "Reintentar" });
    expect(fetchFalso).toHaveBeenCalledTimes(1);

    falla = false;
    fireEvent.click(reintentar);
    expect(await screen.findByText("Voltaria")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });
});

describe("CatalogoActualizable («Actualizar» en /catalogo)", () => {
  const iniciales = [{ id: 1, nombre: "Voltaria", ...base }];

  it("muestra los héroes del servidor sin pedir nada al montar", () => {
    render(<CatalogoActualizable heroesIniciales={iniciales} />);
    expect(screen.getByText("Voltaria")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 de 1 héroes");
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("«Actualizar» recarga con la caché y deja los datos para el planificador", async () => {
    nombres = ["Voltaria", "Órbita", "Cobalto"];
    render(<CatalogoActualizable heroesIniciales={iniciales} />);
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(screen.getByRole("button", { name: "Actualizando…" })).toBeDisabled();

    expect(await screen.findByText("Cobalto")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Actualizar" })).toBeEnabled();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
    // La misma caché ya tiene la carga nueva: obtener() no vuelve a pedir.
    await expect(cacheHeroes.obtener()).resolves.toHaveLength(3);
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it("si falla, avisa, conserva la lista anterior y otro clic reintenta", async () => {
    falla = true;
    render(<CatalogoActualizable heroesIniciales={iniciales} />);
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo actualizar el catálogo");
    expect(screen.getByText("Voltaria")).toBeInTheDocument();

    falla = false;
    nombres = ["Voltaria", "Raíz"];
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(await screen.findByText("Raíz")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
