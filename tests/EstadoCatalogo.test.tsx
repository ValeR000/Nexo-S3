// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EstadoCatalogo, type Props } from "../labs/vite/src/EstadoCatalogo";

afterEach(cleanup);

function pintar(cambios: Partial<Props>) {
  const props: Props = { estado: "listo", heroes: [], onReintentar: vi.fn(), onSeleccionar: vi.fn(), ...cambios };
  render(<EstadoCatalogo {...props} />);
  return props;
}

describe("EstadoCatalogo", () => {
  it("cargando: anuncia la carga con role=status", () => {
    pintar({ estado: "cargando" });
    expect(screen.getByRole("status")).toHaveTextContent("Cargando héroes…");
  });

  it("error: muestra el mensaje con role=alert y Reintentar llama al callback", () => {
    const props = pintar({ estado: "error", error: "La API respondió con error HTTP 500" });
    const alerta = screen.getByRole("alert");
    expect(alerta).toHaveTextContent("La API respondió con error HTTP 500");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(props.onReintentar).toHaveBeenCalledTimes(1);
  });

  it("lista vacía: muestra «Sin héroes»", () => {
    pintar({ estado: "listo", heroes: [] });
    expect(screen.getByText("Sin héroes")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("lista: muestra los nombres recibidos como botones", () => {
    pintar({
      heroes: [
        { id: 1, nombre: "Voltaria" },
        { id: 37, nombre: "Raíz" },
      ],
    });
    const botones = screen.getAllByRole("button").map((boton) => boton.textContent);
    expect(botones).toEqual(["Voltaria", "Raíz"]);
  });

  it("seleccionar a Raíz llama a onSeleccionar(37)", () => {
    const props = pintar({
      heroes: [
        { id: 1, nombre: "Voltaria" },
        { id: 37, nombre: "Raíz" },
      ],
    });
    fireEvent.click(screen.getByRole("button", { name: "Raíz" }));
    expect(props.onSeleccionar).toHaveBeenCalledWith(37);
    expect(props.onSeleccionar).toHaveBeenCalledTimes(1);
  });
});
