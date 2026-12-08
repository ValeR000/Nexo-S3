"use client";

import { useState } from "react";
import type { Heroe, Mision } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { AsignarEquipo } from "./AsignarEquipo";
import { GuardarEquipo } from "./GuardarEquipo";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
  // Catálogo cargado en el servidor (paso 20): héroes para los campos de integrantes y la misión para la
  // validación cruzada de presupuesto y roles.
  heroes: Heroe[];
  mision: Mision | undefined;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId, heroes, mision }: Props) {
  const { ids } = useEquipo();
  const [version, setVersion] = useState(0);
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno. El reducer del paso 10 impide
        repetidos y un quinto integrante.
      </Pendiente>
      <GuardarEquipo heroes={heroes} mision={mision} onGuardado={() => setVersion((numero) => numero + 1)} />
      <AsignarEquipo misionId={misionId} version={version} />
      <Pendiente pasos={[21, 22]} titulo="Validar y asignar por GraphQL">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo con asignarEquipo por GraphQL (paso 22).
        Guardar con crearEquipo (paso 17) y asignar por REST con crearAsignacion, con el 409 junto al botón (paso 18),
        ya están.
      </Pendiente>
    </aside>
  );
}
