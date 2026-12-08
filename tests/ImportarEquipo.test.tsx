// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { interpretarImportacion } from "../packages/dominio/importarEquipo";
import type { Heroe } from "../packages/dominio/tipos";
import { ImportarEquipo } from "../apps/web/components/ImportarEquipo";
import { EquipoProveedor, useEquipo } from "../apps/web/context/equipo";

const base = { rol: "Control", coste: 20, fuerza: 50, inteligencia: 50, velocidad: 50 };
const nombres = ["Voltaria", "Órbita", "Cobalto", "Bruma", "Prisma", "Raíz"];
const heroes: Heroe[] = nombres.map((nombre, indice) => ({ id: indice + 1, nombre, ...base }));
const CATALOGO = heroes.map((heroe) => heroe.id);

afterEach(cleanup);

describe("interpretarImportacion", () => {
  it("pasa los ids por normalizarIds y dice por qué descarta cada valor", () => {
    expect(interpretarImportacion('{"integrantes": [2, "2", 0, -3, 1.5, true, 2, 9]}', [...CATALOGO, 9])).toEqual({
      ok: true,
      ids: [2, 9],
      descartados: [
        { valor: '"2"', motivo: "id no válido" },
        { valor: "0", motivo: "id no válido" },
        { valor: "-3", motivo: "id no válido" },
        { valor: "1.5", motivo: "id no válido" },
        { valor: "true", motivo: "id no válido" },
        { valor: "2", motivo: "repetido" },
      ],
    });
  });

  it("descarta los ids que no están en el catálogo y los que pasan de 4", () => {
    const resultado = interpretarImportacion('{"integrantes": [1, 99, 2, 3, 4, 5]}', CATALOGO);
    expect(resultado).toEqual({
      ok: true,
      ids: [1, 2, 3, 4],
      descartados: [
        { valor: "99", motivo: "no existe en el catálogo" },
        { valor: "5", motivo: "supera el máximo de 4" },
      ],
    });
  });

  it("rechaza texto que no es JSON, un JSON sin «integrantes» y una lista que no es lista", () => {
    expect(interpretarImportacion("no es json", CATALOGO)).toEqual({ ok: false, error: "El texto no es JSON válido." });
    expect(interpretarImportacion("[1, 2]", CATALOGO)).toMatchObject({ ok: false });
    expect(interpretarImportacion('{"equipo": [1]}', CATALOGO)).toMatchObject({ ok: false });
    expect(interpretarImportacion('{"integrantes": "1,2"}', CATALOGO)).toEqual({
      ok: false,
      error: "«integrantes» debe ser una lista de ids.",
    });
  });
});

// Muestra los ids del EquipoContext, como haría el planificador.
function IdsDelEquipo() {
  const { ids, despachar } = useEquipo();
  return (
    <>
      <p data-testid="ids">{ids.join(",")}</p>
      <button type="button" onClick={() => despachar({ tipo: "añadir", id: 6 })}>
        Añadir Raíz
      </button>
    </>
  );
}

function montar() {
  render(
    <EquipoProveedor>
      <ImportarEquipo heroes={heroes} />
      <IdsDelEquipo />
    </EquipoProveedor>,
  );
}

function pegarEImportar(texto: string) {
  fireEvent.change(screen.getByLabelText("JSON de la selección"), { target: { value: texto } });
  fireEvent.click(screen.getByRole("button", { name: "Importar equipo" }));
}

describe("«Importar equipo» en /formacion/[id]", () => {
  it("carga en el planificador los ids válidos y avisa de los descartados", () => {
    montar();
    pegarEImportar('{"integrantes": [3, "3", 1, 3, 77, 0]}');

    expect(screen.getByTestId("ids")).toHaveTextContent("3,1");
    const estado = screen.getByRole("status");
    expect(estado).toHaveTextContent("Cargados en el planificador: Cobalto, Voltaria.");
    const lista = within(estado)
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(lista).toEqual(['"3": id no válido', "3: repetido", "0: id no válido", "77: no existe en el catálogo"]);
  });

  it("reemplaza el equipo anterior y no pasa de 4", () => {
    montar();
    fireEvent.click(screen.getByRole("button", { name: "Añadir Raíz" }));
    expect(screen.getByTestId("ids")).toHaveTextContent("6");

    pegarEImportar('{"integrantes": [1, 2, 3, 4, 5]}');
    expect(screen.getByTestId("ids")).toHaveTextContent("1,2,3,4");
    expect(screen.getByRole("status")).toHaveTextContent("5: supera el máximo de 4");
  });

  it("si ningún id sirve, no toca el equipo que había", () => {
    montar();
    fireEvent.click(screen.getByRole("button", { name: "Añadir Raíz" }));
    pegarEImportar('{"integrantes": ["1", true, -2]}');
    expect(screen.getByTestId("ids")).toHaveTextContent("6");
    expect(screen.getByRole("status")).toHaveTextContent("No se cargó ningún héroe");
  });

  it("un JSON mal formado muestra un error y no cambia nada", () => {
    montar();
    pegarEImportar("{integrantes: [1]}");
    expect(screen.getByRole("alert")).toHaveTextContent("No se importó nada. El texto no es JSON válido.");
    expect(screen.getByTestId("ids")).toHaveTextContent("");
  });

  it("acepta un archivo .json", async () => {
    montar();
    const archivo = new File(['{"integrantes": [5, 2]}'], "equipo.json", { type: "application/json" });
    fireEvent.change(screen.getByLabelText(/archivo \.json/), { target: { files: [archivo] } });
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("5,2"));
    expect(screen.getByRole("status")).toHaveTextContent("Cargados en el planificador: Prisma, Órbita.");
  });
});
