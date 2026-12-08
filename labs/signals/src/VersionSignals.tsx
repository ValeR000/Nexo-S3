import { useState } from "react";
import { useSignals } from "@preact/signals-react/runtime";
import { useContarRender } from "./contadorRenders";
import { crearEquipoSignals, type EquipoSignals } from "./equipo";
import { HEROES, LIMITE } from "./heroes";
import { FichaPotencia, FichaSaldo, ListaCatalogo, ListaEquipo } from "./ui";

type Props = { equipo: EquipoSignals };

// El contenedor no lee ningún signal: crea el equipo una sola vez y lo pasa a los hijos.
// Como la prop nunca cambia, el contenedor no vuelve a renderizar al reclutar o retirar.
export function VersionSignals() {
  const [equipo] = useState(() => crearEquipoSignals(LIMITE));
  useContarRender("signals", "Contenedor");
  return (
    <div className="version">
      <Catalogo equipo={equipo} />
      <Saldo equipo={equipo} />
      <Potencia equipo={equipo} />
      <Equipo equipo={equipo} />
    </div>
  );
}

// Solo llama a reclutar: no lee ningún .value, así que ningún cambio lo vuelve a pintar.
function Catalogo({ equipo }: Props) {
  useContarRender("signals", "Catálogo");
  return <ListaCatalogo heroes={HEROES} onReclutar={equipo.reclutar} />;
}

// useSignals suscribe el componente a los signals que lee al renderizar (aquí, solo disponible).
function Saldo({ equipo }: Props) {
  useSignals();
  useContarRender("signals", "Saldo");
  return <FichaSaldo disponible={equipo.disponible.value} limite={equipo.limite} />;
}

function Potencia({ equipo }: Props) {
  useSignals();
  useContarRender("signals", "Potencia");
  return <FichaPotencia potencia={equipo.potencia.value} />;
}

function Equipo({ equipo }: Props) {
  useSignals();
  useContarRender("signals", "Equipo");
  return <ListaEquipo heroes={equipo.heroes.value} onRetirar={equipo.retirar} />;
}
