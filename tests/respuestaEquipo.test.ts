import { describe, expect, expectTypeOf, it } from "vitest";
import type { Equipo as EquipoDominio } from "@dominio/tipos";
import { esEquipo, interpretarEquipo, type Equipo } from "../apps/web/lib/respuestaEquipo";

// Respuesta válida de POST /equipos (forma del contrato OpenAPI «Equipo»).
const valido: Equipo = {
  id: 83,
  usuarioId: 3,
  nombre: "Alfa",
  integrantes: [1, 2],
  coste: 43,
  potencia: 106,
  roles: ["Vanguardia", "Control"],
};

// Copia de la respuesta válida sin un campo, para probar los ausentes.
function sin(campo: keyof Equipo): Record<string, unknown> {
  const copia: Record<string, unknown> = { ...valido };
  delete copia[campo];
  return copia;
}

describe("respuestaEquipo (código aprobado, paso 21)", () => {
  it("el tipo Equipo aprobado es el mismo que el de packages/dominio", () => {
    expectTypeOf<Equipo>().toEqualTypeOf<EquipoDominio>();
  });

  it("acepta un equipo válido (también con coste y potencia 0 y sin roles)", () => {
    expect(esEquipo(valido)).toBe(true);
    expect(esEquipo({ ...valido, coste: 0, potencia: 0, roles: [], integrantes: [] })).toBe(true);
  });

  it("rechaza null, undefined, textos y arreglos", () => {
    expect(esEquipo(null)).toBe(false);
    expect(esEquipo(undefined)).toBe(false);
    expect(esEquipo("equipo")).toBe(false);
    expect(esEquipo([valido])).toBe(false);
  });

  it.each(["id", "usuarioId", "nombre", "integrantes", "coste", "potencia", "roles"] as const)(
    "rechaza la respuesta sin %s",
    (campo) => {
      expect(esEquipo(sin(campo))).toBe(false);
    },
  );

  it('rechaza el id "83" en texto y los IDs no enteros o no positivos', () => {
    expect(esEquipo({ ...valido, id: "83" })).toBe(false);
    expect(esEquipo({ ...valido, id: 0 })).toBe(false);
    expect(esEquipo({ ...valido, id: 8.5 })).toBe(false);
    expect(esEquipo({ ...valido, usuarioId: -3 })).toBe(false);
    expect(esEquipo({ ...valido, integrantes: [1, "2"] })).toBe(false);
    expect(esEquipo({ ...valido, integrantes: "1,2" })).toBe(false);
  });

  it("rechaza NaN, Infinity y negativos en coste y potencia", () => {
    expect(esEquipo({ ...valido, coste: Number.NaN })).toBe(false);
    expect(esEquipo({ ...valido, potencia: Number.POSITIVE_INFINITY })).toBe(false);
    expect(esEquipo({ ...valido, coste: -1 })).toBe(false);
    expect(esEquipo({ ...valido, id: Number.NaN })).toBe(false);
    expect(esEquipo({ ...valido, coste: "43" })).toBe(false);
  });

  it("rechaza roles que no son texto y un nombre que no es texto", () => {
    expect(esEquipo({ ...valido, roles: ["Vanguardia", 7] })).toBe(false);
    expect(esEquipo({ ...valido, roles: [null] })).toBe(false);
    expect(esEquipo({ ...valido, nombre: null })).toBe(false);
  });

  it("interpretarEquipo devuelve un resultado discriminado que conserva el equipo", () => {
    const bien = interpretarEquipo(valido);
    expect(bien).toEqual({ ok: true, equipo: valido });
    if (bien.ok) expect(bien.equipo).toBe(valido);
    expect(interpretarEquipo({ ...valido, id: "83" })).toEqual({ ok: false, error: "Respuesta inválida" });
    expect(interpretarEquipo(null)).toEqual({ ok: false, error: "Respuesta inválida" });
  });
});
