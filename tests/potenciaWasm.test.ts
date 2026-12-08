import { readFileSync } from "node:fs";
import wabt from "wabt";
import { beforeAll, describe, expect, it } from "vitest";
import type { Heroe } from "../packages/dominio/tipos";
import { equiposAleatorios } from "../packages/dominio/equiposAleatorios";
import {
  cargarMediaWasm,
  crearCalculadoraPotencia,
  potenciaJs,
  potenciaWasm,
  type MediaWasm,
} from "../packages/dominio/potenciaWasm";
import { urlWasm } from "../labs/vite/src/potencia";

// El WAT se compila aquí mismo con wabt: la prueba no depende del navegador ni del .wasm ya generado.
async function compilar(fuente: string): Promise<Uint8Array> {
  const herramientas = await wabt();
  const modulo = herramientas.parseWat("prueba.wat", fuente);
  try {
    return modulo.toBinary({}).buffer;
  } finally {
    modulo.destroy();
  }
}

let binario: Uint8Array;
let media: MediaWasm;

beforeAll(async () => {
  binario = await compilar(readFileSync(new URL("../wasm/potencia.wat", import.meta.url), "utf8"));
  // Mismo cargador que la app (instantiateStreaming + comprobación de la exportación), con el binario recién compilado.
  media = await cargarMediaWasm("/potencia.wasm", () => respuestaWasm(binario));
});

function heroe(fuerza: number, inteligencia: number, velocidad: number): Heroe {
  return { id: 1, nombre: "Prueba", rol: "Control", coste: 10, fuerza, inteligencia, velocidad };
}

// Respuesta HTTP con el binario y el Content-Type indicado.
function respuestaWasm(cuerpo: Uint8Array, tipo = "application/wasm", status = 200): Promise<Response> {
  return Promise.resolve(new Response(new Uint8Array(cuerpo), { status, headers: { "Content-Type": tipo } }));
}

describe("wasm/potencia.wat", () => {
  it("compila y exporta media", async () => {
    const modulo = await WebAssembly.compile(binario);
    expect(WebAssembly.Module.exports(modulo)).toEqual([{ name: "media", kind: "function" }]);
  });

  it("media de enteros, de ceros y con decimales, sin redondear", () => {
    expect(media(45, 50, 40)).toBe(45);
    expect(media(0, 0, 0)).toBe(0);
    expect(media(1, 1, 2)).toBe(4 / 3);
    expect(media(58, 67, 59)).toBeCloseTo(61.3333, 4);
    expect(media(0.5, 0.25, 0.75)).toBe(0.5);
  });

  it("labs/vite/public/potencia.wasm está al día con el WAT (npm run build:wasm)", () => {
    const publicado = readFileSync(new URL("../labs/vite/public/potencia.wasm", import.meta.url));
    expect(new Uint8Array(publicado)).toEqual(binario);
  });
});

describe("paridad potenciaWasm === potenciaJs", () => {
  it("equipo vacío, ceros y enteros del catálogo", () => {
    const casos: Heroe[][] = [
      [],
      [heroe(0, 0, 0)],
      [heroe(0, 0, 0), heroe(0, 0, 0), heroe(0, 0, 0), heroe(0, 0, 0)],
      [heroe(45, 50, 40), heroe(58, 67, 59), heroe(71, 84, 78)],
      [heroe(100, 100, 100), heroe(100, 100, 100), heroe(100, 100, 100), heroe(100, 100, 100)],
    ];
    for (const equipo of casos) expect(potenciaWasm(equipo, media)).toBe(potenciaJs(equipo));
  });

  it("redondea al final, no héroe por héroe (Órbita + Bruma = 139)", () => {
    const equipo = [heroe(58, 67, 59), heroe(84, 51, 97)]; // 61.33 + 77.33 = 138.67
    expect(potenciaWasm(equipo, media)).toBe(139);
    expect(potenciaJs(equipo)).toBe(139);
  });

  it("10 000 equipos aleatorios con enteros (semilla fija)", () => {
    for (const equipo of equiposAleatorios(10_000, 2024)) expect(potenciaWasm(equipo, media)).toBe(potenciaJs(equipo));
  });

  it("10 000 equipos aleatorios con decimales (semilla fija)", () => {
    for (const equipo of equiposAleatorios(10_000, 7, true)) {
      expect(potenciaWasm(equipo, media)).toBe(potenciaJs(equipo));
    }
  });

  it("casos cerca de .5, donde un redondeo prematuro cambiaría el resultado", () => {
    const equipo = [heroe(0, 0, 1.5), heroe(0, 0, 1.5)]; // 0.5 + 0.5 = 1 (redondeando antes: 1 + 1 = 2)
    expect(potenciaWasm(equipo, media)).toBe(1);
    expect(potenciaJs(equipo)).toBe(1);
  });
});

