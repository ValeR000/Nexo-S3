// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Heroe, Mision } from "@dominio/tipos";
import { GuardarEquipo } from "../apps/web/components/GuardarEquipo";
import { EquipoProveedor, useEquipo } from "../apps/web/context/equipo";
import { SesionProveedor } from "../apps/web/context/sesion";

// next/link simulado como un <a> simple: la prueba solo necesita el destino.
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

const heroe = (id: number, nombre: string, rol: string, coste: number): Heroe => ({
  id,
  nombre,
  rol,
  coste,
  fuerza: 60,
  inteligencia: 60,
  velocidad: 60,
});

// Mismos datos que el catálogo de la API v2 para estos héroes y la misión 1.
const heroes = [
  heroe(1, "Voltaria", "Vanguardia", 18),
  heroe(2, "Órbita", "Control", 25),
  heroe(3, "Cobalto", "Soporte", 32),
  heroe(4, "Bruma", "Vanguardia", 39),
  heroe(6, "Raíz", "Soporte", 30),
  heroe(14, "Nébula", "Control", 40),
  heroe(17, "Eco", "Control", 38),
];
const mision: Mision = {
  id: 1,
  nombre: "Apagón en el puerto",
  presupuesto: 100,
  objetivo: 180,
  rolesRequeridos: ["Vanguardia", "Control"],
};

function respuesta(status: number, cuerpo: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
}

// Hace de planificador: «Reclutar» y la lista de IDs del EquipoContext.
function PlanificadorFalso() {
  const { ids, despachar } = useEquipo();
  return (
    <div>
      <p data-testid="ids">{ids.join(",")}</p>
      {heroes.map((h) => (
        <button key={h.id} type="button" onClick={() => despachar({ tipo: "añadir", id: h.id })}>
          Reclutar {h.nombre}
        </button>
      ))}
    </div>
  );
}

function montar() {
  render(
    <SesionProveedor>
      <EquipoProveedor>
        <PlanificadorFalso />
        <GuardarEquipo heroes={heroes} mision={mision} />
      </EquipoProveedor>
    </SesionProveedor>,
  );
}

const nombre = () => screen.getByLabelText("Nombre del equipo");
const integrante = (n: number) => screen.getByLabelText(`Integrante ${n}`);
const guardar = () => fireEvent.click(screen.getByRole("button", { name: "Guardar equipo" }));

function elegir(n: number, id: number) {
  fireEvent.change(integrante(n), { target: { value: String(id) } });
}

