import { describe, expect, it } from "vitest";
import { etiquetaMision } from "../packages/dominio/etiqueta";

describe("etiquetaMision", () => {
  it("sin misión usa los valores por defecto", () => {
    expect(etiquetaMision()).toEqual({ nombre: "Sin misión", presupuesto: 100 });
  });

  it("conserva un presupuesto 0", () => {
    expect(etiquetaMision({ nombre: "Apagón en el puerto", presupuesto: 0 }).presupuesto).toBe(0);
  });

  it("conserva un nombre vacío", () => {
    expect(etiquetaMision({ nombre: "", presupuesto: 50 }).nombre).toBe("");
  });

  it("con null usa los valores por defecto; ?? y || solo se separan con 0 o texto vacío", () => {
    expect(etiquetaMision({ nombre: null, presupuesto: null })).toEqual({ nombre: "Sin misión", presupuesto: 100 });
    const sinValor: number | null = null;
    const cero: number | null = 0;
    // Con null, ?? y || dan lo mismo: los dos usan el valor por defecto.
    expect(sinValor ?? 100).toBe(100);
    expect(sinValor || 100).toBe(100);
    // Con 0 se separan: ?? conserva el 0 (es un valor real), || lo cambia por 100.
    expect(cero ?? 100).toBe(0);
    expect(cero || 100).toBe(100);
  });
});
