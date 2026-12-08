"use client";

import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";

// Los cuatro puestos del escuadrón (paso 29, antes un <Pendiente> de los pasos 6 y 10): cada id del EquipoContext
// con su héroe del catálogo y un botón para retirarlo; los puestos sin héroe se ven como «Puesto libre».
// Repetidos y un quinto integrante los impide equipoReducer, no este componente.
export const PUESTOS = 4;

export function PuestosEscuadron({ heroes }: { heroes: Heroe[] }) {
  const { ids, despachar } = useEquipo();
  const puestos = Array.from({ length: PUESTOS }, (_, posicion) => {
    const id = ids[posicion];
    return id === undefined ? null : (heroes.find((heroe) => heroe.id === id) ?? null);
  });
  return (
    <ol className="puestos" aria-label="Puestos del escuadrón">
      {puestos.map((heroe, posicion) =>
        heroe ? (
          <li key={heroe.id}>
            <span>
              {heroe.nombre} · {heroe.rol}
            </span>{" "}
            <button
              type="button"
              aria-label={`Retirar a ${heroe.nombre} del escuadrón`}
              onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
            >
              Retirar
            </button>
          </li>
        ) : (
          <li key={`libre-${posicion}`} className="puesto-libre">
            Puesto libre
          </li>
        ),
      )}
    </ol>
  );
}
