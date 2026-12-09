"use client";

import { useEffect, useState } from "react";
import type { EstadoCarga } from "@dominio/estado";
import { filtrarHeroes } from "@dominio/filtrar";
import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { cacheHeroes } from "../lib/catalogoCliente";
import { describirError } from "../lib/http";
import { TarjetaHeroe } from "./TarjetaHeroe";
import estilos from "./Planificador.module.css";

// Cuánto se ve el aviso «X se une al escuadrón» antes de ocultarse solo.
const DURACION_AVISO = 3500;

// Planificador (CSR, paso 16). El HTML que manda el servidor solo trae «Cargando planificador…»: después de
// hidratar, useEffect pide los héroes desde el navegador con obtenerHeroes página a página, siguiendo next
// hasta null (paso 17). Cada TarjetaHeroe recluta o retira en el EquipoContext (equipoReducer, paso 10).
// PanelEquipo lee los mismos IDs para las cifras y «Guardar equipo».
// Paso 25: los héroes salen de cacheHeroes. Al pasar de /formacion/1 a /formacion/2 (o volver) no se piden otra
// vez; «Actualizar» invalida la caché y vuelve a cargar, y tras un error «Reintentar» hace una carga nueva.
// Rediseño: es el «Arsenal de héroes» de la referencia. El buscador y los chips de rol filtran en el navegador
// (sin otra petición) y al reclutar aparece un aviso en una región role="status" que el lector de pantalla anuncia.
export function Planificador() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [rol, setRol] = useState("");
  const [aviso, setAviso] = useState<Heroe | null>(null);
  const { ids, despachar } = useEquipo();

  useEffect(() => {
    // obtenerHeroes no recibe AbortSignal (misma firma que el código aprobado): si el componente se desmonta
    // o se reintenta antes de que termine, se ignora la respuesta vieja.
    let vigente = true;
    cacheHeroes
      .obtener()
      .then((heroes) => vigente && setCarga({ estado: "listo", datos: heroes }))
      .catch((error: unknown) => vigente && setCarga({ estado: "error", mensaje: describirError(error) }));
    return () => {
      vigente = false;
    };
  }, [intento]);

  // El aviso se oculta solo; si llega otro antes, el temporizador empieza de nuevo.
  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(null), DURACION_AVISO);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  // Fuerza una carga nueva aunque haya héroes en la caché (por ejemplo, si la docente cambió el catálogo).
  const actualizar = () => {
    cacheHeroes.invalidar();
    setCarga({ estado: "cargando" });
    setIntento((numero) => numero + 1);
  };

  if (carga.estado === "cargando") return <p role="status">Cargando planificador…</p>;
  if (carga.estado === "error") {
    return (
      <div role="alert">
        <p>No se pudieron cargar los héroes. {carga.mensaje}</p>
        <button
          type="button"
          onClick={() => {
            // La caché ya olvidó la carga fallida: obtener() hace una nueva.
            setCarga({ estado: "cargando" });
            setIntento((numero) => numero + 1);
          }}
        >
          Reintentar
        </button>
      </div>
    );
  }

  const heroes = carga.datos;
  const roles = heroes.map((heroe) => heroe.rol).filter((valor, indice, todos) => todos.indexOf(valor) === indice);
  const visibles = filtrarHeroes(heroes, busqueda).filter((heroe) => !rol || heroe.rol === rol);

  function alternar(heroe: Heroe) {
    if (ids.includes(heroe.id)) {
      despachar({ tipo: "retirar", id: heroe.id });
      return;
    }
    despachar({ tipo: "añadir", id: heroe.id });
    setAviso(heroe);
  }

  return (
    <section aria-labelledby="titulo-planificador" id="arsenal" className={estilos.arsenal}>
      <div className={estilos.cabecera}>
        <div>
          <p className="kicker">02 / El escuadrón</p>
          <h2 id="titulo-planificador" className={estilos.titulo}>
            Arsenal de héroes
          </h2>
        </div>
        <p className={estilos.contador}>
          {visibles.length} / {heroes.length} agentes
        </p>
      </div>

      <div className={estilos.filtros}>
        <label className={estilos.buscar}>
          <span>Buscar agente</span>
          <input type="search" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} />
        </label>
        <div role="group" aria-label="Filtrar por rol" className={estilos.chips}>
          {["", ...roles].map((opcion) => (
            <button
              key={opcion || "todos"}
              type="button"
              className={estilos.chip}
              aria-pressed={rol === opcion}
              onClick={() => setRol(opcion)}
            >
              {opcion || "Todos"}
            </button>
          ))}
        </div>
        <button type="button" onClick={actualizar} className={estilos.actualizar}>
          Actualizar
        </button>
      </div>

      {visibles.length === 0 ? (
        <p>Ningún agente coincide con la búsqueda.</p>
      ) : (
        <ul className={estilos.lista}>
          {visibles.map((heroe) => (
            <li key={heroe.id}>
              <TarjetaHeroe
                heroe={heroe}
                seleccionada={ids.includes(heroe.id)}
                bloqueada={ids.length >= 4}
                onAlternar={alternar}
              />
            </li>
          ))}
        </ul>
      )}

      {/* La región existe siempre (vacía o con el aviso) para que el lector de pantalla anuncie cada cambio.
          No captura el puntero: solo el botón de cerrar es pulsable. */}
      <div role="status" className={estilos.avisoRegion}>
        {aviso && (
          <p className={estilos.aviso}>
            <span>
              <strong>{aviso.nombre}</strong> se une al escuadrón · {aviso.rol} · {aviso.coste} créditos.
            </span>
            <button type="button" aria-label="Cerrar aviso" onClick={() => setAviso(null)}>
              <span aria-hidden="true">×</span>
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