// El error está junto al campo: aria-invalid y aria-describedby apuntan al texto.
function expectErrorEn(campo: HTMLElement, texto: string | RegExp) {
  expect(campo).toHaveAttribute("aria-invalid", "true");
  const ids = (campo.getAttribute("aria-describedby") ?? "").split(" ");
  const textos = ids.map((id) => document.getElementById(id)?.textContent ?? "").join(" ");
  expect(textos).toMatch(texto);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("GuardarEquipo (React Hook Form + Zod, paso 20; cliente tipado, paso 21)", () => {
  it("vacío: errores junto a cada campo y no envía", async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    expect(nombre()).not.toHaveAttribute("aria-invalid");
    guardar();
    await waitFor(() => expectErrorEn(nombre(), "El nombre debe tener al menos 3 caracteres"));
    expectErrorEn(integrante(1), "Elige un héroe");
    expectErrorEn(integrante(2), "Elige un héroe");
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("recorta el nombre: «  ab  » no llega a 3 caracteres", async () => {
    vi.stubGlobal("fetch", vi.fn());
    montar();
    fireEvent.change(nombre(), { target: { value: "  ab  " } });
    guardar();
    await waitFor(() => expectErrorEn(nombre(), "al menos 3 caracteres"));
  });

  it("«Reclutar» en el planificador llena los campos y cambiar un campo actualiza el planificador", async () => {
    montar();
    fireEvent.click(screen.getByRole("button", { name: "Reclutar Voltaria" }));
    fireEvent.click(screen.getByRole("button", { name: "Reclutar Órbita" }));
    await waitFor(() => expect(integrante(1)).toHaveValue("1"));
    expect(integrante(2)).toHaveValue("2");
    fireEvent.click(screen.getByRole("button", { name: "Reclutar Cobalto" }));
    await waitFor(() => expect(integrante(3)).toHaveValue("3"));
    elegir(3, 4);
    expect(screen.getByTestId("ids")).toHaveTextContent("1,2,4");
  });

  it("agrega y quita integrantes entre 2 y 4", async () => {
    montar();
    const agregar = screen.getByRole("button", { name: "Agregar integrante" });
    expect(screen.getByRole("button", { name: "Quitar integrante 1" })).toBeDisabled();
    fireEvent.click(agregar);
    fireEvent.click(agregar);
    expect(screen.getAllByRole("combobox")).toHaveLength(4);
    expect(agregar).toBeDisabled();
    elegir(3, 3);
    expect(screen.getByTestId("ids")).toHaveTextContent("3");
    fireEvent.click(screen.getByRole("button", { name: "Quitar integrante 3" }));
    expect(screen.getAllByRole("combobox")).toHaveLength(3);
    expect(screen.getByTestId("ids")).toHaveTextContent(/^$/);
  });

  it("rechaza integrantes repetidos sin enviar", async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 1);
    guardar();
    await waitFor(() => expectErrorEn(integrante(1), "Los integrantes deben ser distintos"));
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("validación cruzada: el coste supera el presupuesto de la misión", async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    fireEvent.change(nombre(), { target: { value: "Caro" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar integrante" }));
    elegir(1, 4);
    elegir(2, 14);
    elegir(3, 17);
    guardar();
    await waitFor(() =>
      expectErrorEn(integrante(1), "El coste del equipo (117 créditos) supera el presupuesto de la misión (100)."),
    );
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("el error del nombre y el de presupuesto se ven a la vez", async () => {
    vi.stubGlobal("fetch", vi.fn());
    montar();
    fireEvent.change(nombre(), { target: { value: "ab" } });
    fireEvent.click(screen.getByRole("button", { name: "Agregar integrante" }));
    elegir(1, 4);
    elegir(2, 14);
    elegir(3, 17);
    guardar();
    await waitFor(() => expectErrorEn(nombre(), "al menos 3 caracteres"));
    expectErrorEn(integrante(2), /supera el presupuesto/);
  });

  it("validación cruzada: faltan roles requeridos", async () => {
    vi.stubGlobal("fetch", vi.fn());
    montar();
    fireEvent.change(nombre(), { target: { value: "Soportes" } });
    elegir(1, 3);
    elegir(2, 6);
    guardar();
    await waitFor(() => expectErrorEn(integrante(2), "Faltan roles requeridos por la misión: Vanguardia, Control."));
  });

  it("válido: envía POST /equipos con el nombre recortado y los IDs, y muestra «Equipo guardado»", async () => {
    const equipo = { id: 9, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 60, roles: [] };
    const fetchFalso = vi.fn(async () => respuesta(201, equipo));
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    fireEvent.change(nombre(), { target: { value: "  Alfa  " } });
    elegir(1, 1);
    elegir(2, 2);
    expect(screen.getByText(/Coste: 43 de 100 créditos/)).toBeInTheDocument();
    guardar();
    expect(await screen.findByText(/Equipo guardado: «Alfa» \(n\.º 9\)/)).toHaveAttribute("role", "status");
    expect(fetchFalso).toHaveBeenCalledWith(expect.stringMatching(/\/equipos$/), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " },
      body: JSON.stringify({ nombre: "Alfa", integrantes: [1, 2] }),
    });
  });

  it("un 400 de la API se muestra en el formulario y conserva los datos", async () => {
    const error = { error: { codigo: "HTTP_400", mensaje: "El héroe 2 no existe" } };
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(400, error)),
    );
    montar();
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 2);
    guardar();
    expect(await screen.findByRole("alert")).toHaveTextContent("La API rechazó el equipo: El héroe 2 no existe");
    expect(nombre()).toHaveValue("Alfa");
    expect(integrante(1)).toHaveValue("1");
    expect(integrante(2)).toHaveValue("2");
  });

  it("sin sesión muestra el 401 con un enlace a /ingresar, sin «Reintentar»", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(401, { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } })),
    );
    montar();
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 2);
    guardar();
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("La API respondió 401: Inicia sesión");
    expect(within(alerta).getByRole("link", { name: "Ingresa para guardar tu equipo" })).toHaveAttribute(
      "href",
      "/ingresar",
    );
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it('formato inválido (id "83" en texto): muestra el error, no el equipo, y no ofrece «Reintentar»', async () => {
    const equipo = { id: "83", usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] };
    const onGuardado = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(201, equipo)),
    );
    render(
      <SesionProveedor>
        <EquipoProveedor>
          <GuardarEquipo heroes={heroes} mision={mision} onGuardado={onGuardado} />
        </EquipoProveedor>
      </SesionProveedor>,
    );
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 2);
    guardar();
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent(
      "No se puede mostrar el equipo guardado. La API respondió, pero con un formato inválido (Respuesta inválida).",
    );
    expect(within(alerta).getByRole("link", { name: /Revisa Mis equipos/ })).toHaveAttribute("href", "/equipos");
    expect(screen.queryByText(/Equipo guardado/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    expect(onGuardado).not.toHaveBeenCalled();
    // La interfaz sigue funcionando: el formulario conserva los datos.
    expect(nombre()).toHaveValue("Alfa");
  });

  it("un 500 de la API ofrece «Reintentar»", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => respuesta(500, { error: { codigo: "HTTP_500", mensaje: "Error interno" } })),
    );
    montar();
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 2);
    guardar();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo guardar. La API respondió 500: Error interno",
    );
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
  });

  it("el selector de simulación solo existe en desarrollo y simula el formato inválido", async () => {
    montar();
    expect(screen.queryByLabelText(/Simular respuesta/)).not.toBeInTheDocument();
    cleanup();
    vi.stubEnv("NODE_ENV", "development");
    vi.resetModules();
    // Módulos recién cargados (NODE_ENV se lee al importar): el componente y sus proveedores, del mismo Context.
    const { GuardarEquipo: GuardarDesarrollo } = await import("../apps/web/components/GuardarEquipo");
    const { EquipoProveedor: Equipo } = await import("../apps/web/context/equipo");
    const { SesionProveedor: Sesion } = await import("../apps/web/context/sesion");
    const fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);
    render(
      <Sesion>
        <Equipo>
          <GuardarDesarrollo heroes={heroes} mision={mision} />
        </Equipo>
      </Sesion>,
    );
    fireEvent.change(screen.getByLabelText("Simular respuesta de la API (solo desarrollo)"), {
      target: { value: "formato" },
    });
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 2);
    guardar();
    expect(await screen.findByRole("alert")).toHaveTextContent("formato inválido (Respuesta inválida)");
    expect(fetchFalso).not.toHaveBeenCalled();
    vi.unstubAllEnvs();
  });

  it("con la red caída ofrece «Reintentar» y al reintentar muestra «Equipo guardado»", async () => {
    const equipo = { id: 9, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] };
    const fetchFalso = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(respuesta(201, equipo));
    vi.stubGlobal("fetch", fetchFalso);
    montar();
    fireEvent.change(nombre(), { target: { value: "Alfa" } });
    elegir(1, 1);
    elegir(2, 2);
    guardar();
    expect(await screen.findByRole("alert")).toHaveTextContent("Error de red");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText(/Equipo guardado: «Alfa» \(n\.º 9\)/)).toHaveAttribute("role", "status");
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });
});
