import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";

const API_URL = import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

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
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [texto, setTexto] = useState("");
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
      <p>{seleccionado ? "Héroe seleccionado: " + seleccionado.nombre : "Aún no has seleccionado ningún héroe"}</p>
      <label htmlFor="buscar-heroe">Buscar héroe</label>
      <input id="buscar-heroe" type="search" value={texto} onChange={(evento) => setTexto(evento.target.value)} />
      {visibles.length === 0
        ? <p role="status">Ningún héroe coincide con «{texto}»</p>
        : <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={setSeleccionado} />)}</div>}
    </>}
  </main>;
}
