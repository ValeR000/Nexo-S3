// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { App } from "../labs/signals/src/App";
import { leerRenders, reiniciarRenders } from "../labs/signals/src/contadorRenders";

afterEach(cleanup);

// Las mismas acciones en las dos columnas: reclutar Voltaria, Órbita y Cobalto y retirar a Voltaria.
function hacerSecuencia(titulo: string) {
  const columna = within(screen.getByRole("region", { name: titulo }));
  for (const nombre of ["Voltaria", "Órbita", "Cobalto"]) {
    fireEvent.click(columna.getByRole("button", { name: new RegExp("^Reclutar " + nombre) }));
  }
  fireEvent.click(columna.getByRole("button", { name: "Retirar Voltaria" }));
  return columna;
}

describe("laboratorio de signals: renders con las mismas acciones", () => {
  it("las dos versiones muestran el mismo saldo y la misma potencia", () => {
    render(<App />);
    const react = hacerSecuencia("useReducer + Context");
    const signals = hacerSecuencia("Signals");
    for (const columna of [react, signals]) {
      expect(columna.getByText(/Disponible:/)).toHaveTextContent("Disponible: 43 de 100");
      expect(columna.getByText(/Potencia:/)).toHaveTextContent("Potencia: 139");
      expect(columna.getByRole("heading", { name: "Equipo (2)" })).toBeInTheDocument();
    }
  });

  it("con 4 acciones, React repinta los 5 componentes y signals solo los 3 que leen el valor", () => {
    render(<App />);
    act(() => reiniciarRenders());
    hacerSecuencia("useReducer + Context");
    hacerSecuencia("Signals");

    expect(leerRenders()).toEqual({
      react: { Contenedor: 4, Catálogo: 4, Saldo: 4, Potencia: 4, Equipo: 4 },
      signals: { Contenedor: 0, Catálogo: 0, Saldo: 4, Potencia: 4, Equipo: 4 },
    });
    expect(screen.getByTestId("react-total")).toHaveTextContent("20");
    expect(screen.getByTestId("signals-total")).toHaveTextContent("12");
  });

  it("acciones en una columna no repintan la otra", () => {
    render(<App />);
    act(() => reiniciarRenders());
    hacerSecuencia("Signals");
    expect(screen.getByTestId("react-total")).toHaveTextContent("0");
  });

  it("«Poner contadores a cero» reinicia el panel", () => {
    render(<App />);
    hacerSecuencia("useReducer + Context");
    fireEvent.click(screen.getByRole("button", { name: "Poner contadores a cero" }));
    expect(screen.getByTestId("react-total")).toHaveTextContent("0");
  });
});
