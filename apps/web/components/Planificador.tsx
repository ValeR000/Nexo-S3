"use client";

import { useEffect, useReducer, useState } from "react";
import { cargarJSON } from "@dominio/cargar";
import { clasificarFallo, interpretarCatalogo } from "@dominio/catalogo";
import { equipoReducer } from "@dominio/equipoReducer";
import type { EstadoCarga } from "@dominio/estado";
import { resumirEquipo } from "@dominio/resumir";
import type { Heroe } from "@dominio/tipos";
import { API_NEXO } from "../lib/config";

// Planificador mínimo (paso 16, ejemplo de CSR). El HTML que manda el servidor solo trae «Cargando
// planificador…»: los héroes se piden a la API desde el navegador, después de hidratar (useEffect), y el
// equipo y sus cifras se calculan en el cliente con equipoReducer (paso 10) y resumirEquipo (paso 5).
// Es un equipo local de prueba: el EquipoContext, las tarjetas y guardar el equipo llegan en pasos posteriores.
export function Planificador() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [ids, despachar] = useReducer(equipoReducer, []);

  useEffect(() => {
    const control = new AbortController();
    cargarJSON<unknown>(API_NEXO.replace(/\/+$/, "") + "/catalogo", control.signal)
      .then((datos) => setCarga({ estado: "listo", datos: interpretarCatalogo(datos).heroes }))
      .catch((error: unknown) => {
        const fallo = clasificarFallo(error);
        if (fallo.tipo !== "cancelado") setCarga({ estado: "error", mensaje: fallo.mensaje });
      });
    return () => control.abort();
  }, [intento]);

  if (carga.estado === "cargando") return <p role="status">Cargando planificador…</p>;
  if (carga.estado === "error") {
    return (
      <div role="alert">
        <p>{carga.mensaje}</p>
        <button
          type="button"
          onClick={() => {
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
      <p role="status">
        {equipo.length} de 4 héroes · Coste: {coste} créditos · Potencia: {potencia}
      </p>
      <ul>
        {heroes.map((heroe) => {
          const enEquipo = ids.includes(heroe.id);
          return (
            <li key={heroe.id}>
              {heroe.nombre} · {heroe.rol} · {heroe.coste} créditos{" "}
              <button
                type="button"
                disabled={!enEquipo && ids.length >= 4}
                onClick={() =>
                  despachar(enEquipo ? { tipo: "retirar", id: heroe.id } : { tipo: "añadir", id: heroe.id })
                }
              >
                {enEquipo ? `Quitar a ${heroe.nombre}` : `Planificar con ${heroe.nombre}`}
              </button>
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
