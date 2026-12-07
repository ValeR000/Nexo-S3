import { describe, expect, it } from "vitest";
import { leerBorradorGuardado, validarBorrador } from "../packages/dominio/borrador";

function formulario(campos: Record<string, string | File>): FormData {
  const datos = new FormData();
  for (const [clave, valor] of Object.entries(campos)) datos.append(clave, valor);
  return datos;
}

describe("validarBorrador", () => {
  it("acepta un nombre válido y una nota, sin espacios sobrantes", () => {
    expect(validarBorrador(formulario({ nombre: "  Los Peña  ", nota: " Probar en la misión 2 " }))).toEqual({
      ok: true,
      borrador: { nombre: "Los Peña", nota: "Probar en la misión 2" },
    });
  });

  it("la nota es opcional", () => {
    expect(validarBorrador(formulario({ nombre: "Brumas" }))).toEqual({
      ok: true,
      borrador: { nombre: "Brumas", nota: "" },
    });
  });

  it("el nombre es obligatorio (vacío, solo espacios o sin campo)", () => {
    const esperado = { ok: false, errores: { nombre: "El nombre del equipo es obligatorio" } };
    expect(validarBorrador(formulario({ nombre: "", nota: "" }))).toEqual(esperado);
    expect(validarBorrador(formulario({ nombre: "   " }))).toEqual(esperado);
    expect(validarBorrador(formulario({}))).toEqual(esperado);
  });

  it("el nombre tiene entre 3 y 40 caracteres", () => {
    expect(validarBorrador(formulario({ nombre: "Al" }))).toEqual({
      ok: false,
      errores: { nombre: "El nombre debe tener al menos 3 caracteres" },
    });
    expect(validarBorrador(formulario({ nombre: "a".repeat(41) }))).toEqual({
      ok: false,
      errores: { nombre: "El nombre puede tener como máximo 40 caracteres" },
    });
    expect(validarBorrador(formulario({ nombre: "abc" })).ok).toBe(true);
    expect(validarBorrador(formulario({ nombre: "a".repeat(40) })).ok).toBe(true);
  });

  it("la nota tiene como máximo 200 caracteres", () => {
    expect(validarBorrador(formulario({ nombre: "Brumas", nota: "n".repeat(200) })).ok).toBe(true);
    expect(validarBorrador(formulario({ nombre: "Brumas", nota: "n".repeat(201) }))).toEqual({
      ok: false,
      errores: { nota: "La nota puede tener como máximo 200 caracteres" },
    });
  });

  it("devuelve un error por cada campo inválido a la vez", () => {
    expect(validarBorrador(formulario({ nombre: "A", nota: "n".repeat(201) }))).toEqual({
      ok: false,
      errores: {
        nombre: "El nombre debe tener al menos 3 caracteres",
        nota: "La nota puede tener como máximo 200 caracteres",
      },
    });
  });

  it("rechaza un archivo (File) donde se espera texto", () => {
    const archivo = new File(["hola"], "equipo.txt", { type: "text/plain" });
    expect(validarBorrador(formulario({ nombre: archivo }))).toEqual({
      ok: false,
      errores: { nombre: "El nombre debe ser texto" },
    });
  });
});

describe("leerBorradorGuardado", () => {
  it("lee un borrador guardado válido", () => {
    expect(leerBorradorGuardado('{"nombre":"Brumas","nota":""}')).toEqual({ nombre: "Brumas", nota: "" });
  });

  it("sin nada guardado, o con algo roto o inválido, no hay borrador", () => {
    expect(leerBorradorGuardado(null)).toBeNull();
    expect(leerBorradorGuardado("{roto")).toBeNull();
    expect(leerBorradorGuardado('{"nombre":"A","nota":""}')).toBeNull();
    expect(leerBorradorGuardado('["Brumas"]')).toBeNull();
  });
});
