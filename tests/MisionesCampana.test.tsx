// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Mision } from "@dominio/tipos";
import { MisionesCampana } from "../apps/web/components/MisionesCampana";
import { SesionProveedor, useSesion } from "../apps/web/context/sesion";

// INC-14: con sesión, la Campaña vuelve a pedir /catalogo con el token para ver las misiones propias.

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

const comun: Mision = { id: 1, nombre: "Apagón en el puerto", presupuesto: 100, objetivo: 180, rolesRequeridos: [] };
// Solo llega en la respuesta con token: es una misión publicada por esta cuenta.
const propia: Mision = {
  id: 45,
  nombre: "Misión propia de prueba",
  presupuesto: 120,
  objetivo: 200,
  rolesRequeridos: [],
};

function respuesta(status: number, cuerpo?: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

type Llamada = { ruta: string; autorizacion: string | undefined };

function simularApi() {
  const llamadas: Llamada[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, opciones?: RequestInit) => {
      const ruta = url.replace(/^.*\/api\/nexo\/v2/, "");
      const cabeceras = new Headers(opciones?.headers);
      llamadas.push({ ruta, autorizacion: cabeceras.get("Authorization") ?? undefined });
      const usuario = { id: 5, usuario: "cuenta_demo", rol: "coordinador" };
      if (ruta === "/auth/login") return respuesta(200, { token: "tok-1", expiraEn: "2026-12-09T00:00:00Z", usuario });
      if (ruta === "/auth/me") return respuesta(200, usuario);
      if (ruta === "/catalogo") return respuesta(200, { heroes: [], misiones: [comun, propia] });
      return respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Ruta inexistente" } });
    }),
  );
  return llamadas;
}

function Entrar() {
  const { iniciar } = useSesion();
  return (
    <button type="button" onClick={() => void iniciar({ usuario: "cuenta_demo", clave: "clave-de-prueba" })}>
      Entrar
    </button>
  );
}

function montar() {
  render(
    <SesionProveedor>
      <Entrar />
      <MisionesCampana misiones={[comun]} />
    </SesionProveedor>,
  );
}

describe("MisionesCampana: misiones propias con sesión (INC-14)", () => {
  it("con sesión pide /catalogo con Authorization Bearer y muestra la misión que solo viene en esa respuesta", async () => {
    const llamadas = simularApi();
    montar();
    expect(screen.queryByText(propia.nombre)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: propia.nombre })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: comun.nombre })).toBeInTheDocument();
    const catalogo = llamadas.filter((llamada) => llamada.ruta === "/catalogo");
    expect(catalogo).toHaveLength(1);
    expect(catalogo[0].autorizacion).toBe("Bearer tok-1");
  });

  it("sin sesión no pide /catalogo y muestra la lista que llegó del servidor", async () => {
    const llamadas = simularApi();
    montar();
    expect(screen.getByRole("heading", { name: comun.nombre })).toBeInTheDocument();
    // Da tiempo a que corra cualquier efecto pendiente antes de comprobar que no hubo petición.
    await new Promise((resolver) => setTimeout(resolver, 20));
    expect(llamadas.map((llamada) => llamada.ruta)).not.toContain("/catalogo");
    expect(screen.queryByText(propia.nombre)).not.toBeInTheDocument();
  });
});
