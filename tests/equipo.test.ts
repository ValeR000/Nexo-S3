import { describe, expect, it } from "vitest";
import { equipoReducer, type Accion } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

// Firma que usa el contrato de la plataforma: la acción llega con tipo: string.
type AccionLibre = { tipo: string; id?: number };
type ReducerLibre = (estado: number[], accion: AccionLibre) => number[];

// El reducer real exige la unión Accion. En vez de forzar el tipo con "as", se valida la acción:
// si no es una de las tres conocidas, se lanza (y el contrato lo contaría como fallo).
function comoAccion(accion: AccionLibre): Accion {
  if (accion.tipo === "vaciar") return { tipo: "vaciar" };
  if ((accion.tipo === "añadir" || accion.tipo === "retirar") && accion.id !== undefined) {
    return { tipo: accion.tipo, id: accion.id };
  }
  throw new Error("Acción desconocida: " + accion.tipo);
}

const equipoReducerLibre: ReducerLibre = (estado, accion) => equipoReducer(estado, comoAccion(accion));

// Implementaciones con un único defecto cada una. Fuera de ese defecto se comportan como el reducer real.
const aceptaDuplicados: ReducerLibre = (estado, accion) =>
  accion.tipo === "añadir" && accion.id !== undefined && estado.length < 4
    ? [...estado, accion.id]
    : equipoReducerLibre(estado, accion);

const aceptaQuinto: ReducerLibre = (estado, accion) =>
  accion.tipo === "añadir" && accion.id !== undefined && !estado.includes(accion.id)
    ? [...estado, accion.id]
    : equipoReducerLibre(estado, accion);

const mutaConPush: ReducerLibre = (estado, accion) => {
  if (accion.tipo === "añadir" && accion.id !== undefined) {
    if (!estado.includes(accion.id) && estado.length < 4) estado.push(accion.id);
    return estado;
  }
  return equipoReducerLibre(estado, accion);
};

const retirarNoQuita: ReducerLibre = (estado, accion) =>
  accion.tipo === "retirar" ? [...estado] : equipoReducerLibre(estado, accion);

const vaciarNoVacia: ReducerLibre = (estado, accion) =>
  accion.tipo === "vaciar" ? [...estado] : equipoReducerLibre(estado, accion);

const lanza: ReducerLibre = () => {
  throw new Error("Reducer roto");
};

describe("contrato del equipo (probarReducer)", () => {
  it("acepta el equipoReducer del paso 10", () => {
    expect(probarReducer(equipoReducerLibre)).toBe(true);
  });

  it.each([
    ["acepta duplicados", aceptaDuplicados],
    ["acepta un quinto integrante", aceptaQuinto],
    ["muta el estado con push", mutaConPush],
    ["retirar no quita", retirarNoQuita],
    ["vaciar no vacía", vaciarNoVacia],
    ["lanza un error", lanza],
  ])("rechaza una versión que %s", (_nombre, reducer) => {
    expect(probarReducer(reducer)).toBe(false);
  });

  it("el adaptador no esconde errores: una acción desconocida lanza", () => {
    expect(() => equipoReducerLibre([], { tipo: "otra" })).toThrow("Acción desconocida");
  });
});
