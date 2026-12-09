"use client";

import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { Retrato } from "./Retrato";
import estilos from "./PanelEquipo.module.css";

// Los cuatro puestos del escuadrón (paso 29, antes un <Pendiente> de los pasos 6 y 10): cada id del EquipoContext
// con su héroe del catálogo y un botón para retirarlo; los puestos sin héroe se ven como «Puesto libre».
// Repetidos y un quinto integrante los impide equipoReducer, no este componente.
// Rediseño: cada puesto lleva el retrato pequeño, el nombre y «rol · coste»; el botón muestra «×» pero su nombre
// accesible sigue siendo «Retirar a X del escuadrón».
export const PUESTOS = 4;

export function PuestosEscuadron({ heroes }: { heroes: Heroe[] }) {
  const { ids, despachar } = useEquipo();
  const puestos = Array.from({ length: PUESTOS }, (_, posicion) => {
    const id = ids[posicion];
    return id === undefined ? null : (heroes.find((heroe) => heroe.id === id) ?? null);
  });
  return (
    <ol className={`puestos ${estilos.puestos}`} aria-label="Puestos del escuadrón">
      {puestos.map((heroe, posicion) =>
        heroe ? (
          <li key={heroe.id} className={estilos.puesto}>
            <Retrato heroe={heroe} ancho={44} />
            <span className={estilos.datosPuesto}>
              <strong>{heroe.nombre}</strong>
              <span className="solo-lectores"> · </span>
              <span className={estilos.detalle}>
                {heroe.rol} · {heroe.coste} cr.
              </span>
            </span>
            <button
              type="button"
              className={estilos.retirar}
              aria-label={`Retirar a ${heroe.nombre} del escuadrón`}
              onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
            >
              <span aria-hidden="true">×</span>
            </button>
          </li>
        ) : (
          <li key={`libre-${posicion}`} className={`puesto-libre ${estilos.puesto} ${estilos.libre}`}>
            <span aria-hidden="true" className={estilos.mas}>
              +
            </span>
            <span>Puesto libre</span>
          </li>
        ),
      )}
    </ol>
  );
}
