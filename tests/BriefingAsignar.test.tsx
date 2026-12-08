// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Mision } from "@dominio/tipos";
import { AsignarEquipo } from "../apps/web/components/AsignarEquipo";
import { BriefingMision } from "../apps/web/components/BriefingMision";
import { SesionProveedor, useSesion } from "../apps/web/context/sesion";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

const misionGraphql = {
  nombre: "Apagón en el puerto",
  lugar: { nombre: "Puerto Cristal" },
  heroes: [
    { id: 1, nombre: "Voltaria", rol: "Vanguardia" },
    { id: 2, nombre: "Órbita", rol: "Control" },
  ],
};
const catalogo: Mision = {
  id: 1,
  nombre: "Apagón en el puerto",
  presupuesto: 100,
  objetivo: 180,
  rolesRequeridos: ["Vanguardia", "Control"],
};

describe("BriefingMision (consultarMision por GraphQL, paso 22)", () => {
  it("muestra la carga y después nombre, lugar, héroes y las cifras del catálogo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(200, { data: { mision: misionGraphql } })),
    );
    render(<BriefingMision misionId={1} catalogo={catalogo} />);
    expect(screen.getByRole("status")).toHaveTextContent("Consultando la misión por GraphQL…");
    expect(await screen.findByText("Apagón en el puerto")).toBeInTheDocument();
    expect(screen.getByText(/Puerto Cristal/)).toBeInTheDocument();
    expect(screen.getByText(/Presupuesto: 100 créditos · Objetivo de potencia: 180/)).toBeInTheDocument();
    const lista = screen.getByRole("list");
    expect(
      within(lista)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Voltaria · Vanguardia", "Órbita · Control"]);
  });

  it("HTTP 200 con errors 404 → «Misión 999 no encontrada» con el mensaje de la API, sin Reintentar", async () => {
    const error = { errors: [{ message: "Misión inexistente", extensions: { status: 404 } }], data: { mision: null } };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(200, error)),
    );
    render(<BriefingMision misionId={999} catalogo={undefined} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Misión 999 no encontrada. La API dice: «Misión inexistente».",
    );
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it("red caída → «Reintentar» vuelve a consultar y muestra la misión", async () => {
    const fetchFalso = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(respuesta(200, { data: { mision: misionGraphql } }));
    vi.stubGlobal("fetch", fetchFalso);
    render(<BriefingMision misionId={1} catalogo={catalogo} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Error de red");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Apagón en el puerto")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });
});

// API simulada para «Asignar a la misión»: REST para login, equipos y asignaciones; GraphQL para la mutación.
// graphql.respuesta decide qué contesta la mutación; si es "red", fetch rechaza.
function simularApi() {
  const asignaciones: Array<{ id: number; usuarioId: number; equipoId: number; misionId: number }> = [];
  const graphql: { respuesta: "ok" | "409" | "401" | "red" } = { respuesta: "ok" };
  const llamadas: Array<{ ruta: string; metodo: string; autorizacion: string; cuerpo: unknown }> = [];
  const fetchFalso = vi.fn(async (url: string, opciones?: RequestInit) => {
    const ruta = url.replace(/^.*\/api\/nexo\/v2/, "");
    const metodo = opciones?.method ?? "GET";
    const autorizacion = new Headers(opciones?.headers).get("Authorization") ?? "";
    const cuerpo: unknown = opciones?.body ? JSON.parse(String(opciones.body)) : undefined;
    llamadas.push({ ruta, metodo, autorizacion, cuerpo });
    if (ruta === "/auth/login") {
      return respuesta(200, {
        token: "tok-1",
        expiraEn: "2026-12-08T09:00:00Z",
        usuario: { id: 3, usuario: "operadora_demo", rol: "operador" },
      });
    }
    if (ruta === "/equipos") {
      return respuesta(200, [
        { id: 9, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] },
      ]);
    }
    if (ruta === "/asignaciones") return respuesta(200, asignaciones);
    if (ruta === "/graphql") {
      if (graphql.respuesta === "red") throw new TypeError("Failed to fetch");
      if (graphql.respuesta === "409") {
        const error = { message: "El equipo ya está asignado a esa misión", extensions: { status: 409 } };
        return respuesta(200, { errors: [error], data: null });
      }
      if (graphql.respuesta === "401") {
        return respuesta(200, { errors: [{ message: "Inicia sesión", extensions: { status: 401 } }], data: null });
      }
      const nueva = { id: asignaciones.length + 1, usuarioId: 3, equipoId: 9, misionId: 1 };
      asignaciones.push(nueva);
      return respuesta(200, { data: { asignarEquipo: { id: nueva.id, equipoId: 9, misionId: 1 } } });
    }
    return respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Ruta no simulada" } });
  });
  vi.stubGlobal("fetch", fetchFalso);
  return { graphql, llamadas };
}

