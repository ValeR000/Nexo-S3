import { describe, expect, it } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";
import { cubreRoles, resumirEquipo } from "../packages/dominio/resumir";

function crearHeroe(id: number, rol: string): Heroe {
  return { id, nombre: "Héroe " + id, rol, coste: 30, fuerza: 60, inteligencia: 70, velocidad: 80 };
}

describe("resumirEquipo", () => {
  it("un equipo vacío tiene coste 0 y potencia 0", () => {
    expect(resumirEquipo([])).toEqual({ coste: 0, potencia: 0, roles: [] });
  });

  it("lista los roles sin duplicados", () => {
    const equipo = [crearHeroe(1, "Vanguardia"), crearHeroe(2, "Control"), crearHeroe(3, "Vanguardia")];
    expect(resumirEquipo(equipo).roles).toEqual(["Vanguardia", "Control"]);
  });
});

describe("cubreRoles", () => {
  const equipo = [crearHeroe(1, "Vanguardia"), crearHeroe(2, "Control")];

  it("es true cuando cada rol requerido está en el equipo (every + some)", () => {
    expect(cubreRoles(equipo, ["Vanguardia", "Control"])).toBe(true);
  });

  it("es false si falta al menos un rol requerido", () => {
    expect(cubreRoles(equipo, ["Vanguardia", "Soporte"])).toBe(false);
  });

  it("es true si la misión no pide roles (every sobre [] es true)", () => {
    expect(cubreRoles([], [])).toBe(true);
  });
});
