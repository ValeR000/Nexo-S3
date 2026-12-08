// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FiltrosCatalogo } from "../apps/web/components/FiltrosCatalogo";

// next/navigation simulado: la prueba decide qué hay en la URL y registra router.replace.
const navegacion = vi.hoisted(() => ({ search: "", replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(navegacion.search),
  useRouter: () => ({ replace: navegacion.replace }),
  usePathname: () => "/catalogo",
}));

const base = { coste: 20, fuerza: 50, inteligencia: 50, velocidad: 50 };
const heroes = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", ...base },
  { id: 2, nombre: "Órbita", rol: "Control", ...base },
  { id: 3, nombre: "Cobalto", rol: "Soporte", ...base },
  { id: 4, nombre: "Volcán", rol: "Control", ...base },
];

function nombresVisibles() {
  return screen.queryAllByRole("link").map((enlace) => enlace.textContent);
}

beforeEach(() => {
  navegacion.search = "";
  navegacion.replace.mockClear();
});

afterEach(() => {
  cleanup();
});

describe("FiltrosCatalogo (componente cliente)", () => {
  it("sin filtros en la URL muestra todos los héroes, cada uno enlazado a su expediente", () => {
    render(<FiltrosCatalogo heroes={heroes} />);
    expect(nombresVisibles()).toEqual(["Voltaria", "Órbita", "Cobalto", "Volcán"]);
    expect(screen.getByRole("link", { name: "Cobalto" })).toHaveAttribute("href", "/heroes/3");
    expect(screen.getByRole("status")).toHaveTextContent("4 de 4 héroes");
  });

  it("lee los filtros iniciales de un enlace compartido (?nombre=&rol=)", () => {
    navegacion.search = "nombre=vol&rol=Control";
    render(<FiltrosCatalogo heroes={heroes} />);
    expect(screen.getByRole("searchbox", { name: "Buscar por nombre" })).toHaveValue("vol");
    expect(screen.getByRole("combobox", { name: "Rol" })).toHaveValue("Control");
    expect(nombresVisibles()).toEqual(["Volcán"]);
    expect(navegacion.replace).not.toHaveBeenCalled();
  });

  it("filtra por nombre al escribir y escribe el nombre en la URL", () => {
    render(<FiltrosCatalogo heroes={heroes} />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar por nombre" }), { target: { value: "VOL" } });
    expect(nombresVisibles()).toEqual(["Voltaria", "Volcán"]);
    expect(navegacion.replace).toHaveBeenLastCalledWith("/catalogo?nombre=VOL", { scroll: false });
  });

  it("filtra por rol, conserva otros parámetros y quita los filtros vacíos de la URL", () => {
    navegacion.search = "lento=1";
    render(<FiltrosCatalogo heroes={heroes} />);
    const rol = screen.getByRole("combobox", { name: "Rol" });
    fireEvent.change(rol, { target: { value: "Control" } });
    expect(nombresVisibles()).toEqual(["Órbita", "Volcán"]);
    expect(navegacion.replace).toHaveBeenLastCalledWith("/catalogo?lento=1&rol=Control", { scroll: false });
    fireEvent.change(rol, { target: { value: "" } });
    expect(navegacion.replace).toHaveBeenLastCalledWith("/catalogo?lento=1", { scroll: false });
  });

  it("avisa cuando ningún héroe coincide", () => {
    navegacion.search = "nombre=zzz";
    render(<FiltrosCatalogo heroes={heroes} />);
    expect(screen.getByText("Ningún héroe coincide con los filtros.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("0 de 4 héroes");
  });
});
