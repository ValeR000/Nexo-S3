// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { SesionProveedor, useSesion } from "../apps/web/context/sesion";
import { Cabecera } from "../apps/web/components/Cabecera";
import { FormularioAcceso } from "../apps/web/components/FormularioAcceso";
import { MisEquipos } from "../apps/web/components/MisEquipos";
import { RequiereSesion } from "../apps/web/components/RequiereSesion";
import { listarEquipos } from "../apps/web/lib/equipos";

const empujar = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: empujar }), usePathname: () => "/" }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  empujar.mockClear();
});

const CLAVE = "clave-de-prueba-10";
const credenciales = { usuario: "operadora_demo", clave: CLAVE };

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

const error = (status: number, mensaje: string) => respuesta(status, { error: { codigo: `HTTP_${status}`, mensaje } });

// API docente simulada: emite tokens, los revoca con /auth/logout y responde 401 a un token que no está vivo.
// red.caida simula la red sin conexión; me.retener deja pendiente GET /auth/me para soltarla después.
function simularApi(rol: "operador" | "coordinador" = "operador") {
  // Token vivo → alias de su cuenta.
  const vivos = new Map<string, string>();
  const red = { caida: false };
  const llamadas: string[] = [];
  const retenidas: Array<() => void> = [];
  const me = { retener: false, rol };
  const equipos: unknown[] = [];
  // Rutas que la API trata como de otra cuenta: responde 404 aunque el token sea válido.
  const ajenos = new Set<string>();
  let emitidos = 0;

  const fetchFalso = vi.fn(async (url: string, opciones?: RequestInit) => {
    const metodo = opciones?.method ?? "GET";
    const ruta = url.replace(/^.*\/api\/nexo\/v2/, "");
    llamadas.push(`${metodo} ${ruta}`);
    if (red.caida) throw new TypeError("Failed to fetch");
    const autorizacion = new Headers(opciones?.headers).get("Authorization") ?? "";
    const token = autorizacion.replace(/^Bearer /, "");
    const cuerpo: unknown = opciones?.body ? JSON.parse(String(opciones.body)) : undefined;

    if (metodo === "POST" && (ruta === "/auth/login" || ruta === "/auth/registro")) {
      const datos = typeof cuerpo === "object" && cuerpo !== null ? cuerpo : {};
      const alias = "usuario" in datos ? String(datos.usuario) : "";
      if (ruta === "/auth/registro" && alias === "ocupado") return error(409, "El alias ya está registrado");
      if (ruta === "/auth/login" && !("clave" in datos && datos.clave === CLAVE)) {
        return error(401, "Credenciales inválidas");
      }
      emitidos += 1;
      const nuevo = `tok-${emitidos}`;
      vivos.set(nuevo, alias);
      const usuario = { id: 3, usuario: alias, rol };
      return respuesta(ruta === "/auth/login" ? 200 : 201, { token: nuevo, expiraEn: "2026-12-08T09:00:00Z", usuario });
    }
    if (!vivos.has(token)) return error(401, "Sesión ausente, expirada o revocada");
    if (metodo === "GET" && ruta === "/auth/me") {
      const cuerpoMe = { id: 3, usuario: vivos.get(token), rol: me.rol };
      if (me.retener) return new Promise((resolver) => retenidas.push(() => resolver(respuesta(200, cuerpoMe))));
      return respuesta(200, cuerpoMe);
    }
    if (metodo === "POST" && ruta === "/auth/logout") {
      vivos.delete(token);
      return respuesta(204);
    }
    if (metodo === "GET" && ruta === "/equipos") return respuesta(200, equipos);
    if (metodo === "GET" && ruta === "/asignaciones") return respuesta(200, []);
    if (ajenos.has(ruta)) return error(404, "Recurso inexistente o ajeno");
    return error(404, "Recurso inexistente o ajeno");
  });
  vi.stubGlobal("fetch", fetchFalso);
  return { vivos, red, llamadas, me, retenidas, equipos, ajenos, fetchFalso };
}

function montarHook(onSesionTerminada = vi.fn()) {
  const envoltorio = ({ children }: { children: ReactNode }) => (
    <SesionProveedor onSesionTerminada={onSesionTerminada}>{children}</SesionProveedor>
  );
  return { ...renderHook(() => useSesion(), { wrapper: envoltorio }), onSesionTerminada };
}

