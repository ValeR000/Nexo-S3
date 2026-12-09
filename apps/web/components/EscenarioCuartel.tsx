"use client";

import Image from "next/image";
import type { Heroe, Mision } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { CuerpoCompleto } from "./CuerpoCompleto";
import { PUESTOS } from "./PuestosEscuadron";
import estilos from "./EscenarioCuartel.module.css";

type Props = { heroes: Heroe[]; mision: Mision | undefined };

// Rediseño: escena «Cuartel de operaciones» de la referencia. Es solo visual: muestra los mismos ids del
// EquipoContext que los puestos del panel. Cada plaza ocupada lleva la figura de cuerpo completo del héroe;
// una plaza libre es un enlace al arsenal (#arsenal), no un botón, para no confundirse con «Reclutar agente».
// El fondo es la imagen de la ciudad que sirve la docente; es decorativo (alt="").
export function EscenarioCuartel({ heroes, mision }: Props) {
  const { ids } = useEquipo();
  const plazas = Array.from({ length: PUESTOS }, (_, posicion) => {
    const id = ids[posicion];
    return id === undefined ? null : (heroes.find((heroe) => heroe.id === id) ?? null);
  });
  return (
    <section className={estilos.escenario} aria-labelledby="titulo-cuartel">
      <Image
        className={estilos.fondo}
        src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ciudad-misiones.png"
        alt=""
        fill
        sizes="(max-width: 1440px) 100vw, 1440px"
        loading="eager"
      />
      <div className={estilos.leyenda}>
        <h2 id="titulo-cuartel" className="kicker">
          Cuartel de operaciones
        </h2>
        <p>
          {ids.length}/{PUESTOS} unidades{mision?.riesgo ? ` · riesgo ${mision.riesgo.toLowerCase()}` : ""}
        </p>
      </div>
      <ul className={estilos.plazas}>
        {plazas.map((heroe, posicion) => (
          <li key={heroe ? heroe.id : `plaza-${posicion}`} className={estilos.plaza}>
            {heroe ? (
              <>
                <CuerpoCompleto heroe={heroe} ancho={200} className={estilos.figura} />
                <p className={estilos.nombre}>
                  <strong>{heroe.nombre}</strong> <span>{heroe.rol}</span>
                </p>
              </>
            ) : (
              <a href="#arsenal" className={estilos.vacia}>
                <span aria-hidden="true" className={estilos.mas}>
                  +
                </span>
                <span>Reclutar unidad</span>
                <span className={estilos.numero}>Plaza {posicion + 1}</span>
              </a>
            )}
            <span className={estilos.plataforma} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
}
