// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { Heroe, Mision } from "@dominio/tipos";
import { EquipoProveedor, useEquipo } from "../apps/web/context/equipo";
import { PuestosEscuadron } from "../apps/web/components/PuestosEscuadron";
import { BriefingEnDialogo } from "../apps/web/components/BriefingEnDialogo";

// jsdom no implementa showModal() ni close() de <dialog>: se simulan con el atributo open (como en MisEquipos).
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const heroe = (id: number, nombre: string, rol: string): Heroe => ({
  id,
  nombre,
  rol,
  coste: 20,
  fuerza: 50,
  inteligencia: 50,
  velocidad: 50,
});
const HEROES = [heroe(1, "Voltaria", "Vanguardia"), heroe(2, "Órbita", "Control"), heroe(3, "Cobalto", "Soporte")];

// Botones para llenar el equipo desde la prueba, como lo haría el planificador.
function Reclutar({ id }: { id: number }) {
  const { despachar } = useEquipo();
  return (
    <button type="button" onClick={() => despachar({ tipo: "añadir", id })}>
      Añadir {id}
    </button>
  );
}

describe("PuestosEscuadron (paso 29)", () => {
  it("muestra cuatro puestos: los ocupados con su héroe y «Retirar», el resto «Puesto libre»", () => {
    render(
      <EquipoProveedor>
        <Reclutar id={1} />
        <Reclutar id={3} />
        <PuestosEscuadron heroes={HEROES} />
      </EquipoProveedor>,
    );
    const lista = screen.getByRole("list", { name: "Puestos del escuadrón" });
    expect(within(lista).getAllByRole("listitem")).toHaveLength(4);
    expect(within(lista).getAllByText("Puesto libre")).toHaveLength(4);

    fireEvent.click(screen.getByRole("button", { name: "Añadir 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Añadir 3" }));
    const puestos = within(lista).getAllByRole("listitem");
    expect(puestos[0]).toHaveTextContent("Voltaria · Vanguardia");
    expect(puestos[1]).toHaveTextContent("Cobalto · Soporte");
    expect(within(lista).getAllByText("Puesto libre")).toHaveLength(2);
  });

  it("«Retirar» saca a ese héroe del equipo y los demás suben de puesto", () => {
    render(
      <EquipoProveedor>
        <Reclutar id={1} />
        <Reclutar id={2} />
        <PuestosEscuadron heroes={HEROES} />
      </EquipoProveedor>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Añadir 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Añadir 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Retirar a Voltaria del escuadrón" }));
    const puestos = within(screen.getByRole("list", { name: "Puestos del escuadrón" })).getAllByRole("listitem");
    expect(puestos[0]).toHaveTextContent("Órbita · Control");
    expect(screen.queryByText(/Voltaria/)).not.toBeInTheDocument();
  });
});

describe("BriefingEnDialogo (paso 29)", () => {
  const catalogo: Mision = { id: 1, nombre: "Apagón", presupuesto: 100, objetivo: 180, rolesRequeridos: ["Control"] };

  function simularGraphql() {
    const fetchFalso = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ data: { mision: { nombre: "Apagón", lugar: { nombre: "Puerto Cristal" }, heroes: [] } } }),
    }));
    vi.stubGlobal("fetch", fetchFalso);
    return fetchFalso;
  }

  it("no consulta nada hasta abrirlo; al abrir muestra el briefing en un diálogo modal", async () => {
    const fetchFalso = simularGraphql();
    render(<BriefingEnDialogo misionId={1} catalogo={catalogo} />);
    expect(fetchFalso).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Ver briefing de la misión" }));
    const dialogo = screen.getByRole("dialog", { name: "Briefing de la misión" });
    expect(dialogo).toHaveAttribute("open");
    expect(await within(dialogo).findByText("Puerto Cristal", { exact: false })).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it("«Cerrar» y Esc (evento cancel) cierran el diálogo y devuelven el foco al botón", async () => {
    simularGraphql();
    render(<BriefingEnDialogo misionId={1} catalogo={catalogo} />);
    const abrir = screen.getByRole("button", { name: "Ver briefing de la misión" });

    abrir.focus();
    fireEvent.click(abrir);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(abrir).toHaveFocus();

    fireEvent.click(abrir);
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(abrir).toHaveFocus();
  });
});
