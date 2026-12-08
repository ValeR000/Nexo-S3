"use client";

import { useEquipo } from "../context/equipo";
import { GuardarEquipo } from "./GuardarEquipo";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno. El reducer del paso 10 impide
        repetidos y un quinto integrante.
      </Pendiente>
      <Pendiente pasos={[5, 20]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos con la misión. El nombre del equipo y
        los integrantes se validan con el formulario del paso 20.
      </Pendiente>
      <GuardarEquipo />
      <Pendiente pasos={[18, 21, 22]} titulo="Asignar y validar el equipo">
        Valida la respuesta con interpretarEquipo (paso 21) y asigna el equipo a la misión con asignarEquipo por GraphQL
        (paso 22) o con crearAsignacion. Muestra el 409 de la API junto al botón. Guardar con crearEquipo y mostrar el
        401 ya está (paso 17); con la sesión de los pasos 19 y 20 el token irá en Authorization.
      </Pendiente>
    </aside>
  );
}
