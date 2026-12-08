import { afterEach, describe, expect, it, vi } from "vitest";
import * as asignaciones from "../apps/web/lib/asignaciones";
import * as equipos from "../apps/web/lib/equipos";
import { BASE, tipoDeFallo } from "../apps/web/lib/http";
import * as aprobado from "../apps/web/lib/operaciones";
import { ErrorValidacion } from "../packages/dominio/catalogo";

const TOKEN = "token-abc";
const equipo = {
  id: 7,
  usuarioId: 3,
  nombre: "Alfa",
  integrantes: [1, 2],
  coste: 43,
  potencia: 106,
  roles: ["Control"],
};
const asignacion = { id: 5, usuarioId: 3, equipoId: 7, misionId: 2 };
const entradaEquipo = { nombre: "Alfa", integrantes: [1, 2] };
const entradaAsignacion = { equipoId: 7, misionId: 2 };

type Caso = {
  nombre: string;
  // Llamada con la implementación de la app (lib/equipos.ts y lib/asignaciones.ts) y con el código aprobado.
  app: (token: string) => Promise<unknown>;
  original: (token: string) => Promise<unknown>;
  metodo: string;
  ruta: string;
  cuerpo?: unknown;
  status: number;
  respuesta?: unknown;
};

const casos: Caso[] = [
  {
    nombre: "listarEquipos",
    app: (t) => equipos.listarEquipos(t),
    original: (t) => aprobado.listarEquipos(t),
    metodo: "GET",
    ruta: "/equipos",
    status: 200,
    respuesta: [equipo],
  },
  {
    nombre: "obtenerEquipo",
    app: (t) => equipos.obtenerEquipo(t, 7),
    original: (t) => aprobado.obtenerEquipo(t, 7),
    metodo: "GET",
    ruta: "/equipos/7",
    status: 200,
    respuesta: equipo,
  },
  {
    nombre: "crearEquipo",
    app: (t) => equipos.crearEquipo(t, entradaEquipo),
    original: (t) => aprobado.crearEquipo(t, entradaEquipo),
    metodo: "POST",
    ruta: "/equipos",
    cuerpo: entradaEquipo,
    status: 201,
    respuesta: equipo,
  },
  {
    nombre: "reemplazarEquipo",
    app: (t) => equipos.reemplazarEquipo(t, 7, entradaEquipo),
    original: (t) => aprobado.reemplazarEquipo(t, 7, entradaEquipo),
    metodo: "PUT",
    ruta: "/equipos/7",
    cuerpo: entradaEquipo,
    status: 200,
    respuesta: equipo,
  },
  {
    nombre: "actualizarEquipo",
    app: (t) => equipos.actualizarEquipo(t, 7, { nombre: "Beta" }),
    original: (t) => aprobado.actualizarEquipo(t, 7, { nombre: "Beta" }),
    metodo: "PATCH",
    ruta: "/equipos/7",
    cuerpo: { nombre: "Beta" },
    status: 200,
    respuesta: { ...equipo, nombre: "Beta" },
  },
  {
    nombre: "eliminarEquipo",
    app: (t) => equipos.eliminarEquipo(t, 7),
    original: (t) => aprobado.eliminarEquipo(t, 7),
    metodo: "DELETE",
    ruta: "/equipos/7",
    status: 204,
  },
  {
    nombre: "listarAsignaciones",
    app: (t) => asignaciones.listarAsignaciones(t),
    original: (t) => aprobado.listarAsignaciones(t),
    metodo: "GET",
    ruta: "/asignaciones",
    status: 200,
    respuesta: [asignacion],
  },
  {
    nombre: "obtenerAsignacion",
    app: (t) => asignaciones.obtenerAsignacion(t, 5),
    original: (t) => aprobado.obtenerAsignacion(t, 5),
    metodo: "GET",
    ruta: "/asignaciones/5",
    status: 200,
    respuesta: asignacion,
  },
  {
    nombre: "crearAsignacion",
    app: (t) => asignaciones.crearAsignacion(t, entradaAsignacion),
    original: (t) => aprobado.crearAsignacion(t, entradaAsignacion),
    metodo: "POST",
    ruta: "/asignaciones",
    cuerpo: entradaAsignacion,
    status: 201,
    respuesta: asignacion,
  },
  {
    nombre: "reemplazarAsignacion",
    app: (t) => asignaciones.reemplazarAsignacion(t, 5, entradaAsignacion),
    original: (t) => aprobado.reemplazarAsignacion(t, 5, entradaAsignacion),
    metodo: "PUT",
    ruta: "/asignaciones/5",
    cuerpo: entradaAsignacion,
    status: 200,
    respuesta: asignacion,
  },
  {
    nombre: "actualizarAsignacion",
    app: (t) => asignaciones.actualizarAsignacion(t, 5, { misionId: 3 }),
    original: (t) => aprobado.actualizarAsignacion(t, 5, { misionId: 3 }),
    metodo: "PATCH",
    ruta: "/asignaciones/5",
    cuerpo: { misionId: 3 },
    status: 200,
    respuesta: { ...asignacion, misionId: 3 },
  },
  {
    nombre: "eliminarAsignacion",
    app: (t) => asignaciones.eliminarAsignacion(t, 5),
    original: (t) => aprobado.eliminarAsignacion(t, 5),
    metodo: "DELETE",
    ruta: "/asignaciones/5",
    status: 204,
  },
];

