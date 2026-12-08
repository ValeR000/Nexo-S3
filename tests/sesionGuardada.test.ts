import { describe, expect, it } from "vitest";
import { leerSesionGuardada } from "../apps/web/lib/acceso";

// Paso 29: lo que vuelve de sessionStorage es texto editable por cualquiera: se valida como un dato externo.
const AHORA = Date.parse("2026-12-08T12:00:00Z");
const valida = {
  token: "tok-1",
  expiraEn: "2026-12-08T20:00:00Z",
  usuario: { id: 3, usuario: "ana_1", rol: "operador" },
};

describe("leerSesionGuardada", () => {
  it("devuelve la sesión si el JSON cumple el esquema y no venció", async () => {
    await expect(leerSesionGuardada(JSON.stringify(valida), AHORA)).resolves.toEqual(valida);
  });

  it("sin nada guardado devuelve null", async () => {
    await expect(leerSesionGuardada(null, AHORA)).resolves.toBeNull();
    await expect(leerSesionGuardada("", AHORA)).resolves.toBeNull();
  });

  it("JSON roto → null (no lanza)", async () => {
    await expect(leerSesionGuardada("{token:", AHORA)).resolves.toBeNull();
  });

  it.each([
    ["token vacío", { ...valida, token: "" }],
    ["rol desconocido", { ...valida, usuario: { ...valida.usuario, rol: "admin" } }],
    ["sin usuario", { token: "tok-1", expiraEn: valida.expiraEn }],
    ["una lista", [valida]],
  ])("no cumple el esquema (%s) → null", async (_caso, dato) => {
    await expect(leerSesionGuardada(JSON.stringify(dato), AHORA)).resolves.toBeNull();
  });

  it("vencida o justo en el instante de vencer → null", async () => {
    await expect(
      leerSesionGuardada(JSON.stringify({ ...valida, expiraEn: "2026-12-08T11:59:59Z" }), AHORA),
    ).resolves.toBeNull();
    await expect(
      leerSesionGuardada(JSON.stringify({ ...valida, expiraEn: "2026-12-08T12:00:00Z" }), AHORA),
    ).resolves.toBeNull();
  });

  it("expiraEn que no es una fecha → null", async () => {
    await expect(leerSesionGuardada(JSON.stringify({ ...valida, expiraEn: "mañana" }), AHORA)).resolves.toBeNull();
  });
});