describe("Context de sesión (paso 19)", () => {
  it("iniciar guarda la sesión en memoria, expone usuario y token, y muestra la carga mientras espera", async () => {
    const api = simularApi();
    const { result } = montarHook();
    expect(result.current.sesion).toBeNull();
    let promesa: Promise<void> = Promise.resolve();
    act(() => {
      promesa = result.current.iniciar(credenciales);
    });
    expect(result.current.cargando).toBe(true);
    expect(result.current.operacion).toBe("ingresando");
    await act(() => promesa);
    expect(result.current.cargando).toBe(false);
    expect(result.current.token).toBe("tok-1");
    expect(result.current.usuario).toEqual({ id: 3, usuario: "operadora_demo", rol: "operador" });
    // Al tener token, el efecto consulta GET /auth/me con Bearer.
    await waitFor(() => expect(api.llamadas).toContain("GET /auth/me"));
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it("registrar guarda la sesión que devuelve POST /auth/registro (201)", async () => {
    simularApi();
    const { result } = montarHook();
    await act(() => result.current.registrar({ usuario: "nueva_cuenta", clave: CLAVE }));
    expect(result.current.usuario?.usuario).toBe("nueva_cuenta");
  });

  it("un 401 con sesión abierta la limpia, deja un aviso y pide mostrar el login", async () => {
    simularApi();
    const { result, onSesionTerminada } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    const rechazo = Object.assign(new Error("Sesión revocada"), { status: 401, mensaje: "Sesión revocada" });
    let limpio = false;
    act(() => {
      limpio = result.current.atenderRechazo(rechazo);
    });
    expect(limpio).toBe(true);
    expect(result.current.sesion).toBeNull();
    expect(result.current.aviso).toMatch(/venció o fue cerrada/);
    expect(onSesionTerminada).toHaveBeenCalledTimes(1);
  });

  it("otro estado (404) no toca la sesión", async () => {
    simularApi();
    const { result } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    const ajeno = Object.assign(new Error("Recurso inexistente o ajeno"), { status: 404, mensaje: "ajeno" });
    act(() => {
      expect(result.current.atenderRechazo(ajeno)).toBe(false);
    });
    expect(result.current.token).toBe("tok-1");
  });

  it("si GET /auth/me responde 401, limpia la sesión", async () => {
    const api = simularApi();
    const { result, onSesionTerminada } = montarHook();
    // El login entrega un token que la API revoca antes de que llegue /auth/me.
    api.fetchFalso.mockImplementationOnce(async () =>
      respuesta(200, { token: "tok-revocado", expiraEn: "x", usuario: { id: 3, usuario: "a", rol: "operador" } }),
    );
    await act(() => result.current.iniciar(credenciales));
    await waitFor(() => expect(result.current.sesion).toBeNull());
    expect(onSesionTerminada).toHaveBeenCalledTimes(1);
  });

  it("salir con 204 vacía la sesión y pide mostrar el login", async () => {
    const api = simularApi();
    const { result, onSesionTerminada } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    await act(() => result.current.salir());
    expect(api.llamadas).toContain("POST /auth/logout");
    expect(result.current.sesion).toBeNull();
    expect(result.current.token).toBe("");
    expect(result.current.aviso).toBeNull();
    expect(onSesionTerminada).toHaveBeenCalledTimes(1);
  });

  it("salir con la red caída NO vacía la sesión, propaga el error y permite reintentar", async () => {
    const api = simularApi();
    const { result, onSesionTerminada } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    api.red.caida = true;
    await act(async () => {
      await expect(result.current.salir()).rejects.toBeInstanceOf(TypeError);
    });
    expect(result.current.token).toBe("tok-1");
    expect(result.current.cargando).toBe(false);
    expect(onSesionTerminada).not.toHaveBeenCalled();
    // Vuelve la red: el reintento revoca el token y ahora sí vacía la sesión.
    api.red.caida = false;
    await act(() => result.current.salir());
    expect(result.current.sesion).toBeNull();
    expect(api.vivos.has("tok-1")).toBe(false);
  });

  it("la respuesta de /auth/me que llega después de salir se descarta (limpieza del useEffect)", async () => {
    const api = simularApi("coordinador");
    api.me.retener = true;
    const { result } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    await waitFor(() => expect(api.retenidas).toHaveLength(1));
    await act(() => result.current.salir());
    expect(result.current.sesion).toBeNull();
    // Otra persona ingresa en la misma pestaña antes de que llegue la respuesta vieja.
    await act(() => result.current.iniciar({ usuario: "otra_cuenta", clave: CLAVE }));
    // Llega tarde /auth/me del token revocado (operadora_demo, coordinador): no debe pisar la sesión nueva.
    await act(async () => {
      api.retenidas[0]();
      await new Promise((resolver) => setTimeout(resolver, 0));
    });
    expect(result.current.token).toBe("tok-2");
    expect(result.current.usuario?.usuario).toBe("otra_cuenta");
  });

  it("/auth/me actualiza el rol de la sesión (cuenta habilitada como coordinadora)", async () => {
    const api = simularApi();
    api.me.rol = "coordinador";
    const { result } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    // El login dijo «operador»; GET /auth/me trae el rol vigente y el Context lo actualiza.
    expect(api.llamadas).toEqual(["POST /auth/login", "GET /auth/me"]);
    await waitFor(() => expect(result.current.usuario?.rol).toBe("coordinador"));
  });

  it("después de cerrarSesion, el token revocado recibe 401 en listarEquipos", async () => {
    const api = simularApi();
    const { result } = montarHook();
    await act(() => result.current.iniciar(credenciales));
    const token = result.current.token;
    await expect(listarEquipos(token)).resolves.toEqual([]);
    await act(() => result.current.salir());
    await expect(listarEquipos(token)).rejects.toMatchObject({ status: 401 });
    expect(api.llamadas.slice(-2)).toEqual(["POST /auth/logout", "GET /equipos"]);
  });
});

function montarApp(hijos: ReactNode) {
  const onSesionTerminada = vi.fn();
  render(
    <SesionProveedor onSesionTerminada={onSesionTerminada}>
      <Cabecera />
      <FormularioAcceso />
      {hijos}
    </SesionProveedor>,
  );
  return onSesionTerminada;
}

async function ingresarConFormulario(clave = CLAVE) {
  fireEvent.change(screen.getByLabelText("Alias"), { target: { value: "operadora_demo" } });
  fireEvent.change(screen.getByLabelText("Clave"), { target: { value: clave } });
  fireEvent.click(screen.getByRole("button", { name: /^ingresar$/i }));
}

describe("Integración: /ingresar, cabecera, roles y 401", () => {
  it("login correcto: «Ingresando…», cabecera con alias y rol, botón «Salir» y vuelta a la campaña", async () => {
    const api = simularApi();
    // El login queda retenido hasta soltarlo, para ver «Ingresando…» (la validación de RHF es asíncrona).
    let soltar = () => {};
    const responder = api.fetchFalso.getMockImplementation();
    api.fetchFalso.mockImplementationOnce(
      (url: string, opciones?: RequestInit) =>
        new Promise((resolver) => {
          soltar = () => resolver(responder ? responder(url, opciones) : Promise.reject(new Error("sin API")));
        }),
    );
    montarApp(null);
    expect(screen.getByRole("link", { name: "Ingresar" })).toHaveAttribute("href", "/ingresar");
    await ingresarConFormulario();
    expect(await screen.findByRole("status")).toHaveTextContent("Ingresando…");
    soltar();
    expect(await screen.findByRole("button", { name: /^salir$/i })).toBeInTheDocument();
    expect(screen.getByText("operadora_demo · operador")).toBeInTheDocument();
    expect(empujar).toHaveBeenCalledWith("/");
  });

  it("401 en el login: «Alias o clave incorrectos» sin borrar el alias", async () => {
    simularApi();
    montarApp(null);
    await ingresarConFormulario("clave-equivocada");
    expect(await screen.findByRole("alert")).toHaveTextContent("Alias o clave incorrectos");
    expect(screen.getByLabelText("Alias")).toHaveValue("operadora_demo");
  });

  it("409 en el registro: el alias ya está registrado", async () => {
    simularApi();
    montarApp(null);
    fireEvent.click(screen.getByRole("button", { name: /registrarme/i }));
    fireEvent.change(screen.getByLabelText("Alias"), { target: { value: "ocupado" } });
    fireEvent.change(screen.getByLabelText("Clave"), { target: { value: CLAVE } });
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Ese alias ya está registrado");
  });

  it("red caída en el login: muestra el fallo y «Reintentar» vuelve a enviar", async () => {
    const api = simularApi();
    montarApp(null);
    api.red.caida = true;
    await ingresarConFormulario();
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo conectar con la API");
    api.red.caida = false;
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: /^salir$/i })).toBeInTheDocument();
  });

  it("«Salir» con la red caída muestra el fallo y mantiene la sesión; «Reintentar» la cierra", async () => {
    const api = simularApi();
    const onSesionTerminada = montarApp(null);
    await ingresarConFormulario();
    const salir = await screen.findByRole("button", { name: /^salir$/i });
    api.red.caida = true;
    fireEvent.click(salir);
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo cerrar la sesión; sigue abierta");
    expect(screen.getByText("operadora_demo · operador")).toBeInTheDocument();
    api.red.caida = false;
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("link", { name: "Ingresar" })).toBeInTheDocument();
    expect(onSesionTerminada).toHaveBeenCalledTimes(1);
  });

  it("un operador ve «Acceso solo para coordinación»; un coordinador ve la vista", async () => {
    simularApi("operador");
    montarApp(
      <RequiereSesion rol="coordinador" sinPermiso="Acceso solo para coordinación">
        <p>Vista de coordinación</p>
      </RequiereSesion>,
    );
    expect(screen.getByRole("link", { name: "Ir a ingresar" })).toBeInTheDocument();
    await ingresarConFormulario();
    expect(await screen.findByText("Acceso solo para coordinación")).toBeInTheDocument();
    expect(screen.queryByText("Vista de coordinación")).not.toBeInTheDocument();
    cleanup();

    simularApi("coordinador");
    montarApp(
      <RequiereSesion rol="coordinador" sinPermiso="Acceso solo para coordinación">
        <p>Vista de coordinación</p>
      </RequiereSesion>,
    );
    await ingresarConFormulario();
    expect(await screen.findByText("Vista de coordinación")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Coordinación" })).toHaveAttribute("href", "/coordinacion");
  });

  it("un 401 en /equipos (token revocado) limpia la sesión, desmonta los datos privados y muestra el login", async () => {
    const api = simularApi();
    api.equipos.push({ id: 7, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] });
    const onSesionTerminada = montarApp(
      <RequiereSesion>
        <MisEquipos misiones={[]} />
      </RequiereSesion>,
    );
    await ingresarConFormulario();
    expect(await screen.findByRole("heading", { name: "Alfa" })).toBeInTheDocument();
    // La API revoca el token (por ejemplo, se cerró la sesión en otra pestaña) y la siguiente petición da 401.
    api.vivos.clear();
    fireEvent.click(screen.getByRole("button", { name: "Ver detalle" }));
    expect(await screen.findByRole("link", { name: "Ir a ingresar" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Alfa" })).not.toBeInTheDocument();
    expect(screen.getByText(/Tu sesión venció o fue cerrada/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ingresar" })).toBeInTheDocument();
    expect(onSesionTerminada).toHaveBeenCalledTimes(1);
  });

  it("un ID ajeno responde 404 y se muestra como «no disponible» sin cerrar la sesión", async () => {
    const api = simularApi();
    api.equipos.push({ id: 7, usuarioId: 3, nombre: "Alfa", integrantes: [1, 2], coste: 43, potencia: 106, roles: [] });
    api.ajenos.add("/equipos/7");
    montarApp(
      <RequiereSesion>
        <MisEquipos misiones={[]} />
      </RequiereSesion>,
    );
    await ingresarConFormulario();
    fireEvent.click(await screen.findByRole("button", { name: "Ver detalle" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("pertenece a otra cuenta");
    expect(screen.getByRole("button", { name: /^salir$/i })).toBeInTheDocument();
  });
});