describe("crearCalculadoraPotencia · fallback", () => {
  const equipo = [heroe(45, 50, 40), heroe(58, 67, 59)];

  it("con application/wasm usa WASM y da lo mismo que JS", async () => {
    const calculadora = await crearCalculadoraPotencia("/potencia.wasm", () => respuestaWasm(binario));
    expect(calculadora.motor).toBe("WASM");
    expect(calculadora.motivo).toBeUndefined();
    expect(calculadora.potencia(equipo)).toBe(potenciaJs(equipo));
  });

  it("Content-Type incorrecto (text/html, como el index.html de Vite): instantiateStreaming falla y usa JS", async () => {
    const calculadora = await crearCalculadoraPotencia("/no-existe/potencia.wasm", () =>
      respuestaWasm(binario, "text/html"),
    );
    expect(calculadora.motor).toBe("JS (fallback)");
    expect(calculadora.motivo).toMatch(/mime|content-type/i);
    expect(calculadora.potencia(equipo)).toBe(106);
  });

  it("HTTP 404: usa JS e indica el status", async () => {
    const calculadora = await crearCalculadoraPotencia("/no-existe.wasm", () =>
      respuestaWasm(new Uint8Array(), "text/plain", 404),
    );
    expect(calculadora.motor).toBe("JS (fallback)");
    expect(calculadora.motivo).toContain("HTTP 404");
  });

  it("red caída: usa JS", async () => {
    const calculadora = await crearCalculadoraPotencia("/potencia.wasm", () =>
      Promise.reject(new TypeError("Failed to fetch")),
    );
    expect(calculadora).toMatchObject({ motor: "JS (fallback)", motivo: "Failed to fetch" });
  });

  it("binario corrupto: usa JS", async () => {
    const calculadora = await crearCalculadoraPotencia("/potencia.wasm", () =>
      respuestaWasm(new Uint8Array([1, 2, 3, 4])),
    );
    expect(calculadora.motor).toBe("JS (fallback)");
  });

  it("módulo válido sin la función media: usa JS", async () => {
    const otro = await compilar('(module (func (export "otra") (result f64) f64.const 1))');
    const calculadora = await crearCalculadoraPotencia("/potencia.wasm", () => respuestaWasm(otro));
    expect(calculadora).toMatchObject({ motor: "JS (fallback)", motivo: expect.stringContaining("no exporta media") });
  });
});

describe("urlWasm", () => {
  it("pide el binario de public", () => {
    expect(urlWasm("/", "", true)).toBe("/potencia.wasm");
    expect(urlWasm("/", "?mision=1", false)).toBe("/potencia.wasm");
  });

  it("?wasm=roto pide una ruta inexistente solo en desarrollo", () => {
    expect(urlWasm("/", "?wasm=roto", true)).toBe("/no-existe/potencia.wasm");
    expect(urlWasm("/", "?wasm=roto", false)).toBe("/potencia.wasm");
  });
});
