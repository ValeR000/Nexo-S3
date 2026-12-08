import { afterEach, describe, expect, it, vi } from "vitest";
import * as aprobado from "../apps/web/lib/autenticacion";
import * as acceso from "../apps/web/lib/acceso";

// Paso 19: los cuatro métodos de autenticación con fetch simulado, en el código aprobado (lib/autenticacion.ts)
// y en la versión que usa la app (lib/acceso.ts: pedir común de lib/http.ts + Zod).

afterEach(() => {
  vi.unstubAllGlobals();
});

const usuario = { id: 3, usuario: "operadora_demo", rol: "operador" };
const sesion = { token: "tok-123", expiraEn: "2026-12-08T09:00:00.000Z", usuario };
const credenciales = { usuario: "operadora_demo", clave: "una-clave-larga" };

// Respuesta mínima con lo que leen los servicios. json() falla si no hay cuerpo, como en un 204 real.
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

function simular(status: number, cuerpo?: unknown) {
  const fetchFalso = vi.fn<(url: string, opciones?: RequestInit) => Promise<ReturnType<typeof respuesta>>>(async () =>
    respuesta(status, cuerpo),
  );
  vi.stubGlobal("fetch", fetchFalso);
  return fetchFalso;
}

const modulos = [
  { nombre: "código aprobado (lib/autenticacion.ts)", servicio: aprobado },
  { nombre: "versión de la app (lib/acceso.ts)", servicio: acceso },
];

describe.each(modulos)("$nombre", ({ servicio }) => {
  it("registrarUsuario envía POST /auth/registro con las credenciales en JSON", async () => {
    const fetchFalso = simular(201, sesion);
    await expect(servicio.registrarUsuario(credenciales)).resolves.toEqual(sesion);
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/api\/nexo\/v2\/auth\/registro$/);
    expect(opciones).toMatchObject({ method: "POST", headers: { "Content-Type": "application/json" } });
    expect(JSON.parse(String(opciones?.body))).toEqual(credenciales);
  });

  it("iniciarSesion envía POST /auth/login con las credenciales y devuelve la sesión", async () => {
    const fetchFalso = simular(200, sesion);
    await expect(servicio.iniciarSesion(credenciales)).resolves.toEqual(sesion);
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/auth\/login$/);
    expect(opciones?.method).toBe("POST");
    expect(JSON.parse(String(opciones?.body))).toEqual(credenciales);
  });

  it("obtenerUsuarioActual envía GET /auth/me con Bearer token", async () => {
    const fetchFalso = simular(200, usuario);
    await expect(servicio.obtenerUsuarioActual("tok-123")).resolves.toEqual(usuario);
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/auth\/me$/);
    expect(opciones?.method ?? "GET").toBe("GET");
    expect(opciones?.headers).toEqual({ Authorization: "Bearer tok-123" });
    expect(opciones?.body).toBeUndefined();
  });

  it("cerrarSesion envía POST /auth/logout con Bearer token y con 204 termina sin leer JSON", async () => {
    const fetchFalso = simular(204);
    await expect(servicio.cerrarSesion("tok-123")).resolves.toBeUndefined();
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/auth\/logout$/);
    expect(opciones).toMatchObject({ method: "POST", headers: { Authorization: "Bearer tok-123" } });
  });

  it.each([
    [401, "Credenciales inválidas"],
    [409, "El alias ya está registrado"],
    [400, "Entrada inválida"],
  ])("un %i rechaza con status y el mensaje de la API", async (status, mensaje) => {
    simular(status, { error: { codigo: `HTTP_${status}`, mensaje } });
    await expect(servicio.iniciarSesion(credenciales)).rejects.toMatchObject({ status, mensaje, message: mensaje });
  });

  it("un error sin JSON rechaza con «HTTP <status>»", async () => {
    simular(500);
    await expect(servicio.cerrarSesion("tok-123")).rejects.toMatchObject({ status: 500, mensaje: "HTTP 500" });
  });

  it("si la red falla, rechaza con el TypeError de fetch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    await expect(servicio.cerrarSesion("tok-123")).rejects.toBeInstanceOf(TypeError);
    await expect(servicio.obtenerUsuarioActual("tok-123")).rejects.toThrow("Failed to fetch");
  });
});

describe("lib/acceso.ts valida con Zod (contratos Sesion y Usuario)", () => {
  it("rechaza una sesión sin token", async () => {
    simular(200, { expiraEn: sesion.expiraEn, usuario });
    await expect(acceso.iniciarSesion(credenciales)).rejects.toThrow(/sesión: el campo token/);
  });

  it("rechaza un rol que no es operador ni coordinador", async () => {
    simular(200, { ...usuario, rol: "admin" });
    await expect(acceso.obtenerUsuarioActual("tok-123")).rejects.toThrow(/usuario: el campo rol/);
  });
});
