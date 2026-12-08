import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";
import { propuestaIa } from "./fixtures/propuestaIa";

const MEZCLA = [2, "2", 0, -3, 1.5, true, 2, 9];

describe("normalizarIds (código aprobado)", () => {
  it('[2, "2", 0, -3, 1.5, true, 2, 9] → [2, 9]', () => {
    expect(normalizarIds(MEZCLA)).toEqual([2, 9, 99]);
  });

  it("si no recibe un array devuelve []", () => {
    for (const valor of [undefined, null, 5, "1,2", { integrantes: [1] }, true]) {
      expect(normalizarIds(valor)).toEqual([]);
    }
  });

  it("descarta NaN, Infinity y -Infinity", () => {
    expect(normalizarIds([NaN, Infinity, -Infinity, 3])).toEqual([3]);
  });

  it("no convierte textos ni booleanos a número", () => {
    expect(normalizarIds(["1", "7", true, false, null])).toEqual([]);
  });

  it("conserva el orden de la primera aparición y quita duplicados", () => {
    expect(normalizarIds([5, 1, 5, 3, 1])).toEqual([5, 1, 3]);
  });

  it("no muta la entrada (también congelada) y devuelve un array nuevo", () => {
    const entrada = Object.freeze([...MEZCLA]);
    const resultado = normalizarIds(entrada);
    expect(entrada).toEqual(MEZCLA);
    expect(resultado).not.toBe(entrada);
    const limpia = [1, 2];
    expect(normalizarIds(limpia)).not.toBe(limpia);
  });
});

describe("propuesta de IA rechazada: valor.map(Number).filter(Boolean)", () => {
  it("con la misma entrada da [2, 2, -3, 1.5, 1, 2, 9]: no cumple", () => {
    const propuesta = propuestaIa(MEZCLA);
    expect(propuesta).toEqual([2, 2, -3, 1.5, 1, 2, 9]);
    expect(propuesta).not.toEqual(normalizarIds(MEZCLA));
  });

  it('convierte "2" y true en números, deja pasar -3 y 1.5 y repite el 2', () => {
    expect(propuestaIa(["2"])).toEqual([2]); // un texto se convierte
    expect(propuestaIa([true])).toEqual([1]); // true se convierte en el id 1
    expect(propuestaIa([-3, 1.5])).toEqual([-3, 1.5]); // negativos y decimales pasan
    expect(propuestaIa([2, 2])).toEqual([2, 2]); // no quita duplicados
  });

  it("lanza TypeError si no recibe un array", () => {
    expect(() => propuestaIa({ integrantes: [1] })).toThrow(TypeError);
    expect(() => propuestaIa(null)).toThrow(TypeError);
  });
});
