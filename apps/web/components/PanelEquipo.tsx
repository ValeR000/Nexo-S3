"use client";

import { useState } from "react";
import { cubreRoles, resumirEquipo } from "@dominio/resumir";
import type { Heroe, Mision } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";
import { AsignarEquipo } from "./AsignarEquipo";
import { GuardarEquipo } from "./GuardarEquipo";
import { PUESTOS, PuestosEscuadron } from "./PuestosEscuadron";
import estilos from "./PanelEquipo.module.css";

type Props = {
  misionId: number;
  // Catálogo cargado en el servidor (paso 20): héroes para los campos de integrantes y la misión para la
  // validación cruzada de presupuesto y roles.
  heroes: Heroe[];
  mision: Mision | undefined;
};

type Comprobacion = { cumplida: boolean; texto: string };

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
// Rediseño: es el «Planificador de misión» de la referencia. Las cifras salen de resumirEquipo y cubreRoles
// (paquete de dominio); las barras son decorativas porque el dato va escrito al lado («43 / 100 cr.») y cada
// condición se lee como «Cumplida» o «Pendiente», no solo con ✓ y ○.
export function PanelEquipo({ misionId, heroes, mision }: Props) {
  const { ids, despachar } = useEquipo();
  const [version, setVersion] = useState(0);
  const equipo = heroes.filter((heroe) => ids.includes(heroe.id));
  const { coste, potencia } = resumirEquipo(equipo);

  const comprobaciones: Comprobacion[] = [
    { cumplida: equipo.length >= 2 && equipo.length <= PUESTOS, texto: "2 a 4 integrantes sin repetir" },
  ];
  if (mision) {
    const disponibles = mision.presupuesto - coste;
    const faltan = mision.objetivo - potencia;
    comprobaciones.push(
      {
        cumplida: disponibles >= 0,
        texto: disponibles >= 0 ? `${disponibles} créditos disponibles` : `Excedes el presupuesto en ${-disponibles}`,
      },
      {
        cumplida: faltan <= 0,
        texto: faltan <= 0 ? "Potencia requerida alcanzada" : `Faltan ${faltan} puntos de potencia`,
      },
      ...mision.rolesRequeridos.map((rol) => ({ cumplida: cubreRoles(equipo, [rol]), texto: `Incluye ${rol}` })),
    );
  }
  const apto = comprobaciones.every((comprobacion) => comprobacion.cumplida);

  return (
    <aside className={`panel-equipo ${estilos.panel}`} aria-labelledby="titulo-panel-equipo">
      <div className={estilos.encabezado}>
        <p className="kicker">Planificador de misión</p>
        <p className={`${estilos.estado} ${apto ? estilos.apto : ""}`}>{apto ? "Equipo apto" : "En preparación"}</p>
      </div>
      <h2 id="titulo-panel-equipo" className={estilos.titulo}>
        {mision?.nombre ?? `Misión ${misionId}`}
      </h2>
      {mision?.descripcion && <p className={estilos.descripcion}>{mision.descripcion}</p>}
      {mision && (
        <p className={estilos.recordatorio}>
          2–4 héroes · Máx. {mision.presupuesto} cr. · Mín. {mision.objetivo} pts
          <br />
          Roles: {mision.rolesRequeridos.join(" + ")}
        </p>
      )}

      <div className={estilos.formacion}>
        <h3>
          Tu formación{" "}
          <span className={estilos.cuenta}>
            {ids.length}/{PUESTOS}
          </span>
        </h3>
        <button type="button" onClick={() => despachar({ tipo: "vaciar" })} disabled={ids.length === 0}>
          Vaciar
        </button>
      </div>
      <PuestosEscuadron heroes={heroes} />

      {mision && (
        <div className={estilos.indicadores}>
          <Indicador etiqueta="Presupuesto" valor={coste} maximo={mision.presupuesto} unidad="cr." excede />
          <Indicador etiqueta="Potencia del equipo" valor={potencia} maximo={mision.objetivo} />
        </div>
      )}

      <ul className={estilos.comprobaciones} aria-label="Condiciones de la misión">
        {comprobaciones.map((comprobacion) => (
          <li key={comprobacion.texto} className={comprobacion.cumplida ? estilos.cumplida : undefined}>
            <span aria-hidden="true" className={estilos.marca}>
              {comprobacion.cumplida ? "✓" : "○"}
            </span>
            <span className="solo-lectores">{comprobacion.cumplida ? "Cumplida: " : "Pendiente: "}</span>
            {comprobacion.texto}
          </li>
        ))}
      </ul>

      <div className={estilos.acciones}>
        <GuardarEquipo heroes={heroes} mision={mision} onGuardado={() => setVersion((numero) => numero + 1)} />
        {/* Paso 22: «Asignar a la misión» usa la mutación GraphQL asignarEquipo. */}
        <AsignarEquipo misionId={misionId} version={version} />
      </div>
    </aside>
  );
}

// Cifra con su barra. excede: la barra pasa a color de peligro si el valor supera el máximo (el presupuesto).
function Indicador(props: { etiqueta: string; valor: number; maximo: number; unidad?: string; excede?: boolean }) {
  const { etiqueta, valor, maximo, unidad, excede = false } = props;
  const porcentaje = maximo > 0 ? Math.min((valor / maximo) * 100, 100) : 0;
  const pasado = excede && valor > maximo;
  return (
    <div className={estilos.indicador}>
      <p>
        <span>{etiqueta}</span>{" "}
        <strong>
          {valor} / {maximo}
          {unidad ? ` ${unidad}` : ""}
        </strong>
      </p>
      <span className={`${estilos.barra} ${pasado ? estilos.pasado : ""}`} aria-hidden="true">
        <span style={{ width: `${porcentaje}%` }} />
      </span>
    </div>
  );
}
