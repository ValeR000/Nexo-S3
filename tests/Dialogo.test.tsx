// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Dialogo } from "../labs/vite/src/ui/Dialogo";

// jsdom no implementa showModal() ni close() de <dialog>: los simulo con el atributo open,
// que es lo que hacen los navegadores (la parte visual, ::backdrop y el foco atrapado, no se puede probar aquí).
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(cleanup);

function Prueba() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}>
        Ver ficha
      </button>
      <Dialogo abierto={abierto} titulo="Ficha de Raíz" onCerrar={() => setAbierto(false)}>
        <p>Control · 20 créditos</p>
      </Dialogo>
    </>
  );
}

function dialogo(): HTMLDialogElement {
  const elemento = document.querySelector("dialog");
  if (!(elemento instanceof HTMLDialogElement)) throw new Error("No hay <dialog>");
  return elemento;
}

describe("Dialogo", () => {
  it("empieza cerrado y se abre con showModal al pulsar el botón", () => {
    render(<Prueba />);
    expect(dialogo()).not.toHaveAttribute("open");
    fireEvent.click(screen.getByRole("button", { name: "Ver ficha" }));
    expect(dialogo()).toHaveAttribute("open");
  });

  it("el título da nombre al diálogo con aria-labelledby", () => {
    render(<Prueba />);
    fireEvent.click(screen.getByRole("button", { name: "Ver ficha" }));
    const idTitulo = dialogo().getAttribute("aria-labelledby");
    expect(idTitulo).toBeTruthy();
    expect(document.getElementById(idTitulo ?? "")).toHaveTextContent("Ficha de Raíz");
  });

  it("se cierra con Esc y el foco vuelve al botón que lo abrió", () => {
    render(<Prueba />);
    const abrir = screen.getByRole("button", { name: "Ver ficha" });
    abrir.focus();
    fireEvent.click(abrir);
    expect(dialogo()).toHaveAttribute("open");
    // En el navegador, Esc en un <dialog> modal lanza "cancel"; jsdom no lo hace, así que se lanza aquí.
    const cancelar = new Event("cancel", { cancelable: true });
    fireEvent(dialogo(), cancelar);
    // El diálogo cancela el cierre nativo y lo cierra por el mismo camino que el botón (el padre cambia abierto).
    expect(cancelar.defaultPrevented).toBe(true);
    expect(dialogo()).not.toHaveAttribute("open");
    expect(abrir).toHaveFocus();
  });

  it("se cierra con el botón Cerrar", () => {
    render(<Prueba />);
    fireEvent.click(screen.getByRole("button", { name: "Ver ficha" }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar", hidden: true }));
    expect(dialogo()).not.toHaveAttribute("open");
  });
});
