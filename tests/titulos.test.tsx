// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { metadata as raiz } from "../apps/web/app/layout";
import ErrorApp from "../apps/web/app/error";
import { generateMetadata as tituloFormacion } from "../apps/web/app/formacion/[id]/page";
import { generateMetadata as tituloHeroe } from "../apps/web/app/heroes/[id]/page";
import { metadata as heroeNoEncontrado } from "../apps/web/app/heroes/[id]/not-found";

// WCAG 2.4.2: cada página tiene un título propio con el formato «… · NEXO».

// next/font solo funciona dentro del compilador de Next; aquí basta con que devuelva la clase de la variable.
vi.mock("next/font/google", () => {
  const fuente = () => ({ variable: "fuente" });
  return { DM_Sans: fuente, Space_Grotesk: fuente };
});

function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

const voltaria = {
  id: 1,
  nombre: "Voltaria",
  rol: "Vanguardia",
  coste: 18,
  fuerza: 45,
  inteligencia: 50,
  velocidad: 40,
  arte: { retrato: "https://x/a.png", cuerpoCompleto: "https://x/b.png", columna: 0, fila: 0, columnas: 6, filas: 3 },
};
const apagon = { id: 1, nombre: "Apagón en el puerto", presupuesto: 100, objetivo: 180, rolesRequeridos: [] };

// API simulada: /catalogo con una misión y /heroes/{id} con Voltaria o 404.
function simularApi() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.endsWith("/catalogo")) return respuesta(200, { heroes: [voltaria], misiones: [apagon] });
      if (url.endsWith("/heroes/1")) return respuesta(200, voltaria);
      return respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Héroe inexistente" } });
    }),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const params = (id: string) => ({ params: Promise.resolve({ id }) });

describe("títulos por página (WCAG 2.4.2)", () => {
  it("el layout añade « · NEXO» a cada título y tiene uno por defecto", () => {
    expect(raiz.title).toEqual({ default: "Central de héroes · NEXO", template: "%s · NEXO" });
  });

  it("Formación lleva el nombre de la misión; si no está en el catálogo, su número", async () => {
    simularApi();
    expect((await tituloFormacion(params("1"))).title).toBe("Formación · Apagón en el puerto");
    expect((await tituloFormacion(params("999"))).title).toBe("Formación · misión 999");
  });

  it("Héroe lleva el nombre del héroe; un id inválido o un 404 no rompen el título", async () => {
    simularApi();
    expect((await tituloHeroe(params("1"))).title).toBe("Voltaria");
    expect((await tituloHeroe(params("abc"))).title).toBe("Héroe no encontrado");
    expect((await tituloHeroe(params("99999"))).title).toBe("Héroe no encontrado");
    expect(heroeNoEncontrado.title).toBe("Héroe no encontrado");
  });

  it("la página de error (componente cliente) pone su título al montarse", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    document.title = "Campaña · NEXO";
    render(<ErrorApp error={new Error("fallo")} retry={() => {}} />);
    expect(document.title).toBe("Error al cargar · NEXO");
  });
});
