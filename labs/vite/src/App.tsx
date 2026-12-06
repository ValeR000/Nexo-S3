import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { TarjetaHeroe } from "./TarjetaHeroe";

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
  const resumen = resumirEquipo(equipo);
  const reclutar = (heroe: Heroe) => {
    if (equipo.some((miembro) => miembro.id === heroe.id)) {
      setAviso(heroe.nombre + " ya está en tu equipo");
    } else if (equipo.length >= MAX_EQUIPO) {
      setAviso("Tu equipo ya tiene " + MAX_EQUIPO + " héroes");
    } else {
      setEquipo([...equipo, heroe]);
      setAviso("Reclutaste a " + heroe.nombre);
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
      .then(datos => { if (!controller.signal.aborted) setCatalogo(validarCatalogo(datos)); })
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
        <p>Coste: {resumen.coste} créditos · Potencia: {resumen.potencia} · Roles: {resumen.roles.length ? resumen.roles.join(", ") : "ninguno"}</p>
        <p role="status">{aviso}</p>
      </section>
      <label htmlFor="buscar-heroe">Buscar héroe</label>
      <input id="buscar-heroe" type="search" value={texto} onChange={(evento) => setTexto(evento.target.value)} />
      {visibles.length === 0
        ? <p role="status">Ningún héroe coincide con «{texto}»</p>
        : <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={reclutar} />)}</div>}
    </>}
  </main>;
}
