// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MisEquipos } from "../apps/web/components/MisEquipos";
import { SesionProveedor } from "../apps/web/context/sesion";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

// jsdom no implementa showModal() ni close() de <dialog>: se simulan con el atributo open.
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

const misiones = [{ id: 2, nombre: "Rescate en las alturas", presupuesto: 105, objetivo: 195, rolesRequeridos: [] }];
const alfa = { id: 7, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: ["Control"] };

function respuesta(status: number, cuerpo?: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

// API simulada en memoria: responde según método y ruta, y registra cada llamada.
function simularApi(estado: { equipos: unknown[]; asignaciones: unknown[] }, fallos: Record<string, number> = {}) {
  const llamadas: string[] = [];
  const fetchFalso = vi.fn(async (url: string, opciones?: RequestInit) => {
    const metodo = opciones?.method ?? "GET";
    const ruta = url.replace(/^.*\/api\/nexo\/v2/, "");
    llamadas.push(`${metodo} ${ruta}`);
    const fallo = fallos[`${metodo} ${ruta}`];
    if (fallo) return respuesta(fallo, { error: { codigo: `HTTP_${fallo}`, mensaje: "El equipo tiene asignaciones" } });
    if (metodo === "GET" && ruta === "/equipos") return respuesta(200, estado.equipos);
    if (metodo === "GET" && ruta === "/asignaciones") return respuesta(200, estado.asignaciones);
    if (metodo === "PATCH" && ruta === "/equipos/7") {
      const cambiado = { ...alfa, ...JSON.parse(String(opciones?.body)) };
      estado.equipos = [cambiado];
      return respuesta(200, cambiado);
    }
    if (metodo === "DELETE" && ruta === "/equipos/7") {
      estado.equipos = [];
      return respuesta(204);
    }
    return respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Recurso inexistente" } });
  });
  vi.stubGlobal("fetch", fetchFalso);
  return llamadas;
}

function montar() {
  render(
    <SesionProveedor>
      <MisEquipos misiones={misiones} />
    </SesionProveedor>,
  );
}

describe("MisEquipos (/equipos)", () => {
  it("sin sesión muestra el 401 de la API y el enlace a /ingresar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(401, { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } })),
    );
    montar();
    expect(screen.getByRole("status")).toHaveTextContent("Cargando tus equipos…");
    expect(await screen.findByRole("alert")).toHaveTextContent("401 («Inicia sesión»)");
    expect(screen.getByRole("link", { name: "Ir a ingresar" })).toHaveAttribute("href", "/ingresar");
  });

  it("Editar → Guardar cambios hace PATCH y vuelve a consultar la lista", async () => {
    const llamadas = simularApi({ equipos: [alfa], asignaciones: [{ id: 5, usuarioId: 3, equipoId: 7, misionId: 2 }] });
    montar();
    const fila = await screen.findByRole("listitem");
    expect(within(fila).getByText("Alfa", { selector: "h3" })).toBeInTheDocument();
    expect(screen.getByText("«Alfa» en «Rescate en las alturas»")).toBeInTheDocument();
    fireEvent.click(within(fila).getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Nombre del equipo"), { target: { value: "Alfa editado" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("Alfa editado", { exact: true })).toBeInTheDocument();
    expect(llamadas).toEqual([
      "GET /equipos",
      "GET /asignaciones",
      "PATCH /equipos/7",
      "GET /equipos",
      "GET /asignaciones",
    ]);
  });

  it("la edición usa el mismo esquema: nombre corto o IDs repetidos dan error junto al campo y no envían", async () => {
    const llamadas = simularApi({ equipos: [alfa], asignaciones: [] });
    montar();
    fireEvent.click(within(await screen.findByRole("listitem")).getByRole("button", { name: "Editar" }));
    const campoNombre = screen.getByLabelText("Nombre del equipo");
    fireEvent.change(campoNombre, { target: { value: " ab " } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(campoNombre).toHaveAttribute("aria-invalid", "true"));
    expect(campoNombre).toHaveAccessibleDescription("El nombre debe tener al menos 3 caracteres");
    const campoIntegrantes = screen.getByLabelText("Integrantes (IDs separados por comas)");
    fireEvent.change(campoIntegrantes, { target: { value: "1, 1" } });
    fireEvent.click(screen.getByRole("button", { name: "Reemplazar integrantes" }));
    await waitFor(() => expect(campoIntegrantes).toHaveAccessibleDescription("Los integrantes deben ser distintos"));
    expect(llamadas).toEqual(["GET /equipos", "GET /asignaciones"]);
  });

  it("Eliminar pide confirmación en un <dialog>; 204 cierra y vuelve a consultar", async () => {
    const llamadas = simularApi({ equipos: [alfa], asignaciones: [] });
    montar();
    fireEvent.click(within(await screen.findByRole("listitem")).getByRole("button", { name: "Eliminar" }));
    const dialogo = screen.getByRole("dialog", { name: "¿Eliminar el equipo «Alfa»?" });
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, eliminar" }));
    expect(await screen.findByText(/Todavía no tienes equipos/)).toBeInTheDocument();
    expect(llamadas.slice(2)).toEqual(["DELETE /equipos/7", "GET /equipos", "GET /asignaciones"]);
  });

  it("un 409 al eliminar se muestra en el diálogo con el mensaje de la API y no borra nada", async () => {
    simularApi({ equipos: [alfa], asignaciones: [] }, { "DELETE /equipos/7": 409 });
    montar();
    fireEvent.click(within(await screen.findByRole("listitem")).getByRole("button", { name: "Eliminar" }));
    const dialogo = screen.getByRole("dialog");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Sí, eliminar" }));
    expect(await within(dialogo).findByRole("alert")).toHaveTextContent("hay un conflicto");
    expect(within(dialogo).getByRole("alert")).toHaveTextContent("El equipo tiene asignaciones");
    expect(screen.getByRole("listitem")).toHaveTextContent("Alfa");
  });
});
