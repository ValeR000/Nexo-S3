import { useReducer } from "react";
import { resumirEquipo } from "@dominio/resumir";
import { useContarRender } from "./contadorRenders";
import { HEROES, LIMITE } from "./heroes";
import { PresupuestoContext, usePresupuesto } from "./presupuestoContext";
import { presupuestoReducer } from "./presupuestoReducer";
import { FichaPotencia, FichaSaldo, ListaCatalogo, ListaEquipo } from "./ui";

// Misma pantalla hecha como el proyecto: useReducer en el contenedor y Context para los hijos.
// Saldo y potencia se calculan al renderizar a partir de la lista; no hay estado duplicado ni useEffect.
export function VersionReact() {
  const [heroes, despachar] = useReducer(presupuestoReducer, []);
  useContarRender("react", "Contenedor");
  return (
    <PresupuestoContext.Provider value={{ heroes, despachar }}>
      <div className="version">
        <Catalogo />
        <Saldo />
        <Potencia />
        <Equipo />
      </div>
    </PresupuestoContext.Provider>
  );
}

function Catalogo() {
  const { despachar } = usePresupuesto();
  useContarRender("react", "Catálogo");
  return <ListaCatalogo heroes={HEROES} onReclutar={(heroe) => despachar({ tipo: "reclutar", heroe })} />;
}

function Saldo() {
  const { heroes } = usePresupuesto();
  useContarRender("react", "Saldo");
  return <FichaSaldo disponible={LIMITE - resumirEquipo(heroes).coste} limite={LIMITE} />;
}

function Potencia() {
  const { heroes } = usePresupuesto();
  useContarRender("react", "Potencia");
  return <FichaPotencia potencia={resumirEquipo(heroes).potencia} />;
}

function Equipo() {
  const { heroes, despachar } = usePresupuesto();
  useContarRender("react", "Equipo");
  return <ListaEquipo heroes={heroes} onRetirar={(indice) => despachar({ tipo: "retirar", indice })} />;
}