// Respuesta simulada. json es un vi.fn para comprobar que con 204 no se llama.
function respuesta(status: number, cuerpo?: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn(async () => {
      if (cuerpo === undefined) throw new SyntaxError("Unexpected end of JSON input");
      return cuerpo;
    }),
  };
}

function simularFetch(resultado: ReturnType<typeof respuesta>) {
  // El tipo genérico declara los parámetros de fetch para leer url y opciones en mock.calls.
  const fetchFalso = vi.fn<(url: string, opciones?: RequestInit) => Promise<typeof resultado>>(async () => resultado);
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const implementaciones = [
  { titulo: "lib/equipos.ts y lib/asignaciones.ts (app, con Zod)", llamar: (caso: Caso) => caso.app },
  { titulo: "lib/operaciones.ts (código aprobado)", llamar: (caso: Caso) => caso.original },
];

describe.each(implementaciones)("$titulo", ({ llamar }) => {
  describe.each(casos)("$nombre → $metodo $ruta", (caso) => {
    it("usa el método y la ruta, manda Authorization y Content-Type/body solo si hay cuerpo", async () => {
      const resultado = respuesta(caso.status, caso.respuesta);
      const fetchFalso = simularFetch(resultado);
      const devuelto = await llamar(caso)(TOKEN);

      expect(fetchFalso).toHaveBeenCalledTimes(1);
      const [url, opciones] = fetchFalso.mock.calls[0];
      expect(url).toBe(BASE + caso.ruta);
      expect(opciones?.method).toBe(caso.metodo);
      const encabezados = { Authorization: "Bearer " + TOKEN };
      if (caso.cuerpo === undefined) {
        expect(opciones?.headers).toEqual(encabezados);
        expect(opciones).not.toHaveProperty("body");
      } else {
        expect(opciones?.headers).toEqual({ ...encabezados, "Content-Type": "application/json" });
        expect(opciones?.body).toBe(JSON.stringify(caso.cuerpo));
      }

      if (caso.status === 204) {
        // DELETE: 204 sin cuerpo; no se llama a json() (fallaría con un cuerpo vacío).
        expect(devuelto).toBeUndefined();
        expect(resultado.json).not.toHaveBeenCalled();
      } else {
        expect(devuelto).toEqual(caso.respuesta);
      }
    });

    it.each([
      [400, "Datos inválidos"],
      [401, "Inicia sesión"],
      [403, "Rol insuficiente"],
      [404, "Recurso inexistente"],
      [409, "Conflicto"],
    ])("un %i lanza un error con status y el mensaje de la API", async (status, mensaje) => {
      simularFetch(respuesta(status, { error: { codigo: `HTTP_${status}`, mensaje } }));
      await expect(llamar(caso)(TOKEN)).rejects.toMatchObject({ status, mensaje, message: mensaje });
    });

    it("propaga el error de red tal cual", async () => {
      const sinRed = new TypeError("Failed to fetch");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          throw sinRed;
        }),
      );
      await expect(llamar(caso)(TOKEN)).rejects.toBe(sinRed);
    });
  });
});

describe("validación Zod en la app", () => {
  it("una lista de equipos con un coste en texto lanza ErrorValidacion", async () => {
    simularFetch(respuesta(200, [{ ...equipo, coste: "43" }]));
    await expect(equipos.listarEquipos(TOKEN)).rejects.toThrow(ErrorValidacion);
  });

  it("una asignación sin misionId lanza ErrorValidacion con el campo", async () => {
    simularFetch(respuesta(200, { id: 5, usuarioId: 3, equipoId: 7 }));
    await expect(asignaciones.obtenerAsignacion(TOKEN, 5)).rejects.toThrow(/asignación 5: el campo misionId/);
  });
});

describe("tipoDeFallo (qué muestra la interfaz)", () => {
  const http = (status: number) => Object.assign(new Error("x"), { status, mensaje: "x" });
  it.each([
    [400, "datos"],
    [401, "sesion"],
    [403, "permiso"],
    [404, "no-disponible"],
    [409, "conflicto"],
    [429, "reintentable"],
    [503, "reintentable"],
    [418, "otro"],
  ])("HTTP %i → %s", (status, tipo) => {
    expect(tipoDeFallo(http(status))).toBe(tipo);
  });

  it("red caída → reintentable; validación → otro", () => {
    expect(tipoDeFallo(new TypeError("Failed to fetch"))).toBe("reintentable");
    expect(tipoDeFallo(new ErrorValidacion("x"))).toBe("otro");
  });
});
