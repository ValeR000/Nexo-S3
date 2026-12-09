"use client";

import { useEffect, useState } from "react";
import type { EstadoCarga } from "@dominio/estado";
import { resumirEquipo } from "@dominio/resumir";
import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { cacheHeroes } from "../lib/catalogoCliente";
import { describirError } from "../lib/http";
import { TarjetaHeroe } from "./TarjetaHeroe";
import estilos from "./Planificador.module.css";

// Planificador (CSR, paso 16). El HTML que manda el servidor solo trae «Cargando planificador…»: después de
// hidratar, useEffect pide los héroes desde el navegador con obtenerHeroes página a página, siguiendo next
// hasta null (paso 17). Cada TarjetaHeroe recluta o retira en el EquipoContext (equipoReducer, paso 10) y
// las cifras salen de resumirEquipo (paso 5). PanelEquipo lee los mismos IDs para «Guardar equipo».
// Paso 25: los héroes salen de cacheHeroes. Al pasar de /formacion/1 a /formacion/2 (o volver) no se piden otra
// vez; «Actualizar» invalida la caché y vuelve a cargar, y tras un error «Reintentar» hace una carga nueva.
export function Planificador() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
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
  const equipo = heroes.filter((heroe) => ids.includes(heroe.id));
  const { coste, potencia } = resumirEquipo(equipo);

  return (
    <section aria-labelledby="titulo-planificador">
      <h2 id="titulo-planificador">Planificador</h2>
      <button type="button" onClick={actualizar}>
        Actualizar
      </button>
      <p>
        {equipo.length} de 4 héroes · Coste: {coste} créditos · Potencia: {potencia}
      </p>
      <ul className={estilos.lista}>
        {heroes.map((heroe) => {
          const enEquipo = ids.includes(heroe.id);
          return (
            <li key={heroe.id}>
              <TarjetaHeroe
                heroe={heroe}
                seleccionada={enEquipo}
                bloqueada={ids.length >= 4}
                onAlternar={() =>
                  despachar(enEquipo ? { tipo: "retirar", id: heroe.id } : { tipo: "añadir", id: heroe.id })
                }
              />
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => despachar({ tipo: "vaciar" })} disabled={ids.length === 0}>
        Vaciar
      </button>
    </section>
  );
}
