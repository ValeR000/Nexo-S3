import { lazy, Suspense, useEffect, useState } from "react";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo, validarMisiones } from "../../../packages/dominio/esquemas";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { cubreRoles, resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { TarjetaHeroe } from "./TarjetaHeroe";

// Import dinámico: el briefing va en un chunk aparte y solo se descarga al pulsar "Ver briefing".
const BriefingMision = lazy(() => import("./BriefingMision"));

const MAX_EQUIPO = 4;
const API_URL =import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

// Solo en desarrollo: ?fixture=invalido carga un catálogo con un coste como texto para ver el error de validación.
async function pedirCatalogo(signal: AbortSignal): Promise<unknown> {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get("fixture") === "invalido") {
    const modulo = await import("./fixtures/catalogo-invalido.json?raw");
    const datos: unknown = JSON.parse(modulo.default);
    return datos;
  }
  const respuesta = await fetch(API_URL + "/catalogo", { signal });
  if (!respuesta.ok) throw new Error("No pudimos cargar los héroes");
  const datos: unknown = await respuesta.json();
  return datos;
}

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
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
    setCatalogo({ estado: "cargando" });
    pedirCatalogo(controller.signal)
      .then(datos => { if (!controller.signal.aborted) { setCatalogo(validarCatalogo(datos)); setMisiones(validarMisiones(datos)); } })
      .catch(e => { if (!controller.signal.aborted) setCatalogo({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) }); });
    return () => controller.abort();
  }, [intento]);
  const visibles = catalogo.estado === "listo" ? filtrarHeroes(catalogo.datos, texto) : [];
  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" && <p role="status">Buscando héroes…</p>}
    {catalogo.estado === "error" && <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "listo" && <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <section aria-labelledby="titulo-equipo">
        <h2 id="titulo-equipo">Mi equipo ({equipo.length}/{MAX_EQUIPO})</h2>
        {equipo.length === 0 ? <p>Aún no has reclutado ningún héroe</p> : <ul>{equipo.map((miembro) => <li key={miembro.id}>
          {miembro.nombre} <button onClick={() => quitar(miembro.id)}>Quitar</button>
        </li>)}</ul>}
        <p>Créditos del equipo: {creditos} ·Potencia: {resumen.potencia} · Roles: {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}</p>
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
