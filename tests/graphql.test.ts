import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorValidacion } from "@dominio/catalogo";
import * as aprobado from "../apps/web/lib/consultas";
import * as app from "../apps/web/lib/graphql";

const URL_DOCENTE = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql";

const mision = {
  nombre: "Apagón en el puerto",
  lugar: { nombre: "Puerto Cristal" },
  heroes: [
    { id: 1, nombre: "Voltaria", rol: "Vanguardia" },
    { id: 2, nombre: "Órbita", rol: "Control" },
  ],
};
const asignacion = { id: 5, equipoId: 9, misionId: 1 };

// Respuesta mínima de fetch: status y un json() que falla si no hay cuerpo.
function respuesta(status: number, cuerpo?: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (cuerpo === undefined) throw new SyntaxError("Unexpected end of JSON input");
      return cuerpo;
    },
  };
}

// Errores tal como los manda la API docente (comprobados con curl el 2026-12-08: HTTP 200 con errors).
const errorGraphql = (message: string, status?: number) => ({
  errors: [{ message, path: ["x"], ...(status ? { extensions: { status, code: `HTTP_${status}` } } : {}) }],
  data: null,
});

function simular(...respuestas: Array<ReturnType<typeof respuesta> | Error>) {
  const fetchFalso = vi.fn();
  for (const r of respuestas) {
    if (r instanceof Error) fetchFalso.mockRejectedValueOnce(r);
    else fetchFalso.mockResolvedValueOnce(r);
  }
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

// Cuerpo enviado en la llamada n (JSON de { query, variables }).
function cuerpoEnviado(fetchFalso: ReturnType<typeof vi.fn>, n = 0): unknown {
  const opciones: unknown = fetchFalso.mock.calls[n][1];
  if (typeof opciones !== "object" || opciones === null || !("body" in opciones)) return undefined;
  return JSON.parse(String(opciones.body));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

// Los mismos casos para el código aprobado (lib/consultas.ts) y la versión de la app (lib/graphql.ts).
const versiones = [
  { nombre: "consultas.ts (aprobado)", modulo: aprobado, url: URL_DOCENTE },
  { nombre: "graphql.ts (app)", modulo: app, url: app.URL_GRAPHQL },
];

describe.each(versiones)("$nombre", ({ modulo, url }) => {
  it("consultarMision: POST a /graphql con query y variables, sin Authorization", async () => {
    const fetchFalso = simular(respuesta(200, { data: { mision } }));
    expect(await modulo.consultarMision(1)).toEqual(mision);
    expect(url).toMatch(/\/api\/nexo\/v2\/graphql$/);
    expect(fetchFalso).toHaveBeenCalledWith(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: expect.any(String),
    });
    expect(cuerpoEnviado(fetchFalso)).toEqual({
      query: expect.stringContaining("query Mision($id: Int!)"),
      variables: { id: 1 },
    });
  });

  it("asignarEquipo: la mutación lleva Authorization y las variables en input", async () => {
    const fetchFalso = simular(respuesta(200, { data: { asignarEquipo: asignacion } }));
    expect(await modulo.asignarEquipo("tok-1", { equipoId: 9, misionId: 1 })).toEqual(asignacion);
    expect(fetchFalso).toHaveBeenCalledWith(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer tok-1" },
      body: expect.any(String),
    });
    expect(cuerpoEnviado(fetchFalso)).toEqual({
      query: expect.stringContaining("mutation Asignar($input: AsignarInput!)"),
      variables: { input: { equipoId: 9, misionId: 1 } },
    });
  });

  it("HTTP 200 con errors no es éxito: rechaza con el mensaje y el status de extensions", async () => {
    simular(respuesta(200, errorGraphql("Misión inexistente", 404)));
    await expect(modulo.consultarMision(999)).rejects.toMatchObject({
      message: "Misión inexistente",
      mensaje: "Misión inexistente",
      status: 404,
    });
    simular(respuesta(200, errorGraphql("Inicia sesión", 401)));
    await expect(modulo.asignarEquipo("", { equipoId: 9, misionId: 1 })).rejects.toMatchObject({
      mensaje: "Inicia sesión",
      status: 401,
    });
  });

  it("errors sin extensions.status usa el status HTTP (consulta mal formada → 400)", async () => {
    simular(respuesta(400, errorGraphql('Cannot query field "x" on type "Mision".')));
    await expect(modulo.consultarMision(1)).rejects.toMatchObject({ status: 400 });
    simular(respuesta(200, { errors: ["raro"] }));
    await expect(modulo.consultarMision(1)).rejects.toMatchObject({ mensaje: "Error de GraphQL", status: 200 });
  });

  it("HTTP fallido sin errors → «HTTP <status>»; 200 sin data → error", async () => {
    simular(respuesta(502));
    await expect(modulo.consultarMision(1)).rejects.toMatchObject({ mensaje: "HTTP 502", status: 502 });
    simular(respuesta(200, { data: null }));
    await expect(modulo.consultarMision(1)).rejects.toThrow("Respuesta de GraphQL sin data");
  });

  it("la red caída propaga el TypeError de fetch", async () => {
    simular(new TypeError("Failed to fetch"));
    await expect(modulo.consultarMision(1)).rejects.toBeInstanceOf(TypeError);
  });
});

describe("graphql.ts: validación con Zod (solo la app)", () => {
  it("un héroe con id en texto no pasa el esquema", async () => {
    simular(respuesta(200, { data: { mision: { ...mision, heroes: [{ id: "1", nombre: "Voltaria", rol: "X" }] } } }));
    await expect(app.consultarMision(1)).rejects.toThrow(ErrorValidacion);
  });

  it("mision: null sin errors → 404 «Misión no encontrada» (el aprobado devuelve null)", async () => {
    simular(respuesta(200, { data: { mision: null } }));
    await expect(app.consultarMision(7)).rejects.toMatchObject({ status: 404, mensaje: "Misión no encontrada" });
    simular(respuesta(200, { data: { mision: null } }));
    expect(await aprobado.consultarMision(7)).toBeNull();
  });

  it("una asignación sin misionId no pasa el esquema", async () => {
    simular(respuesta(200, { data: { asignarEquipo: { id: 5, equipoId: 9 } } }));
    await expect(app.asignarEquipo("tok", { equipoId: 9, misionId: 1 })).rejects.toThrow(
      "asignación creada: el campo misionId no es válido",
    );
  });
});
