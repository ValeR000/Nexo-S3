// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormularioMision } from "../apps/web/components/FormularioMision";
import { RequiereSesion } from "../apps/web/components/RequiereSesion";
import { SesionProveedor, useSesion } from "../apps/web/context/sesion";

// next/navigation simulado: registra router.refresh para comprobar que la Campaña se vuelve a pedir.
const refrescar = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: refrescar, push: vi.fn() }) }));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  refrescar.mockClear();
});

const lugares = [
  { id: 1, nombre: "Puerto Cristal" },
  { id: 2, nombre: "Bosque Vertical" },
];

function respuesta(status: number, cuerpo?: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

// API simulada: login con el rol indicado y POST /misiones con la respuesta indicada.
function simularApi(rol: "operador" | "coordinador", misiones: { status: number; cuerpo: unknown }) {
  const llamadas: { ruta: string; cuerpo: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, opciones?: RequestInit) => {
      const ruta = url.replace(/^.*\/api\/nexo\/v2/, "");
      llamadas.push({ ruta, cuerpo: opciones?.body ? JSON.parse(String(opciones.body)) : undefined });
      const usuario = { id: 5, usuario: "cuenta_demo", rol };
      if (ruta === "/auth/login") return respuesta(200, { token: "tok-1", expiraEn: "2026-12-09T00:00:00Z", usuario });
      if (ruta === "/auth/me") return respuesta(200, usuario);
      if (ruta === "/misiones") return respuesta(misiones.status, misiones.cuerpo);
      return respuesta(404, { error: { codigo: "HTTP_404", mensaje: "Ruta inexistente" } });
    }),
  );
  return llamadas;
}

function Entrar() {
  const { iniciar } = useSesion();
  return (
    <button type="button" onClick={() => void iniciar({ usuario: "cuenta_demo", clave: "clave-de-prueba" })}>
      Entrar
    </button>
  );
}

async function montarConSesion() {
  render(
    <SesionProveedor>
      <Entrar />
      <RequiereSesion
        rol="coordinador"
        sinPermiso="Acceso solo para coordinación"
        intento="Intentar publicar igualmente"
      >
        <FormularioMision lugares={lugares} />
      </RequiereSesion>
    </SesionProveedor>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

function llenarValida() {
  fireEvent.change(screen.getByLabelText("Nombre de la misión"), { target: { value: "  Rescate del puerto " } });
  fireEvent.change(screen.getByLabelText("Lugar"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Presupuesto (1 a 1000)"), { target: { value: "100" } });
  fireEvent.change(screen.getByLabelText("Objetivo de potencia (1 a 400)"), { target: { value: "180" } });
  fireEvent.click(screen.getByLabelText("Vanguardia"));
  fireEvent.click(screen.getByLabelText("Control"));
  fireEvent.click(screen.getByRole("button", { name: "Publicar misión" }));
}

describe("Formulario «Publicar misión» (coordinación, paso 20)", () => {
  it("vacío o fuera de límites: errores junto a cada campo y no envía", async () => {
    const llamadas = simularApi("coordinador", { status: 201, cuerpo: {} });
    await montarConSesion();
    const nombre = await screen.findByLabelText("Nombre de la misión");
    fireEvent.change(screen.getByLabelText("Presupuesto (1 a 1000)"), { target: { value: "1500" } });
    fireEvent.click(screen.getByRole("button", { name: "Publicar misión" }));
    await waitFor(() => expect(nombre).toHaveAttribute("aria-invalid", "true"));
    expect(nombre).toHaveAccessibleDescription("El nombre debe tener al menos 3 caracteres");
    expect(screen.getByLabelText("Lugar")).toHaveAccessibleDescription("Elige un lugar");
    expect(screen.getByLabelText("Presupuesto (1 a 1000)")).toHaveAccessibleDescription("Máximo 1000");
    expect(screen.getByLabelText("Objetivo de potencia (1 a 400)")).toHaveAccessibleDescription(
      "Escribe el objetivo (un número)",
    );
    expect(screen.getByRole("group", { name: "Roles requeridos" })).toHaveAccessibleDescription(
      "Elige al menos un rol",
    );
    expect(llamadas.map((llamada) => llamada.ruta)).not.toContain("/misiones");
  });

  it("coordinador: 201 envía el cuerpo del contrato y muestra la misión publicada", async () => {
    const creada = { id: 7, nombre: "Rescate del puerto", presupuesto: 100, objetivo: 180, rolesRequeridos: [] };
    const llamadas = simularApi("coordinador", { status: 201, cuerpo: creada });
    await montarConSesion();
    await screen.findByLabelText("Nombre de la misión");
    llenarValida();
    expect(await screen.findByText(/Misión publicada: «Rescate del puerto» \(n\.º 7\)/)).toHaveAttribute(
      "role",
      "status",
    );
    expect(llamadas.find((llamada) => llamada.ruta === "/misiones")?.cuerpo).toEqual({
      nombre: "Rescate del puerto",
      lugarId: 1,
      presupuesto: 100,
      objetivo: 180,
      rolesRequeridos: ["Vanguardia", "Control"],
    });
    // Sin refresh, la Campaña seguía mostrando la lista que el router del cliente ya tenía en caché.
    expect(refrescar).toHaveBeenCalledTimes(1);
  });

  it("operador: ve «Acceso solo para coordinación»; si intenta publicar, la API responde 403 y se muestra «Acceso denegado»", async () => {
    simularApi("operador", { status: 403, cuerpo: { error: { codigo: "HTTP_403", mensaje: "Rol insuficiente" } } });
    await montarConSesion();
    expect(await screen.findByText("Acceso solo para coordinación")).toBeInTheDocument();
    expect(screen.queryByLabelText("Nombre de la misión")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Intentar publicar igualmente" }));
    llenarValida();
    // La alerta del 403 es otra, aparte del aviso de rol que ya estaba en pantalla.
    const denegado = await screen.findByText(/Acceso denegado:/);
    const alerta = denegado.closest("[role=alert]");
    expect(alerta).toHaveTextContent("solo una cuenta coordinadora puede publicar misiones");
    expect(alerta).toHaveTextContent("403 («Rol insuficiente»)");
  });

  it("un 400 de la API se muestra en el formulario y conserva los datos", async () => {
    simularApi("coordinador", { status: 400, cuerpo: { error: { codigo: "HTTP_400", mensaje: "Lugar inexistente" } } });
    await montarConSesion();
    await screen.findByLabelText("Nombre de la misión");
    llenarValida();
    expect(await screen.findByRole("alert")).toHaveTextContent("La API rechazó la misión: Lugar inexistente");
    expect(screen.getByLabelText("Nombre de la misión")).toHaveValue("  Rescate del puerto ");
    expect(screen.getByLabelText("Presupuesto (1 a 1000)")).toHaveValue(100);
    expect(refrescar).not.toHaveBeenCalled();
  });
});
