import { afterEach, describe, expect, it, vi } from "vitest";
import { mensajeFallo, noDebeOcurrir, type FalloGuardado, type ResultadoGuardado } from "@dominio/clienteTipado";
import { ErrorValidacion } from "@dominio/catalogo";
import { guardarEquipo, listarEquipos, obtenerEquipo } from "../apps/web/lib/equipos";
import { fetchSimulado, leerSimulacion } from "../apps/web/lib/simularApi";

const entrada = { nombre: "Alfa", integrantes: [1, 2] };
const equipo = { id: 83, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] };

function respuesta(status: number, cuerpo: unknown) {
  return new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });
}

// Resultado esperado de un fallo, con el mismo tipo que usa la interfaz.
const fallo = (f: FalloGuardado): ResultadoGuardado => ({ ok: false, fallo: f });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("guardarEquipo: cliente HTTP tipado (paso 21)", () => {
  it("201 con un equipo válido → ok con el equipo, y manda POST con token y JSON", async () => {
    const fetchFalso = vi.fn(async () => respuesta(201, equipo));
    vi.stubGlobal("fetch", fetchFalso);
    expect(await guardarEquipo("abc", entrada)).toEqual({ ok: true, equipo });
    expect(fetchFalso).toHaveBeenCalledWith(expect.stringMatching(/\/equipos$/), {
      method: "POST",
      headers: { Authorization: "Bearer abc", "Content-Type": "application/json" },
      body: JSON.stringify(entrada),
    });
  });

  it('201 con id "83" en texto → formato, sin equipo', async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(201, { ...equipo, id: "83" })),
    );
    expect(await guardarEquipo("abc", entrada)).toEqual(fallo({ tipo: "formato", detalle: "Respuesta inválida" }));
  });

  it("201 con null, con un campo ausente o sin JSON → formato", async () => {
    const sinRoles = { id: 83, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106 };
    for (const cuerpo of [null, sinRoles, { ...equipo, coste: null }]) {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => respuesta(201, cuerpo)),
      );
      expect(await guardarEquipo("abc", entrada)).toEqual(fallo({ tipo: "formato", detalle: "Respuesta inválida" }));
    }
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<html>ok</html>", { status: 201 })),
    );
    expect(await guardarEquipo("abc", entrada)).toEqual(fallo({ tipo: "formato", detalle: "Respuesta inválida" }));
  });

  it("400 → http con el mensaje de la API", async () => {
    const cuerpo = { error: { codigo: "HTTP_400", mensaje: "El héroe 99 no existe" } };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(400, cuerpo)),
    );
    expect(await guardarEquipo("abc", entrada)).toEqual(
      fallo({ tipo: "http", status: 400, mensaje: "El héroe 99 no existe" }),
    );
  });

  it("401 → http 401; un error sin JSON usa «HTTP <status>»", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(401, { error: { codigo: "HTTP_401", mensaje: "Token inválido" } })),
    );
    expect(await guardarEquipo("vencido", entrada)).toEqual(
      fallo({ tipo: "http", status: 401, mensaje: "Token inválido" }),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Bad Gateway", { status: 502 })),
    );
    expect(await guardarEquipo("abc", entrada)).toEqual(fallo({ tipo: "http", status: 502, mensaje: "HTTP 502" }));
  });

  it("red caída (fetch rechaza) → red, sin lanzar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect(await guardarEquipo("abc", entrada)).toEqual(fallo({ tipo: "red" }));
  });

  it("acepta un fetch inyectado en lugar del global", async () => {
    const global = vi.fn();
    vi.stubGlobal("fetch", global);
    const inyectado = vi.fn(async () => respuesta(201, equipo));
    expect(await guardarEquipo("abc", entrada, inyectado)).toEqual({ ok: true, equipo });
    expect(global).not.toHaveBeenCalled();
  });
});

describe("/equipos valida cada equipo también con interpretarEquipo", () => {
  it("un coste negativo pasa el esquema Zod pero no interpretarEquipo: la lista y el detalle lo rechazan", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(200, [equipo, { ...equipo, id: 84, coste: -5 }])),
    );
    await expect(listarEquipos("abc")).rejects.toThrow(ErrorValidacion);
    await expect(listarEquipos("abc")).rejects.toThrow("Respuesta inválida");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(200, { ...equipo, potencia: -1 })),
    );
    await expect(obtenerEquipo("abc", 83)).rejects.toThrow(
      "equipo 83: el campo (raíz) no es válido (Respuesta inválida)",
    );
  });

  it("un equipo válido sigue pasando igual", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(200, [equipo])),
    );
    expect(await listarEquipos("abc")).toEqual([equipo]);
  });
});

describe("mensajeFallo y noDebeOcurrir (packages/dominio/clienteTipado.ts)", () => {
  it("un mensaje por cada caso", () => {
    expect(mensajeFallo({ tipo: "formato", detalle: "Respuesta inválida" })).toBe(
      "La API respondió, pero con un formato inválido (Respuesta inválida).",
    );
    expect(mensajeFallo({ tipo: "http", status: 400, mensaje: "Nombre corto" })).toBe(
      "La API respondió 400: Nombre corto",
    );
    expect(mensajeFallo({ tipo: "red" })).toMatch(/^Error de red/);
  });

  it("noDebeOcurrir solo acepta never al compilar y lanza en ejecución", () => {
    const red: FalloGuardado = { tipo: "red" };
    // Prueba de tipos: un caso real no es never, así que tsc da error aquí. Si noDebeOcurrir aceptara cualquier
    // valor, el error desaparecería y @ts-expect-error haría fallar npm run typecheck.
    // @ts-expect-error: { tipo: "red" } no es asignable a never
    expect(() => noDebeOcurrir(red)).toThrow('Caso no previsto: {"tipo":"red"}');
  });
});

describe("simularApi (modo de desarrollo)", () => {
  it("leerSimulacion acepta solo los casos conocidos", () => {
    expect(leerSimulacion("formato")).toBe("formato");
    expect(leerSimulacion("")).toBeNull();
    expect(leerSimulacion("cualquiera")).toBeNull();
  });

  it("cada simulación produce su caso en el cliente tipado", async () => {
    expect(await guardarEquipo("abc", entrada, fetchSimulado("formato", entrada))).toEqual(
      fallo({ tipo: "formato", detalle: "Respuesta inválida" }),
    );
    expect(await guardarEquipo("abc", entrada, fetchSimulado("rechazo", entrada))).toEqual(
      fallo({ tipo: "http", status: 400, mensaje: "El héroe 99 no existe (simulado)" }),
    );
    expect(await guardarEquipo("abc", entrada, fetchSimulado("red", entrada))).toEqual(fallo({ tipo: "red" }));
  });
});
