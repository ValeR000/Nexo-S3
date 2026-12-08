"use client";

import { useEffect, useState } from "react";
import type { MisionGraphql } from "@dominio/esquemas";
import type { Mision } from "@dominio/tipos";
import { consultarMision } from "../lib/graphql";
import { esErrorHttp } from "../lib/http";
import { AvisoApi } from "./AvisoApi";

type Props = {
  misionId: number;
  // Misión del catálogo REST cargado en el servidor (paso 20): presupuesto, objetivo y roles, que la consulta
  // GraphQL aprobada no pide. undefined si la misión no está en el catálogo.
  catalogo: Mision | undefined;
};

type Carga = { estado: "cargando" } | { estado: "error"; error: unknown } | { estado: "listo"; mision: MisionGraphql };

// Briefing de la misión (paso 22): nombre, lugar y héroes con consultarMision por GraphQL, en el navegador.
// Estados: cargando, error (404 → «Misión no encontrada»; red o 5xx → «Reintentar») y listo.
export function BriefingMision({ misionId, catalogo }: Props) {
  const [carga, setCarga] = useState<Carga>({ estado: "cargando" });
  const [intentos, setIntentos] = useState(0);

  useEffect(() => {
    let vigente = true;
    consultarMision(misionId)
      .then((mision) => vigente && setCarga({ estado: "listo", mision }))
      .catch((error: unknown) => vigente && setCarga({ estado: "error", error }));
    return () => {
      vigente = false;
    };
  }, [misionId, intentos]);

  function reintentar() {
    setCarga({ estado: "cargando" });
    setIntentos((numero) => numero + 1);
  }

  return (
    <section aria-labelledby="titulo-briefing" className="briefing">
      <h2 id="titulo-briefing">Briefing de la misión</h2>
      {carga.estado === "cargando" && <p role="status">Consultando la misión por GraphQL…</p>}
      {carga.estado === "error" &&
        (esErrorHttp(carga.error) && carga.error.status === 404 ? (
          <p role="alert">
            Misión {misionId} no encontrada. La API dice: «{carga.error.mensaje}».
          </p>
        ) : (
          <AvisoApi error={carga.error} accion="consultar la misión" onReintentar={reintentar} />
        ))}
      {carga.estado === "listo" && (
        <>
          <p>
            <strong>{carga.mision.nombre}</strong> · {carga.mision.lugar.nombre}
          </p>
          {catalogo && (
            <p>
              Presupuesto: {catalogo.presupuesto} créditos · Objetivo de potencia: {catalogo.objetivo} · Roles
              requeridos: {catalogo.rolesRequeridos.join(", ")}
            </p>
          )}
          <p>Héroes disponibles para esta misión ({carga.mision.heroes.length}):</p>
          <ul>
            {carga.mision.heroes.map((heroe) => (
              <li key={heroe.id}>
                {heroe.nombre} · {heroe.rol}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
