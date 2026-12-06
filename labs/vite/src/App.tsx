import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import { cargarHeroes, cargarMisiones, clasificarFallo } from "../../../packages/dominio/catalogo";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { cubreRoles, resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { TarjetaHeroe } from "./TarjetaHeroe";

// Import dinámico: el briefing va en un chunk aparte y solo se descarga al pulsar "Ver briefing".
const BriefingMision = lazy(() => import("./BriefingMision"));

const MAX_EQUIPO = 4;
const API_URL =import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// El catálogo admite un estado más que EstadoCarga: la cancelación hecha por el usuario no es un error.
type EstadoCatalogo = EstadoCarga<Heroe[]> | { estado: "cancelado" };

// Espera ms milisegundos; si se aborta la señal, rechaza con su AbortError.
function esperar(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const id = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(id); reject(signal.reason); }, { once: true });
  });
}

async function cargarDatos(signal: AbortSignal): Promise<{ heroes: EstadoCarga<Heroe[]>; misiones: Mision[] }> {
  const parametros = new URLSearchParams(window.location.search);
  // Solo en desarrollo: ?fixture=invalido carga un catálogo con un coste como texto para ver el error de validación.
  if (import.meta.env.DEV && parametros.get("fixture") === "invalido") {
    const modulo = await import("./fixtures/catalogo-invalido.json?raw");
    const datos: unknown = JSON.parse(modulo.default);
    return { heroes: validarCatalogo(datos), misiones: [] };
  }
  // Solo en desarrollo: ?lento=1 espera 2 s antes de pedir, para poder pulsar "Cancelar carga".
  if (import.meta.env.DEV && parametros.get("lento") === "1") await esperar(2000, signal);
  const [heroes, misiones] = await Promise.all([
    cargarHeroes(API_URL, signal),
    cargarMisiones(API_URL, signal).catch((): Mision[] => []),
  ]);
  return { heroes: { estado: "listo", datos: heroes }, misiones };
}

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCatalogo>({ estado: "cargando" });
  const controlador = useRef<AbortController | null>(null);
  const [intento, setIntento] = useState(0);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [aviso, setAviso] = useState("");
  const [texto, setTexto] = useState("");
  const [misiones, setMisiones] = useState<Mision[]>([]);
  const [misionId, setMisionId] = useState("");
  const [verBriefing, setVerBriefing] = useState(false);
  const mision = misiones.find((m) => String(m.id) === misionId);
  const { nombre: nombreMision, presupuesto } = etiquetaMision(mision);
  const resumen = resumirEquipo(equipo);
  const creditos = sumarCreditos(...equipo.map((h) => h.coste));
  const manejarReclutar = (heroe: Heroe) => {
    const nuevoEquipo = reclutar(equipo, heroe);
    if (nuevoEquipo !== equipo) {
      setEquipo(nuevoEquipo);
      setAviso("Reclutaste a " + heroe.nombre);
    } else if (equipo.some((miembro) => miembro.id === heroe.id)) {
      setAviso(heroe.nombre + " ya está en tu equipo");
    } else {
      setAviso("Tu equipo ya tiene " + MAX_EQUIPO + " héroes");
    }
  };
  const quitar = (id: number) => {
    const heroe = equipo.find((miembro) => miembro.id === id);
    setEquipo(equipo.filter((miembro) => miembro.id !== id));
    setAviso(heroe ? "Quitaste a " + heroe.nombre : "");
  };
  useEffect(() => {
    const controller = new AbortController();
    controlador.current = controller;
    setCatalogo({ estado: "cargando" });
    cargarDatos(controller.signal)
      .then(({ heroes, misiones }) => { if (!controller.signal.aborted) { setCatalogo(heroes); setMisiones(misiones); } })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const fallo = clasificarFallo(error);
        setCatalogo(fallo.tipo === "cancelado" ? { estado: "cancelado" } : { estado: "error", mensaje: fallo.mensaje });
      });
    return () => controller.abort();
  }, [intento]);
  const cancelarCarga = () => {
    controlador.current?.abort();
    setCatalogo({ estado: "cancelado" });
  };
  const visibles = catalogo.estado === "listo" ? filtrarHeroes(catalogo.datos, texto) : [];
  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" && <div><p role="status">Buscando héroes…</p><button onClick={cancelarCarga}>Cancelar carga</button></div>}
    {catalogo.estado === "cancelado" && <div><p role="status">Carga cancelada</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "error" && <div role="alert" className="error"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "listo" && <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <section aria-labelledby="titulo-equipo">
        <h2 id="titulo-equipo">Mi equipo ({equipo.length}/{MAX_EQUIPO})</h2>
        {equipo.length === 0 ? <p>Aún no has reclutado ningún héroe</p> : <ul>{equipo.map((miembro) => <li key={miembro.id}>
          {miembro.nombre} <button onClick={() => quitar(miembro.id)}>Quitar</button>
        </li>)}</ul>}
        <p>Créditos del equipo: {creditos} ·Potencia: {resumen.potencia} · Roles: {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}</p>
        <p><small>La potencia se calcula al instante con resumirEquipo (síncrono): no espera a la red.</small></p>
        <label htmlFor="elegir-mision">Misión</label>
        <select id="elegir-mision" value={misionId} onChange={(evento) => setMisionId(evento.target.value)}>
          <option value="">Elige una misión</option>
          {misiones.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
        </select>
        {mision && <p>Roles requeridos: {cubreRoles(equipo, mision.rolesRequeridos)
          ? "✔ cubiertos"
          : "✘ faltan: " + mision.rolesRequeridos.filter((rol) => !equipo.some((heroe) => heroe.rol === rol)).join(", ")}</p>}
        <p>Misión: {nombreMision} · Presupuesto: {presupuesto} créditos</p>
        {mision && !verBriefing && <button onClick={() => setVerBriefing(true)}>Ver briefing</button>}
        {mision && verBriefing && <Suspense fallback={<p role="status">Cargando briefing…</p>}>
          <BriefingMision mision={mision} equipo={equipo} />
        </Suspense>}
        <p role="status">{aviso}</p>
      </section>
      <label htmlFor="buscar-heroe">Buscar héroe</label>
      <input id="buscar-heroe" type="search" value={texto} onChange={(evento) => setTexto(evento.target.value)} />
      {visibles.length === 0
        ? <p role="status">Ningún héroe coincide con «{texto}»</p>
        : <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={manejarReclutar} />)}</div>}
    </>}
  </main>;
}
