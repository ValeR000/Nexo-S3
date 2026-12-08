// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { GuardarEquipo } from "../apps/web/components/GuardarEquipo";
import { EquipoProveedor } from "../apps/web/context/equipo";
import { SesionProveedor } from "../apps/web/context/sesion";

// next/link simulado como un <a> simple: la prueba solo necesita el destino.
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

function montar() {
  render(
    <SesionProveedor>
      <EquipoProveedor>
        <GuardarEquipo />
      </EquipoProveedor>
    </SesionProveedor>,
  );
  fireEvent.change(screen.getByLabelText("Nombre del equipo"), { target: { value: "Alfa" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar equipo" }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("GuardarEquipo (formulario del paso 17)", () => {
  it("sin sesión muestra el 401 de la API con su mensaje y un enlace a /ingresar", async () => {
    const fetchFalso = vi.fn(async () => respuesta(401, { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } }));
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    expect(screen.getByRole("status")).toHaveTextContent("Guardando el equipo en la API…");
    expect(await screen.findByRole("alert")).toHaveTextContent("La API respondió 401: Inicia sesión");
    expect(screen.getByRole("link", { name: "Ingresa para guardar tu equipo" })).toHaveAttribute("href", "/ingresar");
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(expect.stringMatching(/\/equipos$/), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " },
      body: JSON.stringify({ nombre: "Alfa", integrantes: [] }),
    });
  });

  it("con la red caída ofrece «Reintentar» y al reintentar muestra «Equipo guardado»", async () => {
    const equipo = { id: 9, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] };
    const fetchFalso = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(respuesta(201, equipo));
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    expect(await screen.findByRole("alert")).toHaveTextContent("Error de red");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText(/Equipo guardado: «Alfa» \(n\.º 9\)/)).toHaveAttribute("role", "status");
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });
});
