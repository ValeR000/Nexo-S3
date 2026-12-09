import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

// Los colores salen de los archivos reales del sistema de diseño, no se copian a mano: si alguien cambia un
// primitivo o a qué primitivo apunta un semántico, estas pruebas miden el color nuevo.
const leer = (archivo: string) => readFileSync(new URL(`../packages/estilos/${archivo}`, import.meta.url), "utf8");
const primitivos = leer("primitivos.css");
const semanticos = leer("semanticos.css");

function bloque(css: string, selector: string): string {
  const inicio = css.indexOf(`${selector} {`);
  if (inicio === -1) throw new Error(`No existe el bloque ${selector}`);
  return css.slice(inicio, css.indexOf("}", inicio));
}

function valor(css: string, nombre: string): string {
  const coincidencia = new RegExp(`${nombre}:\\s*([^;]+);`).exec(css);
  if (!coincidencia) throw new Error(`No existe ${nombre}`);
  return coincidencia[1].trim();
}

// Hex de un semántico (en :root o en otro bloque, como .tema-formacion), siguiendo su var(--nexo-…).
function hex(nombre: string, selector = ":root"): string {
  const referencia = /^var\((--nexo-[\w-]+)\)$/.exec(valor(bloque(semanticos, selector), nombre));
  if (!referencia) throw new Error(`${nombre} no apunta a un primitivo`);
  return valor(primitivos, referencia[1]);
}

const fondo = hex("--color-fondo");
const superficie = hex("--color-superficie");

describe("contraste de los tokens de NEXO (WCAG 2.x)", () => {
  it("texto, texto suave y texto tenue sobre la superficie cumplen AA", () => {
    expect(contraste(hex("--color-texto"), superficie)).toBe(14.03);
    expect(contraste(hex("--color-texto-suave"), superficie)).toBe(9.98);
    expect(contraste(hex("--color-texto-tenue"), superficie)).toBe(7.51);
    for (const texto of ["--color-texto", "--color-texto-suave", "--color-texto-tenue"]) {
      expect(cumpleAA(hex(texto), superficie)).toBe(true);
    }
  });

  it("el acento sobre el fondo cumple AA", () => {
    expect(contraste(hex("--color-acento"), fondo)).toBe(13.82);
    expect(cumpleAA(hex("--color-acento"), fondo)).toBe(true);
  });

  it("el texto sobre el acento cumple AA con el lima y con el oro del tema de formación", () => {
    const sobreAcento = hex("--color-sobre-acento");
    const oro = hex("--color-acento", ".tema-formacion");
    expect(oro).toBe("#dfc48a");
    expect(contraste(sobreAcento, hex("--color-acento"))).toBe(12.43);
    expect(contraste(sobreAcento, oro)).toBe(9.61);
    expect(cumpleAA(sobreAcento, hex("--color-acento"))).toBe(true);
    expect(cumpleAA(sobreAcento, oro)).toBe(true);
  });

  it("el borde normal no llega a 3:1 sobre el fondo; el borde fuerte sí (por eso lo usan los campos)", () => {
    expect(contraste(hex("--color-borde"), fondo)).toBe(1.71);
    expect(cumpleAA(hex("--color-borde"), fondo, true)).toBe(false);
    expect(contraste(hex("--color-borde-fuerte"), fondo)).toBe(4.74);
    expect(cumpleAA(hex("--color-borde-fuerte"), fondo, true)).toBe(true);
  });
});

describe("contraste, luminancia y cumpleAA", () => {
  it("negro sobre blanco da 21, en cualquier orden", () => {
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(contraste("#0c181a", "#0c181a")).toBe(1);
  });

  it("#777777 sobre blanco falla AA para texto normal y pasa como texto grande", () => {
    expect(contraste("#777777", "#ffffff")).toBe(4.48);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it("acepta mayúsculas y minúsculas en el hex", () => {
    expect(luminancia("#FFFFFF")).toBe(1);
    expect(luminancia("#000000")).toBe(0);
    expect(contraste("#C9EE85", "#0C181A")).toBe(contraste("#c9ee85", "#0c181a"));
  });

  it("un hex inválido lanza un error que explica el formato", () => {
    for (const malo of ["#fff", "c9ee85", "#c9ee8", "#c9ee85ff", "#ggg000", "var(--nexo-lima-300)", ""]) {
      expect(() => luminancia(malo)).toThrow(`Color inválido: ${malo}. Usa el formato #rrggbb`);
    }
    expect(() => contraste("#fff", "#000000")).toThrow("Color inválido");
    expect(() => cumpleAA("#000000", "blanco")).toThrow("Color inválido");
  });
});
