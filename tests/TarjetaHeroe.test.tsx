// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { Heroe } from "@dominio/tipos";
import { TarjetaHeroe } from "../apps/web/components/TarjetaHeroe";

// Mismo orden que el catálogo de la API: la misión 1 pide Vanguardia y Control.
const base = { fuerza: 50, inteligencia: 50, velocidad: 50 };
const heroes: Heroe[] = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18, ...base },
  { id: 2, nombre: "Órbita", rol: "Control", coste: 25, ...base },
  { id: 3, nombre: "Cobalto", rol: "Soporte", coste: 32, ...base },
];

// Hace de planificador: una tarjeta por héroe que recluta o retira en una lista de ids.
function Planificador() {
  const [ids, setIds] = useState<number[]>([]);
  const alternar = (heroe: Heroe) =>
    setIds((actuales) =>
      actuales.includes(heroe.id) ? actuales.filter((id) => id !== heroe.id) : [...actuales, heroe.id],
    );
  return (
    <>
      <p data-testid="equipo">{ids.join(",")}</p>
      {heroes.map((heroe) => (
        <TarjetaHeroe
          key={heroe.id}
          heroe={heroe}
          seleccionada={ids.includes(heroe.id)}
          bloqueada={ids.length >= 4}
          onAlternar={alternar}
        />
      ))}
    </>
  );
}

const reclutar = () => screen.getAllByRole("button", { name: /reclutar/i });
const tarjeta = (nombre: string) => screen.getByRole("article", { name: `Ficha de ${nombre}` });

afterEach(() => {
  cleanup();
});

describe("TarjetaHeroe: «Reclutar agente» es un botón de alternancia", () => {
  it("pulsar el primer y luego el segundo «Reclutar» recluta a los dos primeros héroes (como la prueba de recorrido)", () => {
    render(<Planificador />);
    fireEvent.click(reclutar()[0]);
    // Se vuelve a buscar, como hace el locator de Playwright: el segundo sigue siendo el de Órbita.
    fireEvent.click(reclutar()[1]);
    expect(screen.getByTestId("equipo")).toHaveTextContent("1,2");
    expect(reclutar()).toHaveLength(3);
  });

  it("el nombre accesible no cambia y aria-pressed anuncia si el héroe está en el equipo", () => {
    render(<Planificador />);
    const boton = within(tarjeta("Voltaria")).getByRole("button", { name: "Reclutar agente" });
    expect(boton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(boton);
    expect(within(tarjeta("Voltaria")).getByRole("button", { name: "Reclutar agente" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.queryByRole("button", { name: /retirar/i })).not.toBeInTheDocument();
  });

  it("un segundo clic sobre el botón pulsado retira al héroe", () => {
    render(<Planificador />);
    fireEvent.click(within(tarjeta("Órbita")).getByRole("button", { name: "Reclutar agente" }));
    expect(screen.getByTestId("equipo")).toHaveTextContent("2");
    fireEvent.click(within(tarjeta("Órbita")).getByRole("button", { name: "Reclutar agente" }));
    expect(screen.getByTestId("equipo")).toBeEmptyDOMElement();
    expect(within(tarjeta("Órbita")).getByRole("button", { name: "Reclutar agente" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