// Botón para ingresar con la sesión del paso 19 y el alias de la sesión, para ver si se limpia.
function Ingreso() {
  const { iniciar, usuario } = useSesion();
  return (
    <p>
      <button type="button" onClick={() => void iniciar({ usuario: "operadora_demo", clave: "clave-de-prueba-10" })}>
        Entrar
      </button>
      <span data-testid="usuario">{usuario?.usuario ?? "sin sesión"}</span>
    </p>
  );
}

async function montarConSesion() {
  render(
    <SesionProveedor>
      <Ingreso />
      <AsignarEquipo misionId={1} version={0} />
    </SesionProveedor>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
  await waitFor(() => expect(screen.getByTestId("usuario")).toHaveTextContent("operadora_demo"));
  fireEvent.change(await screen.findByLabelText(/Equipo para la misión/), { target: { value: "9" } });
}

const asignar = () => fireEvent.click(screen.getByRole("button", { name: "Asignar a la misión" }));

describe("«Asignar a la misión» con la mutación asignarEquipo (paso 22)", () => {
  it("envía la mutación con Authorization y variables, y vuelve a consultar las asignaciones", async () => {
    const { llamadas } = simularApi();
    await montarConSesion();
    expect(screen.getByText("Asignaciones de esta misión: 0")).toBeInTheDocument();
    const antes = llamadas.filter((l) => l.ruta === "/asignaciones").length;
    asignar();
    expect(await screen.findByText("Equipo asignado a la misión (asignación n.º 1).")).toBeInTheDocument();
    const mutacion = llamadas.find((l) => l.ruta === "/graphql");
    expect(mutacion).toMatchObject({
      metodo: "POST",
      autorizacion: "Bearer tok-1",
      cuerpo: { variables: { input: { equipoId: 9, misionId: 1 } } },
    });
    expect(await screen.findByText("Asignaciones de esta misión: 1")).toBeInTheDocument();
    expect(llamadas.filter((l) => l.ruta === "/asignaciones").length).toBe(antes + 1);
    expect(llamadas.some((l) => l.ruta === "/asignaciones" && l.metodo === "POST")).toBe(false);
  });

  it("HTTP 200 con errors 409 → mensaje de la API junto al botón", async () => {
    const { graphql } = simularApi();
    graphql.respuesta = "409";
    await montarConSesion();
    asignar();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo asignar el equipo: hay un conflicto. La API dice: «El equipo ya está asignado a esa misión».",
    );
  });

  it("HTTP 200 con errors 401 → limpia la sesión como en el paso 19", async () => {
    const { graphql } = simularApi();
    graphql.respuesta = "401";
    await montarConSesion();
    asignar();
    await waitFor(() => expect(screen.getByTestId("usuario")).toHaveTextContent("sin sesión"));
  });

  it("red caída → «Reintentar» repite la mutación y asigna", async () => {
    const { graphql, llamadas } = simularApi();
    graphql.respuesta = "red";
    await montarConSesion();
    asignar();
    expect(await screen.findByRole("alert")).toHaveTextContent("Error de red");
    graphql.respuesta = "ok";
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Equipo asignado a la misión (asignación n.º 1).")).toBeInTheDocument();
    expect(llamadas.filter((l) => l.ruta === "/graphql")).toHaveLength(2);
  });
});
